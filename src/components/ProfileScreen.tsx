import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  Heart,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { OwnerReview, UserProfile } from '../types/petmate';

interface ProfileScreenProps {
  user: UserProfile;
  reviews: OwnerReview[];
  petCount: number;
  verifiedPetCount: number;
  completedMatchesCount: number;
  shortlistedCount: number;
  onUpdateProfile: (next: UserProfile) => void;
  onOpenMyPets: () => void;
  onOpenDiscover: () => void;
  onSignOut: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  reviews,
  petCount,
  verifiedPetCount,
  completedMatchesCount,
  shortlistedCount,
  onUpdateProfile,
  onOpenMyPets,
  onOpenDiscover,
  onSignOut,
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [city, setCity] = useState(user.city);
  const [neighborhood, setNeighborhood] = useState(user.neighborhood);
  const [bio, setBio] = useState(user.bio);

  const isVerifiedOwner = user.idVerified && verifiedPetCount > 0;

  const openEditor = () => {
    setFullName(user.fullName);
    setCity(user.city);
    setNeighborhood(user.neighborhood);
    setBio(user.bio);
    setEditOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim() || user.fullName;
    const parts = trimmedName.split(/\s+/);
    const firstName = parts[0] || trimmedName;
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : trimmedName.slice(0, 2).toUpperCase();

    onUpdateProfile({
      ...user,
      fullName: trimmedName,
      name: firstName,
      initials,
      city: city.trim() || user.city,
      neighborhood: neighborhood.trim() || user.neighborhood,
      bio: bio.trim(),
    });
    setEditOpen(false);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Pinned Mobile Header */}
      <div className="shrink-0 pb-3 border-b border-black/[0.06] flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-[#1C1917]">
            Profile
          </h1>
          <p className="text-xs text-[#6B655E] mt-0.5">
            Owner identity, trust score, and privacy settings.
          </p>
        </div>

        <button
          type="button"
          onClick={openEditor}
          className="min-h-[40px] px-3.5 rounded-full bg-white border border-black/[0.06] shadow-[0_1px_4px_rgba(28,25,23,0.04)] hover:border-[#1F4E3D]/40 text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
      </div>

      {/* Scrollable Profile Content */}
      <div className="flex-1 min-h-0 overflow-y-scroll petlist-scrollbar pr-1.5 pt-3 pb-4 space-y-4">
        {/* Owner Identity Card */}
        <section className="bg-white border border-black/[0.05] shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] rounded-2xl p-4 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-14 h-14 rounded-full bg-[#1F4E3D] text-white text-lg font-semibold flex items-center justify-center shrink-0 ring-4 ring-[#1F4E3D]/10">
              {user.initials}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-lg font-semibold text-[#1C1917] truncate">
                  {user.fullName}
                </h2>
                {isVerifiedOwner && (
                  <ShieldCheck
                    className="w-4 h-4 text-[#1F4E3D] shrink-0"
                    aria-label="Verified owner"
                  />
                )}
              </div>

              <p className="text-xs text-[#57534E] mt-0.5 truncate">
                {user.neighborhood}, {user.city}
                <span className="mx-1 text-[#C7BFA9]" aria-hidden="true">
                  ·
                </span>
                <span>
                  {isVerifiedOwner ? 'Verified owner' : 'Verification pending'}
                </span>
              </p>

              <p className="text-xs text-[#8C857D] mt-0.5 truncate">
                {user.email}
              </p>
            </div>
          </div>

          {user.bio && (
            <p className="text-xs text-[#44403C] leading-relaxed">{user.bio}</p>
          )}

          {/* 3-Column Trust & Activity Summary */}
          <div className="grid grid-cols-3 divide-x divide-black/[0.06] pt-3 border-t border-black/[0.05]">
            <div className="pr-2">
              <div className="text-[11px] text-[#8C857D]">Trust rating</div>
              <div className="text-base font-semibold text-[#1C1917] tabular-nums flex items-center gap-1 mt-0.5">
                <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" />
                <span>{user.rating.toFixed(1)}</span>
              </div>
              <div className="text-[11px] text-[#8C857D] tabular-nums">
                {user.totalRatings} reviews
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenMyPets}
              className="px-3 text-left hover:opacity-80 transition-opacity"
            >
              <div className="text-[11px] text-[#8C857D]">Pets</div>
              <div className="text-base font-semibold text-[#1C1917] tabular-nums mt-0.5">
                {petCount}
              </div>
              <div className="text-[11px] text-[#1F4E3D] tabular-nums">
                {verifiedPetCount} verified
              </div>
            </button>

            <div className="pl-3">
              <div className="text-[11px] text-[#8C857D]">Matches</div>
              <div className="text-base font-semibold text-[#1C1917] tabular-nums mt-0.5">
                {completedMatchesCount}
              </div>
              <div className="text-[11px] text-[#8C857D]">Completed</div>
            </div>
          </div>
        </section>

        {/* Verification & Account Settings */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold text-[#8C857D] px-1">
            Trust &amp; preferences
          </h3>

          <div className="bg-white border border-black/[0.05] shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] rounded-2xl divide-y divide-black/[0.05]">
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Phone className="w-4 h-4 text-[#1F4E3D] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1C1917]">
                    Phone OTP verified
                  </div>
                  <div className="text-xs text-[#78716C] tabular-nums truncate">
                    {user.phone}
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#1F4E3D] shrink-0">
                Verified
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ShieldCheck className="w-4 h-4 text-[#1F4E3D] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1C1917]">
                    Owner & health docs
                  </div>
                  <div className="text-xs text-[#78716C] truncate">
                    {verifiedPetCount > 0
                      ? `ID + ${verifiedPetCount} verified pet ${
                          verifiedPetCount === 1 ? 'profile' : 'profiles'
                        }`
                      : 'Upload a vet certificate in My pets'}
                  </div>
                </div>
              </div>
              <span
                className={`text-xs font-semibold shrink-0 ${
                  isVerifiedOwner ? 'text-[#1F4E3D]' : 'text-[#B45309]'
                }`}
              >
                {isVerifiedOwner ? 'Active' : 'Pending'}
              </span>
            </div>

            <button
              type="button"
              onClick={openEditor}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F2]/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <MapPin className="w-4 h-4 text-[#57534E] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1C1917]">
                    Discovery area
                  </div>
                  <div className="text-xs text-[#78716C] truncate">
                    {user.neighborhood}, {user.city} · ~500 m privacy zone
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A8A29E] shrink-0" />
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={user.matchNotifications}
              onClick={() =>
                onUpdateProfile({
                  ...user,
                  matchNotifications: !user.matchNotifications,
                })
              }
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F2]/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Bell className="w-4 h-4 text-[#57534E] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1C1917]">
                    Match request alerts
                  </div>
                  <div className="text-xs text-[#78716C] truncate">
                    Push notifications for new invitations
                  </div>
                </div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  user.matchNotifications ? 'bg-[#1F4E3D]' : 'bg-[#D6CFC3]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    user.matchNotifications ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenDiscover}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F2]/60 transition-colors rounded-b-2xl"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Heart className="w-4 h-4 text-[#9A3412] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1C1917]">
                    Saved shortlist
                  </div>
                  <div className="text-xs text-[#78716C] tabular-nums">
                    {shortlistedCount}{' '}
                    {shortlistedCount === 1 ? 'pet' : 'pets'} saved from Discover
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A8A29E] shrink-0" />
            </button>
          </div>
        </section>

        {/* Recent Reviews from Other Owners */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-semibold text-[#8C857D]">
              Recent owner reviews
            </h3>
            <span className="text-xs text-[#8C857D] tabular-nums">
              {user.rating.toFixed(1)} avg
            </span>
          </div>

          <div className="bg-white border border-black/[0.05] shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] rounded-2xl divide-y divide-black/[0.05]">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917] truncate">
                    {rev.reviewerName}
                  </span>
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    <span className="inline-flex items-center gap-0.5 font-medium text-[#1C1917] tabular-nums">
                      <Star className="w-3 h-3 fill-[#B45309] text-[#B45309]" />
                      {rev.rating.toFixed(1)}
                    </span>
                    <span className="text-[#8C857D]">{rev.dateLabel}</span>
                  </div>
                </div>
                <p className="text-xs text-[#44403C] leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Sign Out */}
        <button
          type="button"
          onClick={onSignOut}
          className="w-full min-h-[44px] rounded-2xl border border-black/[0.05] bg-white hover:bg-[#FAF7F2] shadow-[0_1px_4px_rgba(28,25,23,0.04)] text-xs font-semibold text-[#9A3412] inline-flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>

      {/* Edit Profile Bottom Sheet */}
      {editOpen && (
        <div
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
          onClick={() => setEditOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
          <div
            className="w-full bg-[#FAF7F2] rounded-t-3xl border-t border-[#E7E0D5] max-h-[86%] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2.5 pb-1 bg-white rounded-t-3xl flex justify-center">
              <div className="w-10 h-1 rounded-full bg-[#D6CFC3]" />
            </div>

            <div className="px-4 py-2.5 border-b border-[#E7E0D5] bg-white flex items-center justify-between gap-2">
              <h2
                id="edit-profile-title"
                className="text-lg font-semibold text-[#1C1917]"
              >
                Edit profile
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit profile"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2ECE1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="edit-profile-form"
              onSubmit={handleSave}
              className="px-4 py-4 overflow-y-auto petlist-scrollbar space-y-4 flex-1"
            >
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DED6C8] bg-white text-sm text-[#1C1917] focus:border-[#1F4E3D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profile-city"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="profile-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#DED6C8] bg-white text-sm text-[#1C1917] focus:border-[#1F4E3D] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-neighborhood"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    Neighborhood
                  </label>
                  <input
                    id="profile-neighborhood"
                    type="text"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#DED6C8] bg-white text-sm text-[#1C1917] focus:border-[#1F4E3D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-bio"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  About you
                </label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#DED6C8] bg-white text-sm text-[#1C1917] resize-none focus:border-[#1F4E3D] focus:outline-none"
                />
              </div>
            </form>

            <div className="p-4 border-t border-[#E7E0D5] bg-white">
              <button
                type="submit"
                form="edit-profile-form"
                className="w-full h-12 rounded-xl bg-[#1F4E3D] hover:bg-[#173B2E] text-white text-sm font-semibold transition-colors"
              >
                Save profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
