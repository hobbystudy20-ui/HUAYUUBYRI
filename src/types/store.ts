export type ProductCategory =
  | 'Hiasan Hijab Wisuda'
  | 'Hiasan Hijab Lamaran'
  | 'Hiasan Hijab Akad dan Pernikahan'
  | 'Hiasan Hijab Bridesmaid'
  | 'Hiasan Hijab Photoshoot'
  | 'Hiasan Hijab Acara Formal'
  | 'Pesanan Custom';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Hiasan Hijab Wisuda',
  'Hiasan Hijab Lamaran',
  'Hiasan Hijab Akad dan Pernikahan',
  'Hiasan Hijab Bridesmaid',
  'Hiasan Hijab Photoshoot',
  'Hiasan Hijab Acara Formal',
  'Pesanan Custom',
];

export type OrderStatus =
  | 'Pesanan Masuk'
  | 'Menunggu Konfirmasi Admin'
  | 'Menunggu Persetujuan Harga'
  | 'Menunggu Pembayaran'
  | 'Sedang Diproses'
  | 'Pemeriksaan Produk'
  | 'Siap Diambil atau Dikirim'
  | 'Selesai'
  | 'Dibatalkan';

export const ORDER_STATUS_LIST: OrderStatus[] = [
  'Pesanan Masuk',
  'Menunggu Konfirmasi Admin',
  'Menunggu Persetujuan Harga',
  'Menunggu Pembayaran',
  'Sedang Diproses',
  'Pemeriksaan Produk',
  'Siap Diambil atau Dikirim',
  'Selesai',
  'Dibatalkan',
];

export type DeliveryMethod = 'pickup_jebres' | 'local_delivery_2km' | 'external_courier';
export type PriceType = 'fixed' | 'starting_from' | 'quote_only';

export type ArtworkKey =
  | 'lily-wisuda'
  | 'mawar-lamaran'
  | 'babybreath-akad'
  | 'pastel-bridesmaid'
  | 'anggrek-photoshoot'
  | 'sirkam-formal'
  | 'melati-akad'
  | 'custom-eksklusif';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  priceType: PriceType;
  price: number;
  colors: string[];
  sizes: string[];
  stock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  imageUrl?: string;
  artworkKey?: ArtworkKey | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  priceType: PriceType;
  unitPrice: number;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
  imageUrl?: string;
  artworkKey?: string;
}

export interface OrderItemPayload {
  productId: string;
  productName: string;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  customerWhatsapp: string;
  deliveryMethod: DeliveryMethod;
  shippingAddress?: string;
  notes?: string;
  items: OrderItemPayload[];
  productSubtotal: number;
  shippingCost: number;
  shippingConfirmed: boolean;
  totalAmount: number;
  status: OrderStatus;
  pickupSchedule?: string;
  adminNote?: string;
  storageSource: 'cloud' | 'local';
  createdAtIso: string;
  updatedAtIso: string;
}

export interface CustomOrder {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  customerWhatsapp: string;
  eventType: string;
  eventDate: string;
  hijabOutfitColor: string;
  flowerColor: string;
  flowerType: string;
  arrangementSize: string;
  modelStyle: string;
  foliageAccents?: string;
  attachmentType: string;
  budgetRange?: string;
  additionalNotes?: string;
  referenceImages: string[];
  deliveryMethod: DeliveryMethod;
  shippingAddress?: string;
  quotedPrice: number;
  shippingCost: number;
  priceQuoteNote?: string;
  customerApprovedQuote: boolean;
  status: OrderStatus;
  storageSource: 'cloud' | 'local';
  createdAtIso: string;
  updatedAtIso: string;
}

export interface CustomerProfile {
  uid: string;
  name: string;
  email: string;
  whatsapp: string;
  address: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  location: string;
  whatsappNumber: string;
  heroVideoUrl: string;
  heroVideoTitle: string;
  promoBannerText: string;
  pickupAddress: string;
  pickupHours: string;
  deliveryNotes: string;
}

export type ActivePage =
  | 'beranda'
  | 'katalog'
  | 'custom'
  | 'cara-pesan'
  | 'tentang'
  | 'kontak'
  | 'akun'
  | 'admin';
