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
