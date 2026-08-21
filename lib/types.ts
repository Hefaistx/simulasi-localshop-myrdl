export type Role = 'runner' | 'hk';

export type JastipStatus =
  | 'menunggu_konfirmasi'
  | 'sedang_disiapkan'
  | 'proses_pengiriman'
  | 'terkirim';

export type EtalaseStatus = 'confirmed' | 'delivered';

// Status pengiriman — murni eksekusi teknis runner/HK, linear (tidak ada
// cabang seperti pembatalan; itu urusan OrderStatus).
export type TaskStatus = JastipStatus | EtalaseStatus;

export type PaymentStatus = 'pending' | 'paid' | 'expired' | 'refunded' | 'partially_refunded';

// Status pesanan — level bisnis/order, terpisah dari status pengiriman.
// Selalu ada value dari awal (tidak pernah null), mirip pola Reservation.status
// di dparagon-new. 'diproses' adalah payung buat apapun yang sedang terjadi di
// TaskStatus; detail tekniknya nggak perlu bocor ke level ini.
export type OrderStatus =
  | 'menunggu_pembayaran'
  | 'dikonfirmasi'
  | 'diproses'
  | 'selesai'
  | 'dibatalkan'
  | 'kadaluarsa';

export interface LocalShopTask {
  id: string;
  role: Role;
  orderCode: string;
  storeName: string;
  propertyName: string;
  roomNumber: string;
  guestName: string;
  items: { name: string; quantity: number; unitPrice: number; fulfilled: boolean }[];
  status: TaskStatus;
  proofPhotoUrl: string | null;
  createdAt: string;
  deliveryWindow: { start: string; end: string } | null;
  deliveryDate: string | null;
  storeAddress: string | null;
  storeMapsUrl: string | null;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  cancelReason: string | null;
}
