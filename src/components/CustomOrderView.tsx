import React, { useState } from 'react';
import {
  Sparkles,
  Upload,
  CheckCircle2,
  Store,
  Truck,
  ShieldAlert,
  LogIn,
  X,
  Info,
} from 'lucide-react';
import { DeliveryMethod, StoreSettings } from '../types/store';
import { uploadMediaFile } from '../utils/format';

interface CustomOrderViewProps {
  storeSettings: StoreSettings;
  user: { uid: string; name: string; email: string } | null;
  defaultName: string;
  defaultWhatsapp: string;
  defaultAddress: string;
  prefillFlower?: string;
  onGoogleLogin: () => Promise<void>;
  onSubmitCustomOrder: (payload: {
    customerName: string;
    customerWhatsapp: string;
    eventType: string;
    eventDate: string;
    hijabOutfitColor: string;
    flowerColor: string;
    flowerType: string;
    arrangementSize: string;
    modelStyle: string;
    foliageAccents: string;
    attachmentType: string;
    budgetRange: string;
    additionalNotes: string;
    referenceImages: string[];
    deliveryMethod: DeliveryMethod;
    shippingAddress: string;
  }) => Promise<{ orderNumber: string; storageSource: 'cloud' | 'local' }>;
  onSuccessNavigate: (orderNumber: string, storageSource: 'cloud' | 'local') => void;
}

const REFERENCE_SLOTS = [
  { key: 'pinterest', label: 'Foto Inspirasi Pinterest' },
  { key: 'hijab', label: 'Foto Hijab' },
  { key: 'busana', label: 'Foto Pakaian / Busana Acara' },
  { key: 'model', label: 'Referensi Model yang Diinginkan' },
] as const;

export function CustomOrderView({
  storeSettings,
  user,
  defaultName,
  defaultWhatsapp,
  defaultAddress,
  prefillFlower,
  onGoogleLogin,
  onSubmitCustomOrder,
  onSuccessNavigate,
}: CustomOrderViewProps) {
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerWhatsapp, setCustomerWhatsapp] = useState(defaultWhatsapp);
  const [eventType, setEventType] = useState('Lamaran');
  const [eventDate, setEventDate] = useState('');
  const [hijabOutfitColor, setHijabOutfitColor] = useState('');
  const [flowerColor, setFlowerColor] = useState('');
  const [flowerType, setFlowerType] = useState(prefillFlower || '');
  const [arrangementSize, setArrangementSize] = useState('Medium (15–18 cm)');
  const [modelStyle, setModelStyle] = useState('Menjuntai Samping / Side Swept');
  const [foliageAccents, setFoliageAccents] = useState('Daun hijau lembut + mutiara');
  const [attachmentType, setAttachmentType] = useState('Sirkam & Peniti Pengaman Hijab');
  const [budgetRange, setBudgetRange] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup_jebres');
  const [shippingAddress, setShippingAddress] = useState(defaultAddress);

  const [slotUrls, setSlotUrls] = useState<Record<string, string>>({});
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleUploadSlot = async (slotKey: string, file?: File | null) => {
    if (!file) return;
    setErrorMsg('');
    setUploadingSlot(slotKey);
    try {
      const url = await uploadMediaFile(file, 'custom-ref');
      setSlotUrls((prev) => ({ ...prev, [slotKey]: url }));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal mengunggah foto referensi.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2 || customerWhatsapp.trim().length < 8) {
      setErrorMsg('Mohon lengkapi nama dan nomor WhatsApp aktif Anda.');
      return;
    }
    if (!eventDate.trim() || !hijabOutfitColor.trim() || !flowerColor.trim() || !flowerType.trim()) {
      setErrorMsg('Mohon lengkapi tanggal acara, warna hijab/pakaian, warna bunga, dan jenis bunga.');
      return;
    }
    if (deliveryMethod !== 'pickup_jebres' && shippingAddress.trim().length < 10) {
      setErrorMsg('Mohon isi alamat lengkap pengiriman atau pengantaran.');
      return;
    }

    const referenceImages = Object.values(slotUrls).filter(Boolean).slice(0, 4);

    setSubmitting(true);
    try {
      const res = await onSubmitCustomOrder({
        customerName: customerName.trim(),
        customerWhatsapp: customerWhatsapp.trim(),
        eventType: eventType.trim(),
        eventDate: eventDate.trim(),
        hijabOutfitColor: hijabOutfitColor.trim(),
        flowerColor: flowerColor.trim(),
        flowerType: flowerType.trim(),
        arrangementSize: arrangementSize.trim(),
        modelStyle: modelStyle.trim(),
        foliageAccents: foliageAccents.trim(),
        attachmentType: attachmentType.trim(),
        budgetRange: budgetRange.trim(),
        additionalNotes: additionalNotes.trim(),
        referenceImages,
        deliveryMethod,
        shippingAddress: deliveryMethod === 'pickup_jebres' ? '' : shippingAddress.trim(),
      });
      onSuccessNavigate(res.orderNumber, res.storageSource);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengirim permintaan custom.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-10">
      {/* Intro Banner */}
      <div className="bg-white/95 rounded-3xl p-5 md:p-7 border border-pink-100 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-pink-50 border border-pink-200 flex items-center justify-center text-[#c85a79] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-[#6d2d42]">
              Formulir Pemesanan Hiasan Bunga Hijab Custom
            </h1>
            <p className="text-xs md:text-sm text-[#7c5260] mt-1 leading-relaxed">
              Rancang hiasan bunga tiga dimensi sesuai warna busana, tema acara, dan model impianmu.
            </p>
          </div>
        </div>

        {/* Transparansi alur penawaran harga */}
        <div className="mt-4 rounded-2xl bg-[#fdf2f6] border border-pink-200/80 p-3.5 flex items-start gap-2.5 text-xs text-[#6e3347]">
          <Info className="w-4 h-4 text-[#c85a79] shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Alur Pesanan Custom:</strong> Setelah formulir dikirim, admin akan meninjau desain dan bahan bunga, lalu menentukan harga secara manual dan mengirim penawaran kepada Anda. Pesanan baru diproses setelah Anda <strong>menyetujui penawaran harga</strong>.
          </div>
        </div>

        {!user && (
          <div className="mt-3 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2 text-xs text-amber-900">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Masuk dengan Google agar permintaan custom tersimpan di cloud dan penawaran harga admin bisa langsung Anda setujui dari halaman Akun.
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
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Data Pemesan & Acara */}
        <div className="bg-white/95 rounded-2xl p-5 border border-pink-100 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#5b2a3b]">1. Informasi Pemesan & Acara</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">Nama *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama lengkap"
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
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
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Keperluan Acara *
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              >
                <option value="Wisuda">Wisuda</option>
                <option value="Lamaran">Lamaran</option>
                <option value="Akad dan Pernikahan">Akad dan Pernikahan</option>
                <option value="Bridesmaid">Bridesmaid</option>
                <option value="Photoshoot">Photoshoot</option>
                <option value="Acara Formal">Acara Formal / Kondangan</option>
                <option value="Lainnya">Acara Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Tanggal Acara *
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
            </div>
          </div>
        </div>

        {/* 2. Detail Desain Bunga */}
        <div className="bg-white/95 rounded-2xl p-5 border border-pink-100 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#5b2a3b]">2. Detail Rangkaian Bunga</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Warna Hijab atau Pakaian *
              </label>
              <input
                type="text"
                required
                value={hijabOutfitColor}
                onChange={(e) => setHijabOutfitColor(e.target.value)}
                placeholder="Contoh: Kebaya dusty pink, hijab ivory"
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Warna Bunga yang Diinginkan *
              </label>
              <input
                type="text"
                required
                value={flowerColor}
                onChange={(e) => setFlowerColor(e.target.value)}
                placeholder="Contoh: Pink pastel, putih gading, soft peach"
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Jenis Bunga *
              </label>
              <input
                type="text"
                required
                value={flowerType}
                onChange={(e) => setFlowerType(e.target.value)}
                placeholder="Contoh: Lily, mawar, baby breath, anggrek, melati"
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Ukuran Rangkaian *
              </label>
              <select
                value={arrangementSize}
                onChange={(e) => setArrangementSize(e.target.value)}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              >
                <option value="Mini Manis (8–11 cm)">Mini Manis (8–11 cm)</option>
                <option value="Standar (12–14 cm)">Standar (12–14 cm)</option>
                <option value="Medium (15–18 cm)">Medium (15–18 cm)</option>
                <option value="Besar / Mahkota (20–26 cm)">Besar / Mahkota (20–26 cm)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Model dan Susunan Bunga *
              </label>
              <select
                value={modelStyle}
                onChange={(e) => setModelStyle(e.target.value)}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              >
                <option value="Menjuntai Samping / Side Swept">Menjuntai Samping / Side Swept</option>
                <option value="Mahkota / Headband Atas">Mahkota / Headband Atas</option>
                <option value="Klaster Kecil di Belakang / Sanggul Hijab">
                  Klaster Kecil di Belakang / Sanggul Hijab
                </option>
                <option value="Rangkaian Melingkar Setengah Lingkaran">
                  Rangkaian Melingkar Setengah Lingkaran
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Pilihan Daun dan Bunga Pelengkap
              </label>
              <input
                type="text"
                value={foliageAccents}
                onChange={(e) => setFoliageAccents(e.target.value)}
                placeholder="Contoh: Daun eucalyptus, baby breath, mutiara"
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Jenis Aksesori atau Pengait *
              </label>
              <select
                value={attachmentType}
                onChange={(e) => setAttachmentType(e.target.value)}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              >
                <option value="Sirkam & Peniti Pengaman Hijab">
                  Sirkam & Peniti Pengaman Hijab
                </option>
                <option value="Jepit Buaya / Alligator Clip">Jepit Buaya / Alligator Clip</option>
                <option value="Bando / Headband Lentur">Bando / Headband Lentur</option>
                <option value="Bros Jarum Premium">Bros Jarum Premium</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Perkiraan Anggaran (Opsional)
              </label>
              <input
                type="text"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                placeholder="Contoh: Rp100.000 – Rp150.000"
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6e3347] mb-1">
              Catatan Tambahan
            </label>
            <textarea
              rows={3}
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Tuliskan permintaan detail, misalnya posisi bunga di sisi kanan hijab, tema busana, atau kebutuhan khusus lainnya..."
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
            />
          </div>
        </div>

        {/* 3. Unggah Foto Referensi */}
        <div className="bg-white/95 rounded-2xl p-5 border border-pink-100 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-[#5b2a3b]">
            3. Unggah Foto Referensi (Opsional, Maksimal 4 Foto)
          </h2>
          <p className="text-xs text-[#7c5260]">
            Unggah foto inspirasi Pinterest, warna hijab, pakaian acara, atau contoh model agar admin lebih mudah menyesuaikan warna & susunan bunga.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {REFERENCE_SLOTS.map((slot) => {
              const url = slotUrls[slot.key];
              const isUploading = uploadingSlot === slot.key;
              return (
                <div
                  key={slot.key}
                  className="rounded-2xl border border-dashed border-pink-300 bg-pink-50/40 p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#5b2a3b] truncate">{slot.label}</p>
                    {url ? (
                      <div className="mt-1.5 flex items-center gap-2">
                        <img
                          src={url}
                          alt={slot.label}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-lg object-cover border border-pink-200"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSlotUrls((prev) => {
                              const copy = { ...prev };
                              delete copy[slot.key];
                              return copy;
                            })
                          }
                          className="text-[11px] text-rose-600 hover:underline inline-flex items-center gap-0.5"
                        >
                          <X className="w-3 h-3" /> Hapus
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-[#8a5d6c] mt-0.5">
                        {isUploading ? 'Mengunggah foto...' : 'Format JPG, PNG, WEBP'}
                      </p>
                    )}
                  </div>

                  <label className="cursor-pointer px-3 py-2 rounded-full bg-white hover:bg-pink-50 border border-pink-200 text-xs font-semibold text-[#8c3f56] inline-flex items-center gap-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{url ? 'Ganti' : 'Unggah'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleUploadSlot(slot.key, e.target.files?.[0])}
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Metode Penerimaan */}
        <div className="bg-white/95 rounded-2xl p-5 border border-pink-100 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-[#5b2a3b]">4. Rencana Pengambilan / Pengiriman</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setDeliveryMethod('pickup_jebres')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                deliveryMethod === 'pickup_jebres'
                  ? 'border-[#dc6e8d] bg-pink-50/70 ring-1 ring-[#dc6e8d]'
                  : 'border-pink-200 hover:bg-pink-50/30'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5b2a3b]">
                  <Store className="w-4 h-4 text-[#c85a79] shrink-0" />
                  <span>Ambil Sendiri (Jebres)</span>
                </span>
                {deliveryMethod === 'pickup_jebres' && (
                  <CheckCircle2 className="w-4 h-4 text-[#c85a79] shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-[#7c5260] mt-1">
                Jadwal pengambilan dikonfirmasi setelah pesanan selesai dirangkai.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDeliveryMethod('local_delivery_2km')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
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
              <p className="text-[11px] text-[#7c5260] mt-1">
                Diantar langsung khusus jarak maksimal 2 km dari Jebres.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDeliveryMethod('external_courier')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                deliveryMethod === 'external_courier'
                  ? 'border-[#dc6e8d] bg-pink-50/70 ring-1 ring-[#dc6e8d]'
                  : 'border-pink-200 hover:bg-pink-50/30'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5b2a3b]">
                  <Truck className="w-4 h-4 text-[#c85a79] shrink-0" />
                  <span>Jasa Online dari Luar</span>
                </span>
                {deliveryMethod === 'external_courier' && (
                  <CheckCircle2 className="w-4 h-4 text-[#c85a79] shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-[#7c5260] mt-1">
                Menggunakan jasa pengiriman online dari luar sesuai konfirmasi admin.
              </p>
            </button>
          </div>

          {deliveryMethod !== 'pickup_jebres' && (
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                {deliveryMethod === 'local_delivery_2km'
                  ? 'Alamat Lengkap Pengantaran (Maks. Jarak 2 km dari Jebres) *'
                  : 'Alamat Lengkap & Jasa Pengiriman Online yang Dipilih *'}
              </label>
              <textarea
                rows={2}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder={
                  deliveryMethod === 'local_delivery_2km'
                    ? 'Tuliskan alamat lengkap dan patokan (jarak maksimal 2 km dari Jebres)...'
                    : 'Tuliskan alamat lengkap tujuan dan jasa kirim online dari luar yang diinginkan...'
                }
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              />
              <p className="text-[11px] text-[#8a5d6c] mt-1">
                {storeSettings.deliveryNotes}
              </p>
            </div>
          )}
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || uploadingSlot !== null}
          className="w-full py-3.5 px-6 rounded-full bg-[#8c445a] hover:bg-[#733246] disabled:opacity-60 text-white text-sm font-bold shadow-md transition-colors"
        >
          {submitting
            ? 'Mengirim Permintaan Custom...'
            : 'Kirim Permintaan Custom ke Admin untuk Penawaran Harga'}
        </button>
      </form>
    </div>
  );
}
