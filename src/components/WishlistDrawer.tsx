import React from 'react';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Product } from '../types/store';
import { formatProductPriceLabel } from '../utils/format';
import { ProductVisual } from './BatikDecor';

interface WishlistDrawerProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemoveWishlist: (productId: string) => void;
  onOpenDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function WishlistDrawer({
  isOpen,
  products,
  onClose,
  onRemoveWishlist,
  onOpenDetail,
  onQuickAdd,
}: WishlistDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3a1622]/45 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Produk Favorit"
    >
      <div className="w-full max-w-md bg-[#fffafb] h-full flex flex-col shadow-2xl border-l border-pink-100">
        <div className="px-5 py-4 bg-white border-b border-pink-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#d85a7d] fill-[#d85a7d]" />
            <h2 className="text-base font-bold text-[#5b2a3b]">
              Produk Favorit ({products.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar favorit"
            className="w-9 h-9 rounded-full bg-pink-50 hover:bg-pink-100 text-[#8c3f56] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="w-16 h-16 rounded-full bg-pink-50 border border-pink-100 flex items-center justify-center text-[#d85a7d] mb-3">
                <Heart className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-[#5b2a3b]">Belum ada produk favorit</p>
              <p className="text-xs text-[#7c5260] mt-1">
                Tekan ikon hati pada produk yang kamu sukai untuk menyimpannya di sini.
              </p>
            </div>
          ) : (
            products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl p-3 border border-pink-100 shadow-xs flex gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDetail(product);
                  }}
                  className="w-20 h-20 rounded-xl overflow-hidden bg-pink-50 shrink-0"
                >
                  <ProductVisual
                    imageUrl={product.imageUrl}
                    artworkKey={product.artworkKey}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDetail(product);
                      }}
                      className="text-left text-xs font-bold text-[#4b2431] line-clamp-2 hover:text-[#b83b5e]"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWishlist(product.id)}
                      aria-label={`Hapus ${product.name} dari favorit`}
                      className="text-rose-400 hover:text-rose-600 p-1 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs font-bold text-[#b83b5e] mt-1">
                    {formatProductPriceLabel(product)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (product.priceType === 'quote_only') {
                        onClose();
                        onOpenDetail(product);
                      } else {
                        onQuickAdd(product);
                      }
                    }}
                    className="mt-2 px-3 py-1.5 rounded-full bg-[#ea7e9a] hover:bg-[#d86987] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <ShoppingCart className="w-3 h-3" />
                    <span>{product.priceType === 'quote_only' ? 'Detail Custom' : '+ Keranjang'}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
