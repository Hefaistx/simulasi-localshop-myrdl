export function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function formatDeliveryWindow(start: string, end: string): string {
  return `${start} – ${end} WIB`;
}

const MONTHS_ID_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatDeliveryDateShort(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  return `${Number(day)} ${MONTHS_ID_SHORT[Number(month) - 1]}`;
}

// Local (not UTC) date, offset from "today" by `offsetDays` — used so mock
// delivery dates always line up with whatever day the simulation is actually
// run on, instead of being pinned to a fixed calendar date.
export function isoDateFromToday(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

export function calculateItemsTotal(
  items: { quantity: number; unitPrice: number; fulfilled: boolean }[],
): number {
  return items
    .filter(item => item.fulfilled)
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}
