'use client';
import { useRef, useState } from 'react';

interface CarouselItem {
  title: string;
  icon: string;
  iconBg: string;
}

const ITEMS_PER_PAGE = 3;

export function TileCarousel({ items }: { items: CarouselItem[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));

  const goToPage = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), pages - 1);
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    }
    setIndex(clamped);
  };

  return (
    <div className="relative rounded-3xl bg-white p-4 shadow-md">
      <button
        type="button"
        onClick={() => goToPage(index - 1)}
        aria-label="Sebelumnya"
        className="absolute left-1 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#9AAEBB] shadow"
      >
        ‹
      </button>
      <div
        ref={scrollRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-7"
      >
        {items.map(item => (
          <div
            key={item.title}
            className="flex w-1/3 flex-none snap-start flex-col items-center gap-2"
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full text-xl"
              style={{ backgroundColor: item.iconBg }}
            >
              {item.icon}
            </div>
            <span className="text-center text-xs font-medium text-[#4C4C4C]">
              {item.title}
            </span>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => goToPage(index + 1)}
        aria-label="Selanjutnya"
        className="absolute right-1 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#9AAEBB] shadow"
      >
        ›
      </button>
      {pages > 1 && (
        <div className="mt-3 flex justify-center gap-1">
          {Array.from({ length: pages }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-4 bg-[#3EB9EF]' : 'w-1.5 bg-[#E0E6EE]'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
