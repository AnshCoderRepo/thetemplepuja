import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { createJsonStore } from "@/lib/json-store";
import { createMemoryStore } from "@/lib/persistence";

const ROOT = path.resolve(__dirname, "../..");

function makeJwtWithPayload(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64");
  return `${header}.${body}.sig`;
}

describe("Google Login & Sign-Up (Firebase Auth + Devotee Store)", () => {
  const originalMongoUri = process.env.MONGODB_URI;
  const originalFbKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const originalServerFbKey = process.env.FIREBASE_API_KEY;

  beforeAll(() => {
    process.env.TTP_STORE = "memory";
    delete process.env.MONGODB_URI;
  });

  afterAll(() => {
    delete process.env.TTP_STORE;
    if (originalMongoUri) process.env.MONGODB_URI = originalMongoUri;
    else delete process.env.MONGODB_URI;
    if (originalFbKey) process.env.NEXT_PUBLIC_FIREBASE_API_KEY = originalFbKey;
    else delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (originalServerFbKey) process.env.FIREBASE_API_KEY = originalServerFbKey;
    else delete process.env.FIREBASE_API_KEY;
    vi.restoreAllMocks();
  });

  describe("1. Persistence isolation for Google users without phone", () => {
    it("keeps multiple Google users with empty phone distinct in JSON store", async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ttp-gauth-"));
      const prevDir = process.env.TTP_DATA_DIR;
      process.env.TTP_DATA_DIR = tmpDir;

      try {
        const jsonStore = createJsonStore();
        await jsonStore.saveUser({
          id: "USR_G1",
          name: "Ananya Sharma",
          gotra: "",
          city: "",
          phone: "",
          email: "ananya@gmail.com",
          createdAt: new Date().toISOString(),
          bookings: [],
          googleUid: "uid-1",
          authProvider: "google",
        });
        await jsonStore.saveUser({
          id: "USR_G2",
          name: "Rohan Verma",
          gotra: "",
          city: "",
          phone: "",
          email: "rohan@gmail.com",
          createdAt: new Date().toISOString(),
          bookings: [],
          googleUid: "uid-2",
          authProvider: "google",
        });

        const all = await jsonStore.getUsers();
        expect(all).toHaveLength(2);
        expect((await jsonStore.findUserByEmail?.("ANANYA@GMAIL.COM"))?.id).toBe("USR_G1");
        expect((await jsonStore.findUserByGoogleUid?.("uid-2"))?.name).toBe("Rohan Verma");
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
        if (prevDir) process.env.TTP_DATA_DIR = prevDir;
        else delete process.env.TTP_DATA_DIR;
      }
    });

    it("keeps multiple Google users with empty phone distinct in memory store", async () => {
      const mem = createMemoryStore();
      await mem.saveUser({
        id: "USR_M1",
        name: "Devotee One",
        gotra: "",
        city: "",
        phone: "",
        email: "one@gmail.com",
        createdAt: new Date().toISOString(),
        bookings: [],
        googleUid: "g-1",
      });
      await mem.saveUser({
        id: "USR_M2",
        name: "Devotee Two",
        gotra: "",
        city: "",
        phone: "",
        email: "two@gmail.com",
        createdAt: new Date().toISOString(),
        bookings: [],
        googleUid: "g-2",
      });
      expect(await mem.getUsers()).toHaveLength(2);
    });
  });

  describe("2. Token verification & Google Auth API Routes", () => {
    let firebaseMod: typeof import("@/lib/firebase");
    let store: typeof import("@/lib/server-store");
    let googleRoute: typeof import("@/app/api/users/google-auth/route");
    let meRoute: typeof import("@/app/api/users/me/route");
    let bookingRoute: typeof import("@/app/api/users/booking/route");
    let bookingReceiptRoute: typeof import("@/app/api/bookings/[bookingId]/route");

    beforeEach(async () => {
      vi.resetModules();
      process.env.TTP_STORE = "memory";
      delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
      delete process.env.FIREBASE_API_KEY;
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      firebaseMod = await import("@/lib/firebase");
      store = await import("@/lib/server-store");
      googleRoute = await import("@/app/api/users/google-auth/route");
      meRoute = await import("@/app/api/users/me/route");
      bookingRoute = await import("@/app/api/users/booking/route");
      bookingReceiptRoute = await import("@/app/api/bookings/[bookingId]/route");
    });

    it("verifies Google token via Identity Toolkit API when API key is set", async () => {
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "test-firebase-api-key";
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            users: [
              {
                localId: "google-uid-999",
                email: "Meera@Gmail.com",
                emailVerified: true,
                displayName: "Meera Devi",
                photoUrl: "https://lh3.googleusercontent.com/avatar.png",
              },
            ],
          }),
          { status: 200 }
        )
      );

      const res = await firebaseMod.verifyFirebaseGoogleIdToken("valid-token");
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.email).toBe("meera@gmail.com");
        expect(res.uid).toBe("google-uid-999");
        expect(res.displayName).toBe("Meera Devi");
      }
      fetchSpy.mockRestore();
    });

    it("rejects missing, malformed, or expired Google ID tokens", async () => {
      expect((await firebaseMod.verifyFirebaseGoogleIdToken("")).ok).toBe(false);
      expect((await firebaseMod.verifyFirebaseGoogleIdToken("not-a-jwt")).ok).toBe(false);

      const expired = makeJwtWithPayload({
        sub: "u1",
        email: "x@gmail.com",
        exp: Math.floor(Date.now() / 1000) - 60,
      });
      const expiredRes = await firebaseMod.verifyFirebaseGoogleIdToken(expired);
      expect(expiredRes.ok).toBe(false);
    });

    it("creates a new devotee on Google Sign-Up, signs them in on repeat login, and supports /api/users/me + PATCH", async () => {
      const token1 = makeJwtWithPayload({
        sub: "g-uid-101",
        email: "SitaRam@gmail.com",
        name: "Sita Ram",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      // 1. Missing token rejected
      const badReq = new NextRequest("http://localhost/api/users/google-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      expect((await googleRoute.POST(badReq)).status).toBe(400);

      // 2. First Google sign-up
      const signupReq = new NextRequest("http://localhost/api/users/google-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firebaseIdToken: token1 }),
      });
      const signupRes = await googleRoute.POST(signupReq);
      expect(signupRes.status).toBe(200);
      const signupBody = await signupRes.json();
      expect(signupBody.ok).toBe(true);
      expect(signupBody.isNewUser).toBe(true);
      expect(signupBody.user.email).toBe("sitaram@gmail.com");
      expect(signupBody.user.name).toBe("Sita Ram");
      expect(signupBody.user.phone).toBe("");
      expect(signupBody.token).toBeTruthy();

      // 3. Authenticated GET /api/users/me works using session token even with no phone yet
      const meReq = new NextRequest("http://localhost/api/users/me", {
        headers: { Authorization: `Bearer ${signupBody.token}` },
      });
      const meRes = await meRoute.GET(meReq);
      expect(meRes.status).toBe(200);
      const meBody = await meRes.json();
      expect(meBody.authenticated).toBe(true);
      expect(meBody.user.id).toBe(signupBody.user.id);

      // 4. Devotee completes phone + gotra + city via PATCH /api/users/me
      const patchReq = new NextRequest("http://localhost/api/users/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${signupBody.token}`,
        },
        body: JSON.stringify({
          phone: "9876543210",
          gotra: "Bharadwaj",
          city: "Ayodhya",
        }),
      });
      const patchRes = await meRoute.PATCH(patchReq);
      expect(patchRes.status).toBe(200);
      const patchBody = await patchRes.json();
      expect(patchBody.user.phone).toBe("9876543210");
      expect(patchBody.user.gotra).toBe("Bharadwaj");
      expect(patchBody.user.city).toBe("Ayodhya");

      // 5. Repeat Google login finds existing user (isNewUser = false) with updated phone
      const reloginReq = new NextRequest("http://localhost/api/users/google-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firebaseIdToken: token1 }),
      });
      const reloginRes = await googleRoute.POST(reloginReq);
      const reloginBody = await reloginRes.json();
      expect(reloginBody.isNewUser).toBe(false);
      expect(reloginBody.user.phone).toBe("9876543210");
    });

    it("allows updating, uploading, and clearing profile photo/icon via PATCH /api/users/me while rejecting unsafe URIs", async () => {
      const token = makeJwtWithPayload({
        sub: "g-uid-avatar",
        email: "avatar@gmail.com",
        name: "Avatar Devotee",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      const signupRes = await googleRoute.POST(
        new NextRequest("http://localhost/api/users/google-auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ firebaseIdToken: token }),
        })
      );
      const signupBody = await signupRes.json();
      const authHeader = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${signupBody.token}`,
      };

      // 1. Preset devotional icon works
      const presetRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: authHeader,
          body: JSON.stringify({ photoUrl: "/avatars/om.svg" }),
        })
      );
      expect(presetRes.status).toBe(200);
      expect((await presetRes.json()).user.photoUrl).toBe("/avatars/om.svg");

      // 2. Uploaded JPEG data URL works
      const sampleDataUrl = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/";
      const uploadRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: authHeader,
          body: JSON.stringify({ photoUrl: sampleDataUrl }),
        })
      );
      expect(uploadRes.status).toBe(200);
      expect((await uploadRes.json()).user.photoUrl).toBe(sampleDataUrl);

      // 3. Unsafe javascript: or SVG data URL is rejected with HTTP 400
      const unsafeJsRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: authHeader,
          body: JSON.stringify({ photoUrl: "javascript:alert(1)" }),
        })
      );
      expect(unsafeJsRes.status).toBe(400);

      const unsafeSvgRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: authHeader,
          body: JSON.stringify({ photoUrl: "data:image/svg+xml;base64,PHN2Zz4=" }),
        })
      );
      expect(unsafeSvgRes.status).toBe(400);

      // 4. Clearing photoUrl ("") removes custom avatar cleanly
      const clearRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: authHeader,
          body: JSON.stringify({ photoUrl: "" }),
        })
      );
      expect(clearRes.status).toBe(200);
      expect((await clearRes.json()).user.photoUrl).toBeUndefined();
    });

    it("saves even when editing a single profile field via PATCH /api/users/me and accepts X-Devotee-Token", async () => {
      const token = makeJwtWithPayload({
        sub: "g-uid-single",
        email: "singlefield@gmail.com",
        name: "Single Field User",
        picture: "https://lh3.googleusercontent.com/a/single-field-pic",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      const signupRes = await googleRoute.POST(
        new NextRequest("http://localhost/api/users/google-auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ firebaseIdToken: token }),
        })
      );
      const signupBody = await signupRes.json();

      // 1. Update only Gotra (leaving name, city, phone, photoUrl untouched)
      const gotraRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Devotee-Token": signupBody.token,
            Cookie: "devotee_session=stale.invalid.cookie",
          },
          body: JSON.stringify({ gotra: "Bharadwaj" }),
        })
      );
      expect(gotraRes.status).toBe(200);
      const gotraBody = await gotraRes.json();
      expect(gotraBody.user.gotra).toBe("Bharadwaj");
      expect(gotraBody.user.name).toBe("Single Field User");
      expect(gotraBody.user.photoUrl).toBe("https://lh3.googleusercontent.com/a/single-field-pic");

      // 2. Update only City
      const cityRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${gotraBody.token}`,
          },
          body: JSON.stringify({ city: "Varanasi" }),
        })
      );
      expect(cityRes.status).toBe(200);
      const cityBody = await cityRes.json();
      expect(cityBody.user.city).toBe("Varanasi");
      expect(cityBody.user.gotra).toBe("Bharadwaj");

      // 3. Empty/no-op patch still succeeds cleanly
      const emptyRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cityBody.token}`,
          },
          body: JSON.stringify({}),
        })
      );
      expect(emptyRes.status).toBe(200);
    });

    it("prevents hijacking an existing user's mobile number on Google Auth or PATCH /api/users/me", async () => {
      await store.upsertUserBooking({
        name: "Existing Owner",
        gotra: "Kashyap",
        city: "Kashi",
        phone: "9111122233",
        email: "owner@example.com",
        booking: {
          bookingId: "SK-EXIST-1",
          poojaSlug: "rudrabhishek",
          poojaTitle: "Rudrabhishek",
          date: "Thu, 14 Jan",
          time: "7:00 AM",
          panditName: "Pandit Ji",
          amount: 1100,
          discount: 0,
          couponCode: null,
          addonCount: 0,
          createdAt: new Date().toISOString(),
          status: "confirmed",
        },
      });

      const attackerToken = makeJwtWithPayload({
        sub: "g-attacker",
        email: "attacker@gmail.com",
        name: "New User",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      // Signing up with someone else's phone does not overwrite their account
      const signupRes = await googleRoute.POST(
        new NextRequest("http://localhost/api/users/google-auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firebaseIdToken: attackerToken,
            phone: "9111122233",
          }),
        })
      );
      const signupBody = await signupRes.json();
      expect(signupBody.ok).toBe(true);
      expect(signupBody.user.phone).toBe("");
      expect(signupBody.user.bookings).toEqual([]);

      // Attempting PATCH to claim existing owner's phone returns 409 Conflict
      const conflictRes = await meRoute.PATCH(
        new NextRequest("http://localhost/api/users/me", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${signupBody.token}`,
          },
          body: JSON.stringify({ phone: "9111122233" }),
        })
      );
      expect(conflictRes.status).toBe(409);

      // Booking while signed in with Google (even with a contact phone belonging to another profile)
      // attaches directly onto the authenticated Google profile so it appears in /profile & receipts.
      const bookingRes = await bookingRoute.POST(
        new NextRequest("http://localhost/api/users/booking", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${signupBody.token}`,
          },
          body: JSON.stringify({
            phone: "9111122233",
            name: "Sita Ram",
            gotra: "Bharadwaj",
            city: "Varanasi",
            email: "sitaram@gmail.com",
            booking: {
              bookingId: "BK-GOOG-01",
              poojaId: "demo-pooja",
              poojaSlug: "demo-pooja",
              poojaTitle: "Test Demo Pooja (₹1)",
              poojaEmoji: "🪔",
              packageTier: "standard",
              amount: 1,
              date: "2026-12-30",
              gotra: "Bharadwaj",
              sankalpNotes: "",
              status: "confirmed",
              paymentMethod: "simulated",
              createdAt: new Date().toISOString(),
            },
          }),
        })
      );
      expect(bookingRes.status).toBe(200);
      const bookingBody = (await bookingRes.json()) as {
        ok: boolean;
        user: { id: string; phone: string; bookings: Array<{ bookingId: string; contactPhone?: string }> };
      };
      expect(bookingBody.ok).toBe(true);
      expect(bookingBody.user.id).toBe(signupBody.user.id);
      expect(bookingBody.user.bookings.some((b) => b.bookingId === "BK-GOOG-01")).toBe(true);

      // Signed-in Google devotee sees the booking immediately via GET /api/users/me
      const meAfterRes = await meRoute.GET(
        new NextRequest("http://localhost/api/users/me", {
          headers: { Authorization: `Bearer ${signupBody.token}` },
        })
      );
      expect(meAfterRes.status).toBe(200);
      const meAfterBody = (await meAfterRes.json()) as {
        user: { id: string; bookings: Array<{ bookingId: string }> };
      };
      expect(meAfterBody.user.bookings.some((b) => b.bookingId === "BK-GOOG-01")).toBe(true);

      // Existing owner's profile stays isolated and didn't receive Google user's booking
      const ownerRecord = await store.findUserByPhone("9111122233");
      expect(ownerRecord?.bookings.some((b) => b.bookingId === "BK-GOOG-01")).toBe(false);

      // Receipt verification via contactPhone works for the Google booking
      const receiptRes = await bookingReceiptRoute.GET(
        new NextRequest("http://localhost/api/bookings/BK-GOOG-01?phone=9111122233"),
        { params: Promise.resolve({ bookingId: "BK-GOOG-01" }) }
      );
      expect(receiptRes.status).toBe(200);
      const receiptBody = (await receiptRes.json()) as {
        holder: { phone: string };
      };
      expect(receiptBody.holder.phone).toBe("9111122233");
    });
  });

  describe("3. UI Components expose Google Login & Google Sign-Up", () => {
    it("renders GoogleAuthButton in both DevoteeLoginForm and DevoteeSignupForm", () => {
      const loginForm = fs.readFileSync(
        path.join(ROOT, "features/auth/components/DevoteeLoginForm.tsx"),
        "utf-8"
      );
      const signupForm = fs.readFileSync(
        path.join(ROOT, "features/auth/components/DevoteeSignupForm.tsx"),
        "utf-8"
      );
      expect(loginForm).toContain("GoogleAuthButton");
      expect(loginForm).toContain('mode="login"');
      expect(signupForm).toContain("GoogleAuthButton");
      expect(signupForm).toContain('mode="signup"');
    });

    it("middleware CSP & COOP headers allow Firebase Google Auth popup and scripts", () => {
      const res = middleware(new NextRequest("http://localhost:3000/login"));
      const csp = res.headers.get("Content-Security-Policy") || "";
      const coop = res.headers.get("Cross-Origin-Opener-Policy") || "";

      expect(coop).toBe("same-origin-allow-popups");
      expect(csp).toContain("https://apis.google.com");
      expect(csp).toContain("https://*.firebaseapp.com");
      expect(csp).toContain("https://accounts.google.com");
      expect(csp).toContain("https://identitytoolkit.googleapis.com");
      expect(csp).toContain("https://securetoken.googleapis.com");
    });

    it("Navbar replaces Login CTA with Account Profile icon linking to /profile when logged in", () => {
      const navbar = fs.readFileSync(
        path.join(ROOT, "components/layout/Navbar/Navbar.tsx"),
        "utf-8"
      );
      const storage = fs.readFileSync(
        path.join(ROOT, "lib/storage.ts"),
        "utf-8"
      );

      expect(storage).toContain("devotee-session-changed");
      expect(navbar).toContain("devotee-session-changed");
      expect(navbar).toContain('aria-label={');
      expect(navbar).toContain("Account Profile");
      expect(navbar).toContain("hidden lg:inline-flex");
      expect(navbar).toContain("profileInitial");
      expect(navbar).not.toContain('firstName || "Profile"');
      expect(navbar).not.toContain("'s Profile");
      expect(navbar).toContain("UserRound");
      expect(navbar).toContain("/profile");
    });

    it("hides phone/OTP login UI by default in DevoteeLoginForm and gates BookingFlow payment behind LoginModal", () => {
      const configSrc = fs.readFileSync(
        path.join(ROOT, "lib/config.ts"),
        "utf8"
      );
      const loginFormSrc = fs.readFileSync(
        path.join(ROOT, "features/auth/components/DevoteeLoginForm.tsx"),
        "utf8"
      );
      const loginModalSrc = fs.readFileSync(
        path.join(ROOT, "features/auth/components/LoginModal.tsx"),
        "utf8"
      );
      const bookingFlowSrc = fs.readFileSync(
        path.join(ROOT, "features/bookings/components/BookingFlow.tsx"),
        "utf8"
      );

      expect(configSrc).toContain("enablePhoneOtpLogin");
      expect(loginFormSrc).toContain("showPhoneOtpLogin");
      expect(loginFormSrc).toContain("GoogleAuthButton");
      expect(loginModalSrc).toContain("z-[95]");
      expect(bookingFlowSrc).toContain("openLoginModal");
      expect(bookingFlowSrc).toContain("proceedToPaymentAuthenticated");

      const profileViewSrc = fs.readFileSync(
        path.join(ROOT, "features/devotees/components/DevoteeProfileView.tsx"),
        "utf8"
      );
      expect(profileViewSrc).not.toContain("Link My Bookings");
      expect(profileViewSrc).toContain("Always prioritize the signed-in devotee session");
      expect(profileViewSrc).toContain('router.replace("/login")');
    });
  });
});
