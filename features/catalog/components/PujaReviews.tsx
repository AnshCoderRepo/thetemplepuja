import { Star, ShieldCheck, MessageSquareQuote } from "lucide-react";
import type { DevoteeReview } from "@/lib/puja-content";

interface PujaReviewsProps {
  reviews: DevoteeReview[];
  pujaTitle: string;
}

export default function PujaReviews({
  reviews,
  pujaTitle,
}: PujaReviewsProps) {
  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-white via-saffron-50/20 to-white p-6 sm:p-8 shadow-card space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider mb-1">
            <MessageSquareQuote className="h-4 w-4 text-saffron-600" />
            <span>Devotee Experiences</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Devotee Testimonials for {pujaTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-saffron-100/70 border border-saffron-200 px-3.5 py-1.5 self-start sm:self-auto">
          <div className="flex text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />
            ))}
          </div>
          <span className="text-xs font-bold text-saffron-950">
            5.0 out of 5 Rating
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="flex flex-col justify-between rounded-2xl border border-saffron-100 bg-white p-5 shadow-2xs hover:shadow-xs transition-shadow"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex text-amber-500">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-amber-500" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <ShieldCheck className="h-3 w-3" />
                  Verified Seva
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink leading-relaxed italic">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-saffron-100/80 text-xs">
              <span className="font-bold text-slate-900 block">{rev.name}</span>
              <span className="text-[11px] text-ink-soft block">{rev.city}</span>
              <span className="text-[10px] text-saffron-800 font-semibold block mt-0.5">
                {rev.packageType} • {rev.date}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
