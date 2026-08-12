'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface Tab {
  href: string;
  label: string;
  icon: string;
  disabled?: boolean;
}

const LEFT_TABS: Tab[] = [
  { href: '#', label: 'Dashboard', icon: '🏠', disabled: true },
  { href: '/', label: 'Utilitas', icon: '▦' },
];

const RIGHT_TABS: Tab[] = [{ href: '#', label: 'Profil', icon: '👤', disabled: true }];

function NavItem({ tab, active }: { tab: Tab; active: boolean }) {
  const className = `flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-semibold ${
    active ? 'text-[#3EB9EF]' : 'text-[#9AAEBB]'
  }`;

  if (tab.disabled) {
    return (
      <span className={className}>
        <span className="text-base">{tab.icon}</span>
        {tab.label}
      </span>
    );
  }

  return (
    <Link href={tab.href} className={className}>
      <span className="text-base">{tab.icon}</span>
      {tab.label}
    </Link>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-[#EEF1F5] bg-white">
      <div className="flex items-center">
        {LEFT_TABS.map(tab => (
          <NavItem key={tab.label} tab={tab} active={pathname === tab.href} />
        ))}
        <div className="flex flex-1 justify-center">
          <button
            type="button"
            aria-label="Absen"
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#3EB9EF] text-xl text-white shadow-lg ring-4 ring-white"
          >
            🔒
          </button>
        </div>
        {RIGHT_TABS.map(tab => (
          <NavItem key={tab.label} tab={tab} active={pathname === tab.href} />
        ))}
      </div>
    </div>
  );
}
