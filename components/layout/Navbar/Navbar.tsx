"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, X, Phone, Mail, UserRound, ChevronRight, Wallet } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { useI18n, useLoginModal } from "@/components/providers";
import { BrandLogo } from "@/components/common";
import LanguageToggle from "@/components/common/LanguageToggle/LanguageToggle";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { getDevoteePhone, getDevoteeToken } from "@/lib/storage";
import { getProfileCopy } from "@/features/devotees/i18n/profileCopy";

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Puja", href: "/puja" },
  ...(SITE_CONFIG.features.showSradhaArpan
    ? [{ label: "Sradha Arpan", href: "/sradha-arpan" }]
    : []),
  { label: "Temples", href: "/temples" },
  { label: "Blog", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
];

interface NavbarProps {
  hasSolidBackground?: boolean;
}

export default function Navbar({ hasSolidBackground = true }: NavbarProps) {
  const { t, locale, setLocale } = useI18n();
  const { openLoginModal } = useLoginModal();
  const profileCopy = getProfileCopy(locale);
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [devoteeAccount, setDevoteeAccount] = useState<{
    name?: string;
    phone?: string;
    photoUrl?: string;
    walletBalance?: number;
  } | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    const handleCloseMobileMenu = () => setMobileMenuOpen(false);
    window.addEventListener("close-mobile-menu", handleCloseMobileMenu);
    return () => window.removeEventListener("close-mobile-menu", handleCloseMobileMenu);
  }, []);

  useEffect(() => {
    let active = true;

    const syncDevoteeAccount = async () => {
      const token = getDevoteeToken();
      const phone = getDevoteePhone();

      if (!token && !phone) {
        try {
          const res = await fetch("/api/users/me", { cache: "no-store" });
          if (!active) return;
          if (res.ok) {
            const data = (await res.json().catch(() => null)) as {
              authenticated?: boolean;
              user?: { name?: string; phone?: string; photoUrl?: string; walletBalance?: number };
            } | null;
            if (data?.authenticated && data.user) {
              setAvatarFailed(false);
              setDevoteeAccount({
                name: data.user.name,
                phone: data.user.phone,
                photoUrl: data.user.photoUrl,
                walletBalance: data.user.walletBalance,
              });
              return;
            }
          }
        } catch {
          // ignore network errors
        }
        if (active) setDevoteeAccount(null);
        return;
      }

      if (active) {
        setDevoteeAccount((prev) => prev || { phone: phone || undefined });
      }

      try {
        const res = await fetch("/api/users/me", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!active) return;
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as {
            authenticated?: boolean;
            user?: { name?: string; phone?: string; photoUrl?: string; walletBalance?: number };
          } | null;
          if (data?.authenticated && data.user) {
            setAvatarFailed(false);
            setDevoteeAccount({
              name: data.user.name,
              phone: data.user.phone,
              photoUrl: data.user.photoUrl,
              walletBalance: data.user.walletBalance,
            });
            return;
          }
        }
        if (res.status === 401 && active) {
          setDevoteeAccount(null);
        }
      } catch {
        // offline fallback keeps existing client session indicator
      }
    };

    void syncDevoteeAccount();
    window.addEventListener("devotee-session-changed", syncDevoteeAccount);
    window.addEventListener("devotee-auth-changed", syncDevoteeAccount);
    window.addEventListener("storage", syncDevoteeAccount);
    return () => {
      active = false;
      window.removeEventListener("devotee-session-changed", syncDevoteeAccount);
      window.removeEventListener("devotee-auth-changed", syncDevoteeAccount);
      window.removeEventListener("storage", syncDevoteeAccount);
    };
  }, [pathname]);

  const profileHref = devoteeAccount?.phone
    ? `/profile?phone=${encodeURIComponent(devoteeAccount.phone)}`
    : "/profile";
  const profileInitial = (devoteeAccount?.name?.trim()[0] || "").toUpperCase();

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        window.dispatchEvent(new CustomEvent("close-ai-guide"));
      }
      return next;
    });
  };

  const activeNavLinks = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.bookPooja"), href: "/puja" },
    ...(SITE_CONFIG.features.showSradhaArpan
      ? [{ label: t("nav.sradhaArpan"), href: "/sradha-arpan" }]
      : []),
    { label: t("nav.temples"), href: "/temples" },
    { label: t("nav.blog"), href: "/blog" },
    { label: t("nav.contact"), href: "/contact" },
  ];

  return (
    <>
      {/* Main Navbar */}
      <nav className="container-px flex items-center justify-between gap-1.5 sm:gap-3 py-2 sm:py-2.5 md:py-3">
        {/* Brand Logo & Wordmark (no white card background) */}
        <Link
          href="/"
          className="group flex items-center shrink-0 min-w-0"
          aria-label={SITE_CONFIG.brandName}
        >
          <BrandLogo variant={hasSolidBackground ? "light" : "dark"} />
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {activeNavLinks.map((link) => {
            const isInternal = link.href.startsWith("/") && !link.href.startsWith("/#");
            const isBookPoojaActive =
              link.href === "/puja" &&
              (pathname === "/puja" ||
                pathname?.startsWith("/puja/") ||
                pathname === "/book" ||
                pathname?.startsWith("/book/"));
            const isActive =
              (isInternal &&
                (pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href)))) ||
              isBookPoojaActive;

            const linkStyles = isActive
              ? "bg-saffron-500 text-white font-bold shadow-xs hover:bg-saffron-600"
              : hasSolidBackground
              ? "text-ink-soft hover:bg-saffron-50 hover:text-saffron-700"
              : "text-amber-100 hover:text-white hover:bg-white/10";

            return isInternal ? (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                onClick={(e) => {
                  if (pathname === link.href) {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-all ${linkStyles}`}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  if (link.href === "/#contact" || link.href === "#contact") {
                    e.preventDefault();
                    window.dispatchEvent(new CustomEvent("open-chat-widget"));
                  }
                }}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-all ${
                  hasSolidBackground
                    ? "text-ink-soft hover:bg-saffron-50 hover:text-saffron-700"
                    : "text-amber-100 hover:text-white hover:bg-white/10"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Desktop Action & Mobile Menu Button */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Language Switcher in Navbar */}
          <LanguageToggle />

          {devoteeAccount ? (
            <Link
              href={profileHref}
              prefetch={true}
              aria-label={
                devoteeAccount.name
                  ? `Account Profile (${devoteeAccount.name})`
                  : "Account Profile"
              }
              title={devoteeAccount.name || "Account Profile"}
              className={`hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-full border p-0.5 transition-all shrink-0 ${pathname === "/profile"
                  ? "border-saffron-500 bg-saffron-50 ring-2 ring-saffron-200 shadow-xs"
                  : "border-saffron-200 bg-white hover:border-saffron-400 hover:bg-saffron-50"
                }`}
            >
              <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-saffron-500 to-maroon-600 text-xs font-bold text-white">
                {devoteeAccount.photoUrl && !avatarFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={devoteeAccount.photoUrl}
                    alt={devoteeAccount.name || "Account Profile"}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : profileInitial ? (
                  <span>{profileInitial}</span>
                ) : (
                  <UserRound className="h-4 w-4" />
                )}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="btn-outline hidden !px-4 !py-2.5 text-xs lg:inline-flex cursor-pointer"
            >
              {t("nav.login")}
            </button>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={toggleMobileMenu}
            className="flex h-9 w-9 sm:h-10 sm:w-10 md:h-11 md:w-11 items-center justify-center rounded-full border border-saffron-200 bg-white text-ink transition-colors hover:bg-saffron-50 lg:hidden shrink-0"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div
        className={`overflow-hidden bg-cream/95 backdrop-blur-md transition-all duration-300 lg:hidden ${
          mobileMenuOpen ? "max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-saffron-200" : "max-h-0"
        }`}
      >
        <div className="container-px flex flex-col gap-2 py-4 pb-8">
          {/* Mobile Sidebar Profile Icon & Account Shortcut */}
          {devoteeAccount ? (
            <Link
              href={profileHref}
              onClick={() => setMobileMenuOpen(false)}
              className="mb-1 flex items-center justify-between gap-3 rounded-2xl border border-saffron-200 bg-white px-3.5 py-2.5 shadow-xs hover:border-saffron-400 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-saffron-500 to-maroon-600 text-xs font-bold text-white shadow-xs">
                  {devoteeAccount.photoUrl && !avatarFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={devoteeAccount.photoUrl}
                      alt={devoteeAccount.name || "Account Profile"}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : profileInitial ? (
                    <span>{profileInitial}</span>
                  ) : (
                    <UserRound className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink truncate">
                    {devoteeAccount.name || profileCopy.sidebar.myAccountProfile}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-[10.5px]">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 whitespace-nowrap">
                      <Wallet className="h-3 w-3 shrink-0" />
                      {formatINR(devoteeAccount.walletBalance ?? 0)}
                    </span>
                    <span className="text-saffron-700 font-semibold whitespace-nowrap">
                      {profileCopy.sidebar.viewProfile}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-saffron-600 shrink-0" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openLoginModal();
              }}
              className="mb-1 flex w-full items-center justify-between gap-3 rounded-2xl border border-saffron-200 bg-white px-3.5 py-2.5 text-left shadow-xs hover:border-saffron-400 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron-50 border border-saffron-200 text-saffron-700">
                  <UserRound className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink truncate">
                    {profileCopy.sidebar.devoteeAccount}
                  </p>
                  <p className="text-[11px] font-semibold text-saffron-700 truncate">
                    {t("nav.login")} / {profileCopy.sidebar.profileSuffix}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-saffron-600 shrink-0" />
            </button>
          )}

          {activeNavLinks.map((link) => {
            const isInternal = link.href.startsWith("/") && !link.href.startsWith("/#");
            const isBookPoojaActive =
              link.href === "/puja" &&
              (pathname === "/puja" ||
                pathname?.startsWith("/puja/") ||
                pathname === "/book" ||
                pathname?.startsWith("/book/"));
            const isActive =
              (isInternal &&
                (pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href)))) ||
              isBookPoojaActive;

            return isInternal ? (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (pathname === link.href) {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-saffron-100 text-saffron-800 font-bold"
                    : "text-ink hover:bg-saffron-50 hover:text-saffron-700"
                }`}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  if (link.href === "/#contact" || link.href === "#contact") {
                    e.preventDefault();
                    window.dispatchEvent(new CustomEvent("open-chat-widget"));
                  }
                }}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-saffron-50 hover:text-saffron-700"
              >
                {link.label}
              </a>
            );
          })}

          {/* Quick Language Selector for Mobile Drawer */}
          <div className="mt-2 rounded-xl border border-saffron-200/80 bg-white/80 p-2.5">
            <p className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-2 flex items-center gap-1.5 px-1">
              <Globe className="h-3.5 w-3.5 text-saffron-600" />
              <span>Language / भाषा</span>
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {[...SUPPORTED_LANGUAGES]
                .sort((a, b) => (a.code === "hi" ? -1 : b.code === "hi" ? 1 : 0))
                .map((lang) => {
                const isSelected = lang.code === locale;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLocale(lang.code);
                    }}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-gradient-to-r from-saffron-600 to-saffron-700 text-white shadow-xs"
                        : "bg-saffron-50/70 text-ink hover:bg-saffron-100/70"
                    }`}
                  >
                    <span>{lang.nativeName}</span>
                    <span className={`text-[10px] ${isSelected ? "text-amber-100" : "text-ink-soft"}`}>
                      {lang.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Customer Care Contact in Mobile Drawer */}
          <div className="mt-1 flex items-center justify-between gap-3 rounded-xl border border-saffron-200/80 bg-white/90 px-3.5 py-2.5">
            <p className="text-[10px] font-bold text-ink-muted uppercase tracking-wider">
              Customer Care
            </p>
            <div className="flex items-center gap-2">
              {(SITE_CONFIG.contact.phoneDisplay || SITE_CONFIG.contact.phoneRaw) && (
                <a
                  href={`tel:${SITE_CONFIG.contact.phoneRaw || SITE_CONFIG.contact.phoneDisplay}`}
                  aria-label={`Call Customer Care (${SITE_CONFIG.contact.phoneDisplay || SITE_CONFIG.contact.phoneRaw})`}
                  title={SITE_CONFIG.contact.phoneDisplay || SITE_CONFIG.contact.phoneRaw}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                </a>
              )}
              <a
                href={`mailto:${SITE_CONFIG.contact.email}`}
                aria-label={`Email Customer Care (${SITE_CONFIG.contact.email})`}
                title={SITE_CONFIG.contact.email}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-saffron-200 bg-saffron-50 text-saffron-700 hover:bg-saffron-100 transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
