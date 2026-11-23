import { CustomFontId, CustomGarmentFitId, CustomSide } from '@/shared/types';

export interface GarmentFitConfig {
  id: CustomGarmentFitId;
  name: string;
  badge: string;
  spec: string;
  basePrice: number;
  bodyPath: string;
  bodyPathUnit: string;
  hemY: number;
  leftSeam: string;
  rightSeam: string;
}

/**
 * Normaliza un path SVG en coordenadas 500x600 a rango 0..1 para objectBoundingBox.
 */
function normalizePathToUnit(d: string, width = 500, height = 600): string {
  let isX = true;
  return d.replace(/-?\d+(\.\d+)?/g, (numStr) => {
    const num = parseFloat(numStr);
    const val = isX ? num / width : num / height;
    isX = !isX;
    return Number(val.toFixed(4)).toString();
  });
}

const OVERSIZE_PATH =
  'M 184 54 L 100 82 L 20 198 L 88 250 L 124 202 L 124 556 L 376 556 L 376 202 L 412 250 L 480 198 L 400 82 L 316 54 Q 250 84 184 54 Z';
const BOXY_PATH =
  'M 184 54 L 108 78 L 32 184 L 94 234 L 128 190 L 128 516 L 372 516 L 372 190 L 406 234 L 468 184 L 392 78 L 316 54 Q 250 84 184 54 Z';
const REGULAR_PATH =
  'M 188 54 L 134 70 L 56 156 L 106 204 L 150 166 L 150 546 L 350 546 L 350 166 L 394 204 L 444 156 L 366 70 L 312 54 Q 250 84 188 54 Z';
const SLIM_PATH =
  'M 192 54 L 146 68 L 78 140 L 120 182 L 160 150 L 166 350 L 160 546 L 340 546 L 334 350 L 340 150 L 380 182 L 422 140 L 354 68 L 308 54 Q 250 84 192 54 Z';

export const GARMENT_FITS: GarmentFitConfig[] = [
  {
    id: 'oversize',
    name: 'OVERSIZE',
    badge: 'STREETWEAR',
    spec: '240GSM · Hombro caído y manga amplia',
    basePrice: 44,
    bodyPath: OVERSIZE_PATH,
    bodyPathUnit: normalizePathToUnit(OVERSIZE_PATH),
    hemY: 542,
    leftSeam: 'M 124 202 L 108 86',
    rightSeam: 'M 376 202 L 392 86',
  },
  {
    id: 'boxy',
    name: 'BOXY FIT',
    badge: 'POPULAR',
    spec: '220GSM · Cuerpo ancho y largo corto',
    basePrice: 42,
    bodyPath: BOXY_PATH,
    bodyPathUnit: normalizePathToUnit(BOXY_PATH),
    hemY: 502,
    leftSeam: 'M 128 190 L 114 82',
    rightSeam: 'M 372 190 L 386 82',
  },
  {
    id: 'regular',
    name: 'REGULAR FIT',
    badge: 'CLÁSICO',
    spec: '200GSM · Corte estándar recto',
    basePrice: 38,
    bodyPath: REGULAR_PATH,
    bodyPathUnit: normalizePathToUnit(REGULAR_PATH),
    hemY: 532,
    leftSeam: 'M 150 166 L 138 74',
    rightSeam: 'M 350 166 L 362 74',
  },
  {
    id: 'slim',
    name: 'SLIM FIT',
    badge: 'ENTALLADO',
    spec: '190GSM · Ajustado al torso y manga corta',
    basePrice: 38,
    bodyPath: SLIM_PATH,
    bodyPathUnit: normalizePathToUnit(SLIM_PATH),
    hemY: 532,
    leftSeam: 'M 160 150 L 148 72',
    rightSeam: 'M 340 150 L 352 72',
  },
];

export function getFitConfig(fitId: CustomGarmentFitId): GarmentFitConfig {
  return GARMENT_FITS.find((f) => f.id === fitId) || GARMENT_FITS[0];
}

export interface GarmentColorConfig {
  name: string;
  hex: string;
  isLight: boolean;
}

export const GARMENT_COLORS: GarmentColorConfig[] = [
  { name: 'Negro Carbón', hex: '#161618', isLight: false },
  { name: 'Crema Hueso', hex: '#EFECE6', isLight: true },
  { name: 'Vinotinto VØLTAR', hex: '#5A1B22', isLight: false },
  { name: 'Gris Lavado', hex: '#4B4E53', isLight: false },
  { name: 'Azul Marino', hex: '#192338', isLight: false },
  { name: 'Verde Militar', hex: '#2D3B2E', isLight: false },
];

export const TEXT_INK_COLORS = [
  { name: 'Blanco', hex: '#F5F5F0' },
  { name: 'Negro', hex: '#111111' },
  { name: 'Volt Red', hex: '#FF2A2A' },
  { name: 'Ácido', hex: '#D4FF00' },
  { name: 'Cian', hex: '#00E5FF' },
];

export const CUSTOM_FONTS: Record<
  CustomFontId,
  { label: string; cssFont: string; canvasFont: string }
> = {
  display: {
    label: 'DISPLAY',
    cssFont: 'var(--font-display), "Archivo Black", Impact, sans-serif',
    canvasFont: '"Archivo Black", Impact, sans-serif',
  },
  mono: {
    label: 'TECH MONO',
    cssFont: 'var(--font-mono), "JetBrains Mono", monospace',
    canvasFont: '"JetBrains Mono", monospace',
  },
  sans: {
    label: 'CLEAN SANS',
    cssFont: 'var(--font-sans), Inter, sans-serif',
    canvasFont: 'Inter, sans-serif',
  },
};

export interface PlacementPreset {
  id: string;
  label: string;
  side?: CustomSide;
  x: number;
  y: number;
  scale: number;
}

export const PLACEMENT_PRESETS: PlacementPreset[] = [
  { id: 'center', label: 'CENTRO', x: 50, y: 44, scale: 100 },
  { id: 'left-chest', label: 'PECHO IZQ', x: 59, y: 29, scale: 42 },
  { id: 'sleeve-left', label: 'MANGA IZQ', x: 16, y: 27, scale: 36 },
  { id: 'sleeve-right', label: 'MANGA DER', x: 84, y: 27, scale: 36 },
  { id: 'nape', label: 'NUCA', x: 50, y: 18, scale: 38 },
  { id: 'full-print', label: 'FULL PRINT', x: 50, y: 50, scale: 170 },
];

/**
 * Silueta exacta de la camiseta en coordenadas 500x600.
 * Compartida entre el visor SVG y el exportador Canvas 2D.
 */
export const SHIRT_BODY_PATH =
  'M 184 54 L 116 74 L 36 176 L 96 226 L 136 184 L 136 548 L 364 548 L 364 184 L 404 226 L 464 176 L 384 74 L 316 54 Q 250 84 184 54 Z';

/**
 * Misma silueta normalizada a 0..1 (para clipPathUnits="objectBoundingBox" en CSS/SVG).
 */
export const SHIRT_BODY_PATH_UNIT =
  'M 0.368 0.09 L 0.232 0.1233 L 0.072 0.2933 L 0.192 0.3767 L 0.272 0.3067 L 0.272 0.9133 L 0.728 0.9133 L 0.728 0.3067 L 0.808 0.3767 L 0.928 0.2933 L 0.768 0.1233 L 0.632 0.09 Q 0.5 0.14 0.368 0.09 Z';

export const EXTRA_SIDE_PRICE = 8; // Costo adicional por estampar ambas caras

export function getColorConfig(hex: string): GarmentColorConfig {
  return (
    GARMENT_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase()) ||
    GARMENT_COLORS[0]
  );
}
