'use client';

import { useState, useEffect, useMemo, useCallback, useRef, Suspense } from 'react';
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
  Undo2,
  Redo2,
  RotateCcw,
  Eye,
  EyeOff,
  Shirt,
  FileImage,
  SlidersHorizontal,
  Wand2,
} from 'lucide-react';
import DesignUploader, {
  UploadedImageAnalysis,
} from '@/frontend/components/previewer/DesignUploader';
import ShirtPreview, { PreviewViewMode } from '@/frontend/components/previewer/ShirtPreview';
import ColorPicker from '@/frontend/components/previewer/ColorPicker';
import Controls from '@/frontend/components/previewer/Controls';
import {
  BRAND_STAMPS,
  EXTRA_SIDE_PRICE,
  GARMENT_COLORS,
  GARMENT_FITS,
  getColorConfig,
} from '@/frontend/components/previewer/customizerConfig';
import {
  renderSideMockupToDataUrl,
  renderSpecSheetToDataUrl,
} from '@/frontend/components/previewer/exportMockup';
import { useCart } from '@/frontend/context/CartContext';
import { MOCK_ARTWORKS } from '@/shared/data/artists.mock';
import { getMergedGalleryData } from '@/frontend/lib/artistSubmissions';
import {
  ArtistArtwork,
  CustomBgRemoval,
  CustomGarmentFitId,
  CustomLayer,
  CustomSide,
} from '@/shared/types';

type StudioTab = 'garment' | 'add' | 'layers';
type AddTab = 'gallery' | 'upload' | 'text' | 'brand';

const DRAFT_STORAGE_KEY = 'voltar-custom-lab-draft-v2';
const MAX_HISTORY = 30;

function makeLayerId() {
  return `layer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function CustomStudioContent() {
  const searchParams = useSearchParams();
  const { addItem } = useCart();

  const [artworks, setArtworks] = useState<ArtistArtwork[]>(MOCK_ARTWORKS);
  const [artistFilter, setArtistFilter] = useState<string>('ALL');

  const [garmentFit, setGarmentFit] = useState<CustomGarmentFitId>('oversize');
  const [shirtColor, setShirtColor] = useState<string>(GARMENT_COLORS[0].hex);
  const [selectedSize, setSelectedSize] = useState<string>('M');

  const [activeSide, setActiveSide] = useState<CustomSide>('front');
  const [viewMode, setViewMode] = useState<PreviewViewMode>('front');
  const [showGuides, setShowGuides] = useState<boolean>(true);

  const [layers, setLayers] = useState<CustomLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  // Historial Undo / Redo sobre el arreglo de capas
  const [history, setHistory] = useState<CustomLayer[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const layersRef = useRef<CustomLayer[]>(layers);
  layersRef.current = layers;

  // Navegación del panel lateral (empieza en Subir para guiar rápido al usuario)
  const [studioTab, setStudioTab] = useState<StudioTab>('add');
  const [addTab, setAddTab] = useState<AddTab>('upload');
  const [draftText, setDraftText] = useState<string>('VØLTAR');
  const [workshopNote, setWorkshopNote] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [draftLoaded, setDraftLoaded] = useState<boolean>(false);

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const commitLayers = useCallback(
    (nextLayers: CustomLayer[]) => {
      setLayers(nextLayers);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const updated = [...sliced, nextLayers].slice(-MAX_HISTORY);
        setHistoryIndex(updated.length - 1);
        return updated;
      });
    },
    [historyIndex]
  );

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    setLayers(history[nextIdx]);
    flashStatus('DESHECHO');
  }, [history, historyIndex, flashStatus]);

  const handleRedo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setLayers(history[nextIdx]);
    flashStatus('REHECHO');
  }, [history, historyIndex, flashStatus]);

  // Cargar obras (incluyendo las aprobadas en curaduría)
  useEffect(() => {
    setArtworks(getMergedGalleryData().artworks);
  }, []);

  // Cargar diseño desde URL (?art=...) o restaurar borrador guardado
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
        y: 42,
        scale: 115,
        rotation: 0,
        opacity: 100,
        visible: true,
        imageUrl: artParam,
        artistMeta:
          artistParam && titleParam
            ? { artist: artistParam, title: titleParam, royaltyUsd: 5 }
            : null,
      };
      setLayers([initialLayer]);
      setHistory([[], [initialLayer]]);
      setHistoryIndex(1);
      setSelectedLayerId(id);
      setActiveSide('back');
      setViewMode('back');
      setStudioTab('layers');
      setDraftLoaded(true);
      return;
    }

    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          garmentFit?: CustomGarmentFitId;
          shirtColor?: string;
          selectedSize?: string;
          workshopNote?: string;
          layers?: CustomLayer[];
        };
        if (saved.garmentFit) setGarmentFit(saved.garmentFit);
        if (saved.shirtColor) setShirtColor(saved.shirtColor);
        if (saved.selectedSize) setSelectedSize(saved.selectedSize);
        if (typeof saved.workshopNote === 'string') setWorkshopNote(saved.workshopNote);
        if (Array.isArray(saved.layers) && saved.layers.length > 0) {
          setLayers(saved.layers);
          setHistory([saved.layers]);
          setHistoryIndex(0);
          setSelectedLayerId(saved.layers[saved.layers.length - 1].id);
          setActiveSide(saved.layers[saved.layers.length - 1].side);
          setViewMode(saved.layers[saved.layers.length - 1].side);
        }
      }
    } catch {
      // Ignorar errores de almacenamiento
    } finally {
      setDraftLoaded(true);
    }
  }, [searchParams]);

  // Autoguardado ligero de borrador
  useEffect(() => {
    if (!draftLoaded) return;
    try {
      // Filtrar imágenes dataURL excesivamente pesadas (>300KB) para nunca romper localStorage
      const safeLayers = layers.filter(
        (l) => !l.imageUrl || !l.imageUrl.startsWith('data:image/') || l.imageUrl.length < 300_000
      );
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          garmentFit,
          shirtColor,
          selectedSize,
          workshopNote,
          layers: safeLayers,
        })
      );
    } catch {
      // Silenciar si localStorage está lleno
    }
  }, [garmentFit, shirtColor, selectedSize, workshopNote, layers, draftLoaded]);

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) || null,
    [layers, selectedLayerId]
  );

  const artistTags = useMemo(() => {
    const set = new Set<string>();
    artworks.forEach((w) => set.add(w.artist_tag));
    return Array.from(set);
  }, [artworks]);

  const filteredArtworks = useMemo(() => {
    if (artistFilter === 'ALL') return artworks;
    return artworks.filter((w) => w.artist_tag === artistFilter);
  }, [artworks, artistFilter]);

  // Cálculo de precio dinámico (solo cuenta capas visibles)
  const pricing = useMemo(() => {
    const fitCfg = GARMENT_FITS.find((f) => f.id === garmentFit) || GARMENT_FITS[0];
    const activeLayers = layers.filter((l) => l.visible !== false);
    const hasFront = activeLayers.some((l) => l.side === 'front');
    const hasBack = activeLayers.some((l) => l.side === 'back');
    const bothSidesFee = hasFront && hasBack ? EXTRA_SIDE_PRICE : 0;

    const uniqueArtists = new Map<string, number>();
    activeLayers.forEach((l) => {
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
      activeCount: activeLayers.length,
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
      y: preset?.y ?? 42,
      scale: preset?.scale ?? 100,
      rotation: 0,
      opacity: 100,
      visible: true,
      blendMode: 'normal',
      imageUrl,
      artistMeta,
    };
    commitLayers([...layersRef.current, nextLayer]);
    setSelectedLayerId(id);
    setActiveSide(targetSide);
    setViewMode(targetSide);
    flashStatus(`+ ${label.toUpperCase()}`);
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
      y: 42,
      scale: 100,
      rotation: 0,
      opacity: 100,
      visible: true,
      text: content,
      fontId: 'display',
      textColor: colorCfg.isLight ? '#111111' : '#F5F5F0',
      textAlign: 'center',
      letterSpacing: 0,
      textStroke: false,
    };
    commitLayers([...layersRef.current, nextLayer]);
    setSelectedLayerId(id);
    setViewMode(activeSide);
    setStudioTab('layers');
    flashStatus('+ CAPA DE TEXTO');
  };

  const updateLayer = useCallback(
    (id: string, patch: Partial<CustomLayer>, recordHistory = true) => {
      const next = layersRef.current.map((l) => (l.id === id ? { ...l, ...patch } : l));
      if (recordHistory) {
        commitLayers(next);
      } else {
        setLayers(next);
      }
    },
    [commitLayers]
  );

  const removeLayer = useCallback(
    (id: string) => {
      const next = layersRef.current.filter((l) => l.id !== id);
      commitLayers(next);
      if (selectedLayerId === id) {
        setSelectedLayerId(next.length > 0 ? next[next.length - 1].id : null);
      }
      flashStatus('CAPA ELIMINADA');
    },
    [commitLayers, selectedLayerId, flashStatus]
  );

  const moveLayerOrder = (id: string, direction: 'up' | 'down') => {
    const idx = layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= layers.length) return;
    const copy = [...layers];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    commitLayers(copy);
  };

  const duplicateInPlace = useCallback(
    (layer: CustomLayer) => {
      const id = makeLayerId();
      const clone: CustomLayer = {
        ...layer,
        id,
        x: Math.min(92, layer.x + 4),
        y: Math.min(90, layer.y + 4),
        label: `${layer.label} (copia)`,
      };
      commitLayers([...layersRef.current, clone]);
      setSelectedLayerId(id);
      flashStatus('CAPA DUPLICADA');
    },
    [commitLayers, flashStatus]
  );

  const mirrorLayerToOtherSide = useCallback(
    (layer: CustomLayer) => {
      const otherSide: CustomSide = layer.side === 'front' ? 'back' : 'front';
      const id = makeLayerId();
      const clone: CustomLayer = {
        ...layer,
        id,
        side: otherSide,
        label: `${layer.label} (${otherSide === 'front' ? 'Frente' : 'Espalda'})`,
      };
      commitLayers([...layersRef.current, clone]);
      setSelectedLayerId(id);
      setActiveSide(otherSide);
      setViewMode(otherSide);
      flashStatus(`COPIADO A ${otherSide === 'front' ? 'FRENTE' : 'ESPALDA'}`);
    },
    [commitLayers, flashStatus]
  );

  // Atajos de teclado de estudio (Undo/Redo, Flechas mover, Ctrl+D duplicar, Supr borrar)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (inInput) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (inInput) return;
        e.preventDefault();
        handleRedo();
        return;
      }

      if (inInput || !selectedLayerId) return;
      const current = layersRef.current.find((l) => l.id === selectedLayerId);
      if (!current) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateInPlace(current);
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeLayer(selectedLayerId);
        return;
      }

      const step = e.shiftKey ? 5 : 1;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateLayer(selectedLayerId, { y: Math.max(6, current.y - step) });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateLayer(selectedLayerId, { y: Math.min(94, current.y + step) });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateLayer(selectedLayerId, { x: Math.max(4, current.x - step) });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateLayer(selectedLayerId, { x: Math.min(96, current.x + step) });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLayerId, handleUndo, handleRedo, duplicateInPlace, removeLayer, updateLayer]);

  const applyStarterIdea = (idea: 'chest-back' | 'front-hero' | 'minimal' | 'back-quote') => {
    const colorCfg = getColorConfig(shirtColor);
    const inkColor = colorCfg.isLight ? '#111111' : '#F5F5F0';
    const sampleArt = artworks[0];

    if (idea === 'chest-back' && sampleArt) {
      const frontId = makeLayerId();
      const backId = makeLayerId();
      const next: CustomLayer[] = [
        {
          id: frontId,
          type: 'image',
          side: 'front',
          label: 'Logo VØLTAR Pecho',
          x: 59,
          y: 29,
          scale: 38,
          rotation: 0,
          opacity: 100,
          visible: true,
          imageUrl: '/images/voltar-logo.png',
          artistMeta: null,
        },
        {
          id: backId,
          type: 'image',
          side: 'back',
          label: sampleArt.title,
          x: 50,
          y: 43,
          scale: 130,
          rotation: 0,
          opacity: 100,
          visible: true,
          imageUrl: sampleArt.image_url,
          artistMeta: {
            artist: sampleArt.artist_tag,
            title: sampleArt.title,
            royaltyUsd: sampleArt.royalty_usd,
          },
        },
      ];
      commitLayers(next);
      setSelectedLayerId(backId);
      setActiveSide('back');
      setViewMode('dual');
      flashStatus('IDEA APLICADA: PECHO + ESPALDA');
      return;
    }

    if (idea === 'front-hero' && sampleArt) {
      const id = makeLayerId();
      const next: CustomLayer[] = [
        {
          id,
          type: 'image',
          side: 'front',
          label: sampleArt.title,
          x: 50,
          y: 41,
          scale: 120,
          rotation: 0,
          opacity: 100,
          visible: true,
          imageUrl: sampleArt.image_url,
          artistMeta: {
            artist: sampleArt.artist_tag,
            title: sampleArt.title,
            royaltyUsd: sampleArt.royalty_usd,
          },
        },
      ];
      commitLayers(next);
      setSelectedLayerId(id);
      setActiveSide('front');
      setViewMode('front');
      flashStatus('IDEA APLICADA: GRÁFICO FRONTAL');
      return;
    }

    if (idea === 'minimal') {
      const id = makeLayerId();
      const stamp = BRAND_STAMPS[0];
      const next: CustomLayer[] = [
        {
          id,
          type: 'image',
          side: 'front',
          label: stamp.name,
          x: 59,
          y: 29,
          scale: 38,
          rotation: 0,
          opacity: 100,
          visible: true,
          imageUrl: stamp.imageUrl,
          artistMeta: null,
        },
      ];
      commitLayers(next);
      setSelectedLayerId(id);
      setActiveSide('front');
      setViewMode('front');
      flashStatus('IDEA APLICADA: MINIMAL PECHO');
      return;
    }

    // back-quote
    const quoteId = makeLayerId();
    const napeId = makeLayerId();
    const next: CustomLayer[] = [
      {
        id: napeId,
        type: 'image',
        side: 'back',
        label: 'Sello VØLTAR Nuca',
        x: 50,
        y: 19,
        scale: 34,
        rotation: 0,
        opacity: 100,
        visible: true,
        imageUrl: '/images/voltar-logo.png',
        artistMeta: null,
      },
      {
        id: quoteId,
        type: 'text',
        side: 'back',
        label: 'SIN LÍMITES',
        x: 50,
        y: 44,
        scale: 125,
        rotation: 0,
        opacity: 100,
        visible: true,
        text: 'CULTURA\nURBANA',
        fontId: 'display',
        textColor: inkColor,
        textAlign: 'center',
        letterSpacing: 1,
      },
    ];
    commitLayers(next);
    setSelectedLayerId(quoteId);
    setActiveSide('back');
    setViewMode('back');
    setStudioTab('layers');
    flashStatus('IDEA APLICADA: ESPALDA + FRASE');
  };

  const handleResetProject = () => {
    commitLayers([]);
    setSelectedLayerId(null);
    setWorkshopNote('');
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    flashStatus('LIENZO REINICIADO');
  };

  const handleAddToCart = async () => {
    if (pricing.activeCount === 0 || isExporting) return;
    setIsExporting(true);

    try {
      const visibleLayers = layers.filter((l) => l.visible !== false);
      const previewSide: CustomSide = visibleLayers.some((l) => l.side === activeSide)
        ? activeSide
        : visibleLayers[0].side;

      // Miniatura JPEG optimizada (450x540 ~30KB) para evitar desbordar localStorage
      const mainThumb = await renderSideMockupToDataUrl(
        shirtColor,
        previewSide,
        visibleLayers,
        garmentFit,
        { width: 450, format: 'jpeg', quality: 0.84 }
      );

      let backThumb: string | undefined;
      if (pricing.hasFront && pricing.hasBack) {
        const otherSide: CustomSide = previewSide === 'front' ? 'back' : 'front';
        backThumb = await renderSideMockupToDataUrl(
          shirtColor,
          otherSide,
          visibleLayers,
          garmentFit,
          { width: 320, format: 'jpeg', quality: 0.78 }
        );
      }

      const frontCount = visibleLayers.filter((l) => l.side === 'front').length;
      const backCount = visibleLayers.filter((l) => l.side === 'back').length;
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
      const noteSuffix = workshopNote.trim()
        ? ` · Nota: ${workshopNote.trim().slice(0, 60)}`
        : '';

      addItem({
        product_id: `custom-${Date.now()}`,
        name: `Custom ${pricing.fitCfg.name}`,
        price: pricing.total,
        image: mainThumb,
        backImage: backThumb,
        size: selectedSize,
        color: colorCfg.hex,
        quantity: 1,
        customDetails: `${colorCfg.name} · ${sideSummary}${artistSuffix}${noteSuffix}`,
      });
    } catch (error) {
      console.error('Error al exportar el diseño:', error);
      alert('No se pudo generar la vista previa del diseño.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSidePng = async () => {
    if (pricing.activeCount === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const dataUrl = await renderSideMockupToDataUrl(
        shirtColor,
        activeSide,
        layers,
        garmentFit,
        { width: 900, format: 'png' }
      );
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `voltar-${garmentFit}-${activeSide}-${Date.now()}.png`;
      link.click();
      flashStatus('PNG DESCARGADO');
    } catch (error) {
      console.error('Error descargando PNG:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSpecSheet = async () => {
    if (pricing.activeCount === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const dataUrl = await renderSpecSheetToDataUrl({
        shirtColorHex: shirtColor,
        fitId: garmentFit,
        size: selectedSize,
        layers,
        totalPrice: pricing.total,
        artistNames: pricing.uniqueArtistNames,
        workshopNote,
      });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `voltar-ficha-tecnica-${Date.now()}.png`;
      link.click();
      flashStatus('FICHA TÉCNICA DESCARGADA');
    } catch (error) {
      console.error('Error generando ficha técnica:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Barra superior del Estudio */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-border-strong pb-4 md:flex-row md:items-center">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
            <span className="tag-volt">[ CUSTOM LAB // ESTUDIO 2.0 ]</span>
            {statusMessage ? (
              <span className="border border-terminal/60 bg-terminal/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-terminal">
                {statusMessage}
              </span>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-fg">
                WYSIWYG 1:1 · FRENTE &amp; ESPALDA · AUTOGUARDADO ACTIVO
              </span>
            )}
          </div>
          <h1 className="font-display text-4xl uppercase tracking-[-0.04em] text-foreground sm:text-5xl">
            CUSTOM <span className="text-volt">LAB</span>
          </h1>
        </div>

        {/* Acciones rápidas del estudio */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="flex h-9 items-center gap-1.5 border border-border-strong bg-surface px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors hover:border-volt hover:text-volt disabled:cursor-not-allowed disabled:opacity-35"
            title="Deshacer (Ctrl+Z)"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Deshacer</span>
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className="flex h-9 items-center gap-1.5 border border-border-strong bg-surface px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors hover:border-volt hover:text-volt disabled:cursor-not-allowed disabled:opacity-35"
            title="Rehacer (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Rehacer</span>
          </button>
          <button
            type="button"
            onClick={handleResetProject}
            disabled={layers.length === 0}
            className="flex h-9 items-center gap-1.5 border border-border-strong bg-surface px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-fg transition-colors hover:border-volt hover:text-volt disabled:cursor-not-allowed disabled:opacity-35"
            title="Limpiar lienzo"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Nuevo
          </button>
          <Link
            href="/artists"
            className="flex h-9 items-center gap-1.5 border border-border-strong bg-background px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors hover:border-volt hover:text-volt"
          >
            <Sparkles className="h-3.5 w-3.5 text-volt" />
            Galería
          </Link>
        </div>
      </div>

      {/* Workspace principal: 7 cols Canvas | 5 cols Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Columna Izquierda: Visor Interactivo */}
        <div className="lg:col-span-7">
          <div className="space-y-3 lg:sticky lg:top-20">
            <ShirtPreview
              layers={layers}
              activeSide={activeSide}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              onChangeSide={(side) => {
                setActiveSide(side);
                if (viewMode !== 'dual') setViewMode(side);
              }}
              shirtColor={shirtColor}
              garmentFit={garmentFit}
              selectedLayerId={selectedLayerId}
              onSelectLayer={(id) => {
                setSelectedLayerId(id);
                if (id) setStudioTab('layers');
              }}
              onUpdateLayer={updateLayer}
              onDeleteLayer={removeLayer}
              onDuplicateInPlace={duplicateInPlace}
              onMirrorToOtherSide={mirrorLayerToOtherSide}
              showGuides={showGuides}
              onToggleGuides={() => setShowGuides((v) => !v)}
            />

            {/* Cinta de telemetría de la prenda actual */}
            <div className="flex flex-wrap items-center justify-between gap-2 border border-border bg-surface px-4 py-2.5 font-mono text-[10px] uppercase">
              <div className="flex flex-wrap items-center gap-2 text-foreground">
                <span className="font-bold">{pricing.fitCfg.name}</span>
                <span className="text-border-strong">{'///'}</span>
                <span>{getColorConfig(shirtColor).name}</span>
                <span className="text-border-strong">{'///'}</span>
                <span>TALLA {selectedSize}</span>
              </div>
              <div className="flex items-center gap-2">
                {pricing.uniqueArtistNames.length > 0 && (
                  <span className="tag-volt">
                    ARTE: {pricing.uniqueArtistNames.join(', ')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Inspector con 3 Pestañas + Footer fijo de Compra */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="border border-border-strong bg-surface">
            {/* Pestañas numeradas de 3 pasos */}
            <div className="grid grid-cols-3 gap-px border-b border-border-strong bg-border-strong">
              <button
                type="button"
                onClick={() => setStudioTab('garment')}
                className={`flex items-center justify-center gap-1.5 py-3 font-mono text-[10px] font-extrabold uppercase tracking-[0.06em] transition-colors ${
                  studioTab === 'garment'
                    ? 'bg-volt text-white'
                    : 'bg-background text-muted-fg hover:text-foreground'
                }`}
              >
                <Shirt className="h-3.5 w-3.5" />
                1. Prenda
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('add')}
                className={`flex items-center justify-center gap-1.5 py-3 font-mono text-[10px] font-extrabold uppercase tracking-[0.06em] transition-colors ${
                  studioTab === 'add'
                    ? 'bg-volt text-white'
                    : 'bg-background text-muted-fg hover:text-foreground'
                }`}
              >
                <SprayCan className="h-3.5 w-3.5" />
                2. Diseño
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('layers')}
                className={`flex items-center justify-center gap-1.5 py-3 font-mono text-[10px] font-extrabold uppercase tracking-[0.06em] transition-colors ${
                  studioTab === 'layers'
                    ? 'bg-volt text-white'
                    : 'bg-background text-muted-fg hover:text-foreground'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                3. Ajustar ({layers.length})
              </button>
            </div>

            {/* Contenido de cada pestaña */}
            <div className="p-4 sm:p-5">
              {/* ── TAB 1: PRENDA ── */}
              {studioTab === 'garment' && (
                <div className="space-y-5">
                  <div>
                    <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                      Modelo &amp; Corte
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {GARMENT_FITS.map((fit) => {
                        const isSelected = garmentFit === fit.id;
                        return (
                          <button
                            key={fit.id}
                            type="button"
                            onClick={() => setGarmentFit(fit.id)}
                            className={`flex items-center justify-between border px-3.5 py-2.5 text-left transition-colors ${
                              isSelected
                                ? 'border-volt bg-volt/10'
                                : 'border-border bg-background hover:border-volt/60'
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-display text-lg tracking-wide text-foreground">
                                  {fit.name}
                                </span>
                                <span className="border border-border bg-surface px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-muted-fg">
                                  {fit.badge}
                                </span>
                              </div>
                              <p className="mt-0.5 font-mono text-[10px] uppercase text-muted-fg">
                                {fit.spec}
                              </p>
                            </div>
                            <span className="font-mono text-xs font-bold text-volt">
                              ${fit.basePrice}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ColorPicker selectedColor={shirtColor} onSelectColor={setShirtColor} />

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                        Talla
                      </p>
                      <Link
                        href="/info#tallas"
                        className="font-mono text-[10px] font-bold uppercase tracking-widest text-volt hover:underline"
                      >
                        [ Guía de medidas ]
                      </Link>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {['S', 'M', 'L', 'XL', 'XXL'].map((size) => {
                        const isSelected = selectedSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            className={`flex h-10 items-center justify-center border font-mono text-xs font-bold uppercase transition-colors ${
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
              )}

              {/* ── TAB 2: AÑADIR ARTE / UPLOAD / TEXTO / SELLOS ── */}
              {studioTab === 'add' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                    <span className="text-muted-fg">
                      DESTINO:{' '}
                      <strong className="text-volt">
                        {activeSide === 'front' ? 'FRENTE' : 'ESPALDA'}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next: CustomSide = activeSide === 'front' ? 'back' : 'front';
                        setActiveSide(next);
                        setViewMode(next);
                      }}
                      className="text-muted-fg underline-offset-2 hover:text-volt hover:underline"
                    >
                      Cambiar a {activeSide === 'front' ? 'Espalda' : 'Frente'}
                    </button>
                  </div>

                  {/* Sub-tabs (Subir primero para usuarios que traen su propia idea) */}
                  <div className="grid grid-cols-4 gap-px border border-border bg-border">
                    {[
                      { id: 'upload', label: 'Tu Arte', icon: Upload },
                      { id: 'gallery', label: 'Artistas', icon: SprayCan },
                      { id: 'text', label: 'Texto', icon: Type },
                      { id: 'brand', label: 'Sellos', icon: BadgeCheck },
                    ].map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAddTab(id as AddTab)}
                        className={`flex flex-col items-center justify-center gap-1 py-2 font-mono text-[9px] font-bold uppercase tracking-wider transition-colors ${
                          addTab === id
                            ? 'bg-volt text-white'
                            : 'bg-background text-muted-fg hover:text-foreground'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>

                  {addTab === 'gallery' && (
                    <div className="space-y-3">
                      {/* Filtro por artista */}
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => setArtistFilter('ALL')}
                          className={`border px-2 py-1 font-mono text-[9px] font-bold uppercase transition-colors ${
                            artistFilter === 'ALL'
                              ? 'border-volt bg-volt text-white'
                              : 'border-border bg-background text-muted-fg hover:text-foreground'
                          }`}
                        >
                          TODOS ({artworks.length})
                        </button>
                        {artistTags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setArtistFilter(tag)}
                            className={`border px-2 py-1 font-mono text-[9px] font-bold uppercase transition-colors ${
                              artistFilter === tag
                                ? 'border-volt bg-volt text-white'
                                : 'border-border bg-background text-muted-fg hover:text-foreground'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>

                      <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1">
                        {filteredArtworks.map((work) => (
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
                            title={`Añadir "${work.title}" (+$${work.royalty_usd} regalía)`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={work.image_url}
                              alt={work.title}
                              className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                            />
                            <span className="mt-1 w-full truncate text-center font-mono text-[9px] font-bold uppercase text-volt">
                              {work.artist_tag}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="font-mono text-[10px] uppercase text-muted-fg">
                        * Cada artista incluido recibe +$5.00 USD en regalías directas.
                      </p>
                    </div>
                  )}

                  {addTab === 'upload' && (
                    <DesignUploader
                      onImageUpload={(
                        dataUrl: string,
                        fileName: string,
                        analysis: UploadedImageAnalysis
                      ) => {
                        const suggestedScale = analysis.quality === 'low' ? 45 : 100;
                        addImageLayer(dataUrl, fileName, null, {
                          x: 50,
                          y: 42,
                          scale: suggestedScale,
                        });
                      }}
                      onQuickBgRemoval={(mode: CustomBgRemoval) => {
                        if (selectedLayerId) {
                          updateLayer(selectedLayerId, {
                            bgRemoval: mode,
                            blendMode: 'normal',
                            bgTolerance: 70,
                          });
                          flashStatus(
                            mode === 'white'
                              ? 'FONDO BLANCO LIMPIADO'
                              : 'FONDO NEGRO LIMPIADO'
                          );
                        }
                      }}
                    />
                  )}

                  {addTab === 'text' && (
                    <div className="space-y-3">
                      <textarea
                        rows={2}
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        placeholder="ESCRIBE TU TEXTO O TAG..."
                        className="w-full border border-border bg-background px-3 py-2.5 font-mono text-xs text-foreground outline-none focus:border-volt"
                      />
                      <button
                        type="button"
                        onClick={addTextLayer}
                        className="w-full bg-volt py-3 font-mono text-xs font-extrabold uppercase tracking-widest text-white transition-colors hover:bg-foreground hover:text-background"
                      >
                        [ + AÑADIR TEXTO AL {activeSide === 'front' ? 'FRENTE' : 'ESPALDA'} ]
                      </button>
                    </div>
                  )}

                  {addTab === 'brand' && (
                    <div className="grid grid-cols-1 gap-2">
                      {BRAND_STAMPS.map((stamp) => (
                        <button
                          key={stamp.id}
                          type="button"
                          onClick={() =>
                            addImageLayer(stamp.imageUrl, stamp.name, null, {
                              side: stamp.defaultSide,
                              x: stamp.x,
                              y: stamp.y,
                              scale: stamp.scale,
                            })
                          }
                          className="flex items-center gap-3 border border-border bg-background p-2.5 text-left transition-colors hover:border-volt"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-border bg-card p-1.5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={stamp.imageUrl}
                              alt={stamp.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-mono text-xs font-bold uppercase text-foreground">
                              + {stamp.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-muted-fg">
                              {stamp.description}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Ideas rápidas (1 clic) para inspirar y armar bocetos rápido */}
                  <div className="border-t border-border pt-4">
                    <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                      <Wand2 className="h-3 w-3 text-volt" />
                      ¿No sabes cómo empezar? Ideas en 1 clic
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => applyStarterIdea('chest-back')}
                        className="border border-border bg-background px-2.5 py-2 text-left font-mono text-[9px] font-bold uppercase text-foreground transition-colors hover:border-volt hover:text-volt"
                      >
                        Pecho + Espalda
                        <span className="mt-0.5 block font-normal text-muted-fg">
                          Logo izq. + Arte atrás
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyStarterIdea('front-hero')}
                        className="border border-border bg-background px-2.5 py-2 text-left font-mono text-[9px] font-bold uppercase text-foreground transition-colors hover:border-volt hover:text-volt"
                      >
                        Gráfico Frontal
                        <span className="mt-0.5 block font-normal text-muted-fg">
                          Protagonista al centro
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyStarterIdea('minimal')}
                        className="border border-border bg-background px-2.5 py-2 text-left font-mono text-[9px] font-bold uppercase text-foreground transition-colors hover:border-volt hover:text-volt"
                      >
                        Minimal Pecho
                        <span className="mt-0.5 block font-normal text-muted-fg">
                          Sello limpio diario
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyStarterIdea('back-quote')}
                        className="border border-border bg-background px-2.5 py-2 text-left font-mono text-[9px] font-bold uppercase text-foreground transition-colors hover:border-volt hover:text-volt"
                      >
                        Espalda + Frase
                        <span className="mt-0.5 block font-normal text-muted-fg">
                          Nuca + Tipografía
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 3: CAPAS & AJUSTE FINO ── */}
              {studioTab === 'layers' && (
                <div className="space-y-5">
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                        <Layers className="h-3.5 w-3.5 text-volt" />
                        Capas activas ({layers.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setStudioTab('add')}
                        className="font-mono text-[10px] font-bold uppercase tracking-wider text-volt hover:underline"
                      >
                        + Añadir capa
                      </button>
                    </div>

                    {layers.length === 0 ? (
                      <div className="border border-dashed border-border bg-background/40 py-6 text-center font-mono text-[11px] uppercase text-muted-fg">
                        Aún no hay capas en la prenda.
                      </div>
                    ) : (
                      <div className="flex max-h-44 flex-col gap-1.5 overflow-y-auto pr-1">
                        {[...layers].reverse().map((layer) => {
                          const isSelected = layer.id === selectedLayerId;
                          const isHidden = layer.visible === false;
                          return (
                            <div
                              key={layer.id}
                              onClick={() => {
                                setSelectedLayerId(layer.id);
                                setActiveSide(layer.side);
                                setViewMode(layer.side);
                              }}
                              className={`flex cursor-pointer items-center justify-between gap-2 border px-2.5 py-2 transition-colors ${
                                isSelected
                                  ? 'border-volt bg-volt/10'
                                  : 'border-border bg-background hover:border-volt/50'
                              } ${isHidden ? 'opacity-50' : ''}`}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {/* Miniatura real de la capa */}
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-border bg-card">
                                  {layer.type === 'image' && layer.imageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={layer.imageUrl}
                                      alt=""
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <Type className="h-3.5 w-3.5 text-volt" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-mono text-[11px] font-bold text-foreground">
                                    {layer.label}
                                  </p>
                                  <span className="font-mono text-[9px] font-bold uppercase text-volt">
                                    {layer.side === 'front' ? 'FRENTE' : 'ESPALDA'}
                                  </span>
                                </div>
                              </div>

                              <div
                                className="flex shrink-0 items-center gap-0.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateLayer(layer.id, { visible: isHidden })
                                  }
                                  className="p-1 text-muted-fg hover:text-foreground"
                                  title={isHidden ? 'Mostrar capa' : 'Ocultar capa'}
                                >
                                  {isHidden ? (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  ) : (
                                    <Eye className="h-3.5 w-3.5" />
                                  )}
                                </button>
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
                                  onClick={() => duplicateInPlace(layer)}
                                  className="p-1 text-muted-fg hover:text-volt"
                                  title="Duplicar capa"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeLayer(layer.id)}
                                  className="p-1 text-muted-fg hover:text-volt"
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

                  {/* Controles detallados de la capa seleccionada */}
                  <div className="border-t border-border pt-4">
                    <Controls
                      layer={selectedLayer}
                      garmentFit={garmentFit}
                      onUpdateLayer={(patch, record = true) => {
                        if (selectedLayer) updateLayer(selectedLayer.id, patch, record);
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bloque de Nota del Cliente + Resumen de Precio y Acciones */}
          <div className="space-y-4 border border-border-strong bg-surface p-5">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                Nota de tu idea para el taller (opcional)
              </label>
              <input
                type="text"
                value={workshopNote}
                onChange={(e) => setWorkshopNote(e.target.value)}
                placeholder="Ej. Quiero el estampado desgastado o bien centrado..."
                maxLength={120}
                className="w-full border border-border bg-background px-3 py-2 font-mono text-[11px] text-foreground placeholder:text-muted-fg outline-none focus:border-volt"
              />
            </div>

            <div className="space-y-1.5 border-t border-border pt-3 font-mono text-xs">
              <div className="flex justify-between text-muted-fg">
                <span>
                  {pricing.fitCfg.name} ({pricing.fitCfg.badge}) · Talla {selectedSize}
                </span>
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
              <div className="flex justify-between border-t border-border pt-2.5 text-base font-black text-foreground">
                <span>TOTAL</span>
                <span className="text-volt">${pricing.total.toFixed(2)} USD</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={pricing.activeCount === 0 || isExporting}
              className={`w-full py-4 font-mono text-xs font-extrabold uppercase tracking-[0.12em] transition-colors ${
                pricing.activeCount > 0 && !isExporting
                  ? 'bg-volt text-white hover:bg-foreground hover:text-background'
                  : 'cursor-not-allowed border border-border bg-background text-muted-fg'
              }`}
            >
              {isExporting
                ? '[ RENDERIZANDO PRENDA... ]'
                : pricing.activeCount > 0
                  ? `[ AGREGAR AL ARSENAL ($${pricing.total.toFixed(2)}) >>> ]`
                  : '[ AÑADE AL MENOS UNA CAPA ]'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadSidePng}
                disabled={pricing.activeCount === 0 || isExporting}
                className="flex items-center justify-center gap-2 border border-border-strong bg-background px-3 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors hover:border-volt hover:text-volt disabled:cursor-not-allowed disabled:opacity-40"
                title="Descargar vista actual en alta resolución"
              >
                <Download className="h-3.5 w-3.5" />
                PNG ({activeSide === 'front' ? 'Frente' : 'Espalda'})
              </button>

              <button
                type="button"
                onClick={handleDownloadSpecSheet}
                disabled={pricing.activeCount === 0 || isExporting}
                className="flex items-center justify-center gap-2 border border-border-strong bg-background px-3 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors hover:border-volt hover:text-volt disabled:cursor-not-allowed disabled:opacity-40"
                title="Descargar Ficha Técnica completa (Frente + Espalda)"
              >
                <FileImage className="h-3.5 w-3.5 text-volt" />
                Ficha Dual PNG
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
