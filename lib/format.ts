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
