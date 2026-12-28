"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/i18n";
import { I18nProvider } from "./I18nProvider";
import { BookingModalProvider } from "./BookingModalContext";
import { LoginModalProvider } from "./LoginModalContext";
import { RealtimeSyncProvider } from "./RealtimeSyncProvider";
import { initFirebaseAnalytics } from "@/lib/firebase";

export default function Providers({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  useEffect(() => {
    void initFirebaseAnalytics();
  }, []);

  return (
    <RealtimeSyncProvider>
      <I18nProvider initialLocale={initialLocale}>
        <LoginModalProvider>
          <BookingModalProvider>
            {children}
          </BookingModalProvider>
        </LoginModalProvider>
      </I18nProvider>
    </RealtimeSyncProvider>
  );
}
