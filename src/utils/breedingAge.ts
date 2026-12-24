import { BreedIllustrationVariant, Species } from '../types/petmate';

export const MIN_BREEDING_AGE_MONTHS: Record<Species, number> = {
  dog: 12,
  cat: 10,
  rabbit: 6,
  bird: 12,
  horse: 36,
  other: 12,
};

export function computeAgeMonths(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return 0;
  const now = new Date();
  const months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth());
  return Math.max(0, months);
}

export function formatAgeLabel(ageMonths: number): string {
  if (ageMonths <= 0) return 'Under 1m';
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  if (years === 0) return `${months}m`;
  if (months === 0) return `${years}y`;
  return `${years}y ${months}m`;
}

export function isBreedingAgeEligible(
  species: Species,
  dateOfBirth: string
): boolean {
  const minMonths = MIN_BREEDING_AGE_MONTHS[species] ?? 12;
  return computeAgeMonths(dateOfBirth) >= minMonths;
}

export function pickIllustrationForBreed(
  species: Species,
  breed: string
): { illustration: BreedIllustrationVariant; accentTint: string } {
  const b = breed.toLowerCase();
  if (species === 'cat') {
    if (b.includes('siamese')) {
      return { illustration: 'siamese_cat', accentTint: '#EAEAF0' };
    }
    return { illustration: 'persian_cat', accentTint: '#EDE9F2' };
  }
  if (b.includes('bulldog') && !b.includes('french')) {
    return { illustration: 'bulldog', accentTint: '#F4EAE0' };
  }
  if (b.includes('french') || b.includes('pug')) {
    return { illustration: 'pug', accentTint: '#F2ECE3' };
  }
  if (b.includes('golden')) {
    return { illustration: 'golden_retriever', accentTint: '#F5ECDD' };
  }
  if (b.includes('beagle')) {
    return { illustration: 'beagle', accentTint: '#F2E7DF' };
  }
  if (b.includes('shepherd') || b.includes('husky')) {
    return { illustration: 'german_shepherd', accentTint: '#EAE6DF' };
  }
  return { illustration: 'labrador', accentTint: '#EFE9DC' };
}
