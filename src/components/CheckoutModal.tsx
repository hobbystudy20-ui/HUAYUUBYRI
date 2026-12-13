import React, { useState } from 'react';
import { X, Store, Truck, ShieldAlert, LogIn, CheckCircle2 } from 'lucide-react';
import { CartItem, DeliveryMethod, StoreSettings } from '../types/store';
import { formatRupiah } from '../utils/format';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  initialNote: string;
  storeSettings: StoreSettings;
  user: { uid: string; name: string; email: string } | null;
  defaultName: string;
  defaultWhatsapp: string;
  defaultAddress: string;
  onClose: () => void;
  onGoogleLogin: () => Promise<void>;
  onSubmitOrder: (payload: {
    customerName: string;
    customerWhatsapp: string;
    deliveryMethod: DeliveryMethod;
    shippingAddress: string;
    notes: string;
  }) => Promise<{ orderNumber: string; storageSource: 'cloud' | 'local' }>;
  onOrderSuccess: (orderNumber: string, storageSource: 'cloud' | 'local') => void;
}

export function CheckoutModal({
  isOpen,
  items,
  initialNote,
  storeSettings,
  user,
  defaultName,
  defaultWhatsapp,
  defaultAddress,
  onClose,
  onGoogleLogin,
  onSubmitOrder,
  onOrderSuccess,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerWhatsapp, setCustomerWhatsapp] = useState(defaultWhatsapp);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup_jebres');
  const [shippingAddress, setShippingAddress] = useState(defaultAddress);
  const [notes, setNotes] = useState(initialNote);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const productSubtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Mohon masukkan nama lengkap Anda.');
      return;
    }
    if (customerWhatsapp.trim().length < 8) {
      setErrorMsg('Mohon masukkan nomor WhatsApp aktif yang valid.');
      return;
    }
    if (deliveryMethod !== 'pickup_jebres' && shippingAddress.trim().length < 10) {
      setErrorMsg('Mohon isi alamat lengkap pengiriman untuk konfirmasi jarak atau kurir.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmitOrder({
        customerName: customerName.trim(),
        customerWhatsapp: customerWhatsapp.trim(),
        deliveryMethod,
        shippingAddress: deliveryMethod === 'pickup_jebres' ? '' : shippingAddress.trim(),
        notes: notes.trim(),
      });
      onOrderSuccess(result.orderNumber, result.storageSource);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat pesanan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3a1622]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Halaman Checkout RieByYou"
    >
      <div className="bg-[#fffafb] w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto shadow-2xl border border-pink-100">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-5 py-4 border-b border-pink-100 flex items-center justify-between">
          <div>
            <h2 className="text-base md:text-lg font-bold text-[#5b2a3b]">Checkout Pesanan</h2>
            <p className="text-xs text-[#8a5d6c]">
              Lengkapi data penerima dan pilih metode penerimaan pesanan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup checkout"
            className="w-9 h-9 rounded-full bg-pink-50 hover:bg-pink-100 text-[#8c3f56] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-5">
          {/* Cloud login reminder if guest */}
          {!user && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-amber-900">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Masuk dengan Google agar pesanan tersimpan permanen di akun Anda & dapat dipantau oleh admin. Tanpa masuk, pesanan hanya tersimpan sementara di browser perangkat ini.
                </span>
              </div>
              <button
                type="button"
                onClick={onGoogleLogin}
                className="px-3.5 py-2 rounded-full bg-white border border-amber-300 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-amber-100 shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk Google</span>
              </button>
            </div>
          )}

          {/* Customer Contact */}
          <div className="bg-white rounded-2xl p-4 border border-pink-100 space-y-3">
            <h3 className="text-xs font-bold text-[#5b2a3b]">1. Data Pemesan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama penerima"
                  className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm text-[#4b2431] focus:outline-none focus:ring-2 focus:ring-[#e07693]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                  Nomor WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm text-[#4b2431] focus:outline-none focus:ring-2 focus:ring-[#e07693]"
                />
              </div>
            </div>
          </div>

          {/* Delivery Method: Pickup Jebres, Diantar Maks 2km, atau Jasa Online Luar */}
          <div className="bg-white rounded-2xl p-4 border border-pink-100 space-y-3">
            <h3 className="text-xs font-bold text-[#5b2a3b]">2. Metode Penerimaan Pesanan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setDeliveryMethod('pickup_jebres')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  deliveryMethod === 'pickup_jebres'
                    ? 'border-[#dc6e8d] bg-pink-50/70 ring-1 ring-[#dc6e8d]'
                    : 'border-pink-200 hover:bg-pink-50/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5b2a3b]">
                    <Store className="w-4 h-4 text-[#c85a79] shrink-0" />
                    <span>Ambil Sendiri</span>
                  </span>
                  {deliveryMethod === 'pickup_jebres' && (
                    <CheckCircle2 className="w-4 h-4 text-[#c85a79] shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-[#7c5260] mt-1 leading-relaxed">
                  Jebres, Surakarta · Tanpa ongkos kirim.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('local_delivery_2km')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  deliveryMethod === 'local_delivery_2km'
                    ? 'border-[#dc6e8d] bg-pink-50/70 ring-1 ring-[#dc6e8d]'
                    : 'border-pink-200 hover:bg-pink-50/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5b2a3b]">
                    <Truck className="w-4 h-4 text-[#c85a79] shrink-0" />
                    <span>Diantar (Maks. 2 km)</span>
                  </span>
                  {deliveryMethod === 'local_delivery_2km' && (
                    <CheckCircle2 className="w-4 h-4 text-[#c85a79] shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-[#7c5260] mt-1 leading-relaxed">
                  Diantar langsung area maks. 2 km dari Jebres.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('external_courier')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  deliveryMethod === 'external_courier'
                    ? 'border-[#dc6e8d] bg-pink-50/70 ring-1 ring-[#dc6e8d]'
                    : 'border-pink-200 hover:bg-pink-50/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5b2a3b]">
                    <Truck className="w-4 h-4 text-[#c85a79] shrink-0" />
                    <span>Jasa Online Luar</span>
                  </span>
                  {deliveryMethod === 'external_courier' && (
                    <CheckCircle2 className="w-4 h-4 text-[#c85a79] shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-[#7c5260] mt-1 leading-relaxed">
                  Pakai jasa kirim online dari luar sesuai konfirmasi.
                </p>
              </button>
            </div>

            {deliveryMethod === 'pickup_jebres' ? (
              <div className="rounded-xl bg-pink-50/70 border border-pink-100 p-3 text-xs text-[#6e3347] space-y-1">
                <p className="font-semibold">Lokasi Pengambilan: {storeSettings.pickupAddress}</p>
                <p>Jam Layanan: {storeSettings.pickupHours}</p>
                <p className="text-[11px] text-[#8a5d6c]">
                  Pelanggan dapat mengambil pesanan setelah admin mengonfirmasi pesanan siap dan jadwal pengambilan disepakati bersama admin.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    {deliveryMethod === 'local_delivery_2km'
                      ? 'Alamat Lengkap Pengantaran (Maks. 2 km dari Jebres) *'
                      : 'Alamat Lengkap & Info Jasa Pengiriman Online Pilihan *'}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder={
                      deliveryMethod === 'local_delivery_2km'
                        ? 'Jalan, nomor rumah, RT/RW, kelurahan, dan patokan (area maksimal 2 km dari Jebres)...'
                        : 'Alamat lengkap tujuan + nama jasa pengiriman online / ekspedisi luar yang ingin digunakan...'
                    }
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm text-[#4b2431] focus:outline-none focus:ring-2 focus:ring-[#e07693]"
                  />
                </div>
                <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 text-[11px] text-amber-900 leading-relaxed">
                  <strong>Ketentuan Pengiriman:</strong>{' '}
                  {deliveryMethod === 'local_delivery_2km'
                    ? 'Pengantaran langsung hanya melayani jarak maksimal 2 km dari lokasi toko di Jebres, Surakarta. Jadwal dan biaya antar (jika ada) dikonfirmasi admin.'
                    : storeSettings.deliveryNotes}
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="bg-white rounded-2xl p-4 border border-pink-100">
            <label className="block text-xs font-semibold text-[#6e3347] mb-1">
              Catatan Tambahan untuk Admin
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tanggal acara, permintaan khusus, atau info patokan..."
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm text-[#4b2431] focus:outline-none focus:ring-2 focus:ring-[#e07693]"
            />
          </div>

          {/* Ringkasan Harga Terpisah */}
          <div className="bg-white rounded-2xl p-4 border border-pink-100 space-y-2">
            <h3 className="text-xs font-bold text-[#5b2a3b] mb-2">3. Ringkasan Biaya (Terpisah)</h3>
            <div className="space-y-1.5 text-xs text-[#6e3347]">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="truncate">
                    {item.productName} ({item.selectedColor}) × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatRupiah(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-pink-100 pt-2.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7c5260]">Harga Produk</span>
                <span className="font-bold text-[#4b2431] tabular-nums">
                  {formatRupiah(productSubtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7c5260]">Ongkos Kirim / Antar</span>
                <span className="font-semibold text-[#8c3f56]">
                  {deliveryMethod === 'pickup_jebres'
                    ? 'Rp0 (Ambil Sendiri di Jebres)'
                    : deliveryMethod === 'local_delivery_2km'
                    ? 'Dikonfirmasi Admin (Maks. 2 km)'
                    : 'Dikonfirmasi / Jasa Online Luar'}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-pink-100 text-sm">
                <span className="font-bold text-[#5b2a3b]">Total Sementara Produk</span>
                <span className="font-bold text-[#b83b5e] tabular-nums">
                  {formatRupiah(productSubtotal)}
                </span>
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-5 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] disabled:opacity-60 text-white text-sm font-bold shadow-md transition-colors"
          >
            {submitting ? 'Memproses Pesanan...' : 'Buat Pesanan Sekarang'}
          </button>
        </form>
      </div>
    </div>
  );
}
