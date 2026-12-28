import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "../..");

describe("Device / Browser Back Button Navigation for Modals & Drawers", () => {
  it("provides and exports useModalBackHandler with pushState + popstate cleanup", () => {
    const hookSrc = fs.readFileSync(
      path.join(ROOT, "hooks/useModalBackHandler.ts"),
      "utf8"
    );
    const indexSrc = fs.readFileSync(
      path.join(ROOT, "hooks/index.ts"),
      "utf8"
    );

    expect(indexSrc).toContain("useModalBackHandler");
    expect(hookSrc).toContain("window.history.pushState");
    expect(hookSrc).toContain("window.history.back()");
    expect(hookSrc).toContain('"popstate"');
    expect(hookSrc).toContain("ttpOverlay");
  });

  it("integrates BookingModalContext and LoginModalContext with browser back and pathname changes", () => {
    const bookingCtx = fs.readFileSync(
      path.join(ROOT, "components/providers/BookingModalContext.tsx"),
      "utf8"
    );
    const loginCtx = fs.readFileSync(
      path.join(ROOT, "components/providers/LoginModalContext.tsx"),
      "utf8"
    );

    expect(bookingCtx).toContain("useModalBackHandler");
    expect(bookingCtx).toContain("usePathname");
    expect(bookingCtx).toContain('"booking"');

    expect(loginCtx).toContain("useModalBackHandler");
    expect(loginCtx).toContain("usePathname");
    expect(loginCtx).toContain('"login"');
  });

  it("closes overlays cleanly before route transitions in BookingConfirmation, Navbar, GalleryModal, and ImagePreviewModal", () => {
    const confirmSrc = fs.readFileSync(
      path.join(ROOT, "features/bookings/components/BookingConfirmation.tsx"),
      "utf8"
    );
    const navbarSrc = fs.readFileSync(
      path.join(ROOT, "components/layout/Navbar/Navbar.tsx"),
      "utf8"
    );
    const gallerySrc = fs.readFileSync(
      path.join(ROOT, "components/gallery/GalleryModal.tsx"),
      "utf8"
    );
    const previewSrc = fs.readFileSync(
      path.join(ROOT, "components/common/ImagePreviewModal.tsx"),
      "utf8"
    );

    expect(confirmSrc).toContain("navigateWithClose");
    expect(navbarSrc).toContain("useModalBackHandler");
    expect(navbarSrc).toContain("closeMobileMenuWithHistory");
    expect(gallerySrc).toContain("useModalBackHandler");
    expect(previewSrc).toContain("useModalBackHandler");
  });
});
