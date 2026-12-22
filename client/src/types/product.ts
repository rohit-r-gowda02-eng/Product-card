export interface ProductColor {
  name: string;
  hex: string;
}

export type CategoryName =
  | 'Clothing'
  | 'Shoes'
  | 'Caps & hats'
  | 'Bags'
  | 'Accessories';

export type SceneKey =
  | 'store'
  | 'new-in'
  | 'sale'
  | 'clothing'
  | 'shoes'
  | 'caps'
  | 'bags'
  | 'accessories'
  | '3d';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryName;
  subCategory: string;
  collection: string;
  price: number;
  oldPrice: number | null;
  badge: string | null;
  rating: number;
  reviews: number;
  colors: ProductColor[];
  sizes: string[];
  artType: string;
  primaryColor: string;
  accentColor: string;
  description: string;
  details: string[];
  tags: string[];
  isNew: boolean;
  onSale: boolean;
  sold30d: number;
  trueToSizePct: number;
}

export interface CartItem {
  product: Product;
  color: ProductColor;
  size: string;
  quantity: number;
}

export interface ReviewItem {
  id: number;
  product_slug: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  verified: number;
  size_purchased: string;
  created_at: string;
}

export interface QaItem {
  id: number;
  product_slug: string;
  author: string;
  question: string;
  answer: string | null;
  answered_by: string;
  created_at: string;
}
