"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useModalBackHandler } from "@/hooks";
import type { UserProfile } from "@/lib/storage";

export interface LoginModalOptions {
  initialPhone?: string;
  title?: string;
  subtitle?: string;
  onSuccess?: (user: UserProfile) => void;
}

interface LoginModalContextValue {
  open: boolean;
  options: LoginModalOptions;
  openLoginModal: (opts?: LoginModalOptions) => void;
  closeLoginModal: (afterClose?: () => void) => void;
}

const LoginModalContext = createContext<LoginModalContextValue>({
  open: false,
  options: {},
  openLoginModal: () => {},
  closeLoginModal: () => {},
});

export function LoginModalProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<LoginModalOptions>({});

  const openLoginModal = useCallback((opts?: LoginModalOptions) => {
    setOptions(opts || {});
    setOpen(true);
  }, []);

  const hideLoginState = useCallback(() => {
    setOpen(false);
    setOptions({});
  }, []);

  const { closeWithHistory: closeLoginModal } = useModalBackHandler(
    open,
    hideLoginState,
    "login"
  );

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (open) {
        hideLoginState();
      }
    }
  }, [pathname, open, hideLoginState]);

  return (
    <LoginModalContext.Provider
      value={{ open, options, openLoginModal, closeLoginModal }}
    >
      {children}
    </LoginModalContext.Provider>
  );
}

export function useLoginModal() {
  return useContext(LoginModalContext);
}
