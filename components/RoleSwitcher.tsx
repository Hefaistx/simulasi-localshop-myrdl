'use client';
import { useTasks } from '../store/TaskProvider';
import { Role } from '../lib/types';

const ROLE_LABELS: Record<Role, string> = {
  runner: 'Runner (Jastip)',
  hk: 'HK (Etalase)',
};

export function RoleSwitcher() {
  const { previewRole, setPreviewRole } = useTasks();

  return (
    <div className="mb-4 flex gap-2">
      {(Object.keys(ROLE_LABELS) as Role[]).map(role => (
        <button
          key={role}
          type="button"
          onClick={() => setPreviewRole(role)}
          className={`flex-1 rounded-full py-2 text-xs font-semibold ${
            previewRole === role ? 'bg-[#3EB9EF] text-white' : 'bg-white text-[#4C4C4C]'
          }`}
        >
          {ROLE_LABELS[role]}
        </button>
      ))}
    </div>
  );
}
