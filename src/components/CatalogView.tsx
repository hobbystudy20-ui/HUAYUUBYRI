import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { ActivePage, PRODUCT_CATEGORIES, Product, ProductCategory } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  products: Product[];
  selectedCategory: ProductCategory | 'Semua';
  onSelectCategory: (cat: ProductCategory | 'Semua') => void;
  searchQuery: string;
  onClearSearch: () => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onOpenDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onNavigate: (page: ActivePage) => void;
}

type SortOption = 'relevan' | 'terbaru' | 'termurah' | 'termahal';

export function CatalogView({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  wishlistIds,
  onToggleWishlist,
  onOpenDetail,
  onQuickAdd,
  onNavigate,
}: CatalogViewProps) {
  const [sortBy, setSortBy] = useState<SortOption>('relevan');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const catMatch = selectedCategory === 'Semua' || p.category === selectedCategory;
      const availMatch = !onlyAvailable || (p.isAvailable && p.stock > 0);
      const qMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.colors.some((c) => c.toLowerCase().includes(q));
      return catMatch && availMatch && qMatch;
    });

    if (sortBy === 'terbaru') {
      list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    } else if (sortBy === 'termurah') {
      list = [...list].sort((a, b) => (a.price || 9999999) - (b.price || 9999999));
    } else if (sortBy === 'termahal') {
      list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy, onlyAvailable]);

  return (
    <div className="space-y-5 pb-10">
      {/* Header panel */}
      <div className="bg-white/95 rounded-2xl p-4 md:p-6 border border-pink-100 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-[#6d2d42]">
              {selectedCategory === 'Semua' ? 'Semua Koleksi Hiasan Bunga' : selectedCategory}
            </h1>
            <p className="text-xs md:text-sm text-[#7c5260] mt-0.5">
              Rangkaian bunga hijab tiga dimensi buatan tangan di Jebres, Surakarta.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('custom')}
            className="self-start md:self-auto px-4 py-2 rounded-full bg-[#8c445a] hover:bg-[#733246] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Buat Pesanan Custom</span>
          </button>
        </div>

        {/* Category filter chips */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => onSelectCategory('Semua')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'Semua'
                ? 'bg-[#dc6e8d] text-white'
                : 'bg-pink-50 text-[#6e3347] hover:bg-pink-100'
            }`}
          >
            Semua
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#dc6e8d] text-white'
                  : 'bg-pink-50 text-[#6e3347] hover:bg-pink-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort & availability bar */}
        <div className="mt-3 pt-3 border-t border-pink-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#7c5260]">
            <span>Menampilkan {filteredProducts.length} produk</span>
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={onClearSearch}
                className="text-[#b83b5e] underline font-medium"
              >
                Hapus pencarian &ldquo;{searchQuery}&rdquo;
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#5b2a3b] font-medium">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded accent-[#d85a7d]"
              />
              <span>Hanya yang tersedia</span>
            </label>

            <div className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#9c3f5c]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Urutkan produk"
                className="bg-pink-50/70 border border-pink-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5b2a3b] focus:outline-none focus:ring-2 focus:ring-[#e07693]"
              >
                <option value="relevan">Urutkan: Relevan</option>
                <option value="terbaru">Terbaru</option>
                <option value="termurah">Harga Terendah</option>
                <option value="termahal">Harga Tertinggi</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid: 2 columns on mobile, 4 columns on desktop */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {filteredProducts.map((product) => (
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
      ) : (
        <div className="bg-white/95 rounded-2xl p-8 text-center border border-pink-100">
          <p className="text-sm font-semibold text-[#6d2d42]">
            Belum ada produk yang cocok dengan pencarianmu.
          </p>
          <p className="text-xs text-[#7c5260] mt-1">
            Kamu tetap bisa memesan hiasan bunga sesuai model dan warna keinginanmu lewat Pesanan Custom.
          </p>
          <div className="mt-4 flex justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onSelectCategory('Semua');
                onClearSearch();
              }}
              className="px-4 py-2 rounded-full bg-pink-50 text-[#8c3f56] text-xs font-semibold hover:bg-pink-100"
            >
              Reset Filter
            </button>
            <button
              type="button"
              onClick={() => onNavigate('custom')}
              className="px-4 py-2 rounded-full bg-[#dc6e8d] text-white text-xs font-semibold hover:bg-[#c85a79]"
            >
              Pesan Custom
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
