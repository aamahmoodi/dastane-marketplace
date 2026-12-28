import type { CategoryId } from '@/types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  fallbackGradient: string;
  accentColor: string;
  softBg: string;
  isFood: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'pickles-snacks',
    label: 'خوراکی و ترشیجات',
    shortLabel: 'خوراکی و ترشی',
    description: 'ترشی خانگی، لواشک، رب محلی و مرباهای ارگانیک',
    fallbackGradient: 'from-[#EAF2EC] via-[#F2ECE1] to-[#E2ECE4]',
    accentColor: '#3F624D',
    softBg: '#EAF2EC',
    isFood: true,
  },
  {
    id: 'sweets-cakes',
    label: 'شیرینی و کیک خانگی',
    shortLabel: 'شیرینی و کیک',
    description: 'کیک‌های تازه، باقلوا، شیرینی سنتی و کوکی خانگی',
    fallbackGradient: 'from-[#FBF0E4] via-[#F5E6D3] to-[#F2ECE1]',
    accentColor: '#C85A32',
    softBg: '#FBF0E4',
    isFood: true,
  },
  {
    id: 'jewelry',
    label: 'زیورآلات دست‌ساز',
    shortLabel: 'زیورآلات',
    description: 'دستبند، گردنبند رزینی، گوشواره منجوقی و سنگ طبیعی',
    fallbackGradient: 'from-[#F6EDE7] via-[#EFE3DB] to-[#F2ECE1]',
    accentColor: '#9E472A',
    softBg: '#F6EDE7',
    isFood: false,
  },
  {
    id: 'home-decor',
    label: 'دکور و اکسسوری خانه',
    shortLabel: 'دکور خانه',
    description: 'شمع دست‌ساز، ظروف سرامیکی، مکرومه و نظم‌دهنده',
    fallbackGradient: 'from-[#F2ECE1] via-[#E9E0D2] to-[#F7F2EA]',
    accentColor: '#7C5A3B',
    softBg: '#F2ECE1',
    isFood: false,
  },
  {
    id: 'knit-sew',
    label: 'بافتنی و دوختنی',
    shortLabel: 'بافتنی و دوخت',
    description: 'شال، سبد تریکو، کیف پارچه‌ای و رومیزی دست‌دوز',
    fallbackGradient: 'from-[#ECEFE9] via-[#E7ECE5] to-[#F2ECE1]',
    accentColor: '#3F624D',
    softBg: '#EAF2EC',
    isFood: false,
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORY_MAP[id];
}
