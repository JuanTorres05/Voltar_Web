'use client';

import { useState, useRef } from 'react';
import { UploadCloud, X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { CustomBgRemoval } from '@/shared/types';

export interface UploadedImageAnalysis {
  width: number;
  height: number;
  hasTransparency: boolean;
  detectedBg: CustomBgRemoval; // 'white' | 'black' | 'none'
  quality: 'high' | 'medium' | 'low';
}

interface DesignUploaderProps {
  onImageUpload: (
    dataUrl: string,
    fileName: string,
    analysis: UploadedImageAnalysis
  ) => void;
  onQuickBgRemoval?: (mode: CustomBgRemoval) => void;
}

const ALLOWED_TYPES = ['image/png', 'image/svg+xml', 'image/jpeg', 'image/webp'];
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

/** Analiza dimensiones, transparencia y color de fondo de las esquinas de la imagen subida */
function analyzeImageDataUrl(dataUrl: string, mimeType: string): Promise<UploadedImageAnalysis> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || 1000;
      const height = img.naturalHeight || 1000;
      const minSide = Math.min(width, height);

      // SVG es vectorial: siempre alta calidad y transparente
      if (mimeType === 'image/svg+xml') {
        resolve({
          width,
          height,
          hasTransparency: true,
          detectedBg: 'none',
          quality: 'high',
        });
        return;
      }

      const quality: UploadedImageAnalysis['quality'] =
        minSide >= 1000 ? 'high' : minSide >= 550 ? 'medium' : 'low';

      try {
        const sampleSize = 96;
        const canvas = document.createElement('canvas');
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ width, height, hasTransparency: false, detectedBg: 'none', quality });
          return;
        }
        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

        let transparentPixels = 0;
        let edgeWhite = 0;
        let edgeBlack = 0;
        let edgeTotal = 0;

        for (let y = 0; y < sampleSize; y++) {
          for (let x = 0; x < sampleSize; x++) {
            const idx = (y * sampleSize + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const a = data[idx + 3];

            if (a < 235) transparentPixels++;

            // Muestrear el borde exterior para detectar si trae fondo sólido blanco o negro
            const isBorder = x < 4 || x >= sampleSize - 4 || y < 4 || y >= sampleSize - 4;
            if (isBorder && a >= 235) {
              edgeTotal++;
              if (r > 232 && g > 232 && b > 232) edgeWhite++;
              else if (r < 28 && g < 28 && b < 28) edgeBlack++;
            }
          }
        }

        const hasTransparency = transparentPixels > sampleSize * sampleSize * 0.03;
        let detectedBg: CustomBgRemoval = 'none';
        if (!hasTransparency && edgeTotal > 0) {
          if (edgeWhite / edgeTotal > 0.65) detectedBg = 'white';
          else if (edgeBlack / edgeTotal > 0.65) detectedBg = 'black';
        }

        resolve({ width, height, hasTransparency, detectedBg, quality });
      } catch {
        resolve({ width, height, hasTransparency: false, detectedBg: 'none', quality });
      }
    };
    img.onerror = () => {
      resolve({
        width: 0,
        height: 0,
        hasTransparency: false,
        detectedBg: 'none',
        quality: 'medium',
      });
    };
    img.src = dataUrl;
  });
}

export default function DesignUploader({
  onImageUpload,
  onQuickBgRemoval,
}: DesignUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>('');
  const [lastUpload, setLastUpload] = useState<{
    fileName: string;
    analysis: UploadedImageAnalysis;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('FORMATOS PERMITIDOS: PNG, SVG, JPG O WEBP.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('EL ARCHIVO EXCEDE EL LÍMITE DE 8MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        const analysis = await analyzeImageDataUrl(dataUrl, file.type);
        setLastUpload({ fileName: file.name, analysis });
        onImageUpload(dataUrl, file.name, analysis);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setError('ERROR LEYENDO EL ARCHIVO LOCAL.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Guía rápida y clara para el usuario */}
      <div className="border border-border bg-background p-3.5 space-y-2">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-volt">
          [ GUÍA RÁPIDA PARA UN BUEN ESTAMPADO ]
        </p>
        <ul className="space-y-1.5 font-mono text-[10px] leading-relaxed text-muted-fg">
          <li className="flex items-start gap-2">
            <span className="font-bold text-terminal">✓</span>
            <span>
              <strong className="text-foreground">Ideal: PNG sin fondo</strong> — se estampa solo tu gráfico limpio sobre la tela.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-foreground">•</span>
            <span>
              <strong className="text-foreground">JPG o foto con fondo:</strong> sirve tipo póster, o puedes quitar fondo blanco/negro en 1 clic.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold text-foreground">•</span>
            <span>
              <strong className="text-foreground">Buena resolución:</strong> ideal mínimo <strong className="text-foreground">1000 px</strong> para pecho o espalda grande.
            </span>
          </li>
        </ul>
      </div>

      {/* Zona de subida */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`group flex cursor-pointer flex-col items-center justify-center border-2 border-dashed p-5 text-center transition-all ${
          isDragging
            ? 'border-volt bg-volt/10'
            : 'border-border-strong bg-background/40 hover:border-volt hover:bg-background/80'
        }`}
      >
        <UploadCloud
          className={`mb-2.5 h-8 w-8 transition-colors ${
            isDragging ? 'text-volt' : 'text-muted-fg group-hover:text-volt'
          }`}
        />
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
          Sube o arrastra tu diseño aquí
        </p>
        <p className="mt-1 font-mono text-[10px] uppercase text-muted-fg">
          PNG (recomendado) · SVG · JPG · WEBP · Máx 8MB
        </p>
      </div>

      {/* Diagnóstico automático tras subir */}
      {lastUpload && !error && (
        <div className="space-y-2 border border-border-strong bg-background p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {lastUpload.analysis.quality === 'low' ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-volt" />
              ) : lastUpload.analysis.hasTransparency ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-terminal" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-foreground" />
              )}
              <span className="truncate font-mono text-[11px] font-bold text-foreground">
                {lastUpload.fileName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLastUpload(null)}
              className="text-muted-fg hover:text-foreground"
              aria-label="Cerrar diagnóstico"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1 font-mono text-[10px] uppercase leading-relaxed">
            {lastUpload.analysis.width > 0 && (
              <p
                className={
                  lastUpload.analysis.quality === 'low'
                    ? 'text-volt'
                    : lastUpload.analysis.quality === 'high'
                      ? 'text-terminal'
                      : 'text-muted-fg'
                }
              >
                {lastUpload.analysis.quality === 'high' &&
                  `✓ ALTA RESOLUCIÓN (${lastUpload.analysis.width}×${lastUpload.analysis.height}px) — PERFECTA PARA ESPALDA O PECHO.`}
                {lastUpload.analysis.quality === 'medium' &&
                  `• RESOLUCIÓN MEDIA (${lastUpload.analysis.width}×${lastUpload.analysis.height}px) — BUENA PARA PECHO O MANGA.`}
                {lastUpload.analysis.quality === 'low' &&
                  `⚠ RESOLUCIÓN BAJA (${lastUpload.analysis.width}×${lastUpload.analysis.height}px) — RECOMENDAMOS USARLA PEQUEÑA (PECHO/MANGA).`}
              </p>
            )}

            {lastUpload.analysis.hasTransparency ? (
              <p className="text-terminal">
                ✓ TRANSPARENCIA DETECTADA — LISTO PARA ESTAMPAR SIN FONDO.
              </p>
            ) : lastUpload.analysis.detectedBg !== 'none' ? (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
                <span className="text-muted-fg">
                  DETECTAMOS FONDO{' '}
                  <strong className="text-foreground">
                    {lastUpload.analysis.detectedBg === 'white' ? 'BLANCO' : 'NEGRO'}
                  </strong>
                  :
                </span>
                {onQuickBgRemoval && (
                  <button
                    type="button"
                    onClick={() => onQuickBgRemoval(lastUpload.analysis.detectedBg)}
                    className="border border-volt bg-volt px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase text-white transition-colors hover:bg-foreground hover:border-foreground hover:text-background"
                  >
                    [ QUITAR FONDO{' '}
                    {lastUpload.analysis.detectedBg === 'white' ? 'BLANCO' : 'NEGRO'} ]
                  </button>
                )}
              </div>
            ) : (
              <p className="text-muted-fg">
                • IMAGEN CON FONDO — SE VERÁ TIPO PÓSTER / CUADRO EN TU PRENDA.
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="border border-volt bg-volt/10 p-3 font-mono text-[10px] font-bold uppercase tracking-wider text-volt">
          {error}
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".png,.svg,.jpg,.jpeg,.webp"
        onChange={handleChange}
      />
    </div>
  );
}
