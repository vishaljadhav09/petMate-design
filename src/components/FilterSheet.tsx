import React from 'react';
import { X, RotateCcw } from 'lucide-react';
import { DiscoverFilters, StudFeeType } from '../types/petmate';

interface FilterSheetProps {
  isOpen: boolean;
  filters: DiscoverFilters;
  resultCount: number;
  activePetBreed: string;
  onChange: (next: DiscoverFilters) => void;
  onReset: () => void;
  onClose: () => void;
}

const RADIUS_PRESETS = [2, 5, 10, 25, 50];

const FEE_OPTIONS: { value: 'all' | StudFeeType; label: string }[] = [
  { value: 'all', label: 'Any terms' },
  { value: 'free', label: 'No fee' },
  { value: 'pick_of_litter', label: 'Pick of litter' },
  { value: 'negotiable', label: 'Negotiable' },
  { value: 'fee', label: 'Stud fee' },
];

export const FilterSheet: React.FC<FilterSheetProps> = ({
  isOpen,
  filters,
  resultCount,
  activePetBreed,
  onChange,
  onReset,
  onClose,
}) => {
  if (!isOpen) return null;

  const toggleField = (
    key: 'verifiedOnly' | 'vaccinatedOnly' | 'pedigreeOnly' | 'sameBreedOnly'
  ) => {
    onChange({ ...filters, [key]: !filters[key] });
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-sheet-title"
    >
      <div
        className="w-full bg-[#FAF7F2] rounded-t-3xl border-t border-[#E7E0D5] max-h-[88%] flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-[#D6CFC3]" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E7E0D5] flex items-center justify-between gap-4">
          <h2
            id="filter-sheet-title"
            className="text-lg font-semibold text-[#1C1917]"
          >
            Filter matches
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#57534E] hover:bg-[#EFE9DD] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-5 overflow-y-auto space-y-6">
          {/* Search radius */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <label
                htmlFor="radius-range"
                className="text-sm font-semibold text-[#1C1917]"
              >
                Search radius
              </label>
              <span className="text-sm font-semibold text-[#1F4E3D] tabular-nums">
                Within {filters.radiusKm} km
              </span>
            </div>
            <input
              id="radius-range"
              type="range"
              min={2}
              max={50}
              step={1}
              value={filters.radiusKm}
              onChange={(e) =>
                onChange({ ...filters, radiusKm: Number(e.target.value) })
              }
              className="w-full accent-[#1F4E3D] cursor-pointer mb-3"
            />
            <div className="grid grid-cols-5 gap-1.5 p-1 bg-[#EFE9DD] rounded-xl">
              {RADIUS_PRESETS.map((km) => {
                const active = filters.radiusKm === km;
                return (
                  <button
                    key={km}
                    type="button"
                    onClick={() => onChange({ ...filters, radiusKm: km })}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#1C1917] shadow-sm'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {km} km
                  </button>
                );
              })}
            </div>
          </div>

          {/* Breeding & Health criteria */}
          <div className="space-y-1 bg-white border border-[#E7E0D5] rounded-2xl divide-y divide-[#F0EAE0]">
            {[
              {
                key: 'sameBreedOnly' as const,
                title: `Same breed only (${activePetBreed})`,
                desc: 'Only show exact breed matches for purebred litters',
              },
              {
                key: 'verifiedOnly' as const,
                title: 'Verified profiles only',
                desc: 'Admin-checked health certificate or pedigree docs',
              },
              {
                key: 'vaccinatedOnly' as const,
                title: 'Vaccinations up to date',
                desc: 'Owner-attested current annual vaccines',
              },
              {
                key: 'pedigreeOnly' as const,
                title: 'KCI / Pedigree registered',
                desc: 'Includes registration number on file',
              },
            ].map((item) => {
              const checked = filters[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => toggleField(item.key)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#FAF7F2]/60 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#1C1917]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#78716C] mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  <span
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                      checked ? 'bg-[#1F4E3D]' : 'bg-[#D6CFC3]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Stud fee terms */}
          <div>
            <div className="text-sm font-semibold text-[#1C1917] mb-2.5">
              Breeding terms
            </div>
            <div className="flex flex-wrap gap-2">
              {FEE_OPTIONS.map((opt) => {
                const active = filters.studFeeType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onChange({ ...filters, studFeeType: opt.value })
                    }
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                        : 'bg-white text-[#44403C] border-[#E7E0D5] hover:border-[#C9BFAF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort order */}
          <div>
            <div className="text-sm font-semibold text-[#1C1917] mb-2.5">
              Sort results by
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE9DD] rounded-xl">
              {[
                { value: 'nearest' as const, label: 'Nearest' },
                { value: 'verified' as const, label: 'Verified first' },
                { value: 'rating' as const, label: 'Top rated' },
              ].map((opt) => {
                const active = filters.sortBy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ ...filters, sortBy: opt.value })}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#1C1917] shadow-sm'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-[#E7E0D5] bg-white">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-xl bg-[#1F4E3D] text-white text-sm font-semibold hover:bg-[#173B2E] transition-colors"
          >
            Show {resultCount} compatible {resultCount === 1 ? 'pet' : 'pets'}
          </button>
        </div>
      </div>
    </div>
  );
};
