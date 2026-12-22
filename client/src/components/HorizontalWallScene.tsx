import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product, SceneKey } from '../types/product';
import { WallProductItem } from './WallProductItem';
import { HangerIcon } from './Header';
import { resolveProductImage } from '../utils/productArt';
import { formatPrice } from '../utils/currency';
import { useStore } from '../store/useStore';
import { formatCountdown } from './AnnouncementTicker';

export const SCENE_ORDER: Exclude<SceneKey, '3d'>[] = [
  'store',
  'new-in',
  'sale',
  'clothing',
  'shoes',
  'caps',
  'bags',
  'accessories',
];

interface HorizontalWallSceneProps {
  products: Product[];
  activeScene: Exclude<SceneKey, '3d'>;
  onChangeScene: (scene: Exclude<SceneKey, '3d'>) => void;
  onSelectProduct: (slug: string) => void;
}

function SectionHeading({
  eyebrow = 'RACK & SOLE',
  title,
  subtitle,
  active,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  active: boolean;
}) {
  return (
    <div
      className={`text-center transition-all duration-700 ${
        active ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-2'
      }`}
    >
      <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.34em] text-[#1A1612]/60 mb-1">
        {eyebrow}
      </p>
      <h2 className="font-serif italic text-4xl sm:text-5xl text-[#1A1612] leading-none">
        {title}
      </h2>
      {subtitle && (
        <p className="text-xs text-[#1A1612]/65 mt-1.5">{subtitle}</p>
      )}
    </div>
  );
}

function WallShelf({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div className="flex items-end justify-center gap-4 sm:gap-7 px-4 pb-1">
        {children}
      </div>
      {/* Wooden/taupe boutique shelf plank */}
      <div className="w-full h-3 rounded-sm bg-gradient-to-b from-[#DFD5C5] to-[#B5AA99] shadow-[0_10px_18px_rgba(26,22,18,0.22)] border-t border-white/60" />
    </div>
  );
}

export function HorizontalWallScene({
  products,
  activeScene,
  onChangeScene,
  onSelectProduct,
}: HorizontalWallSceneProps) {
  const currency = useStore((s) => s.currency);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewportW, setViewportW] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [dragOffset, setDragOffset] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; startTime: number } | null>(null);
  const wheelCooldownRef = useRef<number>(0);

  // Live countdown for Deal of the Day
  const [dealSeconds, setDealSeconds] = useState<number>(() => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  });

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      setDealSeconds(Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handleResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const sceneIndex = Math.max(0, SCENE_ORDER.indexOf(activeScene));

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        const next = Math.min(SCENE_ORDER.length - 1, sceneIndex + 1);
        onChangeScene(SCENE_ORDER[next]);
      } else if (e.key === 'ArrowLeft') {
        const prev = Math.max(0, sceneIndex - 1);
        onChangeScene(SCENE_ORDER[prev]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sceneIndex, onChangeScene]);

  // Helper to find product by slug
  const bySlug = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => map.set(p.slug, p));
    return map;
  }, [products]);

  const getP = (slug: string) => bySlug.get(slug) || products[0];

  // Pointer drag / swipe handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a, [role="button"]')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, startTime: Date.now() };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    setDragOffset(dx);
  };

  const handlePointerUp = () => {
    if (!isDragging || !dragStartRef.current) return;
    const threshold = Math.min(110, viewportW * 0.16);
    if (dragOffset < -threshold && sceneIndex < SCENE_ORDER.length - 1) {
      onChangeScene(SCENE_ORDER[sceneIndex + 1]);
    } else if (dragOffset > threshold && sceneIndex > 0) {
      onChangeScene(SCENE_ORDER[sceneIndex - 1]);
    }
    setIsDragging(false);
    setDragOffset(0);
    dragStartRef.current = null;
  };

  // Horizontal trackpad wheel support
  const handleWheel = (e: React.WheelEvent) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    const delta = absX > absY ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(delta) < 28) return;
    const now = Date.now();
    if (now - wheelCooldownRef.current < 550) return;
    wheelCooldownRef.current = now;

    if (delta > 0 && sceneIndex < SCENE_ORDER.length - 1) {
      onChangeScene(SCENE_ORDER[sceneIndex + 1]);
    } else if (delta < 0 && sceneIndex > 0) {
      onChangeScene(SCENE_ORDER[sceneIndex - 1]);
    }
  };

  const baseTranslate = -(sceneIndex * viewportW) + dragOffset;
  const transitionStyle = isDragging
    ? 'none'
    : 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)';

  // Compute rotateY (±6°) for an item given its section index and local offset (-1 to 1)
  const getRotateY = (secIdx: number, localBias: number) => {
    const diff = secIdx - sceneIndex + localBias * 0.45;
    return Math.max(-6, Math.min(6, diff * 5));
  };

  const dealProduct = getP('jeans-straight');

  const winterEditProducts = [
    getP('tee-white'),
    getP('hoodie-cream'),
    getP('linen-blazer-sage'),
    getP('trench-coat-beige'),
    getP('puffer-black'),
    getP('denim-jacket-indigo'),
  ].filter(Boolean);

  const newInProducts = products.filter((p) => p.isNew).slice(0, 8);
  const saleProducts = products.filter((p) => p.onSale).slice(0, 8);
  const clothingProducts = products.filter((p) => p.category === 'Clothing').slice(0, 8);
  const shoeProducts = products.filter((p) => p.category === 'Shoes').slice(0, 8);
  const capProducts = [
    getP('cap-green'),
    getP('cap-stone'),
    getP('cap-black'),
    getP('cap-corduroy-cream'),
    getP('beanie-charcoal'),
    getP('bucket-hat-khaki'),
  ].filter(Boolean);

  const bagPegProducts = [
    getP('tote-tan'),
    getP('hobo-espresso'),
    getP('backpack-olive'),
    getP('duffel-sand'),
  ].filter(Boolean);

  const bagShelfTop = [getP('satchel-cognac'), getP('bowler-burgundy')].filter(Boolean);
  const bagShelfBottom = [getP('doctor-bag-black'), getP('mini-backpack-taupe')].filter(Boolean);

  const accShelfTop = [
    getP('belt-leather-black'),
    getP('wallet-espresso'),
    getP('aviators-gold'),
  ].filter(Boolean);

  const accShelfBottom = [getP('watch-steel-cream'), getP('scarf-grey')].filter(Boolean);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className="relative flex-1 w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
    >
      {/* Left/Right Circular Arrow Buttons */}
      {sceneIndex > 0 && (
        <button
          type="button"
          onClick={() => onChangeScene(SCENE_ORDER[sceneIndex - 1])}
          className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#F6F1E7]/85 backdrop-blur-md border border-[#1A1612]/15 shadow-boutique flex items-center justify-center text-[#1A1612] hover:bg-white hover:scale-105 transition-all"
          aria-label="Previous store section"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {sceneIndex < SCENE_ORDER.length - 1 && (
        <button
          type="button"
          onClick={() => onChangeScene(SCENE_ORDER[sceneIndex + 1])}
          className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#F6F1E7]/85 backdrop-blur-md border border-[#1A1612]/15 shadow-boutique flex items-center justify-center text-[#1A1612] hover:bg-white hover:scale-105 transition-all"
          aria-label="Next store section"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* PARALLAX LAYER 1: Background architectural wall (slow 0.35x) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          width: `${SCENE_ORDER.length * 100}vw`,
          transform: `translate3d(${baseTranslate * 0.35}px, 0, 0)`,
          transition: transitionStyle,
          willChange: 'transform',
        }}
      >
        <div className="w-full h-[85%] flex">
          {Array.from({ length: SCENE_ORDER.length }).map((_, i) => (
            <div
              key={i}
              className="w-screen h-full relative border-r border-[#1A1612]/[0.04]"
            >
              {/* Subtle studio ceiling spotlight glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[520px] h-[360px] bg-radial from-white/35 to-transparent rounded-full blur-3xl opacity-60" />
              {/* Architectural dado rail */}
              <div className="absolute bottom-14 inset-x-0 h-px bg-[#1A1612]/[0.06]" />
            </div>
          ))}
        </div>
      </div>

      {/* PARALLAX LAYER 3: Foreground taupe floor & skirting line (fast 1.18x) */}
      <div
        className="absolute bottom-0 left-0 h-[15%] pointer-events-none"
        style={{
          width: `${SCENE_ORDER.length * 100}vw`,
          transform: `translate3d(${baseTranslate * 1.18}px, 0, 0)`,
          transition: transitionStyle,
          willChange: 'transform',
        }}
      >
        {/* Thin cream skirting line */}
        <div className="w-full h-[3px] bg-[#F6F1E7]/75 border-b border-[#1A1612]/15" />
        <div className="w-full h-full bg-gradient-to-b from-[#8C8272] to-[#786E5F] flex">
          {Array.from({ length: SCENE_ORDER.length * 4 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 h-full border-r border-[#1A1612]/[0.07]"
            />
          ))}
        </div>
      </div>

      {/* PARALLAX LAYER 2: Main Products & Boutique Fixtures (1.0x) */}
      <div
        className="relative h-full flex items-stretch"
        style={{
          width: `${SCENE_ORDER.length * 100}vw`,
          transform: `translate3d(${baseTranslate}px, 0, 0)`,
          transition: transitionStyle,
          willChange: 'transform',
        }}
      >
        {/* ================= SECTION 0: STORE / HOME ================= */}
        <section
          className="w-screen h-full shrink-0 px-4 sm:px-10 pt-2 pb-20 flex flex-col justify-between relative"
          aria-label="Store Home"
        >
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-w-[1440px] mx-auto w-full">
            {/* LEFT: Deal of the Day + 2 Wall Shelves */}
            <div className="lg:col-span-4 flex items-center justify-center gap-4 sm:gap-6">
              {/* Hanging Deal of the Day Card */}
              {dealProduct && (
                <div className="relative pt-7">
                  {/* Two hanging strings */}
                  <div className="absolute top-0 left-8 w-px h-8 bg-[#1A1612]/35" />
                  <div className="absolute top-0 right-8 w-px h-8 bg-[#1A1612]/35" />

                  <div
                    onClick={() => onSelectProduct(dealProduct.slug)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectProduct(dealProduct.slug);
                      }
                    }}
                    style={{
                      transform: `perspective(900px) rotateY(${getRotateY(0, -1)}deg)`,
                    }}
                    className="swing-idle group cursor-pointer relative w-40 sm:w-44 rounded-2xl bg-[#F6F1E7]/92 backdrop-blur-md border border-[#1A1612]/12 shadow-boutique p-3 text-center hover:shadow-boutique-hover transition-shadow"
                  >
                    {/* Red -20% circle badge */}
                    <div className="absolute -top-3 -right-3 w-11 h-11 rounded-full bg-[#B3261E] text-white font-bold text-xs flex items-center justify-center shadow-md ring-2 ring-[#F6F1E7]">
                      -20%
                    </div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#B3261E]">
                      Deal of the Day
                    </p>
                    <div className="h-28 sm:h-32 flex items-center justify-center my-1 transition-transform duration-300 group-hover:scale-105">
                      <img
                        src={resolveProductImage(
                          dealProduct.slug,
                          dealProduct.artType,
                          dealProduct.primaryColor,
                          dealProduct.accentColor,
                          'front',
                          true
                        )}
                        alt={dealProduct.name}
                        className="h-full w-auto object-contain drop-shadow-md"
                      />
                    </div>
                    <p className="text-xs font-semibold text-[#1A1612] truncate">
                      {dealProduct.name}
                    </p>
                    <div className="flex items-center justify-center gap-1.5 text-xs mt-0.5 tabular-nums">
                      <span className="line-through text-[#1A1612]/40 text-[11px]">
                        {formatPrice(dealProduct.oldPrice || 7490, currency)}
                      </span>
                      <span className="font-bold text-[#B3261E]">
                        {formatPrice(dealProduct.price, currency)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[10px] font-medium text-[#1A1612]/65 tabular-nums bg-[#E3DACB]/70 rounded-full py-0.5 px-2 inline-block">
                      Ends in {formatCountdown(dealSeconds)}
                    </p>
                  </div>
                </div>
              )}

              {/* Two Wall Shelves */}
              <div className="hidden sm:flex flex-col gap-5">
                <WallShelf>
                  <WallProductItem
                    product={getP('court-sneaker-green')}
                    variant="shelf"
                    size="sm"
                    rotateYDeg={getRotateY(0, -0.5)}
                    onSelect={onSelectProduct}
                  />
                </WallShelf>
                <WallShelf>
                  <WallProductItem
                    product={getP('chelsea-boots-black')}
                    variant="shelf"
                    size="sm"
                    rotateYDeg={getRotateY(0, -0.5)}
                    onSelect={onSelectProduct}
                  />
                </WallShelf>
              </div>
            </div>

            {/* CENTER: Hero + Winter Edit Clothing Rail */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              {/* Center Hero Wordmark */}
              <div className="text-center mb-3 sm:mb-4">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1A1612]/5 mb-1.5">
                  <HangerIcon className="w-6 h-6 text-[#1A1612]" />
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-[#1A1612]">
                  RACK &amp; SOLE
                </h1>
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.38em] text-[#1A1612]/65 mt-0.5">
                  VIRTUAL STORE
                </p>
              </div>

              {/* WINTER EDIT Tag + Metal Clothing Rail */}
              <div className="relative w-full max-w-[680px]">
                <div className="flex justify-center mb-2">
                  <span className="px-3 py-0.5 rounded-full bg-[#1A1612] text-[#F6F1E7] text-[10px] font-bold uppercase tracking-[0.26em] shadow-sm">
                    WINTER EDIT
                  </span>
                </div>

                {/* Metal Rail Bar */}
                <div className="relative h-2.5 w-full rounded-full bg-gradient-to-b from-[#D5CEC2] via-[#9C9284] to-[#6E6559] shadow-md border border-[#1A1612]/15">
                  {/* Rail end caps */}
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#6E6559] border border-white/40" />
                  <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#6E6559] border border-white/40" />
                </div>

                {/* Hanging Garments */}
                <div className="flex items-start justify-around gap-1 sm:gap-2 -mt-1.5 px-2 overflow-x-auto no-scrollbar">
                  {winterEditProducts.map((p, idx) => (
                    <WallProductItem
                      key={p.id}
                      product={p}
                      variant="hanger"
                      size="sm"
                      rotateYDeg={getRotateY(0, (idx - 2.5) * 0.2)}
                      onSelect={onSelectProduct}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: Wall Pegs (Green Cap + Tan Leather Tote) */}
            <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-center gap-6">
              <WallProductItem
                product={getP('cap-green')}
                variant="peg"
                size="sm"
                rotateYDeg={getRotateY(0, 0.8)}
                onSelect={onSelectProduct}
              />
              <WallProductItem
                product={getP('tote-tan')}
                variant="peg"
                size="md"
                rotateYDeg={getRotateY(0, 0.9)}
                onSelect={onSelectProduct}
              />
            </div>
          </div>
        </section>

        {/* ================= SECTION 1: NEW IN ================= */}
        <section className="w-screen h-full shrink-0 px-6 sm:px-14 pt-4 pb-24 flex flex-col items-center justify-center gap-6">
          <SectionHeading
            title="New In"
            subtitle="Fresh studio arrivals & small-batch drops"
            active={activeScene === 'new-in'}
          />
          <div className="w-full max-w-[1100px] flex flex-col gap-6 items-center">
            <div className="relative w-full max-w-[820px]">
              <div className="h-2.5 w-full rounded-full bg-gradient-to-b from-[#D5CEC2] via-[#9C9284] to-[#6E6559] shadow-md" />
              <div className="flex items-start justify-around gap-2 -mt-1.5 overflow-x-auto no-scrollbar">
                {newInProducts.slice(0, 4).map((p, i) => (
                  <WallProductItem
                    key={p.id}
                    product={p}
                    variant="hanger"
                    rotateYDeg={getRotateY(1, (i - 1.5) * 0.3)}
                    onSelect={onSelectProduct}
                  />
                ))}
              </div>
            </div>
            <WallShelf className="w-full max-w-[780px]">
              {newInProducts.slice(4, 8).map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="shelf"
                  size="sm"
                  rotateYDeg={getRotateY(1, (i - 1.5) * 0.3)}
                  onSelect={onSelectProduct}
                />
              ))}
            </WallShelf>
          </div>
        </section>

        {/* ================= SECTION 2: SALE ================= */}
        <section className="w-screen h-full shrink-0 px-6 sm:px-14 pt-4 pb-24 flex flex-col items-center justify-center gap-6">
          <SectionHeading
            eyebrow="RACK & SOLE · LIMITED OFFER"
            title="Winter Sale"
            subtitle="Up to 22% off — extra 10% with RACK10"
            active={activeScene === 'sale'}
          />
          <div className="w-full max-w-[1100px] flex flex-col gap-6 items-center">
            <div className="relative w-full max-w-[820px]">
              <div className="h-2.5 w-full rounded-full bg-gradient-to-b from-[#D5CEC2] via-[#9C9284] to-[#6E6559] shadow-md" />
              <div className="flex items-start justify-around gap-2 -mt-1.5 overflow-x-auto no-scrollbar">
                {saleProducts.slice(0, 4).map((p, i) => (
                  <WallProductItem
                    key={p.id}
                    product={p}
                    variant="hanger"
                    rotateYDeg={getRotateY(2, (i - 1.5) * 0.3)}
                    onSelect={onSelectProduct}
                  />
                ))}
              </div>
            </div>
            <WallShelf className="w-full max-w-[780px]">
              {saleProducts.slice(4, 8).map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="shelf"
                  size="sm"
                  rotateYDeg={getRotateY(2, (i - 1.5) * 0.3)}
                  onSelect={onSelectProduct}
                />
              ))}
            </WallShelf>
          </div>
        </section>

        {/* ================= SECTION 3: CLOTHING ================= */}
        <section className="w-screen h-full shrink-0 px-6 sm:px-14 pt-4 pb-24 flex flex-col items-center justify-center gap-6">
          <SectionHeading
            title="Clothing"
            subtitle="Heavyweight jersey, tailoring & winter outerwear"
            active={activeScene === 'clothing'}
          />
          <div className="w-full max-w-[1060px] flex flex-col gap-6 items-center">
            <div className="relative w-full max-w-[860px]">
              <div className="h-2.5 w-full rounded-full bg-gradient-to-b from-[#D5CEC2] via-[#9C9284] to-[#6E6559] shadow-md" />
              <div className="flex items-start justify-around gap-2 -mt-1.5 overflow-x-auto no-scrollbar">
                {clothingProducts.slice(0, 4).map((p, i) => (
                  <WallProductItem
                    key={p.id}
                    product={p}
                    variant="hanger"
                    rotateYDeg={getRotateY(3, (i - 1.5) * 0.3)}
                    onSelect={onSelectProduct}
                  />
                ))}
              </div>
            </div>
            <WallShelf className="w-full max-w-[820px]">
              {clothingProducts.slice(4, 8).map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="shelf"
                  size="sm"
                  rotateYDeg={getRotateY(3, (i - 1.5) * 0.3)}
                  onSelect={onSelectProduct}
                />
              ))}
            </WallShelf>
          </div>
        </section>

        {/* ================= SECTION 4: SHOES ================= */}
        <section className="w-screen h-full shrink-0 px-6 sm:px-14 pt-4 pb-24 flex flex-col items-center justify-center gap-6">
          <SectionHeading
            title="Shoes"
            subtitle="Italian calfskin sneakers, Goodyear boots & suede loafers"
            active={activeScene === 'shoes'}
          />
          <div className="w-full max-w-[920px] flex flex-col gap-6 items-center">
            <WallShelf className="w-full">
              {shoeProducts.slice(0, 4).map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="shelf"
                  rotateYDeg={getRotateY(4, (i - 1.5) * 0.3)}
                  onSelect={onSelectProduct}
                />
              ))}
            </WallShelf>
            <WallShelf className="w-full">
              {shoeProducts.slice(4, 8).map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="shelf"
                  rotateYDeg={getRotateY(4, (i - 1.5) * 0.3)}
                  onSelect={onSelectProduct}
                />
              ))}
            </WallShelf>
          </div>
        </section>

        {/* ================= SECTION 5: CAPS (6 items on wall pegs) ================= */}
        <section className="w-screen h-full shrink-0 px-6 sm:px-14 pt-4 pb-24 flex flex-col items-center justify-center gap-8">
          <SectionHeading
            title="Caps"
            subtitle="6 signature silhouettes mounted on brass wall pegs"
            active={activeScene === 'caps'}
          />
          <div className="w-full max-w-[920px] grid grid-cols-3 sm:grid-cols-6 gap-4 sm:gap-6 items-start justify-items-center">
            {capProducts.map((p, i) => (
              <WallProductItem
                key={p.id}
                product={p}
                variant="peg"
                rotateYDeg={getRotateY(5, (i - 2.5) * 0.22)}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </section>

        {/* ================= SECTION 6: BAGS (Pegged left + 2 shelves right) ================= */}
        <section className="w-screen h-full shrink-0 px-6 sm:px-14 pt-4 pb-24 flex flex-col items-center justify-center gap-6">
          <SectionHeading
            title="Bags"
            subtitle="Vegetable-tanned leather & waxed canvas carry"
            active={activeScene === 'bags'}
          />
          <div className="w-full max-w-[1120px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Pegged Tote, Hobo, Backpack, Duffel */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 items-start justify-items-center">
              {bagPegProducts.map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="peg"
                  rotateYDeg={getRotateY(6, (i - 2) * 0.25)}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>
            {/* Right: Two shelves */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <WallShelf>
                {bagShelfTop.map((p, i) => (
                  <WallProductItem
                    key={p.id}
                    product={p}
                    variant="shelf"
                    size="sm"
                    rotateYDeg={getRotateY(6, 0.4 + i * 0.2)}
                    onSelect={onSelectProduct}
                  />
                ))}
              </WallShelf>
              <WallShelf>
                {bagShelfBottom.map((p, i) => (
                  <WallProductItem
                    key={p.id}
                    product={p}
                    variant="shelf"
                    size="sm"
                    rotateYDeg={getRotateY(6, 0.4 + i * 0.2)}
                    onSelect={onSelectProduct}
                  />
                ))}
              </WallShelf>
            </div>
          </div>
        </section>

        {/* ================= SECTION 7: ACCESSORIES (2 shelves) ================= */}
        <section className="w-screen h-full shrink-0 px-6 sm:px-14 pt-4 pb-24 flex flex-col items-center justify-center gap-6">
          <SectionHeading
            title="Accessories"
            subtitle="Bridle leather belts, field watches, eyewear & cashmere"
            active={activeScene === 'accessories'}
          />
          <div className="w-full max-w-[780px] flex flex-col gap-6 items-center">
            <WallShelf className="w-full">
              {accShelfTop.map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="shelf"
                  rotateYDeg={getRotateY(7, (i - 1) * 0.35)}
                  onSelect={onSelectProduct}
                />
              ))}
            </WallShelf>
            <WallShelf className="w-full max-w-[540px]">
              {accShelfBottom.map((p, i) => (
                <WallProductItem
                  key={p.id}
                  product={p}
                  variant="shelf"
                  rotateYDeg={getRotateY(7, (i - 0.5) * 0.35)}
                  onSelect={onSelectProduct}
                />
              ))}
            </WallShelf>
          </div>
        </section>
      </div>
    </div>
  );
}
