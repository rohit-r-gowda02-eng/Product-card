import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/currency';
import { resolveProductImage } from '../utils/productArt';

const FREE_SHIPPING_THRESHOLD = 10000;

export function CartDrawer() {
  const {
    cart,
    currency,
    promoCode,
    setPromoCode,
    updateCartQty,
    removeFromCart,
    isCartOpen,
    setCartOpen,
    setCheckoutOpen,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode || '');

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discount = promoCode === 'RACK10' ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = subtotal - discount;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
  const progressPct = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'RACK10') {
      setPromoCode('RACK10');
      showToast('RACK10 applied: 10% extra off');
    } else if (!code) {
      setPromoCode('');
    } else {
      showToast('Invalid code — try RACK10');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#1A1612]/45 backdrop-blur-sm flex justify-end" onClick={() => setCartOpen(false)}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#F6F1E7] border-l border-[#1A1612]/12 shadow-2xl flex flex-col"
        role="dialog"
        aria-label="Shopping bag"
      >
        <div className="p-5 border-b border-[#1A1612]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="font-serif italic text-2xl">Your bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="w-8 h-8 rounded-full border border-[#1A1612]/20 flex items-center justify-center hover:bg-[#1A1612] hover:text-[#F6F1E7] transition-colors"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free delivery progress bar */}
        <div className="px-5 py-3 bg-[#E3DACB]/55 border-b border-[#1A1612]/10 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium">
            <Truck className="w-4 h-4 shrink-0" />
            {remainingForFree === 0 ? (
              <span className="text-[#1A1612] font-semibold">
                You unlocked free delivery!
              </span>
            ) : (
              <span>
                Add <strong>{formatPrice(remainingForFree, currency)}</strong> more for free delivery
              </span>
            )}
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#1A1612]/10 overflow-hidden">
            <div
              className="h-full bg-[#1A1612] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-serif italic text-2xl text-[#1A1612]">Your bag is empty</p>
              <p className="text-xs text-[#1A1612]/60">
                Explore the boutique wall or Shop All to add pieces.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.product.id}-${item.color.name}-${item.size}`}
                className="flex gap-3.5 p-3 rounded-2xl bg-white/75 border border-[#1A1612]/10"
              >
                <div className="w-20 h-24 rounded-xl bg-[#E3DACB]/50 flex items-center justify-center p-1.5 shrink-0">
                  <img
                    src={resolveProductImage(
                      item.product.slug,
                      item.product.artType,
                      item.color.hex,
                      item.product.accentColor,
                      'front',
                      false,
                      item.color.name === item.product.colors[0]?.name
                    )}
                    alt={item.product.name}
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.product.name}</p>
                      <p className="text-[11px] text-[#1A1612]/65">
                        {item.color.name} · Size {item.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.product.id, item.color.name, item.size)
                      }
                      className="text-[#1A1612]/40 hover:text-[#B3261E]"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-full border border-[#1A1612]/15 bg-[#F6F1E7] px-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.product.id, item.color.name, item.size, -1)
                        }
                        className="w-6 h-6 flex items-center justify-center"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.product.id, item.color.name, item.size, 1)
                        }
                        className="w-6 h-6 flex items-center justify-center"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold tabular-nums">
                      {formatPrice(item.product.price * item.quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: Promo + Subtotal + Checkout */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-[#1A1612]/10 bg-white/60 space-y-3">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#1A1612]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (try RACK10)"
                  className="w-full h-9 pl-8 pr-3 rounded-full bg-white border border-[#1A1612]/15 text-xs uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-4 h-9 rounded-full bg-[#E3DACB] text-[#1A1612] text-xs font-semibold hover:bg-[#D6C7B2]"
              >
                Apply
              </button>
            </form>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#1A1612]/70">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal, currency)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#B3261E] font-medium">
                  <span>Promo (RACK10 -10%)</span>
                  <span className="tabular-nums">-{formatPrice(discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold pt-1 border-t border-[#1A1612]/10">
                <span>Estimated total</span>
                <span className="tabular-nums">{formatPrice(afterDiscount, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="w-full h-11 rounded-full bg-[#1A1612] text-[#F6F1E7] font-semibold text-sm hover:bg-[#2F2922] transition-colors shadow-boutique"
            >
              Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
