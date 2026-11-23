// =====================================================================
// products.service.ts
// Toda la lógica de acceso a datos de productos vive aquí.
// Las páginas y Server Actions SOLO importan desde este archivo.
// =====================================================================

import { supabase } from '@/backend/lib/supabase/client';
import { Product } from '@/shared/types';

export interface ProductFilters {
  category?: string;
  size?: string;
  color?: string;
}

// =====================================================================
// MOCK DATA PARA PRUEBAS CON CLIENTES
// =====================================================================
const MOCK_PRODUCTS: Product[] = [
  {
    id: 'voltar-tee-01',
    name: 'VØLTAR "SOARS" Tee — Burgundy',
    description: 'Camiseta boxy fit 220gsm en tono vinotinto. Logo VØLTAR en pecho y gráfico guerrero alado SOARS en espalda con estampado DTG de alta densidad.',
    price: 45.00,
    category: 'Camisetas',
    images: ['/camisetas/soars-burgundy.jpg'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Red'],
    created_at: new Date().toISOString()
  },
  {
    id: 'voltar-tee-02',
    name: 'VØLTAR "CURSE" Tee — Burgundy',
    description: 'Camiseta boxy fit 220gsm color vinotinto. Tipografía VØLTAR frontal y arte oscuro "Curse" en espalda con acabado serigráfico de alto contraste.',
    price: 45.00,
    category: 'Camisetas',
    images: ['/camisetas/curse-burgundy.jpg'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Red'],
    created_at: new Date().toISOString()
  },
  {
    id: 'voltar-tee-03',
    name: 'Tee "Ni Chimba de Tristeza" — Cream',
    description: 'Camiseta oversize 220gsm tono crema hueso. Ilustración urbana y lettering "Ni chimba de tristeza — A reír que nacimos llorando?" en espalda.',
    price: 42.00,
    category: 'Camisetas',
    images: ['/camisetas/ni-chimba-cream.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White'],
    created_at: new Date().toISOString()
  },
  {
    id: 'voltar-tee-04',
    name: 'Tee "Solo El Amor Podrá Salvarnos" — Cream',
    description: 'Camiseta oversize 220gsm en algodón crema. Tipografía graffiti dripping en rojo intenso en espalda.',
    price: 42.00,
    category: 'Camisetas',
    images: ['/camisetas/solo-el-amor-cream.jpg'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White'],
    created_at: new Date().toISOString()
  },
  {
    id: 'voltar-tee-05',
    name: 'Tee "Ni Perdón Ni Olvido" — Cream',
    description: 'Camiseta boxy 220gsm tono hueso. Arte brutalista de alto contraste en tinta negra profunda en espalda.',
    price: 42.00,
    category: 'Camisetas',
    images: ['/camisetas/ni-perdon-ni-olvido-cream.jpg'],
    sizes: ['M', 'L', 'XL'],
    colors: ['White'],
    created_at: new Date().toISOString()
  },
  {
    id: 'voltar-tee-06',
    name: 'Vintage Washed "El Diez" Tee — Black',
    description: 'Camiseta negro lavado efecto vintage 240gsm. Estampado full color DTG frontal de alta definición.',
    price: 48.00,
    category: 'Camisetas',
    images: ['/camisetas/el-diez-black.jpg'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black'],
    created_at: new Date().toISOString()
  },
  {
    id: 'voltar-tee-07',
    name: 'Vintage Washed "The Wall / Prism" Tee — Black',
    description: 'Camiseta negro carbón lavado 240gsm. Gráfico psicodélico multicolor en espalda inspirado en rock clásico.',
    price: 48.00,
    category: 'Camisetas',
    images: ['/camisetas/pink-floyd-black.jpg'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black'],
    created_at: new Date().toISOString()
  },
  {
    id: 'mock-02',
    name: 'Volt Cargo Pants',
    description: 'Pantalones cargo de corte ancho con 6 bolsillos utilitarios. Costuras reforzadas. Ajuste de velcro en tobillos para cambiar la silueta.',
    price: 68.00,
    category: 'Pantalones',
    images: [
      'https://images.unsplash.com/photo-1554568218-0f1715e72254?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1517438476312-10d79c077509?q=80&w=800&auto=format&fit=crop'
    ],
    sizes: ['S', 'M', 'L'],
    colors: ['Black', 'Gray'],
    created_at: new Date().toISOString()
  },
  {
    id: 'mock-04',
    name: 'Distressed Beanie',
    description: 'Gorro beanie corto con detalles rasgados a mano y etiqueta de goma VOLTAR inyectada.',
    price: 24.00,
    category: 'Accesorios',
    images: [
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?q=80&w=800&auto=format&fit=crop'
    ],
    sizes: ['One Size'],
    colors: ['Black', 'Red'],
    created_at: new Date().toISOString()
  },
  {
    id: 'mock-06',
    name: 'Street Sneaker V1',
    description: 'Nuestra primera silueta. Suela chunky, cordones extra gruesos y detalles reflectivos que brillan de noche.',
    price: 120.00,
    category: 'Zapatos',
    images: [
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&auto=format&fit=crop'
    ],
    sizes: ['L', 'XL'],
    colors: ['Black', 'White', 'Volt'],
    created_at: new Date().toISOString()
  }
];

/** Obtener todos los productos (con filtros opcionales) */
export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
      throw new Error('Supabase no está configurado (valores por defecto).');
    }

    let query = supabase.from('products').select('*');

    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    if (filters.size) {
      query = query.contains('sizes', [filters.size]);
    }
    if (filters.color) {
      query = query.contains('colors', [filters.color]);
    }

    // Ordenar por fecha de creación descendente
    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;

    // Si la base de datos está vacía, mostramos los mock como respaldo
    if (!data || data.length === 0) {
      console.warn('[ProductsService] La base de datos está vacía. Usando datos mock de respaldo.');
      return MOCK_PRODUCTS.filter(p => {
        if (filters.category && p.category !== filters.category) return false;
        if (filters.size && !p.sizes?.includes(filters.size)) return false;
        if (filters.color && !p.colors?.includes(filters.color)) return false;
        return true;
      });
    }

    return data as Product[];
  } catch (error) {
    console.warn('[ProductsService] Fallback a datos mock debido a error:', error);
    let results = [...MOCK_PRODUCTS];

    if (filters.category) {
      results = results.filter((p) => p.category === filters.category);
    }
    if (filters.size) {
      results = results.filter((p) => p.sizes?.includes(filters.size!));
    }
    if (filters.color) {
      results = results.filter((p) => p.colors?.includes(filters.color!));
    }

    return results;
  }
}

/** Obtener un producto por su ID */
export async function getProductById(id: string): Promise<Product | null> {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
      throw new Error('Supabase no está configurado.');
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (data) return data as Product;

    return MOCK_PRODUCTS.find((p) => p.id === id) || null;
  } catch (error) {
    console.warn(`[ProductsService] Fallback a datos mock para ID ${id} debido a error:`, error);
    return MOCK_PRODUCTS.find((p) => p.id === id) || null;
  }
}

/** Crear un nuevo producto */
export async function createProduct(
  payload: Omit<Product, 'id' | 'created_at'>
): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('[ProductService] createProduct error:', error.message);
    throw new Error(error.message);
  }

  return data as Product;
}

/** Actualizar un producto existente */
export async function updateProduct(
  id: string,
  payload: Partial<Omit<Product, 'id' | 'created_at'>>
): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[ProductService] updateProduct error:', error.message);
    throw new Error(error.message);
  }

  return data as Product;
}

/** Eliminar un producto */
export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('[ProductService] deleteProduct error:', error.message);
    throw new Error(error.message);
  }
}
