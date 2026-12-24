import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Map as MapIcon,
  List,
  ShieldCheck,
  Star,
  ChevronDown,
  Heart,
  Check,
  MapPin,
} from 'lucide-react';
import {
  DiscoverFilters,
  DiscoverPet,
  OutgoingMatchRequest,
  ReportReason,
  UserPet,
} from '../types/petmate';
import { PetPortrait } from './PetPortrait';
import { DiscoveryMap } from './DiscoveryMap';
import { FilterSheet } from './FilterSheet';
import { PetDetailSheet } from './PetDetailSheet';

interface DiscoverScreenProps {
  userPets: UserPet[];
  selectedUserPetId?: string;
  onSelectUserPetId?: (petId: string) => void;
  allPets: DiscoverPet[];
  userCity: string;
  shortlistedIds: string[];
  sentRequests: OutgoingMatchRequest[];
  onToggleShortlist: (petId: string) => void;
  onSendRequest: (
    pet: DiscoverPet,
    senderPet: UserPet,
    proposedDate: string,
    message: string
  ) => void;
  onReportPet: (pet: DiscoverPet, reason: ReportReason, details: string) => void;
}

const DEFAULT_FILTERS: DiscoverFilters = {
  radiusKm: 25,
  searchQuery: '',
  verifiedOnly: false,
  vaccinatedOnly: false,
  pedigreeOnly: false,
  sameBreedOnly: false,
  studFeeType: 'all',
  sortBy: 'nearest',
};

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  userPets,
  selectedUserPetId: controlledPetId,
  onSelectUserPetId,
  allPets,
  userCity,
  shortlistedIds,
  sentRequests,
  onToggleShortlist,
  onSendRequest,
  onReportPet,
}) => {
  const [internalPetId, setInternalPetId] = useState<string>(
    userPets[0]?.id || ''
  );
  const selectedUserPetId = controlledPetId || internalPetId;
  const setSelectedUserPetId = (id: string) => {
    setInternalPetId(id);
    onSelectUserPetId?.(id);
  };
  const [petSwitcherOpen, setPetSwitcherOpen] = useState(false);
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_FILTERS);
  const [shortlistFilterOnly, setShortlistFilterOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [detailPet, setDetailPet] = useState<DiscoverPet | null>(null);

  const activeUserPet = useMemo(
    () => userPets.find((p) => p.id === selectedUserPetId) || userPets[0],
    [userPets, selectedUserPetId]
  );

  // Core PetMate compatibility engine: same species + opposite gender + radius + user filters
  const filteredPets = useMemo(() => {
    const query = filters.searchQuery.trim().toLowerCase();
    const activeBreedFirstWord = activeUserPet.breed.toLowerCase().split(' ')[0];

    const list = allPets.filter((pet) => {
      if (pet.species !== activeUserPet.species) return false;
      if (pet.gender === activeUserPet.gender) return false;
      if (pet.breedingStatus !== 'available') return false;
      if (pet.distanceKm > filters.radiusKm) return false;

      if (filters.verifiedOnly && !pet.verified) return false;
      if (filters.vaccinatedOnly && !pet.vaccinationUpToDate) return false;
      if (filters.pedigreeOnly && !pet.pedigreeCertified) return false;
      if (
        filters.sameBreedOnly &&
        !pet.breed.toLowerCase().includes(activeBreedFirstWord)
      ) {
        return false;
      }
      if (filters.studFeeType !== 'all' && pet.studFeeType !== filters.studFeeType) {
        return false;
      }
      if (shortlistFilterOnly && !shortlistedIds.includes(pet.id)) return false;

      if (query) {
        const haystack = `${pet.breed} ${pet.petName} ${pet.owner.city} ${pet.owner.neighborhood}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === 'rating') {
        return b.owner.rating - a.owner.rating || a.distanceKm - b.distanceKm;
      }
      if (filters.sortBy === 'verified') {
        if (a.verified !== b.verified) return a.verified ? -1 : 1;
        return a.distanceKm - b.distanceKm;
      }
      return a.distanceKm - b.distanceKm;
    });
  }, [allPets, activeUserPet, filters, shortlistFilterOnly, shortlistedIds]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.radiusKm !== DEFAULT_FILTERS.radiusKm) count++;
    if (filters.verifiedOnly) count++;
    if (filters.vaccinatedOnly) count++;
    if (filters.pedigreeOnly) count++;
    if (filters.sameBreedOnly) count++;
    if (filters.studFeeType !== 'all') count++;
    if (filters.sortBy !== 'nearest') count++;
    return count;
  }, [filters]);

  const formatStudTerms = (pet: DiscoverPet) => {
    switch (pet.studFeeType) {
      case 'fee':
        return pet.studFee ? `₹${pet.studFee.toLocaleString('en-IN')}` : 'Stud fee';
      case 'pick_of_litter':
        return 'Pick of litter';
      case 'free':
        return 'No fee';
      case 'negotiable':
        return 'Negotiable';
    }
  };

  const resetAllFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setShortlistFilterOnly(false);
  };

  const mapSelectedPet =
    filteredPets.find((p) => p.id === selectedPetId) || filteredPets[0] || null;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Top Half (50% excluding header & footer): Controls, Pet Switcher, Search & Quick Filters */}
      <div className="h-1/2 min-h-0 shrink-0 flex flex-col justify-between pb-1 overflow-y-auto no-scrollbar">
        <div className="space-y-3">
          {/* Mobile Page Header */}
          <div>
            <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-[#1C1917]">
              Discover
            </h1>
            <p className="text-xs text-[#6B655E] mt-0.5">
              Compatible {activeUserPet.species === 'dog' ? 'dogs' : 'cats'} near {userCity}, matched by species &amp; opposite gender.
            </p>
          </div>

          {/* Compact "Matching for" Pet Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setPetSwitcherOpen((o) => !o)}
              aria-expanded={petSwitcherOpen}
              className="w-full min-h-[54px] px-3 py-2 bg-white border border-black/[0.06] shadow-[0_2px_10px_-4px_rgba(28,25,23,0.06)] hover:border-[#1F4E3D]/40 rounded-2xl flex items-center justify-between gap-3 transition-all text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <PetPortrait
                  variant={activeUserPet.illustration}
                  accentTint={activeUserPet.accentTint}
                  alt={activeUserPet.petName}
                  className="w-9 h-9 rounded-full"
                />
                <div className="min-w-0">
                  <div className="text-[11px] text-[#8C857D] leading-none">
                    Matching for
                  </div>
                  <div className="text-sm font-semibold text-[#1C1917] truncate mt-0.5">
                    {activeUserPet.petName} · {activeUserPet.breed} ({activeUserPet.gender === 'male' ? 'Male' : 'Female'})
                  </div>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#6B655E] shrink-0 transition-transform ${
                  petSwitcherOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

        {petSwitcherOpen && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setPetSwitcherOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 mt-1.5 z-30 bg-white border border-[#DED6C8] rounded-2xl shadow-lg p-1.5 space-y-0.5">
              {userPets.map((pet) => {
                const selected = pet.id === activeUserPet.id;
                return (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => {
                      setSelectedUserPetId(pet.id);
                      setPetSwitcherOpen(false);
                      setSelectedPetId(null);
                    }}
                    className={`w-full min-h-[48px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                      selected ? 'bg-[#F2ECE1]' : 'hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PetPortrait
                        variant={pet.illustration}
                        accentTint={pet.accentTint}
                        alt={pet.petName}
                        className="w-9 h-9 rounded-xl"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#1C1917] truncate">
                          {pet.petName}
                        </div>
                        <div className="text-xs text-[#78716C] truncate">
                          {pet.breed} · <span className="capitalize">{pet.gender}</span> · {pet.ageLabel}
                        </div>
                      </div>
                    </div>
                    {selected && (
                      <Check className="w-4 h-4 text-[#1F4E3D] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Search + Filter + Map/List Toggle */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#8C857D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(e) =>
                setFilters({ ...filters, searchQuery: e.target.value })
              }
              placeholder="Search breed or area..."
              aria-label="Search breed or area"
              className="w-full h-11 pl-10 pr-3 bg-[#F1ECE3] border border-transparent focus:bg-white focus:border-[#1F4E3D]/40 focus:outline-none rounded-xl text-sm text-[#1C1917] placeholder:text-[#8C857D] transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-label="Open filters"
            className={`h-11 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeFilterCount > 0
                ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                : 'bg-white text-[#1C1917] border-black/[0.06] shadow-[0_1px_4px_rgba(28,25,23,0.04)]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {activeFilterCount > 0 && (
              <span className="tabular-nums">{activeFilterCount}</span>
            )}
          </button>

          <div className="flex items-center p-1 bg-[#F1ECE3] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#6B655E]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-label="Map view"
              className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors ${
                viewMode === 'map'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#6B655E]'
              }`}
            >
              <MapIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Quick Filter Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            className="min-h-[34px] px-3 rounded-full bg-[#EFE9DD] hover:bg-[#E5DDD0] text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-[#1F4E3D]" />
            <span className="tabular-nums">{filters.radiusKm} km</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setFilters({ ...filters, verifiedOnly: !filters.verifiedOnly })
            }
            className={`min-h-[34px] px-3 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              filters.verifiedOnly
                ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                : 'bg-white text-[#44403C] border-black/[0.06]'
            }`}
          >
            Verified
          </button>

          <button
            type="button"
            onClick={() =>
              setFilters({ ...filters, vaccinatedOnly: !filters.vaccinatedOnly })
            }
            className={`min-h-[34px] px-3 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              filters.vaccinatedOnly
                ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                : 'bg-white text-[#44403C] border-black/[0.06]'
            }`}
          >
            Vaccinated
          </button>

          <button
            type="button"
            onClick={() =>
              setFilters({ ...filters, sameBreedOnly: !filters.sameBreedOnly })
            }
            className={`min-h-[34px] px-3 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              filters.sameBreedOnly
                ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                : 'bg-white text-[#44403C] border-black/[0.06]'
            }`}
          >
            Same breed
          </button>

          {shortlistedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setShortlistFilterOnly((v) => !v)}
              className={`min-h-[34px] px-3 rounded-full text-xs font-medium border inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                shortlistFilterOnly
                  ? 'bg-[#9A3412] text-white border-[#9A3412]'
                  : 'bg-white text-[#44403C] border-black/[0.06]'
              }`}
            >
              <Heart className="w-3 h-3" />
              <span className="tabular-nums">Saved ({shortlistedIds.length})</span>
            </button>
          )}
        </div>
      </div>
        </div>

        {/* Result Count & Privacy Line */}
        <div className="flex items-center justify-between gap-2 text-xs border-b border-black/[0.06] pb-2 pt-2">
          <span className="font-semibold text-[#1C1917] tabular-nums">
            {filteredPets.length} compatible{' '}
            {filteredPets.length === 1 ? 'pet' : 'pets'}
          </span>
          <span className="text-[11px] text-[#8C857D]">
            ~500 m privacy zone
          </span>
        </div>
      </div>

      {/* Bottom Half (50% of screen excluding header & footer): Scrollable Pet List Only */}
      <div className="h-1/2 min-h-0 overflow-y-scroll petlist-scrollbar pr-1.5 pt-3 pb-4">
      {viewMode === 'map' ? (
        <div className="space-y-3">
          <DiscoveryMap
            pets={filteredPets}
            radiusKm={filters.radiusKm}
            selectedPetId={selectedPetId}
            userCity={userCity}
            onSelectPet={(pet) => setSelectedPetId(pet.id)}
          />

          {mapSelectedPet && (
            <button
              type="button"
              onClick={() => setDetailPet(mapSelectedPet)}
              className="w-full bg-white border border-[#E7E0D5] rounded-2xl p-3.5 flex items-center gap-3 text-left hover:border-[#1F4E3D] transition-colors"
            >
              <PetPortrait
                variant={mapSelectedPet.illustration}
                accentTint={mapSelectedPet.accentTint}
                alt={mapSelectedPet.petName}
                className="w-16 h-16"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-[#1C1917] truncate">
                    {mapSelectedPet.petName}
                  </span>
                  <span className="text-xs font-semibold text-[#1F4E3D] tabular-nums shrink-0">
                    {mapSelectedPet.distanceKm.toFixed(1)} km
                  </span>
                </div>
                <p className="text-xs text-[#57534E] truncate mt-0.5">
                  {mapSelectedPet.breed} · {mapSelectedPet.ageLabel} · {formatStudTerms(mapSelectedPet)}
                </p>
                <p className="text-xs font-semibold text-[#1F4E3D] mt-1.5">
                  Tap to view profile & request
                </p>
              </div>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPets.length === 0 ? (
            <div className="bg-white border border-[#E7E0D5] rounded-2xl p-6 text-center space-y-3">
              <p className="text-base font-semibold text-[#1C1917]">
                No compatible matches within {filters.radiusKm} km
              </p>
              <p className="text-xs text-[#78716C] leading-relaxed">
                Expand your search radius or clear one of your active health or breed filters.
              </p>
              <div className="pt-1 flex items-center justify-center gap-2">
                {filters.radiusKm < 50 && (
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, radiusKm: 50 })}
                    className="h-10 px-4 rounded-xl bg-[#1F4E3D] text-white text-xs font-semibold"
                  >
                    Expand to 50 km
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="h-10 px-4 rounded-xl border border-[#DED6C8] text-xs font-semibold text-[#44403C]"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : (
            filteredPets.map((pet) => {
              const isShortlisted = shortlistedIds.includes(pet.id);
              const isRequested = sentRequests.some(
                (r) =>
                  r.direction === 'sent' &&
                  r.otherPetId === pet.id &&
                  r.myPetId === activeUserPet.id
              );

              return (
                <article
                  key={pet.id}
                  className="bg-white border border-black/[0.05] shadow-[0_2px_10px_-3px_rgba(28,25,23,0.05)] rounded-2xl p-3.5"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => setDetailPet(pet)}
                      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4E3D] rounded-2xl shrink-0"
                      aria-label={`View ${pet.petName}'s profile`}
                    >
                      <PetPortrait
                        variant={pet.illustration}
                        accentTint={pet.accentTint}
                        alt={`${pet.petName}, ${pet.breed}`}
                        className="w-[74px] h-[74px]"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailPet(pet)}
                          className="text-left min-w-0"
                        >
                          <div className="flex items-center gap-1.5">
                            <h2 className="text-base font-semibold text-[#1C1917] truncate">
                              {pet.petName}
                            </h2>
                            {pet.verified && (
                              <ShieldCheck
                                className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0"
                                aria-label="Verified profile"
                              />
                            )}
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-xs font-semibold text-[#1F4E3D] tabular-nums">
                            {pet.distanceKm.toFixed(1)} km
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleShortlist(pet.id)}
                            aria-label={
                              isShortlisted
                                ? `Remove ${pet.petName} from saved`
                                : `Save ${pet.petName}`
                            }
                            className={`min-h-[32px] min-w-[32px] -mr-1.5 flex items-center justify-center rounded-full ${
                              isShortlisted ? 'text-[#9A3412]' : 'text-[#A8A29E]'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${isShortlisted ? 'fill-current' : ''}`}
                            />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-[#44403C] mt-0.5 truncate">
                        {pet.breed}
                        <span className="mx-1 text-[#C7BFA9]" aria-hidden="true">·</span>
                        <span className="capitalize">{pet.gender}</span>
                        <span className="mx-1 text-[#C7BFA9]" aria-hidden="true">·</span>
                        <span className="tabular-nums">{pet.ageLabel}</span>
                      </p>

                      <p className="text-[11px] text-[#78716C] mt-0.5 truncate">
                        {pet.vaccinationUpToDate ? 'Vaccinated' : 'Unconfirmed'}
                        <span className="mx-1 text-[#D6CFC3]" aria-hidden="true">·</span>
                        <span>{formatStudTerms(pet)}</span>
                        {pet.pedigreeCertified && (
                          <>
                            <span className="mx-1 text-[#D6CFC3]" aria-hidden="true">·</span>
                            <span>{pet.registrationNumber || 'Pedigree'}</span>
                          </>
                        )}
                      </p>

                      <div className="mt-2.5 pt-2.5 border-t border-black/[0.05] flex items-center justify-between gap-2">
                        <div className="text-xs text-[#6B655E] truncate flex items-center gap-1 min-w-0">
                          <span className="truncate font-medium text-[#292524]">
                            {pet.owner.name.split(' ')[0]}
                          </span>
                          <span className="text-[#C7BFA9]" aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 tabular-nums text-[#1C1917] shrink-0">
                            <Star className="w-3 h-3 fill-[#B45309] text-[#B45309]" />
                            {pet.owner.rating.toFixed(1)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setDetailPet(pet)}
                          className={`min-h-[34px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            isRequested
                              ? 'bg-[#EFE9DD] text-[#1F4E3D]'
                              : 'bg-[#1F4E3D] hover:bg-[#173B2E] text-white'
                          }`}
                        >
                          {isRequested ? 'Requested' : 'View profile'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
      </div>

      {/* Filter Sheet */}
      <FilterSheet
        isOpen={filterSheetOpen}
        filters={filters}
        resultCount={filteredPets.length}
        activePetBreed={activeUserPet.breed}
        onChange={setFilters}
        onReset={resetAllFilters}
        onClose={() => setFilterSheetOpen(false)}
      />

      {/* Pet Detail Sheet */}
      <PetDetailSheet
        pet={detailPet}
        activeUserPet={activeUserPet}
        isShortlisted={detailPet ? shortlistedIds.includes(detailPet.id) : false}
        alreadyRequested={
          detailPet
            ? sentRequests.some(
                (r) =>
                  r.direction === 'sent' &&
                  r.otherPetId === detailPet.id &&
                  r.myPetId === activeUserPet.id
              )
            : false
        }
        onToggleShortlist={onToggleShortlist}
        onSendRequest={(pet, proposedDate, msg) =>
          onSendRequest(pet, activeUserPet, proposedDate, msg)
        }
        onReportPet={onReportPet}
        onClose={() => setDetailPet(null)}
      />
    </div>
  );
};
