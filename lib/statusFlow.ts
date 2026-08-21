import { EtalaseStatus, JastipStatus, LocalShopTask, PaymentStatus, Role, TaskStatus } from './types';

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

// Delivery status ('menunggu_konfirmasi' dst.) + 'dibatalkan' — 'dibatalkan'
// sendiri bukan bagian dari TaskStatus (itu OrderStatus), tapi tetap perlu
// label/warna di sini karena StatusChip menampilkan gabungan keduanya lewat
// getDisplayStatus (lihat di bawah).
export type DisplayStatus = TaskStatus | 'dibatalkan';

export const STATUS_LABELS: Record<DisplayStatus, string> = {
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  sedang_disiapkan: 'Sedang Disiapkan',
  proses_pengiriman: 'Proses Pengiriman',
  terkirim: 'Terkirim',
  confirmed: 'Menunggu Konfirmasi',
  delivered: 'Terkirim',
  dibatalkan: 'Dibatalkan',
};

// Order hanya di-assign ke runner/HK setelah dibayar (lihat LocalShopOrder di
// dparagon-new — delivery_status cuma diisi kalau payment_status = paid), jadi
// task di app ini praktiknya selalu 'paid'. Label lain disediakan untuk
// kelengkapan/konsistensi dengan enum back office, bukan karena kepakai di sini.
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: 'Lunas',
  pending: 'Menunggu Bayar',
  expired: 'Kadaluarsa',
  refunded: 'Direfund',
  partially_refunded: 'Refund Sebagian',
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

// Pesanan yang dibatalkan (orderStatus, bukan status pengiriman) harus tetap
// kelihatan "berhenti" di StatusChip — tanpa nambah section/label "status
// pesanan" terpisah di UI, cuma satu chip yang sama menampilkan hasil gabungan.
export function getDisplayStatus(task: LocalShopTask): DisplayStatus {
  return task.orderStatus === 'dibatalkan' ? 'dibatalkan' : task.status;
}

export function isTaskDone(task: LocalShopTask): boolean {
  return task.orderStatus === 'dibatalkan' || isTerminal(task.role, task.status);
}
