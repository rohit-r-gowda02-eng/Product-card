import { SlidersHorizontal, Star, Trash2, X } from 'lucide-react';
import type { Product } from '../types/product';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/currency';
import { resolveProductImage } from '../utils/productArt';

interface CompareModalProps {
  products: Product[];
  onSelectProduct: (slug: string) => void;
}

export function CompareModal({ products, onSelectProduct }: CompareModalProps) {
  const {
    compare,
    removeFromCompare,
    clearCompare,
    isCompareOpen,
    setCompareOpen,
    currency,
  } = useStore();

  if (!isCompareOpen) return null;

  const items = products.filter((p) => compare.includes(p.slug));

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#1A1612]/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setCompareOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#F6F1E7] border border-[#1A1612]/15 shadow-2xl p-5 sm:p-7"
        role="dialog"
        aria-label="Compare products"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#1A1612]/10">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5" />
            <h2 className="font-serif italic text-2xl sm:text-3xl">Compare pieces</h2>
            <span className="text-xs text-[#1A1612]/60">({items.length}/3)</span>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs font-medium underline text-[#1A1612]/70 hover:text-[#1A1612]"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompareOpen(false)}
              className="w-8 h-8 rounded-full border border-[#1A1612]/20 flex items-center justify-center hover:bg-[#1A1612] hover:text-[#F6F1E7]"
              aria-label="Close compare"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <p className="font-serif italic text-2xl">Compare tray is empty</p>
            <p className="text-xs text-[#1A1612]/60">
              Select up to 3 products in Shop All or on a product modal to compare specs side-by-side.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr>
                  <th className="py-2 pr-4 w-32 text-[#1A1612]/60 font-semibold uppercase tracking-wider">
                    Piece
                  </th>
                  {items.map((p) => (
                    <th key={p.id} className="p-3 min-w-[180px] align-top">
                      <div className="relative rounded-2xl bg-white/75 p-3 border border-[#1A1612]/10 text-center">
                        <button
                          type="button"
                          onClick={() => removeFromCompare(p.slug)}
                          className="absolute top-2 right-2 text-[#1A1612]/40 hover:text-[#B3261E]"
                          aria-label={`Remove ${p.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <img
                          src={resolveProductImage(p.slug, p.artType, p.primaryColor, p.accentColor, 'front')}
                          alt={p.name}
                          className="h-24 mx-auto object-contain cursor-pointer"
                          onClick={() => {
                            setCompareOpen(false);
                            onSelectProduct(p.slug);
                          }}
                        />
                        <p className="font-semibold text-sm mt-2 text-[#1A1612]">{p.name}</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1612]/10">
                <tr>
                  <td className="py-3 font-semibold text-[#1A1612]/65">Price</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 font-bold text-sm tabular-nums">
                      {formatPrice(p.price, currency)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#1A1612]/65">Rating</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-3">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#D4A24C] text-[#D4A24C]" />
                        <strong>{p.rating}</strong> ({p.reviews})
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#1A1612]/65">Category</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-3">
                      {p.category} · {p.subCategory}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#1A1612]/65">Collection</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-3">{p.collection}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#1A1612]/65">Fit</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-3">{p.trueToSizePct}% true to size</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#1A1612]/65">Key Spec</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-3 text-[#1A1612]/80">{p.details[0]}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
