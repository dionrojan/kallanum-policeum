import React from 'react';
import { CharacterId } from '@kallan/shared';

interface CharacterArtProps {
  characterId: CharacterId | 'hidden';
  className?: string;
}

/**
 * Refined studio-grade character illustrations with layered shading,
 * metallic highlights, and tactile paper-chit mystery emblem.
 */
export const CharacterArt: React.FC<CharacterArtProps> = ({
  characterId,
  className = 'w-24 h-24',
}) => {
  switch (characterId) {
    case 'king':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="King (Raja)">
          <defs>
            <radialGradient id="kingBg" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="65%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#291203" />
            </radialGradient>
            <linearGradient id="goldFoil" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#kingBg)" stroke="url(#goldFoil)" strokeWidth="3.5" />
          {/* Ambient Rim Highlight */}
          <circle cx="60" cy="60" r="52" fill="none" stroke="#FDE68A" strokeOpacity="0.22" strokeWidth="1" />
          {/* Royal Cape & Velvet Collar */}
          <path d="M21 107 C24 76, 96 76, 99 107 Z" fill="#991B1B" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M39 81 L60 107 L81 81 Z" fill="url(#goldFoil)" stroke="#1E1B4B" strokeWidth="1.8" />
          <path d="M33 82 Q60 95 87 82 Q84 72 60 74 Q36 72 33 82 Z" fill="#FEFCE8" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="44" cy="79" r="1.7" fill="#1E1B4B" />
          <circle cx="60" cy="81" r="1.7" fill="#1E1B4B" />
          <circle cx="76" cy="79" r="1.7" fill="#1E1B4B" />
          {/* Ears & Neck */}
          <circle cx="38" cy="56" r="4.5" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="82" cy="56" r="4.5" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="1.8" />
          {/* Face with subtle shading */}
          <circle cx="60" cy="54" r="20.5" fill="#FED7AA" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M44 65 Q60 76 76 65" fill="#FDBA74" opacity="0.5" />
          {/* Hair & Royal Beard */}
          <path d="M39 51 C38 35, 82 35, 81 51" fill="#292524" />
          <path d="M43 62 Q60 78 77 62 Q72 78 60 80 Q48 78 43 62 Z" fill="#292524" stroke="#1E1B4B" strokeWidth="1.8" />
          {/* Eyes & Brows */}
          <circle cx="52" cy="52" r="2.7" fill="#1E1B4B" />
          <circle cx="51.2" cy="51.2" r="0.9" fill="#FFFFFF" />
          <circle cx="68" cy="52" r="2.7" fill="#1E1B4B" />
          <circle cx="67.2" cy="51.2" r="0.9" fill="#FFFFFF" />
          <path d="M46 46.5 Q52 43.5 56 46.5" stroke="#1E1B4B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M64 46.5 Q68 43.5 74 46.5" stroke="#1E1B4B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* Curled Mustache */}
          <path d="M46 61 Q53 56 60 60.5 Q67 56 74 61" stroke="#1C1917" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          {/* Golden Crown */}
          <path d="M38 38 L42 18 L52 29 L60 12 L68 29 L78 18 L82 38 Z" fill="url(#goldFoil)" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="60" cy="27" r="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.8" />
          <circle cx="48" cy="31" r="2.3" fill="#3B82F6" />
          <circle cx="72" cy="31" r="2.3" fill="#10B981" />
          {/* Scepter */}
          <line x1="94" y1="54" x2="94" y2="104" stroke="url(#goldFoil)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="94" cy="51" r="6" fill="url(#goldFoil)" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="94" cy="51" r="2.3" fill="#FEF08A" />
        </svg>
      );

    case 'queen':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Queen (Rani)">
          <defs>
            <radialGradient id="queenBg" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#BE185D" />
              <stop offset="100%" stopColor="#3B0722" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#queenBg)" stroke="#F472B6" strokeWidth="3.5" />
          <circle cx="60" cy="60" r="52" fill="none" stroke="#FBCFE8" strokeOpacity="0.22" strokeWidth="1" />
          <path d="M35 48 C30 70, 32 95, 42 102 L78 102 C88 95, 90 70, 85 48 Z" fill="#1C1917" stroke="#1E1B4B" strokeWidth="2" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#DB2777" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M36 86 L76 107 L86 107 L46 82 Z" fill="#FDE047" opacity="0.92" />
          <path d="M47 79 Q60 89 73 79" stroke="#FDE047" strokeWidth="3" fill="none" />
          <circle cx="60" cy="85" r="3.2" fill="#38BDF8" stroke="#1E1B4B" strokeWidth="1.2" />
          <circle cx="60" cy="54" r="19.5" fill="#FED7AA" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M40 50 C42 33, 78 33, 80 50 Q69 40 60 44 Q51 40 40 50 Z" fill="#1C1917" />
          <circle cx="60" cy="46" r="2" fill="#EF4444" />
          <circle cx="52" cy="54" r="2.6" fill="#1E1B4B" />
          <circle cx="51.2" cy="53.2" r="0.9" fill="#FFFFFF" />
          <circle cx="68" cy="54" r="2.6" fill="#1E1B4B" />
          <circle cx="67.2" cy="53.2" r="0.9" fill="#FFFFFF" />
          <path d="M54 63 Q60 67 66 63" stroke="#BE185D" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <circle cx="38" cy="59" r="3" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="1.5" />
          <circle cx="82" cy="59" r="3" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="1.5" />
          <path d="M42 37 L48 22 L60 14 L72 22 L78 37 Z" fill="#FDE047" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="60" cy="24" r="3.2" fill="#EC4899" />
        </svg>
      );

    case 'minister':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Minister (Manthri)">
          <defs>
            <radialGradient id="minBg" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#022C22" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#minBg)" stroke="#34D399" strokeWidth="3.5" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#065F46" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M40 80 L55 107 L65 107 L80 80 Z" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="39" cy="57" r="4" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="1.6" />
          <circle cx="81" cy="57" r="4" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="1.6" />
          <circle cx="60" cy="56" r="19" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M49 63 Q60 59 71 63" stroke="#1C1917" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M54 68 L60 77 L66 68 Z" fill="#1C1917" />
          <circle cx="52" cy="55" r="5" fill="#FFFFFF" fillOpacity="0.14" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="68" cy="55" r="5" fill="#FFFFFF" fillOpacity="0.14" stroke="#FBBF24" strokeWidth="2" />
          <line x1="57" y1="55" x2="63" y2="55" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="52" cy="55" r="2.1" fill="#1E1B4B" />
          <circle cx="68" cy="55" r="2.1" fill="#1E1B4B" />
          <ellipse cx="60" cy="34" rx="24" ry="13" fill="#10B981" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M38 35 Q60 24 82 35" stroke="#FBBF24" strokeWidth="3" fill="none" />
          <circle cx="60" cy="27" r="4" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="1.8" />
          <rect x="82" y="68" width="14" height="24" rx="3" fill="#FEF3C7" stroke="#1E1B4B" strokeWidth="2" transform="rotate(10 89 80)" />
          <line x1="85" y1="75" x2="93" y2="76" stroke="#92400E" strokeWidth="1.8" />
          <line x1="84" y1="81" x2="92" y2="82" stroke="#92400E" strokeWidth="1.8" />
        </svg>
      );

    case 'soldier':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Soldier (Sipayi)">
          <defs>
            <radialGradient id="solBg" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#431407" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#solBg)" stroke="#FB923C" strokeWidth="3.5" />
          <line x1="25" y1="22" x2="25" y2="106" stroke="#78350F" strokeWidth="4" />
          <path d="M25 10 L31 25 L19 25 Z" fill="#E2E8F0" stroke="#1E1B4B" strokeWidth="2" />
          <path d="M26 107 C30 78, 90 78, 94 107 Z" fill="#9A3412" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M44 82 L60 98 L76 82" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="60" cy="56" r="19" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="52" cy="55" r="2.6" fill="#1E1B4B" />
          <circle cx="51.2" cy="54.2" r="0.8" fill="#FFFFFF" />
          <circle cx="68" cy="55" r="2.6" fill="#1E1B4B" />
          <circle cx="67.2" cy="54.2" r="0.8" fill="#FFFFFF" />
          <path d="M48 49 L56 51" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M72 49 L64 51" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M51 64 Q60 61 69 64" stroke="#1C1917" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M39 48 C39 24, 81 24, 81 48 Z" fill="#D97706" stroke="#1E1B4B" strokeWidth="2.4" />
          <rect x="57" y="18" width="6" height="12" rx="2" fill="#EF4444" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="89" cy="86" r="14" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="89" cy="86" r="6" fill="#9A3412" stroke="#1E1B4B" strokeWidth="1.5" />
        </svg>
      );

    case 'police':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Police">
          <defs>
            <radialGradient id="polBg" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#polBg)" stroke="#60A5FA" strokeWidth="3.5" />
          <circle cx="60" cy="60" r="52" fill="none" stroke="#93C5FD" strokeOpacity="0.24" strokeWidth="1" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2.4" />
          <path d="M51 80 L60 95 L69 80 Z" fill="#E2E8F0" />
          <rect x="57" y="84" width="6" height="22" fill="#1E293B" />
          <polygon points="77,86 80,91 85,92 81,96 82,101 77,98 72,101 73,96 69,92 74,91" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="39" cy="57" r="4" fill="#FED7AA" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="81" cy="57" r="4" fill="#FED7AA" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="60" cy="56" r="19" fill="#FED7AA" stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="52" cy="54" r="2.7" fill="#0F172A" />
          <circle cx="51.2" cy="53.2" r="0.9" fill="#FFFFFF" />
          <circle cx="68" cy="54" r="2.7" fill="#0F172A" />
          <circle cx="67.2" cy="53.2" r="0.9" fill="#FFFFFF" />
          <path d="M47 48 L56 50" stroke="#0F172A" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M73 48 L64 50" stroke="#0F172A" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M50 62 Q60 58 70 62" stroke="#1E293B" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M36 42 L42 22 Q60 16 78 22 L84 42 Z" fill="#1E40AF" stroke="#0F172A" strokeWidth="2.4" />
          <path d="M37 42 Q60 49 83 42 Z" fill="#0F172A" />
          <circle cx="60" cy="30" r="4.5" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="91" cy="64" r="8" fill="#BAE6FD" fillOpacity="0.65" stroke="#E2E8F0" strokeWidth="3" />
          <line x1="96" y1="71" x2="103" y2="80" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'thief':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Thief (Kallan)">
          <defs>
            <radialGradient id="thfBg" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="100%" stopColor="#18181B" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#thfBg)" stroke="#F87171" strokeWidth="3.5" />
          <circle cx="60" cy="60" r="52" fill="none" stroke="#FCA5A5" strokeOpacity="0.2" strokeWidth="1" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#18181B" stroke="#09090B" strokeWidth="2.4" />
          <path d="M34 90 H86 M30 98 H90" stroke="#E4E4E7" strokeWidth="4" />
          <circle cx="60" cy="56" r="19" fill="#FDBA74" stroke="#09090B" strokeWidth="2.4" />
          <path d="M40 46 C40 24, 80 24, 80 46 Z" fill="#27272A" stroke="#09090B" strokeWidth="2.4" />
          <rect x="38" y="42" width="44" height="7" rx="3.5" fill="#3F3F46" stroke="#09090B" strokeWidth="2" />
          <rect x="42" y="49" width="36" height="11" rx="5.5" fill="#18181B" />
          <circle cx="52" cy="54.5" r="2.6" fill="#F8FAFC" />
          <circle cx="68" cy="54.5" r="2.6" fill="#F8FAFC" />
          <path d="M52 66 Q61 70 70 63" stroke="#09090B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M84 74 C76 74, 74 96, 86 98 C98 98, 99 78, 89 74 Z" fill="#D97706" stroke="#09090B" strokeWidth="2.2" />
          <path d="M83 74 L86 68 L91 74" fill="#B45309" stroke="#09090B" strokeWidth="2" />
          <text x="86" y="90" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FEF3C7">₹</text>
        </svg>
      );

    case 'commander':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Commander">
          <circle cx="60" cy="60" r="56" fill="#312E81" stroke="#818CF8" strokeWidth="3.5" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="60" cy="56" r="19" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M39 49 C39 24, 81 24, 81 49 Z" fill="#6366F1" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M55 24 Q60 10 68 20 L63 29 Z" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="52" cy="55" r="2.6" fill="#1E1B4B" />
          <circle cx="68" cy="55" r="2.6" fill="#1E1B4B" />
          <path d="M49 64 Q60 60 71 64" stroke="#1E1B4B" strokeWidth="2.5" fill="none" />
          <line x1="93" y1="36" x2="93" y2="95" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
          <line x1="85" y1="80" x2="101" y2="80" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'royal_advisor':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Royal Advisor">
          <circle cx="60" cy="60" r="56" fill="#4C1D95" stroke="#C4B5FD" strokeWidth="3.5" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#6D28D9" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="60" cy="54" r="19" fill="#FED7AA" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M44 63 Q60 88 76 63 Q68 82 60 84 Q52 82 44 63 Z" fill="#E2E8F0" stroke="#1E1B4B" strokeWidth="2" />
          <path d="M38 43 L60 20 L82 43 Z" fill="#7C3AED" stroke="#FDE047" strokeWidth="2.2" />
          <circle cx="52" cy="53" r="2.5" fill="#1E1B4B" />
          <circle cx="68" cy="53" r="2.5" fill="#1E1B4B" />
          <line x1="25" y1="42" x2="25" y2="102" stroke="#F59E0B" strokeWidth="3.5" />
          <circle cx="25" cy="38" r="6" fill="#38BDF8" stroke="#FDE047" strokeWidth="2" />
        </svg>
      );

    case 'guard':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Guard">
          <circle cx="60" cy="60" r="56" fill="#334155" stroke="#CBD5E1" strokeWidth="3.5" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#475569" stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="60" cy="56" r="19" fill="#FDBA74" stroke="#0F172A" strokeWidth="2.4" />
          <path d="M38 50 C38 25, 82 25, 82 50 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="2.4" />
          <rect x="57" y="42" width="6" height="14" fill="#64748B" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="51" cy="55" r="2.5" fill="#0F172A" />
          <circle cx="69" cy="55" r="2.5" fill="#0F172A" />
          <rect x="85" y="68" width="14" height="18" rx="3" fill="#FDE047" stroke="#0F172A" strokeWidth="2" />
          <path d="M87 68 Q92 60 97 68" stroke="#0F172A" strokeWidth="2" fill="none" />
        </svg>
      );

    case 'archer':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Archer">
          <circle cx="60" cy="60" r="56" fill="#14532D" stroke="#4ADE80" strokeWidth="3.5" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#166534" stroke="#052E16" strokeWidth="2.4" />
          <circle cx="60" cy="56" r="19" fill="#FED7AA" stroke="#052E16" strokeWidth="2.4" />
          <path d="M36 56 C36 22, 84 22, 84 56 Q60 36 36 56 Z" fill="#15803D" stroke="#052E16" strokeWidth="2.4" />
          <circle cx="52" cy="55" r="2.5" fill="#052E16" />
          <circle cx="68" cy="55" r="2.5" fill="#052E16" />
          <path d="M54 64 Q60 67 66 64" stroke="#052E16" strokeWidth="2.2" fill="none" />
          <path d="M88 32 Q104 60 88 88" stroke="#92400E" strokeWidth="4" fill="none" strokeLinecap="round" />
          <line x1="88" y1="32" x2="88" y2="88" stroke="#E2E8F0" strokeWidth="1.5" />
        </svg>
      );

    case 'messenger':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Messenger">
          <circle cx="60" cy="60" r="56" fill="#164E63" stroke="#22D3EE" strokeWidth="3.5" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#0E7490" stroke="#083344" strokeWidth="2.4" />
          <circle cx="60" cy="56" r="19" fill="#FED7AA" stroke="#083344" strokeWidth="2.4" />
          <path d="M40 46 C40 28, 80 28, 80 46 Z" fill="#06B6D4" stroke="#083344" strokeWidth="2.2" />
          <path d="M38 38 L24 30 L32 42 Z" fill="#F8FAFC" stroke="#083344" strokeWidth="1.5" />
          <path d="M82 38 L96 30 L88 42 Z" fill="#F8FAFC" stroke="#083344" strokeWidth="1.5" />
          <circle cx="52" cy="55" r="2.5" fill="#083344" />
          <circle cx="68" cy="55" r="2.5" fill="#083344" />
          <path d="M54 64 Q60 68 66 64" stroke="#083344" strokeWidth="2.2" fill="none" />
          <rect x="76" y="72" width="22" height="15" rx="2" fill="#FEF3C7" stroke="#083344" strokeWidth="2" />
          <circle cx="87" cy="79.5" r="3" fill="#EF4444" />
        </svg>
      );

    case 'spy':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Spy">
          <circle cx="60" cy="60" r="56" fill="#3B0764" stroke="#A855F7" strokeWidth="3.5" />
          <path d="M24 107 C28 79, 92 79, 96 107 Z" fill="#581C87" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="60" cy="56" r="19" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M36 56 C36 22, 84 22, 84 56 Q60 40 36 56 Z" fill="#1E1B4B" />
          <circle cx="52" cy="55" r="2.5" fill="#1E1B4B" />
          <circle cx="68" cy="55" r="6" fill="#38BDF8" fillOpacity="0.4" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="68" cy="55" r="2.2" fill="#1E1B4B" />
          <path d="M53 65 Q60 67 67 64" stroke="#1E1B4B" strokeWidth="2.2" fill="none" />
        </svg>
      );

    case 'hidden':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Secret Chit">
          <defs>
            <linearGradient id="chitPaper" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
            <radialGradient id="hidBg" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090D1D" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#hidBg)" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Realistic folded Kerala paper chit */}
          <rect x="31" y="34" width="58" height="52" rx="7" fill="url(#chitPaper)" stroke="#B45309" strokeWidth="2.2" />
          <path d="M31 40 L60 62 L89 40" fill="#F59E0B" fillOpacity="0.2" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          {/* Wax seal */}
          <circle cx="60" cy="63" r="10" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <text x="60" y="67.5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FEF3C7">
            ?
          </text>
        </svg>
      );
  }
};
