import React from 'react';
import { Home, LayoutGrid, Heart, ShoppingBag, User } from 'lucide-react';
import { ActivePage } from '../types/store';

interface MobileBottomNavProps {
  activePage: ActivePage;
  cartCount: number;
  wishlistOpen: boolean;
  onNavigate: (page: ActivePage) => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
}

export function MobileBottomNav({
  activePage,
  cartCount,
  wishlistOpen,
  onNavigate,
  onOpenWishlist,
  onOpenCart,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navigasi Bawah Ponsel"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#fff9fa]/95 backdrop-blur-md border-t border-pink-200 shadow-[0_-4px_16px_rgba(140,63,86,0.08)]"
    >
      <div className="grid grid-cols-5 h-14">
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            activePage === 'beranda' && !wishlistOpen ? 'text-[#d85a7d]' : 'text-[#7c4e5e]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Beranda</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('katalog')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            activePage === 'katalog' ? 'text-[#d85a7d]' : 'text-[#7c4e5e]'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>Kategori</span>
        </button>

        <button
          type="button"
          onClick={onOpenWishlist}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            wishlistOpen ? 'text-[#d85a7d]' : 'text-[#7c4e5e]'
          }`}
        >
          <Heart className="w-5 h-5" />
          <span>Favorit</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[#7c4e5e] hover:text-[#d85a7d] transition-colors"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#e05a80] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          </div>
          <span>Keranjang</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('akun')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            activePage === 'akun' || activePage === 'admin' ? 'text-[#d85a7d]' : 'text-[#7c4e5e]'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Akun</span>
        </button>
      </div>
    </nav>
  );
}
