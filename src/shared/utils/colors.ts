// Mapeo centralizado de nombres de color del catálogo a valores CSS válidos y etiquetas legibles.

const COLOR_HEX_MAP: Record<string, string> = {
  black: '#111111',
  negro: '#111111',
  white: '#F5F5F0',
  blanco: '#F5F5F0',
  cream: '#EFECE6',
  crema: '#EFECE6',
  red: '#E61919',
  rojo: '#E61919',
  burgundy: '#5A1B22',
  vinotinto: '#5A1B22',
  volt: '#E61919',
  gray: '#6B7280',
  grey: '#6B7280',
  gris: '#6B7280',
  blue: '#1D4ED8',
  azul: '#1D4ED8',
  green: '#15803D',
  verde: '#15803D',
};

const COLOR_LABEL_MAP: Record<string, string> = {
  black: 'Negro',
  white: 'Blanco / Crema',
  red: 'Rojo / Vinotinto',
  volt: 'VØLTAR Red',
  gray: 'Gris',
  grey: 'Gris',
  blue: 'Azul',
  green: 'Verde',
};

export function resolveColorHex(color: string): string {
  const trimmed = color.trim();
  if (trimmed.startsWith('#') || trimmed.startsWith('rgb')) {
    return trimmed;
  }
  return COLOR_HEX_MAP[trimmed.toLowerCase()] || trimmed.toLowerCase();
}

export function resolveColorLabel(color: string): string {
  const key = color.trim().toLowerCase();
  return COLOR_LABEL_MAP[key] || color;
}

export function isLightColor(color: string): boolean {
  const key = color.trim().toLowerCase();
  return (
    key === 'white' ||
    key === 'blanco' ||
    key === 'cream' ||
    key === 'crema' ||
    key === '#ffffff' ||
    key === '#f5f5f0' ||
    key === '#efece6'
  );
}
