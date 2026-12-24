import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Star,
  MapPin,
  FileCheck2,
  Flag,
  Heart,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Phone,
} from 'lucide-react';
import { DiscoverPet, ReportReason, UserPet } from '../types/petmate';
import { PetPortrait } from './PetPortrait';

interface PetDetailSheetProps {
  pet: DiscoverPet | null;
  activeUserPet: UserPet;
  isShortlisted: boolean;
  alreadyRequested: boolean;
  onToggleShortlist: (petId: string) => void;
  onSendRequest: (pet: DiscoverPet, proposedDate: string, message: string) => void;
  onReportPet: (pet: DiscoverPet, reason: ReportReason, details: string) => void;
  onClose: () => void;
}

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'underage_pet', label: 'Pet appears under breeding age' },
  { value: 'no_health_docs', label: 'Misleading health or vaccine claim' },
  { value: 'spam', label: 'Duplicate or spam listing' },
  { value: 'scam', label: 'Suspicious fee or scam behavior' },
  { value: 'abuse_concern', label: 'Animal welfare concern' },
];

export const PetDetailSheet: React.FC<PetDetailSheetProps> = ({
  pet,
  activeUserPet,
  isShortlisted,
  alreadyRequested,
  onToggleShortlist,
  onSendRequest,
  onReportPet,
  onClose,
}) => {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [proposedDate, setProposedDate] = useState('2026-12-28');
  const [message, setMessage] = useState('');
  const [sharedLineageAck, setSharedLineageAck] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('no_health_docs');
  const [reportDetails, setReportDetails] = useState('');

  if (!pet) return null;

  const formatStudTerms = () => {
    switch (pet.studFeeType) {
      case 'fee':
        return pet.studFee ? `₹${pet.studFee.toLocaleString('en-IN')} stud fee` : 'Stud fee';
      case 'pick_of_litter':
        return 'Pick of litter';
      case 'free':
        return 'No fee (mutual)';
      case 'negotiable':
        return 'Terms negotiable';
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultMsg =
      message.trim() ||
      `Hi ${pet.owner.name.split(' ')[0]}, interested in introducing ${activeUserPet.petName} (${activeUserPet.breed}) and ${pet.petName}. Happy to share vet records first.`;
    onSendRequest(pet, proposedDate, defaultMsg);
    setShowRequestForm(false);
    setMessage('');
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReportPet(pet, reportReason, reportDetails.trim() || 'Flagged from Discover detail view');
    setShowReportForm(false);
    setReportDetails('');
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pet-detail-title"
    >
      <div
        className="w-full bg-[#FAF7F2] rounded-t-3xl border-t border-[#E7E0D5] max-h-[92%] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="pt-2.5 pb-1 bg-white rounded-t-3xl flex justify-center">
          <div className="w-10 h-1 rounded-full bg-[#D6CFC3]" />
        </div>

        {/* Top bar */}
        <div className="px-4 py-2.5 border-b border-[#E7E0D5] flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium text-[#78716C] truncate">
              Matching for {activeUserPet.petName}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleShortlist(pet.id)}
              aria-label={isShortlisted ? 'Remove from shortlist' : 'Save to shortlist'}
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full transition-colors ${
                isShortlisted
                  ? 'text-[#9A3412] bg-[#9A3412]/10'
                  : 'text-[#57534E] hover:bg-[#F2ECE1]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isShortlisted ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setShowReportForm((v) => !v)}
              aria-label="Report profile"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2ECE1] transition-colors"
            >
              <Flag className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close pet profile"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2ECE1] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable details */}
        <div className="px-5 py-5 overflow-y-auto space-y-5">
          {/* Header identity */}
          <div className="flex items-start gap-4">
            <PetPortrait
              variant={pet.illustration}
              accentTint={pet.accentTint}
              alt={`${pet.petName} portrait`}
              className="w-24 h-24"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="pet-detail-title"
                  className="text-2xl font-semibold text-[#1C1917] truncate"
                >
                  {pet.petName}
                </h2>
                <span className="text-xs font-semibold text-[#1F4E3D] tabular-nums whitespace-nowrap shrink-0">
                  {pet.distanceKm.toFixed(1)} km away
                </span>
              </div>
              <p className="text-sm text-[#44403C] mt-0.5">
                {pet.breed}
                <span className="mx-1.5 text-[#A8A29E]" aria-hidden="true">·</span>
                <span className="capitalize">{pet.gender}</span>
                <span className="mx-1.5 text-[#A8A29E]" aria-hidden="true">·</span>
                <span className="tabular-nums">{pet.ageLabel}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-[#57534E]">
                {pet.verified ? (
                  <span className="inline-flex items-center gap-1 text-[#1F4E3D] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Docs admin-verified
                  </span>
                ) : (
                  <span className="text-[#78716C]">Owner-disclosed health info</span>
                )}
                <span aria-hidden="true" className="text-[#D6CFC3]">·</span>
                <span>{formatStudTerms()}</span>
              </div>
            </div>
          </div>

          {/* Key facts grid */}
          <div className="grid grid-cols-3 gap-3 bg-white border border-[#E7E0D5] rounded-2xl p-4">
            <div>
              <div className="text-[11px] text-[#78716C]">Weight</div>
              <div className="text-sm font-semibold text-[#1C1917] tabular-nums mt-0.5">
                {pet.weightKg} kg
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#78716C]">Coat</div>
              <div className="text-sm font-semibold text-[#1C1917] mt-0.5 truncate">
                {pet.coatColor}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#78716C]">Registry</div>
              <div className="text-sm font-semibold text-[#1C1917] tabular-nums mt-0.5 truncate">
                {pet.registrationNumber || 'Unregistered'}
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <h3 className="text-xs font-semibold text-[#78716C] mb-1.5">
              Temperament & notes
            </h3>
            <p className="text-sm text-[#292524] leading-relaxed">{pet.description}</p>
          </div>

          {/* Health & Responsible Breeding Disclosure */}
          <div className="bg-white border border-[#E7E0D5] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                Health & vaccination disclosure
              </h3>
              {pet.healthChecks.certificateUploaded && (
                <button
                  type="button"
                  onClick={() => setShowCertModal((v) => !v)}
                  className="text-xs font-semibold text-[#1F4E3D] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  {showCertModal ? 'Hide certificate' : 'Preview document'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#78716C]">Vaccinations</span>
                <p className="font-medium text-[#1C1917] mt-0.5">
                  {pet.vaccinationUpToDate ? 'Up to date (claimed)' : 'Not updated'}
                </p>
              </div>
              <div>
                <span className="text-[#78716C]">Last vet checkup</span>
                <p className="font-medium text-[#1C1917] mt-0.5">
                  {pet.healthChecks.lastVetCheckup}
                </p>
              </div>
              {pet.healthChecks.hipScoreOrEquivalent && (
                <div>
                  <span className="text-[#78716C]">Screening result</span>
                  <p className="font-medium text-[#1C1917] mt-0.5">
                    {pet.healthChecks.hipScoreOrEquivalent}
                  </p>
                </div>
              )}
              <div>
                <span className="text-[#78716C]">Age eligibility</span>
                <p className="font-medium text-[#1F4E3D] mt-0.5">
                  Eligible ({pet.ageLabel})
                </p>
              </div>
            </div>

            {showCertModal && pet.healthChecks.certificateUploaded && (
              <div className="mt-2 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs space-y-1.5">
                <div className="font-semibold text-[#1C1917]">
                  {pet.healthChecks.certificateTitle || 'Uploaded Veterinary Certificate'}
                </div>
                <p className="text-[#57534E]">
                  {pet.verified
                    ? 'Reviewed by PetMate verification team against owner-submitted clinic seal and date.'
                    : 'Uploaded by owner — pending manual team review.'}
                </p>
              </div>
            )}

            {!pet.verified && (
              <p className="text-[11px] text-[#78716C] pt-1 border-t border-[#F0EAE0]">
                Health details above are disclosed by the owner. Ask to inspect original vet booklets at meetup.
              </p>
            )}
          </div>

          {/* Owner & Trust Card */}
          <div className="bg-white border border-[#E7E0D5] rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[#1C1917] truncate">
                  {pet.owner.name}
                </span>
                {pet.owner.phoneVerified && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#57534E]">
                    <Phone className="w-3 h-3 text-[#1F4E3D]" />
                    Phone verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-[#78716C] mt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {pet.owner.neighborhood}, {pet.owner.city}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#1C1917] font-medium tabular-nums">
                  <Star className="w-3 h-3 fill-[#B45309] text-[#B45309]" />
                  {pet.owner.rating.toFixed(1)} ({pet.owner.totalRatings})
                </span>
              </div>
            </div>
          </div>

          {/* Report inline form */}
          {showReportForm && (
            <form
              onSubmit={handleReportSubmit}
              className="bg-white border border-[#E7D3CE] rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#9A3412]">
                  Report listing
                </span>
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="text-xs text-[#78716C] hover:text-[#1C1917]"
                >
                  Cancel
                </button>
              </div>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value as ReportReason)}
                className="w-full h-11 px-3 rounded-xl border border-[#DED6C8] bg-[#FAF7F2] text-sm text-[#1C1917]"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Share brief context for our review team..."
                className="w-full p-3 rounded-xl border border-[#DED6C8] bg-[#FAF7F2] text-sm text-[#1C1917] resize-none"
              />
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#9A3412] text-white text-sm font-semibold hover:bg-[#7C2D12] transition-colors"
              >
                Submit report
              </button>
            </form>
          )}

          {/* Match request composer */}
          {showRequestForm && !alreadyRequested && (
            <form
              onSubmit={handleRequestSubmit}
              className="bg-white border border-[#1F4E3D]/30 rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  Match request for {pet.petName}
                </h3>
                <span className="text-xs text-[#57534E]">
                  Offering {activeUserPet.petName}
                </span>
              </div>

              <div>
                <label
                  htmlFor="proposed-date"
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Preferred meetup date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="proposed-date"
                    type="date"
                    value={proposedDate}
                    onChange={(e) => setProposedDate(e.target.value)}
                    required
                    className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#DED6C8] bg-[#FAF7F2] text-sm text-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="request-message"
                  className="block text-xs font-medium text-[#57534E] mb-1"
                >
                  Note to {pet.owner.name.split(' ')[0]}
                </label>
                <textarea
                  id="request-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Hi ${pet.owner.name.split(' ')[0]}, interested in a calm introduction between ${activeUserPet.petName} and ${pet.petName}...`}
                  className="w-full p-3 rounded-xl border border-[#DED6C8] bg-[#FAF7F2] text-sm text-[#1C1917] resize-none"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#57534E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sharedLineageAck}
                  onChange={(e) => setSharedLineageAck(e.target.checked)}
                  required
                  className="mt-0.5 accent-[#1F4E3D] rounded"
                />
                <span>
                  I confirm {activeUserPet.petName} and {pet.petName} do not share known parents or the same litter.
                </span>
              </label>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowRequestForm(false)}
                  className="flex-1 h-11 rounded-xl border border-[#DED6C8] text-sm font-medium text-[#44403C] hover:bg-[#FAF7F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[2] h-11 rounded-xl bg-[#1F4E3D] text-white text-sm font-semibold hover:bg-[#173B2E] transition-colors"
                >
                  Send match request
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sticky bottom CTA */}
        <div className="p-4 border-t border-[#E7E0D5] bg-white">
          {alreadyRequested ? (
            <div className="w-full h-12 rounded-xl bg-[#EFE9DD] text-[#1F4E3D] text-sm font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Match request sent
            </div>
          ) : !showRequestForm ? (
            <button
              type="button"
              onClick={() => setShowRequestForm(true)}
              className="w-full h-12 rounded-xl bg-[#1F4E3D] text-white text-sm font-semibold hover:bg-[#173B2E] transition-colors flex items-center justify-center gap-2"
            >
              Request match for {activeUserPet.petName}
            </button>
          ) : (
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#78716C]">
              <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" />
              <span>Your phone number is shared only if {pet.owner.name.split(' ')[0]} accepts</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
