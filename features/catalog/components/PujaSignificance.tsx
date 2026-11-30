import { Sparkles, BookOpen, Shield, Heart, Award, Sun } from "lucide-react";
import type { PujaContentDetails } from "@/lib/puja-content";

interface PujaSignificanceProps {
  content: PujaContentDetails;
  pujaTitle: string;
}

const BENEFIT_ICONS = [Sparkles, Shield, Heart, Award, Sun];

export default function PujaSignificance({
  content,
  pujaTitle,
}: PujaSignificanceProps) {
  return (
    <section className="space-y-6">
      {/* Significance Box */}
      <div className="rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-8 shadow-card">
        <div className="flex items-center gap-2.5 text-saffron-800 font-bold text-xs uppercase tracking-wider mb-3">
          <BookOpen className="h-4 w-4 text-saffron-600" />
          <span>Vedic Scriptures & Puranic Origins</span>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Spiritual Significance of {pujaTitle}
        </h2>

        <div className="mt-4 prose prose-slate max-w-none text-sm sm:text-base text-ink-soft leading-relaxed space-y-3">
          <p>{content.significance}</p>
          {content.hindiSignificance && (
            <div className="mt-3 rounded-2xl border-l-4 border-saffron-500 bg-saffron-50/50 p-4 text-ink italic">
              <span className="block font-semibold text-xs text-saffron-900 mb-1">
                🇮🇳 पौराणिक महात्म्य:
              </span>
              <p className="text-sm not-italic">{content.hindiSignificance}</p>
            </div>
          )}
        </div>
      </div>

      {/* Divine Benefits Grid */}
      {content.benefits && content.benefits.length > 0 && (
        <div className="rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-saffron-50/40 via-white to-amber-50/30 p-6 sm:p-8 shadow-card">
          <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider mb-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Divine Blessings & Sankalp Siddhi</span>
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-5">
            Key Spiritual & Material Benefits
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.benefits.map((benefit, index) => {
              const Icon = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
              return (
                <div
                  key={index}
                  className="flex items-start gap-3 rounded-2xl border border-saffron-100 bg-white p-4 shadow-2xs hover:border-saffron-300 transition-all hover:shadow-xs"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-saffron-100 text-saffron-700">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="font-bold text-sm text-slate-900 block leading-snug">
                      {benefit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
