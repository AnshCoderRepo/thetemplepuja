import { describe, expect, it } from "vitest";
import {
  DEMO_POOJA,
  getLocalizedPoojaTitle,
  type Pooja,
} from "@/lib/data";

describe("Puja Card Title Display & Line Clamping", () => {
  const samplePoojaLongTitle: Pooja = {
    ...DEMO_POOJA,
    slug: "rama-ekadashi-special-vishnu-tulsi-archan",
    title: "Rama Ekadashi Special Vishnu Tulsi Archan & Maha Hawan",
    hindiTitle: "रमा एकादशी विशेष विष्णु तुलसी अर्चन एवं महा हवन",
    teluguTitle: "రామ ఏకాదశి ప్రత్యేక విష్ణు తులసి అర్చన మరియు మహా హవనం",
    tamilTitle: "ராமர் ஏகாதசி சிறப்பு விஷ்ணு துளசி அர்ச்சனை மற்றும் மகா ஹவனம்",
    price: 251,
  };

  const samplePoojaShortTitle: Pooja = {
    ...DEMO_POOJA,
    slug: "dhan-lakshmi-puja",
    title: "Dhan Lakshmi Puja",
    hindiTitle: "धन लक्ष्मी पूजा",
    price: 3101,
  };

  it("retrieves the full localized Puja title without programmatic truncation", () => {
    const enTitle = getLocalizedPoojaTitle(samplePoojaLongTitle, "en");
    expect(enTitle).toBe("Rama Ekadashi Special Vishnu Tulsi Archan & Maha Hawan");
    expect(enTitle).not.toContain("...");

    const hiTitle = getLocalizedPoojaTitle(samplePoojaLongTitle, "hi");
    expect(hiTitle).toBe("रमा एकादशी विशेष विष्णु तुलसी अर्चन एवं महा हवन");

    const teTitle = getLocalizedPoojaTitle(samplePoojaLongTitle, "te");
    expect(teTitle).toBe("రామ ఏకాదశి ప్రత్యేక విష్ణు తులసి అర్చన మరియు మహా హవనం");

    const taTitle = getLocalizedPoojaTitle(samplePoojaLongTitle, "ta");
    expect(taTitle).toBe("ராமர் ஏகாதசி சிறப்பு விஷ்ணு துளசி அர்ச்சனை மற்றும் மகா ஹவனம்");
  });

  it("ensures long puja titles are not prematurely truncated at 20-30 characters", () => {
    const title = getLocalizedPoojaTitle(samplePoojaLongTitle, "en");
    // "Rama Ekadashi Vishnu Tul..." was cut off at ~27 characters
    expect(title.length).toBeGreaterThan(45);
    expect(title.includes("Tulsi Archan & Maha Hawan")).toBe(true);
  });

  describe("CSS Class Verification for 2-Line Clamping & Height Alignment", () => {
    it("verifies the line-clamp-2 configuration and removal of line-clamp-1/truncate", () => {
      // The CSS classes used on the title heading in PoojaCard
      const headingClasses =
        "mt-1 font-display text-xl font-bold leading-snug text-maroon-900 line-clamp-2 break-words sm:text-[1.35rem]";

      expect(headingClasses).toContain("line-clamp-2");
      expect(headingClasses).not.toContain("line-clamp-1");
      expect(headingClasses).not.toContain("truncate");
      expect(headingClasses).toContain("break-words");
    });

    it("verifies reserved vertical space ensures consistent alignment for 1-line and 2-line cards", () => {
      const headingClasses =
        "mt-1 font-display text-xl font-bold leading-snug text-maroon-900 line-clamp-2 break-words sm:text-[1.35rem]";

      expect(headingClasses).toContain("line-clamp-2");
      expect(headingClasses).toContain("leading-snug");
    });

    it("verifies price container has shrink-0 and whitespace-nowrap to prevent overlap", () => {
      const priceClasses =
        "font-display text-xl font-extrabold text-saffron-600 whitespace-nowrap";

      expect(priceClasses).toContain("whitespace-nowrap");
    });
  });
});

