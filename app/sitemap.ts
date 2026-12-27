import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/config";
import { getResolvedCatalog } from "@/lib/server-store";
import { isPoojaActive, isTempleActive, isDemoSlug } from "@/lib/data";
import { activeBlogPosts } from "@/lib/blog-data";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

/**
 * sitemap.xml — Dynamic sitemap generated from the live published catalog (MongoDB + fallback).
 * Contains only legitimate, indexable public pages.
 * Excludes admin, payment, booking confirmation, auth, and redirect routes (/book/form).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  // Core static public pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/book`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/puja`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...(SITE_CONFIG.features.showSradhaArpan
      ? [
          {
            url: `${SITE_URL}/sradha-arpan`,
            lastModified,
            changeFrequency: "weekly" as const,
            priority: 0.85,
          },
        ]
      : []),
    {
      url: `${SITE_URL}/temples`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/our-gallery`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/refund-policy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/shipping-policy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  try {
    const catalog = await getResolvedCatalog();

    // Published, active poojas (excluding demo/test items) — canonical SEO URLs
    const poojaPages: MetadataRoute.Sitemap = (catalog.poojas || [])
      .filter((p) => isPoojaActive(p) && !isDemoSlug(p.slug))
      .map((p) => ({
        url: `${SITE_URL}/puja/${p.slug}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.85,
      }));

    // Published, active temples
    const templePages: MetadataRoute.Sitemap = (catalog.temples || [])
      .filter(isTempleActive)
      .map((t) => ({
        url: `${SITE_URL}/temples/${t.slug}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    // Published blog articles
    const blogPages: MetadataRoute.Sitemap = activeBlogPosts(catalog.blogs || []).map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt
        ? new Date(post.updatedAt)
        : post.publishedAt
        ? new Date(post.publishedAt)
        : lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    return [...staticPages, ...poojaPages, ...templePages, ...blogPages];
  } catch (err) {
    console.error("Failed to generate dynamic sitemap from catalog:", err);
    return staticPages;
  }
}
