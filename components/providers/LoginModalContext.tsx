"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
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
  closeLoginModal: () => void;
}

const LoginModalContext = createContext<LoginModalContextValue>({
  open: false,
  options: {},
  openLoginModal: () => {},
  closeLoginModal: () => {},
});

export function LoginModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<LoginModalOptions>({});

  const openLoginModal = useCallback((opts?: LoginModalOptions) => {
    setOptions(opts || {});
    setOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setOpen(false);
    setOptions({});
  }, []);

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
