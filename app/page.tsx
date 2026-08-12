'use client';
import { useRouter } from 'next/navigation';
import { RoleSwitcher } from '../components/RoleSwitcher';
import { DashboardTile } from '../components/DashboardTile';
import { AppHeader } from '../components/AppHeader';
import { TileCarousel } from '../components/TileCarousel';
import { AccessWarningBanner } from '../components/AccessWarningBanner';
import { useTasks } from '../store/TaskProvider';

const CAROUSEL_ITEMS = [
  { title: 'Daily Report', icon: '📝', iconBg: '#D7F0FA' },
  { title: 'Pengajuan', icon: '📄', iconBg: '#E6F6F1' },
  { title: 'Rekap', icon: '🗂️', iconBg: '#EFEFEF' },
  { title: 'Slip Gaji', icon: '💳', iconBg: '#FFF4E0' },
];

const GRID_TILES = [
  { title: 'Kartu Stok', icon: '🏬', iconBg: '#D7F0FA' },
  { title: 'Pelaporan CMP & JD', icon: '🔧', iconBg: '#D7F0FA' },
  { title: 'Survey Kamar', icon: '🚪', iconBg: '#D7F0FA' },
  { title: 'Linen', icon: '🧺', iconBg: '#D7F0FA' },
  { title: 'Pengaduan', icon: '💼', iconBg: '#D7F0FA' },
];

const ROLE_LABELS = {
  runner: 'RUNNER - JASTIP',
  hk: 'HOUSEKEEPER - ETALASE',
} as const;

const ROLE_ROUTES = {
  runner: '/jastip',
  hk: '/etalase',
} as const;

export default function UtilitasPage() {
  const router = useRouter();
  const { previewRole } = useTasks();

  const goToLocalShop = () => {
    router.push(ROLE_ROUTES[previewRole]);
  };

  return (
    <div className="pb-6">
      <AppHeader
        name="Nabil Ilyasa"
        role={ROLE_LABELS[previewRole]}
        title="Utilitas"
        subtitle="Jelajahi berbagai fitur yang membantu pekerjaanmu"
      />
      <div className="-mt-10 px-4">
        <TileCarousel items={CAROUSEL_ITEMS} />
      </div>
      <div className="px-4 pt-4">
        <RoleSwitcher />
        <AccessWarningBanner />
        <div className="mt-4 grid grid-cols-3 gap-y-6">
          {GRID_TILES.map(tile => (
            <DashboardTile
              key={tile.title}
              title={tile.title}
              icon={tile.icon}
              iconBg={tile.iconBg}
              onClick={() => {}}
            />
          ))}
          <DashboardTile
            title="Local Shop"
            icon="🛵"
            iconBg="#D7F0FA"
            onClick={goToLocalShop}
          />
        </div>
      </div>
    </div>
  );
}
