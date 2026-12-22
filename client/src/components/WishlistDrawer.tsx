import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product } from '../types/product';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/currency';
import { resolveProductImage } from '../utils/productArt';

interface WishlistDrawerProps {
  products: Product[];
  onSelectProduct: (slug: string) => void;
}

export function WishlistDrawer({ products, onSelectProduct }: WishlistDrawerProps) {
  const {
    wishlist,
    toggleWishlist,
    isWishlistOpen,
    setWishlistOpen,
    addToCart,
    setCartOpen,
    currency,
    showToast,
  } = useStore();

  if (!isWishlistOpen) return null;

  const items = products.filter((p) => wishlist.includes(p.slug));

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#1A1612]/45 backdrop-blur-sm flex justify-end"
      onClick={() => setWishlistOpen(false)}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#F6F1E7] border-l border-[#1A1612]/12 shadow-2xl flex flex-col"
        role="dialog"
        aria-label="Wishlist"
      >
        <div className="p-5 border-b border-[#1A1612]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#B3261E] fill-[#B3261E]" />
            <h2 className="font-serif italic text-2xl">Saved pieces</h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            className="w-8 h-8 rounded-full border border-[#1A1612]/20 flex items-center justify-center hover:bg-[#1A1612] hover:text-[#F6F1E7] transition-colors"
            aria-label="Close wishlist"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-serif italic text-2xl">No saved items yet</p>
              <p className="text-xs text-[#1A1612]/60">
                Tap the heart icon on any piece to save it for later.
              </p>
            </div>
          ) : (
            items.map((p) => (
              <div
                key={p.id}
                className="flex gap-3.5 p-3 rounded-2xl bg-white/75 border border-[#1A1612]/10"
              >
                <div
                  onClick={() => {
                    setWishlistOpen(false);
                    onSelectProduct(p.slug);
                  }}
                  className="w-20 h-24 rounded-xl bg-[#E3DACB]/50 flex items-center justify-center p-1.5 shrink-0 cursor-pointer"
                >
                  <img
                    src={resolveProductImage(p.slug, p.artType, p.primaryColor, p.accentColor, 'front')}
                    alt={p.name}
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="text-xs font-bold tabular-nums mt-0.5">
                        {formatPrice(p.price, currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.slug)}
                      className="text-[#1A1612]/40 hover:text-[#B3261E]"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addToCart(p, p.colors[0], p.sizes[0], 1);
                      toggleWishlist(p.slug);
                      setWishlistOpen(false);
                      setCartOpen(true);
                      showToast(`Moved ${p.name} to bag`);
                    }}
                    className="mt-2 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full bg-[#1A1612] text-[#F6F1E7] text-xs font-medium hover:bg-[#2F2922]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Move to bag
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
