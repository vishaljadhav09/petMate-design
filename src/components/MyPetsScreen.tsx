import React, { useState } from 'react';
import {
  Plus,
  ShieldCheck,
  FileCheck2,
  Compass,
  ChevronDown,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import { BreedingStatus, UserPet } from '../types/petmate';
import { PetPortrait } from './PetPortrait';
import { PetFormSheet } from './PetFormSheet';

interface MyPetsScreenProps {
  pets: UserPet[];
  onSavePet: (pet: UserPet, isNew: boolean) => void;
  onUpdateStatus: (petId: string, status: BreedingStatus) => void;
  onDeletePet: (petId: string) => void;
  onFindMatchesForPet: (petId: string) => void;
}

const STATUS_OPTIONS: {
  value: BreedingStatus;
  label: string;
  chipStyle: string;
}[] = [
  {
    value: 'available',
    label: 'Available',
    chipStyle: 'bg-[#1F4E3D]/10 text-[#1F4E3D] hover:bg-[#1F4E3D]/15',
  },
  {
    value: 'resting',
    label: 'Resting',
    chipStyle: 'bg-[#F1ECE3] text-[#57534E] hover:bg-[#E7E0D4]',
  },
  {
    value: 'matched',
    label: 'Matched',
    chipStyle: 'bg-[#EDE9F2] text-[#4C1D95] hover:bg-[#E2DCF0]',
  },
  {
    value: 'not_available',
    label: 'Paused',
    chipStyle: 'bg-[#F4F1EC] text-[#78716C] hover:bg-[#EAE4DC]',
  },
];

export const MyPetsScreen: React.FC<MyPetsScreenProps> = ({
  pets,
  onSavePet,
  onUpdateStatus,
  onDeletePet,
  onFindMatchesForPet,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<UserPet | null>(null);
  const [openStatusPetId, setOpenStatusPetId] = useState<string | null>(null);

  const availableCount = pets.filter(
    (p) => p.breedingStatus === 'available'
  ).length;
  const verifiedCount = pets.filter((p) => p.verified).length;

  const openCreate = () => {
    setEditingPet(null);
    setFormOpen(true);
  };

  const openEdit = (pet: UserPet) => {
    setEditingPet(pet);
    setFormOpen(true);
  };

  const formatStudTerms = (pet: UserPet) => {
    switch (pet.studFeeType) {
      case 'fee':
        return pet.studFee
          ? `₹${pet.studFee.toLocaleString('en-IN')}`
          : 'Stud fee';
      case 'pick_of_litter':
        return 'Pick of litter';
      case 'free':
        return 'No fee';
      case 'negotiable':
        return 'Negotiable';
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Pinned Mobile Header */}
      <div className="shrink-0 pb-3 border-b border-black/[0.06]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-[#1C1917]">
              My pets
            </h1>
            <p className="text-xs text-[#6B655E] mt-0.5 tabular-nums">
              {pets.length} {pets.length === 1 ? 'pet' : 'pets'} · {availableCount}{' '}
              available · {verifiedCount} verified
            </p>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="min-h-[40px] px-3.5 rounded-full bg-[#1F4E3D] hover:bg-[#173B2E] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add pet
          </button>
        </div>
      </div>

      {/* Scrollable Compact Pet Cards */}
      <div className="flex-1 min-h-0 overflow-y-scroll petlist-scrollbar pr-1.5 pt-3 pb-4 space-y-2.5">
        {pets.length === 0 ? (
          <div className="bg-white border border-black/[0.05] shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] rounded-2xl p-7 text-center space-y-3 mt-2">
            <p className="text-base font-semibold text-[#1C1917]">
              No pets added yet
            </p>
            <p className="text-xs text-[#78716C] leading-relaxed max-w-[260px] mx-auto">
              Add your pet&apos;s breed, age, and vaccination records to discover compatible matches nearby.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={openCreate}
                className="h-10 px-4 rounded-xl bg-[#1F4E3D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add your first pet
              </button>
            </div>
          </div>
        ) : (
          pets.map((pet) => {
            const statusMeta =
              STATUS_OPTIONS.find((s) => s.value === pet.breedingStatus) ||
              STATUS_OPTIONS[0];
            const statusMenuOpen = openStatusPetId === pet.id;

            return (
              <article
                key={pet.id}
                className="relative bg-white border border-black/[0.05] shadow-[0_2px_10px_-3px_rgba(28,25,23,0.05)] rounded-2xl p-3.5"
              >
                {/* Compact Main Row */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openEdit(pet)}
                    aria-label={`Edit ${pet.petName}`}
                    className="shrink-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4E3D]"
                  >
                    <PetPortrait
                      variant={pet.illustration}
                      accentTint={pet.accentTint}
                      alt={`${pet.petName}, ${pet.breed}`}
                      className="w-14 h-14"
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    {/* Name + Compact Status Selector */}
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(pet)}
                        className="flex items-center gap-1.5 min-w-0 text-left"
                      >
                        <h2 className="text-[15px] font-semibold text-[#1C1917] truncate">
                          {pet.petName}
                        </h2>
                        {pet.verified && (
                          <ShieldCheck
                            className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0"
                            aria-label="Verified profile"
                          />
                        )}
                      </button>

                      {/* Compact Status Selector Menu */}
                      {pet.breedingEligible ? (
                        <div className="relative shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenStatusPetId(statusMenuOpen ? null : pet.id)
                            }
                            aria-expanded={statusMenuOpen}
                            aria-label={`Change breeding status for ${pet.petName}`}
                            className={`h-7 px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${statusMeta.chipStyle}`}
                          >
                            <span>{statusMeta.label}</span>
                            <ChevronDown
                              className={`w-3 h-3 transition-transform ${
                                statusMenuOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {statusMenuOpen && (
                            <>
                              <div
                                className="fixed inset-0 z-20"
                                onClick={() => setOpenStatusPetId(null)}
                                aria-hidden="true"
                              />
                              <div className="absolute right-0 mt-1.5 w-32 z-30 bg-white border border-black/[0.08] rounded-2xl shadow-lg p-1 space-y-0.5">
                                {STATUS_OPTIONS.map((opt) => {
                                  const selected =
                                    pet.breedingStatus === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      onClick={() => {
                                        onUpdateStatus(pet.id, opt.value);
                                        setOpenStatusPetId(null);
                                      }}
                                      className={`w-full min-h-[36px] px-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-medium transition-colors ${
                                        selected
                                          ? 'bg-[#F2ECE1] text-[#1C1917] font-semibold'
                                          : 'text-[#44403C] hover:bg-[#FAF7F2]'
                                      }`}
                                    >
                                      <span>{opt.label}</span>
                                      {selected && (
                                        <Check className="w-3.5 h-3.5 text-[#1F4E3D]" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] font-medium text-[#B45309] whitespace-nowrap shrink-0">
                          Under age
                        </span>
                      )}
                    </div>

                    {/* Line 2: Breed · Gender · Age */}
                    <p className="text-xs text-[#44403C] mt-0.5 truncate">
                      {pet.breed}
                      <span className="mx-1 text-[#C7BFA9]" aria-hidden="true">
                        ·
                      </span>
                      <span className="capitalize">{pet.gender}</span>
                      <span className="mx-1 text-[#C7BFA9]" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums">{pet.ageLabel}</span>
                    </p>

                    {/* Line 3: Compact Health & Terms */}
                    <p className="text-[11px] text-[#8C857D] mt-0.5 truncate">
                      {pet.vaccinationUpToDate
                        ? 'Vaccinated'
                        : 'Vaccines needed'}
                      <span className="mx-1 text-[#D6CFC3]" aria-hidden="true">
                        ·
                      </span>
                      <span>{formatStudTerms(pet)}</span>
                      {pet.registrationNumber && (
                        <>
                          <span
                            className="mx-1 text-[#D6CFC3]"
                            aria-hidden="true"
                          >
                            ·
                          </span>
                          <span>{pet.registrationNumber}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Slim Action Strip */}
                <div className="mt-2.5 pt-2 border-t border-black/[0.05] flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => openEdit(pet)}
                      className="font-medium text-[#6B655E] hover:text-[#1C1917] transition-colors whitespace-nowrap"
                    >
                      Edit profile
                    </button>

                    <span className="text-[#D6CFC3]" aria-hidden="true">
                      ·
                    </span>

                    {pet.certificateFileName ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#1F4E3D] font-medium truncate">
                        <FileCheck2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          {pet.verified ? 'Vet doc verified' : 'Doc uploaded'}
                        </span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEdit(pet)}
                        className="text-[11px] font-medium text-[#B45309] hover:underline truncate"
                      >
                        + Add vet doc
                      </button>
                    )}
                  </div>

                  {pet.breedingEligible && pet.breedingStatus === 'available' ? (
                    <button
                      type="button"
                      onClick={() => onFindMatchesForPet(pet.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[#1F4E3D] hover:text-[#173B2E] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Matches</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#8C857D] whitespace-nowrap shrink-0">
                      Hidden
                    </span>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Add / Edit Pet Sheet */}
      <PetFormSheet
        isOpen={formOpen}
        editingPet={editingPet}
        onSave={onSavePet}
        onDelete={onDeletePet}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
};
