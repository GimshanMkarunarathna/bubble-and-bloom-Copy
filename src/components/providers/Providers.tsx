'use client';

import { CartProvider } from '@/components/providers/CartProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { WishlistProvider } from '@/components/providers/WishlistProvider';
import { QuickViewProvider } from '@/components/providers/QuickViewProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <CartProvider>
        <WishlistProvider>
          <QuickViewProvider>{children}</QuickViewProvider>
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
  );
}
