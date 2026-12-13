import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Video,
  Package,
  Sparkles,
  Users,
  Store,
  LogIn,
  MessageCircle,
  Check,
  X,
  ExternalLink,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import {
  CustomOrder,
  CustomerProfile,
  ORDER_STATUS_LIST,
  Order,
  OrderStatus,
  PRODUCT_CATEGORIES,
  PriceType,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types/store';
import {
  buildWhatsappUrl,
  formatDeliveryMethodLabel,
  formatProductPriceLabel,
  formatRupiah,
  getStatusBadgeStyle,
  uploadMediaFile,
} from '../utils/format';
import { ProductVisual } from './BatikDecor';

interface AdminDashboardViewProps {
  user: { uid: string; name: string; email: string } | null;
  isAdmin: boolean;
  adminEmailHint: string;
  authLoading: boolean;
  authError: { code: string; message: string } | null;
  products: Product[];
  orders: Order[];
  customOrders: CustomOrder[];
  customers: CustomerProfile[];
  storeSettings: StoreSettings;
  onGoogleLogin: () => Promise<void>;
  onGoogleRedirectLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onSaveProduct: (product: Omit<Product, 'id'>, existingId?: string) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onToggleProductStock: (product: Product, makeReady: boolean) => Promise<void>;
  onSaveStoreSettings: (settings: StoreSettings) => Promise<void>;
  onUpdateOrder: (
    order: Order,
    updates: {
      status: OrderStatus;
      shippingCost: number;
      shippingConfirmed: boolean;
      pickupSchedule: string;
      adminNote: string;
    }
  ) => Promise<void>;
  onUpdateCustomOrder: (
    customOrder: CustomOrder,
    updates: {
      status: OrderStatus;
      quotedPrice: number;
      shippingCost: number;
      priceQuoteNote: string;
    }
  ) => Promise<void>;
}

type AdminTab = 'produk' | 'pesanan' | 'custom' | 'video-toko' | 'pelanggan';

export function AdminDashboardView({
  user,
  isAdmin,
  adminEmailHint,
  authLoading,
  authError,
  products,
  orders,
  customOrders,
  customers,
  storeSettings,
  onGoogleLogin,
  onGoogleRedirectLogin,
  onLogout,
  onSaveProduct,
  onDeleteProduct,
  onToggleProductStock,
  onSaveStoreSettings,
  onUpdateOrder,
  onUpdateCustomOrder,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('produk');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [stockFilter, setStockFilter] = useState<'semua' | 'ready' | 'habis'>('semua');
  const [togglingStockId, setTogglingStockId] = useState<string | null>(null);

  // Product Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Hiasan Hijab Wisuda');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPriceType, setProdPriceType] = useState<PriceType>('fixed');
  const [prodPrice, setProdPrice] = useState('100000');
  const [prodColors, setProdColors] = useState('Pink Lembut, Dusty Pink');
  const [prodSizes, setProdSizes] = useState('Standar (12 cm), Medium (16 cm)');
  const [prodStock, setProdStock] = useState('10');
  const [prodAvailable, setProdAvailable] = useState(true);
  const [prodFeatured, setProdFeatured] = useState(true);
  const [prodBestSeller, setProdBestSeller] = useState(false);
  const [prodNew, setProdNew] = useState(true);
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [uploadingProdImg, setUploadingProdImg] = useState(false);
  const [savingProd, setSavingProd] = useState(false);

  // Store & Video Settings State
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(storeSettings);
  }, [storeSettings]);

  // Order Edit Drafts
  const [orderDrafts, setOrderDrafts] = useState<
    Record<
      string,
      {
        status: OrderStatus;
        shippingCost: string;
        shippingConfirmed: boolean;
        pickupSchedule: string;
        adminNote: string;
      }
    >
  >({});

  // Custom Order Edit Drafts
  const [customDrafts, setCustomDrafts] = useState<
    Record<
      string,
      {
        status: OrderStatus;
        quotedPrice: string;
        shippingCost: string;
        priceQuoteNote: string;
      }
    >
  >({});

  if (!user || !isAdmin) {
    const inIframe = typeof window !== 'undefined' && window.self !== window.top;
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '#';

    return (
      <div className="max-w-lg mx-auto my-8 bg-white/95 rounded-3xl p-6 md:p-8 border border-pink-100 shadow-sm text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-pink-50 border border-pink-200 flex items-center justify-center text-[#8c3f56] mx-auto">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-[#5b2a3b]">Panel Admin RieByYou</h1>

        {authError && (
          <div className="text-left rounded-2xl bg-rose-50 border border-rose-200 p-3.5 space-y-2">
            <div className="flex items-start gap-2 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div>
                <p className="font-bold">Kendala Login Google</p>
                <p className="mt-0.5 leading-relaxed">{authError.message}</p>
                <p className="mt-1 text-[10px] font-mono text-rose-600">Kode: {authError.code}</p>
              </div>
            </div>
          </div>
        )}

        {!user ? (
          <div className="space-y-3">
            <p className="text-xs md:text-sm text-[#7c5260] leading-relaxed">
              Silakan masuk menggunakan akun Google admin (<strong>{adminEmailHint}</strong>) untuk mengubah status Ready Stock / Stok Habis, mengelola produk, video hero, dan pesanan.
            </p>
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                disabled={authLoading}
                onClick={onGoogleLogin}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#8c3f56] hover:bg-[#733145] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>{authLoading ? 'Menghubungkan ke Google...' : 'Masuk Admin dengan Google'}</span>
              </button>

              {!inIframe && (
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={onGoogleRedirectLogin}
                  className="text-xs font-semibold text-[#8c3f56] hover:underline disabled:opacity-60"
                >
                  Atau masuk lewat halaman pengalihan Google
                </button>
              )}

              {inIframe && (
                <div className="w-full rounded-2xl bg-pink-50/70 border border-pink-200 p-3 text-xs text-[#6e3347] space-y-2 mt-1">
                  <p className="leading-relaxed">
                    Jika jendela login Google tidak muncul atau diblokir di dalam pratinjau, buka toko di tab browser baru agar login berjalan lancar:
                  </p>
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-pink-100 text-[#8c3f56] border border-pink-200 font-semibold shadow-xs transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka Halaman Ini di Tab Baru</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs md:text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl p-3">
              Akun <strong>{user.email || '(tanpa email)'}</strong> tidak memiliki akses admin. Panel ini hanya dapat diakses oleh akun Google admin terverifikasi (<strong>{adminEmailHint}</strong>).
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={authLoading}
                onClick={onGoogleLogin}
                className="px-5 py-2.5 rounded-full bg-[#8c3f56] hover:bg-[#733145] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{authLoading ? 'Memproses...' : 'Ganti ke Akun Google Admin'}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2.5 rounded-full bg-pink-50 hover:bg-pink-100 text-[#8c3f56] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const openNewProductForm = () => {
    setEditingId(null);
    setProdName('');
    setProdCategory('Hiasan Hijab Wisuda');
    setProdDesc('');
    setProdPriceType('fixed');
    setProdPrice('100000');
    setProdColors('Pink Lembut, Dusty Pink');
    setProdSizes('Standar (12 cm)');
    setProdStock('10');
    setProdAvailable(true);
    setProdFeatured(true);
    setProdBestSeller(false);
    setProdNew(true);
    setProdImageUrl('');
    setShowProductForm(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdDesc(p.description);
    setProdPriceType(p.priceType);
    setProdPrice(String(p.price));
    setProdColors(p.colors.join(', '));
    setProdSizes(p.sizes.join(', '));
    setProdStock(String(p.stock));
    setProdAvailable(p.isAvailable);
    setProdFeatured(p.isFeatured);
    setProdBestSeller(p.isBestSeller);
    setProdNew(p.isNew);
    setProdImageUrl(p.imageUrl || '');
    setShowProductForm(true);
  };

  const handleProductPhotoUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingProdImg(true);
    setFeedbackMsg('');
    try {
      const url = await uploadMediaFile(file, 'product-photo');
      setProdImageUrl(url);
      setFeedbackMsg('Foto produk berhasil diunggah.');
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : 'Gagal mengunggah foto produk.');
    } finally {
      setUploadingProdImg(false);
    }
  };

  const handleHeroVideoUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingVideo(true);
    setFeedbackMsg('');
    try {
      const url = await uploadMediaFile(file, 'hero-video');
      const nextSettings = { ...settingsDraft, heroVideoUrl: url };
      setSettingsDraft(nextSettings);
      await onSaveStoreSettings(nextSettings);
      setFeedbackMsg('Video hero produk berhasil diunggah dan langsung aktif di beranda.');
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : 'Gagal mengunggah video hero.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSaveProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProd(true);
    setFeedbackMsg('');
    try {
      await onSaveProduct(
        {
          name: prodName.trim(),
          category: prodCategory,
          description: prodDesc.trim(),
          priceType: prodPriceType,
          price: prodPriceType === 'quote_only' ? 0 : Math.max(0, Number(prodPrice) || 0),
          colors: prodColors
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 12),
          sizes: prodSizes
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 8),
          stock: Math.max(0, Number(prodStock) || 0),
          isAvailable: prodAvailable,
          isFeatured: prodFeatured,
          isBestSeller: prodBestSeller,
          isNew: prodNew,
          imageUrl: prodImageUrl.trim(),
          artworkKey: 'custom-eksklusif',
        },
        editingId || undefined
      );
      setShowProductForm(false);
      setFeedbackMsg(editingId ? 'Produk berhasil diperbarui.' : 'Produk baru berhasil ditambahkan.');
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : 'Gagal menyimpan produk.');
    } finally {
      setSavingProd(false);
    }
  };

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setFeedbackMsg('');
    try {
      await onSaveStoreSettings(settingsDraft);
      setFeedbackMsg('Informasi toko berhasil disimpan.');
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan toko.');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header & Tabs */}
      <div className="bg-white/95 rounded-3xl p-5 border border-pink-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#6d2d42] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#8c3f56]" />
              <span>Dashboard Admin RieByYou</span>
            </h1>
            <p className="text-xs text-[#7c5260]">
              Admin aktif: <strong className="text-[#8c3f56]">{user.email}</strong> · Atur status Ready Stock / Stok Habis, katalog, video produk, dan pesanan.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-pink-50/70 rounded-xl px-3 py-2 border border-pink-100">
              <p className="text-base font-bold text-[#8c3f56] tabular-nums">{products.length}</p>
              <p className="text-[10px] text-[#7c5260]">Produk</p>
            </div>
            <div className="bg-pink-50/70 rounded-xl px-3 py-2 border border-pink-100">
              <p className="text-base font-bold text-[#8c3f56] tabular-nums">{orders.length}</p>
              <p className="text-[10px] text-[#7c5260]">Pesanan</p>
            </div>
            <div className="bg-pink-50/70 rounded-xl px-3 py-2 border border-pink-100">
              <p className="text-base font-bold text-[#8c3f56] tabular-nums">{customOrders.length}</p>
              <p className="text-[10px] text-[#7c5260]">Custom</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'produk' as AdminTab, label: 'Kelola Produk & Stok', icon: Package },
            { id: 'video-toko' as AdminTab, label: 'Video Hero & Toko', icon: Video },
            { id: 'pesanan' as AdminTab, label: `Pesanan Masuk (${orders.length})`, icon: Store },
            { id: 'custom' as AdminTab, label: `Permintaan Custom (${customOrders.length})`, icon: Sparkles },
            { id: 'pelanggan' as AdminTab, label: `Pelanggan (${customers.length})`, icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#8c3f56] text-white'
                    : 'bg-pink-50 text-[#6e3347] hover:bg-pink-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {feedbackMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center justify-between">
            <span>{feedbackMsg}</span>
            <button type="button" onClick={() => setFeedbackMsg('')}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: PRODUK & STOK */}
      {activeTab === 'produk' && (
        <div className="space-y-4">
          <div className="bg-white/95 rounded-2xl p-4 border border-pink-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#6d2d42]">Daftar Produk & Status Stok</h2>
              <p className="text-[11px] text-[#7c5260] mt-0.5">
                Klik tombol <strong>Ready Stock</strong> atau <strong>Stok Habis</strong> di setiap produk untuk langsung mengubah ketersediaan di toko.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewProductForm}
              className="self-start sm:self-auto px-4 py-2 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Produk Baru</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'semua' as const, label: `Semua (${products.length})` },
              {
                id: 'ready' as const,
                label: `Ready Stock (${products.filter((p) => p.isAvailable && p.stock > 0).length})`,
              },
              {
                id: 'habis' as const,
                label: `Stok Habis (${products.filter((p) => !p.isAvailable || p.stock <= 0).length})`,
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStockFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  stockFilter === f.id
                    ? 'bg-[#8c3f56] text-white border-[#8c3f56]'
                    : 'bg-white/95 text-[#6e3347] border-pink-200 hover:bg-pink-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {showProductForm && (
            <form
              onSubmit={handleSaveProductSubmit}
              className="bg-white rounded-3xl p-5 border border-pink-200 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#5b2a3b]">
                  {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="text-xs text-[#8a5d6c] hover:underline"
                >
                  Batal
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    Nama Produk *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    Kategori *
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm bg-white"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    Tipe Harga *
                  </label>
                  <select
                    value={prodPriceType}
                    onChange={(e) => setProdPriceType(e.target.value as PriceType)}
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="fixed">Harga Tetap</option>
                    <option value="starting_from">Mulai Dari</option>
                    <option value="quote_only">Hubungi Admin untuk Penawaran Harga</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    Harga (Rupiah)
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={prodPriceType === 'quote_only'}
                    value={prodPriceType === 'quote_only' ? '0' : prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm disabled:bg-stone-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    Pilihan Warna (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={prodColors}
                    onChange={(e) => setProdColors(e.target.value)}
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    Pilihan Ukuran (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={prodSizes}
                    onChange={(e) => setProdSizes(e.target.value)}
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">Stok</label>
                  <input
                    type="number"
                    min="0"
                    value={prodStock}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProdStock(val);
                      setProdAvailable(Number(val) > 0);
                    }}
                    className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                    Foto Produk (Unggah JPG/PNG/WEBP)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-xs font-semibold text-[#8c3f56] inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingProdImg ? 'Mengunggah...' : 'Unggah Foto'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleProductPhotoUpload(e.target.files?.[0])}
                      />
                    </label>
                    {prodImageUrl && (
                      <span className="text-[11px] text-emerald-700 truncate max-w-[180px]">
                        Foto terpasang
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                  Deskripsi Produk *
                </label>
                <textarea
                  rows={3}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#5b2a3b] font-medium">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={prodAvailable}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setProdAvailable(checked);
                      if (checked && Number(prodStock) <= 0) {
                        setProdStock('10');
                      } else if (!checked) {
                        setProdStock('0');
                      }
                    }}
                    className="accent-[#dc6e8d]"
                  />
                  <span>Ready Stock (Tersedia untuk dibeli)</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={prodNew}
                    onChange={(e) => setProdNew(e.target.checked)}
                    className="accent-[#dc6e8d]"
                  />
                  <span>Produk Terbaru</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={prodBestSeller}
                    onChange={(e) => setProdBestSeller(e.target.checked)}
                    className="accent-[#dc6e8d]"
                  />
                  <span>Produk Terlaris</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={prodFeatured}
                    onChange={(e) => setProdFeatured(e.target.checked)}
                    className="accent-[#dc6e8d]"
                  />
                  <span>Unggulan</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProd || uploadingProdImg}
                className="px-6 py-2.5 rounded-full bg-[#8c3f56] hover:bg-[#733145] text-white text-xs font-bold"
              >
                {savingProd ? 'Menyimpan...' : 'Simpan Produk'}
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {products
              .filter((p) => {
                const isReady = p.isAvailable && p.stock > 0;
                if (stockFilter === 'ready') return isReady;
                if (stockFilter === 'habis') return !isReady;
                return true;
              })
              .map((p) => {
                const isReady = p.isAvailable && p.stock > 0;
                const isToggling = togglingStockId === p.id;
                return (
                  <div
                    key={p.id}
                    className="bg-white/95 rounded-2xl p-3.5 border border-pink-100 shadow-xs space-y-3"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-pink-50 shrink-0">
                        <ProductVisual
                          imageUrl={p.imageUrl}
                          artworkKey={p.artworkKey}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-[#9b6a7a] truncate">{p.category}</p>
                        <h3 className="text-xs font-bold text-[#4b2431] truncate">{p.name}</h3>
                        <p className="text-xs font-bold text-[#b83b5e] mt-0.5">
                          {formatProductPriceLabel(p)}
                        </p>
                        <p className="text-[11px] mt-0.5">
                          {isReady ? (
                            <span className="text-emerald-700 font-semibold">
                              Ready Stock (Stok: {p.stock})
                            </span>
                          ) : (
                            <span className="text-rose-700 font-semibold">Stok Habis</span>
                          )}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditProductForm(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#8c3f56]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id)}
                          aria-label={`Hapus ${p.name}`}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* 1-Click Ready Stock / Stok Habis Switch */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-pink-100">
                      <button
                        type="button"
                        disabled={isToggling || isReady}
                        onClick={async () => {
                          setTogglingStockId(p.id);
                          try {
                            await onToggleProductStock(p, true);
                            setFeedbackMsg(`"${p.name}" diubah ke Ready Stock.`);
                          } finally {
                            setTogglingStockId(null);
                          }
                        }}
                        className={`py-1.5 px-3 rounded-xl text-[11px] font-bold transition-colors border ${
                          isReady
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-200'
                        } disabled:opacity-80`}
                      >
                        {isToggling && !isReady ? 'Menyimpan...' : '✓ Ready Stock'}
                      </button>

                      <button
                        type="button"
                        disabled={isToggling || !isReady}
                        onClick={async () => {
                          setTogglingStockId(p.id);
                          try {
                            await onToggleProductStock(p, false);
                            setFeedbackMsg(`"${p.name}" ditandai Stok Habis.`);
                          } finally {
                            setTogglingStockId(null);
                          }
                        }}
                        className={`py-1.5 px-3 rounded-xl text-[11px] font-bold transition-colors border ${
                          !isReady
                            ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                            : 'bg-white hover:bg-rose-50 text-rose-700 border-rose-200'
                        } disabled:opacity-80`}
                      >
                        {isToggling && isReady ? 'Menyimpan...' : '✕ Stok Habis'}
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 2: VIDEO HERO & INFO TOKO */}
      {activeTab === 'video-toko' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Video Upload Panel */}
          <div className="bg-white/95 rounded-3xl p-5 border border-pink-100 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#5b2a3b] flex items-center gap-2">
              <Video className="w-4 h-4 text-[#c85a79]" />
              <span>Video Produk Banner Beranda</span>
            </h2>
            <p className="text-xs text-[#7c5260] leading-relaxed">
              Unggah video produk asli milik Anda (format MP4, WEBM, atau MOV maksimal 45 MB). Video akan diputar otomatis tanpa suara dan berulang di banner paling atas halaman beranda.
            </p>

            {settingsDraft.heroVideoUrl ? (
              <div className="space-y-2">
                <div className="rounded-2xl overflow-hidden border border-pink-200 aspect-video bg-black">
                  <video
                    src={settingsDraft.heroVideoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const next = { ...settingsDraft, heroVideoUrl: '' };
                    setSettingsDraft(next);
                    await onSaveStoreSettings(next);
                    setFeedbackMsg('Video hero dihapus.');
                  }}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Hapus Video Saat Ini
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-pink-300 bg-pink-50/40 p-6 text-center text-xs text-[#7c5260]">
                Belum ada video produk yang diunggah.
              </div>
            )}

            <label className="cursor-pointer w-full py-3 px-4 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors">
              <Upload className="w-4 h-4" />
              <span>
                {uploadingVideo
                  ? 'Mengunggah Video...'
                  : settingsDraft.heroVideoUrl
                  ? 'Ganti Video Produk Hero'
                  : 'Unggah Video Produk Hero'}
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => handleHeroVideoUpload(e.target.files?.[0])}
              />
            </label>
          </div>

          {/* Store Info Form */}
          <form
            onSubmit={handleSaveSettingsSubmit}
            className="bg-white/95 rounded-3xl p-5 border border-pink-100 shadow-xs space-y-3.5"
          >
            <h2 className="text-base font-bold text-[#5b2a3b]">Informasi Toko & Pengambilan</h2>
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">Nama Toko</label>
              <input
                type="text"
                value={settingsDraft.storeName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, storeName: e.target.value })}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">Tagline</label>
              <input
                type="text"
                value={settingsDraft.tagline}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Nomor WhatsApp Admin (diawali 62)
              </label>
              <input
                type="text"
                value={settingsDraft.whatsappNumber}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                }
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Alamat Ambil Sendiri (Jebres, Surakarta)
              </label>
              <input
                type="text"
                value={settingsDraft.pickupAddress}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, pickupAddress: e.target.value })
                }
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Jam Pengambilan
              </label>
              <input
                type="text"
                value={settingsDraft.pickupHours}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, pickupHours: e.target.value })}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Catatan Pengantaran (Maks. 2 km / Jasa Kirim Online Luar)
              </label>
              <textarea
                rows={2}
                value={settingsDraft.deliveryNotes}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, deliveryNotes: e.target.value })}
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6e3347] mb-1">
                Teks Info / Promo Beranda
              </label>
              <input
                type="text"
                value={settingsDraft.promoBannerText}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, promoBannerText: e.target.value })
                }
                className="w-full rounded-xl border border-pink-200 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-2.5 rounded-full bg-[#8c3f56] hover:bg-[#733145] text-white text-xs font-bold"
            >
              {savingSettings ? 'Menyimpan...' : 'Simpan Informasi Toko'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: PESANAN MASUK */}
      {activeTab === 'pesanan' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="bg-white/95 rounded-2xl p-6 text-center border border-pink-100 text-xs text-[#7c5260]">
              Belum ada pesanan masuk.
            </div>
          ) : (
            orders.map((order) => {
              const draft = orderDrafts[order.id] || {
                status: order.status,
                shippingCost: String(order.shippingCost || 0),
                shippingConfirmed: order.shippingConfirmed,
                pickupSchedule: order.pickupSchedule || '',
                adminNote: order.adminNote || '',
              };

              return (
                <div
                  key={order.id}
                  className="bg-white/95 rounded-2xl p-4 md:p-5 border border-pink-100 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#8c3f56] tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span className="mx-2 text-pink-300">·</span>
                      <span className="text-xs font-semibold text-[#4b2431]">
                        {order.customerName} ({order.customerWhatsapp})
                      </span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="text-xs text-[#5f3644] bg-pink-50/40 rounded-xl p-3 border border-pink-100 space-y-1">
                    {order.items.map((item, idx) => (
                      <p key={idx}>
                        • {item.productName} ({item.selectedColor}, {item.selectedSize}) ×{' '}
                        {item.quantity} = <strong>{formatRupiah(item.unitPrice * item.quantity)}</strong>
                      </p>
                    ))}
                    <p className="pt-1">
                      <strong>Metode:</strong>{' '}
                      {formatDeliveryMethodLabel(order.deliveryMethod)}
                      {order.deliveryMethod !== 'pickup_jebres' && order.shippingAddress
                        ? ` — Alamat: ${order.shippingAddress}`
                        : ''}
                    </p>
                    {order.notes && (
                      <p>
                        <strong>Catatan Pembeli:</strong> {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-[#6e3347] mb-1">
                        Status Pesanan
                      </label>
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setOrderDrafts((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, status: e.target.value as OrderStatus },
                          }))
                        }
                        className="w-full rounded-xl border border-pink-200 px-2.5 py-2 bg-white"
                      >
                        {ORDER_STATUS_LIST.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {order.deliveryMethod !== 'pickup_jebres' ? (
                      <div>
                        <label className="block font-semibold text-[#6e3347] mb-1">
                          Biaya Antar / Kirim (Rp)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={draft.shippingCost}
                          onChange={(e) =>
                            setOrderDrafts((prev) => ({
                              ...prev,
                              [order.id]: {
                                ...draft,
                                shippingCost: e.target.value,
                                shippingConfirmed: true,
                              },
                            }))
                          }
                          className="w-full rounded-xl border border-pink-200 px-2.5 py-2"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block font-semibold text-[#6e3347] mb-1">
                          Jadwal Ambil di Jebres
                        </label>
                        <input
                          type="text"
                          value={draft.pickupSchedule}
                          onChange={(e) =>
                            setOrderDrafts((prev) => ({
                              ...prev,
                              [order.id]: { ...draft, pickupSchedule: e.target.value },
                            }))
                          }
                          placeholder="Contoh: Besok 14.00 WIB"
                          className="w-full rounded-xl border border-pink-200 px-2.5 py-2"
                        />
                      </div>
                    )}

                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-[#6e3347] mb-1">
                        Catatan Admin untuk Pelanggan
                      </label>
                      <input
                        type="text"
                        value={draft.adminNote}
                        onChange={(e) =>
                          setOrderDrafts((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, adminNote: e.target.value },
                          }))
                        }
                        placeholder="Info pembayaran, jadwal antar 2 km, resi kurir luar, atau konfirmasi siap ambil..."
                        className="w-full rounded-xl border border-pink-200 px-2.5 py-2"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <a
                      href={buildWhatsappUrl(
                        order.customerWhatsapp,
                        `Halo Kak ${order.customerName}, ini Admin RieByYou mengenai pesanan ${order.orderNumber}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Pelanggan</span>
                    </a>

                    <button
                      type="button"
                      onClick={async () => {
                        await onUpdateOrder(order, {
                          status: draft.status,
                          shippingCost:
                            order.deliveryMethod === 'pickup_jebres'
                              ? 0
                              : Math.max(0, Number(draft.shippingCost) || 0),
                          shippingConfirmed:
                            order.deliveryMethod === 'pickup_jebres'
                              ? true
                              : draft.shippingConfirmed || Number(draft.shippingCost) > 0,
                          pickupSchedule: draft.pickupSchedule,
                          adminNote: draft.adminNote,
                        });
                        setFeedbackMsg(`Pesanan ${order.orderNumber} berhasil diperbarui.`);
                      }}
                      className="px-4 py-2 rounded-full bg-[#8c3f56] hover:bg-[#733145] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Simpan Perubahan</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: PERMINTAAN CUSTOM */}
      {activeTab === 'custom' && (
        <div className="space-y-3">
          {customOrders.length === 0 ? (
            <div className="bg-white/95 rounded-2xl p-6 text-center border border-pink-100 text-xs text-[#7c5260]">
              Belum ada permintaan pesanan custom masuk.
            </div>
          ) : (
            customOrders.map((co) => {
              const draft = customDrafts[co.id] || {
                status: co.status,
                quotedPrice: String(co.quotedPrice || 0),
                shippingCost: String(co.shippingCost || 0),
                priceQuoteNote: co.priceQuoteNote || '',
              };

              return (
                <div
                  key={co.id}
                  className="bg-white/95 rounded-2xl p-4 md:p-5 border border-pink-100 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#8c3f56] tabular-nums">
                        {co.orderNumber}
                      </span>
                      <span className="mx-2 text-pink-300">·</span>
                      <span className="text-xs font-semibold text-[#4b2431]">
                        {co.customerName} ({co.customerWhatsapp})
                      </span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeStyle(
                        co.status
                      )}`}
                    >
                      {co.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#5f3644] bg-pink-50/40 rounded-xl p-3 border border-pink-100">
                    <div className="space-y-0.5">
                      <p>
                        <strong>Acara:</strong> {co.eventType} ({co.eventDate})
                      </p>
                      <p>
                        <strong>Hijab/Busana:</strong> {co.hijabOutfitColor}
                      </p>
                      <p>
                        <strong>Bunga & Warna:</strong> {co.flowerType} ({co.flowerColor})
                      </p>
                      <p>
                        <strong>Ukuran & Model:</strong> {co.arrangementSize} · {co.modelStyle}
                      </p>
                      <p>
                        <strong>Daun/Pelengkap:</strong> {co.foliageAccents || '-'}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p>
                        <strong>Pengait:</strong> {co.attachmentType}
                      </p>
                      <p>
                        <strong>Anggaran Pelanggan:</strong> {co.budgetRange || '-'}
                      </p>
                      <p>
                        <strong>Penerimaan:</strong>{' '}
                        {formatDeliveryMethodLabel(co.deliveryMethod)}
                        {co.deliveryMethod !== 'pickup_jebres' && co.shippingAddress
                          ? ` (${co.shippingAddress})`
                          : ''}
                      </p>
                      <p>
                        <strong>Persetujuan Pelanggan:</strong>{' '}
                        {co.customerApprovedQuote ? (
                          <span className="text-emerald-700 font-bold">Sudah Disetujui</span>
                        ) : (
                          <span className="text-amber-700 font-semibold">Belum Disetujui</span>
                        )}
                      </p>
                      {co.additionalNotes && (
                        <p>
                          <strong>Catatan:</strong> {co.additionalNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  {co.referenceImages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {co.referenceImages.map((url, idx) => (
                        <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                          <img
                            src={url}
                            alt={`Referensi custom ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-xl object-cover border border-pink-200 hover:opacity-90"
                          />
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-[#6e3347] mb-1">
                        Penawaran Harga Produk (Rp)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={draft.quotedPrice}
                        onChange={(e) =>
                          setCustomDrafts((prev) => ({
                            ...prev,
                            [co.id]: { ...draft, quotedPrice: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-pink-200 px-2.5 py-2"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#6e3347] mb-1">
                        Estimasi Biaya Antar / Kirim (Rp)
                      </label>
                      <input
                        type="number"
                        min="0"
                        disabled={co.deliveryMethod === 'pickup_jebres'}
                        value={co.deliveryMethod === 'pickup_jebres' ? '0' : draft.shippingCost}
                        onChange={(e) =>
                          setCustomDrafts((prev) => ({
                            ...prev,
                            [co.id]: { ...draft, shippingCost: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-pink-200 px-2.5 py-2 disabled:bg-stone-100"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#6e3347] mb-1">
                        Status Custom
                      </label>
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setCustomDrafts((prev) => ({
                            ...prev,
                            [co.id]: { ...draft, status: e.target.value as OrderStatus },
                          }))
                        }
                        className="w-full rounded-xl border border-pink-200 px-2.5 py-2 bg-white"
                      >
                        {ORDER_STATUS_LIST.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#6e3347] mb-1">
                        Catatan Penawaran
                      </label>
                      <input
                        type="text"
                        value={draft.priceQuoteNote}
                        onChange={(e) =>
                          setCustomDrafts((prev) => ({
                            ...prev,
                            [co.id]: { ...draft, priceQuoteNote: e.target.value },
                          }))
                        }
                        placeholder="Detail bahan & estimasi waktu..."
                        className="w-full rounded-xl border border-pink-200 px-2.5 py-2"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <a
                      href={buildWhatsappUrl(
                        co.customerWhatsapp,
                        `Halo Kak ${co.customerName}, ini Admin RieByYou mengenai permintaan custom ${co.orderNumber}. Penawaran harga produk: ${formatRupiah(
                          Number(draft.quotedPrice) || 0
                        )}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Kirim Info via WhatsApp</span>
                    </a>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await onUpdateCustomOrder(co, {
                            status: 'Menunggu Persetujuan Harga',
                            quotedPrice: Math.max(0, Number(draft.quotedPrice) || 0),
                            shippingCost:
                              co.deliveryMethod === 'pickup_jebres'
                                ? 0
                                : Math.max(0, Number(draft.shippingCost) || 0),
                            priceQuoteNote: draft.priceQuoteNote,
                          });
                          setFeedbackMsg(
                            `Penawaran harga untuk ${co.orderNumber} telah dikirim ke pelanggan.`
                          );
                        }}
                        className="px-4 py-2 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] text-white text-xs font-semibold"
                      >
                        Kirim Penawaran Harga
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await onUpdateCustomOrder(co, {
                            status: draft.status,
                            quotedPrice: Math.max(0, Number(draft.quotedPrice) || 0),
                            shippingCost:
                              co.deliveryMethod === 'pickup_jebres'
                                ? 0
                                : Math.max(0, Number(draft.shippingCost) || 0),
                            priceQuoteNote: draft.priceQuoteNote,
                          });
                          setFeedbackMsg(`Status ${co.orderNumber} berhasil diperbarui.`);
                        }}
                        className="px-4 py-2 rounded-full bg-[#8c3f56] hover:bg-[#733145] text-white text-xs font-semibold"
                      >
                        Simpan Status
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 5: DATA PELANGGAN */}
      {activeTab === 'pelanggan' && (
        <div className="bg-white/95 rounded-3xl p-5 border border-pink-100 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-[#5b2a3b]">Data Pelanggan Terdaftar</h2>
          {customers.length === 0 ? (
            <p className="text-xs text-[#7c5260]">Belum ada data pelanggan tersimpan di Firestore.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-pink-100 text-[#8c3f56]">
                    <th className="py-2 pr-4">Nama</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">WhatsApp</th>
                    <th className="py-2">Alamat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50 text-[#5b2a3b]">
                  {customers.map((c) => (
                    <tr key={c.uid}>
                      <td className="py-2.5 pr-4 font-semibold">{c.name}</td>
                      <td className="py-2.5 pr-4">{c.email}</td>
                      <td className="py-2.5 pr-4 tabular-nums">{c.whatsapp || '-'}</td>
                      <td className="py-2.5">{c.address || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
