import React from 'react';
import { MapPin, Clock, MessageCircle, Store, Sparkles, Flower2, HeartHandshake } from 'lucide-react';
import { ActivePage, StoreSettings } from '../types/store';
import { buildWhatsappUrl } from '../utils/format';
import { RibbonBowIcon } from './BatikDecor';

export function HowToOrderView({
  storeSettings,
  onNavigate,
}: {
  storeSettings: StoreSettings;
  onNavigate: (page: ActivePage) => void;
}) {
  const readySteps = [
    {
      title: '1. Pilih Produk & Varian',
      desc: 'Jelajahi koleksi hiasan bunga siap beli, pilih warna dan ukuran yang sesuai hijabmu, lalu klik + Keranjang atau Beli Sekarang.',
    },
    {
      title: '2. Pilih Pengambilan atau Pengiriman',
      desc: 'Pilih Ambil Sendiri di Jebres, Diantar Langsung (maksimal jarak 2 km), atau Jasa Pengiriman Online dari Luar.',
    },
    {
      title: '3. Konfirmasi Admin & Pembayaran',
      desc: 'Admin mengonfirmasi ketersediaan produk, jadwal pengambilan/pengantaran, dan detail pengiriman bersama Anda.',
    },
    {
      title: '4. Pengambilan atau Pengiriman',
      desc: 'Setelah pemeriksaan produk selesai, pesanan siap diambil di Jebres, diantar (maks. 2 km), atau dikirim lewat jasa online pilihan Anda.',
    },
  ];

  const customSteps = [
    {
      title: '1. Isi Formulir Pemesanan Custom',
      desc: 'Lengkapi detail acara, warna busana, jenis bunga, ukuran, pengait, dan unggah foto inspirasi atau foto hijabmu.',
    },
    {
      title: '2. Peninjauan & Penawaran Harga Admin',
      desc: 'Admin menghitung kebutuhan bunga dan merancang estimasi biaya secara manual, lalu mengirim penawaran ke akun/WhatsApp Anda.',
    },
    {
      title: '3. Persetujuan Harga Pelanggan',
      desc: 'Pesanan custom tidak otomatis disetujui. Anda dapat meninjau harga produk dan ongkir terlebih dahulu sebelum menekan Setujui Harga.',
    },
    {
      title: '4. Perangkaian Bunga 3D & Pengambilan',
      desc: 'Setelah pembayaran, tim RieByYou merangkai pesanan custom dengan rapi, melakukan pemeriksaan kualitas, lalu siap diambil di Jebres.',
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white/95 rounded-3xl p-6 border border-pink-100 shadow-xs">
        <h1 className="text-xl md:text-2xl font-bold text-[#6d2d42]">Cara Pemesanan di RieByYou</h1>
        <p className="text-xs md:text-sm text-[#7c5260] mt-1">
          Panduan lengkap memesan hiasan bunga siap beli maupun desain custom di Surakarta.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#8c3f56] flex items-center gap-2">
              <Store className="w-4 h-4" />
              <span>Pesanan Produk Siap Beli</span>
            </h2>
            {readySteps.map((s) => (
              <div key={s.title} className="rounded-2xl bg-pink-50/50 border border-pink-100 p-3.5">
                <h3 className="text-xs font-bold text-[#5b2a3b]">{s.title}</h3>
                <p className="text-xs text-[#6e3347] mt-1 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#8c3f56] flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Pesanan Khusus (Custom)</span>
            </h2>
            {customSteps.map((s) => (
              <div key={s.title} className="rounded-2xl bg-[#fdf2f6] border border-pink-100 p-3.5">
                <h3 className="text-xs font-bold text-[#5b2a3b]">{s.title}</h3>
                <p className="text-xs text-[#6e3347] mt-1 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-pink-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#5f3644]">
          <div className="rounded-2xl bg-white border border-pink-200 p-4">
            <p className="font-bold text-[#5b2a3b] flex items-center gap-1.5">
              <Store className="w-4 h-4 text-[#c85a79]" />
              <span>Ambil Sendiri di Jebres, Surakarta</span>
            </p>
            <p className="mt-1.5">{storeSettings.pickupAddress}</p>
            <p className="mt-1 text-[#7c5260]">{storeSettings.pickupHours}</p>
          </div>
          <div className="rounded-2xl bg-white border border-pink-200 p-4">
            <p className="font-bold text-[#5b2a3b] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#c85a79]" />
              <span>Diantar Maks. 2 km atau Jasa Online Luar</span>
            </p>
            <p className="mt-1.5 leading-relaxed">{storeSettings.deliveryNotes}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="px-5 py-2.5 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] text-white text-xs font-semibold"
          >
            Lihat Katalog Produk
          </button>
          <button
            type="button"
            onClick={() => onNavigate('custom')}
            className="px-5 py-2.5 rounded-full bg-[#8c445a] hover:bg-[#733246] text-white text-xs font-semibold"
          >
            Mulai Pesan Custom
          </button>
        </div>
      </div>
    </div>
  );
}

export function AboutUsView({ storeSettings }: { storeSettings: StoreSettings }) {
  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white/95 rounded-3xl p-6 md:p-8 border border-pink-100 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <RibbonBowIcon className="w-12 h-8" />
          <div>
            <h1 className="font-script text-3xl md:text-4xl font-bold text-[#8c3f56]">
              Tentang RieByYou
            </h1>
            <p className="text-xs text-[#7c5260]">{storeSettings.location}</p>
          </div>
        </div>

        <p className="text-sm text-[#5b2a3b] leading-relaxed">
          <strong>RieByYou</strong> adalah atelier aksesori hiasan bunga untuk hijab yang berbasis di{' '}
          <strong>Jebres, Surakarta, Jawa Tengah</strong>. Setiap hiasan dirangkai dengan tangan menggunakan kelopak bunga tiga dimensi yang lembut, ringan, serta nyaman dikenakan di atas hijab untuk momen wisuda, lamaran, akad nikah, bridesmaid, photoshoot, hingga acara formal.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-pink-50/50 border border-pink-100 p-4">
            <Flower2 className="w-5 h-5 text-[#c85a79] mb-2" />
            <h2 className="text-xs font-bold text-[#5b2a3b]">Rangkaian Bunga 3D Detail</h2>
            <p className="text-xs text-[#6e3347] mt-1 leading-relaxed">
              Setiap kelopak dipilih dan disusun berlapis agar tampak manis dan anggun di foto maupun secara langsung.
            </p>
          </div>
          <div className="rounded-2xl bg-pink-50/50 border border-pink-100 p-4">
            <Sparkles className="w-5 h-5 text-[#c85a79] mb-2" />
            <h2 className="text-xs font-bold text-[#5b2a3b]">Menyesuaikan Warna Busana</h2>
            <p className="text-xs text-[#6e3347] mt-1 leading-relaxed">
              Melayani pesanan custom berdasarkan foto kebaya, gamis, hijab, dan inspirasi model pilihanmu.
            </p>
          </div>
          <div className="rounded-2xl bg-pink-50/50 border border-pink-100 p-4">
            <HeartHandshake className="w-5 h-5 text-[#c85a79] mb-2" />
            <h2 className="text-xs font-bold text-[#5b2a3b]">Pelayanan Hangat dari Solo</h2>
            <p className="text-xs text-[#6e3347] mt-1 leading-relaxed">
              Konsultasi langsung dengan admin dan pengambilan pesanan mudah di atelier kami di Jebres, Surakarta.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactView({ storeSettings }: { storeSettings: StoreSettings }) {
  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white/95 rounded-3xl p-6 md:p-8 border border-pink-100 shadow-xs space-y-5">
        <h1 className="text-xl md:text-2xl font-bold text-[#6d2d42]">Hubungi RieByYou</h1>
        <p className="text-xs md:text-sm text-[#7c5260]">
          Ada pertanyaan seputar stok, warna bunga, jadwal pengambilan di Jebres, atau konsultasi custom? Hubungi kami kapan saja.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-2xl bg-pink-50/50 border border-pink-100 p-4 space-y-2">
            <p className="font-bold text-[#5b2a3b] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#c85a79]" />
              <span>Alamat Atelier & Pengambilan</span>
            </p>
            <p className="text-[#6e3347]">{storeSettings.pickupAddress}</p>
            <p className="text-[#7c5260] flex items-center gap-1.5 pt-1">
              <Clock className="w-3.5 h-3.5 text-[#c85a79]" />
              <span>{storeSettings.pickupHours}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 flex flex-col justify-between gap-3">
            <div>
              <p className="font-bold text-emerald-900 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-700" />
                <span>WhatsApp Admin RieByYou</span>
              </p>
              <p className="text-emerald-800 mt-1">
                Konsultasi warna, ketersediaan produk, dan konfirmasi jadwal pengambilan langsung bersama admin.
              </p>
            </div>
            <a
              href={buildWhatsappUrl(
                storeSettings.whatsappNumber,
                'Halo Admin RieByYou, saya ingin konsultasi mengenai hiasan bunga hijab.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat Admin Sekarang</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Footer({
  storeSettings,
  onNavigate,
}: {
  storeSettings: StoreSettings;
  onNavigate: (page: ActivePage) => void;
}) {
  return (
    <footer className="mt-10 pb-20 md:pb-8">
      <div className="max-w-6xl mx-auto px-3 md:px-6">
        <div className="bg-white/92 rounded-3xl p-5 md:p-7 border border-pink-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <RibbonBowIcon className="w-8 h-6" />
              <span className="font-script text-2xl font-bold text-[#9c3f5c]">
                {storeSettings.storeName}
              </span>
            </div>
            <p className="text-xs text-[#7c5260] mt-1">
              {storeSettings.tagline} · {storeSettings.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#6e3347]">
            <button type="button" onClick={() => onNavigate('katalog')} className="hover:text-[#c85a79]">
              Katalog
            </button>
            <button type="button" onClick={() => onNavigate('custom')} className="hover:text-[#c85a79]">
              Pesan Custom
            </button>
            <button type="button" onClick={() => onNavigate('cara-pesan')} className="hover:text-[#c85a79]">
              Cara Pesan
            </button>
            <button type="button" onClick={() => onNavigate('akun')} className="hover:text-[#c85a79]">
              Lacak Pesanan
            </button>
            <button type="button" onClick={() => onNavigate('kontak')} className="hover:text-[#c85a79]">
              Kontak
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
