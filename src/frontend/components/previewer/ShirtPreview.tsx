'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  RotateCw,
  RotateCcw,
  Trash2,
  Plus,
  Minus,
  Copy,
  Crosshair,
  Maximize2,
  FlipHorizontal2,
  Columns2,
} from 'lucide-react';
import { CustomGarmentFitId, CustomLayer, CustomSide } from '@/shared/types';
import {
  CUSTOM_FONTS,
  estimatePrintWidthCm,
  getColorConfig,
  getFitConfig,
  LAYER_BASE_FONT_SIZE_UNITS,
  LAYER_BASE_IMAGE_WIDTH_UNITS,
} from './customizerConfig';
import { processImageBackground } from './imageProcessor';

export type PreviewViewMode = 'front' | 'back' | 'dual';

interface ShirtPreviewProps {
  layers: CustomLayer[];
  activeSide: CustomSide;
  viewMode: PreviewViewMode;
  onChangeViewMode: (mode: PreviewViewMode) => void;
  onChangeSide: (side: CustomSide) => void;
  shirtColor: string;
  garmentFit: CustomGarmentFitId;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<CustomLayer>, recordHistory?: boolean) => void;
  onDeleteLayer: (id: string) => void;
  onDuplicateInPlace: (layer: CustomLayer) => void;
  onMirrorToOtherSide: (layer: CustomLayer) => void;
  showGuides: boolean;
  onToggleGuides: () => void;
}

/** SVG realista compartido para vista interactiva y miniaturas duales */
function GarmentSvg({
  fitId,
  shirtColor,
  side,
  idPrefix,
}: {
  fitId: CustomGarmentFitId;
  shirtColor: string;
  side: CustomSide;
  idPrefix: string;
}) {
  const fit = getFitConfig(fitId);
  const colorCfg = getColorConfig(shirtColor);
  const seamStroke = colorCfg.isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.11)';
  const shadowStroke = colorCfg.isLight ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.38)';

  return (
    <svg
      viewBox="0 0 500 600"
      className="pointer-events-none h-full w-full"
      aria-label={`Vista ${side === 'front' ? 'frontal' : 'trasera'} de la prenda`}
    >
      <defs>
        <linearGradient id={`${idPrefix}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(0,0,0,0.28)" />
          <stop offset="16%" stopColor="rgba(255,255,255,0.04)" />
          <stop offset="48%" stopColor="rgba(255,255,255,0.09)" />
          <stop offset="84%" stopColor="rgba(255,255,255,0.03)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.30)" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-vshade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.07)" />
          <stop offset="55%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.26)" />
        </linearGradient>
        <radialGradient id={`${idPrefix}-chest`} cx="50%" cy="32%" r="48%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>

      <path d={fit.bodyPath} fill={shirtColor} className="transition-[fill] duration-200" />
      <path d={fit.bodyPath} fill={`url(#${idPrefix}-shade)`} />
      <path d={fit.bodyPath} fill={`url(#${idPrefix}-vshade)`} />
      <path d={fit.bodyPath} fill={`url(#${idPrefix}-chest)`} />

      {/* Pliegues suaves laterales */}
      <path d="M 142 225 C 148 310 144 410 138 510" stroke="rgba(0,0,0,0.12)" strokeWidth="6" fill="none" />
      <path d="M 358 225 C 352 310 356 410 362 510" stroke="rgba(0,0,0,0.12)" strokeWidth="6" fill="none" />

      {/* Costuras */}
      <path d={fit.leftSeam} stroke={shadowStroke} strokeWidth="2" fill="none" />
      <path d={fit.rightSeam} stroke={shadowStroke} strokeWidth="2" fill="none" />
      <line
        x1={fit.hemX1}
        y1={fit.hemY}
        x2={fit.hemX2}
        y2={fit.hemY}
        stroke={seamStroke}
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      <path d={fit.bodyPath} fill="none" stroke={seamStroke} strokeWidth="1.4" />

      {/* Cuello / Capucha + Bolsillo */}
      {fit.isHoodie ? (
        side === 'front' ? (
          <>
            <path
              d="M 184 74 C 194 42 216 28 250 28 C 284 28 306 42 316 74 Q 250 104 184 74 Z"
              fill="rgba(0,0,0,0.36)"
            />
            <path d="M 176 74 Q 250 112 324 74" fill="none" stroke={seamStroke} strokeWidth="2" />
            <path
              d="M 228 96 L 224 166"
              stroke={colorCfg.isLight ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.36)'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 272 96 L 276 166"
              stroke={colorCfg.isLight ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.36)'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 178 386 L 322 386 L 340 478 L 160 478 Z"
              fill="rgba(0,0,0,0.12)"
              stroke={seamStroke}
              strokeWidth="1.6"
            />
            <path d="M 178 386 L 160 478 M 322 386 L 340 478" stroke={shadowStroke} strokeWidth="2" />
            <rect x="128" y="520" width="244" height="34" fill="rgba(0,0,0,0.14)" />
            <line x1="128" y1="520" x2="372" y2="520" stroke={seamStroke} strokeWidth="1.6" />
            <line x1="34" y1="382" x2="94" y2="386" stroke={seamStroke} strokeWidth="2" />
            <line x1="406" y1="386" x2="466" y2="382" stroke={seamStroke} strokeWidth="2" />
          </>
        ) : (
          <>
            <path
              d="M 176 74 C 186 126 210 156 250 158 C 290 156 314 126 324 74 C 314 34 288 18 250 18 C 212 18 186 34 176 74 Z"
              fill="rgba(0,0,0,0.18)"
              stroke={seamStroke}
              strokeWidth="1.6"
            />
            <path d="M 250 18 L 250 156" stroke={shadowStroke} strokeWidth="1.5" strokeDasharray="3 3" />
            <rect x="128" y="520" width="244" height="34" fill="rgba(0,0,0,0.14)" />
            <line x1="128" y1="520" x2="372" y2="520" stroke={seamStroke} strokeWidth="1.6" />
            <line x1="34" y1="382" x2="94" y2="386" stroke={seamStroke} strokeWidth="2" />
            <line x1="406" y1="386" x2="466" y2="382" stroke={seamStroke} strokeWidth="2" />
          </>
        )
      ) : side === 'front' ? (
        <>
          <path d="M 186 58 Q 250 124 314 58 L 304 47 Q 250 100 196 47 Z" fill="rgba(0,0,0,0.32)" />
          <path d="M 186 58 Q 250 112 314 58" fill="none" stroke={seamStroke} strokeWidth="2" />
          <path d="M 196 47 Q 250 100 304 47" fill="none" stroke={seamStroke} strokeWidth="1.5" />
          <rect x="234" y="76" width="32" height="10" fill="rgba(0,0,0,0.28)" />
          <text
            x="250"
            y="83.5"
            textAnchor="middle"
            fill="rgba(255,255,255,0.45)"
            fontFamily="monospace"
            fontSize="6.5"
            fontWeight="700"
          >
            VØLTAR
          </text>
        </>
      ) : (
        <>
          <path d="M 186 58 Q 250 82 314 58 L 304 48 Q 250 66 196 48 Z" fill="rgba(0,0,0,0.26)" />
          <path d="M 186 58 Q 250 78 314 58" fill="none" stroke={seamStroke} strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

/** Renderiza visualmente una capa con escala 1:1 en unidades SVG (incluyendo recorte real de fondo) */
function LayerVisual({
  layer,
  unitScale,
  onImageLoad,
}: {
  layer: CustomLayer;
  unitScale: number;
  onImageLoad?: () => void;
}) {
  const fontCfg = CUSTOM_FONTS[layer.fontId || 'display'];
  const [resolvedSrc, setResolvedSrc] = useState<string>(layer.imageUrl || '');

  useEffect(() => {
    let cancelled = false;
    if (layer.type !== 'image' || !layer.imageUrl) {
      setResolvedSrc('');
      return;
    }
    const mode = layer.bgRemoval || 'none';
    if (mode === 'none') {
      setResolvedSrc(layer.imageUrl);
      return;
    }
    processImageBackground(layer.imageUrl, mode, layer.bgTolerance ?? 70).then((url) => {
      if (!cancelled) setResolvedSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [layer.type, layer.imageUrl, layer.bgRemoval, layer.bgTolerance]);

  if (layer.type === 'image' && layer.imageUrl) {
    const imgWidth = LAYER_BASE_IMAGE_WIDTH_UNITS * (layer.scale / 100) * unitScale;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolvedSrc || layer.imageUrl}
        alt={layer.label}
        draggable={false}
        onLoad={onImageLoad}
        style={{
          width: `${imgWidth}px`,
          maxWidth: 'none',
          height: 'auto',
          transform: layer.flipX ? 'scaleX(-1)' : undefined,
          filter: layer.monochrome ? 'grayscale(1) contrast(1.3)' : undefined,
        }}
        className="block select-none object-contain"
        crossOrigin="anonymous"
      />
    );
  }

  const fontSize = Math.max(8, LAYER_BASE_FONT_SIZE_UNITS * (layer.scale / 100) * unitScale);
  const letterSpacing = (layer.letterSpacing ?? 0) * unitScale;

  return (
    <div
      className="whitespace-pre font-black leading-[1.1] select-none px-1"
      style={{
        fontFamily: fontCfg.cssFont,
        fontSize: `${fontSize}px`,
        letterSpacing: `${letterSpacing}px`,
        textAlign: layer.textAlign || 'center',
        color: layer.textStroke ? 'transparent' : layer.textColor || '#F5F5F0',
        WebkitTextStroke: layer.textStroke
          ? `${Math.max(1, 1.4 * unitScale)}px ${layer.textColor || '#F5F5F0'}`
          : undefined,
        transform: layer.flipX ? 'scaleX(-1)' : undefined,
      }}
    >
      {layer.text || 'TEXTO'}
    </div>
  );
}

/** Miniatura no-interactiva de una cara (usada en modo Vista Dual) */
function DualSideCard({
  side,
  label,
  layers,
  shirtColor,
  garmentFit,
  onEditSide,
}: {
  side: CustomSide;
  label: string;
  layers: CustomLayer[];
  shirtColor: string;
  garmentFit: CustomGarmentFitId;
  onEditSide: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(240);
  const fit = getFitConfig(garmentFit);
  const clipId = `dual-clip-${side}-${garmentFit}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const unitScale = width / 500;
  const visibleLayers = layers.filter((l) => l.side === side && l.visible !== false);

  return (
    <button
      type="button"
      onClick={onEditSide}
      className="group flex flex-col border border-border bg-[#0E0E10] text-left transition-colors hover:border-volt"
    >
      <div className="flex w-full items-center justify-between border-b border-border bg-surface px-3 py-2 font-mono text-[10px] uppercase tracking-widest">
        <span className="font-bold text-foreground group-hover:text-volt">
          [ {label} · {visibleLayers.length} CAPA(S) ]
        </span>
        <span className="text-muted-fg group-hover:text-volt">EDITAR →</span>
      </div>

      <div ref={ref} className="relative aspect-[5/6] w-full overflow-hidden">
        <svg className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d={fit.bodyPathUnit} />
            </clipPath>
          </defs>
        </svg>

        <GarmentSvg
          fitId={garmentFit}
          shirtColor={shirtColor}
          side={side}
          idPrefix={`dual-${side}`}
        />

        <div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: `url(#${clipId})` }}
        >
          {/* Prenda dentro del mismo contexto de apilamiento para que mix-blend-mode mezcle con la tela */}
          <div className="pointer-events-none absolute inset-0">
            <GarmentSvg
              fitId={garmentFit}
              shirtColor={shirtColor}
              side={side}
              idPrefix={`dual-inner-${side}`}
            />
          </div>
          {visibleLayers.map((layer) => (
            <div
              key={layer.id}
              className="absolute"
              style={{
                top: `${layer.y}%`,
                left: `${layer.x}%`,
                transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                opacity: layer.opacity / 100,
                mixBlendMode: layer.blendMode || 'normal',
              }}
            >
              <LayerVisual layer={layer} unitScale={unitScale} />
            </div>
          ))}
        </div>
      </div>
    </button>
  );
}

export default function ShirtPreview({
  layers,
  activeSide,
  viewMode,
  onChangeViewMode,
  onChangeSide,
  shirtColor,
  garmentFit,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer,
  onDeleteLayer,
  onDuplicateInPlace,
  onMirrorToOtherSide,
  showGuides,
  onToggleGuides,
}: ShirtPreviewProps) {
  const fit = getFitConfig(garmentFit);
  const canvasRef = useRef<HTMLDivElement>(null);
  const layerNodeRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [canvasWidth, setCanvasWidth] = useState(500);
  const [layerBoxes, setLayerBoxes] = useState<Record<string, { w: number; h: number }>>({});
  const [interactionMode, setInteractionMode] = useState<'drag' | 'resize' | 'rotate' | null>(null);
  const [snapFlags, setSnapFlags] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const [measureTick, setMeasureTick] = useState(0);

  const unitScale = canvasWidth / 500;
  const sideLayers = layers.filter((l) => l.side === activeSide && l.visible !== false);
  const frontCount = layers.filter((l) => l.side === 'front' && l.visible !== false).length;
  const backCount = layers.filter((l) => l.side === 'back' && l.visible !== false).length;
  const selectedLayer =
    sideLayers.find((l) => l.id === selectedLayerId) || null;

  // Observar ancho exacto del lienzo para 1:1 WYSIWYG
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || viewMode === 'dual') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setCanvasWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode]);

  // Medir el tamaño real de cada capa renderizada para que la caja de selección coincida exactamente
  useLayoutEffect(() => {
    const activeVisible = layers.filter(
      (l) => l.side === activeSide && l.visible !== false
    );
    const next: Record<string, { w: number; h: number }> = {};
    for (const layer of activeVisible) {
      const node = layerNodeRefs.current[layer.id];
      if (node) {
        next[layer.id] = {
          w: Math.max(44, node.offsetWidth),
          h: Math.max(36, node.offsetHeight),
        };
      }
    }
    setLayerBoxes(next);
  }, [layers, activeSide, canvasWidth, measureTick, viewMode]);

  // Mover capa arrastrando con guías magnéticas visibles
  const startDrag = (e: React.PointerEvent<HTMLDivElement>, layer: CustomLayer) => {
    e.stopPropagation();
    onSelectLayer(layer.id);

    const areaEl = canvasRef.current;
    if (!areaEl) return;
    const rect = areaEl.getBoundingClientRect();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = layer.x;
    const startY = layer.y;
    let moved = false;

    setInteractionMode('drag');

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startClientX) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - startClientY) / rect.height) * 100;

      if (Math.abs(dxPct) > 0.3 || Math.abs(dyPct) > 0.3) moved = true;

      let nextX = Math.max(4, Math.min(96, Math.round(startX + dxPct)));
      let nextY = Math.max(6, Math.min(94, Math.round(startY + dyPct)));

      const snappedX = Math.abs(nextX - 50) <= 2;
      const snappedY = Math.abs(nextY - 42) <= 2;
      if (snappedX) nextX = 50;
      if (snappedY) nextY = 42;

      setSnapFlags({ x: snappedX, y: snappedY });
      onUpdateLayer(layer.id, { x: nextX, y: nextY }, false);
    };

    const onPointerUp = () => {
      setInteractionMode(null);
      setSnapFlags({ x: false, y: false });
      if (moved) {
        // Guardar snapshot final en historial Undo
        onUpdateLayer(layer.id, {}, true);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Redimensionar desde esquina
  const startResize = (e: React.PointerEvent<HTMLButtonElement>, layer: CustomLayer) => {
    e.stopPropagation();
    const areaEl = canvasRef.current;
    if (!areaEl) return;
    const rect = areaEl.getBoundingClientRect();
    const centerX = rect.left + (layer.x / 100) * rect.width;
    const centerY = rect.top + (layer.y / 100) * rect.height;
    const startDist = Math.max(14, Math.hypot(e.clientX - centerX, e.clientY - centerY));
    const startScale = layer.scale;

    setInteractionMode('resize');

    const onPointerMove = (moveEvent: PointerEvent) => {
      const currDist = Math.hypot(moveEvent.clientX - centerX, moveEvent.clientY - centerY);
      const nextScale = Math.max(
        20,
        Math.min(260, Math.round(startScale * (currDist / startDist)))
      );
      onUpdateLayer(layer.id, { scale: nextScale }, false);
    };

    const onPointerUp = () => {
      setInteractionMode(null);
      onUpdateLayer(layer.id, {}, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Rotar desde manija superior con snap en 0° / ±90° / ±180°
  const startRotate = (e: React.PointerEvent<HTMLButtonElement>, layer: CustomLayer) => {
    e.stopPropagation();
    const areaEl = canvasRef.current;
    if (!areaEl) return;
    const rect = areaEl.getBoundingClientRect();
    const centerX = rect.left + (layer.x / 100) * rect.width;
    const centerY = rect.top + (layer.y / 100) * rect.height;

    setInteractionMode('rotate');

    const onPointerMove = (moveEvent: PointerEvent) => {
      const rad = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
      let deg = Math.round((rad * 180) / Math.PI + 90);
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;
      for (const snapAngle of [-180, -90, 0, 90, 180]) {
        if (Math.abs(deg - snapAngle) <= 4) {
          deg = snapAngle === -180 ? 180 : snapAngle;
          break;
        }
      }
      onUpdateLayer(layer.id, { rotation: deg }, false);
    };

    const onPointerUp = () => {
      setInteractionMode(null);
      onUpdateLayer(layer.id, {}, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const clipPathId = `voltar-shirt-clip-${garmentFit}`;

  return (
    <div className="flex flex-col border border-border-strong bg-[#0E0E10]">
      {/* Barra superior del visor: Frente / Espalda / Dual + Guías */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2.5 sm:px-4">
        <div className="flex border border-border bg-background">
          <button
            type="button"
            onClick={() => {
              onChangeSide('front');
              onChangeViewMode('front');
            }}
            className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors ${
              viewMode === 'front'
                ? 'bg-volt text-white'
                : 'text-muted-fg hover:text-foreground'
            }`}
          >
            Frente {frontCount > 0 ? `(${frontCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeSide('back');
              onChangeViewMode('back');
            }}
            className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors ${
              viewMode === 'back'
                ? 'bg-volt text-white'
                : 'text-muted-fg hover:text-foreground'
            }`}
          >
            Espalda {backCount > 0 ? `(${backCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode(viewMode === 'dual' ? activeSide : 'dual')}
            className={`flex items-center gap-1.5 border-l border-border px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors ${
              viewMode === 'dual'
                ? 'bg-volt text-white'
                : 'text-muted-fg hover:text-foreground'
            }`}
            title="Comparar frente y espalda"
          >
            <Columns2 className="h-3 w-3" />
            Dual
          </button>
        </div>

        <div className="flex items-center gap-2">
          {viewMode !== 'dual' && (
            <button
              type="button"
              onClick={onToggleGuides}
              className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                showGuides
                  ? 'border-volt/60 bg-volt/10 text-volt'
                  : 'border-border bg-background text-muted-fg hover:text-foreground'
              }`}
            >
              {showGuides ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              Zona DTG
            </button>
          )}
          <span className="hidden border border-border bg-background px-2 py-1.5 font-mono text-[10px] font-bold uppercase text-muted-fg sm:inline-block">
            {fit.name} · {fit.badge}
          </span>
        </div>
      </div>

      {/* MODO DUAL vs MODO EDITOR */}
      {viewMode === 'dual' ? (
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
          <DualSideCard
            side="front"
            label="FRENTE"
            layers={layers}
            shirtColor={shirtColor}
            garmentFit={garmentFit}
            onEditSide={() => {
              onChangeSide('front');
              onChangeViewMode('front');
            }}
          />
          <DualSideCard
            side="back"
            label="ESPALDA"
            layers={layers}
            shirtColor={shirtColor}
            garmentFit={garmentFit}
            onEditSide={() => {
              onChangeSide('back');
              onChangeViewMode('back');
            }}
          />
        </div>
      ) : (
        <div
          ref={canvasRef}
          onClick={() => onSelectLayer(null)}
          className="relative mx-auto aspect-[5/6] w-full max-w-[560px] select-none overflow-hidden bg-[#0E0E10]"
        >
          {/* SVG ClipPath */}
          <svg className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
            <defs>
              <clipPath id={clipPathId} clipPathUnits="objectBoundingBox">
                <path d={fit.bodyPathUnit} />
              </clipPath>
            </defs>
          </svg>

          {/* 1. Prenda base */}
          <GarmentSvg
            fitId={garmentFit}
            shirtColor={shirtColor}
            side={activeSide}
            idPrefix="stage"
          />

          {/* 2. Capa de Estampados RECORTADA a toda la prenda (mismo contexto que la tela para blend modes reales) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ clipPath: `url(#${clipPathId})` }}
          >
            {/* Prenda base dentro del clipPath para que mix-blend-mode mezcle directamente con el color de la tela */}
            <div className="pointer-events-none absolute inset-0">
              <GarmentSvg
                fitId={garmentFit}
                shirtColor={shirtColor}
                side={activeSide}
                idPrefix="stage-inner"
              />
            </div>

            {/* Zona Segura DTG + Guías centrales */}
            {(showGuides || interactionMode === 'drag') && (
              <div className="pointer-events-none absolute inset-0">
                {/* Rectángulo zona DTG */}
                {showGuides && (
                  <div
                    className="absolute border border-dashed border-white/25"
                    style={{
                      left: `${(fit.safeZone.x / 500) * 100}%`,
                      top: `${(fit.safeZone.y / 600) * 100}%`,
                      width: `${(fit.safeZone.w / 500) * 100}%`,
                      height: `${(fit.safeZone.h / 600) * 100}%`,
                    }}
                  >
                    <span className="absolute left-1.5 top-1 font-mono text-[8px] font-bold uppercase tracking-widest text-white/40">
                      DTG 30×40CM
                    </span>
                  </div>
                )}

                {/* Línea vertical de snap central */}
                <div
                  className={`absolute bottom-[8%] left-1/2 top-[10%] w-px -translate-x-1/2 transition-opacity ${
                    snapFlags.x
                      ? 'bg-volt opacity-100'
                      : 'border-l border-dashed border-volt/30 opacity-60'
                  }`}
                />
                {/* Línea horizontal de snap central */}
                <div
                  className={`absolute left-[26%] right-[26%] top-[42%] h-px transition-opacity ${
                    snapFlags.y
                      ? 'bg-volt opacity-100'
                      : 'border-t border-dashed border-volt/25 opacity-60'
                  }`}
                />
              </div>
            )}

            {/* Capas renderizadas */}
            {sideLayers.map((layer) => (
              <div
                key={layer.id}
                ref={(node) => {
                  layerNodeRefs.current[layer.id] = node;
                }}
                className="pointer-events-none absolute"
                style={{
                  top: `${layer.y}%`,
                  left: `${layer.x}%`,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                  transformOrigin: 'center center',
                  opacity: layer.opacity / 100,
                  mixBlendMode: layer.blendMode || 'normal',
                }}
              >
                <LayerVisual
                  layer={layer}
                  unitScale={unitScale}
                  onImageLoad={() => setMeasureTick((t) => t + 1)}
                />
              </div>
            ))}

            {/* Pasada de sombreado textil sutil sobre los estampados para realismo */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.03) 22%, rgba(255,255,255,0.05) 50%, rgba(0,0,0,0.02) 78%, rgba(0,0,0,0.24) 100%)',
              }}
            />
          </div>

          {/* 3. Capa interactiva superior (cajas exactas + manijas fuera del recorte) */}
          <div className="absolute inset-0">
            {sideLayers.map((layer) => {
              const isSelected = layer.id === selectedLayerId;
              const box = layerBoxes[layer.id] || {
                w: Math.max(60, LAYER_BASE_IMAGE_WIDTH_UNITS * (layer.scale / 100) * unitScale),
                h: Math.max(48, LAYER_BASE_IMAGE_WIDTH_UNITS * (layer.scale / 100) * unitScale),
              };

              return (
                <div
                  key={`ctrl-${layer.id}`}
                  onPointerDown={(e) => startDrag(e, layer)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectLayer(layer.id);
                  }}
                  className={`absolute cursor-grab touch-none active:cursor-grabbing ${
                    isSelected
                      ? 'border border-volt bg-volt/[0.04]'
                      : 'border border-transparent hover:border-white/35'
                  }`}
                  style={{
                    top: `${layer.y}%`,
                    left: `${layer.x}%`,
                    width: `${box.w + 10}px`,
                    height: `${box.h + 10}px`,
                    transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                    transformOrigin: 'center center',
                  }}
                >
                  {isSelected && (
                    <>
                      {/* Esquinas decorativas de precisión */}
                      <span className="pointer-events-none absolute -left-1 -top-1 h-2 w-2 bg-volt" />
                      <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 bg-volt" />

                      {/* Conector + Manija superior: Rotar */}
                      <span className="pointer-events-none absolute -top-6 left-1/2 h-6 w-px -translate-x-1/2 bg-volt" />
                      <button
                        type="button"
                        onPointerDown={(e) => startRotate(e, layer)}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -top-9 left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-ew-resize items-center justify-center border border-volt bg-background text-volt hover:bg-volt hover:text-white"
                        title="Arrastra para rotar (snap en 0° y 90°)"
                      >
                        <RotateCw className="h-3 w-3" />
                      </button>

                      {/* Esquina superior derecha: Eliminar */}
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteLayer(layer.id);
                        }}
                        className="absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center border border-volt bg-background text-volt hover:bg-volt hover:text-white"
                        title="Eliminar capa (Supr)"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>

                      {/* Esquina inferior derecha: Redimensionar */}
                      <button
                        type="button"
                        onPointerDown={(e) => startResize(e, layer)}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -bottom-3 -right-3 flex h-6 w-6 cursor-nwse-resize items-center justify-center border border-volt bg-volt text-white hover:bg-foreground hover:border-foreground hover:text-background"
                        title="Arrastra para cambiar el tamaño"
                      >
                        <Maximize2 className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </div>
              );
            })}

            {/* HUD flotante mientras se interactúa */}
            {interactionMode && selectedLayer && (
              <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 border border-volt bg-background/95 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
                {interactionMode === 'drag' && (
                  <>
                    X: {selectedLayer.x}% · Y: {selectedLayer.y}%
                    {snapFlags.x && <span className="ml-2 text-volt">[CENTRO X]</span>}
                    {snapFlags.y && <span className="ml-2 text-volt">[CENTRO Y]</span>}
                  </>
                )}
                {interactionMode === 'resize' && (
                  <>
                    ESCALA: {selectedLayer.scale}% · ~
                    {estimatePrintWidthCm(selectedLayer.scale, garmentFit)} CM
                  </>
                )}
                {interactionMode === 'rotate' && <>ROTACIÓN: {selectedLayer.rotation}°</>}
              </div>
            )}

            {/* Placeholder si la cara está vacía */}
            {sideLayers.length === 0 && (
              <div className="pointer-events-none flex h-full w-full items-center justify-center p-6">
                <span className="border border-dashed border-white/25 bg-black/65 px-4 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-widest text-white/80">
                  {activeSide === 'front' ? 'FRENTE SIN DISEÑO' : 'ESPALDA SIN DISEÑO'}
                  <br />
                  <span className="text-volt">AÑADE ARTE, SUBE TU PNG O ESCRIBE TEXTO →</span>
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Barra inferior contextual */}
      {selectedLayer && viewMode !== 'dual' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-volt/40 bg-surface px-3 py-2.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(selectedLayer.id, {
                  scale: Math.max(20, selectedLayer.scale - 10),
                })
              }
              className="border border-border bg-background p-1.5 text-foreground hover:border-volt hover:text-volt"
              title="Reducir tamaño"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-center font-mono text-[10px] font-bold text-foreground">
              {selectedLayer.scale}%{' '}
              <span className="text-muted-fg">
                (~{estimatePrintWidthCm(selectedLayer.scale, garmentFit)}cm)
              </span>
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(selectedLayer.id, {
                  scale: Math.min(260, selectedLayer.scale + 10),
                })
              }
              className="border border-border bg-background p-1.5 text-foreground hover:border-volt hover:text-volt"
              title="Aumentar tamaño"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(selectedLayer.id, {
                  rotation: selectedLayer.rotation - 15,
                })
              }
              className="border border-border bg-background p-1.5 text-foreground hover:border-volt hover:text-volt"
              title="Girar -15°"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(selectedLayer.id, {
                  rotation: selectedLayer.rotation + 15,
                })
              }
              className="border border-border bg-background p-1.5 text-foreground hover:border-volt hover:text-volt"
              title="Girar +15°"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(selectedLayer.id, { flipX: !selectedLayer.flipX })
              }
              className={`border p-1.5 transition-colors ${
                selectedLayer.flipX
                  ? 'border-volt bg-volt text-white'
                  : 'border-border bg-background text-foreground hover:border-volt hover:text-volt'
              }`}
              title="Voltear horizontalmente"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(selectedLayer.id, { x: 50, y: 42, rotation: 0 })
              }
              className="flex items-center gap-1 border border-border bg-background px-2 py-1.5 font-mono text-[10px] font-bold uppercase text-foreground hover:border-volt hover:text-volt"
              title="Centrar en prenda"
            >
              <Crosshair className="h-3 w-3" />
              Centrar
            </button>
            <button
              type="button"
              onClick={() => onDuplicateInPlace(selectedLayer)}
              className="border border-border bg-background p-1.5 text-foreground hover:border-volt hover:text-volt"
              title="Duplicar capa (Ctrl+D)"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMirrorToOtherSide(selectedLayer)}
              className="border border-border bg-background px-2 py-1.5 font-mono text-[10px] font-bold uppercase text-muted-fg hover:border-volt hover:text-volt"
              title="Copiar a la otra cara"
            >
              → {selectedLayer.side === 'front' ? 'Espalda' : 'Frente'}
            </button>
            <button
              type="button"
              onClick={() => onDeleteLayer(selectedLayer.id)}
              className="border border-volt/50 bg-volt/10 p-1.5 text-volt hover:bg-volt hover:text-white"
              title="Eliminar capa (Supr)"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-fg">
          <span>
            {viewMode === 'dual'
              ? 'Clic en cualquier cara para volver al editor'
              : 'Flechas: mover · Ctrl+Z: deshacer · Supr: borrar'}
          </span>
          <span className="text-volt">DTG 300DPI · FULL PRINT</span>
        </div>
      )}
    </div>
  );
}
