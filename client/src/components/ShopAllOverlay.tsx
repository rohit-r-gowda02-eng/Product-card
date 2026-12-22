import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import type { Product } from '../types/product';
import { useStore, type PriceRangeKey, type SortOption } from '../store/useStore';
import { formatPrice } from '../utils/currency';
import { resolveProductImage } from '../utils/productArt';
import { ProductBadge } from './WallProductItem';

const POPULAR_CHIPS = [
  'hoodie',
  'sneakers',
  'leather bag',
  'blazer',
  'kurta',
  'cap',
  'watch',
  'jeans',
];

const CATEGORIES = ['Clothing', 'Shoes', 'Caps & hats', 'Bags', 'Accessories'];
const COLLECTIONS = ['Winter Edit', 'Core Studio', 'Artisan Leather', 'Street Essential'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '39', '40', '41', '42', '43', 'One Size'];
const FILTER_COLORS = [
  { name: 'Black', hex: '#1A1612' },
  { name: 'Cream', hex: '#EFE8D8' },
  { name: 'Sand', hex: '#D6C7B2' },
  { name: 'Olive', hex: '#556049' },
  { name: 'Espresso', hex: '#4A3528' },
  { name: 'Burgundy', hex: '#6E2326' },
  { name: 'Charcoal', hex: '#3A3835' },
  { name: 'Tan', hex: '#B6895B' },
];

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#1A1612]/10 py-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#1A1612]"
      >
        <span>{title}</span>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>
      {open && <div className="mt-2.5 space-y-1.5">{children}</div>}
    </div>
  );
}

interface ShopAllOverlayProps {
  products: Product[];
  focusSearch?: boolean;
  onClose: () => void;
  onSelectProduct: (slug: string) => void;
}

export function ShopAllOverlay({
  products,
  focusSearch = false,
  onClose,
  onSelectProduct,
}: ShopAllOverlayProps) {
  const {
    currency,
    filters,
    setFilter,
    toggleArrayFilter,
    resetFilters,
    wishlist,
    toggleWishlist,
    compare,
    toggleCompare,
  } = useStore();

  const searchRef = useRef<HTMLInputElement>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (focusSearch) {
      setTimeout(() => searchRef.current?.focus(), 60);
    }
  }, [focusSearch]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const suggestions = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [products, filters.search]);

  const filteredProducts = useMemo(() => {
    let list = [...products];
    const q = filters.search.trim().toLowerCase();

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (filters.onSale) list = list.filter((p) => p.onSale);
    if (filters.isNew) list = list.filter((p) => p.isNew);
    if (filters.categories.length > 0) {
      list = list.filter((p) => filters.categories.includes(p.category));
    }
    if (filters.collections.length > 0) {
      list = list.filter((p) => filters.collections.includes(p.collection));
    }
    if (filters.priceRange !== 'any') {
      list = list.filter((p) => {
        if (filters.priceRange === 'under-3000') return p.price < 3000;
        if (filters.priceRange === '3000-6000') return p.price >= 3000 && p.price <= 6000;
        if (filters.priceRange === '6000-12000') return p.price > 6000 && p.price <= 12000;
        if (filters.priceRange === '12000+') return p.price > 12000;
        return true;
      });
    }
    if (filters.sizes.length > 0) {
      list = list.filter((p) => p.sizes.some((s) => filters.sizes.includes(s)));
    }
    if (filters.colors.length > 0) {
      list = list.filter((p) =>
        p.colors.some((c) =>
          filters.colors.some((fc) => c.name.toLowerCase().includes(fc.toLowerCase()))
        )
      );
    }
    if (filters.minRating > 0) {
      list = list.filter((p) => p.rating >= filters.minRating);
    }

    if (filters.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (filters.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (filters.sort === 'newest') list.sort((a, b) => Number(b.isNew) - Number(a.isNew));

    return list;
  }, [products, filters]);

  const filterSidebarContent = (
    <div className="space-y-1 text-sm">
      <div className="pb-3 border-b border-[#1A1612]/10 space-y-2">
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium">
          <input
            type="checkbox"
            checked={filters.onSale}
            onChange={(e) => setFilter('onSale', e.target.checked)}
            className="rounded border-[#1A1612]/30 accent-[#B3261E]"
          />
          <span className="text-[#B3261E] font-semibold">On sale</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium">
          <input
            type="checkbox"
            checked={filters.isNew}
            onChange={(e) => setFilter('isNew', e.target.checked)}
            className="rounded border-[#1A1612]/30 accent-[#1A1612]"
          />
          <span>New arrivals</span>
        </label>
      </div>

      <FilterSection title="Category">
        {CATEGORIES.map((cat) => (
          <label key={cat} className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={filters.categories.includes(cat)}
              onChange={() => toggleArrayFilter('categories', cat)}
              className="rounded accent-[#1A1612]"
            />
            <span>{cat}</span>
          </label>
        ))}
      </FilterSection>

      <FilterSection title="Collection" defaultOpen={false}>
        {COLLECTIONS.map((col) => (
          <label key={col} className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={filters.collections.includes(col)}
              onChange={() => toggleArrayFilter('collections', col)}
              className="rounded accent-[#1A1612]"
            />
            <span>{col}</span>
          </label>
        ))}
      </FilterSection>

      <FilterSection title="Price">
        {(
          [
            ['any', 'Any'],
            ['under-3000', 'Under Rs 3,000'],
            ['3000-6000', 'Rs 3,000 – 6,000'],
            ['6000-12000', 'Rs 6,000 – 12,000'],
            ['12000+', 'Rs 12,000+'],
          ] as [PriceRangeKey, string][]
        ).map(([val, label]) => (
          <label key={val} className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="radio"
              name="price-range"
              checked={filters.priceRange === val}
              onChange={() => setFilter('priceRange', val)}
              className="accent-[#1A1612]"
            />
            <span>{label}</span>
          </label>
        ))}
      </FilterSection>

      <FilterSection title="Size" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((sz) => {
            const active = filters.sizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleArrayFilter('sizes', sz)}
                className={`px-2 py-1 rounded-full text-[11px] border transition-colors ${
                  active
                    ? 'bg-[#1A1612] text-[#F6F1E7] border-[#1A1612]'
                    : 'bg-white/60 text-[#1A1612] border-[#1A1612]/15 hover:border-[#1A1612]'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Colour" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {FILTER_COLORS.map((c) => {
            const active = filters.colors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => toggleArrayFilter('colors', c.name)}
                className={`w-6 h-6 rounded-full border transition-transform ${
                  active ? 'ring-2 ring-[#1A1612] ring-offset-2 scale-110' : 'border-[#1A1612]/20'
                }`}
                style={{ backgroundColor: c.hex }}
                aria-label={`Filter by ${c.name}`}
              />
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Rating" defaultOpen={false}>
        {[4.8, 4.7, 4.5].map((r) => (
          <label key={r} className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="radio"
              name="min-rating"
              checked={filters.minRating === r}
              onChange={() => setFilter('minRating', r)}
              className="accent-[#1A1612]"
            />
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-[#D4A24C] text-[#D4A24C]" />
              {r}+ stars
            </span>
          </label>
        ))}
      </FilterSection>

      <div className="pt-3">
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2 rounded-full border border-[#1A1612]/20 text-xs font-semibold hover:bg-[#1A1612] hover:text-[#F6F1E7] transition-colors"
        >
          Reset filters
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F6F1E7]/95 backdrop-blur-xl overflow-y-auto"
      role="dialog"
      aria-label="Shop all products"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 pb-24">
        {/* Top Header */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5 pb-5 border-b border-[#1A1612]/10">
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full border border-[#1A1612]/20 bg-white/70 hover:bg-[#1A1612] hover:text-[#F6F1E7] transition-colors flex items-center justify-center shrink-0"
            aria-label="Close Shop all"
          >
            <X className="w-4 h-4" />
          </button>

          <h2 className="font-serif italic text-3xl sm:text-4xl text-[#1A1612] shrink-0">
            Shop all
          </h2>

          {/* Search bar with live suggestions */}
          <div className="relative flex-1 min-w-[220px]">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#1A1612]/50 absolute left-4 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                value={filters.search}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => setFilter('search', e.target.value)}
                placeholder="Search hoodies, sneakers, bags..."
                className="w-full h-11 pl-10 pr-9 rounded-full bg-white/85 border border-[#1A1612]/12 shadow-sm text-sm placeholder:text-[#1A1612]/45"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => setFilter('search', '')}
                  className="absolute right-3 text-[#1A1612]/50 hover:text-[#1A1612]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-12 z-20 rounded-2xl bg-[#F6F1E7] border border-[#1A1612]/12 shadow-boutique p-2 space-y-1">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onMouseDown={() => onSelectProduct(s.slug)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#E3DACB]/60 text-left text-xs"
                  >
                    <span className="font-medium text-[#1A1612]">{s.name}</span>
                    <span className="text-[#1A1612]/60">{formatPrice(s.price, currency)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sort dropdown */}
          <select
            value={filters.sort}
            onChange={(e) => setFilter('sort', e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-10 px-4 rounded-full bg-white/85 border border-[#1A1612]/15 text-xs font-medium text-[#1A1612]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {/* Popular chips & Counter */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1A1612]/50 shrink-0">
              Popular:
            </span>
            {POPULAR_CHIPS.map((chip) => {
              const active = filters.search.toLowerCase() === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setFilter('search', active ? '' : chip)}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#1A1612] text-[#F6F1E7]'
                      : 'bg-[#E3DACB]/70 text-[#1A1612] hover:bg-[#E3DACB]'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1612] text-[#F6F1E7] text-xs font-medium"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </button>
            <span className="text-xs font-semibold text-[#1A1612]/70 tabular-nums">
              {filteredProducts.length} products
            </span>
          </div>
        </div>

        {/* Main Content: Sidebar + 4-Column Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-2">
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-2">
            {filterSidebarContent}
          </aside>

          <main className="lg:col-span-9 xl:col-span-10">
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <p className="font-serif italic text-2xl text-[#1A1612]">
                  No pieces match those filters
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2 rounded-full bg-[#1A1612] text-[#F6F1E7] text-xs font-semibold"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map((p) => {
                  const wished = wishlist.includes(p.slug);
                  const compared = compare.includes(p.slug);
                  return (
                    <article
                      key={p.id}
                      className="group rounded-3xl bg-white/70 border border-[#1A1612]/10 shadow-boutique hover:shadow-boutique-hover transition-all duration-300 p-3 flex flex-col justify-between"
                    >
                      {/* Image tile */}
                      <div
                        onClick={() => onSelectProduct(p.slug)}
                        className="relative aspect-[4/4.3] rounded-2xl bg-gradient-to-b from-[#F6F1E7] to-[#E3DACB]/85 overflow-hidden flex items-center justify-center p-3 cursor-pointer"
                      >
                        {p.badge && (
                          <div className="absolute top-2.5 left-2.5 z-10">
                            <ProductBadge badge={p.badge} />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(p.slug);
                          }}
                          className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
                          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              wished ? 'fill-[#B3261E] text-[#B3261E]' : 'text-[#1A1612]'
                            }`}
                          />
                        </button>

                        <img
                          src={resolveProductImage(p.slug, p.artType, p.primaryColor, p.accentColor, 'front')}
                          alt={p.name}
                          loading="lazy"
                          className="w-full h-full object-contain drop-shadow-[0_12px_14px_rgba(26,22,18,0.2)] group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      {/* Info */}
                      <div className="pt-3 px-1 space-y-1.5">
                        <h3
                          onClick={() => onSelectProduct(p.slug)}
                          className="text-sm font-semibold text-[#1A1612] truncate cursor-pointer hover:underline"
                        >
                          {p.name}
                        </h3>

                        <div className="flex items-center gap-1 text-xs text-[#1A1612]/70">
                          <Star className="w-3.5 h-3.5 fill-[#D4A24C] text-[#D4A24C]" />
                          <span className="font-semibold text-[#1A1612]">{p.rating}</span>
                          <span>({p.reviews})</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm tabular-nums">
                          <span className="font-bold text-[#1A1612]">
                            {formatPrice(p.price, currency)}
                          </span>
                          {p.oldPrice && (
                            <span className="line-through text-xs text-[#1A1612]/45">
                              {formatPrice(p.oldPrice, currency)}
                            </span>
                          )}
                        </div>

                        {/* Swatches + Compare */}
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1">
                            {p.colors.slice(0, 4).map((c) => (
                              <span
                                key={c.name}
                                title={c.name}
                                className="w-3.5 h-3.5 rounded-full border border-[#1A1612]/20"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleCompare(p.slug)}
                            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border transition-colors ${
                              compared
                                ? 'bg-[#1A1612] text-[#F6F1E7] border-[#1A1612]'
                                : 'border-[#1A1612]/15 text-[#1A1612]/70 hover:border-[#1A1612]'
                            }`}
                          >
                            {compared && <Check className="w-3 h-3" />}
                            Compare
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile slide-up filter panel */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[60] bg-[#1A1612]/50 backdrop-blur-sm flex items-end lg:hidden">
          <div className="w-full max-h-[82vh] rounded-t-3xl bg-[#F6F1E7] p-5 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1612]/10 mb-2">
              <span className="font-serif italic text-2xl">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-full border border-[#1A1612]/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
