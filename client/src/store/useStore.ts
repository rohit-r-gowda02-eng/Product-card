import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product, ProductColor, SceneKey } from '../types/product';
import type { Currency } from '../utils/currency';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
export type PriceRangeKey = 'any' | 'under-3000' | '3000-6000' | '6000-12000' | '12000+';

export interface ShopFilters {
  search: string;
  onSale: boolean;
  isNew: boolean;
  categories: string[];
  collections: string[];
  priceRange: PriceRangeKey;
  sizes: string[];
  colors: string[];
  minRating: number;
  sort: SortOption;
}

const DEFAULT_FILTERS: ShopFilters = {
  search: '',
  onSale: false,
  isNew: false,
  categories: [],
  collections: [],
  priceRange: 'any',
  sizes: [],
  colors: [],
  minRating: 0,
  sort: 'featured',
};

interface StoreState {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  toggleCurrency: () => void;

  cart: CartItem[];
  addToCart: (product: Product, color: ProductColor, size: string, qty?: number) => void;
  updateCartQty: (productId: string, colorName: string, size: string, delta: number) => void;
  removeFromCart: (productId: string, colorName: string, size: string) => void;
  clearCart: () => void;

  promoCode: string;
  setPromoCode: (code: string) => void;

  wishlist: string[]; // product slugs
  toggleWishlist: (slug: string) => void;

  compare: string[]; // max 3 product slugs
  toggleCompare: (slug: string) => { added: boolean; limitReached: boolean };
  removeFromCompare: (slug: string) => void;
  clearCompare: () => void;

  filters: ShopFilters;
  setFilter: <K extends keyof ShopFilters>(key: K, value: ShopFilters[K]) => void;
  toggleArrayFilter: (key: 'categories' | 'collections' | 'sizes' | 'colors', val: string) => void;
  resetFilters: () => void;

  // Navigation & UI overlays
  activeScene: SceneKey;
  setActiveScene: (scene: SceneKey) => void;
  isShopOpen: boolean;
  setShopOpen: (open: boolean) => void;
  activeProductSlug: string | null;
  setActiveProductSlug: (slug: string | null) => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  isCompareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      currency: 'PKR',
      setCurrency: (currency) => set({ currency }),
      toggleCurrency: () =>
        set((s) => ({ currency: s.currency === 'PKR' ? 'USD' : 'PKR' })),

      cart: [],
      addToCart: (product, color, size, qty = 1) =>
        set((s) => {
          const existingIdx = s.cart.findIndex(
            (i) =>
              i.product.id === product.id &&
              i.color.name === color.name &&
              i.size === size
          );
          if (existingIdx >= 0) {
            const next = [...s.cart];
            next[existingIdx] = {
              ...next[existingIdx],
              quantity: next[existingIdx].quantity + qty,
            };
            return { cart: next };
          }
          return {
            cart: [...s.cart, { product, color, size, quantity: qty }],
          };
        }),

      updateCartQty: (productId, colorName, size, delta) =>
        set((s) => ({
          cart: s.cart
            .map((i) =>
              i.product.id === productId &&
              i.color.name === colorName &&
              i.size === size
                ? { ...i, quantity: i.quantity + delta }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),

      removeFromCart: (productId, colorName, size) =>
        set((s) => ({
          cart: s.cart.filter(
            (i) =>
              !(
                i.product.id === productId &&
                i.color.name === colorName &&
                i.size === size
              )
          ),
        })),

      clearCart: () => set({ cart: [], promoCode: '' }),

      promoCode: '',
      setPromoCode: (promoCode) => set({ promoCode: promoCode.trim().toUpperCase() }),

      wishlist: [],
      toggleWishlist: (slug) =>
        set((s) => {
          const exists = s.wishlist.includes(slug);
          return {
            wishlist: exists
              ? s.wishlist.filter((x) => x !== slug)
              : [...s.wishlist, slug],
          };
        }),

      compare: [],
      toggleCompare: (slug) => {
        const current = get().compare;
        if (current.includes(slug)) {
          set({ compare: current.filter((x) => x !== slug) });
          return { added: false, limitReached: false };
        }
        if (current.length >= 3) {
          get().showToast('Compare limit reached (max 3 items)');
          return { added: false, limitReached: true };
        }
        set({ compare: [...current, slug] });
        return { added: true, limitReached: false };
      },
      removeFromCompare: (slug) =>
        set((s) => ({ compare: s.compare.filter((x) => x !== slug) })),
      clearCompare: () => set({ compare: [] }),

      filters: DEFAULT_FILTERS,
      setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),
      toggleArrayFilter: (key, val) =>
        set((s) => {
          const arr = s.filters[key];
          const next = arr.includes(val)
            ? arr.filter((x) => x !== val)
            : [...arr, val];
          return { filters: { ...s.filters, [key]: next } };
        }),
      resetFilters: () => set({ filters: DEFAULT_FILTERS }),

      activeScene: 'store',
      setActiveScene: (activeScene) => set({ activeScene }),
      isShopOpen: false,
      setShopOpen: (isShopOpen) => set({ isShopOpen }),
      activeProductSlug: null,
      setActiveProductSlug: (activeProductSlug) => set({ activeProductSlug }),
      isCartOpen: false,
      setCartOpen: (isCartOpen) => set({ isCartOpen }),
      isWishlistOpen: false,
      setWishlistOpen: (isWishlistOpen) => set({ isWishlistOpen }),
      isCompareOpen: false,
      setCompareOpen: (isCompareOpen) => set({ isCompareOpen }),
      isCheckoutOpen: false,
      setCheckoutOpen: (isCheckoutOpen) => set({ isCheckoutOpen }),

      toastMessage: null,
      showToast: (msg) => {
        set({ toastMessage: msg });
        setTimeout(() => {
          set((s) => (s.toastMessage === msg ? { toastMessage: null } : s));
        }, 2600);
      },
    }),
    {
      name: 'rack-and-sole-store',
      partialize: (state) => ({
        currency: state.currency,
        cart: state.cart,
        wishlist: state.wishlist,
        compare: state.compare,
        promoCode: state.promoCode,
      }),
    }
  )
);
