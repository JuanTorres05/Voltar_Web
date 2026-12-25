import { CustomBgRemoval } from '@/shared/types';

// Caché en memoria para que el recorte píxel a píxel sea instantáneo al mover o escalar capas
const processedCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 48;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Elimina el fondo blanco o negro de una imagen a nivel de píxel (con bordes suaves anti-aliased)
 * para que funcione sobre cualquier color de prenda, tanto en el visor como en el exportador PNG.
 */
export async function processImageBackground(
  src: string,
  mode: CustomBgRemoval = 'none',
  tolerance = 70
): Promise<string> {
  if (!src || mode === 'none') return src;

  const clampedTol = Math.max(15, Math.min(160, Math.round(tolerance)));
  const cacheKey = `${mode}:${clampedTol}:${src.slice(0, 120)}:${src.length}`;
  const cached = processedCache.get(cacheKey);
  if (cached) return cached;

  try {
    const img = await loadImageElement(src);
    const maxDim = 900;
    const natW = img.naturalWidth || 512;
    const natH = img.naturalHeight || 512;
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const w = Math.max(1, Math.round(natW * scale));
    const h = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return src;

    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    // Rampa suave de transparencia para evitar bordes serrados en JPG/WebP
    const lowCut = clampedTol * 0.72;
    const highCut = clampedTol * 1.48;
    const featherSpan = Math.max(1, highCut - lowCut);

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      let dist: number;
      if (mode === 'white') {
        // Distancia euclidiana al blanco puro (255, 255, 255)
        const dr = 255 - r;
        const dg = 255 - g;
        const db = 255 - b;
        dist = Math.sqrt(dr * dr + dg * dg + db * db);
      } else {
        // Distancia euclidiana al negro puro (0, 0, 0)
        dist = Math.sqrt(r * r + g * g + b * b);
      }

      if (dist <= lowCut) {
        data[i + 3] = 0;
      } else if (dist < highCut) {
        const factor = (dist - lowCut) / featherSpan;
        data[i + 3] = Math.round(a * factor);
      }
    }

    ctx.putImageData(imageData, 0, 0);
    const resultUrl = canvas.toDataURL('image/png');

    if (processedCache.size >= MAX_CACHE_ENTRIES) {
      const firstKey = processedCache.keys().next().value;
      if (firstKey) processedCache.delete(firstKey);
    }
    processedCache.set(cacheKey, resultUrl);
    return resultUrl;
  } catch {
    // Fallback seguro si el navegador bloquea lectura de píxeles por CORS
    return src;
  }
}
