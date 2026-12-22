import { useCallback, useEffect, useState } from 'react';
import seedProducts from './data/products.json';
import type { Product, SceneKey } from './types/product';
import { useStore } from './store/useStore';
import { AnnouncementTicker } from './components/AnnouncementTicker';
import { Header } from './components/Header';
import { BottomNavPill } from './components/BottomNavPill';
import { FloatingExtras } from './components/FloatingExtras';
import {
  HorizontalWallScene,
  SCENE_ORDER,
} from './components/HorizontalWallScene';
import { ShopAllOverlay } from './components/ShopAllOverlay';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CompareModal } from './components/CompareModal';
import { CheckoutModal } from './components/CheckoutModal';
import { ThreeStoreView } from './components/ThreeStoreView';

export function App() {
  const [products, setProducts] = useState<Product[]>(seedProducts as Product[]);
  const [focusSearch, setFocusSearch] = useState(false);

  const {
    activeScene,
    setActiveScene,
    isShopOpen,
    setShopOpen,
    activeProductSlug,
    setActiveProductSlug,
  } = useStore();

  // Fetch live products from SQLite-backed API if available
  useEffect(() => {
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      })
      .catch(() => {
        // Fallback to bundled 49-product JSON
      });
  }, []);

  // Parse URL hash on load and hashchange
  const syncFromHash = useCallback(() => {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw || raw === 'store') {
      setActiveScene('store');
      setShopOpen(false);
      setActiveProductSlug(null);
      return;
    }

    if (raw.startsWith('p/')) {
      const slug = raw.slice(2);
      setActiveProductSlug(slug);
      return;
    }

    if (raw === 'shop') {
      setShopOpen(true);
      setActiveProductSlug(null);
      return;
    }

    if (raw === '3d') {
      setActiveScene('3d');
      setShopOpen(false);
      setActiveProductSlug(null);
      return;
    }

    if ((SCENE_ORDER as string[]).includes(raw)) {
      setActiveScene(raw as Exclude<SceneKey, '3d'>);
      setShopOpen(false);
      setActiveProductSlug(null);
    }
  }, [setActiveProductSlug, setActiveScene, setShopOpen]);

  useEffect(() => {
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [syncFromHash]);

  const navigateScene = (key: SceneKey | 'shop') => {
    if (key === 'shop') {
      setFocusSearch(false);
      setShopOpen(true);
      window.location.hash = '#shop';
      return;
    }
    setShopOpen(false);
    setActiveProductSlug(null);
    setActiveScene(key);
    window.location.hash = `#${key}`;
  };

  const openProduct = (slug: string) => {
    setActiveProductSlug(slug);
    window.location.hash = `#p/${slug}`;
  };

  const closeProduct = () => {
    setActiveProductSlug(null);
    window.location.hash = isShopOpen ? '#shop' : `#${activeScene}`;
  };

  const closeShop = () => {
    setShopOpen(false);
    setFocusSearch(false);
    window.location.hash = `#${activeScene === '3d' ? '3d' : activeScene}`;
  };

  const openSearchFromHeader = () => {
    setFocusSearch(true);
    setShopOpen(true);
    window.location.hash = '#shop';
  };

  const activeProduct = products.find((p) => p.slug === activeProductSlug) || null;
  const activeNavKey: SceneKey | 'shop' = isShopOpen ? 'shop' : activeScene;

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col boutique-wall-bg relative select-none">
      {/* Top 48px Infinite Marquee */}
      <AnnouncementTicker />

      {/* Header */}
      <Header
        onNavigateScene={() => navigateScene('store')}
        onOpenSearch={openSearchFromHeader}
      />

      {/* Main Viewport: either 3D Store Room or Horizontal Wall */}
      {activeScene === '3d' ? (
        <ThreeStoreView
          products={products}
          onBack={() => navigateScene('store')}
          onSelectProduct={openProduct}
        />
      ) : (
        <HorizontalWallScene
          products={products}
          activeScene={activeScene}
          onChangeScene={(s) => navigateScene(s)}
          onSelectProduct={openProduct}
        />
      )}

      {/* Bottom Floating Glass Nav Pill */}
      {!isShopOpen && !activeProduct && (
        <BottomNavPill activeKey={activeNavKey} onSelect={navigateScene} />
      )}

      {/* Full-screen Shop All Overlay (#shop) */}
      {isShopOpen && (
        <ShopAllOverlay
          products={products}
          focusSearch={focusSearch}
          onClose={closeShop}
          onSelectProduct={openProduct}
        />
      )}

      {/* Product Detail Modal (#p/<slug>) */}
      {activeProduct && (
        <ProductModal product={activeProduct} onClose={closeProduct} />
      )}

      {/* Drawers & Checkout */}
      <CartDrawer />
      <WishlistDrawer products={products} onSelectProduct={openProduct} />
      <CompareModal products={products} onSelectProduct={openProduct} />
      <CheckoutModal />

      {/* Floating WhatsApp + Attribution + Toast */}
      <FloatingExtras products={products} />
    </div>
  );
}

export default App;
