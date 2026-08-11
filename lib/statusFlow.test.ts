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
