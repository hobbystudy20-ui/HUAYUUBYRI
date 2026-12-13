import React, { useState } from 'react';
import {
  Search,
  LogIn,
  LogOut,
  CheckCircle2,
  XCircle,
  MessageCircle,
  User as UserIcon,
  ShieldCheck,
  Package,
  Sparkles,
} from 'lucide-react';
import {
  CustomOrder,
  CustomerProfile,
  ORDER_STATUS_LIST,
  Order,
  StoreSettings,
} from '../types/store';
import {
  buildWhatsappUrl,
  formatDeliveryMethodLabel,
  formatRupiah,
  getStatusBadgeStyle,
} from '../utils/format';

interface AccountOrdersViewProps {
  user: { uid: string; name: string; email: string } | null;
  isAdmin: boolean;
  profile: CustomerProfile;
  orders: Order[];
  customOrders: CustomOrder[];
  storeSettings: StoreSettings;
  highlightOrderNumber?: string;
  onGoogleLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onSaveProfile: (data: { name: string; whatsapp: string; address: string }) => Promise<void>;
  onApproveCustomQuote: (customOrder: CustomOrder) => Promise<void>;
  onCancelOrder: (order: Order) => Promise<void>;
  onCancelCustomOrder: (customOrder: CustomOrder) => Promise<void>;
  onOpenAdmin: () => void;
}

export function AccountOrdersView({
  user,
  isAdmin,
  profile,
  orders,
  customOrders,
  storeSettings,
  highlightOrderNumber,
  onGoogleLogin,
  onLogout,
  onSaveProfile,
  onApproveCustomQuote,
  onCancelOrder,
  onCancelCustomOrder,
  onOpenAdmin,
}: AccountOrdersViewProps) {
  const [trackQuery, setTrackQuery] = useState(highlightOrderNumber || '');
  const [nameInput, setNameInput] = useState(profile.name || '');
  const [waInput, setWaInput] = useState(profile.whatsapp || '');
  const [addrInput, setAddrInput] = useState(profile.address || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  const normalizedQuery = trackQuery.trim().toUpperCase();
  const filteredOrders = normalizedQuery
    ? orders.filter((o) => o.orderNumber.toUpperCase().includes(normalizedQuery))
    : orders;
  const filteredCustomOrders = normalizedQuery
    ? customOrders.filter((o) => o.orderNumber.toUpperCase().includes(normalizedQuery))
    : customOrders;

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileNotice('');
    try {
      await onSaveProfile({
        name: nameInput.trim(),
        whatsapp: waInput.trim(),
        address: addrInput.trim(),
      });
      setProfileNotice('Profil berhasil disimpan.');
    } catch {
      setProfileNotice('Gagal menyimpan profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Account Summary Card */}
      <div className="bg-white/95 rounded-3xl p-5 md:p-6 border border-pink-100 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-pink-50 border border-pink-200 flex items-center justify-center text-[#b44363]">
              <UserIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-[#5b2a3b]">
                {user ? `Halo, ${user.name}` : 'Akun & Lacak Pesanan'}
              </h1>
              <p className="text-xs text-[#7c5260]">
                {user
                  ? `${user.email} · Riwayat pesanan tersinkronisasi dengan Firebase.`
                  : 'Masuk dengan Google untuk menyimpan riwayat pesanan di cloud dan menyetujui penawaran custom.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2 rounded-full bg-[#8c3f56] hover:bg-[#733145] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Buka Panel Admin</span>
              </button>
            )}
            {user ? (
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 rounded-full bg-pink-50 hover:bg-pink-100 text-[#8c3f56] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoogleLogin}
                className="px-5 py-2.5 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk dengan Google</span>
              </button>
            )}
          </div>
        </div>

        {/* Profile Form when logged in */}
        {user && (
          <form onSubmit={handleProfileSubmit} className="mt-5 pt-5 border-t border-pink-100 space-y-3">
            <h2 className="text-xs font-bold text-[#5b2a3b]">Data Kontak Tersimpan</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Nama lengkap"
                className="rounded-xl border border-pink-200 px-3 py-2 text-xs text-[#4b2431]"
              />
              <input
                type="tel"
                value={waInput}
                onChange={(e) => setWaInput(e.target.value)}
                placeholder="Nomor WhatsApp"
                className="rounded-xl border border-pink-200 px-3 py-2 text-xs text-[#4b2431]"
              />
              <input
                type="text"
                value={addrInput}
                onChange={(e) => setAddrInput(e.target.value)}
                placeholder="Alamat pengantaran / pengiriman"
                className="rounded-xl border border-pink-200 px-3 py-2 text-xs text-[#4b2431]"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-2 rounded-full bg-[#8c445a] hover:bg-[#733246] text-white text-xs font-semibold"
              >
                {savingProfile ? 'Menyimpan...' : 'Simpan Data Kontak'}
              </button>
              {profileNotice && <span className="text-xs text-emerald-700 font-medium">{profileNotice}</span>}
            </div>
          </form>
        )}
      </div>

      {/* Order Tracking Search + 9 Status Legend */}
      <div className="bg-white/95 rounded-2xl p-5 border border-pink-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#5b2a3b]">Lacak & Pantau Status Pesanan</h2>
            <p className="text-xs text-[#7c5260]">
              Cari berdasarkan nomor pesanan (contoh: RBY-261212-1042).
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#9c3f5c] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              placeholder="Masukkan nomor pesanan..."
              className="w-full pl-9 pr-3 py-2 rounded-full border border-pink-200 text-xs text-[#4b2431] focus:outline-none focus:ring-2 focus:ring-[#e07693]"
            />
          </div>
        </div>

        {/* 9 Status Sequence */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {ORDER_STATUS_LIST.map((st, idx) => (
            <span
              key={st}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-pink-50/70 text-[#6e3347] border border-pink-100 whitespace-nowrap shrink-0"
            >
              {idx + 1}. {st}
            </span>
          ))}
        </div>
      </div>

      {/* Custom Orders Section */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-[#6d2d42] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#d85a7d]" />
          <span>Pesanan Custom ({filteredCustomOrders.length})</span>
        </h2>

        {filteredCustomOrders.length === 0 ? (
          <div className="bg-white/90 rounded-2xl p-6 text-center border border-pink-100 text-xs text-[#7c5260]">
            Belum ada pesanan custom yang tercatat.
          </div>
        ) : (
          filteredCustomOrders.map((co) => (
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
                  <span className="text-xs text-[#7c5260]">
                    Acara: {co.eventType} ({co.eventDate})
                  </span>
                  {co.storageSource === 'local' && (
                    <span className="ml-2 text-[10px] text-amber-700 font-medium">
                      (Tersimpan lokal sementara di perangkat ini)
                    </span>
                  )}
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
                <div>
                  <p>
                    <strong>Jenis & Warna Bunga:</strong> {co.flowerType} ({co.flowerColor})
                  </p>
                  <p>
                    <strong>Warna Hijab/Busana:</strong> {co.hijabOutfitColor}
                  </p>
                  <p>
                    <strong>Ukuran & Model:</strong> {co.arrangementSize} · {co.modelStyle}
                  </p>
                  <p>
                    <strong>Pengait:</strong> {co.attachmentType}
                  </p>
                </div>
                <div>
                  <p>
                    <strong>Metode Terima:</strong>{' '}
                    {formatDeliveryMethodLabel(co.deliveryMethod)}
                    {co.deliveryMethod !== 'pickup_jebres' && co.shippingAddress
                      ? ` (${co.shippingAddress})`
                      : ''}
                  </p>
                  <p className="mt-1">
                    <strong>Penawaran Harga Produk:</strong>{' '}
                    <span className="font-bold text-[#b83b5e] tabular-nums">
                      {co.quotedPrice > 0 ? formatRupiah(co.quotedPrice) : 'Menunggu penawaran admin'}
                    </span>
                  </p>
                  <p>
                    <strong>Biaya Antar / Kirim:</strong>{' '}
                    <span className="font-semibold tabular-nums">
                      {co.deliveryMethod === 'pickup_jebres'
                        ? 'Rp0 (Ambil Sendiri)'
                        : co.shippingCost > 0
                        ? formatRupiah(co.shippingCost)
                        : 'Dikonfirmasi Admin / Jasa Online Luar'}
                    </span>
                  </p>
                  {co.priceQuoteNote && (
                    <p className="mt-1 text-[11px] text-[#7c5260]">
                      <strong>Catatan Admin:</strong> {co.priceQuoteNote}
                    </p>
                  )}
                </div>
              </div>

              {/* Quote Approval UI when waiting for customer approval */}
              {co.status === 'Menunggu Persetujuan Harga' && co.quotedPrice > 0 && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-rose-900">
                    <p className="font-bold">Admin telah mengirim penawaran harga!</p>
                    <p className="mt-0.5">
                      Harga Produk: <strong>{formatRupiah(co.quotedPrice)}</strong>
                      {co.deliveryMethod !== 'pickup_jebres' && co.shippingCost > 0
                        ? ` + Biaya Antar/Kirim: ${formatRupiah(co.shippingCost)}`
                        : ''}
                      . Silakan setujui jika sesuai agar pesanan dapat diproses.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onApproveCustomQuote(co)}
                      className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Setujui Harga</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCancelCustomOrder(co)}
                      className="px-3.5 py-2 rounded-full bg-white border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Batalkan</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={buildWhatsappUrl(
                    storeSettings.whatsappNumber,
                    `Halo Admin RieByYou, saya ingin menanyakan pesanan custom ${co.orderNumber} a.n. ${co.customerName}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Hubungi Admin via WhatsApp</span>
                </a>

                {['Pesanan Masuk', 'Menunggu Konfirmasi Admin'].includes(co.status) && (
                  <button
                    type="button"
                    onClick={() => onCancelCustomOrder(co)}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Batalkan Permintaan
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Regular Orders Section */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-[#6d2d42] flex items-center gap-2">
          <Package className="w-4 h-4 text-[#d85a7d]" />
          <span>Pesanan Produk ({filteredOrders.length})</span>
        </h2>

        {filteredOrders.length === 0 ? (
          <div className="bg-white/90 rounded-2xl p-6 text-center border border-pink-100 text-xs text-[#7c5260]">
            Belum ada pesanan produk yang tercatat.
          </div>
        ) : (
          filteredOrders.map((order) => (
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
                  <span className="text-xs text-[#7c5260]">{order.customerName}</span>
                  {order.storageSource === 'local' && (
                    <span className="ml-2 text-[10px] text-amber-700 font-medium">
                      (Tersimpan lokal sementara di perangkat ini)
                    </span>
                  )}
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeStyle(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="space-y-1 text-xs text-[#5f3644]">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span>
                      {item.productName} ({item.selectedColor}, {item.selectedSize}) ×{' '}
                      {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-pink-100 pt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="space-y-0.5 text-[#6e3347]">
                  <p>
                    <strong>Metode Penerimaan:</strong>{' '}
                    {formatDeliveryMethodLabel(order.deliveryMethod)}
                    {order.deliveryMethod !== 'pickup_jebres' && order.shippingAddress
                      ? ` (${order.shippingAddress})`
                      : ''}
                  </p>
                  {order.pickupSchedule && (
                    <p className="text-emerald-700 font-medium">
                      Jadwal Ambil: {order.pickupSchedule}
                    </p>
                  )}
                  {order.adminNote && (
                    <p className="text-[#7c5260]">Catatan Admin: {order.adminNote}</p>
                  )}
                </div>
                <div className="sm:text-right space-y-0.5">
                  <p>
                    Harga Produk:{' '}
                    <strong className="tabular-nums">{formatRupiah(order.productSubtotal)}</strong>
                  </p>
                  <p>
                    Biaya Antar / Kirim:{' '}
                    <strong className="tabular-nums">
                      {order.deliveryMethod === 'pickup_jebres'
                        ? 'Rp0 (Ambil Sendiri)'
                        : order.shippingConfirmed
                        ? formatRupiah(order.shippingCost)
                        : 'Menunggu Konfirmasi Admin'}
                    </strong>
                  </p>
                  <p className="text-sm font-bold text-[#b83b5e] tabular-nums">
                    Total: {formatRupiah(order.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={buildWhatsappUrl(
                    storeSettings.whatsappNumber,
                    `Halo Admin RieByYou, saya ingin konfirmasi pesanan ${order.orderNumber} a.n. ${order.customerName}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Konfirmasi via WhatsApp</span>
                </a>

                {['Pesanan Masuk', 'Menunggu Konfirmasi Admin', 'Menunggu Pembayaran'].includes(
                  order.status
                ) && (
                  <button
                    type="button"
                    onClick={() => onCancelOrder(order)}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Batalkan Pesanan
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
