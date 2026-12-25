'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Minus, Plus, Trash2, ArrowLeft, Check } from 'lucide-react';
import { useCart } from '@/frontend/context/CartContext';
import { isLightColor, resolveColorHex, resolveColorLabel } from '@/shared/utils/colors';

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export default function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity, clearCart, getTotalPrice } =
    useCart();

  // Evitar hydration mismatch renderizando solo en el cliente
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<DrawerStep>('bag');
  const [orderCode, setOrderCode] = useState<string>('');
  const [orderTotal, setOrderTotal] = useState<number>(0);
  const [shipping, setShipping] = useState({
    name: '',
    phone: '',
    city: 'Bogotá',
    address: '',
  });

  useEffect(() => setMounted(true), []);

  // Resetear al volver a abrir si ya se había confirmado un pedido
  useEffect(() => {
    if (!isOpen && step === 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, step]);

  // Cerrar con ESC
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  if (!mounted) return null;

  const subtotal = getTotalPrice();
  const shippingFee = subtotal >= 50 || subtotal === 0 ? 0 : 6;
  const grandTotal = subtotal + shippingFee;

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `VLT-${Date.now().toString().slice(-6)}`;
    setOrderCode(code);
    setOrderTotal(grandTotal);
    clearCart();
    setStep('confirmed');
  };

  return (
    <>
      {/* Overlay oscuro */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm transition-opacity"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed bottom-0 right-0 top-0 z-[70] flex w-full max-w-md flex-col border-l border-border-strong bg-background transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-strong bg-surface px-6 py-5">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-muted-fg transition-colors hover:text-volt"
                aria-label="Volver al carrito"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <h2 className="font-display text-4xl tracking-widest text-foreground">
              {step === 'bag' ? (
                <>
                  TU <span className="text-volt">ARSENAL</span>
                </>
              ) : step === 'checkout' ? (
                <>
                  DESPACHO <span className="text-volt">VLT</span>
                </>
              ) : (
                <>
                  ORDEN <span className="text-volt">LISTA</span>
                </>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="text-muted-fg transition-colors hover:text-volt"
            aria-label="Cerrar carrito"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' ? (
            <div className="flex h-full flex-col justify-center">
              <div className="border border-volt bg-surface p-6">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-volt">
                  <Check className="h-4 w-4" />
                  <span>[ ORDEN REGISTRADA // {orderCode} ]</span>
                </div>
                <h3 className="mt-4 font-display text-3xl uppercase text-foreground">
                  PEDIDO EN PREPARACIÓN
                </h3>
                <p className="mt-3 font-mono text-xs uppercase leading-relaxed text-muted-fg">
                  GRACIAS, <span className="text-foreground">{shipping.name.toUpperCase()}</span>.
                  TE CONTACTAREMOS AL <span className="text-foreground">{shipping.phone}</span> PARA
                  COORDINAR EL PAGO Y EL DESPACHO A <span className="text-foreground">{shipping.city.toUpperCase()}</span>.
                </p>
                <div className="mt-5 flex justify-between border-t border-border pt-3 font-mono text-xs uppercase">
                  <span className="text-muted-fg">TOTAL REGISTRADO</span>
                  <span className="font-bold text-volt">${orderTotal.toFixed(2)} USD</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  closeCart();
                }}
                className="mt-6 w-full border border-border-strong bg-surface py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-foreground transition-colors hover:border-volt hover:text-volt"
              >
                [ SEGUIR EXPLORANDO ]
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="voltar-checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <p className="font-mono text-[11px] uppercase leading-relaxed text-muted-fg">
                COMPLETA TUS DATOS PARA GENERAR TU ORDEN DE DESPACHO.
              </p>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Camilo Torres"
                  className="input-volt"
                  value={shipping.name}
                  onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                  WhatsApp / Teléfono *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+57 300 000 0000"
                  className="input-volt"
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                  Ciudad *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Bogotá / Medellín / Cali..."
                  className="input-volt"
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                  Dirección de entrega *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Calle / Carrera / Apto"
                  className="input-volt"
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                />
              </div>

              <div className="border border-border bg-surface p-4 font-mono text-xs uppercase space-y-2">
                <div className="flex justify-between text-muted-fg">
                  <span>Piezas ({items.reduce((a, b) => a + b.quantity, 0)})</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-fg">
                  <span>Envío</span>
                  <span className={shippingFee === 0 ? 'text-terminal' : ''}>
                    {shippingFee === 0 ? 'GRATIS' : `$${shippingFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                  <span>Total</span>
                  <span className="text-volt">${grandTotal.toFixed(2)} USD</span>
                </div>
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="mb-4 font-display text-6xl text-muted-fg opacity-20">Ø</span>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-muted-fg">
                TU CARRITO ESTÁ VACÍO.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 border border-border-strong bg-surface px-6 py-3 font-mono text-xs font-black uppercase tracking-widest transition-colors hover:border-volt hover:text-volt"
              >
                [ VOLVER A LA TIENDA ]
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  {/* Image (soporta vista secundaria en prendas doble cara) */}
                  <div className="relative h-24 w-20 shrink-0 border border-border bg-surface">
                    <Image
                      src={item.image || '/images/voltar-logo.png'}
                      alt={item.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    {item.backImage && (
                      <div className="absolute bottom-1 right-1 h-9 w-8 overflow-hidden border border-volt bg-background">
                        <Image
                          src={item.backImage}
                          alt={`${item.name} segunda cara`}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex justify-between gap-2">
                        <h3 className="font-display text-2xl uppercase text-foreground">
                          {item.name}
                        </h3>
                        <p className="font-display text-xl text-volt">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                        {item.size && <span>TALLA: {item.size}</span>}
                        {item.size && item.color && <span>·</span>}
                        {item.color && (
                          <div className="flex items-center gap-1.5">
                            <span>COLOR:</span>
                            <span
                              className={`inline-block h-3 w-3 border ${
                                isLightColor(item.color)
                                  ? 'border-border-strong'
                                  : 'border-white/25'
                              }`}
                              style={{ backgroundColor: resolveColorHex(item.color) }}
                              title={resolveColorLabel(item.color)}
                            />
                          </div>
                        )}
                      </div>
                      {item.customDetails && (
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-volt/90">
                          {item.customDetails}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex h-8 items-center border border-border bg-surface">
                        <button
                          type="button"
                          className="flex h-full w-8 items-center justify-center text-muted-fg transition-colors hover:text-foreground"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="flex h-full w-8 items-center justify-center text-muted-fg transition-colors hover:text-foreground"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-muted-fg transition-colors hover:text-volt"
                        aria-label="Eliminar del carrito"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'bag' && items.length > 0 && (
          <div className="border-t border-border-strong bg-surface p-6">
            <div className="mb-2 flex items-end justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted-fg">
                Subtotal
              </span>
              <span className="font-display text-4xl text-foreground">
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <p className="mb-5 font-mono text-[10px] uppercase text-muted-fg">
              {subtotal >= 50
                ? '✓ ENVÍO GRATIS DESBLOQUEADO EN ESTE PEDIDO.'
                : `TE FALTAN $${(50 - subtotal).toFixed(2)} USD PARA ENVÍO GRATIS.`}
            </p>

            <button
              type="button"
              onClick={() => setStep('checkout')}
              className="flex w-full items-center justify-center gap-3 bg-volt py-4 font-mono text-xs font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-foreground hover:text-background"
            >
              [ PROCEDER AL PAGO &gt;&gt;&gt; ]
            </button>
          </div>
        )}

        {step === 'checkout' && items.length > 0 && (
          <div className="border-t border-border-strong bg-surface p-6">
            <button
              type="submit"
              form="voltar-checkout-form"
              className="flex w-full items-center justify-center gap-3 bg-volt py-4 font-mono text-xs font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-foreground hover:text-background"
            >
              [ CONFIRMAR PEDIDO (${grandTotal.toFixed(2)}) &gt;&gt;&gt; ]
            </button>
          </div>
        )}
      </div>
    </>
  );
}
