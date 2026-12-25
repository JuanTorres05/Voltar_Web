import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Especificaciones & Protocolo de Envíos',
  description:
    'Guía oficial de medidas por corte (Oversize, Boxy, Regular, Slim) y protocolo de envíos y cambios de VØLTAR.',
};

const SIZE_TABLES = [
  {
    fit: 'OVERSIZE / BOXY FIT',
    spec: '220–240 GSM · HOMBRO CAÍDO · CORTE AMPLIO',
    rows: [
      { size: 'S',   chest: '56 cm', length: '70 cm', sleeve: '22 cm' },
      { size: 'M',   chest: '59 cm', length: '73 cm', sleeve: '23 cm' },
      { size: 'L',   chest: '62 cm', length: '76 cm', sleeve: '24 cm' },
      { size: 'XL',  chest: '65 cm', length: '79 cm', sleeve: '25 cm' },
      { size: 'XXL', chest: '68 cm', length: '81 cm', sleeve: '26 cm' },
    ],
  },
  {
    fit: 'REGULAR / SLIM FIT',
    spec: '190–200 GSM · SILUETA CLÁSICA URBANA',
    rows: [
      { size: 'S',   chest: '49 cm', length: '68 cm', sleeve: '20 cm' },
      { size: 'M',   chest: '52 cm', length: '71 cm', sleeve: '21 cm' },
      { size: 'L',   chest: '55 cm', length: '74 cm', sleeve: '22 cm' },
      { size: 'XL',  chest: '58 cm', length: '77 cm', sleeve: '23 cm' },
      { size: 'XXL', chest: '61 cm', length: '79 cm', sleeve: '24 cm' },
    ],
  },
];

const SHIPPING_PROTOCOLS = [
  {
    code: '01',
    title: 'PRODUCCIÓN & DESPACHO',
    body: 'Las prendas de Drops Oficiales se despachan en 24–48 horas hábiles. Las piezas hechas en el Custom Lab pasan por impresión DTG 300DPI y control de calidad (2–4 días hábiles antes de despacho).',
  },
  {
    code: '02',
    title: 'COBERTURA & TIEMPOS',
    body: 'Envíos a toda Colombia (Bogotá 1–2 días hábiles; ciudades principales 2–4 días hábiles) y envíos internacionales LATAM/EE.UU. bajo cotización. Envío gratis en pedidos superiores a $50 USD.',
  },
  {
    code: '03',
    title: 'CAMBIOS & GARANTÍA',
    body: 'Tienes 30 días para cambios por talla en Drops Oficiales (prenda sin uso y con etiqueta). Las piezas personalizadas en Custom Lab tienen garantía directa por defectos de estampado o confección.',
  },
  {
    code: '04',
    title: 'CUIDADO DEL ESTAMPADO',
    body: 'Lavar al revés con agua fría y jabón suave. No usar blanqueador, no retorcer ni planchar directamente sobre la tinta. Secar a la sombra para conservar la densidad del algodón 220GSM.',
  },
];

export default function InfoPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <section className="border-b border-border-strong bg-surface volt-grid px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-fg">
            <span>[ DOCUMENTACIÓN // VLT-SPEC-2026 ]</span>
            <span className="text-volt">[ TALLAS &amp; PROTOCOLO DE ENVÍOS ]</span>
          </div>

          <h1
            className="font-display uppercase tracking-[-0.04em] text-foreground"
            style={{ fontSize: 'clamp(2.8rem, 7vw, 5.5rem)', lineHeight: 0.88 }}
          >
            ESPECIFICACIONES <span className="text-volt">TÉCNICAS</span>
          </h1>

          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href="#tallas"
              className="border border-volt bg-volt px-4 py-2 font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-white transition-colors hover:bg-foreground hover:border-foreground hover:text-background"
            >
              [ 01 // GUÍA DE TALLAS ]
            </a>
            <a
              href="#envios"
              className="border border-border-strong bg-background px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground transition-colors hover:border-volt hover:text-volt"
            >
              [ 02 // PROTOCOLO DE ENVÍOS ]
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* ── 01. GUÍA DE TALLAS ─────────────────────────────── */}
        <section id="tallas" className="scroll-mt-24">
          <div className="mb-6 border-b border-border-strong pb-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-volt">
              [ 01 // MEDIDAS EN CENTÍMETROS · PRENDA EN PLANO ]
            </p>
            <h2 className="mt-2 font-display text-4xl uppercase tracking-[-0.03em] sm:text-5xl">
              ESPECIFICACIONES DE TALLA
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {SIZE_TABLES.map((table) => (
              <div
                key={table.fit}
                className="border border-border-strong bg-surface"
              >
                <div className="border-b border-border bg-background px-5 py-4">
                  <h3 className="font-display text-2xl tracking-[-0.02em] text-foreground">
                    {table.fit}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-volt">
                    {table.spec}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse font-mono text-xs">
                    <thead>
                      <tr className="border-b border-border bg-card text-left text-[10px] uppercase tracking-widest text-muted-fg">
                        <th className="px-5 py-3">TALLA</th>
                        <th className="px-5 py-3">ANCHO (PECHO)</th>
                        <th className="px-5 py-3">LARGO</th>
                        <th className="px-5 py-3">MANGA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row) => (
                        <tr
                          key={row.size}
                          className="border-b border-border last:border-b-0 hover:bg-background/60"
                        >
                          <td className="px-5 py-3 font-extrabold text-volt">
                            {row.size}
                          </td>
                          <td className="px-5 py-3 text-foreground">{row.chest}</td>
                          <td className="px-5 py-3 text-foreground">{row.length}</td>
                          <td className="px-5 py-3 text-muted-fg">{row.sleeve}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-muted-fg">
            * TOLERANCIA DE CONFECCIÓN: ±1.5 CM. SI DUDAS ENTRE DOS TALLAS PARA UN FIT MÁS CALLEJERO, SUBE UNA TALLA.
          </p>
        </section>

        {/* ── 02. PROTOCOLO DE ENVÍOS ────────────────────────── */}
        <section id="envios" className="scroll-mt-24">
          <div className="mb-6 border-b border-border-strong pb-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-volt">
              [ 02 // LOGÍSTICA, GARANTÍA &amp; CUIDADO ]
            </p>
            <h2 className="mt-2 font-display text-4xl uppercase tracking-[-0.03em] sm:text-5xl">
              PROTOCOLO DE ENVÍOS
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-px border border-border-strong bg-border-strong md:grid-cols-2">
            {SHIPPING_PROTOCOLS.map((item) => (
              <article key={item.code} className="bg-background p-6">
                <div className="flex items-center justify-between border-b border-border pb-3 font-mono text-[10px] uppercase tracking-widest">
                  <span className="text-volt">[ PROTOCOLO // {item.code} ]</span>
                  <span className="text-muted-fg">VØLTAR®</span>
                </div>
                <h3 className="mt-4 font-display text-2xl tracking-[-0.02em] text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 font-mono text-xs leading-relaxed text-muted-fg">
                  {item.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/catalog"
              className="bg-volt px-6 py-3.5 font-mono text-xs font-extrabold uppercase tracking-[0.1em] text-white transition-colors hover:bg-foreground hover:text-background"
            >
              [ EXPLORAR DROPS &gt;&gt;&gt; ]
            </Link>
            <Link
              href="/custom"
              className="border border-border-strong bg-surface px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-foreground transition-colors hover:border-volt hover:text-volt"
            >
              [ IR AL CUSTOM LAB ]
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
