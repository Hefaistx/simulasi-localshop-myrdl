'use client';
import { usePathname } from 'next/navigation';
import { BottomNav } from './BottomNav';

const HIDDEN_NAV_PREFIXES = ['/jastip', '/etalase', '/riwayat'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideNav = HIDDEN_NAV_PREFIXES.some(prefix => pathname.startsWith(prefix));

  return (
    <>
      <div
        className={`relative mx-auto min-h-screen w-full max-w-[430px] bg-[#F6F6F6] shadow-xl ${
          hideNav ? '' : 'pb-24'
        }`}
      >
        {children}
      </div>
      {!hideNav && <BottomNav />}
    </>
  );
}
