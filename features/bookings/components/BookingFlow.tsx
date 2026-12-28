"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Minus,
  Plus,
  Sparkles,
  User,
  Users,
  ShieldCheck,
  HeartHandshake,
  Heart,
  Trash2,
  Wallet,
} from "lucide-react";
import { fetchPujaAddons, fetchPujaPackages, fetchUserByPhone, syncUserFromServer } from "@/lib/api";
import { fetchCurrentDevotee } from "@/features/devotees/api/devoteeApi";
import { calculateBookingCashback, calculateWalletRedemption } from "@/lib/wallet";
import { SITE_CONFIG } from "@/lib/config";
import {
  defaultAddons,
  getAssignedAddonsForPooja,
  getLocalizedAddonName,
  getLocalizedAddonDescription,
  getLocalizedAddonCategory,
  getLocalizedPoojaTitle,
  getPoojaBannerImage,
  getTempleForPooja,
  isTempleActive,
  DEMO_POOJA,
  isDemoSlug,
  type Addon,
  type Pooja,
} from "@/lib/data";
import { formatINR } from "@/lib/format";
import { isValidIndianPhone } from "@/lib/validation";
import type { BookingAddonItem, BookingRecord, UserProfile } from "@/lib/storage";
import { saveIncompleteBooking, removeIncompleteBooking } from "@/lib/incomplete-booking";
import {
  saveActiveBookingSession,
  clearActiveBookingSession,
  getActiveBookingSession,
} from "@/lib/booking-session";
import type { ResumeBookingData } from "@/components/providers/BookingModalContext";
import { useCatalog } from "@/features/catalog";
import { useI18n, useLoginModal } from "@/components/providers";
import { loadRazorpayScript } from "@/features/payments/services/razorpayScript";
import { createRazorpayOrderRemote } from "@/features/payments/api/paymentApi";
import CouponInput from "@/features/payments/components/CouponInput";
import { couponDiscount, couponProblem } from "@/lib/coupons";
import type {
  AppliedCoupon,
  CheckoutSummary,
  PaymentProof,
} from "@/features/payments/types/payment.types";
import { submitBooking } from "../api/bookingApi";
import {
  formatBookingDate,
  generateDevoteePassword,
  generateReceiptNumber,
} from "../services/bookingService";
import type {
  ConfirmedBooking,
  DevoteeMember,
  PackageTier,
} from "../types/booking.types";
import { COMMON_GOTRAS } from "../types/booking.types";
import { calculatePackagePrice } from "./BookingPackages";
import BookingConfirmation from "./BookingConfirmation";
import UpiQrCheckout from "@/features/payments/components/UpiQrCheckout";
import {
  trackInitiateCheckout,
  trackAddPaymentInfo,
  trackPaymentInitiated,
  trackPaymentFailed,
  trackPurchase,
  trackCustomEvent,
} from "@/lib/meta-pixel";
import {
  trackPaymentSuccess as trackGaPaymentSuccess,
  trackPaymentFailure as trackGaPaymentFailure,
} from "@/lib/gtag";

export interface BookingFlowProps {
  pooja?: Pooja;
  initialPoojaSlug?: string | null;
  initialDate?: string | null;
  initialTime?: string | null;
  isModal?: boolean;
  onClose?: (afterClose?: () => void) => void;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  resumeData?: ResumeBookingData | null;
}

export default function BookingFlow({
  pooja,
  initialPoojaSlug = null,
  initialDate = null,
  initialTime = null,
  isModal = false,
  onClose,
  scrollContainerRef,
  resumeData,
}: BookingFlowProps) {
  const { poojas: catalogPoojas, coupons, temples } = useCatalog();
  const { locale, t } = useI18n();
  const { openLoginModal } = useLoginModal();

  // 3-step popup flow:
  // Step 1: Select Option (Single, Couple, Family with price only)
  // Step 2: Select Chadhava (with price and multiple items stepper)
  // Step 3: Enter Name(s) & Gotra(s) + 1 Mobile Number
  // Step 4: Pay via UPI & QR Code / Gateway
  const activeSession = typeof window !== "undefined" ? getActiveBookingSession() : null;
  const targetSlug = pooja?.slug ?? initialPoojaSlug;
  const effectiveResume =
    resumeData ||
    (activeSession && (!targetSlug || activeSession.poojaSlug === targetSlug)
      ? activeSession
      : null);

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(
    () => (effectiveResume?.step as 1 | 2 | 3 | 4) || 1
  );

  const [prayerSlug, setPrayerSlug] = useState<string>(
    effectiveResume?.poojaSlug ?? pooja?.slug ?? initialPoojaSlug ?? (catalogPoojas[0]?.slug || "satyanarayan-katha")
  );
  const [selectedTier, setSelectedTier] = useState<PackageTier>(
    effectiveResume?.packageTier || "single"
  );

  const selectedPooja =
    isDemoSlug(prayerSlug)
      ? DEMO_POOJA
      : catalogPoojas.find((p) => p.slug === prayerSlug) ??
        pooja ??
        catalogPoojas[0];

  // Dynamic packages fetched from API (managed by Admin)
  const [dynamicPackages, setDynamicPackages] = useState<any[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [availableWalletBalance, setAvailableWalletBalance] = useState(0);
  const [useWallet, setUseWallet] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState("");
  const [signedInUser, setSignedInUser] = useState<UserProfile | null>(null);

  // Load wallet balance & details for an already signed-in devotee (Google or Phone session)
  useEffect(() => {
    let active = true;
    const syncAuthSession = () => {
      fetchCurrentDevotee()
        .then((me) => {
          if (!active) return;
          if (!me) {
            setSignedInUser(null);
            return;
          }
          setSignedInUser(me);
          if (typeof me.walletBalance === "number" && me.walletBalance > 0) {
            setAvailableWalletBalance(me.walletBalance);
          }
          if (
            me.email &&
            !me.email.startsWith("pw:") &&
            !me.email.endsWith("@templepujasewa.com")
          ) {
            setSignedInEmail(me.email);
          }
          if (me.phone && !phone) {
            setPhone(me.phone.replace(/\D/g, "").slice(-10));
          }
          if (me.name && !name) {
            setName(me.name);
          }
          if (me.gotra && !gotra) {
            setGotra(me.gotra);
          }
        })
        .catch(() => {
          if (active) setSignedInUser(null);
        });
    };

    syncAuthSession();
    window.addEventListener("devotee-auth-changed", syncAuthSession);
    window.addEventListener("devotee-session-changed", syncAuthSession);
    return () => {
      active = false;
      window.removeEventListener("devotee-auth-changed", syncAuthSession);
      window.removeEventListener("devotee-session-changed", syncAuthSession);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let live = true;
    const poojaSlug = selectedPooja?.slug || prayerSlug;
    if (poojaSlug) {
      setLoadingPackages(true);
      fetchPujaPackages(poojaSlug)
        .then((res) => {
          if (!live) return;
          if (res.ok && Array.isArray(res.packages)) {
            setDynamicPackages(res.packages);
          } else {
            setDynamicPackages([]);
          }
        })
        .catch(() => {
          if (live) setDynamicPackages([]);
        })
        .finally(() => {
          if (live) setLoadingPackages(false);
        });
    } else {
      setDynamicPackages([]);
    }
    return () => {
      live = false;
    };
  }, [selectedPooja?.slug, prayerSlug]);

  // Multi-tier packages configured specifically for this puja (dynamic standalone packages take precedence or merge with puja-embedded packages)
  const configuredPackages = useMemo(() => {
    if (dynamicPackages.length > 0) {
      return dynamicPackages;
    }
    return selectedPooja?.packages && selectedPooja.packages.length > 0
      ? selectedPooja.packages
      : [];
  }, [dynamicPackages, selectedPooja?.packages]);

  // Active package details
  const currentPkg = useMemo(() => {
    if (configuredPackages.length > 0) {
      const cleanTier = String(selectedTier || "").toLowerCase().trim();
      return (
        configuredPackages.find((pkg) => {
          const pkgId = (pkg.id || pkg.name || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");
          return (
            pkgId === cleanTier ||
            pkg.name.toLowerCase().trim() === cleanTier ||
            (pkg.id && pkg.id.toLowerCase() === cleanTier)
          );
        }) || configuredPackages[0]
      );
    }
    return null;
  }, [configuredPackages, selectedTier]);

  const isCoupleTier = useMemo(() => {
    if (currentPkg?.devoteeLimit === 2) return true;
    if (currentPkg?.devoteeLimit && currentPkg.devoteeLimit > 2) return false;
    const tier = String(selectedTier || "").toLowerCase();
    const pkgName = String(currentPkg?.name || "").toLowerCase();
    return (
      tier === "couple" ||
      tier.includes("couple") ||
      tier.includes("dampati") ||
      pkgName.includes("couple") ||
      pkgName.includes("dampati")
    );
  }, [selectedTier, currentPkg]);

  const isFamilyTier = useMemo(() => {
    if (currentPkg?.devoteeLimit && currentPkg.devoteeLimit > 2) return true;
    if (currentPkg?.devoteeLimit === 2 || currentPkg?.devoteeLimit === 1) return false;
    const tier = String(selectedTier || "").toLowerCase();
    const pkgName = String(currentPkg?.name || "").toLowerCase();
    return (
      tier === "family" ||
      tier.includes("family") ||
      tier.includes("parivar") ||
      tier.includes("kul") ||
      pkgName.includes("family") ||
      pkgName.includes("parivar") ||
      pkgName.includes("kul")
    );
  }, [selectedTier, currentPkg]);

  const isSingleOrGeneralTier = !isCoupleTier && !isFamilyTier;
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>(
    effectiveResume?.addons || {}
  );

  // Single Devotee state:
  const resolvedPrimaryName =
    effectiveResume?.primaryName ||
    (effectiveResume as { devoteeName?: string })?.devoteeName ||
    "";
  const resolvedGotra =
    effectiveResume?.gotra ||
    (effectiveResume as { devoteeGotra?: string })?.devoteeGotra ||
    "";

  const [name, setName] = useState(resolvedPrimaryName);
  const [gotra, setGotra] = useState(resolvedGotra);

  // Couple Partner state (2 names & 2 gotras):
  const [partnerName, setPartnerName] = useState(effectiveResume?.partnerName || "");
  const [partnerGotra, setPartnerGotra] = useState(effectiveResume?.partnerGotra || "");

  // Family dynamic members list (unlimited people with name & gotra):
  const [familyMembers, setFamilyMembers] = useState<DevoteeMember[]>(
    effectiveResume?.familyMembers && effectiveResume.familyMembers.length > 0
      ? effectiveResume.familyMembers
      : [
          { id: "1", name: resolvedPrimaryName, gotra: resolvedGotra },
          { id: "2", name: "", gotra: "" },
        ]
  );

  const [phone, setPhone] = useState(effectiveResume?.phone || "");
  const [homeAddress, setHomeAddress] = useState(
    effectiveResume?.address ||
    (effectiveResume as { homeAddress?: string })?.homeAddress ||
    ""
  );
  const [activeBookingId, setActiveBookingId] = useState(effectiveResume?.bookingId || "");
  const [formError, setFormError] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [couponCode, setCouponCode] = useState(effectiveResume?.couponCode || "");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  // Restore fields if resumeData changes dynamically
  useEffect(() => {
    if (!resumeData) return;
    if (resumeData.poojaSlug) setPrayerSlug(resumeData.poojaSlug);
    if (resumeData.packageTier) setSelectedTier(resumeData.packageTier);
    if (resumeData.step) setCurrentStep(resumeData.step);
    if (resumeData.addons) setSelectedAddons(resumeData.addons);
    const pName =
      resumeData.primaryName ||
      (resumeData as { devoteeName?: string })?.devoteeName;
    if (pName) setName(pName);
    const pGotra =
      resumeData.gotra ||
      (resumeData as { devoteeGotra?: string })?.devoteeGotra;
    if (pGotra) setGotra(pGotra);
    if (resumeData.partnerName) setPartnerName(resumeData.partnerName);
    if (resumeData.partnerGotra) setPartnerGotra(resumeData.partnerGotra);
    if (resumeData.familyMembers && resumeData.familyMembers.length > 0) {
      setFamilyMembers(resumeData.familyMembers);
    }
    if (resumeData.phone) setPhone(resumeData.phone);
    if (resumeData.address || (resumeData as { homeAddress?: string })?.homeAddress) {
      setHomeAddress(resumeData.address || (resumeData as { homeAddress?: string })?.homeAddress || "");
    }
    if (resumeData.bookingId) setActiveBookingId(resumeData.bookingId);
    if (resumeData.step) setCurrentStep(resumeData.step as 1 | 2 | 3 | 4);
    if (resumeData.couponCode) {
      const code = resumeData.couponCode.trim().toUpperCase();
      setCouponCode(code);
      if (coupons && coupons[code]) {
        const c = coupons[code];
        setAppliedCoupon({
          code,
          label: c.label,
          description: c.description,
          kind: c.kind,
          value: c.value,
        });
      }
    }
  }, [resumeData, coupons]);

  // Sync primary devotee name & gotra with familyMembers[0]
  const handlePrimaryNameChange = (val: string) => {
    setName(val);
    if (formError) setFormError("");
    setFamilyMembers((prev) => {
      if (prev.length > 0) {
        const copy = [...prev];
        copy[0] = { ...copy[0], name: val };
        return copy;
      }
      return [{ id: "1", name: val, gotra }];
    });
  };

  const handlePrimaryGotraChange = (val: string) => {
    setGotra(val);
    if (formError) setFormError("");
    setFamilyMembers((prev) => {
      if (prev.length > 0) {
        const copy = [...prev];
        copy[0] = { ...copy[0], gotra: val };
        return copy;
      }
      return [{ id: "1", name, gotra: val }];
    });
  };

  const handleAddFamilyMember = () => {
    setFamilyMembers((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2, 9),
        name: "",
        gotra: prev[0]?.gotra || gotra || "",
      },
    ]);
  };

  const handleUpdateFamilyMember = (
    index: number,
    field: "name" | "gotra",
    value: string
  ) => {
    setFamilyMembers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    if (index === 0) {
      if (field === "name") setName(value);
      if (field === "gotra") setGotra(value);
    }
  };

  const handleRemoveFamilyMember = (index: number) => {
    setFamilyMembers((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  // Sync pooja slug if changed
  useEffect(() => {
    if (pooja?.slug) {
      setPrayerSlug(pooja.slug);
    } else if (initialPoojaSlug) {
      setPrayerSlug(initialPoojaSlug);
    }
  }, [pooja?.slug, initialPoojaSlug]);

  const activeTemples = useMemo(() => temples.filter(isTempleActive), [temples]);

  const temple = selectedPooja?.type === "home" ? null : getTempleForPooja(selectedPooja, activeTemples);

  // Sync selectedTier with puja's packages
  useEffect(() => {
    if (loadingPackages) return;
    if (configuredPackages.length > 0) {
      const current = String(selectedTier || "").toLowerCase().trim();
      const matched = configuredPackages.find((pkg) => {
        const pkgId = (pkg.id || pkg.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        return pkgId === current || pkg.name.toLowerCase().trim() === current || (pkg.id && pkg.id.toLowerCase() === current);
      });
      if (!matched) {
        const defaultId = configuredPackages[0].id || configuredPackages[0].name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        setSelectedTier(defaultId as PackageTier);
      }
    } else {
      const current = String(selectedTier || "").toLowerCase().trim();
      const defaultValidTiers = new Set([
        "standard",
        "single",
        "couple",
        "family",
        "individual-sankalp",
        "family-havan-seva",
        "sampoorna-maha-seva",
      ]);
      if (!defaultValidTiers.has(current)) {
        setSelectedTier("standard" as PackageTier);
      }
    }
  }, [configuredPackages, loadingPackages, selectedTier]);

  // Calculate pricing
  const packagePrice = useMemo(() => {
    if (configuredPackages.length > 0) {
      const cleanTier = String(selectedTier || "").toLowerCase().trim();
      const matched = configuredPackages.find((pkg) => {
        const pkgId = (pkg.id || pkg.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        return pkgId === cleanTier || pkg.name.toLowerCase().trim() === cleanTier || (pkg.id && pkg.id.toLowerCase() === cleanTier);
      });
      return matched ? matched.price : configuredPackages[0].price;
    }
    const basePrice = selectedPooja?.price ?? 1101;
    const cleanTier = String(selectedTier || "").toLowerCase().trim();
    if (basePrice > 1) {
      if (cleanTier === "family-havan-seva") {
        return Math.round(basePrice * 1.8);
      }
      if (cleanTier === "sampoorna-maha-seva") {
        return Math.round(basePrice * 3.2);
      }
      if (cleanTier === "couple") {
        const raw = Math.round(basePrice * 1.8);
        return Math.round(raw / 100) * 100 + 1;
      }
      if (cleanTier === "family") {
        const raw = Math.round(basePrice * 2.5);
        return Math.round(raw / 100) * 100 + 1;
      }
    }
    return basePrice;
  }, [configuredPackages, selectedTier, selectedPooja?.price]);

  // Chadhava items
  const handleUpdateAddonQty = (id: string, delta: number) => {
    setSelectedAddons((prev) => {
      const curr = prev[id] || 0;
      const next = curr + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  // Active add-ons strictly assigned to this exact puja
  const [assignedAddons, setAssignedAddons] = useState<Addon[]>([]);
  const [loadingAddons, setLoadingAddons] = useState(false);

  useEffect(() => {
    let live = true;
    const poojaSlug = selectedPooja?.slug || prayerSlug;
    if (poojaSlug) {
      setLoadingAddons(true);
      fetchPujaAddons(poojaSlug)
        .then((res) => {
          if (!live) return;
          if (res.ok && Array.isArray(res.addons)) {
            setAssignedAddons(res.addons);
          } else {
            setAssignedAddons([]);
          }
        })
        .catch(() => {
          if (live) setAssignedAddons([]);
        })
        .finally(() => {
          if (live) setLoadingAddons(false);
        });
    } else {
      setAssignedAddons([]);
    }
    return () => {
      live = false;
    };
  }, [selectedPooja?.slug, prayerSlug, selectedPooja?.assignedAddonIds]);

  // Clean up any selections that do not belong to the selected puja
  useEffect(() => {
    const validIds = new Set(assignedAddons.map((a) => a._id || a.id));
    setSelectedAddons((prev) => {
      let changed = false;
      const next: Record<string, number> = {};
      for (const [id, qty] of Object.entries(prev)) {
        if (validIds.has(id)) {
          next[id] = qty;
        } else {
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [assignedAddons]);

  const addonItems: BookingAddonItem[] = Object.entries(selectedAddons)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = assignedAddons.find((c) => (c._id || c.id) === id);
      return {
        id,
        name: (item && getLocalizedAddonName(item, locale)) || item?.name || id,
        price: item?.price || 0,
        quantity: qty,
        emoji: item?.emoji || "🌸",
        category: (item && getLocalizedAddonCategory(item, locale)) || item?.category,
        itemType: "chadhava",
      };
    });

  const chadhavaTotal = addonItems.reduce(
    (sum, a) => sum + a.price * a.quantity,
    0
  );

  const total = packagePrice + chadhavaTotal;
  const discount = appliedCoupon
    ? couponDiscount(appliedCoupon.code, packagePrice, coupons)
    : 0;
  const netAfterCoupon = Math.max(total - discount, 0);
  const maxWalletUsable = calculateWalletRedemption(
    netAfterCoupon,
    availableWalletBalance,
    true
  );
  const walletDeduction = calculateWalletRedemption(
    netAfterCoupon,
    availableWalletBalance,
    useWallet
  );
  const finalTotal = Math.max(
    Math.round((netAfterCoupon - walletDeduction) * 100) / 100,
    0
  );
  const estimatedCashback = calculateBookingCashback(finalTotal);
  const phoneValid = isValidIndianPhone(phone);

  // Auto-save incomplete booking progress in background whenever selections or details change
  useEffect(() => {
    if (confirmed) return;
    if (!selectedPooja?.slug) return;

    const bId =
      activeBookingId ||
      resumeData?.bookingId ||
      ("BK-" + Math.random().toString(36).substring(2, 8).toUpperCase());

    if (!activeBookingId) {
      setActiveBookingId(bId);
    }

    const isHome = selectedPooja.type === "home";
    const temple = isHome ? null : getTempleForPooja(selectedPooja, activeTemples);
    const draftStatus = currentStep === 4 ? "pending_payment" : "checkout_incomplete";

    saveIncompleteBooking({
      bookingId: bId,
      poojaSlug: selectedPooja.slug,
      poojaTitle: selectedPooja.title,
      poojaImageUrl: selectedPooja.imageUrl || getPoojaBannerImage(selectedPooja),
      poojaEmoji: selectedPooja.emoji,
      ritualType: isHome ? "home" : "temple",
      templeSlug: isHome ? undefined : temple?.slug,
      templeName: isHome ? undefined : temple?.name,
      address: isHome ? homeAddress.trim() || undefined : undefined,
      packageTier: selectedTier,
      amount: finalTotal,
      discount,
      walletUsed: walletDeduction > 0 ? walletDeduction : undefined,
      couponCode: appliedCoupon?.code ?? null,
      date: initialDate || selectedPooja.startDate || new Date().toISOString().slice(0, 10),
      time: initialTime || selectedPooja.eventTime || selectedPooja.bestMuhurat || "06:30 PM IST",
      primaryName: name.trim() || undefined,
      gotra: gotra.trim() || undefined,
      phone: phone.trim() || undefined,
      partnerName: isCoupleTier ? partnerName.trim() : undefined,
      partnerGotra: isCoupleTier ? partnerGotra.trim() : undefined,
      familyMembers: isFamilyTier ? familyMembers : undefined,
      addons: selectedAddons,
      addonItems,
      step: currentStep,
      status: draftStatus,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    saveActiveBookingSession({
      bookingId: bId,
      poojaSlug: selectedPooja.slug,
      poojaTitle: selectedPooja.title,
      ritualType: isHome ? "home" : "temple",
      address: isHome ? homeAddress.trim() || undefined : undefined,
      step: currentStep,
      packageTier: selectedTier,
      addons: selectedAddons,
      primaryName: name.trim(),
      gotra: gotra.trim(),
      phone: phone.trim(),
      partnerName: isCoupleTier ? partnerName.trim() : "",
      partnerGotra: isCoupleTier ? partnerGotra.trim() : "",
      familyMembers: isFamilyTier ? familyMembers : [],
      amount: finalTotal,
      discount,
      couponCode: appliedCoupon?.code ?? couponCode.trim(),
      date: initialDate || selectedPooja.startDate || new Date().toISOString().slice(0, 10),
      time: initialTime || selectedPooja.eventTime || selectedPooja.bestMuhurat || "06:30 PM IST",
      isOpen: true,
      lastActiveAt: Date.now(),
    });
  }, [
    confirmed,
    selectedPooja,
    selectedTier,
    selectedAddons,
    name,
    gotra,
    phone,
    homeAddress,
    partnerName,
    partnerGotra,
    familyMembers,
    currentStep,
    finalTotal,
    discount,
  ]);

  const couponEligibility = (code: string): string | null =>
    couponProblem(
      code,
      {
        phone: phone ?? "",
        price: packagePrice,
        poojaTitle: selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "Sacred Pooja",
      },
      coupons
    );

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    const problem = couponEligibility(code);
    if (problem) {
      setAppliedCoupon(null);
      setCouponMsg({ ok: false, text: problem });
      return;
    }
    const c = coupons[code];
    if (!c) {
      setAppliedCoupon(null);
      setCouponMsg({ ok: false, text: `"${code}" is not a valid coupon code.` });
      return;
    }
    setAppliedCoupon({
      code,
      label: c.label,
      description: c.description,
      kind: c.kind,
      value: c.value,
    });
    setCouponMsg({ ok: true, text: `Coupon ${code} applied — ${c.label}!` });
  };

  const handleQuickApplyCoupon = (code: string) => {
    setCouponCode(code);
    const problem = couponEligibility(code);
    if (problem) {
      setAppliedCoupon(null);
      setCouponMsg({ ok: false, text: problem });
      return;
    }
    const c = coupons[code];
    if (!c) return;
    setAppliedCoupon({
      code,
      label: c.label,
      description: c.description,
      kind: c.kind,
      value: c.value,
    });
    setCouponMsg({ ok: true, text: `Coupon ${code} applied — ${c.label}!` });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponMsg(null);
    setCouponCode("");
  };

  // Returning devotee auto-fill if phone is entered
  useEffect(() => {
    if (!phoneValid) return;
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);

    let cancelled = false;
    const loadProfile = async () => {
      const serverUser = await fetchUserByPhone(cleanPhone);
      if (serverUser && !cancelled) {
        syncUserFromServer(cleanPhone);
        if (serverUser.name) handlePrimaryNameChange(serverUser.name);
        if (serverUser.gotra) handlePrimaryGotraChange(serverUser.gotra);
        if (typeof serverUser.walletBalance === "number") {
          setAvailableWalletBalance((prev) =>
            Math.max(prev, serverUser.walletBalance ?? 0)
          );
        }
      }
    };
    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [phone, phoneValid]);

  const internalScrollRef = useRef<HTMLDivElement | null>(null);
  const activeScrollRef = scrollContainerRef || internalScrollRef;

  const scrollToTop = () => {
    if (activeScrollRef?.current) {
      activeScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Step 3 Validation and DIRECT Razorpay Gateway Opening
  const handleProceedToPayment = async () => {
    setFormError("");

    if (isSingleOrGeneralTier) {
      if (!name.trim()) {
        setFormError("Please enter the devotee full name.");
        return;
      }
      if (!gotra.trim()) {
        setFormError("Please enter Gotra or click 'Unknown? Use Kashyap'.");
        return;
      }
    } else if (isCoupleTier) {
      if (!name.trim()) {
        setFormError("Please enter the first devotee's full name.");
        return;
      }
      if (!gotra.trim()) {
        setFormError("Please enter the first devotee's Gotra (or select Kashyap).");
        return;
      }
      if (!partnerName.trim()) {
        setFormError("Please enter the second devotee / spouse's full name.");
        return;
      }
      if (!partnerGotra.trim()) {
        setFormError("Please enter the second devotee's Gotra (or select Kashyap).");
        return;
      }
    } else if (isFamilyTier) {
      if (familyMembers.length === 0) {
        setFormError("Please add at least one family member.");
        return;
      }
      for (let i = 0; i < familyMembers.length; i++) {
        const m = familyMembers[i];
        if (!m.name.trim()) {
          setFormError(`Please enter the full name for Family Member #${i + 1}.`);
          return;
        }
        if (!m.gotra.trim()) {
          setFormError(`Please enter Gotra for Family Member #${i + 1} or select Kashyap.`);
          return;
        }
      }
    }

    if (!phone.trim() || !phoneValid) {
      setFormError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (selectedPooja?.type === "home") {
      if (!homeAddress.trim() || homeAddress.trim().length < 8) {
        setFormError("Please enter your complete home address (House/Flat No., Street, Area, City, Pincode) for Panditji's visit.");
        return;
      }
    }

    const activeUser = signedInUser || (await fetchCurrentDevotee().catch(() => null));
    if (!activeUser) {
      openLoginModal({
        initialPhone: phone.replace(/\D/g, "").slice(-10),
        title:
          locale === "hi"
            ? "पेमेंट से पहले लॉगिन करें"
            : "Sign In to Complete Payment",
        subtitle:
          locale === "hi"
            ? "बुकिंग, रसीद और Sacred Wallet कैशबैक सुरक्षित रखने के लिए कृपया Google से लॉगिन करें।"
            : "Please sign in with Google before paying so your booking, Sacred Wallet cashback, and official receipt stay saved to your account.",
        onSuccess: (loggedInUser) => {
          setSignedInUser(loggedInUser);
          if (
            loggedInUser.email &&
            !loggedInUser.email.startsWith("pw:") &&
            !loggedInUser.email.endsWith("@templepujasewa.com")
          ) {
            setSignedInEmail(loggedInUser.email);
          }
          if (typeof loggedInUser.walletBalance === "number" && loggedInUser.walletBalance > 0) {
            setAvailableWalletBalance(loggedInUser.walletBalance);
          }
          void proceedToPaymentAuthenticated(loggedInUser);
        },
      });
      return;
    }

    await proceedToPaymentAuthenticated(activeUser);
  };

  const proceedToPaymentAuthenticated = async (authUser?: UserProfile | null) => {
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    const authEmail =
      authUser?.email &&
      !authUser.email.startsWith("pw:") &&
      !authUser.email.endsWith("@templepujasewa.com")
        ? authUser.email
        : "";
    const userEmail = authEmail || signedInEmail || `${cleanPhone}@templepujasewa.com`;
    const primaryName =
      isSingleOrGeneralTier
        ? name.trim()
        : isCoupleTier
        ? `${name.trim()} & ${partnerName.trim()}`
        : `${familyMembers[0]?.name.trim() || "Devotee"} & Family (${familyMembers.length} Members)`;

    const primaryGotra =
      isSingleOrGeneralTier
        ? gotra.trim() || "Kashyap"
        : isCoupleTier
        ? gotra.trim() === partnerGotra.trim()
          ? gotra.trim()
          : `${gotra.trim()} / ${partnerGotra.trim()}`
        : familyMembers[0]?.gotra.trim() || "Kashyap";

    const devoteesList: DevoteeMember[] =
      isSingleOrGeneralTier
        ? [{ name: name.trim(), gotra: gotra.trim() || "Kashyap" }]
        : isCoupleTier
        ? [
            { name: name.trim(), gotra: gotra.trim() || "Kashyap" },
            { name: partnerName.trim(), gotra: partnerGotra.trim() || "Kashyap" },
          ]
        : familyMembers.map((m) => ({
            name: m.name.trim(),
            gotra: m.gotra.trim() || "Kashyap",
          }));

    const finalDate = initialDate || selectedPooja?.startDate || new Date().toISOString().slice(0, 10);
    const finalTime = initialTime || selectedPooja?.eventTime || selectedPooja?.bestMuhurat || "06:30 PM IST";
    const isHome = selectedPooja?.type === "home";
    const temple = isHome ? null : getTempleForPooja(selectedPooja, activeTemples);

    // Unique booking ID created upfront so pending -> failed -> confirmed lifecycle is linked
    const bId = activeBookingId || ("BK-" + Math.random().toString(36).substring(2, 8).toUpperCase());
    if (!activeBookingId) setActiveBookingId(bId);
    const activeReceiptNum = generateReceiptNumber(bId);

    const pendingBookingRecord: BookingRecord = {
      bookingId: bId,
      receiptNumber: activeReceiptNum,
      poojaSlug: selectedPooja?.slug || prayerSlug,
      poojaTitle: selectedPooja?.title || "Sacred Pooja",
      ritualType: isHome ? "home" : "temple",
      address: isHome ? homeAddress.trim() : undefined,
      templeSlug: isHome ? undefined : (temple?.slug || "thetemplepuja"),
      templeName: isHome ? undefined : (temple?.name || SITE_CONFIG.brandName),
      date: finalDate,
      time: finalTime,
      panditName: "Acharya Ji (Vedic Purohit)",
      reason: "General Well-being & Divine Blessings",
      packageTier: selectedTier,
      gotra: primaryGotra,
      partnerName: isCoupleTier ? partnerName.trim() : undefined,
      partnerGotra: isCoupleTier ? partnerGotra.trim() : undefined,
      devotees: devoteesList,
      familyMembers: isFamilyTier ? devoteesList : undefined,
      amount: finalTotal,
      discount,
      walletUsed: walletDeduction > 0 ? walletDeduction : undefined,
      couponCode: appliedCoupon?.code ?? null,
      addonCount: addonItems.length,
      addons: addonItems,
      createdAt: new Date().toISOString(),
      status: "pending",
    };

    setIsProcessingPayment(true);

    // Track Meta Pixel InitiateCheckout event with stable event ID
    const checkoutEventId = `ic_${bId}`;
    trackInitiateCheckout(
      {
        content_name: selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "Sacred Pooja",
        content_ids: [selectedPooja?.slug || prayerSlug],
        content_type: "product",
        value: finalTotal,
        currency: "INR",
        num_items: 1 + addonItems.length,
      },
      checkoutEventId
    );

    // Record pending booking immediately in database and client storage so admin orders/analytics reflects it
    try {
      await submitBooking({
        name: primaryName,
        phone: cleanPhone,
        gotra: primaryGotra,
        city: isHome ? (homeAddress.trim().split(",").pop()?.trim() || "India") : (temple?.city || "India"),
        address: isHome ? homeAddress.trim() : undefined,
        ritualType: isHome ? "home" : "temple",
        email: userEmail,
        booking: pendingBookingRecord,
      });
    } catch {
      // Handled in storage layer fallback
    }

    // If 100% covered by Sacred Wallet balance, confirm directly without gateway
    if (finalTotal === 0 && walletDeduction > 0) {
      await handlePaymentSuccess(
        bId,
        { method: "wallet" },
        {
          amount: 0,
          subtotal: total,
          addonTotal: chadhavaTotal,
          discount,
          walletUsed: walletDeduction,
          coupon: appliedCoupon,
          addons: addonItems,
        }
      );
      setIsProcessingPayment(false);
      return;
    }

    // When UPI QR payment mode is active, proceed directly to Step 4 (UPI & QR payment screen)
    if (SITE_CONFIG.payment.mode === "upi_qr") {
      setIsProcessingPayment(false);
      trackAddPaymentInfo({
        content_name: selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "Sacred Pooja",
        content_ids: [selectedPooja?.slug || prayerSlug],
        value: finalTotal,
        currency: "INR",
        payment_type: "upi_qr",
      });
      trackPaymentInitiated({
        order_id: bId,
        value: finalTotal,
        currency: "INR",
        method: "upi_qr",
      });
      setCurrentStep(4);
      scrollToTop();
      return;
    }

    try {
      const orderResult = await createRazorpayOrderRemote({
        poojaSlug: selectedPooja?.slug || prayerSlug,
        bookingId: bId,
        packageTier: selectedTier,
        addons: addonItems.map((a) => ({ id: a.id, quantity: a.quantity })),
        couponCode: appliedCoupon?.code ?? null,
        phone: cleanPhone,
        checkoutAmount: finalTotal,
        useWallet: walletDeduction > 0,
        walletAmount: walletDeduction > 0 ? walletDeduction : undefined,
      });

      if (orderResult.configured && orderResult.orderId && orderResult.keyId) {
        pendingBookingRecord.razorpayOrderId = orderResult.orderId;

        trackAddPaymentInfo({
          content_name: selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "Sacred Pooja",
          content_ids: [selectedPooja?.slug || prayerSlug],
          value: finalTotal,
          currency: "INR",
          payment_type: "razorpay",
        });

        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          setIsProcessingPayment(false);
          setFormError("Razorpay could not load. Please check your internet connection.");
          return;
        }
        const Rzp = (window as unknown as { Razorpay: new (o: object) => any }).Razorpay;
        if (!Rzp) {
          setIsProcessingPayment(false);
          setFormError("Razorpay could not be initialized. Please try again.");
          return;
        }

        const rzp = new Rzp({
          key: orderResult.keyId,
          amount: orderResult.amount,
          currency: orderResult.currency || "INR",
          order_id: orderResult.orderId,
          name: "templepujasewa",
          description: selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "Sacred Pooja",
          prefill: {
            name: primaryName,
            contact: cleanPhone,
          },
          theme: { color: "#0b245b" },
          modal: {
            ondismiss: async () => {
              setIsProcessingPayment(false);
              setFormError("Payment was cancelled or closed. You can retry paying whenever you are ready.");
              trackPaymentFailed({
                order_id: orderResult.orderId,
                error_description: "Payment dismissed or cancelled by devotee at gateway",
              });
              const dismissedRecord: BookingRecord = {
                ...pendingBookingRecord,
                status: "failed",
                failureReason: "Payment dismissed or cancelled by devotee at gateway",
              };
              try {
                await submitBooking({
                  name: primaryName,
                  phone: cleanPhone,
                  gotra: primaryGotra,
                  city: isHome ? (homeAddress.trim().split(",").pop()?.trim() || "India") : (temple?.city || "India"),
                  address: isHome ? homeAddress.trim() : undefined,
                  ritualType: isHome ? "home" : "temple",
                  email: userEmail,
                  booking: dismissedRecord,
                });
              } catch {
                // Handled in storage layer fallback
              }
            },
          },
          handler: async (response: {
            razorpay_payment_id?: string;
            razorpay_order_id?: string;
            razorpay_signature?: string;
          }) => {
            const paymentId = response.razorpay_payment_id;
            const orderId = response.razorpay_order_id;
            const signature = response.razorpay_signature;
            if (!paymentId || !orderId || !signature) {
              setIsProcessingPayment(false);
              setFormError("Payment was not completed. Please try again.");
              return;
            }

            await handlePaymentSuccess(
              bId,
              {
                razorpayOrderId: orderId,
                razorpayPaymentId: paymentId,
                razorpaySignature: signature,
              },
              {
                amount: (orderResult.amount ?? Math.round(finalTotal * 100)) / 100,
                subtotal: total,
                addonTotal: chadhavaTotal,
                discount,
                coupon: appliedCoupon,
                addons: addonItems,
              }
            );
            setIsProcessingPayment(false);
          },
        });

        // Listen for gateway payment failure events and link to admin dashboard
        if (typeof rzp.on === "function") {
          rzp.on("payment.failed", async (response: any) => {
            setIsProcessingPayment(false);
            const failureDesc =
              response?.error?.description ||
              response?.error?.reason ||
              "Payment declined or failed at bank/UPI";
            setFormError(`Payment failed: ${failureDesc}`);

            trackPaymentFailed({
              order_id: response?.error?.metadata?.order_id || orderResult.orderId,
              error_description: failureDesc,
            });

            const failedRecord: BookingRecord = {
              ...pendingBookingRecord,
              status: "failed",
              failureReason: failureDesc,
              razorpayOrderId: response?.error?.metadata?.order_id || orderResult.orderId,
              razorpayPaymentId: response?.error?.metadata?.payment_id,
            };

            try {
              await submitBooking({
                name: primaryName,
                phone: cleanPhone,
                gotra: primaryGotra,
                city: isHome ? (homeAddress.trim().split(",").pop()?.trim() || "India") : (temple?.city || "India"),
                address: isHome ? homeAddress.trim() : undefined,
                ritualType: isHome ? "home" : "temple",
                email: userEmail,
                booking: failedRecord,
              });
            } catch {
              // Handled in storage layer fallback
            }
          });
        }

        trackPaymentInitiated({
          order_id: orderResult.orderId,
          value: (orderResult.amount ?? Math.round(finalTotal * 100)) / 100,
          currency: orderResult.currency || "INR",
          method: "razorpay",
        });

        rzp.open();
        return;
      }

      if (orderResult.error) {
        setIsProcessingPayment(false);
        setFormError(orderResult.error);
        return;
      }

      // Demo mode fallback — simulate 1s processing and complete booking
      setTimeout(async () => {
        await handlePaymentSuccess(
          bId,
          undefined,
          {
            amount: finalTotal,
            subtotal: total,
            addonTotal: chadhavaTotal,
            discount,
            walletUsed: walletDeduction > 0 ? walletDeduction : undefined,
            coupon: appliedCoupon,
            addons: addonItems,
          }
        );
        setIsProcessingPayment(false);
      }, 1000);
    } catch (err) {
      setIsProcessingPayment(false);
      setFormError(
        err instanceof Error ? err.message : "Unable to initiate payment. Please try again."
      );
    }
  };

  const handleUpiPaymentSuccess = async (utr: string) => {
    setIsProcessingPayment(true);
    setFormError("");

    const bId = activeBookingId || ("BK-" + Math.random().toString(36).substring(2, 8).toUpperCase());
    const receiptNum = generateReceiptNumber(bId);
    const generatedPassword = generateDevoteePassword();

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    const userEmail = signedInEmail || `${cleanPhone}@templepujasewa.com`;
    const primaryName =
      isSingleOrGeneralTier
        ? name.trim()
        : isCoupleTier
        ? `${name.trim()} & ${partnerName.trim()}`
        : `${familyMembers[0]?.name.trim() || "Devotee"} & Family (${familyMembers.length} Members)`;

    const primaryGotra =
      isSingleOrGeneralTier
        ? gotra.trim() || "Kashyap"
        : isCoupleTier
        ? gotra.trim() === partnerGotra.trim()
          ? gotra.trim()
          : `${gotra.trim()} / ${partnerGotra.trim()}`
        : familyMembers[0]?.gotra.trim() || "Kashyap";

    const devoteesList: DevoteeMember[] =
      isSingleOrGeneralTier
        ? [{ name: name.trim(), gotra: gotra.trim() || "Kashyap" }]
        : isCoupleTier
        ? [
            { name: name.trim(), gotra: gotra.trim() || "Kashyap" },
            { name: partnerName.trim(), gotra: partnerGotra.trim() || "Kashyap" },
          ]
        : familyMembers.map((m) => ({
            name: m.name.trim(),
            gotra: m.gotra.trim() || "Kashyap",
          }));

    const finalDate = initialDate || selectedPooja?.startDate || new Date().toISOString().slice(0, 10);
    const finalTime = initialTime || selectedPooja?.eventTime || selectedPooja?.bestMuhurat || "06:30 PM IST";
    const isHome = selectedPooja?.type === "home";
    const temple = isHome ? null : getTempleForPooja(selectedPooja, activeTemples);

    const upiBookingRecord: BookingRecord = {
      bookingId: bId,
      receiptNumber: receiptNum,
      poojaSlug: selectedPooja?.slug || prayerSlug,
      poojaTitle: selectedPooja?.title || "Sacred Pooja",
      ritualType: isHome ? "home" : "temple",
      address: isHome ? homeAddress.trim() : undefined,
      templeSlug: isHome ? undefined : (temple?.slug || "thetemplepuja"),
      templeName: isHome ? undefined : (temple?.name || SITE_CONFIG.brandName),
      date: finalDate,
      time: finalTime,
      panditName: "Acharya Ji (Vedic Purohit)",
      reason: "General Well-being & Divine Blessings",
      packageTier: selectedTier,
      gotra: primaryGotra,
      partnerName: isCoupleTier ? partnerName.trim() : undefined,
      partnerGotra: isCoupleTier ? partnerGotra.trim() : undefined,
      devotees: devoteesList,
      familyMembers: isFamilyTier ? devoteesList : undefined,
      amount: finalTotal,
      discount,
      walletUsed: walletDeduction > 0 ? walletDeduction : undefined,
      couponCode: appliedCoupon?.code ?? null,
      addonCount: addonItems.length,
      addons: addonItems,
      createdAt: new Date().toISOString(),
      status: "confirmed",
      paymentMethod: "upi_qr",
      upiTransactionId: utr,
      upiId: SITE_CONFIG.payment.upiId,
      paidAt: new Date().toISOString(),
    };

    let finalPassword = generatedPassword;
    let earnedCashback = 0;
    try {
      const submitRes = await submitBooking({
        name: primaryName,
        phone: cleanPhone,
        gotra: primaryGotra,
        city: isHome ? (homeAddress.trim().split(",").pop()?.trim() || "India") : (temple?.city || "India"),
        address: isHome ? homeAddress.trim() : undefined,
        ritualType: isHome ? "home" : "temple",
        email: userEmail,
        walletUsed: walletDeduction > 0 ? walletDeduction : undefined,
        booking: upiBookingRecord,
        payment: {
          method: "upi_qr",
          upiTransactionId: utr,
          upiId: SITE_CONFIG.payment.upiId,
        },
        generatedPassword,
      });
      if (submitRes?.credentials?.password) {
        finalPassword = submitRes.credentials.password;
      }
      if (typeof submitRes?.cashbackEarned === "number") {
        earnedCashback = submitRes.cashbackEarned;
      }
    } catch {
      // Handled in storage layer fallback
    }

    setConfirmed({
      id: bId,
      receiptNumber: receiptNum,
      total: finalTotal,
      subtotal: total,
      addonTotal: chadhavaTotal,
      discount,
      walletUsed: walletDeduction > 0 ? walletDeduction : undefined,
      cashbackEarned: earnedCashback,
      coupon: appliedCoupon,
      addons: addonItems,
      date: formatBookingDate(finalDate),
      time: finalTime,
      panditName: "Acharya Ji (Vedic Purohit)",
      name: primaryName,
      gotra: primaryGotra,
      address: isHome ? homeAddress.trim() : undefined,
      poojaTitle: selectedPooja?.title || "Sacred Pooja",
      reason: "General Well-being & Divine Blessings",
      packageTier: selectedTier,
      partnerName: isCoupleTier ? partnerName.trim() : undefined,
      partnerGotra: isCoupleTier ? partnerGotra.trim() : undefined,
      devotees: devoteesList,
      familyMembers: isFamilyTier ? devoteesList : undefined,
      credentials: {
        username: cleanPhone,
        password: finalPassword,
        email: userEmail,
      },
    });

    // Track Meta Pixel verified purchase
    trackPurchase(
      {
        order_id: bId,
        value: finalTotal,
        currency: "INR",
        content_name: selectedPooja?.title || "Sacred Pooja",
        content_ids: [selectedPooja?.slug || prayerSlug],
        content_type: "product",
        num_items: 1 + addonItems.length,
      },
      `pur_${bId}`
    );

    // Track GA4 verified purchase
    trackGaPaymentSuccess({
      bookingId: bId,
      slug: selectedPooja?.slug || prayerSlug,
      title: selectedPooja?.title || "Sacred Pooja",
      amount: finalTotal,
      paymentMethod: "upi_qr",
    });

    removeIncompleteBooking(bId);
    clearActiveBookingSession();
    setIsProcessingPayment(false);
  };

  const handlePaymentSuccess = async (
    bookingId: string,
    payment?: PaymentProof,
    summary?: CheckoutSummary
  ) => {

    const generatedPassword = generateDevoteePassword();
    const receiptNum = generateReceiptNumber(bookingId);

    const paidTotal = summary?.amount ?? finalTotal;
    const finalDate = initialDate || selectedPooja?.startDate || new Date().toISOString().slice(0, 10);
    const finalTime = initialTime || selectedPooja?.eventTime || selectedPooja?.bestMuhurat || "06:30 PM IST";
    const isHome = selectedPooja?.type === "home";
    const temple = isHome ? null : getTempleForPooja(selectedPooja, activeTemples);

    const devoteesList: DevoteeMember[] =
      isSingleOrGeneralTier
        ? [{ name: name.trim(), gotra: gotra.trim() || "Kashyap" }]
        : isCoupleTier
        ? [
            { name: name.trim(), gotra: gotra.trim() || "Kashyap" },
            { name: partnerName.trim(), gotra: partnerGotra.trim() || "Kashyap" },
          ]
        : familyMembers.map((m) => ({
            name: m.name.trim(),
            gotra: m.gotra.trim() || "Kashyap",
          }));

    const primaryName =
      isSingleOrGeneralTier
        ? name.trim()
        : isCoupleTier
        ? `${name.trim()} & ${partnerName.trim()}`
        : `${familyMembers[0]?.name.trim() || "Devotee"} & Family (${familyMembers.length} Members)`;

    const primaryGotra =
      isSingleOrGeneralTier
        ? gotra.trim() || "Kashyap"
        : isCoupleTier
        ? gotra.trim() === partnerGotra.trim()
          ? gotra.trim()
          : `${gotra.trim()} / ${partnerGotra.trim()}`
        : familyMembers[0]?.gotra.trim() || "Kashyap";

    const newBookingRecord: BookingRecord = {
      bookingId,
      receiptNumber: receiptNum,
      poojaSlug: selectedPooja?.slug || prayerSlug,
      poojaTitle: selectedPooja?.title || "Sacred Pooja",
      ritualType: isHome ? "home" : "temple",
      address: isHome ? homeAddress.trim() : undefined,
      templeSlug: isHome ? undefined : (temple?.slug || "thetemplepuja"),
      templeName: isHome ? undefined : (temple?.name || SITE_CONFIG.brandName),
      date: finalDate,
      time: finalTime,
      panditName: "Acharya Ji (Vedic Purohit)",
      reason: "General Well-being & Divine Blessings",
      packageTier: selectedTier,
      gotra: primaryGotra,
      partnerName: isCoupleTier ? partnerName.trim() : undefined,
      partnerGotra: isCoupleTier ? partnerGotra.trim() : undefined,
      devotees: devoteesList,
      familyMembers: isFamilyTier ? devoteesList : undefined,
      amount: paidTotal,
      discount: summary?.discount ?? 0,
      couponCode: summary?.coupon?.code ?? null,
      addonCount: addonItems.length,
      addons: addonItems,
      createdAt: new Date().toISOString(),
      status: "confirmed",
      razorpayOrderId: payment?.razorpayOrderId,
      razorpayPaymentId: payment?.razorpayPaymentId,
      razorpaySignature: payment?.razorpaySignature,
      paidAt: payment ? new Date().toISOString() : undefined,
    };

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    const userEmail = signedInEmail || `${cleanPhone}@templepujasewa.com`;

    let finalPassword = generatedPassword;
    let earnedCashback = 0;
    const appliedWallet = summary?.walletUsed ?? (walletDeduction > 0 ? walletDeduction : 0);
    try {
      const submitRes = await submitBooking({
        name: primaryName,
        phone: cleanPhone,
        gotra: primaryGotra,
        city: isHome ? (homeAddress.trim().split(",").pop()?.trim() || "India") : (temple?.city || "India"),
        address: isHome ? homeAddress.trim() : undefined,
        ritualType: isHome ? "home" : "temple",
        email: userEmail,
        walletUsed: appliedWallet > 0 ? appliedWallet : undefined,
        booking: {
          ...newBookingRecord,
          walletUsed: appliedWallet > 0 ? appliedWallet : undefined,
          paymentMethod: payment?.method || newBookingRecord.paymentMethod,
        },
        payment,
        generatedPassword,
      });
      if (submitRes?.credentials?.password) {
        finalPassword = submitRes.credentials.password;
      }
      if (typeof submitRes?.cashbackEarned === "number") {
        earnedCashback = submitRes.cashbackEarned;
      }
    } catch {
      // Handled in storage layer fallback
    }

    setConfirmed({
      id: bookingId,
      receiptNumber: receiptNum,
      total: paidTotal,
      subtotal: total,
      addonTotal: chadhavaTotal,
      discount: summary?.discount ?? discount,
      walletUsed: appliedWallet > 0 ? appliedWallet : undefined,
      cashbackEarned: earnedCashback,
      coupon: summary?.coupon ?? appliedCoupon,
      addons: addonItems,
      date: formatBookingDate(finalDate),
      time: finalTime,
      panditName: "Acharya Ji (Vedic Purohit)",
      name: primaryName,
      gotra: primaryGotra,
      address: isHome ? homeAddress.trim() : undefined,
      poojaTitle: selectedPooja?.title || "Sacred Pooja",
      reason: "General Well-being & Divine Blessings",
      packageTier: selectedTier,
      partnerName: isCoupleTier ? partnerName.trim() : undefined,
      partnerGotra: isCoupleTier ? partnerGotra.trim() : undefined,
      devotees: devoteesList,
      familyMembers: isFamilyTier ? devoteesList : undefined,
      credentials: {
        username: cleanPhone,
        password: finalPassword,
        email: userEmail,
      },
    });

    // Track Meta Pixel verified purchase
    trackPurchase(
      {
        order_id: bookingId,
        value: paidTotal,
        currency: "INR",
        content_name: selectedPooja?.title || "Sacred Pooja",
        content_ids: [selectedPooja?.slug || prayerSlug],
        content_type: "product",
        num_items: 1 + addonItems.length,
      },
      `pur_${bookingId}`
    );

    // Track GA4 verified purchase
    trackGaPaymentSuccess({
      bookingId,
      slug: selectedPooja?.slug || prayerSlug,
      title: selectedPooja?.title || "Sacred Pooja",
      amount: paidTotal,
      paymentMethod: "razorpay",
    });

    removeIncompleteBooking(bookingId);
    clearActiveBookingSession();
  };

  // Dynamic Puja-wise packages definition — must stay above any early return (Rules of Hooks)
  const packageOptions: {
    id: PackageTier;
    label: string;
    description?: string;
    price: number;
    originalPrice?: number;
    benefits?: string[];
    isPopular?: boolean;
    icon: React.ReactNode;
  }[] = useMemo(() => {
    if (configuredPackages.length > 0) {
      return configuredPackages.map((pkg, idx) => {
        const optId = (pkg.id || pkg.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const optLabel =
          locale === "hi" && pkg.hindiName ? pkg.hindiName : pkg.name;
        const optDesc =
          locale === "hi" && pkg.hindiDescription ? pkg.hindiDescription : pkg.description;

        const lowerName = pkg.name.toLowerCase();
        const icon =
          (pkg.devoteeLimit && pkg.devoteeLimit > 2) || lowerName.includes("family") || lowerName.includes("parivar")
            ? <Users className="h-4 w-4 text-saffron-600" />
            : pkg.devoteeLimit === 2 || lowerName.includes("couple") || lowerName.includes("dampati")
            ? <HeartHandshake className="h-4 w-4 text-saffron-600" />
            : idx === 1
            ? <HeartHandshake className="h-4 w-4 text-saffron-600" />
            : idx >= 2
            ? <Users className="h-4 w-4 text-saffron-600" />
            : <User className="h-4 w-4 text-saffron-600" />;

        return {
          id: optId as PackageTier,
          label: optLabel,
          description: optDesc,
          price: pkg.price,
          originalPrice: pkg.originalPrice,
          benefits: pkg.features || pkg.benefits,
          isPopular: pkg.badge === "Popular" || pkg.isPopular,
          icon,
        };
      });
    }
    return [];
  }, [configuredPackages, locale]);

  if (confirmed) {
    return (
      <BookingConfirmation
        confirmed={confirmed}
        basePrice={packagePrice}
        phone={phone}
        onClose={onClose}
        isModal={isModal}
      />
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 w-full overflow-hidden">
      {/* Responsive 3-Step Progress Indicator (Fixed at Top, Never Scrolls Away) */}
      <div className="shrink-0 border-b border-saffron-100 bg-[#FFFDF9] px-3.5 py-2.5 sm:px-6 sm:py-3 shadow-2xs">
        <div className="mx-auto flex items-center justify-between w-full max-w-md">
          {/* Step 1: Option */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold transition-colors ${
                currentStep === 1
                  ? "bg-saffron-600 text-white shadow-xs"
                  : currentStep > 1
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {currentStep > 1 ? <Check className="h-3 w-3 stroke-[3]" /> : "1"}
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold transition-colors ${
                currentStep === 1 ? "text-saffron-800" : currentStep > 1 ? "text-emerald-700" : "text-slate-400"
              }`}
            >
              Option
            </span>
          </div>

          {/* Connector 1 */}
          <div
            className={`flex-1 mx-1.5 sm:mx-3 h-0.5 min-w-[10px] transition-colors ${
              currentStep > 1 ? "bg-emerald-500" : "bg-slate-200"
            }`}
          />

          {/* Step 2: Chadhava */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold transition-colors ${
                currentStep === 2
                  ? "bg-saffron-600 text-white shadow-xs"
                  : currentStep > 2
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {currentStep > 2 ? <Check className="h-3 w-3 stroke-[3]" /> : "2"}
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold transition-colors ${
                currentStep === 2 ? "text-saffron-800" : currentStep > 2 ? "text-emerald-700" : "text-slate-400"
              }`}
            >
              Chadhava
            </span>
          </div>

          {/* Connector 2 */}
          <div
            className={`flex-1 mx-1.5 sm:mx-3 h-0.5 min-w-[10px] transition-colors ${
              currentStep > 2 ? "bg-emerald-500" : "bg-slate-200"
            }`}
          />

          {/* Step 3: Devotee & Pay */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold transition-colors ${
                currentStep === 3
                  ? "bg-saffron-600 text-white shadow-xs"
                  : currentStep > 3
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {currentStep > 3 ? <Check className="h-3 w-3 stroke-[3]" /> : "3"}
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold transition-colors ${
                currentStep === 3 ? "text-saffron-800" : currentStep > 3 ? "text-emerald-700" : "text-slate-400"
              }`}
            >
              <span className="sm:hidden">Devotee</span>
              <span className="hidden sm:inline">
                {SITE_CONFIG.payment.mode === "upi_qr" ? "Devotee" : "Devotee & Pay"}
              </span>
            </span>
          </div>

          {/* Optional Step 4 for direct UPI QR */}
          {SITE_CONFIG.payment.mode === "upi_qr" && (
            <>
              <div
                className={`flex-1 mx-1.5 sm:mx-2 h-0.5 min-w-[8px] transition-colors ${
                  currentStep === 4 ? "bg-emerald-500" : "bg-slate-200"
                }`}
              />
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <span
                  className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold transition-colors ${
                    currentStep === 4
                      ? "bg-saffron-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  4
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-bold ${
                    currentStep === 4 ? "text-saffron-800" : "text-slate-400"
                  }`}
                >
                  Pay
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Vertically Scrollable Content Area (Single Unified Scrollbar) */}
      <div
        ref={activeScrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-5 overscroll-contain modal-scrollbar"
      >

      {/* ───────────────────────────────────────────────────────────── */}
      {/* STEP 1: Select Option from 3 (Single, Couple, Family) with price only */}
      {/* ───────────────────────────────────────────────────────────── */}
      {currentStep === 1 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="text-center sm:text-left">
            <h3 className="font-display text-base sm:text-lg font-bold text-ink">
              Select Pooja Option
            </h3>
            <p className="text-xs text-ink-soft">
              {packageOptions.length > 0
                ? "Choose your sankalp package configured for this ceremony."
                : "Standard Vedic ritual ceremony included."}
            </p>
          </div>

          {packageOptions.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5">
              {packageOptions.map((opt) => {
                const isSelected = selectedTier === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    id={`booking-package-${opt.id}`}
                    onClick={() => {
                      setSelectedTier(opt.id);
                      trackCustomEvent("SelectPackage", {
                        pooja_slug: prayerSlug,
                        package_tier: opt.id,
                        package_name: opt.label,
                        price: opt.price,
                      });
                    }}
                    className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer touch-manipulation ${
                      isSelected
                        ? "border-saffron-500 bg-saffron-50/70 shadow-sm ring-2 ring-saffron-400/40"
                        : "border-saffron-200/80 bg-white hover:border-saffron-300 hover:bg-saffron-50/20"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                          isSelected
                            ? "bg-saffron-500 text-white shadow-xs"
                            : "bg-saffron-100/70 text-saffron-700"
                        }`}
                      >
                        {opt.icon}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-bold text-ink block">
                            {opt.label}
                          </span>
                          {opt.isPopular && (
                            <span className="rounded-full bg-amber-500 text-white px-2 py-0.5 text-[10px] font-extrabold uppercase">
                              Popular
                            </span>
                          )}
                        </div>
                        {opt.description && (
                          <p className="text-[11px] text-ink-soft line-clamp-1 mt-0.5">
                            {opt.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="font-display text-base font-extrabold text-saffron-700 block">
                          {formatINR(opt.price)}
                        </span>
                        {opt.originalPrice && opt.originalPrice > opt.price && (
                          <span className="text-[10px] text-ink-soft line-through block">
                            {formatINR(opt.originalPrice)}
                          </span>
                        )}
                      </div>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                          isSelected
                            ? "border-saffron-600 bg-saffron-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-saffron-200/90 bg-gradient-to-br from-amber-50/60 via-white to-saffron-50/40 p-5 text-center space-y-3">
              <span className="flex h-12 w-12 mx-auto items-center justify-center rounded-2xl bg-saffron-100 text-2xl border border-saffron-200 shadow-2xs">
                {selectedPooja?.emoji || "🪔"}
              </span>
              <div>
                <h4 className="font-display text-sm sm:text-base font-bold text-ink">
                  {selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "Sacred Ceremony"}
                </h4>
                <p className="text-xs text-ink-soft mt-1 max-w-sm mx-auto">
                  Standard complete Vedic ritual. All essential vidhi, archana, and divine sankalp are included under this seva.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-saffron-200 px-3.5 py-1.5 shadow-xs">
                <span className="text-xs font-semibold text-ink-soft">Dakshina:</span>
                <span className="font-display text-base font-extrabold text-saffron-700">
                  {formatINR(packagePrice)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* STEP 2: Select Chadhava with price & multiple items stepper   */}
      {/* ───────────────────────────────────────────────────────────── */}
      {currentStep === 2 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-ink">
                Select Sacred Chadhava
              </h3>
              <p className="text-xs text-ink-soft">
                Choose offerings to be consecrated during the pooja.
              </p>
            </div>
            {addonItems.length > 0 && (
              <span className="rounded-full bg-saffron-50 border border-saffron-200 px-2.5 py-0.5 text-xs font-bold text-saffron-800">
                +{formatINR(chadhavaTotal)}
              </span>
            )}
          </div>

          {/* Chadhavas list - Single unified scroll within modal body */}
          {loadingAddons ? (
            <div className="py-8 text-center space-y-2">
              <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-saffron-500 border-t-transparent" />
              <p className="text-xs text-ink-soft">Loading offerings for this puja...</p>
            </div>
          ) : assignedAddons.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-saffron-200 bg-saffron-50/40 p-8 text-center space-y-2">
              <span className="text-3xl">🪔</span>
              <h4 className="text-sm font-bold text-ink">No Extra Offerings Required</h4>
              <p className="text-xs text-ink-soft max-w-sm mx-auto">
                All essential samagri, rituals, and blessings for{" "}
                {selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "this puja"} are
                already included in your selected package.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 pb-2">
              {assignedAddons.map((addon: Addon) => {
                const addonId = addon._id || addon.id;
                const qty = selectedAddons[addonId] || 0;
                const isAdded = qty > 0;
                const addonName = getLocalizedAddonName(addon, locale);
                const addonDesc = getLocalizedAddonDescription(addon, locale);

                return (
                  <div
                    key={addonId}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border p-3 sm:p-3.5 transition-all ${
                      isAdded
                        ? "border-saffron-500 bg-saffron-50/70 shadow-xs ring-1 ring-saffron-400/30"
                        : "border-saffron-100 bg-white hover:border-saffron-200"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saffron-50 text-lg border border-saffron-100 shadow-2xs">
                        {addon.emoji || "🌸"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs sm:text-sm font-bold text-ink truncate leading-tight">
                          {addonName}
                        </h4>
                        {addonDesc && (
                          <p className="text-[10px] sm:text-[11px] text-ink-soft line-clamp-1 mt-0.5">
                            {addonDesc}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="font-display text-xs sm:text-sm font-extrabold text-saffron-700">
                            {formatINR(addon.price)}
                            <span className="text-[10px] font-normal text-ink-soft ml-1">/ offering</span>
                          </span>
                          {qty > 0 && (
                            <span className="inline-flex items-center rounded-md bg-saffron-100/90 px-1.5 py-0.5 text-[10px] font-bold text-saffron-900 border border-saffron-200">
                              Subtotal: {formatINR(addon.price * qty)} ({qty} × {formatINR(addon.price)})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity Stepper [- qty +] */}
                    <div className="flex items-center gap-1 rounded-xl border border-saffron-200 bg-white px-1.5 py-0.5 shrink-0 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => handleUpdateAddonQty(addonId, -1)}
                        disabled={qty === 0}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer touch-manipulation ${
                          qty > 0
                            ? "text-saffron-900 hover:bg-saffron-50 active:scale-95"
                            : "text-slate-300 cursor-not-allowed"
                        }`}
                        aria-label={`Decrease ${addonName}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <span className="w-5 text-center text-xs sm:text-sm font-bold text-ink select-none">
                        {qty}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleUpdateAddonQty(addonId, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-saffron-900 hover:bg-saffron-50 active:scale-95 transition-colors cursor-pointer touch-manipulation"
                        aria-label={`Increase ${addonName}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* STEP 3: Enter Name(s) & Gotra(s) + 1 Mobile Number + Pay      */}
      {/* ───────────────────────────────────────────────────────────── */}
      {currentStep === 3 && (
        <div className="space-y-4 animate-fadeIn">
          {/* Autocomplete datalist for Vedic Gotras */}
          <datalist id="common-gotras">
            {COMMON_GOTRAS.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>

          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-ink">
              {isCoupleTier
                ? "Couple Devotee Details (2 Devotees)"
                : isFamilyTier
                ? "Family Devotee Details (Unlimited Members)"
                : "Devotee Details (Vedic Sankalp)"}
            </h3>
            <p className="text-xs text-ink-soft">
              {isCoupleTier
                ? "Enter names and gotras for both partners to be chanted during the Sankalp."
                : isFamilyTier
                ? "Add names and gotras for all family members. You can add as many people as you want!"
                : "Enter devotee name and gotra for the sacred Vedic Sankalp."}
            </p>
          </div>

          {/* Ritual Venue Notice: Home Puja Doorstep vs Temple Mandir Online */}
          {selectedPooja?.type === "home" ? (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-3.5 sm:p-4 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-blue-900">
                <span className="text-base">🏡</span>
                <span>Home Visit Puja • Panditji Arrives In Person</span>
              </div>
              <p className="text-blue-800 leading-relaxed text-[11px] sm:text-xs">
                A verified Vedic Panditji will visit your home in person with sanctified puja samagri to conduct the sacred rituals. Please provide your complete residential address below.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3.5 sm:p-4 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-amber-950">
                <span className="text-base">🛕</span>
                <span>
                  {temple?.name ? `Performed at ${temple.name}` : "Sacred Temple Mandir Seva"}
                </span>
              </div>
              <p className="text-amber-900 leading-relaxed text-[11px] sm:text-xs">
                Devotee participates online through Name, Gotra & Vedic Sankalp. Live darshan/video recording and consecrated prasad will be coordinated for you.
              </p>
            </div>
          )}

          {/* Form error notification */}
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 animate-shake">
              ⚠️ {formError}
            </div>
          )}

          {/* ── CASE 1: SINGLE / GENERAL DEVOTEE (1 Name & 1 Gotra) ── */}
          {isSingleOrGeneralTier && (
            <div className="rounded-2xl border border-saffron-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
              <div className="flex items-center gap-2 border-b border-saffron-100 pb-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-saffron-100 text-saffron-800">
                  <User className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-ink">
                    Devotee Sankalp Information
                  </h4>
                  <p className="text-[11px] text-ink-soft">
                    Purohit ji will chant this name & gotra during the pooja.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Devotee Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handlePrimaryNameChange(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-ink">
                      Gotra <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handlePrimaryGotraChange("Kashyap")}
                      className="text-[11px] font-bold text-saffron-700 hover:text-saffron-900 hover:underline inline-flex items-center gap-0.5"
                    >
                      Unknown? Use Kashyap
                    </button>
                  </div>
                  <input
                    type="text"
                    list="common-gotras"
                    value={gotra}
                    onChange={(e) => handlePrimaryGotraChange(e.target.value)}
                    placeholder="e.g. Kashyap, Bhardwaj"
                    className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── CASE 2: COUPLE (2 Names & 2 Gotras) ── */}
          {isCoupleTier && (
            <div className="space-y-3">
              {/* Person 1 */}
              <div className="rounded-2xl border border-saffron-200/90 bg-white p-4 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-saffron-100 pb-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-saffron-100 text-xs font-bold text-saffron-800">
                    1
                  </span>
                  <h4 className="text-xs font-bold text-ink">
                    Devotee 1 (Primary Yagya Karta)
                  </h4>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => handlePrimaryNameChange(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-ink">
                        Gotra <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handlePrimaryGotraChange("Kashyap")}
                        className="text-[11px] font-bold text-saffron-700 hover:text-saffron-900 hover:underline"
                      >
                        Unknown? Use Kashyap
                      </button>
                    </div>
                    <input
                      type="text"
                      list="common-gotras"
                      value={gotra}
                      onChange={(e) => handlePrimaryGotraChange(e.target.value)}
                      placeholder="e.g. Kashyap, Bhardwaj"
                      className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>
                </div>
              </div>

              {/* Person 2 / Spouse */}
              <div className="rounded-2xl border border-rose-200/90 bg-rose-50/20 p-4 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-rose-100 pb-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-100 text-xs font-bold text-rose-800">
                    2
                  </span>
                  <h4 className="text-xs font-bold text-ink flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
                    <span>Devotee 2 (Spouse / Partner)</span>
                  </h4>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">
                      Spouse / Partner Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={partnerName}
                      onChange={(e) => {
                        setPartnerName(e.target.value);
                        if (formError) setFormError("");
                      }}
                      placeholder="e.g. Priya Sharma"
                      className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-ink">
                        Gotra <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {gotra.trim() && (
                          <button
                            type="button"
                            onClick={() => {
                              setPartnerGotra(gotra.trim());
                              if (formError) setFormError("");
                            }}
                            className="text-[10px] font-bold text-rose-700 hover:underline"
                          >
                            Same as Devotee 1
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setPartnerGotra("Kashyap");
                            if (formError) setFormError("");
                          }}
                          className="text-[10px] font-bold text-saffron-700 hover:underline"
                        >
                          Kashyap
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      list="common-gotras"
                      value={partnerGotra}
                      onChange={(e) => {
                        setPartnerGotra(e.target.value);
                        if (formError) setFormError("");
                      }}
                      placeholder="e.g. Kashyap, Bhardwaj"
                      className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── CASE 3: FAMILY (Option to select/add as many people as they want) ── */}
          {isFamilyTier && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-saffron-50/80 border border-saffron-200/80 px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-saffron-700" />
                  <span className="text-xs font-bold text-saffron-900">
                    Family Members for Vedic Sankalp
                  </span>
                </div>
                <span className="rounded-full bg-saffron-200/80 px-2.5 py-0.5 text-[10px] font-extrabold text-saffron-900">
                  {familyMembers.length} {familyMembers.length === 1 ? "Member" : "Members"}
                </span>
              </div>

              <div className="space-y-2.5">
                {familyMembers.map((member, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <div
                      key={member.id || idx}
                      className="rounded-2xl border border-saffron-200/80 bg-white p-3.5 sm:p-4 shadow-xs space-y-2.5 transition-all"
                    >
                      <div className="flex items-center justify-between border-b border-saffron-100 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-saffron-100 text-[11px] font-bold text-saffron-800">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-bold text-ink">
                            {isFirst ? "Member #1 (Primary Devotee)" : `Member #${idx + 1}`}
                          </span>
                        </div>

                        {!isFirst && familyMembers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveFamilyMember(idx)}
                            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                            aria-label={`Remove Member ${idx + 1}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-bold text-ink mb-1">
                            Full Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={member.name}
                            onChange={(e) => {
                              handleUpdateFamilyMember(idx, "name", e.target.value);
                              if (isFirst) setName(e.target.value);
                              if (formError) setFormError("");
                            }}
                            placeholder={`Member #${idx + 1} full name`}
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs sm:text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-bold text-ink">
                              Gotra <span className="text-rose-500">*</span>
                            </label>
                            <div className="flex items-center gap-1.5">
                              {!isFirst && familyMembers[0]?.gotra?.trim() && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleUpdateFamilyMember(
                                      idx,
                                      "gotra",
                                      familyMembers[0].gotra.trim()
                                    );
                                    if (formError) setFormError("");
                                  }}
                                  className="text-[10px] font-bold text-saffron-700 hover:underline"
                                >
                                  Same Gotra
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  handleUpdateFamilyMember(idx, "gotra", "Kashyap");
                                  if (isFirst) setGotra("Kashyap");
                                  if (formError) setFormError("");
                                }}
                                className="text-[10px] font-bold text-saffron-700 hover:underline"
                              >
                                Kashyap
                              </button>
                            </div>
                          </div>
                          <input
                            type="text"
                            list="common-gotras"
                            value={member.gotra}
                            onChange={(e) => {
                              handleUpdateFamilyMember(idx, "gotra", e.target.value);
                              if (isFirst) setGotra(e.target.value);
                              if (formError) setFormError("");
                            }}
                            placeholder="e.g. Kashyap, Bhardwaj"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs sm:text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Add Button with NO artificial limit */}
              <button
                type="button"
                onClick={handleAddFamilyMember}
                className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-saffron-300 bg-saffron-50/60 py-3 text-xs sm:text-sm font-bold text-saffron-800 transition-all hover:bg-saffron-100 hover:border-saffron-400 active:scale-[0.99]"
              >
                <Plus className="h-4 w-4 text-saffron-700 stroke-[2.5]" />
                <span>+ Add Another Person / Family Member (No Limit)</span>
              </button>
            </div>
          )}

          {/* ── IN ALL CASES: EXACTLY 1 PHONE NUMBER REQUIRED ── */}
          <div className="rounded-2xl border border-saffron-200/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-ink">
                Contact Mobile Number (WhatsApp) <span className="text-rose-500">*</span>
              </label>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Only 1 number required
              </span>
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-3 text-xs font-semibold text-slate-500">
                +91
              </span>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setPhone(clean);
                  if (formError) setFormError("");
                }}
                onFocus={(e) => {
                  setTimeout(() => {
                    e.target.scrollIntoView({ behavior: "smooth", block: "center" });
                  }, 150);
                }}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-saffron-200 bg-white pl-12 pr-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200"
              />
            </div>
            <p className="text-[11px] text-ink-soft mt-1.5 flex items-center gap-1.5">
              <span>📲</span>
              <span>
                {selectedPooja?.type === "home"
                  ? "Only 1 contact number needed. Panditji will coordinate his arrival time and ritual updates on WhatsApp."
                  : "Only 1 contact number needed. Live darshan link & Vedic sankalp confirmation will be sent here on WhatsApp."}
              </span>
            </p>
          </div>

          {/* Devotee Home Address (Mandatory for Home Puja, Hidden for Temple Puja) */}
          {selectedPooja?.type === "home" && (
            <div className="rounded-2xl border border-blue-200 bg-white p-4 sm:p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-ink">
                  🏡 Devotee Home Address <span className="text-rose-500">*</span>
                </label>
                <span className="rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                  Required for Panditji Visit
                </span>
              </div>
              <textarea
                rows={3}
                value={homeAddress}
                onChange={(e) => {
                  setHomeAddress(e.target.value);
                  if (formError) setFormError("");
                }}
                placeholder="House / Flat No., Apartment / Building Name, Street, Landmark, City, Pincode"
                className="w-full rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-ink placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <p className="text-[11px] text-slate-500">
                Please provide your complete address with landmark so Purohit ji can arrive punctually with the sacred samagri.
              </p>
            </div>
          )}

          {/* Coupon Input */}
          {coupons && Object.keys(coupons).length > 0 && (
            <CouponInput
              coupon={couponCode}
              onCouponChange={setCouponCode}
              applied={appliedCoupon}
              discount={discount}
              couponMsg={couponMsg}
              couponMap={coupons}
              onApply={handleApplyCoupon}
              onQuickApply={handleQuickApplyCoupon}
              onRemove={handleRemoveCoupon}
            />
          )}

          {/* Sacred Wallet Balance Redemption Toggle */}
          {availableWalletBalance > 0 && (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/90 to-teal-50/70 p-3.5 shadow-2xs">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(e) => setUseWallet(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-950">
                      <Wallet className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>Use Sacred Wallet Balance</span>
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                      Avail: {formatINR(availableWalletBalance)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-emerald-900/80">
                    {useWallet
                      ? `Applying ${formatINR(walletDeduction)} from your Sacred Wallet toward this booking.`
                      : `Save ${formatINR(maxWalletUsable)} now using your Sacred Wallet cashback & credits.`}
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* Clean Order Price Summary */}
          <div className="rounded-2xl border border-saffron-100 bg-saffron-50/40 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-soft">
              <span>
                Selected Option (
                {currentPkg
                  ? (isFamilyTier ? `${currentPkg.name} - ${familyMembers.length} Members` : currentPkg.name)
                  : (isCoupleTier ? "Couple" : isFamilyTier ? `Family - ${familyMembers.length} Members` : "Individual")}
                )
              </span>
              <span className="font-semibold text-ink">{formatINR(packagePrice)}</span>
            </div>

            {addonItems.length > 0 && (
              <div className="space-y-1.5 border-t border-saffron-200/60 pt-2">
                <div className="flex items-center justify-between text-xs font-bold text-ink">
                  <span>Selected Sacred Offerings ({addonItems.reduce((acc, a) => acc + a.quantity, 0)} items)</span>
                  <span className="text-saffron-700 font-extrabold">+{formatINR(chadhavaTotal)}</span>
                </div>
                <div className="space-y-1 pl-2 border-l-2 border-saffron-300">
                  {addonItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-[11px] text-ink-soft">
                      <span className="truncate pr-2">
                        {item.name} <span className="text-slate-400 font-medium">({item.quantity} × {formatINR(item.price)})</span>
                      </span>
                      <span className="font-semibold text-ink shrink-0">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {discount > 0 && (
              <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                <span>Coupon Discount ({appliedCoupon?.code})</span>
                <span>−{formatINR(discount)}</span>
              </div>
            )}

            {walletDeduction > 0 && (
              <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                <span>Sacred Wallet Applied</span>
                <span>−{formatINR(walletDeduction)}</span>
              </div>
            )}

            <div className="border-t border-saffron-200/80 pt-2 flex items-center justify-between">
              <span className="font-display text-sm font-bold text-ink">
                Total Dakshina
              </span>
              <span className="font-display text-lg font-extrabold text-saffron-700">
                {formatINR(finalTotal)}
              </span>
            </div>

            {estimatedCashback > 0 && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 flex items-center justify-between">
                <span>🎁 Sacred Wallet Cashback (5%)</span>
                <span className="font-extrabold">+{formatINR(estimatedCashback)}</span>
              </div>
            )}
          </div>

          {/* Error notification if payment initiation fails */}
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 animate-shake">
              ⚠️ {formError}
            </div>
          )}

        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* STEP 4: Pay via UPI & QR Code (Direct Client Payment)         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {currentStep === 4 && (
        <UpiQrCheckout
          amount={finalTotal}
          poojaTitle={selectedPooja ? getLocalizedPoojaTitle(selectedPooja, locale) : "Sacred Pooja"}
          devoteeName={
            isSingleOrGeneralTier
              ? name.trim() || "Devotee"
              : isCoupleTier
              ? `${name.trim() || "Devotee"} & ${partnerName.trim() || "Spouse"}`
              : `${familyMembers[0]?.name.trim() || "Devotee"} & Family`
          }
          phone={phone.replace(/\D/g, "").slice(-10)}
          bookingId={activeBookingId}
          isSubmitting={isProcessingPayment}
          onBack={() => {
            setCurrentStep(3);
            scrollToTop();
          }}
          onConfirm={handleUpiPaymentSuccess}
        />
      )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* PERSISTENT ACTION FOOTER (Always visible, never clipped)      */}
      {/* ───────────────────────────────────────────────────────────── */}
      {currentStep <= 3 && (
        <div className="shrink-0 border-t border-saffron-100 bg-white/95 px-4 py-3 sm:px-6 sm:py-3.5 backdrop-blur-md pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
          {/* STEP 1 FOOTER */}
          {currentStep === 1 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                id="booking-step-1-next-btn"
                onClick={() => {
                  setCurrentStep(2);
                  scrollToTop();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 py-3 text-sm font-bold text-white shadow-md shadow-saffron-600/20 transition-all hover:from-saffron-400 hover:to-saffron-500 active:scale-[0.99] cursor-pointer touch-manipulation"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* STEP 2 FOOTER */}
          {currentStep === 2 && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                id="booking-step-2-back-btn"
                onClick={() => {
                  setCurrentStep(1);
                  scrollToTop();
                }}
                className="flex items-center justify-center gap-1 rounded-xl border border-saffron-200 bg-white px-3.5 py-3 text-xs sm:text-sm font-semibold text-ink transition-colors hover:bg-saffron-50 cursor-pointer touch-manipulation shrink-0"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                id="booking-step-2-next-btn"
                onClick={() => {
                  setCurrentStep(3);
                  scrollToTop();
                }}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 py-3 text-sm font-bold text-white shadow-md shadow-saffron-600/20 transition-all hover:from-saffron-400 hover:to-saffron-500 active:scale-[0.99] cursor-pointer touch-manipulation"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* STEP 3 FOOTER */}
          {currentStep === 3 && (
            <div className="space-y-2">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 animate-shake">
                  ⚠️ {formError}
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  id="booking-step-3-back-btn"
                  disabled={isProcessingPayment}
                  onClick={() => {
                    setCurrentStep(2);
                    scrollToTop();
                  }}
                  className="flex items-center justify-center gap-1 rounded-xl border border-saffron-200 bg-white px-3.5 py-3 text-xs sm:text-sm font-semibold text-ink transition-colors hover:bg-saffron-50 disabled:opacity-50 cursor-pointer touch-manipulation shrink-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  id="booking-step-3-pay-btn"
                  disabled={isProcessingPayment}
                  onClick={handleProceedToPayment}
                  className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold text-white whitespace-nowrap shadow-md transition-all cursor-pointer touch-manipulation ${
                    isProcessingPayment
                      ? "bg-saffron-600 cursor-wait opacity-90 shadow-saffron-600/20"
                      : "bg-gradient-to-r from-saffron-500 to-saffron-600 shadow-saffron-600/20 hover:from-saffron-400 hover:to-saffron-500 active:scale-[0.99]"
                  }`}
                >
                  {isProcessingPayment ? (
                    <>
                      <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span className="truncate">
                        {SITE_CONFIG.payment.mode === "upi_qr"
                          ? "Loading UPI..."
                          : "Opening Gateway..."}
                      </span>
                    </>
                  ) : (
                    <>
                      {finalTotal === 0 && walletDeduction > 0 ? (
                        <span>
                          <span className="sm:hidden">Pay with Wallet ({formatINR(0)})</span>
                          <span className="hidden sm:inline">Confirm Booking Using Wallet ({formatINR(0)})</span>
                        </span>
                      ) : SITE_CONFIG.payment.mode === "upi_qr" ? (
                        <span>
                          <span className="sm:hidden">Pay {formatINR(finalTotal)} via UPI</span>
                          <span className="hidden sm:inline">Proceed to Pay via UPI / QR ({formatINR(finalTotal)})</span>
                        </span>
                      ) : (
                        <span>
                          <span className="sm:hidden">Pay {formatINR(finalTotal)}</span>
                          <span className="hidden sm:inline">Proceed to Pay ({formatINR(finalTotal)})</span>
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
