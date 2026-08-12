# Jastip Delivery-Window & Item Grouping Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give runners a Jastip task list grouped by delivery time window then store, with full item detail visible on cards and in the task detail screen, per
`docs-plan/2026-08-12-jastip-period-item-grouping-design.md`.

**Architecture:** Pure-logic helpers (`lib/format.ts`, `lib/taskGrouping.ts`) stay framework-free and unit-tested with Vitest, matching the existing `lib/statusFlow.ts` / `lib/taskStore.ts` pattern. UI components (`TaskCard`, `TaskDetailScreen`, `TaskListScreen`) consume those helpers and are tested with Testing Library, matching the existing `*.test.tsx` pattern in this project.

**Tech Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Vitest + Testing Library (jsdom). No new dependencies.

## Global Constraints

- Project root for all file paths below: `simulation/localshop-tasks/` inside the `Absensi` repo (`D:\IT SA Ilyasa\Absensi`).
- All user-facing text in Bahasa Indonesia.
- No real network calls — everything stays in `lib/mockData.ts` / `localStorage`, unchanged from the existing project.
- Etalase (role `hk`) tasks never have a delivery window (`deliveryWindow: null`) and are never grouped — this must hold in every task below.
- Test runner: `npm test` (= `vitest run`) from `simulation/localshop-tasks/`. Run a single file with `npx vitest run <path>`.
- Delivery window label format: `"HH:mm – HH:mm WIB"` (en dash, exact spacing) — no back-office period names.
- Item preview format: `"{qty}x {name}"` per item, comma-joined, truncated with `", dan {N} lainnya"` when it would exceed the max length — never mid-item truncation.

---

### Task 1: Extend the task data model with items and delivery window

**Files:**
- Modify: `lib/types.ts`
- Modify: `lib/mockData.ts`

**Interfaces:**
- Produces: `LocalShopTask.items: { name: string; quantity: number }[]`, `LocalShopTask.deliveryWindow: { start: string; end: string } | null` — consumed by every later task. `itemCount` is removed.

- [ ] **Step 1: Update `LocalShopTask` in `lib/types.ts`**

Replace the interface body:

```ts
export interface LocalShopTask {
  id: string;
  role: Role;
  orderCode: string;
  storeName: string;
  propertyName: string;
  roomNumber: string;
  guestName: string;
  items: { name: string; quantity: number }[];
  totalAmount: number;
  status: TaskStatus;
  proofPhotoUrl: string | null;
  createdAt: string;
  deliveryWindow: { start: string; end: string } | null;
}
```

(`itemCount: number` is deleted — item count is derived from `items` wherever needed.)

- [ ] **Step 2: Update `INITIAL_TASKS` in `lib/mockData.ts`**

Replace the whole file with:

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
    items: [
      { name: 'Nasi Goreng', quantity: 2 },
      { name: 'Es Teh', quantity: 1 },
    ],
    totalAmount: 85000,
    status: 'menunggu_konfirmasi',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:00:00.000Z',
    deliveryWindow: { start: '06:00', end: '09:00' },
  },
  {
    id: 'jastip-2',
    role: 'runner',
    orderCode: '#ORD-0002',
    storeName: 'Campagna',
    propertyName: "D'Paragon Kemuning",
    roomNumber: '112',
    guestName: 'Sinta Marlina',
    items: [
      { name: 'Pasta Carbonara', quantity: 1 },
      { name: 'Air Mineral', quantity: 1 },
    ],
    totalAmount: 63000,
    status: 'sedang_disiapkan',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:15:00.000Z',
    deliveryWindow: { start: '06:00', end: '09:00' },
  },
  {
    id: 'jastip-3',
    role: 'runner',
    orderCode: '#ORD-0003',
    storeName: 'Sate Klathak Pak Jede',
    propertyName: "D'Paragon Pogung F",
    roomNumber: '305',
    guestName: 'Budi Santoso',
    items: [{ name: 'Sate Klathak', quantity: 4 }],
    totalAmount: 120000,
    status: 'proses_pengiriman',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:30:00.000Z',
    deliveryWindow: { start: '11:00', end: '13:00' },
  },
  {
    id: 'jastip-4',
    role: 'runner',
    orderCode: '#ORD-0004',
    storeName: 'Warung Bu Tini',
    propertyName: "D'Paragon Malioboro",
    roomNumber: '501',
    guestName: 'Citra Lestari',
    items: [{ name: 'Es Teh', quantity: 1 }],
    totalAmount: 25000,
    status: 'terkirim',
    proofPhotoUrl: 'mock://bukti-kirim-4.jpg',
    createdAt: '2026-08-11T07:45:00.000Z',
    deliveryWindow: { start: '06:00', end: '09:00' },
  },
  {
    id: 'etalase-1',
    role: 'hk',
    orderCode: '#ORD-0005',
    storeName: 'Etalase Minimarket',
    propertyName: "D'Paragon UPN",
    roomNumber: '210',
    guestName: 'Dewi Anggraini',
    items: [{ name: 'Air Mineral 600ml', quantity: 2 }],
    totalAmount: 34000,
    status: 'confirmed',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T09:00:00.000Z',
    deliveryWindow: null,
  },
  {
    id: 'etalase-2',
    role: 'hk',
    orderCode: '#ORD-0006',
    storeName: 'Etalase Minimarket',
    propertyName: "D'Paragon Beo",
    roomNumber: '108',
    guestName: 'Fajar Nugroho',
    items: [{ name: 'Snack Combo', quantity: 5 }],
    totalAmount: 97000,
    status: 'delivered',
    proofPhotoUrl: 'mock://bukti-serah-terima-2.jpg',
    createdAt: '2026-08-11T07:30:00.000Z',
    deliveryWindow: null,
  },
];
```

- [ ] **Step 3: Run the full test suite to confirm no regressions**

Run: `npm test`
Expected: All existing tests still PASS. (No test currently asserts on `itemCount` text, so removing the field doesn't break assertions; `items`/`deliveryWindow` are additive.)

- [ ] **Step 4: Commit**

```bash
git add lib/types.ts lib/mockData.ts
git commit -m "Add items and deliveryWindow to LocalShopTask, drop itemCount"
```

---

### Task 2: Formatting helpers (`lib/format.ts`)

**Files:**
- Create: `lib/format.ts`
- Test: `lib/format.test.ts`

**Interfaces:**
- Consumes: `LocalShopTask['items']` shape from Task 1 (`{ name: string; quantity: number }[]`).
- Produces: `formatRupiah(amount: number): string`, `formatDeliveryWindow(start: string, end: string): string`, `formatItemPreview(items: { name: string; quantity: number }[], maxLength?: number): string` — consumed by Tasks 4, 5, 6.

- [ ] **Step 1: Write the failing tests**

Create `lib/format.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { formatDeliveryWindow, formatItemPreview, formatRupiah } from './format';

describe('formatRupiah', () => {
  it('formats an amount with Rp prefix and thousands separators', () => {
    expect(formatRupiah(85000)).toBe('Rp 85.000');
  });
});

describe('formatDeliveryWindow', () => {
  it('formats a start/end time as "HH:mm – HH:mm WIB"', () => {
    expect(formatDeliveryWindow('06:00', '09:00')).toBe('06:00 – 09:00 WIB');
  });
});

describe('formatItemPreview', () => {
  it('joins all items as "{qty}x {name}" when they fit within maxLength', () => {
    const items = [
      { name: 'Nasi Goreng', quantity: 2 },
      { name: 'Es Teh', quantity: 1 },
    ];
    expect(formatItemPreview(items, 40)).toBe('2x Nasi Goreng, 1x Es Teh');
  });

  it('truncates and appends "dan N lainnya" when items exceed maxLength', () => {
    const items = [
      { name: 'Nasi Goreng Spesial Telur', quantity: 2 },
      { name: 'Es Teh Manis Dingin', quantity: 1 },
      { name: 'Kerupuk', quantity: 3 },
    ];
    expect(formatItemPreview(items, 40)).toBe('2x Nasi Goreng Spesial Telur, dan 2 lainnya');
  });

  it('always includes at least the first item even if it alone exceeds maxLength', () => {
    const items = [{ name: 'Nasi Goreng Spesial Telur Komplit Plus Sambal Ekstra', quantity: 1 }];
    expect(formatItemPreview(items, 10)).toBe(
      '1x Nasi Goreng Spesial Telur Komplit Plus Sambal Ekstra',
    );
  });

  it('returns an empty string for no items', () => {
    expect(formatItemPreview([], 40)).toBe('');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/format.test.ts`
Expected: FAIL with "Cannot find module './format'" (file doesn't exist yet).

- [ ] **Step 3: Implement `lib/format.ts`**

```ts
export function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function formatDeliveryWindow(start: string, end: string): string {
  return `${start} – ${end} WIB`;
}

export function formatItemPreview(
  items: { name: string; quantity: number }[],
  maxLength = 40,
): string {
  if (items.length === 0) return '';

  const labels = items.map(item => `${item.quantity}x ${item.name}`);
  let result = '';
  let shown = 0;

  for (const label of labels) {
    const candidate = result ? `${result}, ${label}` : label;
    if (candidate.length > maxLength && shown > 0) break;
    result = candidate;
    shown++;
  }

  const remaining = items.length - shown;
  return remaining > 0 ? `${result}, dan ${remaining} lainnya` : result;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run lib/format.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/format.ts lib/format.test.ts
git commit -m "Add format helpers for rupiah, delivery window, item preview"
```

---

### Task 3: Grouping logic (`lib/taskGrouping.ts`)

**Files:**
- Create: `lib/taskGrouping.ts`
- Test: `lib/taskGrouping.test.ts`

**Interfaces:**
- Consumes: `LocalShopTask` from Task 1.
- Produces: `WindowGroup` type (`{ windowLabel: string; windowStart: string; stores: { storeName: string; tasks: LocalShopTask[] }[] }`), `groupJastipTasksByWindowAndStore(tasks: LocalShopTask[]): WindowGroup[]` — consumed by Task 6.

- [ ] **Step 1: Write the failing test**

Create `lib/taskGrouping.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { groupJastipTasksByWindowAndStore } from './taskGrouping';
import { LocalShopTask } from './types';

function makeTask(overrides: Partial<LocalShopTask>): LocalShopTask {
  return {
    id: 'test-task',
    role: 'runner',
    orderCode: '#ORD-TEST',
    storeName: 'Toko A',
    propertyName: 'Properti A',
    roomNumber: '101',
    guestName: 'Tamu A',
    items: [{ name: 'Item A', quantity: 1 }],
    totalAmount: 10000,
    status: 'menunggu_konfirmasi',
    proofPhotoUrl: null,
    createdAt: '2026-08-12T00:00:00.000Z',
    deliveryWindow: { start: '06:00', end: '09:00' },
    ...overrides,
  };
}

describe('groupJastipTasksByWindowAndStore', () => {
  it('groups tasks into one section per window, sorted by window start ascending', () => {
    const tasks = [
      makeTask({ id: 't1', deliveryWindow: { start: '11:00', end: '13:00' } }),
      makeTask({ id: 't2', deliveryWindow: { start: '06:00', end: '09:00' } }),
    ];

    const groups = groupJastipTasksByWindowAndStore(tasks);

    expect(groups.map(g => g.windowLabel)).toEqual(['06:00 – 09:00 WIB', '11:00 – 13:00 WIB']);
  });

  it('sub-groups tasks within a window by store name, sorted alphabetically', () => {
    const tasks = [
      makeTask({ id: 't1', storeName: 'Warung Bu Tini' }),
      makeTask({ id: 't2', storeName: 'Campagna' }),
      makeTask({ id: 't3', storeName: 'Warung Bu Tini' }),
    ];

    const groups = groupJastipTasksByWindowAndStore(tasks);

    expect(groups).toHaveLength(1);
    expect(groups[0].stores.map(s => s.storeName)).toEqual(['Campagna', 'Warung Bu Tini']);
    expect(groups[0].stores[1].tasks.map(t => t.id)).toEqual(['t1', 't3']);
  });

  it('ignores tasks with a null delivery window', () => {
    const tasks = [makeTask({ id: 't1', deliveryWindow: null })];

    expect(groupJastipTasksByWindowAndStore(tasks)).toEqual([]);
  });

  it('returns an empty array for no tasks', () => {
    expect(groupJastipTasksByWindowAndStore([])).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/taskGrouping.test.ts`
Expected: FAIL with "Cannot find module './taskGrouping'".

- [ ] **Step 3: Implement `lib/taskGrouping.ts`**

```ts
import { formatDeliveryWindow } from './format';
import { LocalShopTask } from './types';

export interface WindowGroup {
  windowLabel: string;
  windowStart: string;
  stores: { storeName: string; tasks: LocalShopTask[] }[];
}

export function groupJastipTasksByWindowAndStore(tasks: LocalShopTask[]): WindowGroup[] {
  const byWindow = new Map<string, LocalShopTask[]>();

  for (const task of tasks) {
    if (!task.deliveryWindow) continue;
    const key = `${task.deliveryWindow.start}-${task.deliveryWindow.end}`;
    const existing = byWindow.get(key) ?? [];
    existing.push(task);
    byWindow.set(key, existing);
  }

  const groups: WindowGroup[] = Array.from(byWindow.values()).map(windowTasks => {
    const { start, end } = windowTasks[0].deliveryWindow!;

    const byStore = new Map<string, LocalShopTask[]>();
    for (const task of windowTasks) {
      const existing = byStore.get(task.storeName) ?? [];
      existing.push(task);
      byStore.set(task.storeName, existing);
    }

    const stores = Array.from(byStore.entries())
      .map(([storeName, storeTasks]) => ({ storeName, tasks: storeTasks }))
      .sort((a, b) => a.storeName.localeCompare(b.storeName));

    return { windowLabel: formatDeliveryWindow(start, end), windowStart: start, stores };
  });

  return groups.sort((a, b) => a.windowStart.localeCompare(b.windowStart));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/taskGrouping.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/taskGrouping.ts lib/taskGrouping.test.ts
git commit -m "Add groupJastipTasksByWindowAndStore for window+store grouping"
```

---

### Task 4: `TaskCard` — delivery window, item preview, optional store name

**Files:**
- Modify: `components/TaskCard.tsx`
- Modify: `components/TaskCard.test.tsx`

**Interfaces:**
- Consumes: `formatRupiah`, `formatDeliveryWindow`, `formatItemPreview` from Task 2.
- Produces: `TaskCard({ task: LocalShopTask; showStoreName?: boolean })` — the `showStoreName` prop (default `true`) is consumed by Task 6 (`TaskListScreen` passes `false` inside grouped sections).

- [ ] **Step 1: Write the failing tests**

Replace `components/TaskCard.test.tsx`:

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

  it('shows the delivery window and item preview for a jastip task', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} />);

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('2x Nasi Goreng, 1x Es Teh')).toBeInTheDocument();
  });

  it('shows no delivery window for an hk task', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'etalase-1')!;
    render(<TaskCard task={task} />);

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
  });

  it('hides the store name when showStoreName is false', () => {
    const task = INITIAL_TASKS.find(t => t.id === 'jastip-1')!;
    render(<TaskCard task={task} showStoreName={false} />);

    expect(screen.queryByText('Warung Bu Tini')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify the new ones fail**

Run: `npx vitest run components/TaskCard.test.tsx`
Expected: The 3 new tests FAIL (no window/item-preview text rendered yet, `showStoreName` prop not read yet). The 2 pre-existing tests still PASS.

- [ ] **Step 3: Update `components/TaskCard.tsx`**

```tsx
import Link from 'next/link';
import { LocalShopTask } from '../lib/types';
import { formatDeliveryWindow, formatItemPreview, formatRupiah } from '../lib/format';
import { StatusChip } from './StatusChip';

export function TaskCard({
  task,
  showStoreName = true,
}: {
  task: LocalShopTask;
  showStoreName?: boolean;
}) {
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
      {showStoreName && <p className="text-sm text-[#4C4C4C]">{task.storeName}</p>}
      <p className="mt-1 text-xs text-[#6E6E6E]">
        {task.propertyName} · Kamar {task.roomNumber}
      </p>
      {task.deliveryWindow && (
        <p className="mt-1 text-xs text-[#6E6E6E]">
          {formatDeliveryWindow(task.deliveryWindow.start, task.deliveryWindow.end)}
        </p>
      )}
      <p className="mt-2 text-xs text-[#6E6E6E]">{formatItemPreview(task.items)}</p>
      <p className="mt-1 text-right text-xs font-semibold text-[#333333]">
        {formatRupiah(task.totalAmount)}
      </p>
    </Link>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/TaskCard.test.tsx`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add components/TaskCard.tsx components/TaskCard.test.tsx
git commit -m "TaskCard: show delivery window, item preview, optional store name"
```

---

### Task 5: `TaskDetailScreen` — delivery window and full item list

**Files:**
- Modify: `components/TaskDetailScreen.tsx`
- Modify: `components/TaskDetailScreen.test.tsx`

**Interfaces:**
- Consumes: `formatRupiah`, `formatDeliveryWindow` from Task 2.

- [ ] **Step 1: Write the failing test**

Add to `components/TaskDetailScreen.test.tsx` (inside the existing `describe('TaskDetailScreen', ...)` block, alongside the two existing `it`s):

```tsx
  it('shows the delivery window and full item list for a jastip task', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="runner" taskId="jastip-1" />
      </TaskProvider>,
    );

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('2x Nasi Goreng')).toBeInTheDocument();
    expect(screen.getByText('1x Es Teh')).toBeInTheDocument();
  });

  it('shows no delivery window for an hk task', () => {
    render(
      <TaskProvider>
        <TaskDetailScreen role="hk" taskId="etalase-1" />
      </TaskProvider>,
    );

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
    expect(screen.getByText('2x Air Mineral 600ml')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run tests to verify the new ones fail**

Run: `npx vitest run components/TaskDetailScreen.test.tsx`
Expected: The 2 new tests FAIL (no window text, no per-item list rendered yet — `"3 item"`-style text is what currently renders instead of the item lines the tests look for). The pre-existing 2 tests still PASS.

- [ ] **Step 3: Update `components/TaskDetailScreen.tsx`**

```tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '../store/TaskProvider';
import { StatusChip } from './StatusChip';
import { PrimaryButton } from './PrimaryButton';
import { UploadMock } from './UploadMock';
import { ACTION_LABELS, isTerminal, requiresPhoto } from '../lib/statusFlow';
import { formatDeliveryWindow, formatRupiah } from '../lib/format';
import { Role } from '../lib/types';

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
        {task.deliveryWindow && (
          <p className="mt-1 text-xs text-[#6E6E6E]">
            {formatDeliveryWindow(task.deliveryWindow.start, task.deliveryWindow.end)}
          </p>
        )}
        <ul className="mt-2 text-xs text-[#6E6E6E]">
          {task.items.map((item, index) => (
            <li key={index}>
              {item.quantity}x {item.name}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm font-semibold text-[#333333]">
          {formatRupiah(task.totalAmount)}
        </p>
      </div>

      {!done && (
        <>
          {needsPhoto && <UploadMock key={task.status} onUploaded={setProofUrl} />}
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

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/TaskDetailScreen.test.tsx`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add components/TaskDetailScreen.tsx components/TaskDetailScreen.test.tsx
git commit -m "TaskDetailScreen: show delivery window and full item list"
```

---

### Task 6: `TaskListScreen` — group Jastip tasks by window then store

**Files:**
- Modify: `components/TaskListScreen.tsx`
- Modify: `components/TaskListScreen.test.tsx`
- Modify: `lib/mockData.ts` (add two more `menunggu_konfirmasi` jastip tasks so grouping has something to group)

**Interfaces:**
- Consumes: `groupJastipTasksByWindowAndStore` from Task 3, `TaskCard`'s `showStoreName` prop from Task 4.

- [ ] **Step 1: Add two more jastip tasks to `lib/mockData.ts`**

Insert these two objects into `INITIAL_TASKS` immediately after the `jastip-4` object (before `etalase-1`):

```ts
  {
    id: 'jastip-5',
    role: 'runner',
    orderCode: '#ORD-0007',
    storeName: 'Warung Bu Tini',
    propertyName: "D'Paragon Seturan 1",
    roomNumber: '108',
    guestName: 'Rudi Hartono',
    items: [{ name: 'Mie Ayam', quantity: 1 }],
    totalAmount: 20000,
    status: 'menunggu_konfirmasi',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:05:00.000Z',
    deliveryWindow: { start: '06:00', end: '09:00' },
  },
  {
    id: 'jastip-6',
    role: 'runner',
    orderCode: '#ORD-0008',
    storeName: 'Campagna',
    propertyName: "D'Paragon Kemuning",
    roomNumber: '220',
    guestName: 'Lina Marlina',
    items: [{ name: 'Pasta Carbonara', quantity: 1 }],
    totalAmount: 63000,
    status: 'menunggu_konfirmasi',
    proofPhotoUrl: null,
    createdAt: '2026-08-11T08:20:00.000Z',
    deliveryWindow: { start: '11:00', end: '13:00' },
  },
```

This makes `menunggu_konfirmasi` contain 3 jastip tasks: `jastip-1` and `jastip-5` (both Warung Bu Tini, 06:00–09:00) and `jastip-6` (Campagna, 11:00–13:00) — window `06:00–09:00` has 1 store (Warung Bu Tini) holding 2 tasks, and window `11:00–13:00` has 1 store (Campagna) holding 1 task.

- [ ] **Step 2: Write the failing tests**

Replace `components/TaskListScreen.test.tsx`:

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
    expect(screen.getByText('Menunggu Konfirmasi (3)')).toBeInTheDocument();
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

  it('groups jastip tasks into window sections with a store sub-header per store', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="runner" title="Tugas Jastip" />
      </TaskProvider>,
    );

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('11:00 – 13:00 WIB')).toBeInTheDocument();
    // Store name appears once as a sub-header, not once per card underneath it.
    expect(screen.getAllByText('Warung Bu Tini')).toHaveLength(1);
    expect(screen.getByText('#ORD-0001')).toBeInTheDocument();
    expect(screen.getByText('#ORD-0007')).toBeInTheDocument();
  });

  it('does not group hk tasks by window', () => {
    render(
      <TaskProvider>
        <TaskListScreen role="hk" title="Tugas Etalase" />
      </TaskProvider>,
    );

    expect(screen.queryByText(/WIB/)).not.toBeInTheDocument();
    expect(screen.getByText('Etalase Minimarket')).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run tests to verify the new/changed ones fail**

Run: `npx vitest run components/TaskListScreen.test.tsx`
Expected: The count assertion (`Menunggu Konfirmasi (3)`) and the two new tests FAIL — the list is still flat with no window/store sections. The tab-switch test still PASSES.

- [ ] **Step 4: Update `components/TaskListScreen.tsx`**

```tsx
'use client';
import { useMemo, useState } from 'react';
import { useTasks } from '../store/TaskProvider';
import { flowForRole, STATUS_LABELS } from '../lib/statusFlow';
import { filterTasksByRole, filterTasksByStatus } from '../lib/taskStore';
import { groupJastipTasksByWindowAndStore } from '../lib/taskGrouping';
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
  const windowGroups = useMemo(
    () => (role === 'runner' ? groupJastipTasksByWindowAndStore(visibleTasks) : []),
    [role, visibleTasks],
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
      {role === 'runner'
        ? windowGroups.map(windowGroup => (
            <div key={windowGroup.windowLabel} className="mb-4">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#6E6E6E]">
                {windowGroup.windowLabel}
              </h2>
              {windowGroup.stores.map(storeGroup => (
                <div key={storeGroup.storeName} className="mb-3">
                  <h3 className="mb-1 text-sm font-semibold text-[#333333]">
                    {storeGroup.storeName}
                  </h3>
                  {storeGroup.tasks.map(task => (
                    <TaskCard key={task.id} task={task} showStoreName={false} showDeliveryWindow={false} />
                  ))}
                </div>
              ))}
            </div>
          ))
        : visibleTasks.map(task => <TaskCard key={task.id} task={task} />)}
    </div>
  );
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run components/TaskListScreen.test.tsx`
Expected: PASS (4 tests).

- [ ] **Step 6: Run the full test suite**

Run: `npm test`
Expected: All tests across the project PASS.

- [ ] **Step 7: Commit**

```bash
git add components/TaskListScreen.tsx components/TaskListScreen.test.tsx lib/mockData.ts
git commit -m "TaskListScreen: group jastip tasks by delivery window then store"
```

---

### Task 7: Regression test — `RiwayatScreen` still shows store name

**Files:**
- Modify: `components/RiwayatScreen.test.tsx`

No source change is expected here: `RiwayatScreen` calls `<TaskCard task={task} />` without `showStoreName`, which defaults to `true` (Task 4), so store names should already show correctly. This task locks that behavior in with an explicit test so a future change to the default can't silently break Riwayat.

**Interfaces:**
- Consumes: `TaskCard`'s `showStoreName` default from Task 4. No new interfaces produced.

- [ ] **Step 1: Write the test**

Add to `components/RiwayatScreen.test.tsx` (inside the existing `describe('RiwayatScreen', ...)` block):

```tsx
  it('shows the store name for each task (no grouping sub-headers in riwayat)', () => {
    render(
      <TaskProvider>
        <RiwayatScreen />
      </TaskProvider>,
    );

    expect(screen.getByText('Warung Bu Tini')).toBeInTheDocument();
    expect(screen.getByText('Etalase Minimarket')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test**

Run: `npx vitest run components/RiwayatScreen.test.tsx`
Expected: PASS (3 tests) — confirms the behavior already holds with no source change needed.

- [ ] **Step 3: Commit**

```bash
git add components/RiwayatScreen.test.tsx
git commit -m "Add regression test: RiwayatScreen keeps showing store names"
```

---

## Final verification

- [ ] Run `npm test` from `simulation/localshop-tasks/` — all tests pass.
- [ ] Run `npm run dev` and manually check in the browser:
  - Tab **Menunggu Konfirmasi** under Tugas Jastip shows two window sections (`06:00 – 09:00 WIB`, `11:00 – 13:00 WIB`), the first with a "Warung Bu Tini" sub-header holding 2 cards.
  - Cards inside window sections don't repeat the store name; Riwayat and Tugas Etalase cards still show it.
  - Opening a jastip task detail shows its delivery window and full item list (not just a count).
  - Etalase task list and detail show no delivery window anywhere.
