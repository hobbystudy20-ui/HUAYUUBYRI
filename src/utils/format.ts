import { DeliveryMethod, OrderStatus, PriceType, Product } from '../types/store';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(amount || 0)));
}

export function formatProductPriceLabel(product: Pick<Product, 'priceType' | 'price'>): string {
  if (product.priceType === 'quote_only' || product.price <= 0) {
    return 'Hubungi Admin untuk Penawaran Harga';
  }
  if (product.priceType === 'starting_from') {
    return `Mulai dari ${formatRupiah(product.price)}`;
  }
  return formatRupiah(product.price);
}

export function formatShortPriceTag(priceType: PriceType, price: number): string {
  if (priceType === 'quote_only' || price <= 0) {
    return 'Penawaran Admin';
  }
  if (priceType === 'starting_from') {
    return `Mulai dari ${formatRupiah(price)}`;
  }
  return formatRupiah(price);
}

export function buildWhatsappUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function generateOrderNumber(prefix: 'RBY' | 'RBY-CST'): string {
  const now = new Date();
  const yr = String(now.getFullYear()).slice(-2);
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const dy = String(now.getDate()).padStart(2, '0');
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${yr}${mo}${dy}-${rnd}`;
}

export function sanitizeFirestoreId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
}

export function getStatusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case 'Pesanan Masuk':
    case 'Menunggu Konfirmasi Admin':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Menunggu Persetujuan Harga':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'Menunggu Pembayaran':
      return 'bg-orange-50 text-orange-800 border-orange-200';
    case 'Sedang Diproses':
    case 'Pemeriksaan Produk':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Siap Diambil atau Dikirim':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'Selesai':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Dibatalkan':
      return 'bg-stone-100 text-stone-600 border-stone-200';
  }
}

export function formatDeliveryMethodLabel(method: DeliveryMethod | string): string {
  switch (method) {
    case 'pickup_jebres':
      return 'Ambil Sendiri (Jebres, Surakarta)';
    case 'local_delivery_2km':
      return 'Diantar Langsung (Maks. 2 km)';
    case 'external_courier':
      return 'Jasa Pengiriman Online dari Luar';
    default:
      return 'Ambil Sendiri (Jebres, Surakarta)';
  }
}

export async function uploadMediaFile(
  file: File,
  kind: 'hero-video' | 'product-photo' | 'custom-ref'
): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-File-Name': encodeURIComponent(file.name),
      'X-Upload-Kind': kind,
    },
    body: arrayBuffer,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Gagal mengunggah file ke server.');
  }

  const result = await res.json();
  return result.url as string;
}
