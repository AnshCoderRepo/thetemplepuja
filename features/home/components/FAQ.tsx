"use client";

import { useEffect, useState, useCallback } from "react";
import { MessageCircle, ChevronDown, HelpCircle, Sparkles } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/common";
import { faqs as defaultFaqs, getLocalizedFaqQ, getLocalizedFaqA, type FaqItem } from "@/lib/data";
import { getCatalogFaqs } from "@/lib/catalog";
import { fetchCatalog } from "@/lib/api";
import { useI18n } from "@/components/providers";

export default function FAQ() {
  const { t, locale } = useI18n();
  const [faqList, setFaqList] = useState<FaqItem[]>(() => getCatalogFaqs());
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default for immediate context

  const refreshFaqs = useCallback(async () => {
    try {
      const c = await fetchCatalog();
      if (c.faqs && Array.isArray(c.faqs) && c.faqs.length > 0) {
        setFaqList(c.faqs);
      } else {
        setFaqList(getCatalogFaqs());
      }
    } catch {
      setFaqList(getCatalogFaqs());
    }
  }, []);

  useEffect(() => {
    refreshFaqs();

    const handleUpdate = () => {
      refreshFaqs();
    };

    window.addEventListener("catalog-updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("catalog-updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [refreshFaqs]);

  const activeFaqs = faqList
    .filter((f) => f.active !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const displayFaqs = activeFaqs.length > 0 ? activeFaqs : defaultFaqs;

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  const supportContent = {
    hi: {
      title: "कोई अन्य प्रश्न है?",
      subtitle: "WhatsApp पर सीधे हमारे मंदिर समन्वयकों से बात करें। हम आपकी सेवा में सदैव तत्पर हैं।",
      btn: "व्हाट्सएप पर बात करें",
    },
    te: {
      title: "ఇంకా సందేహాలు ఉన్నాయా?",
      subtitle: "WhatsApp ద్వారా మా ప్రతినిధులతో నేరుగా మాట్లాడండి. మేము మీకు సహాయం చేయడానికి సిద్ధంగా ఉన్నాము.",
      btn: "మాతో చాట్ చేయండి",
    },
    ta: {
      title: "மேலும் கேள்விகள் உள்ளதா?",
      subtitle: "WhatsApp மூலம் எங்கள் கோயில் ஒருங்கிணைப்பாளர்களுடன் நேரடியாகப் பேசுங்கள். உதவ நாங்கள் தயாராக உள்ளோம்.",
      btn: "எங்களுடன் பேசுங்கள்",
    },
    en: {
      title: "Still have questions?",
      subtitle: "Talk directly with our temple coordinators on WhatsApp. We are here to assist you.",
      btn: "Chat with Us",
    },
  }[locale] || {
    title: "Still have questions?",
    subtitle: "Talk directly with our temple coordinators on WhatsApp. We are here to assist you.",
    btn: "Chat with Us",
  };

  return (
    <section id="faq" className="section-pad bg-cream relative overflow-hidden">
      <div className="container-px relative max-w-5xl mx-auto">
        <SectionHeading
          eyebrow={t("faq.title")}
          title={`${t("faq.title")} ${t("faq.titleHighlight")}`}
          subtitle={t("faq.subtitle")}
        />

        {/* Clean, Fast, Image-Free Accessible Devotional Accordion */}
        <div className="mt-8 sm:mt-12 space-y-3.5">
          {displayFaqs.map((faq, index) => {
            const question = getLocalizedFaqQ(faq, locale);
            const answer = getLocalizedFaqA(faq, locale);
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.id || index}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? "border-saffron-300 bg-white shadow-soft"
                    : "border-saffron-200/80 bg-white/70 hover:border-saffron-300 hover:bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400"
                >
                  <span className="font-display text-sm sm:text-base font-bold text-ink flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-saffron-100 text-saffron-800 text-xs font-bold">
                      {index + 1}
                    </span>
                    <span>{question}</span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-saffron-600 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 border-t border-saffron-100/70 mt-1">
                    <div className="pt-3 text-xs sm:text-sm text-ink-soft leading-relaxed space-y-2">
                      <p>{answer}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Support card */}
        <Reveal delay={150}>
          <div className="mx-auto mt-12 max-w-xl text-center">
            <div className="rounded-3xl border border-saffron-200/90 bg-white p-6 shadow-card sm:p-8">
              <span className="text-3xl">💬</span>
              <h3 className="mt-3 font-display text-lg font-bold text-ink">
                {supportContent.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-ink-soft">
                {supportContent.subtitle}
              </p>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-chat-widget"))}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-soft hover:bg-[#20bd5a] transition-all cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{supportContent.btn}</span>
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
