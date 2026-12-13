import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  MapPin,
  Home,
  LayoutGrid,
  ChevronDown,
  ClipboardList,
  Info,
  Phone,
  ShieldCheck,
  User as UserIcon,
  Sparkles,
} from 'lucide-react';
import { ActivePage, PRODUCT_CATEGORIES, ProductCategory } from '../types/store';
import { RibbonBowIcon } from './BatikDecor';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, category?: ProductCategory | 'Semua') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  userName?: string | null;
  isAdmin: boolean;
  onAuthClick: () => void;
  storeLocation: string;
}

export function Header({
  activePage,
  onNavigate,
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  userName,
  isAdmin,
  onAuthClick,
  storeLocation,
}: HeaderProps) {
  const [catOpen, setCatOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('katalog', 'Semua');
  };

  return (
    <header className="sticky top-0 z-40 batik-header-surface border-b border-pink-200/80 shadow-sm">
      {/* Top micro utility strip */}
      <div className="bg-[#f2cad6]/75 border-b border-pink-200/60 text-[#6e3347] text-[11px] md:text-xs">
        <div className="max-w-6xl mx-auto px-3 md:px-6 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#b4506d]" />
            <span className="truncate font-medium">{storeLocation}</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('custom')}
            className="hidden sm:inline-flex items-center gap-1 text-[#7f364e] hover:text-[#b4506d] font-medium transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#d46b89]" />
            <span>Custom sesuai keinginanmu</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#8c3f56] text-white font-semibold hover:bg-[#733145] transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-3 h-3" />
                <span>Panel Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={userName ? () => onNavigate('akun') : onAuthClick}
              className="inline-flex items-center gap-1.5 font-medium hover:text-[#b4506d] transition-colors whitespace-nowrap"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>{userName ? userName.split(' ')[0] : 'Masuk | Daftar'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Brand + Search + Icons */}
      <div className="max-w-6xl mx-auto px-3 md:px-6 pt-2.5 pb-2.5">
        <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 md:gap-5">
          {/* Logo */}
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-2 text-left group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96380] rounded-xl pr-1"
          >
            <RibbonBowIcon className="w-10 h-7 md:w-12 md:h-8 transition-transform group-hover:scale-105" />
            <div>
              <span className="block font-script text-2xl md:text-[32px] leading-none font-bold text-[#9c3f5c]">
                RieByYou
              </span>
              <span className="block text-[10px] md:text-[11px] text-[#7a4557] leading-tight mt-0.5">
                Bunga kecil, untuk momen besar ♡
              </span>
            </div>
          </button>

          {/* Action icons (Right on mobile first row, right on desktop) */}
          <div className="flex items-center gap-1.5 md:gap-2.5 md:order-3 shrink-0">
            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Produk Favorit"
              className="relative p-2.5 rounded-full bg-white/80 hover:bg-white text-[#9c3f5c] border border-pink-200/70 shadow-xs transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#d85a7d] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Keranjang Belanja"
              className="relative p-2.5 rounded-full bg-white/80 hover:bg-white text-[#9c3f5c] border border-pink-200/70 shadow-xs transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#e05a80] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('akun')}
              aria-label="Akun dan Pesanan Saya"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/85 hover:bg-white text-[#8c3f56] border border-pink-200/70 text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
            >
              <ClipboardList className="w-4 h-4 text-[#d85a7d]" />
              <span>Pesanan</span>
            </button>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="w-full md:flex-1 md:max-w-lg md:order-2 relative"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari hiasan bunga impianmu..."
              aria-label="Cari produk hiasan bunga"
              className="w-full pl-4 pr-11 py-2.5 rounded-full bg-white/95 text-sm text-[#4b2431] placeholder:text-[#b28a97] border border-pink-200 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#e07693]"
            />
            <button
              type="submit"
              aria-label="Cari"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#9c3f5c] hover:bg-pink-50 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Desktop & Tablet Pill Navigation Bar (matching reference mockup) */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center justify-center mt-2.5"
        >
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/65 border border-pink-200/80 shadow-xs">
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activePage === 'beranda'
                  ? 'bg-[#dc6e8d] text-white shadow-xs'
                  : 'text-[#6e3347] hover:bg-pink-100/70'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCatOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  activePage === 'katalog'
                    ? 'bg-[#dc6e8d] text-white shadow-xs'
                    : 'text-[#6e3347] hover:bg-pink-100/70'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Kategori</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
              </button>

              {catOpen && (
                <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl bg-white border border-pink-100 shadow-lg p-2 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('katalog', 'Semua');
                      setCatOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#8c3f56] hover:bg-pink-50 transition-colors"
                  >
                    Semua Koleksi Produk
                  </button>
                  <div className="my-1 border-t border-pink-100" />
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        if (cat === 'Pesanan Custom') {
                          onNavigate('custom');
                        } else {
                          onNavigate('katalog', cat);
                        }
                        setCatOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#5c2c3c] hover:bg-pink-50 hover:text-[#b44363] transition-colors"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('custom')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activePage === 'custom'
                  ? 'bg-[#dc6e8d] text-white shadow-xs'
                  : 'text-[#6e3347] hover:bg-pink-100/70'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pesan Custom</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('cara-pesan')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activePage === 'cara-pesan'
                  ? 'bg-[#dc6e8d] text-white shadow-xs'
                  : 'text-[#6e3347] hover:bg-pink-100/70'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Cara Pesan</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('tentang')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activePage === 'tentang'
                  ? 'bg-[#dc6e8d] text-white shadow-xs'
                  : 'text-[#6e3347] hover:bg-pink-100/70'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Tentang Kami</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('kontak')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activePage === 'kontak'
                  ? 'bg-[#dc6e8d] text-white shadow-xs'
                  : 'text-[#6e3347] hover:bg-pink-100/70'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Kontak</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activePage === 'admin'
                  ? 'bg-[#8c3f56] text-white shadow-xs'
                  : 'text-[#8c3f56] hover:bg-pink-100/70'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </nav>

        {/* Mobile Quick Links Strip */}
        <div className="flex md:hidden items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { id: 'beranda' as ActivePage, label: 'Beranda' },
            { id: 'katalog' as ActivePage, label: 'Katalog' },
            { id: 'custom' as ActivePage, label: 'Pesan Custom' },
            { id: 'cara-pesan' as ActivePage, label: 'Cara Pesan' },
            { id: 'tentang' as ActivePage, label: 'Tentang' },
            { id: 'kontak' as ActivePage, label: 'Kontak' },
            { id: 'admin' as ActivePage, label: 'Admin' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id, item.id === 'katalog' ? 'Semua' : undefined)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activePage === item.id
                  ? 'bg-[#dc6e8d] text-white'
                  : 'bg-white/80 text-[#6e3347] border border-pink-200/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
