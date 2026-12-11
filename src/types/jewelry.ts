export type JewelryCategory = 'All' | 'Necklaces' | 'Rings' | 'Earrings' | 'Bracelets' | 'Gift Sets';

export type MetalFinish = '18k Gold Vermeil' | 'Sterling Silver' | 'Rose Gold';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type AtelierIllustrationType = 'ring' | 'earrings' | 'bracelet';

export interface JewelryProduct {
  id: string;
  name: string;
  category: Exclude<JewelryCategory, 'All'>;
  price: number;
  materialSummary: string;
  tag?: string;
  image?: string;
  finishImages?: Partial<Record<MetalFinish, string>>;
  illustrationType?: AtelierIllustrationType;
  finishes: MetalFinish[];
  sizes: string[];
  description: string;
  details: string[];
  inStock: boolean;
  featuredRank: number;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  category: string;
  price: number;
  finish: MetalFinish;
  size: string;
  quantity: number;
  image?: string;
  illustrationType?: AtelierIllustrationType;
}

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'card' | 'cod';
  giftNote: string;
}

export interface CheckoutValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

export interface OrderReceipt {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  shippingSummary: string;
  paymentMethod: 'card' | 'cod';
  giftNote?: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
}
