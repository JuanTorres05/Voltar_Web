'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  SprayCan,
  Upload,
  Type,
  Sparkles,
  Trash2,
  ArrowUp,
  ArrowDown,
  Download,
  Copy,
  Layers,
  BadgeCheck,
} from 'lucide-react';
import DesignUploader from '@/frontend/components/previewer/DesignUploader';
import ShirtPreview from '@/frontend/components/previewer/ShirtPreview';
import ColorPicker from '@/frontend/components/previewer/ColorPicker';
import Controls from '@/frontend/components/previewer/Controls';
import {
  EXTRA_SIDE_PRICE,
  GARMENT_COLORS,
  GARMENT_FITS,
  getColorConfig,
} from '@/frontend/components/previewer/customizerConfig';
import { renderSideMockupToDataUrl } from '@/frontend/components/previewer/exportMockup';
import { useCart } from '@/frontend/context/CartContext';
import { MOCK_ARTWORKS } from '@/shared/data/artists.mock';
import { getMergedGalleryData } from '@/frontend/lib/artistSubmissions';
import {
  ArtistArtwork,
  CustomGarmentFitId,
  CustomLayer,
  CustomSide,
} from '@/shared/types';

type AddTab = 'gallery' | 'upload' | 'text' | 'brand';

function makeLayerId() {
  return `layer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function CustomStudioContent() {
  const searchParams = useSearchParams();
  const { addItem } = useCart();

  const [artworks, setArtworks] = useState<ArtistArtwork[]>(MOCK_ARTWORKS);
  const [garmentFit, setGarmentFit] = useState<CustomGarmentFitId>('oversize');
  const [shirtColor, setShirtColor] = useState<string>(GARMENT_COLORS[0].hex);
  const [selectedSize, setSelectedSize] = useState<string>('M');

  const [activeSide, setActiveSide] = useState<CustomSide>('front');
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [layers, setLayers] = useState<CustomLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const [addTab, setAddTab] = useState<AddTab>('gallery');
  const [draftText, setDraftText] = useState<string>('VØLTAR');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  useEffect(() => {
    setArtworks(getMergedGalleryData().artworks);
  }, []);

  // Cargar diseño si viene desde /artists o Home (?art=...&artist=...&title=...)
  useEffect(() => {
    const artParam = searchParams.get('art');
    const artistParam = searchParams.get('artist');
    const titleParam = searchParams.get('title');

    if (artParam) {
      const id = makeLayerId();
      const initialLayer: CustomLayer = {
        id,
        type: 'image',
        side: 'back',
        label: titleParam || 'Obra Galería',
        x: 50,
        y: 38,
        scale: 110,
        rotation: 0,
        opacity: 100,
        imageUrl: artParam,
        artistMeta:
          artistParam && titleParam
            ? { artist: artistParam, title: titleParam, royaltyUsd: 5 }
            : null,
      };
      setLayers([initialLayer]);
      setSelectedLayerId(id);
      setActiveSide('back');
    }
  }, [searchParams]);

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) || null,
    [layers, selectedLayerId]
  );

  // Cálculo de precio dinámico
  const pricing = useMemo(() => {
    const fitCfg = GARMENT_FITS.find((f) => f.id === garmentFit) || GARMENT_FITS[0];
    const hasFront = layers.some((l) => l.side === 'front');
    const hasBack = layers.some((l) => l.side === 'back');
    const bothSidesFee = hasFront && hasBack ? EXTRA_SIDE_PRICE : 0;

    // Regalía única por artista distinto utilizado
    const uniqueArtists = new Map<string, number>();
    layers.forEach((l) => {
      if (l.artistMeta) {
        uniqueArtists.set(l.artistMeta.artist, l.artistMeta.royaltyUsd);
      }
    });
    let royaltyTotal = 0;
    uniqueArtists.forEach((val) => {
      royaltyTotal += val;
    });

    return {
      fitCfg,
      hasFront,
      hasBack,
      bothSidesFee,
      royaltyTotal,
      uniqueArtistNames: Array.from(uniqueArtists.keys()),
      total: fitCfg.basePrice + bothSidesFee + royaltyTotal,
    };
  }, [garmentFit, layers]);

  const addImageLayer = (
    imageUrl: string,
    label: string,
    artistMeta: CustomLayer['artistMeta'] = null,
    preset?: { x: number; y: number; scale: number; side?: CustomSide }
  ) => {
    const targetSide = preset?.side || activeSide;
    const id = makeLayerId();
    const nextLayer: CustomLayer = {
      id,
      type: 'image',
      side: targetSide,
      label,
      x: preset?.x ?? 50,
      y: preset?.y ?? 38,
      scale: preset?.scale ?? 100,
      rotation: 0,
      opacity: 100,
      imageUrl,
      artistMeta,
    };
    setLayers((prev) => [...prev, nextLayer]);
    setSelectedLayerId(id);
    setActiveSide(targetSide);
  };

  const addTextLayer = () => {
    const content = draftText.trim() || 'VØLTAR';
    const id = makeLayerId();
    const colorCfg = getColorConfig(shirtColor);
    const nextLayer: CustomLayer = {
      id,
      type: 'text',
      side: activeSide,
      label: content.slice(0, 18),
      x: 50,
      y: 38,
      scale: 100,
      rotation: 0,
      opacity: 100,
      text: content,
      fontId: 'display',
      textColor: colorCfg.isLight ? '#111111' : '#F5F5F0',
    };
    setLayers((prev) => [...prev, nextLayer]);
    setSelectedLayerId(id);
  };

  const updateLayer = (id: string, patch: Partial<CustomLayer>) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
    );
  };

  const removeLayer = (id: string) => {
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedLayerId === id) {
      setSelectedLayerId(null);
    }
  };

  const moveLayerOrder = (id: string, direction: 'up' | 'down') => {
    setLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  const mirrorLayerToOtherSide = (layer: CustomLayer) => {
    const otherSide: CustomSide = layer.side === 'front' ? 'back' : 'front';
    const id = makeLayerId();
    setLayers((prev) => [
      ...prev,
      { ...layer, id, side: otherSide, label: `${layer.label} (copia)` },
    ]);
    setSelectedLayerId(id);
    setActiveSide(otherSide);
  };

  const handleAddToCart = async () => {
    if (layers.length === 0 || isExporting) return;
    setIsExporting(true);

    try {
      // Prioriza renderizar la cara actualmente visible si tiene capas, o la cara que sí tenga capas
      const previewSide: CustomSide = layers.some((l) => l.side === activeSide)
        ? activeSide
        : layers[0].side;

      const mockupDataUrl = await renderSideMockupToDataUrl(
        shirtColor,
        previewSide,
        layers,
        garmentFit
      );

      const frontCount = layers.filter((l) => l.side === 'front').length;
      const backCount = layers.filter((l) => l.side === 'back').length;
      const colorCfg = getColorConfig(shirtColor);

      const sideSummary = [
        frontCount > 0 ? `Frente: ${frontCount}` : null,
        backCount > 0 ? `Espalda: ${backCount}` : null,
      ]
        .filter(Boolean)
        .join(' · ');

      const artistSuffix =
        pricing.uniqueArtistNames.length > 0
          ? ` · Arte: ${pricing.uniqueArtistNames.join(', ')}`
          : '';

      addItem({
        product_id: `custom-${Date.now()}`,
        name: `Custom ${pricing.fitCfg.name}`,
        price: pricing.total,
        image: mockupDataUrl,
        size: selectedSize,
        color: colorCfg.hex,
        quantity: 1,
        customDetails: `${colorCfg.name} · ${sideSummary}${artistSuffix}`,
      });
    } catch (error) {
      console.error('Error al exportar el diseño:', error);
      alert('No se pudo generar la vista previa del diseño.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPng = async () => {
    if (layers.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const dataUrl = await renderSideMockupToDataUrl(
        shirtColor,
        activeSide,
        layers,
        garmentFit
      );
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `voltar-custom-${activeSide}-${Date.now()}.png`;
      link.click();
    } catch (error) {
      console.error('Error descargando PNG:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border-strong pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <span className="tag-volt">[ MÓDULO // CUSTOM LAB PRO ]</span>
            <span className="font-mono text-xs uppercase tracking-[0.1em] text-muted-fg">
              FRENTE & ESPALDA · MULTI-CAPA
            </span>
          </div>
          <h1 className="font-display text-5xl uppercase tracking-[-0.04em] text-foreground md:text-7xl">
            CUSTOM <span className="text-volt">LAB</span>
          </h1>
          <p className="mt-2 max-w-2xl font-mono text-xs uppercase tracking-wider text-muted-fg">
            Diseña frente y espalda por separado. Combina arte de galería urbana, tus propios gráficos y texto personalizado.
          </p>
        </div>

        <Link
          href="/artists"
          className="inline-flex items-center gap-2 border border-border-strong bg-surface px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground transition-colors hover:border-volt hover:text-volt"
        >
          <Sparkles className="h-4 w-4" />
          [ VER GALERÍA COMPLETA ]
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Columna Izquierda: Visor interactivo (Sticky en desktop) */}
        <div className="lg:col-span-6">
          <div className="space-y-4 lg:sticky lg:top-24">
            <ShirtPreview
              layers={layers}
              activeSide={activeSide}
              onChangeSide={setActiveSide}
              shirtColor={shirtColor}
              garmentFit={garmentFit}
              selectedLayerId={selectedLayerId}
              onSelectLayer={setSelectedLayerId}
              onUpdateLayer={updateLayer}
              onDeleteLayer={removeLayer}
              onDuplicateLayer={mirrorLayerToOtherSide}
              showGuides={showGuides}
              onToggleGuides={() => setShowGuides((v) => !v)}
            />

            {/* Tarjeta resumen técnico */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface px-4 py-3 font-mono text-[11px] uppercase">
              <div className="space-y-0.5">
                <p className="font-bold text-foreground">
                  {pricing.fitCfg.name} · {getColorConfig(shirtColor).name} · Talla {selectedSize}
                </p>
                <p className="text-[10px] text-muted-fg">
                  {pricing.fitCfg.spec} · {layers.length}{' '}
                  {layers.length === 1 ? 'capa activa' : 'capas activas'}
                </p>
              </div>
              {pricing.uniqueArtistNames.length > 0 && (
                <span className="tag-volt">
                  +{pricing.uniqueArtistNames.length} ARTISTA(S)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Estudio de herramientas */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* 1. Prenda: Corte, Color y Talla */}
          <div className="border border-border bg-surface p-5 space-y-5">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-volt">
              1. Prenda, Color y Talla
            </h2>

            {/* Corte / Fit estándar */}
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-fg">
                Corte de la prenda
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {GARMENT_FITS.map((fit) => {
                  const isSelected = garmentFit === fit.id;
                  return (
                    <button
                      key={fit.id}
                      type="button"
                      onClick={() => setGarmentFit(fit.id)}
                      className={`flex flex-col items-start border p-3 text-left transition-colors ${
                        isSelected
                          ? 'border-volt bg-volt/10'
                          : 'border-border bg-background hover:border-volt/60'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg tracking-wide text-foreground">
                            {fit.name}
                          </span>
                          <span className="border border-border bg-surface px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-muted-fg">
                            {fit.badge}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-volt">
                          ${fit.basePrice}
                        </span>
                      </div>
                      <span className="mt-1 font-mono text-[10px] uppercase text-muted-fg">
                        {fit.spec}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <ColorPicker selectedColor={shirtColor} onSelectColor={setShirtColor} />

            {/* Tallas */}
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-fg">
                Talla
              </p>
              <div className="flex flex-wrap gap-2">
                {['S', 'M', 'L', 'XL', 'XXL'].map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`flex h-10 w-11 items-center justify-center border font-mono text-xs font-bold uppercase transition-colors ${
                        isSelected
                          ? 'border-volt bg-volt text-white'
                          : 'border-border bg-background text-foreground hover:border-volt hover:text-volt'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Añadir Capas (Artistas / Subir / Texto / Logo VØLTAR) */}
          <div className="border border-border bg-surface p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-volt">
                2. Añadir capa en {activeSide === 'front' ? 'FRENTE' : 'ESPALDA'}
              </h2>
              <div className="flex flex-wrap border border-border bg-background">
                {[
                  { id: 'gallery', label: 'Artistas', icon: SprayCan },
                  { id: 'upload', label: 'Subir', icon: Upload },
                  { id: 'text', label: 'Texto', icon: Type },
                  { id: 'brand', label: 'VØLTAR', icon: BadgeCheck },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAddTab(id as AddTab)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      addTab === id
                        ? 'bg-volt text-white'
                        : 'text-muted-fg hover:text-foreground'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {addTab === 'gallery' && (
              <div className="grid max-h-60 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                {artworks.map((work) => (
                  <button
                    key={work.id}
                    type="button"
                    onClick={() =>
                      addImageLayer(work.image_url, work.title, {
                        artist: work.artist_tag,
                        title: work.title,
                        royaltyUsd: work.royalty_usd,
                      })
                    }
                    className="group flex flex-col items-center border border-border bg-card p-1.5 transition-colors hover:border-volt"
                    title={`Añadir "${work.title}" (+$${work.royalty_usd})`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={work.image_url}
                      alt={work.title}
                      className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <span className="mt-1 w-full truncate text-center font-mono text-[10px] font-bold uppercase text-volt">
                      {work.artist_tag}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {addTab === 'upload' && (
              <DesignUploader
                onImageUpload={(dataUrl, fileName) =>
                  addImageLayer(dataUrl, fileName)
                }
              />
            )}

            {addTab === 'text' && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="ESCRIBE TU TEXTO O TAG..."
                  className="flex-1 border border-border bg-background px-3 py-2.5 font-mono text-xs text-foreground outline-none focus:border-volt"
                />
                <button
                  type="button"
                  onClick={addTextLayer}
                  className="bg-volt px-5 py-2.5 font-mono text-xs font-extrabold uppercase tracking-widest text-white transition-colors hover:bg-foreground hover:text-background"
                >
                  + Añadir Texto
                </button>
              </div>
            )}

            {addTab === 'brand' && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    addImageLayer('/images/voltar-logo.png', 'Logo VØLTAR Pecho', null, {
                      side: 'front',
                      x: 59,
                      y: 29,
                      scale: 36,
                    })
                  }
                  className="border border-border bg-background p-3 text-left transition-colors hover:border-volt"
                >
                  <p className="font-mono text-xs font-bold uppercase text-foreground">
                    + Logo VØLTAR (Pecho Izq.)
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted-fg">
                    Colocación frontal clásica en pecho
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addImageLayer('/images/voltar-logo.png', 'Logo VØLTAR Nuca', null, {
                      side: 'back',
                      x: 50,
                      y: 18,
                      scale: 36,
                    })
                  }
                  className="border border-border bg-background p-3 text-left transition-colors hover:border-volt"
                >
                  <p className="font-mono text-xs font-bold uppercase text-foreground">
                    + Logo VØLTAR (Nuca)
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted-fg">
                    Sello trasero debajo del cuello
                  </p>
                </button>
              </div>
            )}
          </div>

          {/* 3. Gestor de Capas */}
          <div className="border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-volt">
                <Layers className="h-3.5 w-3.5" />
                3. Capas ({layers.length})
              </h2>
              {layers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setLayers([]);
                    setSelectedLayerId(null);
                  }}
                  className="font-mono text-[10px] uppercase tracking-wider text-muted-fg hover:text-red-brand"
                >
                  Limpiar todo
                </button>
              )}
            </div>

            {layers.length === 0 ? (
              <p className="border border-dashed border-border bg-background/40 py-4 text-center font-mono text-[11px] uppercase text-muted-fg">
                Aún no hay capas en la prenda.
              </p>
            ) : (
              <div className="flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-1">
                {[...layers].reverse().map((layer) => {
                  const isSelected = layer.id === selectedLayerId;
                  return (
                    <div
                      key={layer.id}
                      onClick={() => {
                        setSelectedLayerId(layer.id);
                        setActiveSide(layer.side);
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-2 border px-3 py-2 transition-colors ${
                        isSelected
                          ? 'border-volt bg-volt/10'
                          : 'border-border bg-background hover:border-volt/50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="border border-border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-volt">
                          {layer.side === 'front' ? 'FRENTE' : 'ESPALDA'}
                        </span>
                        <span className="truncate font-mono text-xs font-semibold text-foreground">
                          {layer.label}
                        </span>
                      </div>

                      <div
                        className="flex shrink-0 items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => moveLayerOrder(layer.id, 'up')}
                          className="p-1 text-muted-fg hover:text-foreground"
                          title="Subir capa"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLayerOrder(layer.id, 'down')}
                          className="p-1 text-muted-fg hover:text-foreground"
                          title="Bajar capa"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => mirrorLayerToOtherSide(layer)}
                          className="p-1 text-muted-fg hover:text-volt"
                          title="Duplicar a la otra cara"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeLayer(layer.id)}
                          className="p-1 text-muted-fg hover:text-red-brand"
                          title="Eliminar capa"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Ajuste fino de capa seleccionada */}
          <div className="border border-border bg-surface p-5">
            <h2 className="mb-4 text-xs font-black uppercase tracking-[0.2em] text-volt">
              4. Ajuste de Capa
            </h2>
            <Controls
              layer={selectedLayer}
              onUpdateLayer={(patch) => {
                if (selectedLayer) updateLayer(selectedLayer.id, patch);
              }}
            />
          </div>

          {/* 5. Desglose de Precio y Acciones */}
          <div className="border border-border-strong bg-surface p-5 space-y-4">
            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-muted-fg">
                <span>Prenda base ({pricing.fitCfg.name})</span>
                <span>${pricing.fitCfg.basePrice.toFixed(2)}</span>
              </div>
              {pricing.bothSidesFee > 0 && (
                <div className="flex justify-between text-muted-fg">
                  <span>Estampado doble cara (Frente + Espalda)</span>
                  <span>+${pricing.bothSidesFee.toFixed(2)}</span>
                </div>
              )}
              {pricing.royaltyTotal > 0 && (
                <div className="flex justify-between text-volt">
                  <span>Regalía artistas ({pricing.uniqueArtistNames.join(', ')})</span>
                  <span>+${pricing.royaltyTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-base font-black text-foreground">
                <span>TOTAL</span>
                <span className="text-volt">${pricing.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={layers.length === 0 || isExporting}
                className={`flex-1 py-4 font-mono text-xs font-extrabold uppercase tracking-[0.1em] transition-colors ${
                  layers.length > 0 && !isExporting
                    ? 'bg-volt text-white hover:bg-foreground hover:text-background'
                    : 'cursor-not-allowed border border-border bg-background text-muted-fg'
                }`}
              >
                {isExporting
                  ? 'RENDERIZANDO...'
                  : layers.length > 0
                  ? `AGREGAR AL ARSENAL ($${pricing.total.toFixed(2)}) →`
                  : 'AÑADE AL MENOS UNA CAPA'}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={layers.length === 0 || isExporting}
                className="flex items-center justify-center gap-2 border border-border bg-background px-4 py-4 font-mono text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:border-volt hover:text-volt disabled:cursor-not-allowed disabled:opacity-40"
                title="Descargar vista actual en PNG"
              >
                <Download className="h-4 w-4" />
                PNG
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-center font-display text-4xl text-muted-fg">
          CARGANDO CUSTOM LAB...
        </div>
      }
    >
      <CustomStudioContent />
    </Suspense>
  );
}
