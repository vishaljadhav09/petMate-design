import React from 'react';
import { BreedIllustrationVariant } from '../types/petmate';

interface PetPortraitProps {
  variant: BreedIllustrationVariant;
  accentTint?: string;
  alt: string;
  className?: string;
}

export const PetPortrait: React.FC<PetPortraitProps> = ({
  variant,
  accentTint = '#F2ECE1',
  alt,
  className = 'w-20 h-20',
}) => {
  const renderIllustration = () => {
    switch (variant) {
      case 'bulldog':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            <circle cx="60" cy="66" r="34" fill="#D9A87E" />
            <ellipse cx="60" cy="76" rx="26" ry="18" fill="#F5E6D3" />
            {/* Wrinkled brow & ears */}
            <path d="M28 46 C20 32, 34 26, 42 38" fill="#B57B50" />
            <path d="M92 46 C100 32, 86 26, 78 38" fill="#B57B50" />
            <path d="M44 50 Q60 44 76 50" stroke="#9C643C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Eyes */}
            <circle cx="46" cy="58" r="4" fill="#1C1917" />
            <circle cx="74" cy="58" r="4" fill="#1C1917" />
            <circle cx="47.3" cy="56.7" r="1.2" fill="#FFFFFF" />
            <circle cx="75.3" cy="56.7" r="1.2" fill="#FFFFFF" />
            {/* Broad muzzle & nose */}
            <ellipse cx="60" cy="70" rx="8" ry="5.5" fill="#292524" />
            <path d="M50 81 Q60 88 70 81" stroke="#57534E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            {/* Collar */}
            <path d="M36 96 Q60 104 84 96" stroke="#1F4E3D" strokeWidth="7" fill="none" strokeLinecap="round" />
            <circle cx="60" cy="102" r="3.5" fill="#D4AF37" />
          </svg>
        );
      case 'labrador':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            {/* Floppy ears */}
            <ellipse cx="29" cy="60" rx="11" ry="20" transform="rotate(14 29 60)" fill="#C69558" />
            <ellipse cx="91" cy="60" rx="11" ry="20" transform="rotate(-14 91 60)" fill="#C69558" />
            {/* Head */}
            <circle cx="60" cy="60" r="31" fill="#E4B97B" />
            <ellipse cx="60" cy="72" rx="16" ry="13" fill="#F3D9B1" />
            {/* Eyes */}
            <circle cx="47" cy="55" r="3.8" fill="#1C1917" />
            <circle cx="73" cy="55" r="3.8" fill="#1C1917" />
            <circle cx="48.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            <circle cx="74.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            {/* Nose & smile */}
            <path d="M53 66 Q60 63 67 66 Q64 73 60 73 Q56 73 53 66 Z" fill="#292524" />
            <path d="M52 78 Q60 84 68 78" stroke="#57534E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            {/* Collar */}
            <path d="M38 94 Q60 101 82 94" stroke="#9A3412" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'golden_retriever':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            {/* Fluffy coat & ears */}
            <ellipse cx="28" cy="62" rx="13" ry="22" transform="rotate(16 28 62)" fill="#C88B42" />
            <ellipse cx="92" cy="62" rx="13" ry="22" transform="rotate(-16 92 62)" fill="#C88B42" />
            <circle cx="60" cy="60" r="32" fill="#E3AA5D" />
            <ellipse cx="60" cy="72" rx="17" ry="14" fill="#F6D5A1" />
            {/* Eyes */}
            <circle cx="47" cy="55" r="3.8" fill="#1C1917" />
            <circle cx="73" cy="55" r="3.8" fill="#1C1917" />
            <circle cx="48.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            <circle cx="74.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            {/* Nose */}
            <ellipse cx="60" cy="67" rx="7" ry="5" fill="#1C1917" />
            <path d="M52 78 Q60 84 68 78" stroke="#57534E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M38 95 Q60 102 82 95" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'beagle':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            {/* Long dark-brown beagle ears */}
            <ellipse cx="27" cy="64" rx="12" ry="24" transform="rotate(12 27 64)" fill="#7A4928" />
            <ellipse cx="93" cy="64" rx="12" ry="24" transform="rotate(-12 93 64)" fill="#7A4928" />
            {/* Head */}
            <circle cx="60" cy="58" r="30" fill="#C98A55" />
            {/* White blaze & muzzle */}
            <path d="M55 30 L65 30 L69 56 L77 68 C77 82, 43 82, 43 68 L51 56 Z" fill="#FAF7F2" />
            <circle cx="47" cy="55" r="3.8" fill="#1C1917" />
            <circle cx="73" cy="55" r="3.8" fill="#1C1917" />
            <ellipse cx="60" cy="67" rx="6.5" ry="4.8" fill="#292524" />
            <path d="M53 76 Q60 81 67 76" stroke="#57534E" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M39 92 Q60 99 81 92" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'german_shepherd':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            {/* Pointed erect ears */}
            <polygon points="34,54 27,20 50,38" fill="#292524" />
            <polygon points="36,50 31,27 46,39" fill="#C98A4B" />
            <polygon points="86,54 93,20 70,38" fill="#292524" />
            <polygon points="84,50 89,27 74,39" fill="#C98A4B" />
            {/* Head */}
            <circle cx="60" cy="63" r="30" fill="#C98A4B" />
            {/* Dark mask */}
            <path d="M40 54 Q60 44 80 54 L76 80 Q60 88 44 80 Z" fill="#3B332E" />
            <circle cx="48" cy="58" r="3.6" fill="#FAF7F2" />
            <circle cx="48" cy="58" r="2.2" fill="#1C1917" />
            <circle cx="72" cy="58" r="3.6" fill="#FAF7F2" />
            <circle cx="72" cy="58" r="2.2" fill="#1C1917" />
            <ellipse cx="60" cy="70" rx="6.5" ry="4.5" fill="#1C1917" />
            <path d="M39 96 Q60 102 81 96" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'pug':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            {/* Bat/button ears */}
            <polygon points="30,48 24,24 46,36" fill="#EAD7BD" />
            <polygon points="90,48 96,24 74,36" fill="#EAD7BD" />
            {/* Head */}
            <circle cx="60" cy="64" r="30" fill="#EFE0CA" />
            <ellipse cx="60" cy="72" rx="16" ry="12" fill="#44403C" />
            <circle cx="45" cy="58" r="4.5" fill="#1C1917" />
            <circle cx="75" cy="58" r="4.5" fill="#1C1917" />
            <circle cx="46.4" cy="56.6" r="1.4" fill="#FFFFFF" />
            <circle cx="76.4" cy="56.6" r="1.4" fill="#FFFFFF" />
            <ellipse cx="60" cy="69" rx="5.5" ry="3.8" fill="#1C1917" />
            <path d="M53 77 Q60 82 67 77" stroke="#E7E5E4" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M39 95 Q60 101 81 95" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'persian_cat':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            {/* Rounded fluffy cat ears */}
            <polygon points="30,52 32,26 52,38" fill="#D6D3D1" />
            <polygon points="90,52 88,26 68,38" fill="#D6D3D1" />
            {/* Fluffy head */}
            <ellipse cx="60" cy="64" rx="34" ry="29" fill="#E7E5E4" />
            <ellipse cx="60" cy="68" rx="22" ry="17" fill="#FAF7F2" />
            {/* Amber cat eyes */}
            <circle cx="46" cy="59" r="5" fill="#D97706" />
            <circle cx="74" cy="59" r="5" fill="#D97706" />
            <ellipse cx="46" cy="59" rx="1.8" ry="3.5" fill="#1C1917" />
            <ellipse cx="74" cy="59" rx="1.8" ry="3.5" fill="#1C1917" />
            {/* Pink nose */}
            <polygon points="56,67 64,67 60,71" fill="#E18D96" />
            {/* Whiskers */}
            <path d="M24 64 L40 66 M24 72 L40 71 M96 64 L80 66 M96 72 L80 71" stroke="#A8A29E" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M40 94 Q60 100 80 94" stroke="#1F4E3D" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'siamese_cat':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            <polygon points="31,52 28,22 52,38" fill="#44403C" />
            <polygon points="89,52 92,22 68,38" fill="#44403C" />
            <ellipse cx="60" cy="64" rx="30" ry="27" fill="#EFE8DC" />
            {/* Seal point mask */}
            <ellipse cx="60" cy="68" rx="17" ry="14" fill="#57534E" />
            {/* Blue almond eyes */}
            <ellipse cx="48" cy="60" rx="4.8" ry="3.8" fill="#38BDF8" />
            <ellipse cx="72" cy="60" rx="4.8" ry="3.8" fill="#38BDF8" />
            <ellipse cx="48" cy="60" rx="1.6" ry="3.2" fill="#1C1917" />
            <ellipse cx="72" cy="60" rx="1.6" ry="3.2" fill="#1C1917" />
            <polygon points="57,68 63,68 60,72" fill="#292524" />
            <path d="M26 66 L41 68 M26 73 L41 72 M94 66 L79 68 M94 73 L79 72" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M40 93 Q60 99 80 93" stroke="#1F4E3D" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={alt}>
            <circle cx="60" cy="62" r="30" fill="#D6C4B0" />
            <circle cx="48" cy="57" r="3.8" fill="#1C1917" />
            <circle cx="72" cy="57" r="3.8" fill="#1C1917" />
            <ellipse cx="60" cy="68" rx="6" ry="4.5" fill="#292524" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-black/[0.06] flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ backgroundColor: accentTint }}
    >
      {renderIllustration()}
    </div>
  );
};
