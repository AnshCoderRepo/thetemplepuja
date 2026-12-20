import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Eye,
  HelpCircle,
  Table as TableIcon,
  Building2,
  Flame,
} from "lucide-react";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import {
  activeBlogPosts,
  getAllBlogSlugs,
  isPostPublished,
  resolveBlogPostBySlug,
  type BlogPost,
} from "@/lib/blog-data";
import { getResolvedCatalog } from "@/lib/server-store";
import { SITE_URL, breadcrumbListLd, blogPostingLd, pujaFaqLd } from "@/lib/seo";
import { BlogViewTracker } from "@/components/analytics";
import { isConfiguredImageSource, resolveSafeImageSrc } from "@/lib/image-utils";

export const dynamic = "force-dynamic";

function formatBlogDate(dateStr?: string): string {
  if (!dateStr) return "Recent Guide";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getResolvedCatalog();
  const post = resolveBlogPostBySlug(slug, catalog.blogs, true);

  if (!post) {
    return {
      title: "Article Not Found | TemplePujaSewa",
      description: "The requested spiritual guide could not be found or has been moved.",
      robots: { index: false, follow: false },
    };
  }

  const isPublished = isPostPublished(post);
  const articleUrl =
    post.canonicalUrl && post.canonicalUrl.startsWith("http")
      ? post.canonicalUrl
      : `${SITE_URL}/blog/${post.slug}`;
  const metaTitle = post.seoTitle || `${post.title} | TemplePujaSewa Spiritual Blog`;
  const metaDesc = post.seoDescription || post.excerpt || post.title;
  const safeImg = resolveSafeImageSrc(post.imageUrl);
  const bannerImage = safeImg.startsWith("http") ? safeImg : `${SITE_URL}${safeImg}`;
  const safeTags = Array.isArray(post.tags) ? post.tags : [];

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      title: post.title,
      description: metaDesc,
      url: articleUrl,
      siteName: "TemplePujaSewa",
      locale: "en_IN",
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: post.author ? [post.author] : ["TemplePujaSewa Editorial"],
      tags: safeTags,
      images: [
        {
          url: bannerImage,
          width: 1200,
          height: 630,
          alt: post.imageAlt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: metaDesc,
      images: [bannerImage],
    },
    robots: {
      index: isPublished,
      follow: isPublished,
    },
  };
}

export default async function BlogPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const isPreview =
    resolvedSearchParams?.preview === "true" || resolvedSearchParams?.preview === "1";

  const catalog = await getResolvedCatalog();
  const post = resolveBlogPostBySlug(slug, catalog.blogs, isPreview);

  if (!post) {
    notFound();
  }

  // Never display unpublished drafts to ordinary visitors unless explicitly in admin preview mode
  if (!isPostPublished(post) && !isPreview) {
    notFound();
  }

  const articleUrl =
    post.canonicalUrl && post.canonicalUrl.startsWith("http")
      ? post.canonicalUrl
      : `${SITE_URL}/blog/${post.slug}`;

  const safeHeroImg = resolveSafeImageSrc(post.imageUrl);
  const safeTags = Array.isArray(post.tags) ? post.tags : [];
  const safeFaqs = Array.isArray(post.faqs)
    ? post.faqs.filter((f) => f && f.question && f.answer)
    : [];
  const safeSections = Array.isArray(post.content?.sections)
    ? post.content.sections
    : [];
  const introText = post.content?.introduction || post.excerpt || "";
  const conclusionText = post.content?.conclusion || "";

  // JSON-LD structured data for Google Search (BlogPosting, BreadcrumbList, and FAQPage)
  const structuredData: Record<string, unknown>[] = [
    blogPostingLd(post, articleUrl),
    breadcrumbListLd([
      { name: "Home", url: "/" },
      { name: "Spiritual Blog", url: "/blog" },
      { name: post.title, url: `/blog/${post.slug}` },
    ]),
  ];

  if (safeFaqs.length > 0) {
    structuredData.push(pujaFaqLd(safeFaqs));
  }

  const relatedPosts = activeBlogPosts(catalog.blogs)
    .filter((p) => p.slug !== post.slug)
    .slice(0, 2);

  return (
    <>
      <JsonLd data={structuredData} />
      <BlogViewTracker title={post.title} slug={post.slug} />
      <main className="bg-cream min-h-screen pt-20 sm:pt-32 md:pt-40 lg:pt-44 pb-20">
        {/* Breadcrumbs Navigation */}
        <nav aria-label="Breadcrumb" className="container-px max-w-4xl mx-auto py-3">
          <ol className="flex items-center gap-1.5 text-xs text-ink-soft">
            <li>
              <Link href="/" className="hover:text-saffron-700 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <ChevronRight className="h-3 w-3 text-slate-400" />
            </li>
            <li>
              <Link href="/blog" className="hover:text-saffron-700 transition-colors">
                Spiritual Blog
              </Link>
            </li>
            <li>
              <ChevronRight className="h-3 w-3 text-slate-400" />
            </li>
            <li className="font-semibold text-ink truncate max-w-[200px] sm:max-w-none">
              {post.title}
            </li>
          </ol>
        </nav>

        {/* Article Container */}
        <article className="container-px max-w-4xl mx-auto mt-2">
          {/* Draft Preview Banner */}
          {isPreview && !isPostPublished(post) && (
            <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-amber-950 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-200 text-amber-900">
                  <Eye className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold leading-tight">Admin Preview Mode</p>
                  <p className="text-[11px] text-amber-800">
                    This post is currently in <span className="font-semibold uppercase tracking-wider">{post.status || "draft"}</span> status and is invisible to public visitors and search engines.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-amber-200 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900 shrink-0">
                {post.status || "Draft"}
              </span>
            </div>
          )}

          {/* Article Header */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-saffron-100 px-3 py-1 text-xs font-bold text-saffron-800 border border-saffron-200">
                {post.category}
              </span>
              <span className="text-xs text-ink-soft flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-saffron-600" />
                {post.readTime}
              </span>
              <span className="text-xs text-ink-soft">•</span>
              <span className="text-xs text-ink-soft flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-saffron-600" />
                {formatBlogDate(post.publishedAt)}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-ink leading-tight">
              {post.title}
            </h1>

            {/* Author Byline */}
            <div className="flex items-center justify-between border-y border-saffron-100/80 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-saffron-500 to-saffron-600 text-white font-bold text-sm shadow-soft">
                  🕉️
                </div>
                <div>
                  <p className="text-xs font-bold text-ink">{post.author || "TemplePujaSewa Editorial"}</p>
                  <p className="text-[11px] text-ink-soft">{post.authorRole || "Vedic Spiritual Desk"}</p>
                </div>
              </div>

              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-semibold text-saffron-700 hover:text-saffron-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Guides</span>
              </Link>
            </div>
          </header>

          {/* Featured Image */}
          <div className="relative mt-6 h-64 sm:h-80 md:h-96 w-full overflow-hidden rounded-3xl border border-saffron-100 shadow-card">
            <Image
              src={safeHeroImg}
              alt={post.imageAlt || post.title}
              fill
              priority
              unoptimized={!isConfiguredImageSource(safeHeroImg)}
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>

          {/* Article Body Content */}
          <div className="mt-8 rounded-3xl border border-saffron-100/90 bg-white p-6 sm:p-10 shadow-soft space-y-8">
            {/* Introduction */}
            {introText && (
              <div className="border-l-4 border-saffron-500 pl-4 py-1 italic bg-saffron-50/40 rounded-r-xl">
                <p className="text-sm sm:text-base leading-relaxed text-slate-700 font-medium">
                  {introText}
                </p>
              </div>
            )}

            {/* Sections */}
            {safeSections.map((section, idx) => (
              <section key={idx} className="space-y-3.5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
                  {section.heading}
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                  {section.body}
                </p>

                {section.keyPoints && section.keyPoints.length > 0 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2 mt-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 block">
                      Key Vedic Insights:
                    </span>
                    <ul className="space-y-1.5">
                      {section.keyPoints.map((point, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2 text-xs text-slate-800">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}

            {/* Optional Structured Table */}
            {post.table && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <TableIcon className="h-4 w-4 text-saffron-600" />
                  <span>{post.table.caption || "Vedic Guide Table"}</span>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-saffron-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-saffron-50 text-saffron-950 font-bold border-b border-saffron-200">
                      <tr>
                        {post.table.headers.map((header, hIdx) => (
                          <th key={hIdx} className="p-3 whitespace-nowrap">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-saffron-100">
                      {post.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-amber-50/40 transition-colors">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="p-3 text-slate-700">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Conclusion */}
            {conclusionText && (
              <section className="space-y-3 pt-4 border-t border-saffron-100">
                <h3 className="font-display text-lg font-bold text-ink">
                  Summary & Divine Grace
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                  {conclusionText}
                </p>
              </section>
            )}

            {/* Optional Frequently Asked Questions */}
            {safeFaqs.length > 0 && (
              <section className="space-y-4 pt-6 border-t border-saffron-100">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-saffron-600" />
                  <h3 className="font-display text-lg sm:text-xl font-bold text-ink">
                    Frequently Asked Questions
                  </h3>
                </div>
                <div className="space-y-3">
                  {safeFaqs.map((faq, fIdx) => (
                    <details
                      key={fIdx}
                      className="group rounded-2xl border border-saffron-200/80 bg-cream/15 p-4 transition-colors open:bg-saffron-50/40"
                    >
                      <summary className="flex cursor-pointer items-center justify-between text-xs sm:text-sm font-bold text-ink list-none">
                        <span>{faq.question}</span>
                        <span className="text-saffron-600 transition-transform group-open:rotate-180">
                          ▼
                        </span>
                      </summary>
                      <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-saffron-100 pt-2">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Contextual Internal Link: Related Sacred Puja */}
            {post.relatedPoojaSlug && (
              <div className="rounded-2xl border border-saffron-300 bg-gradient-to-r from-saffron-50 via-white to-amber-50 p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-700 block">
                    Recommended Online Vedic Seva
                  </span>
                  <h4 className="font-display text-base font-bold text-ink">
                    Participate in {post.relatedPoojaTitle || "Sacred Vedic Puja"}
                  </h4>
                  <p className="text-xs text-ink-soft">
                    Book your personalized Gotra Sankalp with certified Vedic pandits and receive blessed prasad.
                  </p>
                </div>

                <Link
                  href={`/puja/${post.relatedPoojaSlug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 text-white px-5 py-2.5 text-xs font-bold shadow-soft transition-all shrink-0 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Book This Puja</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            {/* Contextual Internal Link: Associated Holy Temple */}
            {post.relatedTempleSlug && (
              <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50/70 via-white to-saffron-50/50 p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <Building2 className="h-5 w-5 text-saffron-600" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 block">
                      Associated Sacred Kshetra
                    </span>
                    <h5 className="font-display text-sm font-bold text-ink">
                      {post.relatedTempleTitle || "Sacred Hindu Temple"}
                    </h5>
                    <p className="text-[11px] text-ink-soft">
                      Explore temple history, darshan timings, sacred festivals, and pilgrimage guide.
                    </p>
                  </div>
                </div>

                <Link
                  href={`/temples/${post.relatedTempleSlug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-saffron-300 bg-white px-4 py-2 text-xs font-bold text-saffron-800 hover:bg-saffron-50 transition-colors shrink-0"
                >
                  <span>View Temple Guide</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}

            {/* Tags */}
            {safeTags.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-ink mr-1">Tags:</span>
                {safeTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-saffron-50 px-2.5 py-1 text-[11px] font-semibold text-saffron-800 border border-saffron-200/50"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <div className="mt-12 space-y-4">
              <h3 className="font-display text-xl font-bold text-ink">
                Related Spiritual Articles
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {relatedPosts.map((rel) => {
                  const safeRelImg = resolveSafeImageSrc(rel.imageUrl);
                  return (
                    <Link
                      key={rel.slug}
                      href={`/blog/${rel.slug}`}
                      className="group rounded-2xl border border-saffron-100 bg-white p-4 shadow-soft transition-all hover:border-saffron-300 hover:shadow-card flex items-start gap-3.5"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                        <Image
                          src={safeRelImg}
                          alt={rel.imageAlt || rel.title}
                          fill
                          unoptimized={!isConfiguredImageSource(safeRelImg)}
                          sizes="64px"
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-saffron-700 uppercase tracking-wide">
                          {rel.category}
                        </span>
                        <h4 className="text-xs font-bold text-ink group-hover:text-saffron-700 line-clamp-2 leading-snug">
                          {rel.title}
                        </h4>
                        <p className="text-[10px] text-ink-soft">{rel.readTime}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Back button */}
          <div className="mt-8 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-xl border border-saffron-300 bg-white px-6 py-2.5 text-xs font-bold text-saffron-800 hover:bg-saffron-50 transition-colors shadow-2xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Spiritual Guides</span>
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
