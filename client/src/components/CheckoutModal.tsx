import { useState } from 'react';
import { CheckCircle2, CreditCard, Smartphone, Truck, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/currency';

export function CheckoutModal() {
  const {
    cart,
    currency,
    promoCode,
    isCheckoutOpen,
    setCheckoutOpen,
    clearCart,
    showToast,
  } = useStore();

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'COD' as 'COD' | 'UPI' | 'CARD',
  });
  const [submitting, setSubmitting] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    total: number;
  } | null>(null);

  if (!isCheckoutOpen) return null;

  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discount = promoCode === 'RACK10' ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount >= 10000 || afterDiscount === 0 ? 0 : 350;
  const total = afterDiscount + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          currency,
          promoCode,
          subtotal,
          discount,
          shipping,
          total,
          items: cart.map((i) => ({
            slug: i.product.slug,
            name: i.product.name,
            color: i.color.name,
            size: i.size,
            quantity: i.quantity,
            price: i.product.price,
          })),
        }),
      });
      const data = await res.json();
      setOrderConfirmation({
        orderId: data.orderId || `RS-${Date.now().toString(36).toUpperCase()}`,
        total,
      });
      clearCart();
    } catch {
      setOrderConfirmation({
        orderId: `RS-${Date.now().toString(36).toUpperCase()}`,
        total,
      });
      clearCart();
      showToast('Order placed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setOrderConfirmation(null);
    setCheckoutOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-[#1A1612]/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-[#F6F1E7] border border-[#1A1612]/15 shadow-2xl p-6 sm:p-8"
        role="dialog"
        aria-label="Checkout"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#1A1612]/10">
          <h2 className="font-serif italic text-3xl text-[#1A1612]">
            {orderConfirmation ? 'Order confirmed' : 'Checkout'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full border border-[#1A1612]/20 flex items-center justify-center hover:bg-[#1A1612] hover:text-[#F6F1E7]"
            aria-label="Close checkout"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {orderConfirmation ? (
          <div className="py-10 text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 text-[#3C5E44] mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#1A1612]/60">
                Order Reference
              </p>
              <p className="text-xl font-bold text-[#1A1612]">{orderConfirmation.orderId}</p>
            </div>
            <p className="text-sm text-[#1A1612]/75 max-w-md mx-auto">
              Thank you for shopping with RACK &amp; SOLE. Your order of{' '}
              <strong>{formatPrice(orderConfirmation.total, currency)}</strong> is confirmed and will arrive in 3–5 business days.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="px-7 py-2.5 rounded-full bg-[#1A1612] text-[#F6F1E7] text-sm font-semibold"
            >
              Back to store
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-5">
            <div className="md:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1A1612]/65">
                Shipping Details
              </p>
              <input
                type="text"
                required
                placeholder="Full name"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="w-full h-10 px-4 rounded-full bg-white/80 border border-[#1A1612]/15 text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-10 px-4 rounded-full bg-white/80 border border-[#1A1612]/15 text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-10 px-4 rounded-full bg-white/80 border border-[#1A1612]/15 text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Street address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full h-10 px-4 rounded-full bg-white/80 border border-[#1A1612]/15 text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="h-10 px-4 rounded-full bg-white/80 border border-[#1A1612]/15 text-xs"
                />
                <input
                  type="text"
                  placeholder="Postal code"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="h-10 px-4 rounded-full bg-white/80 border border-[#1A1612]/15 text-xs"
                />
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-[#1A1612]/65 pt-2">
                Payment Method
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['COD', 'Cash on Delivery', Truck],
                    ['UPI', 'UPI / Raast', Smartphone],
                    ['CARD', 'Card', CreditCard],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: id })}
                    className={`p-2.5 rounded-2xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-all ${
                      form.paymentMethod === id
                        ? 'bg-[#1A1612] text-[#F6F1E7] border-[#1A1612]'
                        : 'bg-white/70 text-[#1A1612] border-[#1A1612]/15'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 rounded-2xl bg-[#E3DACB]/60 p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1A1612]/65">
                  Order Summary ({cart.length})
                </p>
                <div className="max-h-40 overflow-y-auto space-y-2 text-xs">
                  {cart.map((i) => (
                    <div
                      key={`${i.product.id}-${i.color.name}-${i.size}`}
                      className="flex justify-between gap-2"
                    >
                      <span className="truncate">
                        {i.quantity}× {i.product.name} ({i.size})
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        {formatPrice(i.product.price * i.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#1A1612]/15 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal, currency)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#B3261E]">
                    <span>Promo (RACK10)</span>
                    <span className="tabular-nums">-{formatPrice(discount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span>{shipping === 0 ? 'Free' : formatPrice(shipping, currency)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-[#1A1612]/15">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(total, currency)}</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 h-11 rounded-full bg-[#1A1612] text-[#F6F1E7] font-semibold text-sm hover:bg-[#2F2922] disabled:opacity-50"
                >
                  {submitting ? 'Placing order...' : 'Place order'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
