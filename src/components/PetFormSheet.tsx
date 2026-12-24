import React, { useEffect, useState } from 'react';
import { X, Upload, CheckCircle2, AlertTriangle, Trash2 } from 'lucide-react';
import {
  BreedingStatus,
  Gender,
  Species,
  StudFeeType,
  UserPet,
} from '../types/petmate';
import {
  MIN_BREEDING_AGE_MONTHS,
  computeAgeMonths,
  formatAgeLabel,
  isBreedingAgeEligible,
  pickIllustrationForBreed,
} from '../utils/breedingAge';

interface PetFormSheetProps {
  isOpen: boolean;
  editingPet: UserPet | null;
  onSave: (pet: UserPet, isNew: boolean) => void;
  onDelete?: (petId: string) => void;
  onClose: () => void;
}

const SPECIES_LIST: { value: Species; label: string }[] = [
  { value: 'dog', label: 'Dog' },
  { value: 'cat', label: 'Cat' },
  { value: 'rabbit', label: 'Rabbit' },
  { value: 'bird', label: 'Bird' },
  { value: 'horse', label: 'Horse' },
  { value: 'other', label: 'Other' },
];

const FEE_TYPES: { value: StudFeeType; label: string }[] = [
  { value: 'negotiable', label: 'Negotiable' },
  { value: 'pick_of_litter', label: 'Pick of litter' },
  { value: 'free', label: 'No fee' },
  { value: 'fee', label: 'Stud fee' },
];

export const PetFormSheet: React.FC<PetFormSheetProps> = ({
  isOpen,
  editingPet,
  onSave,
  onDelete,
  onClose,
}) => {
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState<Species>('dog');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [dateOfBirth, setDateOfBirth] = useState('2024-06-01');
  const [vaccinationUpToDate, setVaccinationUpToDate] = useState(true);
  const [pedigreeCertified, setPedigreeCertified] = useState(false);
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [studFeeType, setStudFeeType] = useState<StudFeeType>('negotiable');
  const [studFee, setStudFee] = useState('');
  const [breedingStatus, setBreedingStatus] =
    useState<BreedingStatus>('available');
  const [certificateFileName, setCertificateFileName] = useState('');
  const [description, setDescription] = useState('');
  const [attested, setAttested] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingPet) {
      setPetName(editingPet.petName);
      setSpecies(editingPet.species);
      setBreed(editingPet.breed);
      setGender(editingPet.gender);
      setDateOfBirth(editingPet.dateOfBirth);
      setVaccinationUpToDate(editingPet.vaccinationUpToDate);
      setPedigreeCertified(editingPet.pedigreeCertified);
      setRegistrationNumber(editingPet.registrationNumber || '');
      setStudFeeType(editingPet.studFeeType);
      setStudFee(editingPet.studFee ? String(editingPet.studFee) : '');
      setBreedingStatus(editingPet.breedingStatus);
      setCertificateFileName(editingPet.certificateFileName || '');
      setDescription(editingPet.description || '');
      setAttested(true);
    } else {
      setPetName('');
      setSpecies('dog');
      setBreed('');
      setGender('male');
      setDateOfBirth('2024-06-01');
      setVaccinationUpToDate(true);
      setPedigreeCertified(false);
      setRegistrationNumber('');
      setStudFeeType('negotiable');
      setStudFee('');
      setBreedingStatus('available');
      setCertificateFileName('');
      setDescription('');
      setAttested(false);
    }
  }, [isOpen, editingPet]);

  if (!isOpen) return null;

  const ageMonths = computeAgeMonths(dateOfBirth);
  const ageLabel = formatAgeLabel(ageMonths);
  const eligible = isBreedingAgeEligible(species, dateOfBirth);
  const minMonths = MIN_BREEDING_AGE_MONTHS[species] ?? 12;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCertificateFileName(file.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!petName.trim() || !breed.trim() || !dateOfBirth) return;

    const visual = editingPet
      ? {
          illustration: editingPet.illustration,
          accentTint: editingPet.accentTint,
        }
      : pickIllustrationForBreed(species, breed);

    const finalStatus: BreedingStatus = eligible
      ? breedingStatus
      : 'not_available';

    const savedPet: UserPet = {
      id: editingPet?.id || `my-pet-${Date.now()}`,
      petName: petName.trim(),
      species,
      breed: breed.trim(),
      gender,
      dateOfBirth,
      ageLabel,
      ageMonths,
      breedingEligible: eligible,
      breedingStatus: finalStatus,
      verified: editingPet?.verified ?? false,
      vaccinationUpToDate,
      pedigreeCertified,
      registrationNumber: pedigreeCertified
        ? registrationNumber.trim() || undefined
        : undefined,
      studFeeType,
      studFee:
        studFeeType === 'fee' && studFee
          ? Math.max(0, Number(studFee))
          : undefined,
      lastVetCheckup: editingPet?.lastVetCheckup || 'Dec 2026',
      certificateFileName: certificateFileName || undefined,
      description: description.trim() || undefined,
      illustration: visual.illustration,
      accentTint: visual.accentTint,
    };

    onSave(savedPet, !editingPet);
    onClose();
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pet-form-title"
    >
      <div
        className="w-full bg-[#FAF7F2] rounded-t-3xl border-t border-[#E7E0D5] max-h-[92%] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-1 bg-white rounded-t-3xl flex justify-center">
          <div className="w-10 h-1 rounded-full bg-[#D6CFC3]" />
        </div>

        {/* Header */}
        <div className="px-4 py-2.5 border-b border-[#E7E0D5] bg-white flex items-center justify-between gap-2">
          <h2
            id="pet-form-title"
            className="text-lg font-semibold text-[#1C1917]"
          >
            {editingPet ? `Edit ${editingPet.petName}` : 'Add pet profile'}
          </h2>
          <div className="flex items-center gap-1">
            {editingPet && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editingPet.id);
                  onClose();
                }}
                aria-label={`Remove ${editingPet.petName}`}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#9A3412] hover:bg-[#FAF7F2]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close form"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2ECE1]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Form */}
        <form
          id="pet-profile-form"
          onSubmit={handleSubmit}
          className="px-4 py-4 overflow-y-auto petlist-scrollbar space-y-4 flex-1"
        >
          {/* Pet Name */}
          <div>
            <label
              htmlFor="pet-name-input"
              className="block text-xs font-semibold text-[#1C1917] mb-1.5"
            >
              Pet name
            </label>
            <input
              id="pet-name-input"
              type="text"
              required
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              placeholder="e.g. Bruno"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DED6C8] bg-white text-sm text-[#1C1917] focus:border-[#1F4E3D] focus:outline-none"
            />
          </div>

          {/* Species */}
          <div>
            <span className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Species
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {SPECIES_LIST.map((s) => {
                const active = species === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setSpecies(s.value)}
                    className={`min-h-[38px] rounded-xl text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                        : 'bg-white text-[#44403C] border-[#E7E0D5]'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Breed */}
          <div>
            <label
              htmlFor="pet-breed-input"
              className="block text-xs font-semibold text-[#1C1917] mb-1.5"
            >
              Breed
            </label>
            <input
              id="pet-breed-input"
              type="text"
              required
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              placeholder="e.g. Labrador Retriever"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DED6C8] bg-white text-sm text-[#1C1917] focus:border-[#1F4E3D] focus:outline-none"
            />
          </div>

          {/* Gender + DOB */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Gender
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFE9DD] rounded-xl">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`min-h-[36px] rounded-lg text-xs font-semibold capitalize transition-colors ${
                      gender === g
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="pet-dob-input"
                className="block text-xs font-semibold text-[#1C1917] mb-1.5"
              >
                Date of birth
              </label>
              <input
                id="pet-dob-input"
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full h-[44px] px-3 rounded-xl border border-[#DED6C8] bg-white text-xs text-[#1C1917] tabular-nums focus:border-[#1F4E3D] focus:outline-none"
              />
            </div>
          </div>

          {/* Age-Eligibility Gate Notice */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              eligible
                ? 'bg-white border-[#E7E0D5] text-[#1F4E3D]'
                : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
            }`}
          >
            {eligible ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-semibold">Age: {ageLabel}</span>
              {' · '}
              {eligible
                ? `Meets recommended minimum breeding age (${minMonths}+ months for ${species}s).`
                : `Under recommended minimum (${minMonths} months for ${species}s). Profile will save as Not available until eligible.`}
            </div>
          </div>

          {/* Breeding Status (when eligible) */}
          {eligible && (
            <div>
              <span className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Breeding availability
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { value: 'available' as const, label: 'Available' },
                  { value: 'resting' as const, label: 'Resting' },
                  { value: 'matched' as const, label: 'Matched' },
                  { value: 'not_available' as const, label: 'Not available' },
                ].map((st) => (
                  <button
                    key={st.value}
                    type="button"
                    onClick={() => setBreedingStatus(st.value)}
                    className={`min-h-[38px] rounded-xl text-xs font-medium border transition-colors ${
                      breedingStatus === st.value
                        ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                        : 'bg-white text-[#44403C] border-[#E7E0D5]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Health & Pedigree Toggles */}
          <div className="bg-white border border-[#E7E0D5] rounded-2xl divide-y divide-[#F0EAE0]">
            <button
              type="button"
              role="switch"
              aria-checked={vaccinationUpToDate}
              onClick={() => setVaccinationUpToDate((v) => !v)}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left"
            >
              <div>
                <div className="text-sm font-medium text-[#1C1917]">
                  Vaccinations up to date
                </div>
                <div className="text-[11px] text-[#78716C]">
                  Rabies and annual core boosters current
                </div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  vaccinationUpToDate ? 'bg-[#1F4E3D]' : 'bg-[#D6CFC3]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    vaccinationUpToDate ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={pedigreeCertified}
              onClick={() => setPedigreeCertified((v) => !v)}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left"
            >
              <div>
                <div className="text-sm font-medium text-[#1C1917]">
                  Pedigree / KCI registered
                </div>
                <div className="text-[11px] text-[#78716C]">
                  Include registry number on profile
                </div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  pedigreeCertified ? 'bg-[#1F4E3D]' : 'bg-[#D6CFC3]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    pedigreeCertified ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            {pedigreeCertified && (
              <div className="px-3.5 py-3">
                <input
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="Registration number (e.g. KCI-482910)"
                  aria-label="Registration number"
                  className="w-full h-10 px-3 rounded-xl border border-[#DED6C8] bg-[#FAF7F2] text-xs text-[#1C1917] focus:border-[#1F4E3D] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Health Certificate Upload */}
          <div>
            <span className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Health / vaccination certificate
            </span>
            <label className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-dashed border-[#C9BFAF] bg-white hover:bg-[#FAF7F2] flex items-center justify-between gap-3 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5 min-w-0">
                <Upload className="w-4 h-4 text-[#1F4E3D] shrink-0" />
                <span className="text-xs text-[#44403C] truncate">
                  {certificateFileName || 'Upload vet certificate (JPG, PNG, or PDF)'}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#1F4E3D] shrink-0">
                {certificateFileName ? 'Replace' : 'Choose'}
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <p className="text-[11px] text-[#78716C] mt-1">
              Profiles earn the Verified badge after admin review of uploaded vet docs.
            </p>
          </div>

          {/* Breeding Terms */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#1C1917]">
              Breeding terms
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {FEE_TYPES.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setStudFeeType(f.value)}
                  className={`min-h-[38px] rounded-xl text-xs font-medium border transition-colors ${
                    studFeeType === f.value
                      ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                      : 'bg-white text-[#44403C] border-[#E7E0D5]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {studFeeType === 'fee' && (
              <input
                type="number"
                min={0}
                value={studFee}
                onChange={(e) => setStudFee(e.target.value)}
                placeholder="Stud fee amount in ₹ (INR)"
                aria-label="Stud fee amount in INR"
                className="w-full h-10 px-3 rounded-xl border border-[#DED6C8] bg-white text-xs text-[#1C1917] tabular-nums"
              />
            )}
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="pet-notes-input"
              className="block text-xs font-semibold text-[#1C1917] mb-1.5"
            >
              Temperament & notes
            </label>
            <textarea
              id="pet-notes-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Friendly, indoor raised, health checked..."
              className="w-full p-3 rounded-xl border border-[#DED6C8] bg-white text-xs text-[#1C1917] resize-none focus:border-[#1F4E3D] focus:outline-none"
            />
          </div>

          {/* Self-attestation checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-[#57534E] cursor-pointer pb-1">
            <input
              type="checkbox"
              checked={attested}
              onChange={(e) => setAttested(e.target.checked)}
              required
              className="mt-0.5 accent-[#1F4E3D] rounded"
            />
            <span>
              I confirm the date of birth and health details provided for this pet are accurate.
            </span>
          </label>
        </form>

        {/* Sticky Footer CTA */}
        <div className="p-4 border-t border-[#E7E0D5] bg-white">
          <button
            type="submit"
            form="pet-profile-form"
            className="w-full h-12 rounded-xl bg-[#1F4E3D] hover:bg-[#173B2E] text-white text-sm font-semibold transition-colors"
          >
            {editingPet ? 'Save changes' : 'Save pet profile'}
          </button>
        </div>
      </div>
    </div>
  );
};
