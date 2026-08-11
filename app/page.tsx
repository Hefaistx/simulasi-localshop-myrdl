'use client';
import { useState } from 'react';
import Link from 'next/link';
import { RoleSwitcher } from '../components/RoleSwitcher';
import { DashboardTile } from '../components/DashboardTile';
import { BottomSheet } from '../components/BottomSheet';
import { useTasks } from '../store/TaskProvider';

const DUMMY_TILES = [
  { title: 'Checklist', icon: '📋' },
  { title: 'Linen', icon: '🧺' },
  { title: 'Reservasi', icon: '🏢' },
];

export default function UtilitasPage() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { previewRole } = useTasks();

  return (
    <div className="p-4">
      <h1 className="mb-1 text-lg font-semibold text-[#333333]">Utilitas</h1>
      <p className="mb-4 text-xs text-[#6E6E6E]">
        Jelajahi berbagai fitur yang membantu pekerjaanmu
      </p>
      <RoleSwitcher />
      <div className="flex flex-wrap gap-[3%]">
        {DUMMY_TILES.map(tile => (
          <DashboardTile key={tile.title} title={tile.title} icon={tile.icon} onClick={() => {}} />
        ))}
        <DashboardTile title="Local Shop" icon="🛵" onClick={() => setSheetOpen(true)} />
      </div>
      <BottomSheet title="Menu Local Shop" open={sheetOpen} onClose={() => setSheetOpen(false)}>
        {previewRole === 'runner' && (
          <Link
            href="/jastip"
            className="rounded-xl bg-[#F6F6F6] px-4 py-3 text-sm font-medium text-[#333333]"
            onClick={() => setSheetOpen(false)}
          >
            Tugas Jastip
          </Link>
        )}
        {previewRole === 'hk' && (
          <Link
            href="/etalase"
            className="rounded-xl bg-[#F6F6F6] px-4 py-3 text-sm font-medium text-[#333333]"
            onClick={() => setSheetOpen(false)}
          >
            Tugas Etalase
          </Link>
        )}
      </BottomSheet>
    </div>
  );
}
