import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Product, QaItem, ReviewItem } from '../types/product';
import { useStore } from '../store/useStore';
import { formatPrice } from '../utils/currency';
import { resolveProductImage, type ArtView } from '../utils/productArt';
import { ProductBadge } from './WallProductItem';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const {
    currency,
    addToCart,
    wishlist,
    toggleWishlist,
    compare,
    toggleCompare,
    setCartOpen,
    showToast,
  } = useStore();

  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState<string | null>(
    product.sizes.length === 1 ? product.sizes[0] : null
  );
  const [qty, setQty] = useState(1);
  const [activeView, setActiveView] = useState<ArtView>('front');
  const [zoomed, setZoomed] = useState(false);
  const [shakeBtn, setShakeBtn] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<'desc' | 'details' | 'reviews' | 'qa'>('desc');
  const [viewersCount, setViewersCount] = useState(() => 18 + Math.floor(Math.random() * 22));

  // Reviews & Q&A state from backend
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([]);
  const [qaList, setQaList] = useState<QaItem[]>([]);
  const [newReview, setNewReview] = useState({ author: '', rating: 5, title: '', body: '' });
  const [newQuestion, setNewQuestion] = useState({ author: '', question: '' });

  useEffect(() => {
    setSelectedColor(product.colors[0]);
    setSelectedSize(product.sizes.length === 1 ? product.sizes[0] : null);
    setQty(1);
    setActiveView('front');
    setZoomed(false);
    setActiveTab('desc');
    setViewersCount(18 + Math.floor(Math.random() * 22));

    fetch(`/api/products/${product.slug}/reviews`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setReviewsList(data))
      .catch(() => {});

    fetch(`/api/products/${product.slug}/qa`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setQaList(data))
      .catch(() => {});
  }, [product]);

  useEffect(() => {
    const id = setInterval(() => {
      setViewersCount((v) => Math.max(12, v + (Math.random() > 0.5 ? 1 : -1)));
    }, 5500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const wished = wishlist.includes(product.slug);
  const compared = compare.includes(product.slug);

  const handleAddToBag = () => {
    if (!selectedSize) {
      setShakeBtn(true);
      showToast('Please select a size first');
      setTimeout(() => setShakeBtn(false), 400);
      return;
    }
    addToCart(product, selectedColor, selectedSize, qty);
    showToast(`Added ${product.name} (${selectedSize}) to bag`);
    setCartOpen(true);
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Product link copied');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.author || !newReview.title || !newReview.body) return;
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newReview, size_purchased: selectedSize || 'M' }),
      });
      if (res.ok) {
        const created = await res.json();
        setReviewsList((prev) => [created, ...prev]);
        setNewReview({ author: '', rating: 5, title: '', body: '' });
        showToast('Review posted');
      }
    } catch {
      showToast('Review saved locally');
    }
  };

  const handleSubmitQa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.author || !newQuestion.question) return;
    try {
      const res = await fetch(`/api/products/${product.slug}/qa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newQuestion),
      });
      if (res.ok) {
        const created = await res.json();
        setQaList((prev) => [created, ...prev]);
        setNewQuestion({ author: '', question: '' });
        showToast('Question submitted');
      }
    } catch {
      showToast('Question saved locally');
    }
  };

  const isDefaultColor = selectedColor?.name === product.colors[0]?.name;
  const mainArt = resolveProductImage(
    product.slug,
    product.artType,
    selectedColor?.hex || product.primaryColor,
    product.accentColor,
    activeView,
    false,
    isDefaultColor
  );

  const waUrl = `https://wa.me/923001234567?text=${encodeURIComponent(
    `Hi RACK & SOLE! I have a question about ${product.name} (${selectedColor.name}).`
  )}`;

  return (
    <div
      className="fixed inset-0 z-[55] bg-[#1A1612]/45 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[1040px] max-h-[92vh] sm:max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#F6F1E7] border border-[#1A1612]/15 shadow-boutique-hover p-5 sm:p-8"
      >
        {/* Outlined circular Close button */}
        <button
          type="button"
          onClick={onClose}
          className="sticky sm:absolute top-3 sm:top-5 right-3 sm:right-5 float-right z-20 w-9 h-9 rounded-full border border-[#1A1612]/25 bg-[#F6F1E7]/90 hover:bg-[#1A1612] hover:text-[#F6F1E7] transition-colors flex items-center justify-center"
          aria-label="Close product details"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-9">
          {/* LEFT: Image + Zoom + 3 Thumbnails */}
          <div className="md:col-span-6 space-y-3">
            <div
              onClick={() => setZoomed(!zoomed)}
              className="relative aspect-[4/4.2] rounded-3xl bg-gradient-to-b from-white/75 to-[#E3DACB]/85 border border-[#1A1612]/10 overflow-hidden flex items-center justify-center p-6 cursor-zoom-in"
            >
              {product.badge && (
                <div className="absolute top-4 left-4 z-10">
                  <ProductBadge badge={product.badge} />
                </div>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed(!zoomed);
                }}
                className="absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 backdrop-blur-sm border border-[#1A1612]/10 text-[11px] font-medium shadow-sm"
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                {zoomed ? 'Reset zoom' : 'Tap to zoom'}
              </button>

              <img
                src={mainArt}
                alt={`${product.name} - ${activeView}`}
                className={`w-full h-full object-contain drop-shadow-[0_18px_22px_rgba(26,22,18,0.22)] transition-transform duration-300 ${
                  zoomed ? 'scale-[1.75]' : 'scale-100'
                }`}
              />
            </div>

            {/* 3 Thumbnails: Front, Back, Fabric close-up */}
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  ['front', 'Front'],
                  ['back', 'Back'],
                  ['fabric', 'Fabric'],
                ] as [ArtView, string][]
              ).map(([view, label]) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => {
                    setActiveView(view);
                    setZoomed(false);
                  }}
                  className={`rounded-2xl p-2 bg-white/70 border transition-all flex flex-col items-center gap-1 ${
                    activeView === view
                      ? 'border-[#1A1612] ring-1 ring-[#1A1612]'
                      : 'border-[#1A1612]/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveProductImage(
                      product.slug,
                      product.artType,
                      selectedColor?.hex || product.primaryColor,
                      product.accentColor,
                      view,
                      false,
                      isDefaultColor
                    )}
                    alt={`${product.name} ${label}`}
                    className="h-14 w-auto object-contain"
                  />
                  <span className="text-[10px] font-medium text-[#1A1612]/70">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: Info, Swatches, Sizes, Actions, Tabs */}
          <div className="md:col-span-6 space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B3261E]">
                {product.category.toUpperCase()} · {product.subCategory.toUpperCase()}
              </p>
              <h2 className="font-serif italic text-3xl sm:text-4xl text-[#1A1612] mt-1">
                {product.name}
              </h2>

              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(product.rating)
                          ? 'fill-[#D4A24C] text-[#D4A24C]'
                          : 'text-[#1A1612]/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold">{product.rating}</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-xs underline text-[#1A1612]/70 hover:text-[#1A1612]"
                >
                  ({product.reviews + reviewsList.length} reviews)
                </button>
              </div>

              <div className="flex items-baseline gap-2.5 mt-3 tabular-nums">
                <span className="text-2xl font-bold text-[#1A1612]">
                  {formatPrice(product.price, currency)}
                </span>
                {product.oldPrice && (
                  <span className="text-sm line-through text-[#1A1612]/45">
                    {formatPrice(product.oldPrice, currency)}
                  </span>
                )}
              </div>
            </div>

            {/* Colour swatches */}
            <div className="pt-2 border-t border-[#1A1612]/10">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold uppercase tracking-wider text-[#1A1612]/70">
                  Colour
                </span>
                <span className="font-medium text-[#1A1612]">{selectedColor.name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => {
                  const active = selectedColor.name === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      title={c.name}
                      className={`w-7 h-7 rounded-full border transition-all ${
                        active
                          ? 'ring-2 ring-[#1A1612] ring-offset-2 ring-offset-[#F6F1E7] scale-105'
                          : 'border-[#1A1612]/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      aria-label={`Select color ${c.name}`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Sizes + Size Guide + Fit Meter */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold uppercase tracking-wider text-[#1A1612]/70">
                  Size
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className="inline-flex items-center gap-1 underline text-[#1A1612]/75 hover:text-[#1A1612]"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size guide
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[44px] h-9 px-3 rounded-full text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-[#1A1612] text-[#F6F1E7] border-[#1A1612]'
                          : 'bg-white/75 text-[#1A1612] border-[#1A1612]/15 hover:border-[#1A1612]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              {showSizeGuide && (
                <div className="mt-2.5 p-3 rounded-2xl bg-[#E3DACB]/60 text-[11px] space-y-1">
                  <p className="font-semibold">Studio Fit Measurements</p>
                  <p className="text-[#1A1612]/75">
                    XS: Chest 38&quot; · S: 40&quot; · M: 42&quot; · L: 44&quot; · XL: 46&quot;. Footwear follows EU standard sizing.
                  </p>
                </div>
              )}

              {/* True-to-size meter & live viewers */}
              <div className="mt-3 space-y-1.5 text-[11px] text-[#1A1612]/75">
                <div className="flex items-center justify-between">
                  <span>{product.trueToSizePct}% say true to size</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#B3261E]">
                    <Eye className="w-3.5 h-3.5" />
                    {viewersCount} people are viewing this right now
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#1A1612]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#1A1612] rounded-full"
                    style={{ width: `${product.trueToSizePct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Qty + Add to Bag + Wishlist */}
            <div className="flex items-center gap-2.5 pt-1">
              <div className="flex items-center h-11 rounded-full bg-white/80 border border-[#1A1612]/15 px-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#1A1612]/5"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center text-xs font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#1A1612]/5"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                className={`flex-1 h-11 rounded-full font-semibold text-sm transition-all ${
                  shakeBtn ? 'animate-shake' : ''
                } ${
                  selectedSize
                    ? 'bg-[#1A1612] text-[#F6F1E7] hover:bg-[#2F2922] shadow-boutique'
                    : 'bg-[#1A1612]/40 text-[#F6F1E7] cursor-not-allowed'
                }`}
              >
                {selectedSize ? 'Add to bag' : 'Select a size'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                className="w-11 h-11 rounded-full border border-[#1A1612]/20 bg-white/75 flex items-center justify-center hover:bg-white transition-colors"
                aria-label="Save to wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${
                    wished ? 'fill-[#B3261E] text-[#B3261E]' : 'text-[#1A1612]'
                  }`}
                />
              </button>
            </div>

            {/* Text Links */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#1A1612]/75">
              <button
                type="button"
                onClick={() => toggleCompare(product.slug)}
                className="inline-flex items-center gap-1 hover:text-[#1A1612]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {compared ? 'In Compare' : '+ Compare'}
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#1A1612]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Ask on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 hover:text-[#1A1612]"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy link
              </button>
            </div>

            {/* Trust Bullets */}
            <div className="rounded-2xl bg-[#E3DACB]/55 p-3.5 space-y-2 text-xs text-[#1A1612]/85">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 shrink-0" />
                <span>Free delivery over Rs 10,000</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Cash on delivery · 7-day easy exchange</span>
              </div>
              <div className="flex items-center gap-2 font-medium text-[#B3261E]">
                <Check className="w-4 h-4 shrink-0" />
                <span>{product.sold30d}+ sold in the last 30 days</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="pt-2">
              <div className="flex items-center gap-4 border-b border-[#1A1612]/12 text-xs font-semibold">
                {(
                  [
                    ['desc', 'Description'],
                    ['details', 'Details & care'],
                    ['reviews', `Reviews (${product.reviews + reviewsList.length})`],
                    ['qa', `Q&A (${qaList.length})`],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setActiveTab(k)}
                    className={`pb-2 border-b-2 transition-colors ${
                      activeTab === k
                        ? 'border-[#1A1612] text-[#1A1612]'
                        : 'border-transparent text-[#1A1612]/55 hover:text-[#1A1612]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="pt-3 text-xs leading-relaxed text-[#1A1612]/80">
                {activeTab === 'desc' && (
                  <div className="space-y-2.5">
                    <p>{product.description}</p>
                    <ul className="space-y-1.5">
                      {product.details.map((d) => (
                        <li key={d} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1A1612]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'details' && (
                  <ul className="space-y-1.5">
                    {product.details.map((d) => (
                      <li key={d} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#1A1612]" />
                        <span>{d}</span>
                      </li>
                    ))}
                    <li className="pt-1 text-[#1A1612]/65">
                      Care: Machine wash cold gentle cycle or specialist leather care where applicable.
                    </li>
                  </ul>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    <form onSubmit={handleSubmitReview} className="space-y-2 bg-white/60 p-3 rounded-2xl">
                      <p className="font-semibold text-[#1A1612]">Write a review</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Your name"
                          value={newReview.author}
                          onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
                          className="flex-1 px-3 py-1.5 rounded-full bg-white border border-[#1A1612]/15 text-xs"
                          required
                        />
                        <select
                          value={newReview.rating}
                          onChange={(e) =>
                            setNewReview({ ...newReview, rating: Number(e.target.value) })
                          }
                          className="px-3 py-1.5 rounded-full bg-white border border-[#1A1612]/15 text-xs"
                        >
                          <option value={5}>5 Stars</option>
                          <option value={4}>4 Stars</option>
                          <option value={3}>3 Stars</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Headline"
                        value={newReview.title}
                        onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-full bg-white border border-[#1A1612]/15 text-xs"
                        required
                      />
                      <textarea
                        placeholder="How did it fit and feel?"
                        value={newReview.body}
                        onChange={(e) => setNewReview({ ...newReview, body: e.target.value })}
                        className="w-full px-3 py-2 rounded-2xl bg-white border border-[#1A1612]/15 text-xs"
                        rows={2}
                        required
                      />
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-[#1A1612] text-[#F6F1E7] text-xs font-semibold"
                      >
                        Post review
                      </button>
                    </form>

                    {reviewsList.length === 0 ? (
                      <p className="text-[#1A1612]/60">Be the first to add a verified review above.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {reviewsList.map((r) => (
                          <div key={r.id} className="p-3 rounded-2xl bg-white/60 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#1A1612]">{r.title}</span>
                              <span className="text-[#D4A24C] font-bold">{'★'.repeat(r.rating)}</span>
                            </div>
                            <p>{r.body}</p>
                            <p className="text-[10px] text-[#1A1612]/55">
                              {r.author} · Size {r.size_purchased} · Verified Buyer
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'qa' && (
                  <div className="space-y-4">
                    <form onSubmit={handleSubmitQa} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Name"
                        value={newQuestion.author}
                        onChange={(e) => setNewQuestion({ ...newQuestion, author: e.target.value })}
                        className="w-28 px-3 py-1.5 rounded-full bg-white border border-[#1A1612]/15 text-xs"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Ask about fit, fabric, or care..."
                        value={newQuestion.question}
                        onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                        className="flex-1 px-3 py-1.5 rounded-full bg-white border border-[#1A1612]/15 text-xs"
                        required
                      />
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-[#1A1612] text-[#F6F1E7] text-xs font-semibold"
                      >
                        Ask
                      </button>
                    </form>

                    {qaList.map((q) => (
                      <div key={q.id} className="p-3 rounded-2xl bg-white/60 space-y-1">
                        <p className="font-semibold text-[#1A1612]">Q: {q.question}</p>
                        {q.answer && <p className="text-[#1A1612]/80">A: {q.answer}</p>}
                        <p className="text-[10px] text-[#1A1612]/55">Asked by {q.author}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
