import { useEffect, useRef } from 'react';
import type { SceneKey } from '../types/product';

export interface NavItem {
  key: SceneKey | 'shop';
  label: string;
  isSale?: boolean;
}

const PRIMARY_ITEMS: NavItem[] = [
  { key: 'store', label: 'Store' },
  { key: 'new-in', label: 'New In' },
  { key: 'sale', label: 'Sale', isSale: true },
  { key: 'clothing', label: 'Clothing' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'caps', label: 'Caps' },
  { key: 'bags', label: 'Bags' },
  { key: 'accessories', label: 'Accessories' },
];

const SECONDARY_ITEMS: NavItem[] = [
  { key: 'shop', label: 'Shop all' },
  { key: '3d', label: '3D store' },
];

interface BottomNavPillProps {
  activeKey: SceneKey | 'shop';
  onSelect: (key: SceneKey | 'shop') => void;
}

export function BottomNavPill({ activeKey, onSelect }: BottomNavPillProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const container = scrollRef.current;
    const activeBtn = itemRefs.current[activeKey];
    if (!container || !activeBtn) return;

    const containerRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const offset =
      btnRect.left - containerRect.left - containerRect.width / 2 + btnRect.width / 2;

    container.scrollBy({
      left: offset,
      behavior: 'smooth',
    });
  }, [activeKey]);

  const renderBtn = (item: NavItem) => {
    const isActive = activeKey === item.key;
    return (
      <button
        key={item.key}
        ref={(el) => {
          itemRefs.current[item.key] = el;
        }}
        type="button"
        onClick={() => onSelect(item.key)}
        className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all duration-200 whitespace-nowrap ${
          isActive
            ? 'bg-[#1A1612] text-[#F6F1E7] shadow-sm'
            : item.isSale
            ? 'text-[#B3261E] font-semibold hover:bg-[#B3261E]/10'
            : 'text-[#1A1612]/80 hover:text-[#1A1612] hover:bg-[#1A1612]/5'
        }`}
        aria-current={isActive ? 'page' : undefined}
      >
        {item.label}
      </button>
    );
  };

  return (
    <nav
      className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 max-w-[92vw] sm:max-w-[82vw]"
      aria-label="Store sections"
    >
      <div
        ref={scrollRef}
        className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#F6F1E7]/85 backdrop-blur-xl border border-[#1A1612]/12 shadow-pill overflow-x-auto no-scrollbar"
      >
        {PRIMARY_ITEMS.map(renderBtn)}
        <div
          className="shrink-0 w-px h-5 bg-[#1A1612]/15 mx-1"
          aria-hidden="true"
        />
        {SECONDARY_ITEMS.map(renderBtn)}
      </div>
    </nav>
  );
}
