'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/frontend/context/CartContext';
import { Product } from '@/shared/types';
import { ShoppingBag, X } from 'lucide-react';
import { isLightColor, resolveColorHex, resolveColorLabel } from '@/shared/utils/colors';

interface AddToCartFormProps {
  product: Product;
}

const QUICK_SIZES = [
  { size: 'S',   chest: '56 cm', length: '70 cm', sleeve: '22 cm' },
  { size: 'M',   chest: '59 cm', length: '73 cm', sleeve: '23 cm' },
  { size: 'L',   chest: '62 cm', length: '76 cm', sleeve: '24 cm' },
  { size: 'XL',  chest: '65 cm', length: '79 cm', sleeve: '25 cm' },
  { size: 'XXL', chest: '68 cm', length: '81 cm', sleeve: '26 cm' },
];

export default function AddToCartForm({ product }: AddToCartFormProps) {
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes?.length === 1 ? product.sizes[0] : ''
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors?.length === 1 ? product.colors[0] : ''
  );
  const [error, setError] = useState<string>('');
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);

  const { addItem } = useCart();

  useEffect(() => {
    if (!showSizeGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSizeGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSizeGuide]);

  const handleAddToCart = () => {
    setError('');

    if (product.sizes?.length > 0 && !selectedSize) {
      setError('ELIGE UNA TALLA PARA CONTINUAR.');
      return;
    }
    if (product.colors?.length > 0 && !selectedColor) {
      setError('ELIGE UN COLOR PARA CONTINUAR.');
      return;
    }

    addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || '/images/voltar-logo.png',
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      quantity: 1,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Colors */}
      {product.colors?.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-muted-fg">
              Color
            </p>
            {selectedColor && (
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
                {resolveColorLabel(selectedColor)}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {product.colors.map((color) => {
              const hex = resolveColorHex(color);
              const light = isLightColor(color);
              const isSelected = selectedColor === color;

              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    setSelectedColor(color);
                    setError('');
                  }}
                  className={`flex h-10 w-10 items-center justify-center border transition-all ${
                    isSelected
                      ? 'border-volt ring-2 ring-volt ring-offset-2 ring-offset-background'
                      : light
                        ? 'border-border-strong hover:border-volt'
                        : 'border-white/20 hover:border-volt'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={resolveColorLabel(color)}
                  aria-label={`Color ${resolveColorLabel(color)}`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Sizes */}
      {product.sizes?.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-muted-fg">
              Talla
            </p>
            <button
              type="button"
              onClick={() => setShowSizeGuide(true)}
              className="font-mono text-[10px] font-bold uppercase tracking-widest text-volt underline-offset-4 hover:underline"
            >
              [ Guía de tallas ]
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  setSelectedSize(size);
                  setError('');
                }}
                className={`flex h-11 min-w-[46px] items-center justify-center border px-3 font-mono text-xs font-black uppercase tracking-widest transition-colors ${
                  selectedSize === size
                    ? 'border-volt bg-volt text-white'
                    : 'border-border bg-surface text-muted-fg hover:border-volt hover:text-foreground'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mensaje de error */}
      {error && (
        <div
          className="border border-volt bg-volt/10 px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-volt animate-fade-up"
          style={{ animationDuration: '0.2s' }}
        >
          {error}
        </div>
      )}

      {/* Divider */}
      <div className="mt-2 h-px bg-border" />

      {/* Add to cart */}
      <button
        type="button"
        onClick={handleAddToCart}
        className="flex w-full items-center justify-center gap-3 bg-volt py-4 font-mono text-xs font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-foreground hover:text-background"
      >
        <ShoppingBag className="h-4 w-4" />
        [ AÑADIR AL ARSENAL ]
      </button>

      {/* Modal: Guía de tallas */}
      {showSizeGuide && (
        <div
          onClick={() => setShowSizeGuide(false)}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-border-strong bg-background"
          >
            <div className="flex items-center justify-between border-b border-border-strong bg-surface px-5 py-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-volt">
                [ SPEC // GUÍA DE TALLAS 220GSM ]
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                className="flex items-center gap-1 border border-border-strong bg-background px-2 py-1 font-mono text-[10px] font-bold uppercase text-foreground hover:border-volt hover:bg-volt hover:text-white"
              >
                <span>ESC</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-5">
              <p className="mb-4 font-mono text-[11px] uppercase leading-relaxed text-muted-fg">
                MEDIDAS EN PLANO PARA CORTE BOXY / OVERSIZE. TOLERANCIA ±1.5 CM.
              </p>

              <table className="w-full border border-border font-mono text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface text-left text-[10px] uppercase tracking-widest text-muted-fg">
                    <th className="px-3 py-2.5">TALLA</th>
                    <th className="px-3 py-2.5">PECHO</th>
                    <th className="px-3 py-2.5">LARGO</th>
                    <th className="px-3 py-2.5">MANGA</th>
                  </tr>
                </thead>
                <tbody>
                  {QUICK_SIZES.map((row) => (
                    <tr key={row.size} className="border-b border-border last:border-b-0">
                      <td className="px-3 py-2.5 font-extrabold text-volt">{row.size}</td>
                      <td className="px-3 py-2.5 text-foreground">{row.chest}</td>
                      <td className="px-3 py-2.5 text-foreground">{row.length}</td>
                      <td className="px-3 py-2.5 text-muted-fg">{row.sleeve}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-5 flex items-center justify-between gap-3">
                <Link
                  href="/info#tallas"
                  onClick={() => setShowSizeGuide(false)}
                  className="font-mono text-[10px] font-bold uppercase tracking-widest text-volt hover:underline"
                >
                  [ VER TODOS LOS CORTES &gt;&gt;&gt; ]
                </Link>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(false)}
                  className="border border-border-strong bg-surface px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground hover:border-volt hover:text-volt"
                >
                  CERRAR
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
