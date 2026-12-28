"use client";

import { useCallback, useEffect, useRef } from "react";

interface OverlayHistoryState {
  ttpOverlay?: string;
  [key: string]: unknown;
}

/**
 * Integrates a modal, dialog, lightbox, or mobile drawer with browser history
 * so pressing the device/browser Back button closes the overlay cleanly
 * instead of popping the route behind it while keeping the overlay open.
 */
export function useModalBackHandler(
  isOpen: boolean,
  onClose: () => void,
  overlayKey: string
) {
  const pushedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const pendingAfterPopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (isOpen && !pushedRef.current) {
      const currentState =
        window.history.state && typeof window.history.state === "object"
          ? (window.history.state as OverlayHistoryState)
          : {};

      if (currentState.ttpOverlay !== overlayKey) {
        window.history.pushState(
          { ...currentState, ttpOverlay: overlayKey },
          ""
        );
      }
      pushedRef.current = true;
    }

    if (!isOpen && pushedRef.current) {
      pushedRef.current = false;
    }
  }, [isOpen, overlayKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePopState = (event: PopStateEvent) => {
      const stateOverlay = (event.state as OverlayHistoryState | null)
        ?.ttpOverlay;

      if (pushedRef.current && stateOverlay !== overlayKey) {
        pushedRef.current = false;
        const afterPop = pendingAfterPopRef.current;
        pendingAfterPopRef.current = null;
        onCloseRef.current();
        if (afterPop) {
          afterPop();
        }
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [overlayKey]);

  /**
   * Close via UI action (e.g. X button or backdrop tap).
   * Pops the synthetic history entry if still active so the next device Back
   * press goes to the real previous page cleanly. Pass `afterClose` when
   * immediately navigating to a new route so navigation runs right after the
   * synthetic entry pops without leaving duplicate history entries.
   */
  const closeWithHistory = useCallback((afterClose?: () => void) => {
    const callback = typeof afterClose === "function" ? afterClose : undefined;

    if (typeof window === "undefined") {
      pushedRef.current = false;
      onCloseRef.current();
      callback?.();
      return;
    }

    const currentOverlay = (
      window.history.state as OverlayHistoryState | null
    )?.ttpOverlay;

    if (pushedRef.current && currentOverlay === overlayKey) {
      if (callback) {
        pendingAfterPopRef.current = callback;
        window.history.back();
      } else {
        pushedRef.current = false;
        onCloseRef.current();
        window.history.back();
      }
      return;
    }

    pushedRef.current = false;
    onCloseRef.current();
    callback?.();
  }, [overlayKey]);

  return { closeWithHistory };
}
