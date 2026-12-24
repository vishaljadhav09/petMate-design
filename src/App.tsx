import React, { useState } from 'react';
import { Compass, PawPrint, Mail, User, CheckCircle2 } from 'lucide-react';
import {
  AppTab,
  BreedingStatus,
  DiscoverPet,
  MatchRequestItem,
  ReportReason,
  RequestStatus,
  UserPet,
  UserProfile,
} from './types/petmate';
import {
  CURRENT_USER,
  DISCOVER_PETS,
  INITIAL_MATCH_REQUESTS,
  OWNER_REVIEWS,
  USER_PETS,
} from './data/mockPets';
import { DiscoverScreen } from './components/DiscoverScreen';
import { RequestsScreen } from './components/RequestsScreen';
import { MyPetsScreen } from './components/MyPetsScreen';
import { ProfileScreen } from './components/ProfileScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('discover');
  const [userProfile, setUserProfile] = useState<UserProfile>(CURRENT_USER);
  const [userPets, setUserPets] = useState<UserPet[]>(USER_PETS);
  const [activeDiscoverPetId, setActiveDiscoverPetId] = useState<string>(
    USER_PETS[0].id
  );
  const [shortlistedIds, setShortlistedIds] = useState<string[]>(['pet-daisy-01']);
  const [matchRequests, setMatchRequests] = useState<MatchRequestItem[]>(
    INITIAL_MATCH_REQUESTS
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const handleToggleShortlist = (petId: string) => {
    setShortlistedIds((prev) => {
      const exists = prev.includes(petId);
      const next = exists ? prev.filter((id) => id !== petId) : [...prev, petId];
      showToast(exists ? 'Removed from saved' : 'Saved to shortlist');
      return next;
    });
  };

  const handleSendRequest = (
    pet: DiscoverPet,
    senderPet: UserPet,
    proposedDate: string,
    message: string
  ) => {
    const newReq: MatchRequestItem = {
      id: `req-${Date.now()}`,
      direction: 'sent',
      otherOwnerName: pet.owner.name,
      otherOwnerPhone: '+91 98221 67410',
      otherOwnerRating: pet.owner.rating,
      otherOwnerCity: pet.owner.city,
      otherOwnerVerified: pet.owner.verifiedOwner,
      otherPetId: pet.id,
      otherPetName: pet.petName,
      otherPetBreed: pet.breed,
      otherPetGender: pet.gender,
      otherPetAgeLabel: pet.ageLabel,
      otherPetIllustration: pet.illustration,
      otherPetAccentTint: pet.accentTint,
      myPetId: senderPet.id,
      myPetName: senderPet.petName,
      myPetIllustration: senderPet.illustration,
      myPetAccentTint: senderPet.accentTint,
      proposedDate,
      message,
      timeAgoLabel: 'Just now',
      status: 'new',
    };
    setMatchRequests((prev) => [newReq, ...prev]);
    showToast(`Match request sent to ${pet.owner.name.split(' ')[0]}`);
  };

  const handleRespondToRequest = (id: string, status: RequestStatus) => {
    setMatchRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status } : req))
    );
    if (status === 'accepted') {
      showToast('Match accepted. Contact number unlocked.');
    } else if (status === 'declined') {
      showToast('Request declined.');
    } else if (status === 'completed') {
      showToast('Match marked completed. You can now rate the owner.');
    }
  };

  const handleWithdrawRequest = (id: string) => {
    setMatchRequests((prev) => prev.filter((req) => req.id !== id));
    showToast('Request withdrawn.');
  };

  const handleRateOwner = (id: string, rating: number) => {
    setMatchRequests((prev) =>
      prev.map((req) =>
        req.id === id ? { ...req, myRatingGiven: rating } : req
      )
    );
    showToast(`Submitted ${rating}-star owner rating.`);
  };

  const handleCopyPhone = async (phone: string, ownerName: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      showToast(`Copied ${ownerName.split(' ')[0]}'s number`);
    } catch {
      showToast(`${ownerName.split(' ')[0]}: ${phone}`);
    }
  };

  const handleSavePet = (savedPet: UserPet, isNew: boolean) => {
    setUserPets((prev) => {
      if (isNew) {
        return [savedPet, ...prev];
      }
      return prev.map((p) => (p.id === savedPet.id ? savedPet : p));
    });
    if (isNew) {
      setActiveDiscoverPetId(savedPet.id);
      showToast(
        savedPet.breedingEligible
          ? `${savedPet.petName} added to My pets`
          : `${savedPet.petName} saved as not yet breeding age`
      );
    } else {
      showToast(`${savedPet.petName}'s profile updated`);
    }
  };

  const handleUpdatePetStatus = (petId: string, status: BreedingStatus) => {
    setUserPets((prev) =>
      prev.map((p) => (p.id === petId ? { ...p, breedingStatus: status } : p))
    );
    const label =
      status === 'not_available'
        ? 'Not available'
        : status.charAt(0).toUpperCase() + status.slice(1);
    showToast(`Status updated to ${label}`);
  };

  const handleDeletePet = (petId: string) => {
    setUserPets((prev) => {
      const next = prev.filter((p) => p.id !== petId);
      if (activeDiscoverPetId === petId && next.length > 0) {
        setActiveDiscoverPetId(next[0].id);
      }
      return next;
    });
    showToast('Pet profile removed');
  };

  const handleFindMatchesForPet = (petId: string) => {
    setActiveDiscoverPetId(petId);
    setActiveTab('discover');
  };

  const handleUpdateProfile = (next: UserProfile) => {
    const toggledNotif =
      next.matchNotifications !== userProfile.matchNotifications;
    setUserProfile(next);
    if (toggledNotif) {
      showToast(
        next.matchNotifications
          ? 'Match request alerts enabled'
          : 'Match request alerts muted'
      );
    } else {
      showToast('Profile updated');
    }
  };

  const handleReportPet = (
    pet: DiscoverPet,
    _reason: ReportReason,
    _details: string
  ) => {
    showToast(`Report submitted for ${pet.petName}.`);
  };

  const newInboxBadge = matchRequests.filter(
    (r) => r.direction === 'inbox' && r.status === 'new'
  ).length;

  const verifiedPetCount = userPets.filter((p) => p.verified).length;
  const completedMatchesCount =
    4 + matchRequests.filter((r) => r.status === 'completed').length;

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'my_pets', label: 'My pets', icon: PawPrint },
    {
      id: 'requests',
      label: 'Requests',
      icon: Mail,
      badge: newInboxBadge > 0 ? newInboxBadge : undefined,
    },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const renderEmptyDiscoverFallback = () => (
    <div className="bg-white border border-[#E7E0D5] rounded-2xl p-6 text-center space-y-3 mt-8">
      <h1 className="text-2xl font-semibold text-[#1C1917]">Add a pet first</h1>
      <p className="text-sm text-[#57534E] leading-relaxed">
        Create a pet profile in My pets to start discovering compatible matches nearby.
      </p>
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setActiveTab('my_pets')}
          className="h-11 px-5 rounded-xl bg-[#1F4E3D] text-white text-sm font-semibold"
        >
          Go to My pets
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh w-full bg-[#ECE6DC] flex items-center justify-center md:p-6">
      {/* Native Mobile App Viewport */}
      <div className="relative w-full h-dvh md:w-[412px] md:h-[844px] md:max-h-[92dvh] bg-[#FAF7F2] md:rounded-[34px] md:border md:border-black/[0.08] md:shadow-[0_24px_60px_-15px_rgba(28,25,23,0.18)] overflow-hidden flex flex-col">
        {/* Mobile Top App Bar */}
        <header className="shrink-0 h-14 px-4 bg-[#FAF7F2]/90 backdrop-blur-xl border-b border-black/[0.06] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className="font-display text-[23px] font-bold tracking-[-0.03em] text-[#1C1917] whitespace-nowrap shrink-0"
          >
            PetMate<span className="text-[#1F4E3D]">.</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="min-h-[40px] pl-1.5 pr-2.5 py-1 rounded-full hover:bg-black/[0.04] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-full bg-[#1F4E3D] text-white text-[11px] font-semibold flex items-center justify-center">
              {userProfile.initials}
            </span>
            <span className="text-xs font-semibold text-[#1C1917]">
              {userProfile.name}
            </span>
          </button>
        </header>

        {/* Screen Body (Header & Footer excluded) */}
        <main className="flex-1 min-h-0 px-4 pt-3.5 overflow-hidden flex flex-col">
          {activeTab === 'discover' &&
            (userPets.length > 0 ? (
              <DiscoverScreen
                userPets={userPets}
                selectedUserPetId={activeDiscoverPetId}
                onSelectUserPetId={setActiveDiscoverPetId}
                allPets={DISCOVER_PETS}
                userCity={userProfile.city}
                shortlistedIds={shortlistedIds}
                sentRequests={matchRequests}
                onToggleShortlist={handleToggleShortlist}
                onSendRequest={handleSendRequest}
                onReportPet={handleReportPet}
              />
            ) : (
              renderEmptyDiscoverFallback()
            ))}

          {activeTab === 'my_pets' && (
            <MyPetsScreen
              pets={userPets}
              onSavePet={handleSavePet}
              onUpdateStatus={handleUpdatePetStatus}
              onDeletePet={handleDeletePet}
              onFindMatchesForPet={handleFindMatchesForPet}
            />
          )}

          {activeTab === 'requests' && (
            <RequestsScreen
              requests={matchRequests}
              onRespond={handleRespondToRequest}
              onWithdraw={handleWithdrawRequest}
              onRateOwner={handleRateOwner}
              onCopyPhone={handleCopyPhone}
              onGoToDiscover={() => setActiveTab('discover')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              user={userProfile}
              reviews={OWNER_REVIEWS}
              petCount={userPets.length}
              verifiedPetCount={verifiedPetCount}
              completedMatchesCount={completedMatchesCount}
              shortlistedCount={shortlistedIds.length}
              onUpdateProfile={handleUpdateProfile}
              onOpenMyPets={() => setActiveTab('my_pets')}
              onOpenDiscover={() => setActiveTab('discover')}
              onSignOut={() =>
                showToast('Phone OTP session remains active in preview.')
              }
            />
          )}
        </main>

        {/* Toast feedback scoped inside mobile app */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-20 left-4 right-4 z-40 bg-[#1C1917]/95 backdrop-blur-md text-white text-xs font-medium px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </div>
        )}

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="shrink-0 h-16 bg-white/90 backdrop-blur-xl border-t border-black/[0.06] grid grid-cols-4 items-center px-2"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#1F4E3D]' : 'text-[#8C857D] hover:text-[#44403C]'
                }`}
              >
                <div
                  className={`relative px-3.5 py-1 rounded-full transition-colors ${
                    active ? 'bg-[#1F4E3D]/10' : ''
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  {item.badge && (
                    <span className="absolute -top-0.5 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#1F4E3D] text-white text-[9px] font-bold tabular-nums flex items-center justify-center ring-2 ring-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10.5px] leading-none tracking-tight ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
