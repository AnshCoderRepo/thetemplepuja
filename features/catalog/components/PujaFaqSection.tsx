import { HelpCircle, ChevronDown } from "lucide-react";
import type { PujaFaq } from "@/lib/puja-content";

interface PujaFaqSectionProps {
  faqs: PujaFaq[];
  pujaTitle: string;
}

export default function PujaFaqSection({
  faqs,
  pujaTitle,
}: PujaFaqSectionProps) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-8 shadow-card space-y-6">
      <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider">
        <HelpCircle className="h-4 w-4 text-saffron-600" />
        <span>Frequently Asked Questions</span>
      </div>

      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Common Questions About {pujaTitle}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-ink-soft">
          Answers to everything you need to know about online booking, gotra sankalp, live streaming, and prasad delivery.
        </p>
      </div>

      <div className="space-y-3 pt-2">
        {faqs.map((faq, index) => (
          <details
            key={index}
            className="group rounded-2xl border border-saffron-100 bg-saffron-50/20 p-4 sm:p-5 transition-all open:bg-saffron-50/50 open:border-saffron-300"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-3 font-bold text-sm sm:text-base text-slate-900 list-none select-none">
              <span>{faq.question}</span>
              <ChevronDown className="h-4 w-4 text-saffron-600 shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="mt-3 pt-3 border-t border-saffron-100 text-xs sm:text-sm text-ink-soft leading-relaxed">
              <p>{faq.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
