"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useLoginModal } from "@/components/providers";
import DevoteeLoginForm from "./DevoteeLoginForm";

export default function LoginModal() {
  const { open, options, closeLoginModal } = useLoginModal();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLoginModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeLoginModal]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={options.title || "Devotee Login"}
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeLoginModal();
        }
      }}
    >
      <div className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-saffron-100 bg-white shadow-2xl">
        <button
          type="button"
          onClick={() => closeLoginModal()}
          aria-label="Close login popup"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-cream text-ink-soft hover:bg-saffron-100 hover:text-ink transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <DevoteeLoginForm
          isModal
          initialPhone={options.initialPhone}
          title={options.title}
          subtitle={options.subtitle}
          onClose={closeLoginModal}
          onSuccess={(user) => {
            const cb = options.onSuccess;
            closeLoginModal();
            cb?.(user);
          }}
        />
      </div>
    </div>
  );
}
