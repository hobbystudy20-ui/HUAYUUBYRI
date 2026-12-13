import React, { useState } from 'react';
import { ProductCategory } from '../types/store';

export function RibbonBowIcon({ className = 'w-10 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
      <path
        d="M36 28 C22 10, 6 12, 8 27 C10 38, 25 36, 36 29 Z"
        fill="#F6B4C6"
        stroke="#C66B86"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M44 28 C58 10, 74 12, 72 27 C70 38, 55 36, 44 29 Z"
        fill="#F6B4C6"
        stroke="#C66B86"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M34 31 L20 50 L29 48 L37 33 Z"
        fill="#EDA0B6"
        stroke="#C66B86"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M46 31 L60 50 L51 48 L43 33 Z"
        fill="#EDA0B6"
        stroke="#C66B86"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="34"
        y="22"
        width="12"
        height="12"
        rx="5"
        fill="#FCE2E9"
        stroke="#C66B86"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function BatikCornerFlourish({
  position,
  className = '',
}: {
  position: 'bottom-left' | 'bottom-right';
  className?: string;
}) {
  const isRight = position === 'bottom-right';
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className={`${isRight ? 'scale-x-[-1]' : ''} ${className}`}
    >
      <path
        d="M0 120 L0 32 C22 30, 38 44, 48 60 C60 44, 86 42, 102 64 C118 58, 146 70, 158 94 C168 104, 174 114, 180 120 Z"
        fill="#D6869E"
        fillOpacity="0.45"
        stroke="#FFF6F8"
        strokeOpacity="0.8"
        strokeWidth="2"
      />
      <path
        d="M12 120 C18 86, 42 74, 62 86 C78 72, 106 82, 122 108 L128 120 Z"
        fill="#BA6A83"
        fillOpacity="0.4"
        stroke="#FCE8EE"
        strokeOpacity="0.7"
        strokeWidth="1.5"
      />
      <circle cx="38" cy="86" r="7" fill="#FFF5F8" fillOpacity="0.7" />
      <circle cx="38" cy="86" r="2.8" fill="#C9738D" />
      <circle cx="88" cy="96" r="5.5" fill="#FFF5F8" fillOpacity="0.65" />
    </svg>
  );
}

export function CategoryArtIcon({ category }: { category: ProductCategory }) {
  switch (category) {
    case 'Hiasan Hijab Wisuda':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          <path d="M24 10L6 18L24 26L42 18L24 10Z" fill="#9B4D66" stroke="#7A364C" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 22V31C13 34 18 37 24 37C30 37 35 34 35 31V22" fill="#C97A92" stroke="#7A364C" strokeWidth="1.8" />
          <path d="M39 19V30" stroke="#E9A84B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="39" cy="31" r="2.5" fill="#F2BE63" />
        </svg>
      );
    case 'Hiasan Hijab Lamaran':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          <circle cx="24" cy="18" r="7" fill="#F9B8CA" stroke="#B65B77" strokeWidth="1.6" />
          <circle cx="17" cy="22" r="5.5" fill="#FCD5E0" stroke="#B65B77" strokeWidth="1.5" />
          <circle cx="31" cy="22" r="5.5" fill="#FCD5E0" stroke="#B65B77" strokeWidth="1.5" />
          <circle cx="24" cy="23" r="4" fill="#E67A98" />
          <path d="M18 28L24 41L30 28Z" fill="#F4C7D4" stroke="#B65B77" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'Hiasan Hijab Akad dan Pernikahan':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          <circle cx="19" cy="26" r="9.5" stroke="#D99B4E" strokeWidth="3" fill="#FFF9F0" fillOpacity="0.4" />
          <circle cx="29" cy="26" r="9.5" stroke="#E8B468" strokeWidth="3" fill="#FFF9F0" fillOpacity="0.4" />
          <path d="M24 12L26.5 16H21.5L24 12Z" fill="#F7C7D6" stroke="#B65B77" strokeWidth="1.3" />
        </svg>
      );
    case 'Hiasan Hijab Bridesmaid':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          <path d="M22 23C14 14 7 15 8 23C9 30 16 28 22 24Z" fill="#F6B0C4" stroke="#B95A77" strokeWidth="1.7" />
          <path d="M26 23C34 14 41 15 40 23C39 30 32 28 26 24Z" fill="#F6B0C4" stroke="#B95A77" strokeWidth="1.7" />
          <path d="M21 26L14 39L19 37L23 27Z" fill="#EC8FA9" stroke="#B95A77" strokeWidth="1.5" />
          <path d="M27 26L34 39L29 37L25 27Z" fill="#EC8FA9" stroke="#B95A77" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="3.5" fill="#FFF3F6" stroke="#B95A77" strokeWidth="1.7" />
        </svg>
      );
    case 'Hiasan Hijab Photoshoot':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          <circle cx="24" cy="14" r="5.5" fill="#F8B6C8" stroke="#B65B77" strokeWidth="1.4" />
          <circle cx="33" cy="21" r="5.5" fill="#FAD0DC" stroke="#B65B77" strokeWidth="1.4" />
          <circle cx="30" cy="31" r="5.5" fill="#F8B6C8" stroke="#B65B77" strokeWidth="1.4" />
          <circle cx="18" cy="31" r="5.5" fill="#FAD0DC" stroke="#B65B77" strokeWidth="1.4" />
          <circle cx="15" cy="21" r="5.5" fill="#F8B6C8" stroke="#B65B77" strokeWidth="1.4" />
          <circle cx="24" cy="23" r="4.5" fill="#FCE7A2" stroke="#C58B3B" strokeWidth="1.4" />
        </svg>
      );
    case 'Hiasan Hijab Acara Formal':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          <ellipse cx="24" cy="24" rx="14" ry="11" fill="#FDE6EC" stroke="#B65B77" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="5.5" fill="#E883A0" stroke="#9C455F" strokeWidth="1.5" />
          <circle cx="16" cy="20" r="2.3" fill="#FFF9FA" stroke="#C88095" strokeWidth="1.2" />
          <circle cx="32" cy="20" r="2.3" fill="#FFF9FA" stroke="#C88095" strokeWidth="1.2" />
          <circle cx="16" cy="28" r="2.3" fill="#FFF9FA" stroke="#C88095" strokeWidth="1.2" />
          <circle cx="32" cy="28" r="2.3" fill="#FFF9FA" stroke="#C88095" strokeWidth="1.2" />
        </svg>
      );
    case 'Pesanan Custom':
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          <path d="M24 9L27.5 19.5L38 23L27.5 26.5L24 37L20.5 26.5L10 23L20.5 19.5L24 9Z" fill="#FCE2A6" stroke="#C68934" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="36" cy="13" r="2.5" fill="#F29DB6" />
          <circle cx="13" cy="34" r="2" fill="#F29DB6" />
        </svg>
      );
  }
}

interface PaletteTheme {
  bgFrom: string;
  bgTo: string;
  hijabPrimary: string;
  hijabShadow: string;
  petalMain: string;
  petalLight: string;
  petalDeep: string;
  leaf: string;
  pearl: string;
  style: 'lily' | 'rose' | 'babybreath' | 'pastel' | 'orchid' | 'formal' | 'jasmine' | 'custom';
}

function getArtworkPalette(key?: string): PaletteTheme {
  switch (key) {
    case 'lily-wisuda':
      return {
        bgFrom: '#FDF1F4',
        bgTo: '#F4D8E0',
        hijabPrimary: '#E8B8C5',
        hijabShadow: '#CE8FA1',
        petalMain: '#F59BB2',
        petalLight: '#FDE0E8',
        petalDeep: '#C96380',
        leaf: '#9EB396',
        pearl: '#FFF9FA',
        style: 'lily',
      };
    case 'mawar-lamaran':
      return {
        bgFrom: '#FDF8F5',
        bgTo: '#F5E4E8',
        hijabPrimary: '#EAD2D6',
        hijabShadow: '#CCA9B0',
        petalMain: '#FFF8F4',
        petalLight: '#FFFFFF',
        petalDeep: '#E2B7C1',
        leaf: '#98AF94',
        pearl: '#FFFDFB',
        style: 'rose',
      };
    case 'babybreath-akad':
      return {
        bgFrom: '#FBF7F8',
        bgTo: '#F0DEE3',
        hijabPrimary: '#E9CCD4',
        hijabShadow: '#C7A0AB',
        petalMain: '#FFFDFC',
        petalLight: '#FFFFFF',
        petalDeep: '#DFBFC7',
        leaf: '#96AB92',
        pearl: '#FFFFFF',
        style: 'babybreath',
      };
    case 'pastel-bridesmaid':
      return {
        bgFrom: '#FDF3F7',
        bgTo: '#F4DCE6',
        hijabPrimary: '#EBC4D2',
        hijabShadow: '#C998AA',
        petalMain: '#F7A9C1',
        petalLight: '#FFE4ED',
        petalDeep: '#D1708F',
        leaf: '#A6BA9E',
        pearl: '#FFF8FA',
        style: 'pastel',
      };
    case 'anggrek-photoshoot':
      return {
        bgFrom: '#FCF2F5',
        bgTo: '#EED4DE',
        hijabPrimary: '#DFB6C4',
        hijabShadow: '#BA8899',
        petalMain: '#FBE5EC',
        petalLight: '#FFFFFF',
        petalDeep: '#CC7895',
        leaf: '#8CA38A',
        pearl: '#FFFDFD',
        style: 'orchid',
      };
    case 'sirkam-formal':
      return {
        bgFrom: '#FAF0F3',
        bgTo: '#EED0DA',
        hijabPrimary: '#D9A7B8',
        hijabShadow: '#B57B8F',
        petalMain: '#E58FA9',
        petalLight: '#FAD5E0',
        petalDeep: '#A94F6B',
        leaf: '#8BA288',
        pearl: '#FFF9FB',
        style: 'formal',
      };
    case 'melati-akad':
      return {
        bgFrom: '#FCF8F5',
        bgTo: '#F3E3DE',
        hijabPrimary: '#EED6D6',
        hijabShadow: '#CAABAB',
        petalMain: '#FFFFFF',
        petalLight: '#FFFDFB',
        petalDeep: '#E3C3C3',
        leaf: '#92AA8E',
        pearl: '#FFFDF7',
        style: 'jasmine',
      };
    default:
      return {
        bgFrom: '#FDF2F6',
        bgTo: '#F5D6E1',
        hijabPrimary: '#E7B9C9',
        hijabShadow: '#C58A9F',
        petalMain: '#F4A3BC',
        petalLight: '#FFE7EF',
        petalDeep: '#C16280',
        leaf: '#9EB398',
        pearl: '#FFF9FB',
        style: 'custom',
      };
  }
}

export function ProductVisual({
  imageUrl,
  artworkKey,
  alt,
  className = 'w-full h-full object-cover',
}: {
  imageUrl?: string;
  artworkKey?: string;
  alt: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  const p = getArtworkPalette(artworkKey);

  return (
    <svg
      viewBox="0 0 320 320"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label={alt}
    >
      <defs>
        <linearGradient id={`bg-${artworkKey || 'def'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.bgFrom} />
          <stop offset="100%" stopColor={p.bgTo} />
        </linearGradient>
        <linearGradient id={`hijab-${artworkKey || 'def'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.hijabPrimary} />
          <stop offset="100%" stopColor={p.hijabShadow} />
        </linearGradient>
      </defs>

      {/* Studio soft ivory-pink backdrop */}
      <rect width="320" height="320" fill={`url(#bg-${artworkKey || 'def'})`} />
      <circle cx="95" cy="75" r="95" fill="#FFFFFF" fillOpacity="0.45" />

      {/* Draped chiffon hijab silhouette */}
      <path
        d="M15 320 C22 195, 65 82, 165 56 C235 38, 288 76, 305 162 L305 320 Z"
        fill={`url(#hijab-${artworkKey || 'def'})`}
      />
      <path
        d="M52 320 C68 212, 114 134, 210 102 C252 88, 290 112, 305 170"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="3"
      />
      <path
        d="M90 320 C112 246, 158 190, 232 162 C264 150, 290 160, 305 190"
        fill="none"
        stroke={p.hijabShadow}
        strokeOpacity="0.35"
        strokeWidth="4"
      />
      {/* Soft side profile curve */}
      <path
        d="M225 95 C252 128, 260 176, 240 218 C228 242, 206 254, 184 260"
        fill="#F9DDD2"
        fillOpacity="0.7"
      />

      {/* Leaves & botanical stems */}
      <g fill={p.leaf} opacity="0.88">
        <ellipse cx="118" cy="112" rx="22" ry="9" transform="rotate(-35 118 112)" />
        <ellipse cx="98" cy="176" rx="24" ry="9" transform="rotate(-14 98 176)" />
        <ellipse cx="144" cy="228" rx="20" ry="8" transform="rotate(24 144 228)" />
        <ellipse cx="182" cy="96" rx="18" ry="7" transform="rotate(15 182 96)" />
      </g>

      {/* Main 3D Flower Cluster */}
      {p.style === 'lily' || p.style === 'orchid' ? (
        <g>
          {/* Top Lily/Orchid */}
          <g transform="translate(148, 116)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-22"
                rx="11"
                ry="24"
                transform={`rotate(${deg})`}
                fill={deg % 120 === 0 ? p.petalMain : p.petalLight}
                stroke={p.petalDeep}
                strokeWidth="1.2"
              />
            ))}
            <circle cx="0" cy="0" r="8" fill="#FCE3A6" stroke={p.petalDeep} strokeWidth="1" />
          </g>
          {/* Middle Lily */}
          <g transform="translate(128, 174)">
            {[15, 75, 135, 195, 255, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-24"
                rx="12"
                ry="26"
                transform={`rotate(${deg})`}
                fill={deg % 120 === 15 ? p.petalMain : p.petalLight}
                stroke={p.petalDeep}
                strokeWidth="1.2"
              />
            ))}
            <circle cx="0" cy="0" r="8.5" fill="#FAD78A" stroke={p.petalDeep} strokeWidth="1" />
          </g>
          {/* Lower bud */}
          <g transform="translate(172, 206)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-14"
                rx="8"
                ry="16"
                transform={`rotate(${deg})`}
                fill={p.petalLight}
                stroke={p.petalDeep}
                strokeWidth="1"
              />
            ))}
            <circle cx="0" cy="0" r="5" fill="#F9D07C" />
          </g>
        </g>
      ) : (
        <g>
          {/* 3D Layered Roses / Blossom */}
          <g transform="translate(145, 132)">
            <circle cx="0" cy="0" r="34" fill={p.petalDeep} opacity="0.28" />
            {[0, 51, 102, 153, 204, 255, 306].map((deg) => (
              <circle
                key={deg}
                cx={Math.cos((deg * Math.PI) / 180) * 16}
                cy={Math.sin((deg * Math.PI) / 180) * 16}
                r="17"
                fill={p.petalMain}
                stroke={p.petalDeep}
                strokeWidth="1.1"
              />
            ))}
            {[25, 97, 169, 241, 313].map((deg) => (
              <circle
                key={deg}
                cx={Math.cos((deg * Math.PI) / 180) * 8}
                cy={Math.sin((deg * Math.PI) / 180) * 8}
                r="12"
                fill={p.petalLight}
                stroke={p.petalDeep}
                strokeWidth="1"
              />
            ))}
            <circle cx="0" cy="0" r="8" fill={p.petalMain} stroke={p.petalDeep} strokeWidth="1" />
          </g>

          {/* Secondary Rose */}
          <g transform="translate(132, 198)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={Math.cos((deg * Math.PI) / 180) * 12}
                cy={Math.sin((deg * Math.PI) / 180) * 12}
                r="13"
                fill={p.petalLight}
                stroke={p.petalDeep}
                strokeWidth="1"
              />
            ))}
            <circle cx="0" cy="0" r="7" fill={p.petalMain} stroke={p.petalDeep} strokeWidth="1" />
          </g>

          {/* Accent Flower */}
          <g transform="translate(190, 168)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <circle
                key={deg}
                cx={Math.cos((deg * Math.PI) / 180) * 10}
                cy={Math.sin((deg * Math.PI) / 180) * 10}
                r="10"
                fill={p.petalMain}
                stroke={p.petalDeep}
                strokeWidth="0.9"
              />
            ))}
            <circle cx="0" cy="0" r="5" fill="#F7D58B" />
          </g>
        </g>
      )}

      {/* Baby's breath & pearl droplets */}
      <g fill={p.pearl} stroke={p.petalDeep} strokeWidth="0.7">
        <circle cx="102" cy="140" r="4.5" />
        <circle cx="94" cy="152" r="3.5" />
        <circle cx="110" cy="156" r="4" />
        <circle cx="176" cy="112" r="4.5" />
        <circle cx="188" cy="122" r="3.5" />
        <circle cx="164" cy="236" r="4.5" />
        <circle cx="178" cy="242" r="3.5" />
        <circle cx="114" cy="222" r="4" />
      </g>
    </svg>
  );
}
