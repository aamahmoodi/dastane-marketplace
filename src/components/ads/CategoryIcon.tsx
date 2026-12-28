import React from 'react';
import {
  CakeSlice,
  Gem,
  Lamp,
  LayoutGrid,
  Scissors,
  UtensilsCrossed,
} from 'lucide-react';
import type { CategoryId } from '@/types';

interface CategoryIconProps {
  category: CategoryId | 'all';
  size?: number;
  className?: string;
}

export function CategoryIcon({ category, size = 18, className = '' }: CategoryIconProps) {
  const props = { size, strokeWidth: 1.75, className };

  switch (category) {
    case 'pickles-snacks':
      return <UtensilsCrossed {...props} />;
    case 'sweets-cakes':
      return <CakeSlice {...props} />;
    case 'jewelry':
      return <Gem {...props} />;
    case 'home-decor':
      return <Lamp {...props} />;
    case 'knit-sew':
      return <Scissors {...props} />;
    case 'all':
    default:
      return <LayoutGrid {...props} />;
  }
}
