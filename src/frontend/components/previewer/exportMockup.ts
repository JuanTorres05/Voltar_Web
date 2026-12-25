import { CustomGarmentFitId, CustomLayer, CustomSide } from '@/shared/types';
import {
  CUSTOM_FONTS,
  getColorConfig,
  getFitConfig,
  LAYER_BASE_FONT_SIZE_UNITS,
  LAYER_BASE_IMAGE_WIDTH_UNITS,
} from './customizerConfig';
import { processImageBackground } from './imageProcessor';

/**
 * Construye el SVG base de la prenda (Frente o Espalda) en viewBox 500x600.
 */
export function buildGarmentBaseSvgString(
  colorHex: string,
  side: CustomSide,
  fitId: CustomGarmentFitId,
  width = 900,
  height = 1080
): string {
  const fit = getFitConfig(fitId);
  const colorCfg = getColorConfig(colorHex);
  const seamStroke = colorCfg.isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.11)';
  const shadowStroke = colorCfg.isLight ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.38)';

  const teeNeckFront = `
    <path d="M 186 58 Q 250 124 314 58 L 304 47 Q 250 100 196 47 Z" fill="rgba(0,0,0,0.32)" />
    <path d="M 186 58 Q 250 112 314 58" fill="none" stroke="${seamStroke}" stroke-width="2" />
    <path d="M 196 47 Q 250 100 304 47" fill="none" stroke="${seamStroke}" stroke-width="1.5" />
    <rect x="234" y="76" width="32" height="10" fill="rgba(0,0,0,0.28)" />
    <text x="250" y="83.5" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-family="monospace" font-size="6.5" font-weight="700">VØLTAR</text>
  `;

  const teeNeckBack = `
    <path d="M 186 58 Q 250 82 314 58 L 304 48 Q 250 66 196 48 Z" fill="rgba(0,0,0,0.26)" />
    <path d="M 186 58 Q 250 78 314 58" fill="none" stroke="${seamStroke}" stroke-width="2" />
  `;

  const hoodieDetailsFront = `
    <!-- Capucha interior -->
    <path d="M 184 74 C 194 42 216 28 250 28 C 284 28 306 42 316 74 Q 250 104 184 74 Z" fill="rgba(0,0,0,0.36)" />
    <path d="M 176 74 Q 250 112 324 74" fill="none" stroke="${seamStroke}" stroke-width="2" />
    <!-- Cordones -->
    <path d="M 228 96 L 224 166" stroke="${colorCfg.isLight ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.36)'}" stroke-width="3.2" stroke-linecap="round" />
    <path d="M 272 96 L 276 166" stroke="${colorCfg.isLight ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.36)'}" stroke-width="3.2" stroke-linecap="round" />
    <!-- Bolsillo canguro -->
    <path d="M 178 386 L 322 386 L 340 478 L 160 478 Z" fill="rgba(0,0,0,0.12)" stroke="${seamStroke}" stroke-width="1.6" />
    <path d="M 178 386 L 160 478 M 322 386 L 340 478" stroke="${shadowStroke}" stroke-width="2" />
    <!-- Pretina y puños -->
    <rect x="128" y="520" width="244" height="34" fill="rgba(0,0,0,0.14)" />
    <line x1="128" y1="520" x2="372" y2="520" stroke="${seamStroke}" stroke-width="1.6" />
    <line x1="34" y1="382" x2="94" y2="386" stroke="${seamStroke}" stroke-width="2" />
    <line x1="406" y1="386" x2="466" y2="382" stroke="${seamStroke}" stroke-width="2" />
  `;

  const hoodieDetailsBack = `
    <!-- Capucha vista trasera cayendo sobre espalda alta -->
    <path d="M 176 74 C 186 126 210 156 250 158 C 290 156 314 126 324 74 C 314 34 288 18 250 18 C 212 18 186 34 176 74 Z" fill="rgba(0,0,0,0.18)" stroke="${seamStroke}" stroke-width="1.6" />
    <path d="M 250 18 L 250 156" stroke="${shadowStroke}" stroke-width="1.5" stroke-dasharray="3 3" />
    <!-- Pretina y puños -->
    <rect x="128" y="520" width="244" height="34" fill="rgba(0,0,0,0.14)" />
    <line x1="128" y1="520" x2="372" y2="520" stroke="${seamStroke}" stroke-width="1.6" />
    <line x1="34" y1="382" x2="94" y2="386" stroke="${seamStroke}" stroke-width="2" />
    <line x1="406" y1="386" x2="466" y2="382" stroke="${seamStroke}" stroke-width="2" />
  `;

  const detailsMarkup = fit.isHoodie
    ? side === 'front'
      ? hoodieDetailsFront
      : hoodieDetailsBack
    : side === 'front'
      ? teeNeckFront
      : teeNeckBack;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 600" width="${width}" height="${height}">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="rgba(0,0,0,0.28)" />
      <stop offset="16%" stop-color="rgba(255,255,255,0.04)" />
      <stop offset="48%" stop-color="rgba(255,255,255,0.09)" />
      <stop offset="84%" stop-color="rgba(255,255,255,0.03)" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.30)" />
    </linearGradient>
    <linearGradient id="vshade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(255,255,255,0.07)" />
      <stop offset="55%" stop-color="rgba(0,0,0,0)" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.26)" />
    </linearGradient>
    <radialGradient id="chestHighlight" cx="50%" cy="32%" r="48%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.08)" />
      <stop offset="100%" stop-color="rgba(0,0,0,0)" />
    </radialGradient>
  </defs>
  <path d="${fit.bodyPath}" fill="${colorHex}" />
  <path d="${fit.bodyPath}" fill="url(#shade)" />
  <path d="${fit.bodyPath}" fill="url(#vshade)" />
  <path d="${fit.bodyPath}" fill="url(#chestHighlight)" />
  <!-- Pliegues suaves laterales -->
  <path d="M 142 225 C 148 310 144 410 138 510" stroke="rgba(0,0,0,0.12)" stroke-width="6" fill="none" />
  <path d="M 358 225 C 352 310 356 410 362 510" stroke="rgba(0,0,0,0.12)" stroke-width="6" fill="none" />
  <!-- Costuras -->
  <path d="${fit.leftSeam}" stroke="${shadowStroke}" stroke-width="2" fill="none" />
  <path d="${fit.rightSeam}" stroke="${shadowStroke}" stroke-width="2" fill="none" />
  <line x1="${fit.hemX1}" y1="${fit.hemY}" x2="${fit.hemX2}" y2="${fit.hemY}" stroke="${seamStroke}" stroke-width="1.4" stroke-dasharray="4 3" />
  <path d="${fit.bodyPath}" fill="none" stroke="${seamStroke}" stroke-width="1.4" />
  ${detailsMarkup}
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

export interface RenderOptions {
  width?: number;
  format?: 'png' | 'jpeg';
  quality?: number;
}

/**
 * Renderiza una cara de la prenda en Canvas 2D con escala 1:1 respecto al visor WYSIWYG.
 */
export async function renderSideMockupToDataUrl(
  shirtColorHex: string,
  side: CustomSide,
  layers: CustomLayer[],
  fitId: CustomGarmentFitId = 'oversize',
  options: RenderOptions = {}
): Promise<string> {
  const WIDTH = options.width ?? 900;
  const HEIGHT = Math.round((WIDTH * 600) / 500);
  const unitScale = WIDTH / 500;
  const fit = getFitConfig(fitId);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el contexto 2D');

  // Fondo neutro oscuro de estudio
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 1. Prenda base SVG
  const svgStr = buildGarmentBaseSvgString(shirtColorHex, side, fitId, WIDTH, HEIGHT);
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const shirtImg = await loadImage(svgUrl);
    ctx.drawImage(shirtImg, 0, 0, WIDTH, HEIGHT);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  // 2. Recortar exactamente a la silueta de la prenda
  ctx.save();
  ctx.scale(unitScale, unitScale);
  const shirtPath = new Path2D(fit.bodyPath);
  ctx.clip(shirtPath);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const visibleLayers = layers.filter((l) => l.side === side && l.visible !== false);

  for (const layer of visibleLayers) {
    const cx = (layer.x / 100) * WIDTH;
    const cy = (layer.y / 100) * HEIGHT;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    if (layer.flipX) {
      ctx.scale(-1, 1);
    }
    ctx.globalAlpha = Math.max(0.2, Math.min(1, layer.opacity / 100));

    if (layer.blendMode === 'multiply') {
      ctx.globalCompositeOperation = 'multiply';
    } else if (layer.blendMode === 'screen') {
      ctx.globalCompositeOperation = 'screen';
    } else {
      ctx.globalCompositeOperation = 'source-over';
    }

    if (layer.monochrome) {
      ctx.filter = 'grayscale(1) contrast(1.3)';
    }

    if (layer.type === 'image' && layer.imageUrl) {
      try {
        const effectiveSrc =
          layer.bgRemoval && layer.bgRemoval !== 'none'
            ? await processImageBackground(
                layer.imageUrl,
                layer.bgRemoval,
                layer.bgTolerance ?? 70
              )
            : layer.imageUrl;
        const artImg = await loadImage(effectiveSrc);
        const drawW = LAYER_BASE_IMAGE_WIDTH_UNITS * (layer.scale / 100) * unitScale;
        const ratio = (artImg.naturalHeight || 1) / (artImg.naturalWidth || 1);
        const drawH = drawW * ratio;
        ctx.drawImage(artImg, -drawW / 2, -drawH / 2, drawW, drawH);
      } catch (e) {
        console.warn('No se pudo dibujar capa de imagen:', layer.label, e);
      }
    } else if (layer.type === 'text' && layer.text) {
      const fontCfg = CUSTOM_FONTS[layer.fontId || 'display'];
      const fontSize = Math.round(
        LAYER_BASE_FONT_SIZE_UNITS * (layer.scale / 100) * unitScale
      );
      ctx.font = `900 ${fontSize}px ${fontCfg.canvasFont}`;
      ctx.textAlign = layer.textAlign || 'center';
      ctx.textBaseline = 'middle';

      const lines = layer.text.split('\n');
      const lineHeight = fontSize * 1.1;
      const startY = -((lines.length - 1) * lineHeight) / 2;
      const spacing = (layer.letterSpacing ?? 0) * unitScale;

      lines.forEach((line, idx) => {
        const y = startY + idx * lineHeight;
        if (spacing === 0) {
          if (layer.textStroke) {
            ctx.strokeStyle = layer.textColor || '#F5F5F0';
            ctx.lineWidth = Math.max(1.5, 1.5 * unitScale);
            ctx.strokeText(line, 0, y);
          } else {
            ctx.fillStyle = layer.textColor || '#F5F5F0';
            ctx.fillText(line, 0, y);
          }
        } else {
          // Dibujo manual con letter-spacing exacto
          const chars = Array.from(line);
          const widths = chars.map((ch) => ctx.measureText(ch).width);
          const totalWidth =
            widths.reduce((acc, w) => acc + w, 0) + spacing * Math.max(0, chars.length - 1);
          let cursorX =
            (layer.textAlign || 'center') === 'left'
              ? -totalWidth / 2
              : (layer.textAlign || 'center') === 'right'
                ? totalWidth / 2 - totalWidth
                : -totalWidth / 2;

          ctx.textAlign = 'left';
          chars.forEach((ch, cIdx) => {
            if (layer.textStroke) {
              ctx.strokeStyle = layer.textColor || '#F5F5F0';
              ctx.lineWidth = Math.max(1.5, 1.5 * unitScale);
              ctx.strokeText(ch, cursorX, y);
            } else {
              ctx.fillStyle = layer.textColor || '#F5F5F0';
              ctx.fillText(ch, cursorX, y);
            }
            cursorX += widths[cIdx] + spacing;
          });
        }
      });
    }

    ctx.restore();
  }

  // 3. Sombreado textil sutil por encima de los estampados para integración realista
  const clothGrad = ctx.createLinearGradient(0, 0, WIDTH, 0);
  clothGrad.addColorStop(0, 'rgba(0,0,0,0.22)');
  clothGrad.addColorStop(0.22, 'rgba(255,255,255,0.03)');
  clothGrad.addColorStop(0.5, 'rgba(255,255,255,0.05)');
  clothGrad.addColorStop(0.78, 'rgba(0,0,0,0.02)');
  clothGrad.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = clothGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.restore();

  if (options.format === 'jpeg') {
    return canvas.toDataURL('image/jpeg', options.quality ?? 0.84);
  }
  return canvas.toDataURL('image/png');
}

/**
 * Genera una Ficha Técnica descargable (1400x920 PNG) con Frente + Espalda y telemetría VØLTAR.
 */
export async function renderSpecSheetToDataUrl(params: {
  shirtColorHex: string;
  fitId: CustomGarmentFitId;
  size: string;
  layers: CustomLayer[];
  totalPrice: number;
  artistNames: string[];
  workshopNote?: string;
}): Promise<string> {
  const { shirtColorHex, fitId, size, layers, totalPrice, artistNames, workshopNote } = params;
  const fit = getFitConfig(fitId);
  const colorCfg = getColorConfig(shirtColorHex);

  const [frontUrl, backUrl] = await Promise.all([
    renderSideMockupToDataUrl(shirtColorHex, 'front', layers, fitId, { width: 600 }),
    renderSideMockupToDataUrl(shirtColorHex, 'back', layers, fitId, { width: 600 }),
  ]);

  const [frontImg, backImg] = await Promise.all([loadImage(frontUrl), loadImage(backUrl)]);

  const W = 1400;
  const H = 940;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo generar la ficha técnica');

  // Fondo industrial
  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(0, 0, W, H);

  // Header
  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, W, 92);
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(W, 92);
  ctx.stroke();

  ctx.fillStyle = '#E61919';
  ctx.fillRect(36, 26, 8, 40);

  ctx.fillStyle = '#EAEAEA';
  ctx.font = '900 34px "Archivo Black", Impact, sans-serif';
  ctx.fillText('VØLTAR® // CUSTOM LAB SPEC SHEET', 58, 56);

  ctx.fillStyle = '#7A7A7A';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText(
    `PRENDA: ${fit.name} (${fit.badge})  ·  COLOR: ${colorCfg.name.toUpperCase()}  ·  TALLA: ${size}  ·  TOTAL: $${totalPrice.toFixed(2)} USD`,
    58,
    78
  );

  // Marcos de frente y espalda
  const boxW = 620;
  const boxH = 744;
  const topY = 120;
  const leftX = 56;
  const rightX = 724;

  const drawPanel = (x: number, label: string, img: HTMLImageElement, count: number) => {
    ctx.fillStyle = '#0E0E10';
    ctx.fillRect(x, topY, boxW, boxH);
    ctx.strokeStyle = '#404040';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, topY, boxW, boxH);

    // Imagen centrada
    ctx.drawImage(img, x + 10, topY + 28, 600, 720);

    // Etiqueta superior
    ctx.fillStyle = '#161616';
    ctx.fillRect(x, topY, boxW, 34);
    ctx.fillStyle = '#E61919';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`[ ${label} // ${count} CAPA(S) ]`, x + 16, topY + 22);
  };

  const frontCount = layers.filter((l) => l.side === 'front' && l.visible !== false).length;
  const backCount = layers.filter((l) => l.side === 'back' && l.visible !== false).length;

  drawPanel(leftX, 'FRENTE', frontImg, frontCount);
  drawPanel(rightX, 'ESPALDA', backImg, backCount);

  // Footer
  ctx.fillStyle = '#7A7A7A';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  const credits =
    artistNames.length > 0
      ? `CRÉDITOS DE ARTE: ${artistNames.join(', ')}`
      : 'DISEÑO PERSONALIZADO VØLTAR CUSTOM LAB';
  const noteText = workshopNote?.trim()
    ? `  ·  NOTA CLIENTE: ${workshopNote.trim().slice(0, 72).toUpperCase()}`
    : '';
  ctx.fillText(`${credits}${noteText}  ·  DTG 300DPI`, 56, H - 28);

  return canvas.toDataURL('image/png');
}
