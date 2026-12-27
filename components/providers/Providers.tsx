"use client";

import { useEffect } from "react";
import { I18nProvider } from "./I18nProvider";
import { BookingModalProvider } from "./BookingModalContext";
import { LoginModalProvider } from "./LoginModalContext";
import { RealtimeSyncProvider } from "./RealtimeSyncProvider";
import { initFirebaseAnalytics } from "@/lib/firebase";

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void initFirebaseAnalytics();
  }, []);

  return (
    <RealtimeSyncProvider>
      <I18nProvider>
        <LoginModalProvider>
          <BookingModalProvider>
            {children}
          </BookingModalProvider>
        </LoginModalProvider>
      </I18nProvider>
    </RealtimeSyncProvider>
  );
}
