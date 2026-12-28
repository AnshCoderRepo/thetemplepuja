import { describe, expect, it } from "vitest";
import { SITE_CONFIG, getWhatsAppUrl, isHiddenPhoneNumber } from "@/lib/config";
import { contactInfo } from "@/lib/data";
import { DEFAULT_CHATBOT_SETTINGS } from "@/lib/chatbot-types";

describe("Global Contact Information & Privacy-Safe Configuration", () => {
  it("hides personal phone numbers by default and uses official contact number + email in SITE_CONFIG", () => {
    // Personal phone numbers must not be hardcoded or leaked
    expect(SITE_CONFIG.contact.phoneRaw).not.toBe("9621014155");
    expect(SITE_CONFIG.contact.phoneDisplay).not.toContain("96210 14155");
    expect(SITE_CONFIG.contact.whatsappNumber).not.toBe("919621014155");
    expect(SITE_CONFIG.contact.phoneRaw).toBe("8765301563");
    expect(SITE_CONFIG.contact.phoneDisplay).toBe("+91 87653 01563");
    expect(SITE_CONFIG.contact.whatsappNumber).toBe("918765301563");
    expect(SITE_CONFIG.contact.email).toBe("infotemplepujasewa@gmail.com");
  });

  it("correctly identifies hidden personal phone numbers", () => {
    expect(isHiddenPhoneNumber("9621014155")).toBe(true);
    expect(isHiddenPhoneNumber("+91 96210 14155")).toBe(true);
    expect(isHiddenPhoneNumber("919621014155")).toBe(true);
    expect(isHiddenPhoneNumber("8765301563")).toBe(false);
    expect(isHiddenPhoneNumber("+91 87653 01563")).toBe(false);
  });

  it("configures official social media URLs for Instagram, Facebook, and YouTube", () => {
    expect(SITE_CONFIG.social.instagram).toContain("instagram.com/templepujasewa");
    expect(SITE_CONFIG.social.facebook).toContain("facebook.com");
    expect(SITE_CONFIG.social.youtube).toContain("youtube.com/@TEMPLEPUJASEWA");
  });

  it("generates WhatsApp URLs with official number and without leaking private numbers", () => {
    const defaultUrl = getWhatsAppUrl();
    expect(defaultUrl).toContain("https://wa.me/918765301563");
    expect(defaultUrl).not.toContain("9621014155");

    const customUrl = getWhatsAppUrl("Test inquiry");
    expect(customUrl).toContain("https://wa.me/918765301563");
    expect(customUrl).toContain("Test%20inquiry");
    expect(customUrl).not.toContain("9621014155");
  });

  it("exports official contactInfo with +91 87653 01563 and without personal phone number", () => {
    const wa = contactInfo.find((c) => c.label.includes("WhatsApp"));
    expect(wa?.href).toContain("918765301563");
    expect(wa?.value).toBe("+91 87653 01563");

    const phone = contactInfo.find((c) => c.label.includes("Helpline"));
    expect(phone?.href).toBe("tel:8765301563");
    expect(phone?.value).toBe("+91 87653 01563");

    const email = contactInfo.find((c) => c.label.includes("Email"));
    expect(email?.href).toBe("mailto:infotemplepujasewa@gmail.com");
    expect(email?.value).toBe("infotemplepujasewa@gmail.com");
  });

  it("uses official helpline in Pandit AI chatbot defaults without personal number", () => {
    expect(DEFAULT_CHATBOT_SETTINGS.supportPhone).toBe("+91 87653 01563");
    expect(DEFAULT_CHATBOT_SETTINGS.supportPhone).not.toContain("9621014155");
  });
});
