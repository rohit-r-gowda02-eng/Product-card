import { Heart, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../store/useStore';

export function HangerIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 6.5a2.5 2.5 0 1 0-2.5-2.5c0 1.4 2.5 2 2.5 3.5v1.5" />
      <path d="M14 9 3.5 16.2c-.8.5-.4 1.8.6 1.8h19.8c1 0 1.4-1.3.6-1.8L14 9Z" />
    </svg>
  );
}

interface HeaderProps {
  onNavigateScene: (scene: 'store') => void;
  onOpenSearch: () => void;
}

export function Header({ onNavigateScene, onOpenSearch }: HeaderProps) {
  const {
    currency,
    setCurrency,
    cart,
    wishlist,
    compare,
    setCartOpen,
    setWishlistOpen,
    setCompareOpen,
  } = useStore();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="relative z-30 w-full px-4 sm:px-8 py-3.5 flex items-center justify-between pointer-events-auto">
      {/* Left: Hanger + Brand */}
      <button
        type="button"
        onClick={() => onNavigateScene('store')}
        className="flex items-center gap-2.5 text-[#1A1612] hover:opacity-80 transition-opacity rounded-full px-2 py-1"
        aria-label="RACK & SOLE Home"
      >
        <HangerIcon className="w-6 h-6 shrink-0" />
        <span className="font-display font-extrabold text-sm sm:text-base tracking-tight uppercase">
          RACK &amp; SOLE
        </span>
      </button>

      {/* Right: Search pill, PKR/USD toggle, Wishlist, Compare, Bag */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 h-9 px-3 sm:px-4 rounded-full bg-[#F6F1E7]/85 backdrop-blur-md border border-[#1A1612]/10 shadow-sm hover:bg-white transition-all text-xs sm:text-sm text-[#1A1612]/80"
          aria-label="Search products"
        >
          <Search className="w-4 h-4 text-[#1A1612]" />
          <span className="hidden sm:inline font-medium">Search</span>
        </button>

        {/* PKR / USD Toggle */}
        <div
          className="flex items-center h-9 p-0.5 rounded-full bg-[#F6F1E7]/85 backdrop-blur-md border border-[#1A1612]/10 shadow-sm"
          role="group"
          aria-label="Currency selector"
        >
          <button
            type="button"
            onClick={() => setCurrency('PKR')}
            className={`px-2.5 h-8 rounded-full text-[11px] font-semibold transition-all ${
              currency === 'PKR'
                ? 'bg-[#1A1612] text-[#F6F1E7] shadow-sm'
                : 'text-[#1A1612]/70 hover:text-[#1A1612]'
            }`}
          >
            PKR
          </button>
          <button
            type="button"
            onClick={() => setCurrency('USD')}
            className={`px-2.5 h-8 rounded-full text-[11px] font-semibold transition-all ${
              currency === 'USD'
                ? 'bg-[#1A1612] text-[#F6F1E7] shadow-sm'
                : 'text-[#1A1612]/70 hover:text-[#1A1612]'
            }`}
          >
            USD
          </button>
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => setWishlistOpen(true)}
          className="relative w-9 h-9 rounded-full bg-[#F6F1E7]/85 backdrop-blur-md border border-[#1A1612]/10 shadow-sm flex items-center justify-center hover:bg-white transition-all"
          aria-label={`Wishlist (${wishlist.length} items)`}
        >
          <Heart className="w-4 h-4 text-[#1A1612]" />
          {wishlist.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#B3261E] text-white text-[10px] font-bold flex items-center justify-center">
              {wishlist.length}
            </span>
          )}
        </button>

        {/* Compare */}
        <button
          type="button"
          onClick={() => setCompareOpen(true)}
          className="relative w-9 h-9 rounded-full bg-[#F6F1E7]/85 backdrop-blur-md border border-[#1A1612]/10 shadow-sm flex items-center justify-center hover:bg-white transition-all"
          aria-label={`Compare (${compare.length} items)`}
        >
          <SlidersHorizontal className="w-4 h-4 text-[#1A1612]" />
          {compare.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D4A24C] text-[#1A1612] text-[10px] font-bold flex items-center justify-center">
              {compare.length}
            </span>
          )}
        </button>

        {/* Bag */}
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative w-9 h-9 rounded-full bg-[#1A1612] text-[#F6F1E7] shadow-sm flex items-center justify-center hover:bg-[#2F2922] transition-all"
          aria-label={`Shopping bag (${cartCount} items)`}
        >
          <ShoppingBag className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B3261E] text-white text-[10px] font-bold flex items-center justify-center border border-[#F6F1E7]">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
