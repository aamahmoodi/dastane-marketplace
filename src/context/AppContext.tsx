'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Ad, ToastMessage, ToastVariant, User } from '@/types';
import { SEED_ADS } from '@/data/seedAds';

const STORAGE_KEYS = {
  ADS: 'dastane_ads_v1',
  USER: 'dastane_user_v1',
  BOOKMARKS: 'dastane_bookmarks_v1',
} as const;

interface AppContextValue {
  ads: Ad[];
  user: User | null;
  bookmarks: string[];
  isHydrated: boolean;
  // Global header search & city filter shared with showcase
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  // Ad actions
  addAd: (adData: Omit<Ad, 'id' | 'createdAt' | 'isUserCreated'>) => Ad;
  deleteAd: (adId: string) => void;
  // Bookmark actions
  toggleBookmark: (adId: string) => void;
  isBookmarked: (adId: string) => boolean;
  // Auth modal & actions
  isAuthModalOpen: boolean;
  openAuthModal: (onSuccess?: (loggedInUser: User) => void) => void;
  closeAuthModal: () => void;
  login: (userData: User) => void;
  logout: () => void;
  // Toast notifications
  toasts: ToastMessage[];
  showToast: (message: string, variant?: ToastVariant) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Hydration-safe initial state: always starts with deterministic seed/defaults on SSR & first render
  const [ads, setAds] = useState<Ad[]>(SEED_ADS);
  const [user, setUser] = useState<User | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Header search & city filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  // Auth modal state & deferred post-login callback
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingAuthCallback, setPendingAuthCallback] = useState<
    ((loggedInUser: User) => void) | null
  >(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3000);
    },
    [dismissToast]
  );

  // Sync from localStorage strictly inside useEffect to prevent Hydration Mismatch
  useEffect(() => {
    const storedAds = safeReadJson<Ad[]>(STORAGE_KEYS.ADS);
    if (Array.isArray(storedAds) && storedAds.length > 0) {
      const seedById = new Map(SEED_ADS.map((item) => [item.id, item]));
      const migratedAds = storedAds.map((ad) => {
        const seedMatch = seedById.get(ad.id);
        if (seedMatch && ad.images.some((src) => src.endsWith('.svg'))) {
          return { ...ad, images: seedMatch.images };
        }
        if (ad.images.some((src) => src.startsWith('/images/samples/') && src.endsWith('.svg'))) {
          return {
            ...ad,
            images: ad.images.map((src) =>
              src.startsWith('/images/samples/') && src.endsWith('.svg')
                ? src.replace(/\.svg$/, '.jpg')
                : src
            ),
          };
        }
        return ad;
      });
      setAds(migratedAds);
    }

    const storedUser = safeReadJson<User>(STORAGE_KEYS.USER);
    if (storedUser && typeof storedUser.name === 'string' && typeof storedUser.phone === 'string') {
      setUser(storedUser);
    }

    const storedBookmarks = safeReadJson<string[]>(STORAGE_KEYS.BOOKMARKS);
    if (Array.isArray(storedBookmarks)) {
      setBookmarks(storedBookmarks.filter((id) => typeof id === 'string'));
    }

    setIsHydrated(true);
  }, []);

  // Persist ads to localStorage after hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.ADS, JSON.stringify(ads));
    } catch {
      showToast('فضای ذخیره‌سازی مرورگر پر شده است. لطفاً عکس‌های کمتری انتخاب کنید.', 'error');
    }
  }, [ads, isHydrated, showToast]);

  // Persist user to localStorage after hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch {
      // Ignore storage write error for small user record
    }
  }, [user, isHydrated]);

  // Persist bookmarks to localStorage after hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage write error
    }
  }, [bookmarks, isHydrated]);

  const addAd = useCallback((adData: Omit<Ad, 'id' | 'createdAt' | 'isUserCreated'>): Ad => {
    const newAd: Ad = {
      ...adData,
      id: `ad-user-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isUserCreated: true,
    };
    setAds((prev) => [newAd, ...prev]);
    return newAd;
  }, []);

  const deleteAd = useCallback(
    (adId: string) => {
      setAds((prev) => prev.filter((item) => item.id !== adId));
      setBookmarks((prev) => prev.filter((id) => id !== adId));
      showToast('آگهی با موفقیت حذف شد.', 'info');
    },
    [showToast]
  );

  const toggleBookmark = useCallback(
    (adId: string) => {
      setBookmarks((prev) => {
        const exists = prev.includes(adId);
        if (exists) {
          showToast('آگهی از فهرست نشان‌شده‌ها برداشته شد.', 'info');
          return prev.filter((id) => id !== adId);
        }
        showToast('آگهی به نشان‌شده‌ها اضافه شد.', 'success');
        return [adId, ...prev];
      });
    },
    [showToast]
  );

  const isBookmarked = useCallback((adId: string) => bookmarks.includes(adId), [bookmarks]);

  const openAuthModal = useCallback((onSuccess?: (loggedInUser: User) => void) => {
    setPendingAuthCallback(() => onSuccess ?? null);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setPendingAuthCallback(null);
  }, []);

  const login = useCallback(
    (userData: User) => {
      setUser(userData);
      setIsAuthModalOpen(false);
      showToast(`${userData.name} عزیز، خوش آمدید!`, 'success');
      if (pendingAuthCallback) {
        const callback = pendingAuthCallback;
        setPendingAuthCallback(null);
        callback(userData);
      }
    },
    [pendingAuthCallback, showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    showToast('از حساب کاربری خود خارج شدید.', 'info');
  }, [showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      ads,
      user,
      bookmarks,
      isHydrated,
      searchQuery,
      setSearchQuery,
      selectedCity,
      setSelectedCity,
      addAd,
      deleteAd,
      toggleBookmark,
      isBookmarked,
      isAuthModalOpen,
      openAuthModal,
      closeAuthModal,
      login,
      logout,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      ads,
      user,
      bookmarks,
      isHydrated,
      searchQuery,
      selectedCity,
      addAd,
      deleteAd,
      toggleBookmark,
      isBookmarked,
      isAuthModalOpen,
      openAuthModal,
      closeAuthModal,
      login,
      logout,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
