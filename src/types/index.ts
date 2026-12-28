export type CategoryId =
  | 'pickles-snacks'
  | 'sweets-cakes'
  | 'jewelry'
  | 'home-decor'
  | 'knit-sew';

export type PrepStatus = 'ready' | 'made-to-order';

export type SortOption = 'newest' | 'cheapest' | 'expensive';

export interface Ad {
  id: string;
  title: string;
  category: CategoryId;
  price: number | null;
  city: string;
  neighborhood: string;
  description: string;
  images: string[];
  prepStatus: PrepStatus;
  unitOrSpec?: string;
  sellerName: string;
  sellerPhone: string;
  createdAt: string;
  isUserCreated?: boolean;
}

export interface User {
  name: string;
  phone: string;
}

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}
