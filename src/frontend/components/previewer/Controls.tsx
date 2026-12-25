'use client';

import { useState } from 'react';
import {
  CustomBgRemoval,
  CustomFontId,
  CustomGarmentFitId,
  CustomLayer,
} from '@/shared/types';
import {
  CUSTOM_FONTS,
  estimatePrintWidthCm,
  PLACEMENT_PRESETS,
  TEXT_INK_COLORS,
} from './customizerConfig';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  ChevronUp,
  FlipHorizontal2,
} from 'lucide-react';

interface ControlsProps {
  layer: CustomLayer | null;
  garmentFit: CustomGarmentFitId;
  onUpdateLayer: (patch: Partial<CustomLayer>, recordHistory?: boolean) => void;
}

export default function Controls({ layer, garmentFit, onUpdateLayer }: ControlsProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  if (!layer) {
    return (
      <div className="border border-dashed border-border bg-background/50 p-5 text-center">
        <p className="font-mono text-[11px] uppercase leading-relaxed tracking-wider text-muted-fg">
          Haz clic sobre cualquier diseño en la prenda para moverlo, cambiar su tamaño o ajustarlo aquí.
        </p>
      </div>
    );
  }

  const sidePresets = PLACEMENT_PRESETS.filter((p) => p.sides.includes(layer.side));
  const widthCm = estimatePrintWidthCm(layer.scale, garmentFit);
  const bgRemoval: CustomBgRemoval = layer.bgRemoval || 'none';

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Ubicación rápida */}
      <div>
        <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
          ¿Dónde va? ({layer.side === 'front' ? 'Frente' : 'Espalda'})
        </p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {sidePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onUpdateLayer({
                  x: preset.x,
                  y: preset.y,
                  scale: preset.scale,
                  rotation: 0,
                })
              }
              className="border border-border bg-background px-2 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors hover:border-volt hover:text-volt"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 font-mono text-[9px] uppercase text-muted-fg">
          También puedes arrastrar el diseño directamente sobre la prenda.
        </p>
      </div>

      {/* 2. Tamaño y Giro (lo más usado) */}
      <div className="grid grid-cols-1 gap-3.5 border-t border-border pt-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted-fg">Tamaño</span>
            <span className="font-bold text-foreground">
              ~{widthCm} cm <span className="text-muted-fg">({layer.scale}%)</span>
            </span>
          </div>
          <input
            type="range"
            min="20"
            max="260"
            value={layer.scale}
            onChange={(e) => onUpdateLayer({ scale: Number(e.target.value) }, false)}
            onMouseUp={() => onUpdateLayer({}, true)}
            onTouchEnd={() => onUpdateLayer({}, true)}
            className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted-fg">Giro</span>
            <span className="font-bold text-foreground">{layer.rotation}°</span>
          </div>
          <input
            type="range"
            min="-180"
            max="180"
            value={layer.rotation}
            onChange={(e) => onUpdateLayer({ rotation: Number(e.target.value) }, false)}
            onMouseUp={() => onUpdateLayer({}, true)}
            onTouchEnd={() => onUpdateLayer({}, true)}
            className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
          />
        </div>
      </div>

      {/* 3. Estilo de fondo para IMAGEN (3 opciones claras) */}
      {layer.type === 'image' && (
        <div className="space-y-2.5 border-t border-border pt-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
            Fondo de la imagen
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateLayer({ bgRemoval: 'none', blendMode: 'normal' })}
              className={`border px-2 py-2 text-center font-mono text-[10px] font-bold uppercase transition-colors ${
                bgRemoval === 'none'
                  ? 'border-volt bg-volt text-white'
                  : 'border-border bg-background text-muted-fg hover:border-volt hover:text-foreground'
              }`}
            >
              PÓSTER / TAL CUAL
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer({
                  bgRemoval: 'white',
                  blendMode: 'normal',
                  bgTolerance: layer.bgTolerance ?? 70,
                })
              }
              className={`border px-2 py-2 text-center font-mono text-[10px] font-bold uppercase transition-colors ${
                bgRemoval === 'white'
                  ? 'border-volt bg-volt text-white'
                  : 'border-border bg-background text-muted-fg hover:border-volt hover:text-foreground'
              }`}
            >
              QUITAR BLANCO
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer({
                  bgRemoval: 'black',
                  blendMode: 'normal',
                  bgTolerance: layer.bgTolerance ?? 70,
                })
              }
              className={`border px-2 py-2 text-center font-mono text-[10px] font-bold uppercase transition-colors ${
                bgRemoval === 'black'
                  ? 'border-volt bg-volt text-white'
                  : 'border-border bg-background text-muted-fg hover:border-volt hover:text-foreground'
              }`}
            >
              QUITAR NEGRO
            </button>
          </div>
          <p className="font-mono text-[9px] uppercase text-muted-fg">
            {bgRemoval === 'none' &&
              'Se imprime exactamente como subiste tu imagen (ideal si ya es PNG sin fondo o estilo póster).'}
            {bgRemoval === 'white' &&
              'Vuelve transparente el fondo blanco de tu imagen para que se funda sobre la tela.'}
            {bgRemoval === 'black' &&
              'Vuelve transparente el fondo negro de tu imagen para que resalte solo el gráfico.'}
          </p>

          {bgRemoval !== 'none' && (
            <div className="flex flex-col gap-1.5 border border-border bg-background/60 p-3">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
                <span className="text-muted-fg">Limpieza del borde</span>
                <span className="font-bold text-volt">{layer.bgTolerance ?? 70}</span>
              </div>
              <input
                type="range"
                min="20"
                max="150"
                value={layer.bgTolerance ?? 70}
                onChange={(e) =>
                  onUpdateLayer({ bgTolerance: Number(e.target.value) }, false)
                }
                onMouseUp={() => onUpdateLayer({}, true)}
                onTouchEnd={() => onUpdateLayer({}, true)}
                className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
              />
            </div>
          )}
        </div>
      )}

      {/* 3b. Edición esencial de TEXTO */}
      {layer.type === 'text' && (
        <div className="space-y-3.5 border-t border-border pt-4">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
              Tu texto
            </label>
            <textarea
              rows={2}
              value={layer.text || ''}
              onChange={(e) =>
                onUpdateLayer(
                  {
                    text: e.target.value,
                    label: e.target.value.trim().slice(0, 18) || 'Texto',
                  },
                  false
                )
              }
              onBlur={() => onUpdateLayer({}, true)}
              placeholder="ESCRIBE TU FRASE..."
              className="w-full border border-border bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus:border-volt"
            />
          </div>

          <div>
            <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
              Estilo de letra
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(CUSTOM_FONTS) as CustomFontId[]).map((fontKey) => (
                <button
                  key={fontKey}
                  type="button"
                  onClick={() => onUpdateLayer({ fontId: fontKey })}
                  className={`border px-2 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors ${
                    (layer.fontId || 'display') === fontKey
                      ? 'border-volt bg-volt text-white'
                      : 'border-border bg-background text-muted-fg hover:text-foreground'
                  }`}
                >
                  {CUSTOM_FONTS[fontKey].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
              Color del texto
            </p>
            <div className="flex flex-wrap gap-2">
              {TEXT_INK_COLORS.map((ink) => (
                <button
                  key={ink.hex}
                  type="button"
                  onClick={() => onUpdateLayer({ textColor: ink.hex })}
                  className={`h-7 w-7 border transition-transform hover:scale-110 ${
                    layer.textColor === ink.hex
                      ? 'ring-2 ring-volt ring-offset-1 ring-offset-background'
                      : 'border-border-strong'
                  }`}
                  style={{ backgroundColor: ink.hex }}
                  title={ink.name}
                  aria-label={`Color ${ink.name}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Desplegable: Ajustes avanzados (para no abrumar por defecto) */}
      <div className="border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg transition-colors hover:text-foreground"
        >
          <span>Ajustes avanzados (posición exacta, efectos)</span>
          {showAdvanced ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {showAdvanced && (
          <div className="mt-4 space-y-4">
            {layer.type === 'image' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateLayer({ monochrome: !layer.monochrome })}
                  className={`border px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    layer.monochrome
                      ? 'border-volt bg-volt text-white'
                      : 'border-border bg-background text-muted-fg hover:border-volt hover:text-foreground'
                  }`}
                >
                  {layer.monochrome ? '✓ BLANCO Y NEGRO' : 'BLANCO Y NEGRO'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateLayer({ flipX: !layer.flipX })}
                  className={`flex items-center justify-center gap-1.5 border px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    layer.flipX
                      ? 'border-volt bg-volt text-white'
                      : 'border-border bg-background text-muted-fg hover:border-volt hover:text-foreground'
                  }`}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  VOLTEAR H
                </button>
              </div>
            )}

            {layer.type === 'text' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex border border-border bg-background">
                    {(
                      [
                        { id: 'left', icon: AlignLeft, label: 'Izquierda' },
                        { id: 'center', icon: AlignCenter, label: 'Centro' },
                        { id: 'right', icon: AlignRight, label: 'Derecha' },
                      ] as const
                    ).map(({ id, icon: Icon, label }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onUpdateLayer({ textAlign: id })}
                        className={`p-2 transition-colors ${
                          (layer.textAlign || 'center') === id
                            ? 'bg-volt text-white'
                            : 'text-muted-fg hover:text-foreground'
                        }`}
                        title={label}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onUpdateLayer({ textStroke: !layer.textStroke })}
                    className={`border px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      layer.textStroke
                        ? 'border-volt bg-volt text-white'
                        : 'border-border bg-background text-muted-fg hover:border-volt hover:text-foreground'
                    }`}
                  >
                    {layer.textStroke ? '✓ SOLO CONTORNO' : 'SOLO CONTORNO'}
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
                    <span className="text-muted-fg">Espaciado de letras</span>
                    <span className="font-bold text-foreground">{layer.letterSpacing ?? 0}px</span>
                  </div>
                  <input
                    type="range"
                    min="-2"
                    max="12"
                    value={layer.letterSpacing ?? 0}
                    onChange={(e) =>
                      onUpdateLayer({ letterSpacing: Number(e.target.value) }, false)
                    }
                    onMouseUp={() => onUpdateLayer({}, true)}
                    onTouchEnd={() => onUpdateLayer({}, true)}
                    className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
                  <span className="text-muted-fg">Posición X</span>
                  <span className="font-bold text-foreground">{layer.x}%</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="96"
                  value={layer.x}
                  onChange={(e) => onUpdateLayer({ x: Number(e.target.value) }, false)}
                  onMouseUp={() => onUpdateLayer({}, true)}
                  onTouchEnd={() => onUpdateLayer({}, true)}
                  className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
                  <span className="text-muted-fg">Posición Y</span>
                  <span className="font-bold text-foreground">{layer.y}%</span>
                </div>
                <input
                  type="range"
                  min="6"
                  max="94"
                  value={layer.y}
                  onChange={(e) => onUpdateLayer({ y: Number(e.target.value) }, false)}
                  onMouseUp={() => onUpdateLayer({}, true)}
                  onTouchEnd={() => onUpdateLayer({}, true)}
                  className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
                <span className="text-muted-fg">Opacidad</span>
                <span className="font-bold text-foreground">{layer.opacity}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={layer.opacity}
                onChange={(e) => onUpdateLayer({ opacity: Number(e.target.value) }, false)}
                onMouseUp={() => onUpdateLayer({}, true)}
                onTouchEnd={() => onUpdateLayer({}, true)}
                className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateLayer({
                  x: 50,
                  y: 42,
                  scale: 100,
                  rotation: 0,
                  opacity: 100,
                  flipX: false,
                  blendMode: 'normal',
                  bgRemoval: 'none',
                  bgTolerance: 70,
                  monochrome: false,
                })
              }
              className="font-mono text-[10px] font-bold uppercase tracking-widest text-volt underline-offset-4 hover:underline"
            >
              [ RESTABLECER CAPA ]
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
