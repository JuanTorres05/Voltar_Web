import { CustomGarmentFitId, CustomLayer, CustomSide } from '@/shared/types';
import { CUSTOM_FONTS, getFitConfig } from './customizerConfig';

/**
 * Construye el SVG base de la camiseta (Frente o Espalda) en viewBox 500x600 según el corte.
 */
function buildShirtSvgString(
  colorHex: string,
  side: CustomSide,
  fitId: CustomGarmentFitId
): string {
  const fit = getFitConfig(fitId);
  const neckFront =
    '<path d="M 184 54 Q 250 118 316 54 L 306 44 Q 250 96 194 44 Z" fill="rgba(0,0,0,0.28)" />' +
    '<path d="M 194 44 Q 250 96 306 44" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />';

  const neckBack =
    '<path d="M 184 54 Q 250 76 316 54 L 306 44 Q 250 62 194 44 Z" fill="rgba(0,0,0,0.24)" />' +
    '<path d="M 194 44 Q 250 62 306 44" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />';

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 600" width="900" height="1080">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="rgba(0,0,0,0.22)" />
      <stop offset="18%" stop-color="rgba(255,255,255,0.05)" />
      <stop offset="50%" stop-color="rgba(255,255,255,0.08)" />
      <stop offset="82%" stop-color="rgba(255,255,255,0.03)" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.24)" />
    </linearGradient>
    <linearGradient id="vshade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(255,255,255,0.06)" />
      <stop offset="65%" stop-color="rgba(0,0,0,0)" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.22)" />
    </linearGradient>
  </defs>
  <path d="${fit.bodyPath}" fill="${colorHex}" />
  <path d="${fit.bodyPath}" fill="url(#shade)" />
  <path d="${fit.bodyPath}" fill="url(#vshade)" />
  <path d="${fit.leftSeam}" stroke="rgba(0,0,0,0.25)" stroke-width="2" fill="none" />
  <path d="${fit.rightSeam}" stroke="rgba(0,0,0,0.25)" stroke-width="2" fill="none" />
  <line x1="128" y1="${fit.hemY}" x2="372" y2="${fit.hemY}" stroke="rgba(255,255,255,0.08)" stroke-width="1.5" stroke-dasharray="4 3" />
  ${side === 'front' ? neckFront : neckBack}
</svg>`.trim();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Renderiza la camiseta completa (incluyendo mangas y todo el cuerpo) en Canvas 2D (900x1080)
 * recortando exactamente a la silueta de la prenda.
 */
export async function renderSideMockupToDataUrl(
  shirtColorHex: string,
  side: CustomSide,
  layers: CustomLayer[],
  fitId: CustomGarmentFitId = 'oversize'
): Promise<string> {
  const WIDTH = 900;
  const HEIGHT = 1080;
  const fit = getFitConfig(fitId);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el contexto 2D');

  // Fondo neutro oscuro de estudio
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Dibujar camiseta base desde SVG
  const svgStr = buildShirtSvgString(shirtColorHex, side, fitId);
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const shirtImg = await loadImage(svgUrl);
    ctx.drawImage(shirtImg, 0, 0, WIDTH, HEIGHT);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  // Recortar exactamente a la silueta de la camiseta (escalada de 500x600 a 900x1080 = x1.8)
  ctx.save();
  ctx.scale(WIDTH / 500, HEIGHT / 600);
  const shirtPath = new Path2D(fit.bodyPath);
  ctx.clip(shirtPath);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const sideLayers = layers.filter((l) => l.side === side);

  for (const layer of sideLayers) {
    const cx = (layer.x / 100) * WIDTH;
    const cy = (layer.y / 100) * HEIGHT;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.globalAlpha = Math.max(0.2, Math.min(1, layer.opacity / 100));

    if (layer.type === 'image' && layer.imageUrl) {
      try {
        const artImg = await loadImage(layer.imageUrl);
        const baseMaxWidth = 240 * (layer.scale / 100);
        const ratio = artImg.naturalHeight / (artImg.naturalWidth || 1);
        const drawW = baseMaxWidth;
        const drawH = baseMaxWidth * ratio;
        ctx.drawImage(artImg, -drawW / 2, -drawH / 2, drawW, drawH);
      } catch (e) {
        console.warn('No se pudo dibujar capa de imagen:', layer.label, e);
      }
    } else if (layer.type === 'text' && layer.text) {
      const fontCfg = CUSTOM_FONTS[layer.fontId || 'display'];
      const fontSize = Math.round(40 * (layer.scale / 100));
      ctx.font = `900 ${fontSize}px ${fontCfg.canvasFont}`;
      ctx.fillStyle = layer.textColor || '#F5F5F0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const lines = layer.text.split('\n');
      const lineHeight = fontSize * 1.1;
      const startY = -((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, 0, startY + idx * lineHeight);
      });
    }

    ctx.restore();
  }

  ctx.restore();

  return canvas.toDataURL('image/png');
}
