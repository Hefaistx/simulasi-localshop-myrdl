import { describe, expect, it } from 'vitest';
import {
  formatDeliveryDateShort,
  formatDeliveryWindow,
  formatItemPreview,
  formatRupiah,
} from './format';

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

describe('formatDeliveryDateShort', () => {
  it('formats an ISO date as "D Mon" in Indonesian', () => {
    expect(formatDeliveryDateShort('2026-08-12')).toBe('12 Agu');
  });

  it('does not zero-pad the day', () => {
    expect(formatDeliveryDateShort('2026-08-05')).toBe('5 Agu');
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
