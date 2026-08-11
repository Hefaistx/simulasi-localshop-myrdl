# Simulasi Tugas Local Shop (Runner & HK) di MyRDL — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone Next.js simulation (mobile-viewport) of a new "Local Shop" feature inside MyRDL's Utilitas tab, showing the full Jastip (Runner) and Etalase (HK) task lifecycle end-to-end, for handoff to the dev team — no real auth/API.

**Architecture:** Next.js 14 App Router + TypeScript + Tailwind. Pure domain logic (status flow, task transitions) lives in framework-free `lib/` modules with Vitest unit tests. A single client-side `TaskProvider` (React Context + localStorage) wraps that logic for the UI. Screens are real Next.js routes wrapped in a phone-shell layout so the whole thing can be viewed in a browser like the `fitur-pemesanan` sim.

**Tech Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Vitest + Testing Library (jsdom).

## Global Constraints

- Project root: `simulation/localshop-tasks/` inside the `Absensi` repo (`D:\IT SA Ilyasa\Absensi`).
- All user-facing text in Bahasa Indonesia.
- No real network calls — task data is mocked in `lib/mockData.ts`, persisted only to `localStorage`.
- Color palette must match MyRDL's real palette from `src/constants/Colors.js`: Primary `#3EB9EF`, background `#F6F6F6`, GreenSoft `#12A774` / GreenOpacity01 `#E6F6F1`, RedSoft `#E66E71` / RedOpacity01 `#FBECEC`, YellowSoft `#FFC34A` / YellowOpacity01 `#FFF4E0`, GreySoft `#9AAEBB`, GreyFont `#4C4C4C`, Grey `#6E6E6E`, Black `#333333`.
- Status lifecycle is fixed by `app/Models/LocalShopOrder.php` in `dparagon-new`:
  - Jastip (role `runner`): `menunggu_konfirmasi` → `sedang_disiapkan` → `proses_pengiriman` → `terkirim`
  - Etalase (role `hk`): `confirmed` → `delivered`
- Every non-terminal task has exactly one primary action button that advances it to the next status.
- Feature entry point is a new "Local Shop" tile inside the existing Utilitas-tab tile grid (not a new home-screen item), opening a bottom sheet with "Tugas Jastip" / "Tugas Etalase" links — mirrors the Linen/Reservasi/Breakfast pattern in `src/screen/dashboard/Aktivitas.js`.

---

### Task 1: Project scaffold (Next.js + TypeScript + Tailwind + Vitest)

**Files:**
- Create: `simulation/localshop-tasks/package.json`
- Create: `simulation/localshop-tasks/tsconfig.json`
- Create: `simulation/localshop-tasks/next.config.mjs`
- Create: `simulation/localshop-tasks/next-env.d.ts`
- Create: `simulation/localshop-tasks/tailwind.config.ts`
- Create: `simulation/localshop-tasks/postcss.config.mjs`
- Create: `simulation/localshop-tasks/vitest.config.ts`
- Create: `simulation/localshop-tasks/vitest.setup.ts`
- Create: `simulation/localshop-tasks/.gitignore`
- Create: `simulation/localshop-tasks/app/globals.css`
- Create: `simulation/localshop-tasks/app/layout.tsx`
- Create: `simulation/localshop-tasks/app/page.tsx` (placeholder, replaced in Task 6)
- Create: `simulation/localshop-tasks/components/PhoneShell.tsx`
- Create: `simulation/localshop-tasks/components/BottomNav.tsx`

**Interfaces:**
- Produces: `PhoneShell` (component, wraps `children: React.ReactNode`), `BottomNav` (component, no props) — consumed by `app/layout.tsx` and reused as-is by later tasks.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "localshop-tasks-sim",
  "private": true,
  "version": "0.1.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run"
  },
  "dependencies": {
    "next": "^14.2.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.8",
    "@testing-library/react": "^16.0.0",
    "@types/node": "^20.14.10",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "jsdom": "^24.1.1",
    "postcss": "^8.4.39",
    "tailwindcss": "^3.4.6",
    "typescript": "^5.5.3",
    "vitest": "^2.0.3"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `next.config.mjs`, `next-env.d.ts`, `postcss.config.mjs`, `tailwind.config.ts`**

`next.config.mjs`:
```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

`next-env.d.ts`:
```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />
```

`postcss.config.mjs`:
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

`tailwind.config.ts`:
```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './store/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 4: Create `vitest.config.ts` and `vitest.setup.ts`**

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
  },
});
```

`vitest.setup.ts`:
```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 5: Create `.gitignore` and `app/globals.css`**

`.gitignore`:
```
node_modules
.next
```

`app/globals.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html,
body {
  height: 100%;
}
```

- [ ] **Step 6: Create `components/PhoneShell.tsx`**

```tsx
export function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-[760px] w-full max-w-[390px] flex-col overflow-hidden rounded-[40px] bg-[#F6F6F6] shadow-2xl ring-8 ring-[#1B2A47]">
      <div className="flex items-center justify-between bg-[#1B2A47] px-5 py-2 text-xs font-semibold text-white">
        <span>09:41</span>
        <span>MyRDL</span>
      </div>
      {children}
    </div>
  );
}
```

- [ ] **Step 7: Create `components/BottomNav.tsx`**

```tsx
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
```

- [ ] **Step 8: Create `app/layout.tsx` and placeholder `app/page.tsx`**

`app/layout.tsx`:
```tsx
import type { Metadata } from 'next';
import './globals.css';
import { PhoneShell } from '../components/PhoneShell';
import { BottomNav } from '../components/BottomNav';

export const metadata: Metadata = {
  title: 'Simulasi Tugas Local Shop — MyRDL',
  description:
    'Simulasi UI & logic integrasi tugas Local Shop (Jastip/Etalase) di MyRDL',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-start justify-center bg-[#E8EDF5] py-8">
        <PhoneShell>
          <div className="flex-1 overflow-y-auto pb-16">{children}</div>
          <BottomNav />
        </PhoneShell>
      </body>
    </html>
  );
}
```

`app/page.tsx` (temporary placeholder — replaced in Task 6):
```tsx
export default function UtilitasPage() {
  return <div className="p-4 text-sm text-[#4C4C4C]">Utilitas (placeholder)</div>;
}
```

- [ ] **Step 9: Install dependencies and verify the build**

Run: `cd simulation/localshop-tasks && npm install && npm run build`
Expected: build completes with no errors, printing the standard Next.js route summary.

- [ ] **Step 10: Commit**

```bash
git init
git add simulation/localshop-tasks
git commit -m "chore: scaffold localshop-tasks Next.js simulation"
```

If the `Absensi` folder is still not a git repository, skip `git init`/commit here and note it — this step only applies once the repo exists.

---

### Task 2: Domain types & status-flow logic (with unit tests)

**Files:**
- Create: `simulation/localshop-tasks/lib/types.ts`
- Create: `simulation/localshop-tasks/lib/statusFlow.ts`
- Test: `simulation/localshop-tasks/lib/statusFlow.test.ts`

**Interfaces:**
- Produces: `Role = 'runner' | 'hk'`; `JastipStatus`, `EtalaseStatus`, `TaskStatus`; `LocalShopTask` interface; `JASTIP_FLOW`, `ETALASE_FLOW`, `flowForRole(role)`, `STATUS_LABELS`, `ACTION_LABELS`, `requiresPhoto(status)`, `isTerminal(role, status)`, `getNextStatus(role, status)`. All consumed by Tasks 3–9.

- [ ] **Step 1: Create `lib/types.ts`**

```ts
export type Role = 'runner' | 'hk';

export type JastipStatus =
  | 'menunggu_konfirmasi'
  | 'sedang_disiapkan'
  | 'proses_pengiriman'
  | 'terkirim';

export type EtalaseStatus = 'confirmed' | 'delivered';

export type TaskStatus = JastipStatus | EtalaseStatus;

export interface LocalShopTask {
  id: string;
  role: Role;
  orderCode: string;
  storeName: string;
  propertyName: string;
  roomNumber: string;
  guestName: string;
  itemCount: number;
  totalAmount: number;
  status: TaskStatus;
  proofPhotoUrl: string | null;
  createdAt: string;
}
```

- [ ] **Step 2: Write the failing test for status-flow logic**

```ts
// lib/statusFlow.test.ts
import { describe, expect, it } from 'vitest';
import {
  ETALASE_FLOW,
  JASTIP_FLOW,
  getNextStatus,
  isTerminal,
  requiresPhoto,
} from './statusFlow';

describe('status flow — jastip (runner)', () => {
  it('has the 4-step lifecycle in order', () => {
    expect(JASTIP_FLOW).toEqual([
      'menunggu_konfirmasi',
      'sedang_disiapkan',
      'proses_pengiriman',
      'terkirim',
    ]);
  });

  it('advances step by step to terkirim', () => {
    expect(getNextStatus('runner', 'menunggu_konfirmasi')).toBe('sedang_disiapkan');
    expect(getNextStatus('runner', 'sedang_disiapkan')).toBe('proses_pengiriman');
    expect(getNextStatus('runner', 'proses_pengiriman')).toBe('terkirim');
  });

  it('returns null once terkirim (terminal)', () => {
    expect(getNextStatus('runner', 'terkirim')).toBeNull();
    expect(isTerminal('runner', 'terkirim')).toBe(true);
    expect(isTerminal('runner', 'proses_pengiriman')).toBe(false);
  });

  it('requires a photo before sedang_disiapkan, proses_pengiriman', () => {
    expect(requiresPhoto('sedang_disiapkan')).toBe(true);
    expect(requiresPhoto('proses_pengiriman')).toBe(true);
    expect(requiresPhoto('menunggu_konfirmasi')).toBe(false);
  });
});

describe('status flow — etalase (hk)', () => {
  it('has the 2-step lifecycle in order', () => {
    expect(ETALASE_FLOW).toEqual(['confirmed', 'delivered']);
  });

  it('advances confirmed -> delivered then terminates', () => {
    expect(getNextStatus('hk', 'confirmed')).toBe('delivered');
    expect(getNextStatus('hk', 'delivered')).toBeNull();
    expect(isTerminal('hk', 'delivered')).toBe(true);
  });

  it('requires a photo before delivered', () => {
    expect(requiresPhoto('confirmed')).toBe(true);
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run lib/statusFlow.test.ts`
Expected: FAIL — `./statusFlow` has no exported members (module doesn't exist yet).

- [ ] **Step 4: Implement `lib/statusFlow.ts`**

```ts
import { EtalaseStatus, JastipStatus, Role, TaskStatus } from './types';

export const JASTIP_FLOW: JastipStatus[] = [
  'menunggu_konfirmasi',
  'sedang_disiapkan',
  'proses_pengiriman',
  'terkirim',
];

export const ETALASE_FLOW: EtalaseStatus[] = ['confirmed', 'delivered'];

export function flowForRole(role: Role): TaskStatus[] {
  return role === 'runner' ? JASTIP_FLOW : ETALASE_FLOW;
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  sedang_disiapkan: 'Sedang Disiapkan',
  proses_pengiriman: 'Proses Pengiriman',
  terkirim: 'Terkirim',
  confirmed: 'Dikonfirmasi',
  delivered: 'Terkirim',
};

// Label tombol aksi utama yang memajukan status ke tahap berikutnya.
export const ACTION_LABELS: Record<TaskStatus, string> = {
  menunggu_konfirmasi: 'Konfirmasi Pesanan',
  sedang_disiapkan: 'Upload Foto Belanja',
  proses_pengiriman: 'Upload Bukti Kirim',
  terkirim: '',
  confirmed: 'Upload Bukti Serah Terima',
  delivered: '',
};

// Status yang aksinya butuh mock upload foto sebelum bisa lanjut.
const PHOTO_REQUIRED_STATUSES: TaskStatus[] = [
  'sedang_disiapkan',
  'proses_pengiriman',
  'confirmed',
];

export function requiresPhoto(status: TaskStatus): boolean {
  return PHOTO_REQUIRED_STATUSES.includes(status);
}

export function isTerminal(role: Role, status: TaskStatus): boolean {
  const flow = flowForRole(role);
  return flow[flow.length - 1] === status;
}

export function getNextStatus(role: Role, status: TaskStatus): TaskStatus | null {
  const flow = flowForRole(role);
  const index = flow.indexOf(status);
  if (index === -1 || index === flow.length - 1) {
    return null;
  }
  return flow[index + 1];
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run lib/statusFlow.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 6: Commit**

```bash
git add lib/types.ts lib/statusFlow.ts lib/statusFlow.test.ts
git commit -m "feat: add local shop task types and status-flow logic"
```

---

### Task 3: Mock task data & pure task-list helpers (with unit tests)

**Files:**
- Create: `simulation/localshop-tasks/lib/mockData.ts`
- Create: `simulation/localshop-tasks/lib/taskStore.ts`
- Test: `simulation/localshop-tasks/lib/taskStore.test.ts`

**Interfaces:**
- Consumes: `LocalShopTask`, `Role`, `TaskStatus` from `lib/types.ts`; `getNextStatus`, `requiresPhoto` from `lib/statusFlow.ts`.
- Produces: `INITIAL_TASKS: LocalShopTask[]`; `advanceTaskStatus(tasks, taskId, proofPhotoUrl?): { ok: true; tasks: LocalShopTask[] } | { ok: false; error: string }`; `filterTasksByRole(tasks, role)`; `filterTasksByStatus(tasks, status)`; `terminalTasks(tasks)` — all consumed by `store/TaskProvider.tsx` (Task 4) and screen components (Tasks 6–9).

- [ ] **Step 1: Create `lib/mockData.ts`**

```ts
import { LocalShopTask } from './types';

export const INITIAL_TASKS: LocalShopTask[] = [
  {
    id: 'jastip-1',
    role: 'runner',
    orderCode: '#ORD-0001',
    storeName: 'Warung Bu Tini',
    propertyName: "D'Paragon Seturan 1",
    roomNumber: '204',
    guestName: 'Andi Wijaya',
    itemCount: 3,
    totalAmount: 85000,
    status: 'menunggu_konfirmasi',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:00:00.000Z',
  },
  {
    id: 'jastip-2',
    role: 'runner',
    orderCode: '#ORD-0002',
    storeName: 'Campagna',
    propertyName: "D'Paragon Kemuning",
    roomNumber: '112',
    guestName: 'Sinta Marlina',
    itemCount: 2,
    totalAmount: 63000,
    status: 'sedang_disiapkan',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:15:00.000Z',
  },
  {
    id: 'jastip-3',
    role: 'runner',
    orderCode: '#ORD-0003',
    storeName: 'Sate Klathak Pak Jede',
    propertyName: "D'Paragon Pogung F",
    roomNumber: '305',
    guestName: 'Budi Santoso',
    itemCount: 4,
    totalAmount: 120000,
    status: 'proses_pengiriman',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:30:00.000Z',
  },
  {
    id: 'jastip-4',
    role: 'runner',
    orderCode: '#ORD-0004',
    storeName: 'Warung Bu Tini',
    propertyName: "D'Paragon Malioboro",
    roomNumber: '501',
    guestName: 'Citra Lestari',
    itemCount: 1,
    totalAmount: 25000,
    status: 'terkirim',
    proofPhotoUrl: 'mock://bukti-kirim-4.jpg',
    createdAt: '2026-08-11T07:45:00.000Z',
  },
  {
    id: 'etalase-1',
    role: 'hk',
    orderCode: '#ORD-0005',
    storeName: 'Etalase Minimarket',
    propertyName: "D'Paragon UPN",
    roomNumber: '210',
    guestName: 'Dewi Anggraini',
    itemCount: 2,
    totalAmount: 34000,
    status: 'confirmed',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T09:00:00.000Z',
  },
  {
    id: 'etalase-2',
    role: 'hk',
    orderCode: '#ORD-0006',
    storeName: 'Etalase Minimarket',
    propertyName: "D'Paragon Beo",
    roomNumber: '108',
    guestName: 'Fajar Nugroho',
    itemCount: 5,
    totalAmount: 97000,
    status: 'delivered',
    proofPhotoUrl: 'mock://bukti-serah-terima-2.jpg',
    createdAt: '2026-08-11T07:30:00.000Z',
  },
];
```

- [ ] **Step 2: Write the failing test for task-list helpers**

```ts
// lib/taskStore.test.ts
import { describe, expect, it } from 'vitest';
import { INITIAL_TASKS } from './mockData';
import {
  advanceTaskStatus,
  filterTasksByRole,
  filterTasksByStatus,
  terminalTasks,
} from './taskStore';

describe('advanceTaskStatus', () => {
  it('advances a task that does not require a photo', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-1');
    expect(result.ok).toBe(true);
    if (result.ok) {
      const task = result.tasks.find(t => t.id === 'jastip-1');
      expect(task?.status).toBe('sedang_disiapkan');
    }
  });

  it('blocks advancing a photo-required step without a proof url', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-2');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/foto/i);
    }
  });

  it('advances a photo-required step once a proof url is supplied', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-2', 'mock://foto.jpg');
    expect(result.ok).toBe(true);
    if (result.ok) {
      const task = result.tasks.find(t => t.id === 'jastip-2');
      expect(task?.status).toBe('proses_pengiriman');
      expect(task?.proofPhotoUrl).toBe('mock://foto.jpg');
    }
  });

  it('refuses to advance a task that is already terminal', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'jastip-4');
    expect(result.ok).toBe(false);
  });

  it('refuses an unknown task id', () => {
    const result = advanceTaskStatus(INITIAL_TASKS, 'does-not-exist');
    expect(result.ok).toBe(false);
  });
});

describe('filters', () => {
  it('filters by role', () => {
    expect(filterTasksByRole(INITIAL_TASKS, 'hk')).toHaveLength(2);
  });

  it('filters by status', () => {
    expect(filterTasksByStatus(INITIAL_TASKS, 'terkirim')).toHaveLength(1);
  });

  it('returns only terminal tasks across both roles', () => {
    const result = terminalTasks(INITIAL_TASKS);
    expect(result.map(t => t.id).sort()).toEqual(['etalase-2', 'jastip-4']);
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run lib/taskStore.test.ts`
Expected: FAIL — `./taskStore` module doesn't exist yet.

- [ ] **Step 4: Implement `lib/taskStore.ts`**

```ts
import { getNextStatus, requiresPhoto } from './statusFlow';
import { LocalShopTask, Role, TaskStatus } from './types';

export type AdvanceResult =
  | { ok: true; tasks: LocalShopTask[] }
  | { ok: false; error: string };

export function advanceTaskStatus(
  tasks: LocalShopTask[],
  taskId: string,
  proofPhotoUrl?: string,
): AdvanceResult {
  const task = tasks.find(t => t.id === taskId);
  if (!task) {
    return { ok: false, error: 'Task tidak ditemukan' };
  }

  const next = getNextStatus(task.role, task.status);
  if (!next) {
    return { ok: false, error: 'Task sudah selesai' };
  }

  if (requiresPhoto(task.status) && !proofPhotoUrl) {
    return {
      ok: false,
      error: 'Butuh foto bukti sebelum lanjut ke status berikutnya',
    };
  }

  return {
    ok: true,
    tasks: tasks.map(t =>
      t.id === taskId
        ? { ...t, status: next, proofPhotoUrl: proofPhotoUrl ?? t.proofPhotoUrl }
        : t,
    ),
  };
}

export function filterTasksByRole(tasks: LocalShopTask[], role: Role): LocalShopTask[] {
  return tasks.filter(task => task.role === role);
}

export function filterTasksByStatus(
  tasks: LocalShopTask[],
  status: TaskStatus,
): LocalShopTask[] {
  return tasks.filter(task => task.status === status);
}

export function terminalTasks(tasks: LocalShopTask[]): LocalShopTask[] {
  return tasks.filter(task => task.status === 'terkirim' || task.status === 'delivered');
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run lib/taskStore.test.ts`
Expected: PASS, 8 tests.

- [ ] **Step 6: Commit**

```bash
git add lib/mockData.ts lib/taskStore.ts lib/taskStore.test.ts
git commit -m "feat: add mock local shop tasks and pure task-list helpers"
```

---

### Task 4: TaskProvider (React context + localStorage persistence)

**Files:**
- Create: `simulation/localshop-tasks/store/TaskProvider.tsx`
- Test: `simulation/localshop-tasks/store/TaskProvider.test.tsx`

**Interfaces:**
- Consumes: `LocalShopTask`, `Role` from `lib/types.ts`; `INITIAL_TASKS` from `lib/mockData.ts`; `advanceTaskStatus` from `lib/taskStore.ts`.
- Produces: `TaskProvider` (component, wraps `children`); `useTasks()` hook returning `{ tasks: LocalShopTask[]; previewRole: Role; setPreviewRole(role: Role): void; advanceTask(taskId: string, proofPhotoUrl?: string): { ok: boolean; error?: string }; resetSimulation(): void }` — consumed by `RoleSwitcher` (Task 6), `TaskListScreen` (Task 7), `TaskDetailScreen` (Task 8), Riwayat page (Task 9), and `app/layout.tsx` (Task 4 Step 6, wiring it in).

- [ ] **Step 1: Write the failing test for `TaskProvider`**

```tsx
// store/TaskProvider.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, beforeEach } from 'vitest';
import { TaskProvider, useTasks } from './TaskProvider';

function TestConsumer() {
  const { tasks, advanceTask } = useTasks();
  const task = tasks.find(t => t.id === 'jastip-1');

  return (
    <div>
      <p>status: {task?.status}</p>
      <button onClick={() => advanceTask('jastip-1')}>advance</button>
    </div>
  );
}

describe('TaskProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('advances a task status through context and re-renders consumers', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TestConsumer />
      </TaskProvider>,
    );

    expect(screen.getByText('status: menunggu_konfirmasi')).toBeInTheDocument();

    await user.click(screen.getByText('advance'));

    expect(screen.getByText('status: sedang_disiapkan')).toBeInTheDocument();
  });

  it('persists task state to localStorage', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TestConsumer />
      </TaskProvider>,
    );

    await user.click(screen.getByText('advance'));

    const stored = JSON.parse(window.localStorage.getItem('localshop-tasks-sim') ?? '[]');
    const task = stored.find((t: { id: string }) => t.id === 'jastip-1');
    expect(task.status).toBe('sedang_disiapkan');
  });
});
```

- [ ] **Step 2: Add `@testing-library/user-event` and run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npm install --save-dev @testing-library/user-event@^14.5.2 && npx vitest run store/TaskProvider.test.tsx`
Expected: FAIL — `./TaskProvider` module doesn't exist yet.

- [ ] **Step 3: Implement `store/TaskProvider.tsx`**

```tsx
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { INITIAL_TASKS } from '../lib/mockData';
import { advanceTaskStatus } from '../lib/taskStore';
import { LocalShopTask, Role } from '../lib/types';

const STORAGE_KEY = 'localshop-tasks-sim';

interface TaskContextValue {
  tasks: LocalShopTask[];
  previewRole: Role;
  setPreviewRole: (role: Role) => void;
  advanceTask: (taskId: string, proofPhotoUrl?: string) => { ok: boolean; error?: string };
  resetSimulation: () => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<LocalShopTask[]>(INITIAL_TASKS);
  const [previewRole, setPreviewRole] = useState<Role>('runner');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setTasks(JSON.parse(stored));
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, hydrated]);

  const advanceTask = (taskId: string, proofPhotoUrl?: string) => {
    const result = advanceTaskStatus(tasks, taskId, proofPhotoUrl);
    if (result.ok) {
      setTasks(result.tasks);
      return { ok: true };
    }
    return { ok: false, error: result.error };
  };

  const resetSimulation = () => {
    setTasks(INITIAL_TASKS);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({ tasks, previewRole, setPreviewRole, advanceTask, resetSimulation }),
    [tasks, previewRole],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return ctx;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run store/TaskProvider.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 5: Wire `TaskProvider` into `app/layout.tsx`**

Replace the body of `app/layout.tsx` (from Task 1) with:

```tsx
import type { Metadata } from 'next';
import './globals.css';
import { PhoneShell } from '../components/PhoneShell';
import { BottomNav } from '../components/BottomNav';
import { TaskProvider } from '../store/TaskProvider';

export const metadata: Metadata = {
  title: 'Simulasi Tugas Local Shop — MyRDL',
  description:
    'Simulasi UI & logic integrasi tugas Local Shop (Jastip/Etalase) di MyRDL',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-start justify-center bg-[#E8EDF5] py-8">
        <TaskProvider>
          <PhoneShell>
            <div className="flex-1 overflow-y-auto pb-16">{children}</div>
            <BottomNav />
          </PhoneShell>
        </TaskProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 6: Run the full test suite and the build to confirm nothing broke**

Run: `cd simulation/localshop-tasks && npx vitest run && npm run build`
Expected: all tests PASS, build succeeds.

- [ ] **Step 7: Commit**

```bash
git add store/TaskProvider.tsx store/TaskProvider.test.tsx app/layout.tsx package.json package-lock.json
git commit -m "feat: add TaskProvider with localStorage-backed state"
```

---

### Task 5: UI atoms — StatusChip, TaskCard, PrimaryButton (with tests)

**Files:**
- Create: `simulation/localshop-tasks/lib/colors.ts`
- Create: `simulation/localshop-tasks/components/StatusChip.tsx`
- Create: `simulation/localshop-tasks/components/PrimaryButton.tsx`
- Create: `simulation/localshop-tasks/components/TaskCard.tsx`
- Test: `simulation/localshop-tasks/components/StatusChip.test.tsx`
- Test: `simulation/localshop-tasks/components/TaskCard.test.tsx`

**Interfaces:**
- Consumes: `STATUS_LABELS` from `lib/statusFlow.ts`; `LocalShopTask` from `lib/types.ts`.
- Produces: `STATUS_COLORS: Record<TaskStatus, { text: string; bg: string }>`; `StatusChip({ status })`; `PrimaryButton({ children, onClick, disabled? })`; `TaskCard({ task })` — consumed by `TaskListScreen` (Task 7) and `TaskDetailScreen` (Task 8).

- [ ] **Step 1: Create `lib/colors.ts`** (MyRDL palette, ported from `Absensi/src/constants/Colors.js`)

```ts
export const palette = {
  primary: '#3EB9EF',
  primaryOpacity01: 'rgba(62, 185, 239, 0.1)',
  background: '#F6F6F6',
  white: '#FFFFFF',
  black: '#333333',
  grey: '#6E6E6E',
  greyFont: '#4C4C4C',
  greySoft: '#9AAEBB',
  greenSoft: '#12A774',
  greenOpacity01: '#E6F6F1',
  redSoft: '#E66E71',
  redOpacity01: '#FBECEC',
  yellowSoft: '#FFC34A',
  yellowOpacity01: '#FFF4E0',
};

export const STATUS_COLORS: Record<string, { text: string; bg: string }> = {
  menunggu_konfirmasi: { text: palette.yellowSoft, bg: palette.yellowOpacity01 },
  sedang_disiapkan: { text: palette.primary, bg: palette.primaryOpacity01 },
  proses_pengiriman: { text: palette.primary, bg: palette.primaryOpacity01 },
  terkirim: { text: palette.greenSoft, bg: palette.greenOpacity01 },
  confirmed: { text: palette.primary, bg: palette.primaryOpacity01 },
  delivered: { text: palette.greenSoft, bg: palette.greenOpacity01 },
};
```

- [ ] **Step 2: Write the failing test for `StatusChip`**

```tsx
// components/StatusChip.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusChip } from './StatusChip';

describe('StatusChip', () => {
  it('renders the Indonesian label for the given status', () => {
    render(<StatusChip status="menunggu_konfirmasi" />);
    expect(screen.getByText('Menunggu Konfirmasi')).toBeInTheDocument();
  });

  it('renders "Terkirim" for both terkirim and delivered', () => {
    const { rerender } = render(<StatusChip status="terkirim" />);
    expect(screen.getByText('Terkirim')).toBeInTheDocument();

    rerender(<StatusChip status="delivered" />);
    expect(screen.getByText('Terkirim')).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run components/StatusChip.test.tsx`
Expected: FAIL — `./StatusChip` module doesn't exist yet.

- [ ] **Step 4: Implement `components/StatusChip.tsx` and `components/PrimaryButton.tsx`**

`components/StatusChip.tsx`:
```tsx
import { STATUS_LABELS } from '../lib/statusFlow';
import { STATUS_COLORS } from '../lib/colors';
import { TaskStatus } from '../lib/types';

export function StatusChip({ status }: { status: TaskStatus }) {
  const color = STATUS_COLORS[status];
  return (
    <span
      className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
      style={{ color: color.text, backgroundColor: color.bg }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
```

`components/PrimaryButton.tsx`:
```tsx
export function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-xl bg-[#3EB9EF] py-3 text-sm font-semibold text-white disabled:opacity-40"
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run components/StatusChip.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 6: Write the failing test for `TaskCard`**

```tsx
// components/TaskCard.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TaskCard } from './TaskCard';
import { INITIAL_TASKS } from '../lib/mockData';

describe('TaskCard', () => {
  it('renders order code, store, and formatted total for a jastip task', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} />);

    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.getByText('Warung Bu Tini')).toBeInTheDocument();
    expect(screen.getByText('Rp 85.000')).toBeInTheDocument();
  });

  it('links to /jastip/:id for runner tasks and /etalase/:id for hk tasks', () => {
    const jastip = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    const { rerender } = render(<TaskCard task={jastip} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/jastip/jastip-1');

    const etalase = INITIAL_TASKS.find(t => t.id === 'etalase-1')!;
    rerender(<TaskCard task={etalase} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/etalase/etalase-1');
  });
});
```

- [ ] **Step 7: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run components/TaskCard.test.tsx`
Expected: FAIL — `./TaskCard` module doesn't exist yet.

- [ ] **Step 8: Implement `components/TaskCard.tsx`**

```tsx
import Link from 'next/link';
import { LocalShopTask } from '../lib/types';
import { StatusChip } from './StatusChip';

function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function TaskCard({ task }: { task: LocalShopTask }) {
  const href = task.role === 'runner' ? `/jastip/${task.id}` : `/etalase/${task.id}`;

  return (
    <Link
      href={href}
      className="mb-3 block rounded-2xl border border-[#EEF1F5] bg-white p-4 shadow-sm"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-[#333333]">{task.orderCode}</span>
        <StatusChip status={task.status} />
      </div>
      <p className="text-sm text-[#4C4C4C]">{task.storeName}</p>
      <p className="mt-1 text-xs text-[#6E6E6E]">
        {task.propertyName} · Kamar {task.roomNumber}
      </p>
      <div className="mt-3 flex items-center justify-between text-xs text-[#6E6E6E]">
        <span>{task.itemCount} item</span>
        <span className="font-semibold text-[#333333]">{formatRupiah(task.totalAmount)}</span>
      </div>
    </Link>
  );
}
```

- [ ] **Step 9: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run components/TaskCard.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 10: Commit**

```bash
git add lib/colors.ts components/StatusChip.tsx components/PrimaryButton.tsx components/TaskCard.tsx components/StatusChip.test.tsx components/TaskCard.test.tsx
git commit -m "feat: add StatusChip, PrimaryButton, TaskCard UI atoms"
```

---

### Task 6: Utilitas screen with the new "Local Shop" tile + bottom sheet

**Files:**
- Create: `simulation/localshop-tasks/components/BottomSheet.tsx`
- Create: `simulation/localshop-tasks/components/DashboardTile.tsx`
- Create: `simulation/localshop-tasks/components/RoleSwitcher.tsx`
- Modify: `simulation/localshop-tasks/app/page.tsx`
- Test: `simulation/localshop-tasks/app/page.test.tsx`

**Interfaces:**
- Consumes: `useTasks()` from `store/TaskProvider.tsx` (Task 4).
- Produces: `BottomSheet({ title, open, onClose, children })`; `DashboardTile({ title, icon, onClick })`; `RoleSwitcher()` — `RoleSwitcher` and `BottomSheet` reused as-is by later tasks if needed.

- [ ] **Step 1: Create `components/BottomSheet.tsx`**

```tsx
'use client';

export function BottomSheet({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[375px] rounded-t-3xl bg-white p-5"
        onClick={e => e.stopPropagation()}
      >
        <p className="mb-3 text-sm font-semibold text-[#333333]">{title}</p>
        <div className="flex flex-col gap-2">{children}</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/DashboardTile.tsx` and `components/RoleSwitcher.tsx`**

`components/DashboardTile.tsx`:
```tsx
export function DashboardTile({
  title,
  icon,
  onClick,
}: {
  title: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-3 flex w-[30%] flex-col items-center gap-2 rounded-2xl bg-white p-3 shadow-sm"
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-xs font-medium text-[#4C4C4C]">{title}</span>
    </button>
  );
}
```

`components/RoleSwitcher.tsx`:
```tsx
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
```

- [ ] **Step 3: Write the failing test for the Utilitas page**

```tsx
// app/page.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import UtilitasPage from './page';
import { TaskProvider } from '../store/TaskProvider';

describe('Utilitas page', () => {
  it('opens the Local Shop bottom sheet with Tugas Jastip / Tugas Etalase links', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <UtilitasPage />
      </TaskProvider>,
    );

    expect(screen.queryByText('Tugas Jastip')).not.toBeInTheDocument();

    await user.click(screen.getByText('Local Shop'));

    const jastipLink = screen.getByText('Tugas Jastip');
    const etalaseLink = screen.getByText('Tugas Etalase');
    expect(jastipLink.closest('a')).toHaveAttribute('href', '/jastip');
    expect(etalaseLink.closest('a')).toHaveAttribute('href', '/etalase');
  });
});
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run app/page.test.tsx`
Expected: FAIL — placeholder `UtilitasPage` has no "Local Shop" tile.

- [ ] **Step 5: Implement `app/page.tsx`**

```tsx
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { RoleSwitcher } from '../components/RoleSwitcher';
import { DashboardTile } from '../components/DashboardTile';
import { BottomSheet } from '../components/BottomSheet';

const DUMMY_TILES = [
  { title: 'Checklist', icon: '📋' },
  { title: 'Linen', icon: '🧺' },
  { title: 'Reservasi', icon: '🏢' },
];

export default function UtilitasPage() {
  const [sheetOpen, setSheetOpen] = useState(false);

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
        <Link
          href="/jastip"
          className="rounded-xl bg-[#F6F6F6] px-4 py-3 text-sm font-medium text-[#333333]"
          onClick={() => setSheetOpen(false)}
        >
          Tugas Jastip
        </Link>
        <Link
          href="/etalase"
          className="rounded-xl bg-[#F6F6F6] px-4 py-3 text-sm font-medium text-[#333333]"
          onClick={() => setSheetOpen(false)}
        >
          Tugas Etalase
        </Link>
      </BottomSheet>
    </div>
  );
}
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run app/page.test.tsx`
Expected: PASS, 1 test.

- [ ] **Step 7: Commit**

```bash
git add components/BottomSheet.tsx components/DashboardTile.tsx components/RoleSwitcher.tsx app/page.tsx app/page.test.tsx
git commit -m "feat: add Utilitas tile grid with Local Shop bottom sheet entry point"
```

---

### Task 7: Task list screens (`/jastip`, `/etalase`)

**Files:**
- Create: `simulation/localshop-tasks/components/TaskListScreen.tsx`
- Create: `simulation/localshop-tasks/app/jastip/page.tsx`
- Create: `simulation/localshop-tasks/app/etalase/page.tsx`
- Test: `simulation/localshop-tasks/components/TaskListScreen.test.tsx`

**Interfaces:**
- Consumes: `useTasks()` from `store/TaskProvider.tsx`; `flowForRole`, `STATUS_LABELS` from `lib/statusFlow.ts`; `filterTasksByRole`, `filterTasksByStatus` from `lib/taskStore.ts`; `TaskCard` from `components/TaskCard.tsx`.
- Produces: `TaskListScreen({ role, title })` — consumed by `app/jastip/page.tsx` and `app/etalase/page.tsx`.

- [ ] **Step 1: Write the failing test for `TaskListScreen`**

```tsx
// components/TaskListScreen.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TaskListScreen } from './TaskListScreen';
import { TaskProvider } from '../store/TaskProvider';

describe('TaskListScreen', () => {
  it('shows only the first-status jastip tasks by default, with tab counts', async () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0002')).not.toBeInTheDocument();
    expect(screen.getByText('Menunggu Konfirmasi (1)')).toBeInTheDocument();
  });

  it('switches the visible tasks when a different status tab is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    await user.click(screen.getByText('Sedang Disiapkan (1)'));

    expect(screen.getByText('#ORD-0002')).toBeInTheDocument();
    expect(screen.queryByText('#ORD-0001')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run components/TaskListScreen.test.tsx`
Expected: FAIL — `./TaskListScreen` module doesn't exist yet.

- [ ] **Step 3: Implement `components/TaskListScreen.tsx`**

```tsx
'use client';
import { useMemo, useState } from 'react';
import { useTasks } from '../store/TaskProvider';
import { flowForRole, STATUS_LABELS } from '../lib/statusFlow';
import { filterTasksByRole, filterTasksByStatus } from '../lib/taskStore';
import { Role, TaskStatus } from '../lib/types';
import { TaskCard } from './TaskCard';

export function TaskListScreen({ role, title }: { role: Role; title: string }) {
  const { tasks } = useTasks();
  const statuses = flowForRole(role);
  const [activeStatus, setActiveStatus] = useState<TaskStatus>(statuses[0]);

  const roleTasks = useMemo(() => filterTasksByRole(tasks, role), [tasks, role]);
  const visibleTasks = useMemo(
    () => filterTasksByStatus(roleTasks, activeStatus),
    [roleTasks, activeStatus],
  );

  return (
    <div className="p-4">
      <h1 className="mb-3 text-lg font-semibold text-[#333333]">{title}</h1>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {statuses.map(status => {
          const count = filterTasksByStatus(roleTasks, status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setActiveStatus(status)}
              className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold ${
                activeStatus === status ? 'bg-[#3EB9EF] text-white' : 'bg-white text-[#4C4C4C]'
              }`}
            >
              {STATUS_LABELS[status]} ({count})
            </button>
          );
        })}
      </div>
      {visibleTasks.length === 0 && (
        <p className="text-sm text-[#6E6E6E]">Belum ada task di status ini.</p>
      )}
      {visibleTasks.map(task => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run components/TaskListScreen.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 5: Create the route pages**

`app/jastip/page.tsx`:
```tsx
import { TaskListScreen } from '../../components/TaskListScreen';

export default function JastipPage() {
  return <TaskListScreen role="runner" title="Tugas Jastip" />;
}
```

`app/etalase/page.tsx`:
```tsx
import { TaskListScreen } from '../../components/TaskListScreen';

export default function EtalasePage() {
  return <TaskListScreen role="hk" title="Tugas Etalase" />;
}
```

- [ ] **Step 6: Run the build to confirm the new routes compile**

Run: `cd simulation/localshop-tasks && npm run build`
Expected: build succeeds, route list includes `/jastip` and `/etalase`.

- [ ] **Step 7: Commit**

```bash
git add components/TaskListScreen.tsx components/TaskListScreen.test.tsx app/jastip/page.tsx app/etalase/page.tsx
git commit -m "feat: add task list screens for Jastip and Etalase"
```

---

### Task 8: Task detail screens (`/jastip/[id]`, `/etalase/[id]`)

**Files:**
- Create: `simulation/localshop-tasks/components/UploadMock.tsx`
- Create: `simulation/localshop-tasks/components/TaskDetailScreen.tsx`
- Create: `simulation/localshop-tasks/app/jastip/[id]/page.tsx`
- Create: `simulation/localshop-tasks/app/etalase/[id]/page.tsx`
- Test: `simulation/localshop-tasks/components/TaskDetailScreen.test.tsx`

**Interfaces:**
- Consumes: `useTasks()` from `store/TaskProvider.tsx`; `StatusChip`, `PrimaryButton` from Task 5; `ACTION_LABELS`, `requiresPhoto`, `isTerminal` from `lib/statusFlow.ts`.
- Produces: `UploadMock({ onUploaded: (url: string) => void })`; `TaskDetailScreen({ role, taskId })` — consumed by `app/jastip/[id]/page.tsx` and `app/etalase/[id]/page.tsx`.

- [ ] **Step 1: Create `components/UploadMock.tsx`**

```tsx
'use client';
import { useState } from 'react';

export function UploadMock({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [uploaded, setUploaded] = useState(false);

  const handleUpload = () => {
    setUploaded(true);
    onUploaded('mock://bukti-foto.jpg');
  };

  if (uploaded) {
    return <p className="mb-3 text-xs text-[#12A774]">Foto bukti terlampir (mock).</p>;
  }

  return (
    <button
      type="button"
      onClick={handleUpload}
      className="mb-3 w-full rounded-xl border border-dashed border-[#9AAEBB] py-3 text-xs text-[#6E6E6E]"
    >
      Tap untuk simulasikan upload foto
    </button>
  );
}
```

- [ ] **Step 2: Write the failing test for `TaskDetailScreen`**

```tsx
// components/TaskDetailScreen.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TaskDetailScreen } from './TaskDetailScreen';
import { TaskProvider } from '../store/TaskProvider';

describe('TaskDetailScreen', () => {
  it('advances a jastip task through the full lifecycle to "Task selesai."', async () => {
    const user = userEvent.setup();
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    // menunggu_konfirmasi -> sedang_disiapkan (no photo needed)
    await user.click(screen.getByText('Konfirmasi Pesanan'));

    // sedang_disiapkan -> proses_pengiriman (photo required, button disabled until uploaded)
    expect(screen.getByText('Upload Foto Belanja')).toBeDisabled();
    await user.click(screen.getByText('Tap untuk simulasikan upload foto'));
    expect(screen.getByText('Upload Foto Belanja')).toBeEnabled();
    await user.click(screen.getByText('Upload Foto Belanja'));

    // proses_pengiriman -> terkirim (photo required)
    await user.click(screen.getByText('Tap untuk simulasikan upload foto'));
    await user.click(screen.getByText('Upload Bukti Kirim'));

    expect(screen.getByText('Task selesai.')).toBeInTheDocument();
  });

  it('shows a not-found message for an unknown task id', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="does-not-exist" />
      </TaskProvider>,
    );

    expect(screen.getByText('Task tidak ditemukan.')).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run components/TaskDetailScreen.test.tsx`
Expected: FAIL — `./TaskDetailScreen` module doesn't exist yet.

- [ ] **Step 4: Implement `components/TaskDetailScreen.tsx`**

```tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '../store/TaskProvider';
import { StatusChip } from './StatusChip';
import { PrimaryButton } from './PrimaryButton';
import { UploadMock } from './UploadMock';
import { ACTION_LABELS, isTerminal, requiresPhoto } from '../lib/statusFlow';
import { Role } from '../lib/types';

function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function TaskDetailScreen({ role, taskId }: { role: Role; taskId: string }) {
  const { tasks, advanceTask } = useTasks();
  const router = useRouter();
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const task = tasks.find(t => t.id === taskId && t.role === role);

  if (!task) {
    return <p className="p-4 text-sm text-[#E66E71]">Task tidak ditemukan.</p>;
  }

  const done = isTerminal(role, task.status);
  const needsPhoto = requiresPhoto(task.status);
  const backHref = role === 'runner' ? '/jastip' : '/etalase';

  const handleAdvance = () => {
    const result = advanceTask(task.id, proofUrl ?? undefined);
    if (!result.ok) {
      setError(result.error ?? 'Gagal memproses task');
      return;
    }
    setError(null);
    setProofUrl(null);
  };

  return (
    <div className="p-4">
      <button
        type="button"
        onClick={() => router.push(backHref)}
        className="mb-3 text-xs text-[#3EB9EF]"
      >
        ← Kembali
      </button>
      <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#333333]">{task.orderCode}</span>
          <StatusChip status={task.status} />
        </div>
        <p className="text-sm text-[#4C4C4C]">{task.storeName}</p>
        <p className="mt-1 text-xs text-[#6E6E6E]">
          {task.propertyName} · Kamar {task.roomNumber} · {task.guestName}
        </p>
        <p className="mt-1 text-xs text-[#6E6E6E]">{task.itemCount} item</p>
        <p className="mt-2 text-sm font-semibold text-[#333333]">
          {formatRupiah(task.totalAmount)}
        </p>
      </div>

      {!done && (
        <>
          {needsPhoto && <UploadMock onUploaded={setProofUrl} />}
          {error && <p className="mb-2 text-xs text-[#E66E71]">{error}</p>}
          <PrimaryButton onClick={handleAdvance} disabled={needsPhoto && !proofUrl}>
            {ACTION_LABELS[task.status]}
          </PrimaryButton>
        </>
      )}
      {done && <p className="text-sm font-semibold text-[#12A774]">Task selesai.</p>}
    </div>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run components/TaskDetailScreen.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 6: Create the route pages**

`app/jastip/[id]/page.tsx`:
```tsx
import { TaskDetailScreen } from '../../../components/TaskDetailScreen';

export default function JastipDetailPage({ params }: { params: { id: string } }) {
  return <TaskDetailScreen role="runner" taskId={params.id} />;
}
```

`app/etalase/[id]/page.tsx`:
```tsx
import { TaskDetailScreen } from '../../../components/TaskDetailScreen';

export default function EtalaseDetailPage({ params }: { params: { id: string } }) {
  return <TaskDetailScreen role="hk" taskId={params.id} />;
}
```

- [ ] **Step 7: Run the build to confirm the dynamic routes compile**

Run: `cd simulation/localshop-tasks && npm run build`
Expected: build succeeds, route list includes `/jastip/[id]` and `/etalase/[id]`.

- [ ] **Step 8: Commit**

```bash
git add components/UploadMock.tsx components/TaskDetailScreen.tsx components/TaskDetailScreen.test.tsx "app/jastip/[id]/page.tsx" "app/etalase/[id]/page.tsx"
git commit -m "feat: add task detail screens with full status-advance flow"
```

---

### Task 9: Riwayat screen (`/riwayat`)

**Files:**
- Create: `simulation/localshop-tasks/components/RiwayatScreen.tsx`
- Create: `simulation/localshop-tasks/app/riwayat/page.tsx`
- Test: `simulation/localshop-tasks/components/RiwayatScreen.test.tsx`

**Interfaces:**
- Consumes: `useTasks()` from `store/TaskProvider.tsx`; `terminalTasks` from `lib/taskStore.ts`; `TaskCard` from `components/TaskCard.tsx`.
- Produces: `RiwayatScreen()` — consumed by `app/riwayat/page.tsx`. Terminal task set.

- [ ] **Step 1: Write the failing test for `RiwayatScreen`**

```tsx
// components/RiwayatScreen.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RiwayatScreen } from './RiwayatScreen';
import { TaskProvider } from '../store/TaskProvider';

describe('RiwayatScreen', () => {
  it('lists only terminal tasks from both roles', () => {
    render(
      <TaskProvider>
        <RiwayatScreen />
      </TaskProvider>,
    );

    expect(screen.getByText('#ORD-0004')).toBeInTheDocument(); // jastip terkirim
    expect(screen.getByText('#ORD-0006')).toBeInTheDocument(); // etalase delivered
    expect(screen.queryByText('#ORD-0001')).not.toBeInTheDocument(); // still pending
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd simulation/localshop-tasks && npx vitest run components/RiwayatScreen.test.tsx`
Expected: FAIL — `./RiwayatScreen` module doesn't exist yet.

- [ ] **Step 3: Implement `components/RiwayatScreen.tsx`**

```tsx
'use client';
import { useMemo } from 'react';
import { useTasks } from '../store/TaskProvider';
import { terminalTasks } from '../lib/taskStore';
import { TaskCard } from './TaskCard';

export function RiwayatScreen() {
  const { tasks } = useTasks();
  const done = useMemo(() => terminalTasks(tasks), [tasks]);

  return (
    <div className="p-4">
      <h1 className="mb-3 text-lg font-semibold text-[#333333]">Riwayat</h1>
      {done.length === 0 && (
        <p className="text-sm text-[#6E6E6E]">Belum ada task yang selesai.</p>
      )}
      {done.map(task => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd simulation/localshop-tasks && npx vitest run components/RiwayatScreen.test.tsx`
Expected: PASS, 1 test.

- [ ] **Step 5: Create the route page**

`app/riwayat/page.tsx`:
```tsx
import { RiwayatScreen } from '../../components/RiwayatScreen';

export default function RiwayatPage() {
  return <RiwayatScreen />;
}
```

- [ ] **Step 6: Run the full test suite and build**

Run: `cd simulation/localshop-tasks && npx vitest run && npm run build`
Expected: all tests PASS across every file from Tasks 2–9, build succeeds with all 7 routes listed (`/`, `/jastip`, `/jastip/[id]`, `/etalase`, `/etalase/[id]`, `/riwayat`).

- [ ] **Step 7: Commit**

```bash
git add components/RiwayatScreen.tsx components/RiwayatScreen.test.tsx app/riwayat/page.tsx
git commit -m "feat: add Riwayat screen listing completed local shop tasks"
```

---

## Manual verification (after Task 9)

Run: `cd simulation/localshop-tasks && npm run dev`, open `http://localhost:3000`, and walk through:
1. Utilitas tab → tap "Local Shop" tile → bottom sheet opens with "Tugas Jastip" / "Tugas Etalase".
2. Tugas Jastip → tap a `menunggu_konfirmasi` card → advance through all 4 steps (mocking photo uploads at the required steps) → confirm it lands in Riwayat.
3. Tugas Etalase → same for the 2-step flow.
4. Reload the page — confirm task state persisted (localStorage).
