'use client';

import { GARMENT_COLORS, getColorConfig } from './customizerConfig';

interface ColorPickerProps {
  selectedColor: string;
  onSelectColor: (color: string) => void;
}

export default function ColorPicker({ selectedColor, onSelectColor }: ColorPickerProps) {
  const activeColor = getColorConfig(selectedColor);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-fg">
          Tono seleccionado
        </span>
        <span className="font-mono text-xs font-bold uppercase text-foreground">
          {activeColor.name}
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        {GARMENT_COLORS.map((color) => {
          const isSelected = selectedColor.toLowerCase() === color.hex.toLowerCase();

          return (
            <button
              key={color.hex}
              type="button"
              onClick={() => onSelectColor(color.hex)}
              className={`group relative h-11 w-11 transition-transform hover:scale-105 ${
                isSelected ? 'ring-2 ring-volt ring-offset-2 ring-offset-background' : ''
              }`}
              title={color.name}
              aria-label={`Color ${color.name}`}
            >
              <div
                className={`absolute inset-0 border ${
                  color.isLight ? 'border-border-strong' : 'border-white/15'
                }`}
                style={{ backgroundColor: color.hex }}
              />
              {isSelected && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      color.isLight ? 'bg-black' : 'bg-white'
                    }`}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
