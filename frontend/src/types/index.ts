// ============================================================
// TYPES TYPESCRIPT — SAY AUTO SERVICE
// Ne jamais supprimer ces types lors des modifications
// ============================================================

export type Currency = 'FCFA';

export type ProductCategory =
  | 'Berlines'
  | 'SUV et 4x4'
  | 'Pick-up'
  | 'Véhicules utilitaires'
  | 'Camions et poids lourds'
  | 'Motos'
  | 'Accessoires automobiles'
  | 'Autres véhicules';

export type ProductAvailability =
  | 'available'
  | 'on_order'
  | 'sold'
  | 'reserved';

export type TagName =
  | 'NOUVEAUTÉ'
  | 'OFFRE EXPRESS'
  | 'PROMOTION'
  | 'DISPONIBLE'
  | 'SUR COMMANDE'
  | 'VENDU'
  | 'EXCLUSIVITÉ'
  | 'ARRIVAGE';

export type NewsCategory =
  | 'Arrivage'
  | 'Promotion'
  | 'Véhicule'
  | 'Entreprise'
  | 'Importation'
  | 'Annonce';

export interface Tag {
  name: TagName;
  bgColor: string;
  textColor: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  brand: string;
  model?: string;
  year?: number;
  price: number;
  currency: Currency;
  description: string;
  images: string[];
  tags: TagName[];
  availability: ProductAvailability;
  featured: boolean;
  priceNegotiable?: boolean;
  specifications?: ProductSpecification[];
  publishedAt: string;
}

export interface ExpressOffer {
  id: string;
  productId: string;
  originalPrice?: number;
  offerDescription: string;
  isActive: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  coverImage: string;
  description: string;
  content?: string;
  category: NewsCategory;
  publishedAt: string;
  videoUrl?: string;
  videoType?: 'youtube' | 'facebook' | 'tiktok' | 'instagram';
  externalLink?: string;
  isExternal?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = 'card' | 'moov_money' | 'orange_money' | 'telecel_money';

export interface DemoOrder {
  reference: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    city: string;
  };
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
}

export interface ImportDestination {
  country: string;
  flag: string;
  description: string;
}

export interface SocialLink {
  platform: 'facebook' | 'tiktok' | 'instagram' | 'whatsapp';
  url: string;
  label: string;
  isConfigured: boolean;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  description: string;
  phone: {
    primary: string;
    secondary: string;
    tertiary: string;
    whatsapp: string;
  };
  country: string;
}
