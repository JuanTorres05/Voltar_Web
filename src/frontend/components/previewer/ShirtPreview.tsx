'use client';

import React, { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import { CustomGarmentFitId, CustomLayer, CustomSide } from '@/shared/types';
import { CUSTOM_FONTS, getFitConfig } from './customizerConfig';

interface ShirtPreviewProps {
  layers: CustomLayer[];
  activeSide: CustomSide;
  onChangeSide: (side: CustomSide) => void;
  shirtColor: string;
  garmentFit: CustomGarmentFitId;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<CustomLayer>) => void;
  onDeleteLayer: (id: string) => void;
  onDuplicateLayer: (layer: CustomLayer) => void;
  showGuides: boolean;
  onToggleGuides: () => void;
}

export default function ShirtPreview({
  layers,
  activeSide,
  onChangeSide,
  shirtColor,
  garmentFit,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer,
  onDeleteLayer,
  onDuplicateLayer,
  showGuides,
  onToggleGuides,
}: ShirtPreviewProps) {
  const fit = getFitConfig(garmentFit);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [interactionMode, setInteractionMode] = useState<
    'drag' | 'resize' | 'rotate' | null
  >(null);

  const sideLayers = layers.filter((l) => l.side === activeSide);
  const frontCount = layers.filter((l) => l.side === 'front').length;
  const backCount = layers.filter((l) => l.side === 'back').length;
  const selectedLayer =
    sideLayers.find((l) => l.id === selectedLayerId) || null;

  // Atajo de teclado Delete / Backspace para eliminar la capa seleccionada
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedLayerId) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDeleteLayer(selectedLayerId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayerId, onDeleteLayer]);

  // Mover capa arrastrando
  const startDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    layer: CustomLayer
  ) => {
    e.stopPropagation();
    onSelectLayer(layer.id);

    const areaEl = canvasRef.current;
    if (!areaEl) return;
    const rect = areaEl.getBoundingClientRect();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = layer.x;
    const startY = layer.y;

    setInteractionMode('drag');

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startClientX) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - startClientY) / rect.height) * 100;

      let nextX = Math.max(4, Math.min(96, Math.round(startX + dxPct)));
      let nextY = Math.max(6, Math.min(94, Math.round(startY + dyPct)));

      if (Math.abs(nextX - 50) <= 2) nextX = 50;
      if (Math.abs(nextY - 48) <= 2) nextY = 48;

      onUpdateLayer(layer.id, { x: nextX, y: nextY });
    };

    const onPointerUp = () => {
      setInteractionMode(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Redimensionar capa desde la manija de esquina
  const startResize = (
    e: React.PointerEvent<HTMLButtonElement>,
    layer: CustomLayer
  ) => {
    e.stopPropagation();
    const areaEl = canvasRef.current;
    if (!areaEl) return;
    const rect = areaEl.getBoundingClientRect();
    const centerX = rect.left + (layer.x / 100) * rect.width;
    const centerY = rect.top + (layer.y / 100) * rect.height;
    const startDist = Math.max(
      12,
      Math.hypot(e.clientX - centerX, e.clientY - centerY)
    );
    const startScale = layer.scale;

    setInteractionMode('resize');

    const onPointerMove = (moveEvent: PointerEvent) => {
      const currDist = Math.hypot(
        moveEvent.clientX - centerX,
        moveEvent.clientY - centerY
      );
      const nextScale = Math.max(
        20,
        Math.min(260, Math.round(startScale * (currDist / startDist)))
      );
      onUpdateLayer(layer.id, { scale: nextScale });
    };

    const onPointerUp = () => {
      setInteractionMode(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Rotar capa desde la manija superior
  const startRotate = (
    e: React.PointerEvent<HTMLButtonElement>,
    layer: CustomLayer
  ) => {
    e.stopPropagation();
    const areaEl = canvasRef.current;
    if (!areaEl) return;
    const rect = areaEl.getBoundingClientRect();
    const centerX = rect.left + (layer.x / 100) * rect.width;
    const centerY = rect.top + (layer.y / 100) * rect.height;

    setInteractionMode('rotate');

    const onPointerMove = (moveEvent: PointerEvent) => {
      const rad = Math.atan2(
        moveEvent.clientY - centerY,
        moveEvent.clientX - centerX
      );
      let deg = Math.round((rad * 180) / Math.PI + 90);
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;
      if (Math.abs(deg) <= 4) deg = 0; // Snap a 0°
      onUpdateLayer(layer.id, { rotation: deg });
    };

    const onPointerUp = () => {
      setInteractionMode(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div className="flex flex-col border border-border bg-[#0E0E10]">
      {/* SVG ClipPath oculto para recortar capas exactamente a toda la camiseta */}
      <svg className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <defs>
          <clipPath id="voltar-shirt-clip" clipPathUnits="objectBoundingBox">
            <path d={fit.bodyPathUnit} />
          </clipPath>
        </defs>
      </svg>

      {/* Barra superior del visor: Frente / Espalda + Guías */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3">
        <div className="flex border border-border bg-background">
          <button
            type="button"
            onClick={() => onChangeSide('front')}
            className={`px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest transition-colors ${
              activeSide === 'front'
                ? 'bg-volt text-white'
                : 'text-muted-fg hover:text-foreground'
            }`}
          >
            Frente {frontCount > 0 ? `(${frontCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onChangeSide('back')}
            className={`px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest transition-colors ${
              activeSide === 'back'
                ? 'bg-volt text-white'
                : 'text-muted-fg hover:text-foreground'
            }`}
          >
            Espalda {backCount > 0 ? `(${backCount})` : ''}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeSide(activeSide === 'front' ? 'back' : 'front')}
            className="flex items-center gap-1.5 border border-border bg-background px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-fg transition-colors hover:border-volt hover:text-volt"
          >
            <RotateCw className="h-3 w-3" />
            Voltear
          </button>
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
            Guías
          </button>
        </div>
      </div>

      {/* Lienzo completo de la Camiseta (5:6) */}
      <div
        ref={canvasRef}
        onClick={() => onSelectLayer(null)}
        className="relative mx-auto aspect-[5/6] w-full max-w-[540px] select-none overflow-hidden bg-[#0E0E10]"
      >
        {/* 1. Silueta SVG base de la Camiseta */}
        <svg
          viewBox="0 0 500 600"
          className="pointer-events-none h-full w-full"
          aria-label={`Vista ${activeSide === 'front' ? 'frontal' : 'trasera'} de la camiseta`}
        >
          <defs>
            <linearGradient id="preview-shade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(0,0,0,0.22)" />
              <stop offset="18%" stopColor="rgba(255,255,255,0.05)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="82%" stopColor="rgba(255,255,255,0.03)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.24)" />
            </linearGradient>
            <linearGradient id="preview-vshade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="65%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
            </linearGradient>
          </defs>

          <path
            d={fit.bodyPath}
            fill={shirtColor}
            className="transition-[fill,d] duration-300"
          />
          <path d={fit.bodyPath} fill="url(#preview-shade)" />
          <path d={fit.bodyPath} fill="url(#preview-vshade)" />

          {/* Costuras hombros y dobladillo */}
          <path d={fit.leftSeam} stroke="rgba(0,0,0,0.25)" strokeWidth="2" fill="none" />
          <path d={fit.rightSeam} stroke="rgba(0,0,0,0.25)" strokeWidth="2" fill="none" />
          <line
            x1="128"
            y1={fit.hemY}
            x2="372"
            y2={fit.hemY}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />

          {/* Cuello */}
          {activeSide === 'front' ? (
            <>
              <path
                d="M 184 54 Q 250 118 316 54 L 306 44 Q 250 96 194 44 Z"
                fill="rgba(0,0,0,0.28)"
              />
              <path
                d="M 194 44 Q 250 96 306 44"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
              />
            </>
          ) : (
            <>
              <path
                d="M 184 54 Q 250 76 316 54 L 306 44 Q 250 62 194 44 Z"
                fill="rgba(0,0,0,0.24)"
              />
              <path
                d="M 194 44 Q 250 62 306 44"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
              />
            </>
          )}
        </svg>

        {/* 2. Capa de Estampados RECORTADA A TODA LA CAMISETA (cuerpo + mangas) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: 'url(#voltar-shirt-clip)' }}
        >
          {/* Guías centrales suaves (no bloquean ni recortan) */}
          {(showGuides || interactionMode) && (
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-[10%] bottom-[10%] w-px -translate-x-1/2 border-l border-dashed border-volt/35" />
              <div className="absolute top-[48%] left-[28%] right-[28%] h-px border-t border-dashed border-volt/35" />
            </div>
          )}

          {sideLayers.map((layer) => {
            const fontCfg = CUSTOM_FONTS[layer.fontId || 'display'];

            return (
              <div
                key={layer.id}
                className="pointer-events-none absolute"
                style={{
                  top: `${layer.y}%`,
                  left: `${layer.x}%`,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${
                    layer.scale / 100
                  })`,
                  transformOrigin: 'center center',
                  opacity: layer.opacity / 100,
                }}
              >
                {layer.type === 'image' && layer.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={layer.imageUrl}
                    alt={layer.label}
                    draggable={false}
                    className="max-w-[140px] h-auto object-contain select-none"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div
                    className="whitespace-pre-wrap text-center font-black leading-[1.08] tracking-tight select-none"
                    style={{
                      fontFamily: fontCfg.cssFont,
                      color: layer.textColor || '#F5F5F0',
                      fontSize: '22px',
                      minWidth: '80px',
                    }}
                  >
                    {layer.text || 'TEXTO'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 3. Capa interactiva superior (sin recorte, para arrastrar, escalar, rotar y borrar fácilmente) */}
        <div className="absolute inset-0">
          {sideLayers.map((layer) => {
            const isSelected = layer.id === selectedLayerId;

            return (
              <div
                key={`ctrl-${layer.id}`}
                onPointerDown={(e) => startDrag(e, layer)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLayer(layer.id);
                }}
                className={`absolute cursor-grab active:cursor-grabbing ${
                  isSelected
                    ? 'border border-volt bg-volt/5'
                    : 'border border-transparent hover:border-white/30'
                }`}
                style={{
                  top: `${layer.y}%`,
                  left: `${layer.x}%`,
                  width: `${Math.max(70, Math.min(240, 110 * (layer.scale / 100)))}px`,
                  height: `${Math.max(54, Math.min(240, 110 * (layer.scale / 100)))}px`,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                  transformOrigin: 'center center',
                }}
              >
                {isSelected && (
                  <>
                    {/* Manija superior: Rotar */}
                    <button
                      type="button"
                      onPointerDown={(e) => startRotate(e, layer)}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute -top-7 left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-ew-resize items-center justify-center rounded-full border border-volt bg-black text-volt shadow hover:bg-volt hover:text-white"
                      title="Arrastra para rotar"
                    >
                      <RotateCw className="h-3 w-3" />
                    </button>

                    {/* Esquina superior derecha: Eliminar rápido */}
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteLayer(layer.id);
                      }}
                      className="absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-red-brand bg-black text-red-brand shadow hover:bg-red-brand hover:text-white"
                      title="Eliminar capa (Supr)"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>

                    {/* Esquina inferior derecha: Redimensionar */}
                    <button
                      type="button"
                      onPointerDown={(e) => startResize(e, layer)}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute -bottom-3 -right-3 flex h-6 w-6 cursor-nwse-resize items-center justify-center border border-volt bg-volt text-white shadow"
                      title="Arrastra para cambiar el tamaño"
                    >
                      <Maximize2 className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            );
          })}

          {/* Placeholder si la cara está vacía */}
          {sideLayers.length === 0 && (
            <div className="pointer-events-none flex h-full w-full items-center justify-center">
              <span className="border border-dashed border-white/25 bg-black/55 px-4 py-2.5 text-center font-mono text-[10px] font-bold uppercase tracking-widest text-white/75">
                {activeSide === 'front' ? 'Frente vacío' : 'Espalda vacía'}
                <br />
                Estampa en pecho, mangas o espalda completa
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Barra de acciones rápidas cuando hay una capa seleccionada */}
      {selectedLayer ? (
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
            <span className="w-12 text-center font-mono text-[11px] font-bold text-foreground">
              {selectedLayer.scale}%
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

          <div className="flex items-center gap-1">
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
                onUpdateLayer(selectedLayer.id, {
                  x: 50,
                  y: 44,
                  rotation: 0,
                })
              }
              className="flex items-center gap-1 border border-border bg-background px-2 py-1.5 font-mono text-[10px] font-bold uppercase text-foreground hover:border-volt hover:text-volt"
              title="Centrar en prenda"
            >
              <Crosshair className="h-3 w-3" />
              Centrar
            </button>
            <button
              type="button"
              onClick={() => onDuplicateLayer(selectedLayer)}
              className="border border-border bg-background p-1.5 text-foreground hover:border-volt hover:text-volt"
              title="Duplicar a la otra cara"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteLayer(selectedLayer.id)}
              className="border border-red-brand/50 bg-red-brand/10 p-1.5 text-red-brand hover:bg-red-brand hover:text-white"
              title="Eliminar capa"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between border-t border-border bg-surface px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-fg">
          <span>Full Print activo: cuerpo, pecho y mangas</span>
          <span>DTG 300DPI</span>
        </div>
      )}
    </div>
  );
}
