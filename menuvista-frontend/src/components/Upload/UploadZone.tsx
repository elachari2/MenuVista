import React, { useState, useRef } from 'react';
import { Utensils, AlertCircle } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect }) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_SIZE_MB = 5;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/jpg'];

  const validateAndSelect = (file: File) => {
    setErrorMsg(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Format non accepté. Veuillez sélectionner une image JPG ou PNG.');
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setErrorMsg(`La taille maximale autorisée est de ${MAX_SIZE_MB} Mo.`);
      return;
    }
    onFileSelect(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${dragActive ? 'var(--color-orange-vif)' : 'var(--color-orange-vif)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '3rem 2rem',
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: dragActive ? 'var(--color-orange-clair)' : 'var(--color-blanc-pur)',
          boxShadow: 'var(--shadow-subtle)',
          transition: 'all 0.25s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/jpg"
          onChange={(e) => e.target.files?.[0] && validateAndSelect(e.target.files[0])}
          style={{ display: 'none' }}
        />

        {/* Assiette/Couverts SVG Icon */}
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-orange-clair)',
            color: 'var(--color-orange-vif)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(255, 107, 53, 0.25)',
          }}
        >
          <Utensils size={32} />
        </div>

        <div>
          <p
            style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              color: 'var(--color-texte-principal)',
              marginBottom: '0.35rem',
            }}
          >
            Glissez votre photo de menu ici
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-texte-secondaire)' }}>
            JPG, PNG — Max 5 Mo
          </p>
        </div>
      </div>

      {errorMsg && (
        <div
          style={{
            marginTop: '1rem',
            padding: '0.75rem 1rem',
            backgroundColor: 'var(--color-erreur-bg)',
            border: '1px solid var(--color-erreur)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-erreur)',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
