'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';

const STORAGE_KEY = 'bb_wishlist_v1';

export type WishlistItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  categoryName?: string;
  stock: number;
};

type WishlistContextValue = {
  items: WishlistItem[];
  count: number;
  hydrated: boolean;
  isOpen: boolean;
  hasItem: (id: string) => boolean;
  toggleItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  openWishlist: () => void;
  closeWishlist: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WishlistItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const hasItem = useCallback(
    (id: string) => items.some((entry) => entry.id === id),
    [items],
  );

  const toggleItem = useCallback(
    (item: WishlistItem) => {
      setItems((current) => {
        const exists = current.some((entry) => entry.id === item.id);
        if (exists) {
          toast(`${item.name} removed from your wishlist.`);
          return current.filter((entry) => entry.id !== item.id);
        }
        toast(`${item.name} saved to your wishlist.`);
        return [item, ...current];
      });
    },
    [toast],
  );

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const openWishlist = useCallback(() => setIsOpen(true), []);
  const closeWishlist = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      hydrated,
      isOpen,
      hasItem,
      toggleItem,
      removeItem,
      openWishlist,
      closeWishlist,
    }),
    [items, hydrated, isOpen, hasItem, toggleItem, removeItem, openWishlist, closeWishlist],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside WishlistProvider');
  return context;
}
