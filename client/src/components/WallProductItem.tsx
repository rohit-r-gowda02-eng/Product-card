import { Eye } from 'lucide-react';
import type { Product } from '../types/product';
import { resolveProductImage } from '../utils/productArt';
import { formatPrice } from '../utils/currency';
import { useStore } from '../store/useStore';

export function ProductBadge({ badge }: { badge: string | null }) {
  if (!badge) return null;
  const isSale = badge.startsWith('-');
  const isGold = badge.toLowerCase().includes('best');

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide shadow-sm ${
        isSale
          ? 'bg-[#B3261E] text-white'
          : isGold
          ? 'bg-[#D4A24C] text-[#1A1612]'
          : 'bg-[#F6F1E7] text-[#1A1612] border border-[#1A1612]/10'
      }`}
    >
      {badge}
    </span>
  );
}

interface WallProductItemProps {
  product: Product;
  variant?: 'hanger' | 'shelf' | 'peg';
  rotateYDeg?: number;
  size?: 'sm' | 'md' | 'lg';
  onSelect: (slug: string) => void;
}

export function WallProductItem({
  product,
  variant = 'shelf',
  rotateYDeg = 0,
  size = 'md',
  onSelect,
}: WallProductItemProps) {
  const currency = useStore((s) => s.currency);
  const imgUrl = resolveProductImage(
    product.slug,
    product.artType,
    product.primaryColor,
    product.accentColor,
    'front',
    variant === 'hanger'
  );

  const dims =
    size === 'lg'
      ? 'w-28 sm:w-36 h-32 sm:h-40'
      : size === 'sm'
      ? 'w-20 sm:w-24 h-24 sm:h-28'
      : 'w-24 sm:w-32 h-28 sm:h-36';

  return (
    <div
      style={{
        transform: `perspective(900px) rotateY(${rotateYDeg.toFixed(2)}deg)`,
        willChange: 'transform',
      }}
      className={`group relative flex flex-col items-center cursor-pointer select-none ${
        variant === 'hanger' ? 'hover-sway' : ''
      }`}
      onClick={() => onSelect(product.slug)}
      role="button"
      tabIndex={0}
      aria-label={`View ${product.name}, ${formatPrice(product.price, currency)}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product.slug);
        }
      }}
    >
      {/* Metallic ball peg for peg variant */}
      {variant === 'peg' && (
        <div className="mb-1 flex flex-col items-center">
          <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#EFE8D8] via-[#B8AFA0] to-[#6E6559] shadow-md border border-[#1A1612]/20" />
          <div className="w-1 h-2 bg-[#8C8272]" />
        </div>
      )}

      {/* Badge */}
      {product.badge && (
        <div className="absolute -top-2 right-0 z-10 pointer-events-none">
          <ProductBadge badge={product.badge} />
        </div>
      )}

      {/* Product visual with hover lift, scale, shadow deepen */}
      <div
        className={`relative ${dims} flex items-center justify-center transition-all duration-300 ease-out group-hover:-translate-y-3 group-hover:scale-[1.06] sway-target`}
      >
        <img
          src={imgUrl}
          alt={product.name}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-contain drop-shadow-[0_12px_14px_rgba(26,22,18,0.22)] group-hover:drop-shadow-[0_22px_24px_rgba(26,22,18,0.34)] transition-all duration-300"
        />

        {/* Quick-view pill on hover */}
        <span className="opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute bottom-2 px-2.5 py-1 rounded-full bg-[#1A1612]/90 text-[#F6F1E7] text-[10px] font-medium flex items-center gap-1 shadow-md whitespace-nowrap">
          <Eye className="w-3 h-3" />
          Quick view
        </span>
      </div>

      {/* Floor/shelf soft contact shadow */}
      {variant === 'shelf' && (
        <div className="w-20 sm:w-24 h-2 -mt-1 rounded-full bg-[#1A1612]/15 blur-[3px] group-hover:w-16 group-hover:opacity-60 transition-all duration-300" />
      )}

      {/* Compact label */}
      <div className="mt-1.5 text-center max-w-[128px]">
        <p className="text-[11px] sm:text-xs font-medium text-[#1A1612] truncate">
          {product.name}
        </p>
        <div className="flex items-center justify-center gap-1.5 text-[11px] tabular-nums">
          <span className="font-semibold text-[#1A1612]">
            {formatPrice(product.price, currency)}
          </span>
          {product.oldPrice && (
            <span className="line-through text-[#1A1612]/45 text-[10px]">
              {formatPrice(product.oldPrice, currency)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
