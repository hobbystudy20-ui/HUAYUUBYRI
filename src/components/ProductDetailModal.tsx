import React, { useState } from 'react';
import { X, ShoppingCart, MessageCircle, Check, Sparkles, Minus, Plus } from 'lucide-react';
import { Product } from '../types/store';
import { buildWhatsappUrl, formatProductPriceLabel } from '../utils/format';
import { ProductVisual } from './BatikDecor';

interface ProductDetailModalProps {
  product: Product;
  whatsappNumber: string;
  onClose: () => void;
  onAddToCart: (product: Product, color: string, size: string, qty: number) => void;
  onBuyNow: (product: Product, color: string, size: string, qty: number) => void;
  onGoToCustom: (prefillFlower?: string) => void;
}

export function ProductDetailModal({
  product,
  whatsappNumber,
  onClose,
  onAddToCart,
  onBuyNow,
  onGoToCustom,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Sesuai Permintaan');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Standar');
  const [qty, setQty] = useState(1);

  const isAvailable = product.isAvailable && product.stock > 0;
  const isQuoteOnly = product.priceType === 'quote_only' || product.price <= 0;

  const waMessage = `Halo Admin RieByYou, saya ingin bertanya tentang produk "${product.name}" (Warna: ${selectedColor}, Ukuran: ${selectedSize}).`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3a1622]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${product.name}`}
    >
      <div className="bg-white w-full sm:max-w-3xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto shadow-2xl border border-pink-100">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-5 py-3.5 border-b border-pink-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#9c3f5c] truncate pr-4">
            {product.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail produk"
            className="w-9 h-9 rounded-full bg-pink-50 hover:bg-pink-100 text-[#8c3f56] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Image */}
          <div className="aspect-square rounded-2xl overflow-hidden bg-[#fdf3f6] border border-pink-100">
            <ProductVisual
              imageUrl={product.imageUrl}
              artworkKey={product.artworkKey}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Purchase Module */}
          <div className="flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-lg md:text-xl font-bold text-[#4b2431] leading-snug">
                {product.name}
              </h2>

              <p className="mt-2 text-lg md:text-xl font-bold text-[#b83b5e] tabular-nums">
                {formatProductPriceLabel(product)}
              </p>

              <p className="mt-1 text-xs font-medium text-[#7c5260]">
                Ketersediaan:{' '}
                {isAvailable ? (
                  <span className="text-emerald-700 font-semibold">
                    Ready Stock (Stok: {product.stock})
                  </span>
                ) : (
                  <span className="text-rose-700 font-semibold">Stok Habis</span>
                )}
              </p>

              <p className="mt-3 text-xs md:text-sm text-[#5f3644] leading-relaxed">
                {product.description}
              </p>

              {/* Color Options */}
              {product.colors.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-[#5b2a3b] mb-2">Pilihan Warna:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors inline-flex items-center gap-1 ${
                          selectedColor === color
                            ? 'bg-[#dc6e8d] text-white border-[#dc6e8d]'
                            : 'bg-pink-50/70 text-[#5b2a3b] border-pink-200 hover:bg-pink-100'
                        }`}
                      >
                        {selectedColor === color && <Check className="w-3 h-3" />}
                        <span>{color}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Options */}
              {product.sizes.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-[#5b2a3b] mb-2">Pilihan Ukuran:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selectedSize === size
                            ? 'bg-[#8c3f56] text-white border-[#8c3f56]'
                            : 'bg-white text-[#5b2a3b] border-pink-200 hover:bg-pink-50'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              {!isQuoteOnly && (
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-xs font-semibold text-[#5b2a3b]">Jumlah:</span>
                  <div className="inline-flex items-center rounded-full border border-pink-200 bg-pink-50/50">
                    <button
                      type="button"
                      onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                      aria-label="Kurangi jumlah"
                      className="w-8 h-8 flex items-center justify-center text-[#8c3f56] hover:bg-pink-100 rounded-l-full"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-bold tabular-nums text-[#4b2431]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((prev) => Math.min(product.stock || 99, prev + 1))}
                      aria-label="Tambah jumlah"
                      className="w-8 h-8 flex items-center justify-center text-[#8c3f56] hover:bg-pink-100 rounded-r-full"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-pink-100 space-y-2.5">
              {isQuoteOnly ? (
                <button
                  type="button"
                  onClick={() => onGoToCustom(product.name)}
                  className="w-full py-3 px-4 rounded-full bg-[#8c445a] hover:bg-[#733246] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Isi Formulir Pesanan Custom</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => onAddToCart(product, selectedColor, selectedSize, qty)}
                    className="py-2.5 px-3 rounded-full border border-[#dc6e8d] text-[#b44363] hover:bg-pink-50 disabled:opacity-50 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>+ Keranjang</span>
                  </button>
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => onBuyNow(product, selectedColor, selectedSize, qty)}
                    className="py-2.5 px-3 rounded-full bg-[#dc6e8d] hover:bg-[#c85a79] text-white disabled:opacity-50 text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-colors"
                  >
                    Beli Sekarang
                  </button>
                </div>
              )}

              <a
                href={buildWhatsappUrl(whatsappNumber, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tanya Admin via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
