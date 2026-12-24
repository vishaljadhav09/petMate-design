export type Species = 'dog' | 'cat' | 'bird' | 'horse' | 'rabbit' | 'other';
export type Gender = 'male' | 'female';
export type BreedingStatus = 'available' | 'matched' | 'resting' | 'not_available';
export type StudFeeType = 'fee' | 'pick_of_litter' | 'free' | 'negotiable';
export type AppTab = 'discover' | 'my_pets' | 'requests' | 'profile';

export type BreedIllustrationVariant =
  | 'bulldog'
  | 'labrador'
  | 'golden_retriever'
  | 'beagle'
  | 'german_shepherd'
  | 'shih_tzu'
  | 'pug'
  | 'persian_cat'
  | 'siamese_cat';

export interface PetHealthChecks {
  lastVetCheckup: string;
  hipScoreOrEquivalent?: string;
  certificateUploaded: boolean;
  certificateTitle?: string;
}

export interface PetOwnerSummary {
  uid: string;
  name: string;
  city: string;
  neighborhood: string;
  rating: number;
  totalRatings: number;
  verifiedOwner: boolean;
  phoneVerified: boolean;
}

export interface DiscoverPet {
  id: string;
  owner: PetOwnerSummary;
  petName: string;
  species: Species;
  breed: string;
  gender: Gender;
  dateOfBirth: string;
  ageLabel: string;
  ageMonths: number;
  weightKg: number;
  coatColor: string;
  description: string;
  pedigreeCertified: boolean;
  registrationNumber?: string;
  vaccinationUpToDate: boolean;
  healthChecks: PetHealthChecks;
  breedingStatus: BreedingStatus;
  studFeeType: StudFeeType;
  studFee?: number;
  distanceKm: number;
  mapOffset: { x: number; y: number }; // normalized offset from user (-1 to 1)
  verified: boolean;
  illustration: BreedIllustrationVariant;
  accentTint: string;
  sharedLineageFlag?: boolean; // Optional advisory check from Trust & Safety
}

export interface UserPet {
  id: string;
  petName: string;
  species: Species;
  breed: string;
  gender: Gender;
  dateOfBirth: string;
  ageLabel: string;
  ageMonths: number;
  breedingEligible: boolean;
  breedingStatus: BreedingStatus;
  verified: boolean;
  vaccinationUpToDate: boolean;
  pedigreeCertified: boolean;
  registrationNumber?: string;
  studFeeType: StudFeeType;
  studFee?: number;
  lastVetCheckup?: string;
  certificateFileName?: string;
  description?: string;
  illustration: BreedIllustrationVariant;
  accentTint: string;
}

export interface DiscoverFilters {
  radiusKm: number;
  searchQuery: string;
  verifiedOnly: boolean;
  vaccinatedOnly: boolean;
  pedigreeOnly: boolean;
  sameBreedOnly: boolean;
  studFeeType: 'all' | StudFeeType;
  sortBy: 'nearest' | 'rating' | 'verified';
}

export type RequestStatus = 'new' | 'accepted' | 'declined' | 'completed';

export interface MatchRequestItem {
  id: string;
  direction: 'inbox' | 'sent';
  otherOwnerName: string;
  otherOwnerPhone: string;
  otherOwnerRating: number;
  otherOwnerCity: string;
  otherOwnerVerified: boolean;
  otherPetId: string;
  otherPetName: string;
  otherPetBreed: string;
  otherPetGender: Gender;
  otherPetAgeLabel: string;
  otherPetIllustration: BreedIllustrationVariant;
  otherPetAccentTint: string;
  myPetId: string;
  myPetName: string;
  myPetIllustration: BreedIllustrationVariant;
  myPetAccentTint: string;
  proposedDate: string;
  message: string;
  timeAgoLabel: string;
  status: RequestStatus;
  myRatingGiven?: number;
}

export type OutgoingMatchRequest = MatchRequestItem;

export type ReportReason =
  | 'underage_pet'
  | 'no_health_docs'
  | 'spam'
  | 'scam'
  | 'abuse_concern';

export interface OwnerReview {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  dateLabel: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  fullName: string;
  initials: string;
  phone: string;
  email: string;
  city: string;
  neighborhood: string;
  bio: string;
  rating: number;
  totalRatings: number;
  phoneVerified: boolean;
  idVerified: boolean;
  matchNotifications: boolean;
}
