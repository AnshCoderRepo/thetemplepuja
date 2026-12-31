import { describe, expect, it } from "vitest";
import { SITE_CONFIG, getWhatsAppUrl, isHiddenPhoneNumber } from "@/lib/config";
import { contactInfo } from "@/lib/data";
import { DEFAULT_CHATBOT_SETTINGS } from "@/lib/chatbot-types";

describe("Global Contact Information & Official Phone Configuration", () => {
  it("uses official contact number 9621014155 + email in SITE_CONFIG", () => {
    expect(SITE_CONFIG.contact.phoneRaw).toBe("9621014155");
    expect(SITE_CONFIG.contact.phoneDisplay).toBe("+91 96210 14155");
    expect(SITE_CONFIG.contact.whatsappNumber).toBe("919621014155");
    expect(SITE_CONFIG.contact.email).toBe("infotemplepujasewa@gmail.com");
  });

  it("allows official contact phone number 9621014155 in isHiddenPhoneNumber check", () => {
    expect(isHiddenPhoneNumber("9621014155")).toBe(false);
    expect(isHiddenPhoneNumber("+91 96210 14155")).toBe(false);
    expect(isHiddenPhoneNumber("919621014155")).toBe(false);
    expect(isHiddenPhoneNumber("")).toBe(false);
  });

  it("configures official social media URLs for Instagram, Facebook, and YouTube", () => {
    expect(SITE_CONFIG.social.instagram).toContain("instagram.com/templepujasewa");
    expect(SITE_CONFIG.social.facebook).toContain("facebook.com");
    expect(SITE_CONFIG.social.youtube).toContain("youtube.com/@TEMPLEPUJASEWA");
  });

  it("generates WhatsApp URLs with official number +91 96210 14155", () => {
    const defaultUrl = getWhatsAppUrl();
    expect(defaultUrl).toContain("https://wa.me/919621014155");

    const customUrl = getWhatsAppUrl("Test inquiry");
    expect(customUrl).toContain("https://wa.me/919621014155");
    expect(customUrl).toContain("Test%20inquiry");
  });

  it("exports official contactInfo with +91 96210 14155", () => {
    const wa = contactInfo.find((c) => c.label.includes("WhatsApp"));
    expect(wa?.href).toContain("919621014155");
    expect(wa?.value).toBe("+91 96210 14155");

    const phone = contactInfo.find((c) => c.label.includes("Helpline"));
    expect(phone?.href).toBe("tel:9621014155");
    expect(phone?.value).toBe("+91 96210 14155");

    const email = contactInfo.find((c) => c.label.includes("Email"));
    expect(email?.href).toBe("mailto:infotemplepujasewa@gmail.com");
    expect(email?.value).toBe("infotemplepujasewa@gmail.com");
  });

  it("uses official helpline in Pandit AI chatbot defaults", () => {
    expect(DEFAULT_CHATBOT_SETTINGS.supportPhone).toBe("+91 96210 14155");
  });
});
