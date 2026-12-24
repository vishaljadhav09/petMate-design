import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Lock,
  Phone,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { MatchRequestItem, RequestStatus } from '../types/petmate';
import { PetPortrait } from './PetPortrait';

interface RequestsScreenProps {
  requests: MatchRequestItem[];
  onRespond: (id: string, status: RequestStatus) => void;
  onWithdraw: (id: string) => void;
  onRateOwner: (id: string, rating: number) => void;
  onCopyPhone: (phone: string, ownerName: string) => void;
  onGoToDiscover: () => void;
}

export const RequestsScreen: React.FC<RequestsScreenProps> = ({
  requests,
  onRespond,
  onWithdraw,
  onRateOwner,
  onCopyPhone,
  onGoToDiscover,
}) => {
  const [activeSegment, setActiveSegment] = useState<'inbox' | 'sent'>('inbox');
  const [ratingDraft, setRatingDraft] = useState<Record<string, number>>({});

  const inboxList = useMemo(
    () => requests.filter((r) => r.direction === 'inbox'),
    [requests]
  );
  const sentList = useMemo(
    () => requests.filter((r) => r.direction === 'sent'),
    [requests]
  );

  const visibleList = activeSegment === 'inbox' ? inboxList : sentList;
  const newInboxCount = inboxList.filter((r) => r.status === 'new').length;

  const formatDate = (isoDate: string) => {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderStatusText = (req: MatchRequestItem) => {
    switch (req.status) {
      case 'new':
        return (
          <span className="text-xs font-semibold text-[#B45309] whitespace-nowrap">
            {req.direction === 'inbox' ? 'New' : 'Pending'}
          </span>
        );
      case 'accepted':
        return (
          <span className="text-xs font-semibold text-[#1F4E3D] whitespace-nowrap">
            Accepted
          </span>
        );
      case 'completed':
        return (
          <span className="text-xs font-semibold text-[#1F4E3D] whitespace-nowrap">
            Completed
          </span>
        );
      case 'declined':
        return (
          <span className="text-xs font-medium text-[#78716C] whitespace-nowrap">
            Declined
          </span>
        );
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Top Pinned Header & Segmented Switch */}
      <div className="shrink-0 space-y-3 pb-3 border-b border-black/[0.06]">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-[#1C1917]">
            Requests
          </h1>
          <p className="text-xs text-[#6B655E] mt-0.5">
            Match invitations you have received and sent.
          </p>
        </div>

        {/* Clean Segmented Control */}
        <div
          role="tablist"
          aria-label="Request categories"
          className="grid grid-cols-2 gap-1 p-1 bg-[#F1ECE3] rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSegment === 'inbox'}
            onClick={() => setActiveSegment('inbox')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeSegment === 'inbox'
                ? 'bg-white text-[#1C1917] shadow-xs'
                : 'text-[#6B655E] hover:text-[#1C1917]'
            }`}
          >
            <span>Inbox</span>
            <span
              className={`tabular-nums ${
                activeSegment === 'inbox' ? 'text-[#1F4E3D]' : 'text-[#8C857D]'
              }`}
            >
              {inboxList.length}
            </span>
            {newInboxCount > 0 && activeSegment !== 'inbox' && (
              <span className="text-[11px] font-semibold text-[#B45309] tabular-nums">
                ({newInboxCount} new)
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSegment === 'sent'}
            onClick={() => setActiveSegment('sent')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeSegment === 'sent'
                ? 'bg-white text-[#1C1917] shadow-xs'
                : 'text-[#6B655E] hover:text-[#1C1917]'
            }`}
          >
            <span>Sent</span>
            <span
              className={`tabular-nums ${
                activeSegment === 'sent' ? 'text-[#1F4E3D]' : 'text-[#8C857D]'
              }`}
            >
              {sentList.length}
            </span>
          </button>
        </div>

        {/* Minimal Contact Privacy Strip */}
        <div className="flex items-center gap-2 text-[11px] text-[#6B655E]">
          <Lock className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0" />
          <span>
            Phone numbers stay hidden until a match request is accepted.
          </span>
        </div>
      </div>

      {/* Scrollable Request Cards */}
      <div className="flex-1 min-h-0 overflow-y-scroll petlist-scrollbar pr-1.5 pt-3 pb-4 space-y-3">
        {visibleList.length === 0 ? (
          <div className="bg-white border border-[#E7E0D5] rounded-2xl p-7 text-center space-y-3 mt-2">
            <p className="text-base font-semibold text-[#1C1917]">
              {activeSegment === 'inbox'
                ? 'No incoming requests yet'
                : 'No sent requests yet'}
            </p>
            <p className="text-xs text-[#78716C] leading-relaxed max-w-[260px] mx-auto">
              {activeSegment === 'inbox'
                ? 'When nearby pet owners are interested in matching with your pets, their invitations will appear here.'
                : 'Browse compatible pets nearby on Discover and send your first match request.'}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onGoToDiscover}
                className="h-10 px-4 rounded-xl bg-[#1F4E3D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5" />
                Explore Discover
              </button>
            </div>
          </div>
        ) : (
          visibleList.map((req) => {
            const currentDraftRating = ratingDraft[req.id] || 0;

            return (
              <article
                key={req.id}
                className="bg-white border border-black/[0.05] shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] rounded-2xl p-4 space-y-3"
              >
                {/* Header: Paired Pet Avatars + Owner & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Paired circular pet portraits */}
                    <div className="relative shrink-0 pr-2 pb-1">
                      <PetPortrait
                        variant={req.otherPetIllustration}
                        accentTint={req.otherPetAccentTint}
                        alt={req.otherPetName}
                        className="w-12 h-12 rounded-full"
                      />
                      <div className="absolute -bottom-0.5 right-0 ring-2 ring-white rounded-full">
                        <PetPortrait
                          variant={req.myPetIllustration}
                          accentTint={req.myPetAccentTint}
                          alt={req.myPetName}
                          className="w-6 h-6 rounded-full"
                        />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-sm font-semibold text-[#1C1917] truncate">
                          {req.otherOwnerName}
                        </h2>
                        {req.otherOwnerVerified && (
                          <ShieldCheck
                            className="w-3.5 h-3.5 text-[#1F4E3D] shrink-0"
                            aria-label="Verified owner"
                          />
                        )}
                        <span className="text-[#C7BFA9] text-xs" aria-hidden="true">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#1C1917] tabular-nums shrink-0">
                          <Star className="w-3 h-3 fill-[#B45309] text-[#B45309]" />
                          {req.otherOwnerRating.toFixed(1)}
                        </span>
                      </div>

                      <p className="text-xs text-[#57534E] truncate mt-0.5">
                        {req.direction === 'inbox'
                          ? `${req.otherPetName} → ${req.myPetName}`
                          : `${req.myPetName} → ${req.otherPetName}`}
                        <span className="mx-1 text-[#C7BFA9]" aria-hidden="true">
                          ·
                        </span>
                        <span>{req.otherPetBreed}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {renderStatusText(req)}
                    <div className="text-[11px] text-[#A8A29E] mt-0.5">
                      {req.timeAgoLabel}
                    </div>
                  </div>
                </div>

                {/* Clean editorial message prose (no nested box, no thick left bar) */}
                <p className="text-sm text-[#292524] leading-relaxed">
                  {req.message}
                </p>

                {/* Meetup date & city metadata */}
                <div className="flex items-center gap-2 text-xs text-[#78716C]">
                  <Calendar className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
                  <span>Proposed {formatDate(req.proposedDate)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{req.otherOwnerCity}</span>
                </div>

                {/* Lifecycle Actions */}
                {req.direction === 'inbox' && req.status === 'new' && (
                  <div className="pt-2.5 border-t border-black/[0.05] grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onRespond(req.id, 'declined')}
                      className="min-h-[42px] rounded-xl bg-[#F4EFE6] hover:bg-[#EAE3D8] text-xs font-semibold text-[#57534E] transition-colors"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => onRespond(req.id, 'accepted')}
                      className="min-h-[42px] rounded-xl bg-[#1F4E3D] hover:bg-[#173B2E] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Accept request
                    </button>
                  </div>
                )}

                {req.status === 'accepted' && (
                  <div className="pt-2.5 border-t border-[#F2ECE1] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#78716C]">
                          Direct contact unlocked
                        </div>
                        <div className="text-sm font-semibold text-[#1C1917] tabular-nums">
                          {req.otherOwnerPhone}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyPhone(req.otherOwnerPhone, req.otherOwnerName)
                        }
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#EFE9DD] hover:bg-[#E5DDD0] text-xs font-semibold text-[#1F4E3D] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Copy number
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRespond(req.id, 'completed')}
                      className="w-full min-h-[38px] rounded-xl border border-[#DED6C8] text-xs font-medium text-[#44403C] hover:bg-[#FAF7F2] transition-colors"
                    >
                      Mark match as completed
                    </button>
                  </div>
                )}

                {req.status === 'completed' && (
                  <div className="pt-2.5 border-t border-[#F2ECE1]">
                    {req.myRatingGiven ? (
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#1F4E3D]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          You rated {req.otherOwnerName.split(' ')[0]}{' '}
                          {req.myRatingGiven}/5 stars
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#57534E]">
                          Rate {req.otherOwnerName.split(' ')[0]}
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const active = star <= currentDraftRating;
                            return (
                              <button
                                key={star}
                                type="button"
                                onClick={() => {
                                  setRatingDraft({
                                    ...ratingDraft,
                                    [req.id]: star,
                                  });
                                  onRateOwner(req.id, star);
                                }}
                                aria-label={`Rate ${star} stars`}
                                className="min-h-[36px] min-w-[32px] flex items-center justify-center"
                              >
                                <Star
                                  className={`w-4 h-4 ${
                                    active
                                      ? 'fill-[#B45309] text-[#B45309]'
                                      : 'text-[#D6CFC3] hover:text-[#B45309]'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {req.direction === 'sent' && req.status === 'new' && (
                  <div className="pt-2 border-t border-[#F2ECE1] flex items-center justify-between gap-2">
                    <span className="text-xs text-[#78716C]">
                      Waiting for {req.otherOwnerName.split(' ')[0]}&apos;s reply
                    </span>
                    <button
                      type="button"
                      onClick={() => onWithdraw(req.id)}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#78716C] hover:text-[#9A3412] hover:bg-[#FAF7F2] inline-flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Withdraw
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
