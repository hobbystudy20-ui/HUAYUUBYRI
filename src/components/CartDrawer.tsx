import React from 'react';
import { X, Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem } from '../types/store';
import { formatRupiah } from '../utils/format';
import { ProductVisual } from './BatikDecor';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  orderNote: string;
  onOrderNoteChange: (note: string) => void;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  orderNote,
  onOrderNoteChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3a1622]/45 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      <div className="w-full max-w-md bg-[#fffafb] h-full flex flex-col shadow-2xl border-l border-pink-100">
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-pink-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#c85a79]" />
            <h2 className="text-base font-bold text-[#5b2a3b]">
              Keranjang Belanja ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-9 h-9 rounded-full bg-pink-50 hover:bg-pink-100 text-[#8c3f56] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="w-16 h-16 rounded-full bg-pink-50 border border-pink-100 flex items-center justify-center text-[#d85a7d] mb-3">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-[#5b2a3b]">Keranjangmu masih kosong</p>
              <p className="text-xs text-[#7c5260] mt-1">
                Yuk, pilih hiasan bunga hijab cantik atau buat pesanan custom sesuai momenmu!
              </p>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3 border border-pink-100 shadow-xs flex gap-3"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-pink-50 shrink-0">
                    <ProductVisual
                      imageUrl={item.imageUrl}
                      artworkKey={item.artworkKey}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#4b2431] line-clamp-2 leading-snug">
                        {item.productName}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Hapus ${item.productName}`}
                        className="text-rose-400 hover:text-rose-600 p-1 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#8a5d6c] mt-0.5 truncate">
                      {item.selectedColor} · {item.selectedSize}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#b83b5e] tabular-nums">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </span>
                      <div className="inline-flex items-center rounded-full border border-pink-200 bg-pink-50/40">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label="Kurangi jumlah"
                          className="w-7 h-7 flex items-center justify-center text-[#8c3f56]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label="Tambah jumlah"
                          className="w-7 h-7 flex items-center justify-center text-[#8c3f56]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Catatan Pesanan */}
              <div className="bg-white rounded-2xl p-3.5 border border-pink-100">
                <label
                  htmlFor="cart-order-note"
                  className="block text-xs font-semibold text-[#5b2a3b] mb-1.5"
                >
                  Catatan Pesanan (Opsional)
                </label>
                <textarea
                  id="cart-order-note"
                  rows={2}
                  value={orderNote}
                  onChange={(e) => onOrderNoteChange(e.target.value)}
                  placeholder="Contoh: Tolong bungkus kado, dipakai tanggal 20..."
                  className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-[#4b2431] placeholder:text-[#b28a97] focus:outline-none focus:ring-2 focus:ring-[#e07693]"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer Subtotal + Checkout */}
        {items.length > 0 && (
          <div className="p-4 bg-white border-t border-pink-100 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#7c5260]">
              <span>Subtotal Produk</span>
              <span className="text-base font-bold text-[#b83b5e] tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#8a5d6c]">
              Pilihan pengiriman (diantar maksimal 2 km dari Jebres atau jasa kirim online dari luar) dan biayanya dikonfirmasi terpisah oleh admin.
            </p>
            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full py-3 px-5 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] text-white text-sm font-semibold shadow-md inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
