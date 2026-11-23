'use client';

import { CustomFontId, CustomLayer } from '@/shared/types';
import {
  CUSTOM_FONTS,
  PLACEMENT_PRESETS,
  TEXT_INK_COLORS,
} from './customizerConfig';

interface ControlsProps {
  layer: CustomLayer | null;
  onUpdateLayer: (patch: Partial<CustomLayer>) => void;
}

export default function Controls({ layer, onUpdateLayer }: ControlsProps) {
  if (!layer) {
    return (
      <div className="border border-dashed border-border bg-background/50 p-6 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-fg">
          Selecciona o añade una capa para ajustar posición, rotación, tamaño y color.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Presets de ubicación rápida */}
      <div>
        <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
          Ubicación rápida
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PLACEMENT_PRESETS.map((preset) => (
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
      </div>

      {/* Edición de texto si la capa es de tipo text */}
      {layer.type === 'text' && (
        <div className="space-y-4 border-t border-border pt-4">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
              Contenido del texto
            </label>
            <textarea
              rows={2}
              value={layer.text || ''}
              onChange={(e) =>
                onUpdateLayer({
                  text: e.target.value,
                  label: e.target.value.trim().slice(0, 18) || 'Texto',
                })
              }
              placeholder="ESCRIBE TU FRASE..."
              className="w-full border border-border bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus:border-volt"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Tipografía */}
            <div>
              <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                Tipografía
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CUSTOM_FONTS) as CustomFontId[]).map((fontKey) => (
                  <button
                    key={fontKey}
                    type="button"
                    onClick={() => onUpdateLayer({ fontId: fontKey })}
                    className={`border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors ${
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

            {/* Color de tinta */}
            <div>
              <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                Color de tinta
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
                        : 'border-border'
                    }`}
                    style={{ backgroundColor: ink.hex }}
                    title={ink.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sliders de transformación */}
      <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
        {/* Posición X */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted-fg">Horizontal (X)</span>
            <span className="font-bold text-foreground">{layer.x}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={layer.x}
            onChange={(e) => onUpdateLayer({ x: Number(e.target.value) })}
            className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
          />
        </div>

        {/* Posición Y */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted-fg">Vertical (Y)</span>
            <span className="font-bold text-foreground">{layer.y}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={layer.y}
            onChange={(e) => onUpdateLayer({ y: Number(e.target.value) })}
            className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
          />
        </div>

        {/* Escala */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted-fg">Tamaño</span>
            <span className="font-bold text-foreground">{layer.scale}%</span>
          </div>
          <input
            type="range"
            min="20"
            max="260"
            value={layer.scale}
            onChange={(e) => onUpdateLayer({ scale: Number(e.target.value) })}
            className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
          />
        </div>

        {/* Rotación */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted-fg">Rotación</span>
            <span className="font-bold text-foreground">{layer.rotation}°</span>
          </div>
          <input
            type="range"
            min="-180"
            max="180"
            value={layer.rotation}
            onChange={(e) => onUpdateLayer({ rotation: Number(e.target.value) })}
            className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
          />
        </div>

        {/* Opacidad */}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted-fg">Opacidad de tinta</span>
            <span className="font-bold text-foreground">{layer.opacity}%</span>
          </div>
          <input
            type="range"
            min="20"
            max="100"
            value={layer.opacity}
            onChange={(e) => onUpdateLayer({ opacity: Number(e.target.value) })}
            className="h-1 w-full cursor-pointer appearance-none bg-border outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-volt"
          />
        </div>
      </div>

      {/* Reset rápido de capa */}
      <button
        type="button"
        onClick={() =>
          onUpdateLayer({ x: 50, y: 38, scale: 100, rotation: 0, opacity: 100 })
        }
        className="self-start font-mono text-[10px] font-bold uppercase tracking-widest text-volt hover:underline underline-offset-4"
      >
        Centrar y restablecer capa
      </button>
    </div>
  );
}
