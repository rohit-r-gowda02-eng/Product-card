import { useEffect, useState } from 'react';

function getRemainingSeconds(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

export function formatCountdown(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function AnnouncementTicker() {
  const [seconds, setSeconds] = useState<number>(getRemainingSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds(getRemainingSeconds());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const timerStr = formatCountdown(seconds);

  const items = (
    <div className="flex items-center gap-10 px-5 text-xs sm:text-[13px] tracking-wide whitespace-nowrap">
      <span className="font-bold text-[#D4A24C]">Winter Sale up to 30% off</span>
      <span className="text-[#E3DACB]/40">•</span>
      <span className="text-[#F6F1E7]/90">Free delivery over Rs 10,000</span>
      <span className="text-[#E3DACB]/40">•</span>
      <span className="text-[#F6F1E7]/90">
        Use code <strong className="text-[#F6F1E7] font-semibold">RACK10</strong> for 10% extra
      </span>
      <span className="text-[#E3DACB]/40">•</span>
      <span className="text-[#D4A24C] font-semibold tabular-nums">
        Sale ends in {timerStr}
      </span>
      <span className="text-[#E3DACB]/40">•</span>
    </div>
  );

  return (
    <div
      className="marquee-container relative z-40 h-12 w-full bg-[#1A1612] text-[#F6F1E7] overflow-hidden flex items-center border-b border-white/10 select-none"
      aria-label="Store announcements"
    >
      <div className="marquee-track">
        {items}
        {items}
        {items}
        {items}
      </div>
    </div>
  );
}
