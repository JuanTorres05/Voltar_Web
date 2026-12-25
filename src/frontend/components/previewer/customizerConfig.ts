import { CustomFontId, CustomGarmentFitId, CustomSide } from '@/shared/types';

export interface GarmentFitConfig {
  id: CustomGarmentFitId;
  name: string;
  badge: string;
  spec: string;
  basePrice: number;
  isHoodie?: boolean;
  bodyPath: string;
  bodyPathUnit: string;
  hemY: number;
  hemX1: number;
  hemX2: number;
  leftSeam: string;
  rightSeam: string;
  // Caja segura estándar DTG en coordenadas 500x600
  safeZone: { x: number; y: number; w: number; h: number };
  // Ancho físico aproximado del torso en cm (para mostrar tamaño real del estampado)
  torsoWidthCm: number;
}

/**
 * Normaliza un path SVG en coordenadas 500x600 a rango 0..1 para clipPathUnits="objectBoundingBox".
 * Soporta comandos M, L, Q, C y Z.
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

// Siluetas suavizadas con curvas orgánicas de hombro, manga y torso (viewBox 500x600)
const OVERSIZE_PATH =
  'M 186 58 C 154 64 118 76 92 94 C 66 112 36 164 20 206 L 86 254 C 102 232 114 214 122 204 L 122 552 C 122 558 128 560 136 560 L 364 560 C 372 560 378 558 378 552 L 378 204 C 386 214 398 232 414 254 L 480 206 C 464 164 434 112 408 94 C 382 76 346 64 314 58 Q 250 86 186 58 Z';

const BOXY_PATH =
  'M 186 58 C 156 64 124 76 100 92 C 74 110 46 156 32 192 L 94 238 C 108 218 118 202 126 194 L 126 512 C 126 518 132 520 140 520 L 360 520 C 368 520 374 518 374 512 L 374 194 C 382 202 392 218 406 238 L 468 192 C 454 156 426 110 400 92 C 376 76 344 64 314 58 Q 250 86 186 58 Z';

const REGULAR_PATH =
  'M 190 58 C 166 64 142 74 124 88 C 100 106 72 142 56 170 L 106 212 C 122 194 136 180 146 172 L 146 544 C 146 550 152 552 160 552 L 340 552 C 348 552 354 550 354 544 L 354 172 C 364 180 378 194 394 212 L 444 170 C 428 142 400 106 376 88 C 358 74 334 64 310 58 Q 250 86 190 58 Z';

const SLIM_PATH =
  'M 194 58 C 174 64 152 72 138 84 C 116 102 92 130 76 156 L 120 192 C 134 176 146 164 156 158 C 162 246 164 318 164 360 C 164 420 160 490 156 544 C 156 550 162 552 170 552 L 330 552 C 338 552 344 550 344 544 C 340 490 336 420 336 360 C 336 318 338 246 344 158 C 354 164 366 176 380 192 L 424 156 C 408 130 384 102 362 84 C 348 72 326 64 306 58 Q 250 86 194 58 Z';

const HOODIE_PATH =
  'M 176 74 C 150 80 116 94 94 114 C 66 142 44 218 28 378 C 26 394 30 402 42 406 L 80 410 C 90 408 94 400 96 384 C 104 314 114 258 126 220 L 126 542 C 126 552 134 556 146 556 L 354 556 C 366 556 374 552 374 542 L 374 220 C 386 258 396 314 404 384 C 406 400 410 408 420 410 L 458 406 C 470 402 474 394 472 378 C 456 218 434 142 406 114 C 384 94 350 80 324 74 C 314 34 288 18 250 18 C 212 18 186 34 176 74 Z';

export const GARMENT_FITS: GarmentFitConfig[] = [
  {
    id: 'oversize',
    name: 'OVERSIZE',
    badge: '240GSM',
    spec: 'Hombro caído y manga amplia',
    basePrice: 44,
    bodyPath: OVERSIZE_PATH,
    bodyPathUnit: normalizePathToUnit(OVERSIZE_PATH),
    hemY: 544,
    hemX1: 126,
    hemX2: 374,
    leftSeam: 'M 122 204 C 118 164 112 126 104 90',
    rightSeam: 'M 378 204 C 382 164 388 126 396 90',
    safeZone: { x: 150, y: 122, w: 200, h: 280 },
    torsoWidthCm: 62,
  },
  {
    id: 'boxy',
    name: 'BOXY FIT',
    badge: '220GSM',
    spec: 'Cuerpo ancho y largo cropped',
    basePrice: 42,
    bodyPath: BOXY_PATH,
    bodyPathUnit: normalizePathToUnit(BOXY_PATH),
    hemY: 504,
    hemX1: 130,
    hemX2: 370,
    leftSeam: 'M 126 194 C 122 158 116 124 110 90',
    rightSeam: 'M 374 194 C 378 158 384 124 390 90',
    safeZone: { x: 152, y: 122, w: 196, h: 256 },
    torsoWidthCm: 60,
  },
  {
    id: 'regular',
    name: 'REGULAR FIT',
    badge: '200GSM',
    spec: 'Corte clásico recto urbano',
    basePrice: 38,
    bodyPath: REGULAR_PATH,
    bodyPathUnit: normalizePathToUnit(REGULAR_PATH),
    hemY: 536,
    hemX1: 150,
    hemX2: 350,
    leftSeam: 'M 146 172 C 142 142 138 114 132 86',
    rightSeam: 'M 354 172 C 358 142 362 114 368 86',
    safeZone: { x: 164, y: 122, w: 172, h: 266 },
    torsoWidthCm: 54,
  },
  {
    id: 'slim',
    name: 'SLIM FIT',
    badge: '190GSM',
    spec: 'Entallado al torso y manga corta',
    basePrice: 38,
    bodyPath: SLIM_PATH,
    bodyPathUnit: normalizePathToUnit(SLIM_PATH),
    hemY: 536,
    hemX1: 160,
    hemX2: 340,
    leftSeam: 'M 156 158 C 152 132 148 108 144 82',
    rightSeam: 'M 344 158 C 348 132 352 108 356 82',
    safeZone: { x: 174, y: 122, w: 152, h: 260 },
    torsoWidthCm: 50,
  },
  {
    id: 'hoodie',
    name: 'HEAVY HOODIE',
    badge: '400GSM',
    spec: 'Algodón pesado con capucha y bolsillo',
    basePrice: 68,
    isHoodie: true,
    bodyPath: HOODIE_PATH,
    bodyPathUnit: normalizePathToUnit(HOODIE_PATH),
    hemY: 520,
    hemX1: 128,
    hemX2: 372,
    leftSeam: 'M 126 220 C 122 180 116 144 108 110',
    rightSeam: 'M 374 220 C 378 180 384 144 392 110',
    safeZone: { x: 154, y: 146, w: 192, h: 215 },
    torsoWidthCm: 64,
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
  { name: 'Blanco Puro', hex: '#F7F7F5', isLight: true },
  { name: 'Vinotinto VØLTAR', hex: '#5A1B22', isLight: false },
  { name: 'Gris Acid Wash', hex: '#4B4E53', isLight: false },
  { name: 'Azul Marino', hex: '#192338', isLight: false },
  { name: 'Verde Militar', hex: '#2D3B2E', isLight: false },
];

export const TEXT_INK_COLORS = [
  { name: 'Blanco', hex: '#F5F5F0' },
  { name: 'Negro', hex: '#111111' },
  { name: 'VØLTAR Red', hex: '#E61919' },
  { name: 'Crema', hex: '#EFECE6' },
  { name: 'Ácido', hex: '#D4FF00' },
  { name: 'Cian', hex: '#00E5FF' },
  { name: 'Plata', hex: '#A1A1AA' },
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
  sides: CustomSide[];
  x: number;
  y: number;
  scale: number;
}

export const PLACEMENT_PRESETS: PlacementPreset[] = [
  { id: 'center',       label: 'CENTRO',      sides: ['front', 'back'], x: 50, y: 42, scale: 100 },
  { id: 'left-chest',   label: 'PECHO IZQ',   sides: ['front'],         x: 59, y: 29, scale: 40 },
  { id: 'right-chest',  label: 'PECHO DER',   sides: ['front'],         x: 41, y: 29, scale: 40 },
  { id: 'nape',         label: 'NUCA',        sides: ['back'],          x: 50, y: 19, scale: 36 },
  { id: 'back-big',     label: 'ESPALDA MAX', sides: ['back'],          x: 50, y: 44, scale: 135 },
  { id: 'sleeve-left',  label: 'MANGA IZQ',   sides: ['front', 'back'], x: 15, y: 29, scale: 34 },
  { id: 'sleeve-right', label: 'MANGA DER',   sides: ['front', 'back'], x: 85, y: 29, scale: 34 },
  { id: 'full-print',   label: 'FULL PRINT',  sides: ['front', 'back'], x: 50, y: 50, scale: 175 },
];

// Sellos vectoriales propios de VØLTAR (SVG data URLs listos para canvas y exportación)
function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export interface BrandStamp {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  defaultSide: CustomSide;
  x: number;
  y: number;
  scale: number;
}

export const BRAND_STAMPS: BrandStamp[] = [
  {
    id: 'voltar-emblem-chest',
    name: 'Emblema VØLTAR (Pecho)',
    description: 'Logo oficial en pecho izquierdo',
    imageUrl: '/images/voltar-logo.png',
    defaultSide: 'front',
    x: 59,
    y: 29,
    scale: 38,
  },
  {
    id: 'voltar-emblem-nape',
    name: 'Emblema VØLTAR (Nuca)',
    description: 'Sello trasero bajo el cuello',
    imageUrl: '/images/voltar-logo.png',
    defaultSide: 'back',
    x: 50,
    y: 19,
    scale: 36,
  },
  {
    id: 'tactical-spec-white',
    name: 'Sello Táctico [VLT-26] Blanco',
    description: 'Etiqueta industrial para pecho o manga',
    imageUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120">
        <rect x="4" y="4" width="312" height="112" fill="none" stroke="#F5F5F0" stroke-width="5"/>
        <rect x="4" y="4" width="312" height="32" fill="#E61919"/>
        <text x="18" y="26" fill="#FFFFFF" font-family="monospace" font-size="16" font-weight="800" letter-spacing="3">VØLTAR // UNIT-26</text>
        <text x="18" y="68" fill="#F5F5F0" font-family="Impact, sans-serif" font-size="30" letter-spacing="2">SIN LÍMITES®</text>
        <text x="18" y="98" fill="#F5F5F0" font-family="monospace" font-size="13" letter-spacing="2">BOGOTÁ · 04°36'N 74°04'W</text>
      </svg>
    `),
    defaultSide: 'front',
    x: 59,
    y: 30,
    scale: 48,
  },
  {
    id: 'barcode-industrial',
    name: 'Código de Barras Industrial',
    description: 'Gráfico minimalista para nuca o manga',
    imageUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="110" viewBox="0 0 320 110">
        <g fill="#F5F5F0">
          <rect x="14" y="10" width="8" height="64"/><rect x="28" y="10" width="4" height="64"/>
          <rect x="38" y="10" width="12" height="64"/><rect x="58" y="10" width="4" height="64"/>
          <rect x="68" y="10" width="8" height="64"/><rect x="84" y="10" width="14" height="64"/>
          <rect x="104" y="10" width="4" height="64"/><rect x="114" y="10" width="8" height="64"/>
          <rect x="130" y="10" width="6" height="64"/><rect x="142" y="10" width="12" height="64"/>
          <rect x="162" y="10" width="4" height="64"/><rect x="172" y="10" width="10" height="64"/>
          <rect x="190" y="10" width="4" height="64"/><rect x="200" y="10" width="14" height="64"/>
          <rect x="222" y="10" width="6" height="64"/><rect x="234" y="10" width="4" height="64"/>
          <rect x="246" y="10" width="12" height="64"/><rect x="266" y="10" width="6" height="64"/>
          <rect x="278" y="10" width="10" height="64"/><rect x="296" y="10" width="8" height="64"/>
        </g>
        <text x="160" y="96" text-anchor="middle" fill="#E61919" font-family="monospace" font-size="16" font-weight="800" letter-spacing="6">VLT-0026-RAW</text>
      </svg>
    `),
    defaultSide: 'back',
    x: 50,
    y: 19,
    scale: 46,
  },
];

// Constante compartida para garantizar render 1:1 entre Vista Previa y Canvas 2D (en unidades del viewBox 500x600)
export const LAYER_BASE_IMAGE_WIDTH_UNITS = 148;
export const LAYER_BASE_FONT_SIZE_UNITS = 24;

export const EXTRA_SIDE_PRICE = 8; // Costo adicional por estampar ambas caras

export function getColorConfig(hex: string): GarmentColorConfig {
  return (
    GARMENT_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase()) ||
    GARMENT_COLORS[0]
  );
}

/** Calcula el ancho estimado en cm del estampado a partir de la escala y el corte */
export function estimatePrintWidthCm(scale: number, fitId: CustomGarmentFitId): number {
  const fit = getFitConfig(fitId);
  // El torso en el viewBox 500 ocupa ~256 unidades en Oversize -> ~62 cm => ~0.24 cm/unidad
  const cmPerUnit = fit.torsoWidthCm / 256;
  const widthUnits = LAYER_BASE_IMAGE_WIDTH_UNITS * (scale / 100);
  return Math.round(widthUnits * cmPerUnit * 10) / 10;
}
