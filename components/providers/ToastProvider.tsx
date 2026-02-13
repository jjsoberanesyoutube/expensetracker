'use client';

import { ToastProvider as BaseToastProvider } from '@/components/ui/Toast';

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return <BaseToastProvider>{children}</BaseToastProvider>;
}
