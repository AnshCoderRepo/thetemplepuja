"use client";

import { useEffect } from "react";
import type { Pooja, Temple } from "@/lib/data";
import type { BlogPost } from "@/lib/blog-data";
import type { PujaContentDetails } from "@/lib/puja-content";
import { trackViewContent } from "@/lib/meta-pixel";
import { trackPujaView } from "@/lib/gtag";
import PujaHero from "./PujaHero";
import PujaPackages from "./PujaPackages";
import PujaSignificance from "./PujaSignificance";
import PujaVidhiAndSamagri from "./PujaVidhiAndSamagri";
import PujaBookingSteps from "./PujaBookingSteps";
import PujaTempleCard from "./PujaTempleCard";
import PujaFaqSection from "./PujaFaqSection";
import PujaReviews from "./PujaReviews";
import PujaRelatedContent from "./PujaRelatedContent";
import PujaStickyBookingBar from "./PujaStickyBookingBar";

interface PujaDetailViewProps {
  pooja: Pooja;
  content: PujaContentDetails;
  temple?: Temple | null;
  relatedPujas: Pooja[];
  relatedTemples: Temple[];
  relatedBlogs: BlogPost[];
}

export default function PujaDetailView({
  pooja,
  content,
  temple,
  relatedPujas,
  relatedTemples,
  relatedBlogs,
}: PujaDetailViewProps) {
  useEffect(() => {
    trackViewContent({
      content_name: pooja.title,
      content_ids: [pooja.slug],
      content_type: "product",
      value: pooja.price,
      currency: "INR",
    });
    trackPujaView({
      slug: pooja.slug,
      title: pooja.title,
      category: pooja.category,
      price: pooja.price,
    });
  }, [pooja.slug, pooja.title, pooja.price, pooja.category]);

  return (
    <article className="min-h-screen bg-[#FFFDF9] pt-20 pb-28 sm:pt-28 md:pt-36 lg:pt-40 sm:pb-36">
      <div className="container-px mx-auto max-w-6xl space-y-12 sm:space-y-16">
        {/* 1. Hero Section: Breadcrumb, H1, Overview, Pricing, Quick CTAs */}
        <PujaHero pooja={pooja} content={content} temple={temple} />

        {/* 2. Multi-tier Packages & Transparent Pricing (Single Package Section) */}
        <PujaPackages pooja={pooja} pujaTitle={pooja.title} />

        {/* 3. Spiritual Significance & Divine Benefits */}
        <PujaSignificance content={content} pujaTitle={pooja.title} />

        {/* 4. Step-by-Step Vidhi & Required Sacred Samagri */}
        <PujaVidhiAndSamagri content={content} pujaTitle={pooja.title} />

        {/* 5. 4-Step Online Booking Roadmap */}
        <PujaBookingSteps />

        {/* 6. Associated Temple or Doorstep Purohit Guarantee */}
        <PujaTempleCard pooja={pooja} temple={temple} />

        {/* 7. Devotee Testimonials & Genuine Reviews */}
        <PujaReviews reviews={content.reviews} pujaTitle={pooja.title} />

        {/* 8. Frequently Asked Questions (FAQ) */}
        <PujaFaqSection faqs={content.faqs} pujaTitle={pooja.title} />

        {/* 9. Contextual Internal Linking (Pujas, Temples, Blogs) */}
        <PujaRelatedContent
          relatedPujas={relatedPujas}
          relatedTemples={relatedTemples}
          relatedBlogs={relatedBlogs}
        />
      </div>

      {/* 10. Sticky Mobile Booking Bar */}
      <PujaStickyBookingBar pooja={pooja} pujaTitle={pooja.title} />
    </article>
  );
}
