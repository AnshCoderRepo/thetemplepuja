import Link from "next/link";
import Image from "next/image";
import { Sparkles, Landmark, BookOpen, ArrowRight } from "lucide-react";
import type { Pooja, Temple } from "@/lib/data";
import type { BlogPost } from "@/lib/blog-data";
import { formatINR } from "@/lib/format";

interface PujaRelatedContentProps {
  relatedPujas: Pooja[];
  relatedTemples: Temple[];
  relatedBlogs: BlogPost[];
}

export default function PujaRelatedContent({
  relatedPujas,
  relatedTemples,
  relatedBlogs,
}: PujaRelatedContentProps) {
  return (
    <section className="space-y-12">
      {/* ── 1. Related Pujas ── */}
      {relatedPujas && relatedPujas.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-800 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-saffron-600" />
                Sacred Vedic Rituals
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
                Related Poojas & Havan Ceremonies
              </h2>
            </div>
            <Link
              href="/book"
              className="text-xs font-bold text-saffron-700 hover:text-saffron-800 transition-colors flex items-center gap-1"
            >
              <span>View All 50+ Pujas</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedPujas.map((p) => (
              <Link
                key={p.slug}
                href={`/puja/${p.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-saffron-200/90 bg-white p-5 shadow-card hover:border-saffron-500 hover:shadow-soft transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-saffron-100 text-lg">
                      {p.emoji || "🪔"}
                    </span>
                    <span className="text-[11px] font-bold text-saffron-800 bg-saffron-50 px-2 py-0.5 rounded-md border border-saffron-100">
                      {p.category || "Vedic Seva"}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-saffron-700 transition-colors line-clamp-1">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-ink-soft line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-saffron-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-ink-soft block">Starting at</span>
                    <span className="font-extrabold text-saffron-950 text-sm">
                      {formatINR(p.price)}
                    </span>
                  </div>
                  <span className="font-bold text-saffron-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    <span>View Seva</span>
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── 2. Related Temples ── */}
      {relatedTemples && relatedTemples.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-800 flex items-center gap-1.5">
                <Landmark className="h-3.5 w-3.5 text-saffron-600" />
                Holy Kshetra & Tirthas
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
                Associated Sacred Temples
              </h2>
            </div>
            <Link
              href="/temples"
              className="text-xs font-bold text-saffron-700 hover:text-saffron-800 transition-colors flex items-center gap-1"
            >
              <span>Explore All Temples</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {relatedTemples.map((t) => (
              <Link
                key={t.slug}
                href={`/temples/${t.slug}`}
                className="group flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-saffron-200/90 bg-white p-4 shadow-card hover:border-saffron-500 hover:shadow-soft transition-all duration-300"
              >
                <div className="relative aspect-[16/10] sm:aspect-square w-full sm:w-28 shrink-0 overflow-hidden rounded-xl border border-saffron-100 bg-slate-900">
                  <Image
                    src={t.image || "/logo.jpeg"}
                    alt={t.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="120px"
                  />
                </div>
                <div className="space-y-1 w-full">
                  <span className="text-[10px] font-bold text-saffron-800 uppercase tracking-wider block">
                    {t.city}, {t.state}
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-saffron-700 transition-colors">
                    {t.name}
                  </h3>
                  <p className="text-xs text-ink-soft line-clamp-2 leading-relaxed">
                    {t.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-saffron-600 pt-1">
                    <span>Visit Temple Profile</span>
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── 3. Related Blog Articles ── */}
      {relatedBlogs && relatedBlogs.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-800 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-saffron-600" />
                Spiritual Insights & Guides
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
                Related Articles & Ritual Guides
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-xs font-bold text-saffron-700 hover:text-saffron-800 transition-colors flex items-center gap-1"
            >
              <span>Read Devotional Blog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {relatedBlogs.map((b) => (
              <Link
                key={b.slug}
                href={`/blog/${b.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-saffron-200/90 bg-white p-5 shadow-card hover:border-saffron-500 hover:shadow-soft transition-all duration-300"
              >
                <div>
                  <span className="text-[10px] font-bold text-saffron-800 uppercase tracking-wider block mb-1">
                    {b.category} • {b.readTime}
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-saffron-700 transition-colors leading-snug">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-ink-soft line-clamp-2 leading-relaxed">
                    {b.excerpt}
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-saffron-100 flex items-center justify-between text-xs font-semibold text-saffron-600">
                  <span>Read Article</span>
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
