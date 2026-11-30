import { Flame, CheckCircle, PackageCheck, Sparkles } from "lucide-react";
import type { PujaContentDetails } from "@/lib/puja-content";

interface PujaVidhiAndSamagriProps {
  content: PujaContentDetails;
  pujaTitle: string;
}

export default function PujaVidhiAndSamagri({
  content,
  pujaTitle,
}: PujaVidhiAndSamagriProps) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* ── Left Column: Step-by-Step Vidhi ── */}
      <div className="lg:col-span-7 rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-8 shadow-card space-y-6">
        <div>
          <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider mb-2">
            <Flame className="h-4 w-4 text-orange-500" />
            <span>Authentic Vedic Anushthan</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Step-by-Step Puja Vidhi & Ritual Procedure
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-soft">
            Our certified Brahmins perform every stage strictly according to Vedic traditions and scriptures.
          </p>
        </div>

        <div className="space-y-4 relative before:absolute before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-saffron-100">
          {content.vidhi.map((step) => (
            <div key={step.step} className="relative flex items-start gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-saffron-500 to-amber-600 text-white font-bold text-xs shadow-sm ring-4 ring-white z-10">
                {step.step}
              </span>
              <div className="flex-1 rounded-2xl border border-saffron-100 bg-saffron-50/25 p-4 shadow-2xs">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-ink-soft leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Column: Required Sacred Samagri ── */}
      <div className="lg:col-span-5 rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-amber-50/50 via-white to-saffron-50/40 p-6 sm:p-8 shadow-card space-y-5">
        <div>
          <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider mb-2">
            <PackageCheck className="h-4 w-4 text-emerald-600" />
            <span>Pure & Sanctified Elements</span>
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 tracking-tight">
            Sacred Offerings & Samagri
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            You do not need to arrange anything. All authentic herbs, pure cow ghee, and holy waters are procured and consecrated by our team.
          </p>
        </div>

        <ul className="space-y-2.5">
          {content.samagri.map((item, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 rounded-xl border border-saffron-100 bg-white p-3 text-xs sm:text-sm text-ink font-medium shadow-2xs"
            >
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950 flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Purity Assurance:</strong> We exclusively use A2 desi cow ghee, organic unadulterated herbs, and pure Gangajal sourced directly from Haridwar/Varanasi.
          </p>
        </div>
      </div>
    </section>
  );
}
