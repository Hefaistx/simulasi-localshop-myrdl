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
  items: { name: string; quantity: number }[];
  totalAmount: number;
  status: TaskStatus;
  proofPhotoUrl: string | null;
  createdAt: string;
  deliveryWindow: { start: string; end: string } | null;
  deliveryDate: string | null;
}
