import { describe, it, expect } from "vitest";
import {
  organizationLd,
  websiteLd,
  faqPageLd,
  serviceLd,
  pujaFaqLd,
  templeLd,
  breadcrumbListLd,
  blogPostingLd,
  itemListLd,
  SITE_URL,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/config";
import { poojas as staticPoojas, defaultTemples as staticTemples, faqs as homepageFaqs } from "@/lib/data";
import { BLOG_POSTS as staticBlogPosts } from "@/lib/blog-data";

describe("Schema.org — Homepage Structured Data", () => {
  it("generates valid Organization schema with truthful branding and verified contact", () => {
    const org = organizationLd();

    expect(org["@context"]).toBe("https://schema.org");
    expect(org["@type"]).toBe("Organization");
    expect(org.name).toBe(SITE_CONFIG.brandName);
    expect(org.url).toBe(SITE_URL);
    expect(org.logo).toBe(`${SITE_URL}/logo.jpeg`);
    expect(typeof org.description).toBe("string");

    // Contact point verification
    const contact = org.contactPoint as Record<string, unknown>;
    expect(contact["@type"]).toBe("ContactPoint");
    expect(contact.email).toBeDefined();
    expect(contact.contactType).toBe("customer service");

    // Official helpline telephone check
    expect(String(contact.telephone)).toBe(`+${SITE_CONFIG.contact.countryCode}-${SITE_CONFIG.contact.phoneRaw}`);
    expect(String(contact.telephone)).toContain("9621014155");

    // Social links verification
    const sameAs = org.sameAs as string[];
    expect(Array.isArray(sameAs)).toBe(true);
    sameAs.forEach((url) => {
      expect(url).toMatch(/^https?:\/\//);
      expect(url).not.toContain("example.com");
    });
  });

  it("generates valid WebSite schema with Sitelinks SearchBox potentialAction", () => {
    const site = websiteLd();

    expect(site["@context"]).toBe("https://schema.org");
    expect(site["@type"]).toBe("WebSite");
    expect(site.name).toBe(SITE_CONFIG.brandName);
    expect(site.url).toBe(SITE_URL);

    // SiteSearchAction validation
    const action = site.potentialAction as Record<string, unknown>;
    expect(action["@type"]).toBe("SearchAction");
    expect(action["query-input"]).toBe("required name=search_term_string");
    const target = action.target as Record<string, unknown>;
    expect(target["@type"]).toBe("EntryPoint");
    expect(target.urlTemplate).toContain("{search_term_string}");
  });

  it("generates valid FAQPage schema matching visible homepage FAQs", () => {
    const ld = faqPageLd(homepageFaqs);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity.length).toBe(homepageFaqs.length);

    ld.mainEntity.forEach((entity, idx) => {
      expect(entity["@type"]).toBe("Question");
      expect(entity.name).toBe(homepageFaqs[idx].q);
      expect(entity.acceptedAnswer["@type"]).toBe("Answer");
      expect(entity.acceptedAnswer.text).toBe(homepageFaqs[idx].a);
    });
  });
});

describe("Schema.org — Puja Page Structured Data", () => {
  it("generates valid Service schema with truthful price and no fake reviews", () => {
    const pooja = staticPoojas.find((p) => p.slug === "rudrabhishek")!;
    const canonical = `${SITE_URL}/puja/${pooja.slug}`;
    const service = serviceLd(pooja, canonical);

    expect(service["@context"]).toBe("https://schema.org");
    expect(service["@type"]).toBe("Service");
    expect(service["@id"]).toBe(`${canonical}#service`);
    expect(service.name).toContain("Rudrabhishek");
    expect(service.url).toBe(canonical);
    expect(service.serviceType).toContain("Vedic Ritual Services");

    // Provider check
    const provider = service.provider as Record<string, unknown>;
    expect(provider["@type"]).toBe("Organization");
    expect(provider.name).toBe(SITE_CONFIG.brandName);
    expect(provider.url).toBe(SITE_URL);

    // Offers check
    const offers = service.offers as Record<string, unknown>;
    expect(offers["@type"]).toBe("Offer");
    expect(offers.price).toBe(String(pooja.price));
    expect(offers.priceCurrency).toBe("INR");
    expect(offers.availability).toBe("https://schema.org/InStock");

    // Seller check
    const seller = offers.seller as Record<string, unknown>;
    expect(seller["@type"]).toBe("Organization");
    expect(seller.name).toBe(SITE_CONFIG.brandName);

    // Disallow invented ratings
    expect((service as Record<string, unknown>).aggregateRating).toBeUndefined();
  });

  it("generates valid BreadcrumbList for puja pages", () => {
    const pooja = staticPoojas[0];
    const breadcrumbs = [
      { name: "Home", url: "/" },
      { name: "Sacred Pujas", url: "/book" },
      { name: pooja.title, url: `/puja/${pooja.slug}` },
    ];
    const ld = breadcrumbListLd(breadcrumbs);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.length).toBe(3);

    expect(ld.itemListElement[0].position).toBe(1);
    expect(ld.itemListElement[0].name).toBe("Home");
    expect(ld.itemListElement[0].item).toBe(`${SITE_URL}/`);

    expect(ld.itemListElement[1].position).toBe(2);
    expect(ld.itemListElement[1].name).toBe("Sacred Pujas");
    expect(ld.itemListElement[1].item).toBe(`${SITE_URL}/book`);

    expect(ld.itemListElement[2].position).toBe(3);
    expect(ld.itemListElement[2].name).toBe(pooja.title);
    expect(ld.itemListElement[2].item).toBe(`${SITE_URL}/puja/${pooja.slug}`);
  });

  it("generates valid FAQPage schema for puja-specific FAQs", () => {
    const faqs = [
      { question: "What is Sankalp?", answer: "Sankalp is the sacred pledge." },
      { question: "How will prasad be delivered?", answer: "Delivered via speed courier." },
    ];
    const ld = pujaFaqLd(faqs);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity.length).toBe(2);
    expect(ld.mainEntity[0].name).toBe("What is Sankalp?");
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe("Sankalp is the sacred pledge.");
  });
});

describe("Schema.org — Temple Pages Structured Data", () => {
  it("generates valid HinduTemple schema with postal address and opening hours", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;
    const temple = templeLd(kashi);

    expect(temple["@context"]).toBe("https://schema.org");
    expect(temple["@type"]).toBe("HinduTemple");
    expect(temple.name).toBe(kashi.name);
    expect(temple.url).toBe(`${SITE_URL}/temples/${kashi.slug}`);
    expect(temple.isAccessibleForFree).toBe(true);

    const address = temple.address as Record<string, unknown>;
    expect(address["@type"]).toBe("PostalAddress");
    expect(address.addressLocality).toBe(kashi.city);
    expect(address.addressRegion).toBe(kashi.state);
    expect(address.addressCountry).toBe("India");
    expect(address.postalCode).toBe(kashi.pincode);
    expect(address.streetAddress).toBe(kashi.address);

    if (kashi.timings) {
      expect(temple.openingHours).toBe(kashi.timings);
    }
    if (kashi.mapUrl) {
      expect(temple.hasMap).toBe(kashi.mapUrl);
    }
  });

  it("does not emit undefined or empty fields in HinduTemple schema", () => {
    const minimalTemple = {
      slug: "simple-shrine",
      name: "Simple Shrine",
      deity: "Lord Shiva",
      city: "Ujjain",
      state: "Madhya Pradesh",
      description: "A serene shrine.",
      active: true,
    };
    const temple = templeLd(minimalTemple);

    expect(temple.telephone).toBeUndefined();
    expect(temple.hasMap).toBeUndefined();
    expect(temple.alternateName).toBeUndefined();
    const address = temple.address as Record<string, unknown>;
    expect(address.postalCode).toBeUndefined();
    expect(address.streetAddress).toBeUndefined();
  });
});

describe("Schema.org — Blog Articles Structured Data", () => {
  it("generates valid BlogPosting schema with Person author and Organization publisher", () => {
    const post = staticBlogPosts[0];
    const canonical = `${SITE_URL}/blog/${post.slug}`;
    const ld = blogPostingLd(post, canonical);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BlogPosting");
    expect(ld.headline).toBe(post.title);
    expect(ld.datePublished).toBe(post.publishedAt);
    expect(ld.image).toBe(post.imageUrl);

    const author = ld.author as Record<string, unknown>;
    expect(author["@type"]).toBe("Person");
    expect(author.name).toBe(post.author);
    expect(author.jobTitle).toBe(post.authorRole);

    const publisher = ld.publisher as Record<string, unknown>;
    expect(publisher["@type"]).toBe("Organization");
    expect(publisher.name).toBe(SITE_CONFIG.brandName);
    expect(publisher.url).toBe(SITE_URL);

    const mainEntity = ld.mainEntityOfPage as Record<string, unknown>;
    expect(mainEntity["@type"]).toBe("WebPage");
    expect(mainEntity["@id"]).toBe(canonical);
  });
});

describe("Schema.org — Catalog ItemList Structured Data", () => {
  it("generates valid ItemList schema for all bookable pujas", () => {
    const listLd = itemListLd(staticPoojas);

    expect(listLd["@context"]).toBe("https://schema.org");
    expect(listLd["@type"]).toBe("ItemList");
    expect(listLd.numberOfItems).toBe(staticPoojas.length);
    expect(listLd.itemListElement.length).toBe(staticPoojas.length);

    expect(listLd.itemListElement[0]["@type"]).toBe("ListItem");
    expect(listLd.itemListElement[0].position).toBe(1);
    expect(listLd.itemListElement[0].name).toBe(staticPoojas[0].title);
    expect(listLd.itemListElement[0].url).toBe(`${SITE_URL}/puja/${staticPoojas[0].slug}`);
  });
});
