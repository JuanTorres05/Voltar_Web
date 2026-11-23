'use client';

import { useState, useRef } from 'react';
import { UploadCloud, X } from 'lucide-react';

interface DesignUploaderProps {
  onImageUpload: (dataUrl: string, fileName: string) => void;
}

const ALLOWED_TYPES = ['image/png', 'image/svg+xml', 'image/jpeg', 'image/webp'];
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

export default function DesignUploader({ onImageUpload }: DesignUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>('');
  const [lastFileName, setLastFileName] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('FORMATOS PERMITIDOS: PNG, SVG, JPG O WEBP.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('EL ARCHIVO EXCEDE EL LÍMITE DE 8MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLastFileName(file.name);
        onImageUpload(reader.result, file.name);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setError('ERROR LEYENDO EL ARCHIVO LOCAL.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full space-y-3">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`group flex cursor-pointer flex-col items-center justify-center border-2 border-dashed p-6 text-center transition-all ${
          isDragging
            ? 'border-volt bg-volt/10'
            : 'border-border hover:border-volt hover:bg-background/60'
        }`}
      >
        <UploadCloud
          className={`mb-3 h-9 w-9 transition-colors ${
            isDragging ? 'text-volt' : 'text-muted-fg group-hover:text-volt'
          }`}
        />
        <p className="text-xs font-bold uppercase tracking-widest text-foreground">
          Arrastra o selecciona tu imagen
        </p>
        <p className="mt-1.5 font-mono text-[10px] uppercase text-muted-fg">
          PNG (recomendado), SVG, JPG o WEBP · Máx 8MB
        </p>
      </div>

      {lastFileName && !error && (
        <div className="flex items-center justify-between border border-volt/30 bg-background px-3 py-2">
          <span className="truncate font-mono text-[11px] font-bold text-volt">
            + Capa añadida: {lastFileName}
          </span>
          <button
            type="button"
            onClick={() => setLastFileName('')}
            className="text-muted-fg hover:text-foreground"
            title="Ocultar aviso"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="border border-red-brand/40 bg-red-brand/10 p-3 font-mono text-[11px] font-bold uppercase tracking-wider text-red-brand">
          {error}
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".png,.svg,.jpg,.jpeg,.webp"
        onChange={handleChange}
      />
    </div>
  );
}
