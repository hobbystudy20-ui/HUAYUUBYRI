import React from 'react';
import { Heart, ShoppingCart } from 'lucide-react';
import { Product } from '../types/store';
import { formatProductPriceLabel } from '../utils/format';
import { ProductVisual } from './BatikDecor';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenDetail,
  onQuickAdd,
}: ProductCardProps) {
  const isCustomType = product.priceType !== 'fixed' || product.category === 'Pesanan Custom';
  const isOutOfStock = !product.isAvailable || product.stock <= 0;
  const topTag = isOutOfStock
    ? 'Stok Habis'
    : isCustomType
    ? 'Custom Order'
    : 'Ready Stock';

  return (
    <article className="bg-white rounded-2xl p-2.5 md:p-3 border border-pink-100 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      {/* Image Frame */}
      <div className="relative aspect-square rounded-xl overflow-hidden bg-[#fdf3f6] mb-2.5">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e07693]"
        >
          <ProductVisual
            imageUrl={product.imageUrl}
            artworkKey={product.artworkKey}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </button>

        {/* Top-left single subtle label */}
        <span
          className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-tight ${
            isOutOfStock
              ? 'bg-rose-700/95 text-white'
              : isCustomType
              ? 'bg-[#e27292] text-white'
              : 'bg-emerald-700/90 text-white'
          }`}
        >
          {topTag}
        </span>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Hapus dari Favorit' : 'Simpan ke Favorit'}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-xs border ${
            isWishlisted
              ? 'bg-[#e05a80] text-white border-[#e05a80]'
              : 'bg-white/90 text-[#9c3f5c] border-pink-100 hover:bg-pink-50'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col">
        <p className="text-[10px] md:text-[11px] text-[#9b6a7a] truncate mb-0.5">
          {product.category}
        </p>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left focus-visible:outline-none"
        >
          <h3 className="text-xs md:text-sm font-semibold text-[#4b2431] line-clamp-2 leading-snug min-h-[2.25rem] hover:text-[#b83b5e] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 text-xs md:text-sm font-bold text-[#b83b5e] tabular-nums leading-snug">
          {formatProductPriceLabel(product)}
        </p>
      </div>

      {/* CTA Button */}
      <button
        type="button"
        disabled={isOutOfStock}
        onClick={() =>
          product.priceType === 'quote_only' ? onOpenDetail(product) : onQuickAdd(product)
        }
        className={`mt-2.5 w-full py-2 px-3 rounded-full text-xs md:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors min-h-[38px] ${
          isOutOfStock
            ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
            : 'bg-[#ea7e9a] hover:bg-[#d86987] text-white shadow-xs'
        }`}
      >
        <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">
          {isOutOfStock
            ? 'Stok Habis'
            : product.priceType === 'quote_only'
            ? 'Pesan Custom'
            : '+ Keranjang'}
        </span>
      </button>
    </article>
  );
}
