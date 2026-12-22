import { MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Product } from '../types/product';

interface FloatingExtrasProps {
  products: Product[];
}

export function FloatingExtras({ products }: FloatingExtrasProps) {
  const { activeProductSlug, toastMessage } = useStore();
  const activeProduct = products.find((p) => p.slug === activeProductSlug);

  const prefilled = activeProduct
    ? `Hi RACK & SOLE! I have a question about ${activeProduct.name} (${activeProduct.slug}).`
    : 'Hi RACK & SOLE! I would like to know more about your collection.';

  const waUrl = `https://wa.me/923001234567?text=${encodeURIComponent(prefilled)}`;

  return (
    <>
      {/* Bottom-left WhatsApp button */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 sm:bottom-5 left-4 sm:left-6 z-40 w-11 h-11 rounded-full bg-[#25D366] text-white shadow-boutique hover:scale-105 active:scale-95 transition-transform flex items-center justify-center"
        aria-label="Chat on WhatsApp"
        title="Ask on WhatsApp"
      >
        <MessageCircle className="w-5 h-5 fill-current" />
      </a>

      {/* Bottom-right attribution */}
      <div className="fixed bottom-5 right-5 z-20 hidden md:block text-[11px] font-medium tracking-wide text-[#F6F1E7]/80 pointer-events-none select-none drop-shadow-sm">
        Demo by Codify Beta
      </div>

      {/* Global Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-[#1A1612] text-[#F6F1E7] text-xs font-medium shadow-boutique"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
}
