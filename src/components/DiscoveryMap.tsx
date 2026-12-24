import React from 'react';
import { ShieldCheck, MapPin, Navigation } from 'lucide-react';
import { DiscoverPet } from '../types/petmate';

interface DiscoveryMapProps {
  pets: DiscoverPet[];
  radiusKm: number;
  selectedPetId: string | null;
  onSelectPet: (pet: DiscoverPet) => void;
  userCity: string;
}

export const DiscoveryMap: React.FC<DiscoveryMapProps> = ({
  pets,
  radiusKm,
  selectedPetId,
  onSelectPet,
  userCity,
}) => {
  const activePet = pets.find((p) => p.id === selectedPetId) || pets[0] || null;

  return (
    <div className="bg-white border border-black/[0.06] shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] rounded-2xl overflow-hidden flex flex-col">
      {/* Map canvas */}
      <div className="relative h-72 w-full bg-[#EFE9DD] overflow-hidden select-none">
        {/* Stylized local neighborhood street & river grid */}
        <svg
          viewBox="0 0 600 420"
          className="absolute inset-0 w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="600" height="420" fill="#F1ECE1" />
          {/* Park & greenbelt patches */}
          <path d="M40 30 Q140 15 160 95 Q110 130 35 100 Z" fill="#E3EAD9" />
          <path d="M430 280 Q540 265 565 360 Q480 390 420 345 Z" fill="#E3EAD9" />
          {/* River / water stream */}
          <path
            d="M-20 310 Q140 270 280 330 T620 260"
            stroke="#D6E3E8"
            strokeWidth="22"
            fill="none"
            strokeLinecap="round"
          />
          {/* Arterial roads */}
          <path d="M0 140 L600 115" stroke="#FAF7F2" strokeWidth="10" fill="none" />
          <path d="M0 245 L600 265" stroke="#FAF7F2" strokeWidth="8" fill="none" />
          <path d="M185 0 L220 420" stroke="#FAF7F2" strokeWidth="10" fill="none" />
          <path d="M415 0 L390 420" stroke="#FAF7F2" strokeWidth="8" fill="none" />
          {/* Secondary roads */}
          <path d="M70 0 L95 420" stroke="#F8F4EC" strokeWidth="4" fill="none" />
          <path d="M510 0 L495 420" stroke="#F8F4EC" strokeWidth="4" fill="none" />
          <path d="M0 65 L600 55" stroke="#F8F4EC" strokeWidth="4" fill="none" />
          <path d="M0 360 L600 375" stroke="#F8F4EC" strokeWidth="4" fill="none" />
        </svg>

        {/* Search radius ring */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#1F4E3D]/35 bg-[#1F4E3D]/[0.04] pointer-events-none transition-all duration-300"
          style={{
            width: `${Math.min(92, Math.max(38, 32 + radiusKm * 1.15))}%`,
            aspectRatio: '1 / 1',
          }}
        />

        {/* ~500m privacy halo around user location */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
          <div className="w-14 h-14 rounded-full bg-[#1F4E3D]/12 border border-[#1F4E3D]/25" />
          <div className="absolute w-3.5 h-3.5 rounded-full bg-[#1F4E3D] ring-4 ring-white shadow-sm" />
        </div>

        {/* Clickable Pet Markers */}
        {pets.map((pet) => {
          const isSelected = activePet?.id === pet.id;
          const leftPct = 50 + pet.mapOffset.x * 38;
          const topPct = 50 + pet.mapOffset.y * 36;

          return (
            <button
              key={pet.id}
              type="button"
              onClick={() => onSelectPet(pet)}
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4E3D] rounded-full transition-transform duration-150 ${
                isSelected ? 'z-20 scale-105' : 'z-10 hover:scale-105'
              }`}
              aria-label={`${pet.petName}, ${pet.breed}, ${pet.distanceKm.toFixed(1)} km away`}
            >
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold shadow-sm border transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                    : 'bg-white text-[#1C1917] border-[#DED6C8] hover:border-[#1F4E3D]'
                }`}
              >
                <span>{pet.petName}</span>
                <span
                  className={`tabular-nums font-medium ${
                    isSelected ? 'text-white/80' : 'text-[#78716C]'
                  }`}
                >
                  {pet.distanceKm.toFixed(1)}km
                </span>
              </span>
            </button>
          );
        })}

        {/* Subtle area label top-left */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm border border-[#E7E0D5] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-xs text-[#44403C]">
          <Navigation className="w-3.5 h-3.5 text-[#1F4E3D]" />
          <span className="font-medium">{userCity}</span>
          <span className="text-[#A8A29E]" aria-hidden="true">·</span>
          <span className="tabular-nums text-[#78716C]">{radiusKm} km radius</span>
        </div>
      </div>

      {/* Selected pet preview strip + privacy notice */}
      <div className="px-4 py-3 bg-white border-t border-[#EFEAE0] flex items-center justify-between gap-3">
        {activePet ? (
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#1F4E3D] shrink-0" />
            <p className="text-xs text-[#44403C] truncate">
              <span className="font-semibold text-[#1C1917]">{activePet.petName}</span>
              {' · '}
              <span>{activePet.owner.neighborhood}</span>
              {' · '}
              <span className="tabular-nums">{activePet.distanceKm.toFixed(1)} km away</span>
            </p>
            {activePet.verified && (
              <ShieldCheck className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0" aria-label="Verified profile" />
            )}
          </div>
        ) : (
          <p className="text-xs text-[#78716C]">No pins inside this radius</p>
        )}
        <span className="text-[11px] text-[#78716C] whitespace-nowrap shrink-0">
          ~500m privacy zone
        </span>
      </div>
    </div>
  );
};
