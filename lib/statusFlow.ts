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
  confirmed: 'Menunggu Konfirmasi',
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
