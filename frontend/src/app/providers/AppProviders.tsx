import type { ReactNode } from 'react';
import { AuthProvider } from '@/context';

/**
 * Central provider composition root.
 * Add future global providers (e.g., notification toast provider, query client) here.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
