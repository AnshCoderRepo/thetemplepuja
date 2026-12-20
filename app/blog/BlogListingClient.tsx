"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  Clock,
  ArrowRight,
  Search,
  Sparkles,
  BookOpen,
  Filter,
  X,
} from "lucide-react";
import type { BlogPost } from "@/lib/blog-data";
import { isConfiguredImageSource, resolveSafeImageSrc } from "@/lib/image-utils";

interface BlogListingClientProps {
  initialPosts: BlogPost[];
}

export default function BlogListingClient({ initialPosts }: BlogListingClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Extract distinct categories from articles
  const categories = useMemo(() => {
    const set = new Set<string>();
    initialPosts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["all", ...Array.from(set)];
  }, [initialPosts]);

  // Filter posts by category and search term
  const filteredPosts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return initialPosts.filter((post) => {
      const matchCat =
        selectedCategory === "all" ||
        post.category.toLowerCase() === selectedCategory.toLowerCase();

      if (!matchCat) return false;
      if (!q) return true;

      const titleMatch = post.title.toLowerCase().includes(q);
      const excerptMatch = post.excerpt.toLowerCase().includes(q);
      const tagMatch = post.tags.some((t) => t.toLowerCase().includes(q));
      const authorMatch = post.author.toLowerCase().includes(q);

      return titleMatch || excerptMatch || tagMatch || authorMatch;
    });
  }, [initialPosts, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Search and Category Filter Toolbar */}
      <div className="rounded-2xl border border-saffron-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-saffron-600" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rituals, festivals, mantras, or astrological guides..."
              className="w-full rounded-xl border border-saffron-200 bg-saffron-50/30 pl-10 pr-9 py-2.5 text-xs text-ink placeholder:text-ink-soft/50 outline-none focus:border-saffron-500 focus:bg-white focus:ring-2 focus:ring-saffron-200 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink p-0.5"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Results count pill */}
          <div className="flex items-center justify-between sm:justify-end gap-2 text-xs font-semibold text-ink-soft">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-50 border border-saffron-200/80 text-saffron-900 text-[11px] font-bold">
              <BookOpen className="h-3.5 w-3.5 text-saffron-600" />
              <span>{filteredPosts.length} Guides Available</span>
            </span>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
          <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider flex items-center gap-1 shrink-0 mr-1">
            <Filter className="h-3 w-3 text-saffron-600" />
            <span>Category:</span>
          </span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const label = cat === "all" ? "All Guides" : cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? "bg-gradient-to-r from-saffron-500 to-saffron-600 text-white shadow-xs"
                    : "bg-saffron-50/80 text-ink-soft hover:bg-saffron-100 hover:text-ink border border-saffron-200/60"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-saffron-200 bg-white p-12 text-center shadow-soft max-w-md mx-auto">
          <span className="text-4xl">🔍</span>
          <h2 className="mt-4 font-display text-lg font-bold text-ink">No Guides Found</h2>
          <p className="mt-2 text-xs text-ink-soft leading-relaxed">
            We couldn&apos;t find any spiritual articles matching &ldquo;{searchQuery || selectedCategory}&rdquo;. Try another search term or reset filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-saffron-600 px-4 py-2 text-xs font-bold text-white hover:bg-saffron-700 transition-colors shadow-2xs"
          >
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post, idx) => (
            <article
              key={post.slug}
              className="group flex flex-col overflow-hidden rounded-3xl border border-saffron-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-saffron-300 hover:shadow-card"
            >
              {/* Article Image Container */}
              <Link
                href={`/blog/${post.slug}`}
                className="relative h-52 w-full overflow-hidden bg-slate-100 block"
              >
                {(() => {
                  const safeImg = resolveSafeImageSrc(post.imageUrl);
                  return (
                    <Image
                      src={safeImg}
                      alt={post.imageAlt || post.title}
                      fill
                      priority={idx === 0}
                      unoptimized={!isConfiguredImageSource(safeImg)}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  );
                })()}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                <span className="absolute bottom-3 left-3.5 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-amber-200 border border-white/20">
                  {post.category}
                </span>
              </Link>

              {/* Article Details */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  {/* Meta info */}
                  <div className="flex items-center gap-3 text-[11px] text-ink-soft mb-2.5">
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar className="h-3.5 w-3.5 text-saffron-600" />
                      {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-saffron-600" />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-ink group-hover:text-saffron-700 transition-colors line-clamp-2 leading-snug">
                    <Link href={`/blog/${post.slug}`}>
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-xs text-ink-soft line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-saffron-100/70 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-saffron-100 text-saffron-800 text-xs font-bold">
                      🕉️
                    </div>
                    <div className="text-[11px]">
                      <p className="font-bold text-ink leading-tight">{post.author}</p>
                      <p className="text-[10px] text-ink-soft">{post.authorRole}</p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-saffron-600 hover:text-saffron-700 transition-colors"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
