'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/', label: 'Utilitas' },
  { href: '/riwayat', label: 'Riwayat' },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="absolute bottom-0 left-0 right-0 flex border-t border-[#EEF1F5] bg-white">
      {TABS.map(tab => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex-1 py-3 text-center text-xs font-semibold ${
              active ? 'text-[#3EB9EF]' : 'text-[#9AAEBB]'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
