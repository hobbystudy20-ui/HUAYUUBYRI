import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ArrowRight,
  ChevronRight,
  Store,
  Flower2,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  ActivePage,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types/store';
import {
  BatikCornerFlourish,
  CategoryArtIcon,
  ProductVisual,
  RibbonBowIcon,
} from './BatikDecor';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  products: Product[];
  storeSettings: StoreSettings;
  wishlistIds: string[];
  isAdmin: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onNavigate: (page: ActivePage, category?: ProductCategory | 'Semua') => void;
}

const SHORT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  'Hiasan Hijab Wisuda': 'Wisuda',
  'Hiasan Hijab Lamaran': 'Lamaran',
  'Hiasan Hijab Akad dan Pernikahan': 'Pernikahan',
  'Hiasan Hijab Bridesmaid': 'Bridesmaid',
  'Hiasan Hijab Photoshoot': 'Photoshoot',
  'Hiasan Hijab Acara Formal': 'Acara Formal',
  'Pesanan Custom': 'Custom Pesanan',
};

export function HomeView({
  products,
  storeSettings,
  wishlistIds,
  isAdmin,
  onToggleWishlist,
  onOpenDetail,
  onQuickAdd,
  onNavigate,
}: HomeViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  const hasHeroVideo = Boolean(storeSettings.heroVideoUrl && storeSettings.heroVideoUrl.trim().length > 0);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newestProducts = products.filter((p) => p.isNew).slice(0, 4);
  const recommendedProducts = products.slice(0, 4);

  return (
    <div className="space-y-6 md:space-y-8 pb-8">
      {/* 1. HERO BANNER (Video Produk Milik Pengguna + Batik Frame) */}
      <section aria-label="Banner Utama RieByYou">
        <div className="relative rounded-2xl md:rounded-3xl overflow-hidden border-[3px] border-white/90 shadow-lg bg-gradient-to-r from-[#dfb1bf] via-[#d395a8] to-[#b56d84] min-h-[260px] sm:min-h-[330px] md:min-h-[410px] flex items-center">
          {/* Background Video Layer if Admin uploaded their product video */}
          {hasHeroVideo ? (
            <video
              ref={videoRef}
              src={storeSettings.heroVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            /* Graceful botanical showcase backdrop when no custom video has been uploaded yet */
            <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-2 items-center">
              <div className="relative h-full w-full overflow-hidden">
                <ProductVisual
                  artworkKey={
                    activeSlide === 0
                      ? 'lily-wisuda'
                      : activeSlide === 1
                      ? 'mawar-lamaran'
                      : 'babybreath-akad'
                  }
                  alt="Koleksi hiasan bunga hijab tiga dimensi RieByYou"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#c77d93]/35 to-[#b56d84]" />
              </div>
              <div className="hidden md:block h-full bg-gradient-to-l from-[#9d546b]/95 via-[#b56d84]/85 to-transparent" />
            </div>
          )}

          {/* Readability gradient scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#5d2638]/75 via-[#7d3b50]/35 to-transparent md:bg-gradient-to-r md:from-black/25 md:via-[#8a455a]/55 md:to-[#7a374c]/85" />

          {/* Batik Corner Flourishes matching reference */}
          <BatikCornerFlourish
            position="bottom-left"
            className="pointer-events-none absolute bottom-0 left-0 w-28 sm:w-40 md:w-48 opacity-85"
          />
          <BatikCornerFlourish
            position="bottom-right"
            className="pointer-events-none absolute bottom-0 right-0 w-28 sm:w-40 md:w-48 opacity-85"
          />

          {/* Content Split inside Hero */}
          <div className="relative z-10 w-full px-5 sm:px-8 md:px-12 py-8 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Left Video Controls / Upload Prompt */}
            <div className="md:col-span-6 flex flex-col items-center md:items-start justify-center gap-3">
              {hasHeroVideo ? (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Jeda video produk' : 'Putar video produk'}
                    className="w-14 h-14 rounded-full bg-white/30 hover:bg-white/45 backdrop-blur-sm border-2 border-white/85 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Nyalakan suara video' : 'Matikan suara video'}
                    className="px-3 py-1.5 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-sm border border-white/50 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isMuted ? 'Suara Mati' : 'Suara Aktif'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center md:items-start gap-2">
                  <button
                    type="button"
                    onClick={() => (isAdmin ? onNavigate('admin') : onNavigate('katalog', 'Semua'))}
                    className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white/30 hover:bg-white/45 backdrop-blur-sm border-2 border-white/85 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                    aria-label="Lihat video atau koleksi produk"
                  >
                    <Play className="w-6 h-6 ml-0.5 fill-white/80" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 hover:bg-black/45 backdrop-blur-xs border border-white/40 text-white text-[11px] font-medium transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Unggah Video Produk Asli di Panel Admin</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Text & Primary CTAs */}
            <div className="md:col-span-6 text-center md:text-right flex flex-col items-center md:items-end">
              <RibbonBowIcon className="w-12 h-8 mb-1 drop-shadow" />
              <h1 className="font-script text-4xl sm:text-5xl md:text-6xl font-bold text-white drop-shadow-sm leading-none">
                RieByYou
              </h1>
              <p className="mt-2 text-base sm:text-lg md:text-xl font-medium text-white/95 max-w-md drop-shadow-xs leading-snug">
                Hiasan bunga untuk berbagai momen istimewa ♡
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center md:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('katalog', 'Semua')}
                  className="px-5 py-2.5 rounded-full bg-[#e57795] hover:bg-[#d66383] text-white text-xs sm:text-sm font-semibold border border-white/60 shadow-md inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Lihat Produk</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('custom')}
                  className="px-5 py-2.5 rounded-full bg-white/95 hover:bg-white text-[#8c3f56] text-xs sm:text-sm font-semibold shadow-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#d85a7d]" />
                  <span>Pesan Custom</span>
                </button>
              </div>
            </div>
          </div>

          {/* Carousel dots when using showcase backdrop */}
          {!hasHeroVideo && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Tampilan banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    activeSlide === idx ? 'w-5 bg-white' : 'w-2 bg-white/55 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. KATEGORI PRODUK (Kartu Ikon Putih Manis seperti Referensi) */}
      <section aria-label="Kategori Produk">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base md:text-lg font-bold text-[#752e45]">Kategori Pilihan</h2>
          <button
            type="button"
            onClick={() => onNavigate('katalog', 'Semua')}
            className="text-xs font-semibold text-[#9c3f5c] hover:text-[#d85a7d] inline-flex items-center gap-0.5"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-7 gap-2 md:gap-3">
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() =>
                category === 'Pesanan Custom'
                  ? onNavigate('custom')
                  : onNavigate('katalog', category)
              }
              className="bg-white/95 hover:bg-white rounded-2xl p-2.5 md:p-3 border border-pink-100 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col items-center justify-center text-center gap-1.5 min-h-[86px]"
            >
              <CategoryArtIcon category={category} />
              <span className="text-[11px] md:text-xs font-semibold text-[#5b2a3b] leading-tight">
                {SHORT_CATEGORY_LABELS[category]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. INFO TOKO & PROMO RINGKAS */}
      <section aria-label="Informasi Layanan Toko">
        <div className="bg-white/92 rounded-2xl p-4 border border-pink-100 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0 text-[#b44363]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#5b2a3b]">Siap Beli & Pesan Custom</h3>
              <p className="text-[11px] text-[#7c5260] mt-0.5 leading-relaxed">
                {storeSettings.promoBannerText}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0 text-[#b44363]">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#5b2a3b]">Ambil Sendiri di Jebres</h3>
              <p className="text-[11px] text-[#7c5260] mt-0.5 leading-relaxed">
                Lokasi pengambilan di Jebres, Surakarta setelah admin mengonfirmasi pesanan siap & jadwal disepakati.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0 text-[#b44363]">
              <Flower2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#5b2a3b]">Diantar Maks. 2 km / Kurir Luar</h3>
              <p className="text-[11px] text-[#7c5260] mt-0.5 leading-relaxed">
                Bisa diantar langsung (maks. jarak 2 km dari Jebres) atau pakai jasa pengiriman online dari luar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRODUK TERLARIS / PRODUK FAVORIT */}
      <section aria-label="Produk Terlaris">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-white/90 border border-pink-200 flex items-center justify-center text-[#d85a7d] text-sm">
              ✿
            </span>
            <h2 className="text-lg md:text-xl font-bold text-[#752e45]">
              Produk Terlaris & Favorit
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('katalog', 'Semua')}
            className="text-xs md:text-sm font-semibold text-[#8c3f56] hover:text-[#d85a7d] inline-flex items-center gap-0.5"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {bestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onOpenDetail={onOpenDetail}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* 5. PRODUK TERBARU */}
      <section aria-label="Produk Terbaru">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-white/90 border border-pink-200 flex items-center justify-center text-[#d85a7d] text-sm">
              ❀
            </span>
            <h2 className="text-lg md:text-xl font-bold text-[#752e45]">Produk Terbaru</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('katalog', 'Semua')}
            className="text-xs md:text-sm font-semibold text-[#8c3f56] hover:text-[#d85a7d] inline-flex items-center gap-0.5"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {newestProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onOpenDetail={onOpenDetail}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* 6. REKOMENDASI PRODUK */}
      <section aria-label="Rekomendasi Produk">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-white/90 border border-pink-200 flex items-center justify-center text-[#d85a7d] text-sm">
              ♡
            </span>
            <h2 className="text-lg md:text-xl font-bold text-[#752e45]">Rekomendasi Untukmu</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('katalog', 'Semua')}
            className="text-xs md:text-sm font-semibold text-[#8c3f56] hover:text-[#d85a7d] inline-flex items-center gap-0.5"
          >
            <span>Jelajahi Katalog</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {recommendedProducts.map((product) => (
            <ProductCard
              key={`rec-${product.id}`}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onOpenDetail={onOpenDetail}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* 7. BANNER AJAKAN CUSTOM (Buat Desainmu Sendiri!) */}
      <section aria-label="Buat Desainmu Sendiri">
        <div className="relative rounded-2xl md:rounded-3xl overflow-hidden border-2 border-white/90 bg-gradient-to-r from-[#f8d7e0] via-[#f3c3d1] to-[#e9acc0] px-5 py-5 md:px-10 md:py-7 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center md:text-left flex-col sm:flex-row">
            <RibbonBowIcon className="w-16 h-11 shrink-0 drop-shadow-xs" />
            <div>
              <h2 className="font-script text-3xl md:text-4xl font-bold text-[#6d2d42] leading-tight">
                Buat Desainmu Sendiri!
              </h2>
              <p className="text-xs sm:text-sm text-[#703649] mt-1">
                Punya inspirasi? Yuk, custom hiasan bunga sesuai keinginanmu ♡
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('custom')}
            className="px-6 py-3 rounded-full bg-[#8c445a] hover:bg-[#733246] text-white text-xs sm:text-sm font-semibold shadow-md inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Custom Sekarang</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
