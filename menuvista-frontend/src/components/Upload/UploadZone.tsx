import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, AlertCircle } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
}

const ACCEPTED_MIME = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
};

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (aligné avec le backend)

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect }) => {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setError(null);
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect],
  );

  const onDropRejected = useCallback(() => {
    setError('Fichier invalide. Accepté : JPEG, PNG · Max 5 Mo.');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    accept: ACCEPTED_MIME,
    maxSize: MAX_SIZE_BYTES,
    multiple: false,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? 'var(--color-orange-vif)' : 'var(--color-gris-doux)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '2.5rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          backgroundColor: isDragActive ? 'var(--color-orange-clair)' : 'var(--color-gris-clair)',
          outline: 'none',
        }}
      >
        <input {...getInputProps()} />

        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: isDragActive ? 'var(--color-orange-vif)' : 'var(--color-gris-doux)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
        >
          <Upload
            size={24}
            color={isDragActive ? '#fff' : 'var(--color-texte-secondaire)'}
            strokeWidth={2}
          />
        </div>

        <div style={{ textAlign: 'center' }}>
          <p
            style={{
              fontWeight: 600,
              color: isDragActive ? 'var(--color-orange-vif)' : 'var(--color-texte-principal)',
              marginBottom: '0.25rem',
              fontSize: '0.95rem',
              transition: 'color 0.2s ease',
            }}
          >
            {isDragActive ? 'Déposez le fichier ici…' : 'Glissez-déposez votre menu'}
          </p>
          <p style={{ fontSize: '0.82rem', color: 'var(--color-texte-secondaire)' }}>
            ou <strong style={{ color: 'var(--color-orange-vif)' }}>cliquez pour parcourir</strong>
            {' '}— JPEG, PNG · max 5 Mo
          </p>
        </div>
      </div>

      {error && (
        <div
          style={{
            marginTop: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--color-erreur)',
            fontSize: '0.85rem',
          }}
        >
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
