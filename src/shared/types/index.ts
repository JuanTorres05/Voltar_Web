// Tipos compartidos entre frontend y backend
// Solo interfaces/tipos puros — NUNCA lógica de negocio aquí.

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  sizes: string[];
  colors: string[];
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  selected_size?: string;
  selected_color?: string;
  print_customization?: {
    image_url: string;
    position: { x: number; y: number };
    scale: number;
  } | null;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  shipping_address: Record<string, string>;
  created_at: string;
}

export interface Profile {
  id: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  created_at: string;
}

// Interfaz para el Carrito de Compras
export interface CartItem {
  id: string; // ID único para el estado local (ej: product_id-talla-color)
  product_id: string;
  name: string;
  price: number;
  image: string;
  backImage?: string;
  size?: string;
  color?: string;
  quantity: number;
  customDetails?: string;
}

// Tipos para el Custom Lab (Estudio de Personalización)
export type CustomSide = 'front' | 'back';
export type CustomLayerType = 'image' | 'text';
export type CustomFontId = 'display' | 'mono' | 'sans';
export type CustomGarmentFitId = 'oversize' | 'boxy' | 'regular' | 'slim' | 'hoodie';
export type CustomBlendMode = 'normal' | 'multiply' | 'screen';
export type CustomBgRemoval = 'none' | 'white' | 'black';

export interface CustomLayer {
  id: string;
  type: CustomLayerType;
  side: CustomSide;
  label: string;
  x: number;        // 0 - 100 (% dentro del lienzo 500x600)
  y: number;        // 0 - 100 (% dentro del lienzo 500x600)
  scale: number;    // 20 - 260 (%)
  rotation: number; // -180 - 180 (deg)
  opacity: number;  // 20 - 100 (%)
  visible?: boolean;
  flipX?: boolean;
  blendMode?: CustomBlendMode;
  bgRemoval?: CustomBgRemoval;
  bgTolerance?: number; // 20 - 150
  monochrome?: boolean;
  imageUrl?: string;
  artistMeta?: {
    artist: string;
    title: string;
    royaltyUsd: number;
  } | null;
  text?: string;
  fontId?: CustomFontId;
  textColor?: string;
  letterSpacing?: number;
  textAlign?: 'left' | 'center' | 'right';
  textStroke?: boolean;
}

// Tipos para Galería Urbana & Artistas Emergentes
export type UrbanArtStyle = string;

export interface Artist {
  id: string;
  slug: string;
  tag: string;
  crew: string;
  city: string;
  style: UrbanArtStyle;
  bio: string;
  instagram: string;
  accentColor: 'volt' | 'pink' | 'cyan';
}

export interface ArtistArtwork {
  id: string;
  artist_id: string;
  artist_tag: string;
  artist_crew: string;
  title: string;
  style: UrbanArtStyle;
  image_url: string;
  description: string;
  royalty_usd: number;
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface ArtistSubmission {
  id: string;
  artist_tag: string;
  artist_crew: string;
  artist_city: string;
  artist_instagram: string;
  artist_bio: string;
  title: string;
  style: UrbanArtStyle;
  description: string;
  image_url: string;
  royalty_usd: number;
  status: SubmissionStatus;
  created_at: string;
}
