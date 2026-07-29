import React from 'react';
import { X, Image as ImageIcon } from 'lucide-react';

interface FilePreviewProps {
  file: File;
  onRemove: () => void;
}

export const FilePreview: React.FC<FilePreviewProps> = ({ file, onRemove }) => {
  const imageUrl = URL.createObjectURL(file);

  return (
    <div
      style={{
        backgroundColor: 'var(--color-blanc-pur)',
        border: '1px solid var(--color-gris-doux)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.25rem',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem',
        position: 'relative',
      }}
    >
      <button
        onClick={onRemove}
        title="Retirer le fichier"
        style={{
          position: 'absolute',
          top: '0.75rem',
          right: '0.75rem',
          backgroundColor: 'var(--color-gris-clair)',
          border: '1px solid var(--color-gris-doux)',
          color: 'var(--color-texte-secondaire)',
          borderRadius: '50%',
          width: '32px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        <X size={16} />
      </button>

      <div
        style={{
          width: '120px',
          height: '120px',
          borderRadius: 'var(--radius-md)',
          border: '2px solid var(--color-orange-vif)',
          overflow: 'hidden',
          backgroundColor: 'var(--color-gris-clair)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src={imageUrl}
          alt={file.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            marginBottom: '0.2rem',
          }}
        >
          <ImageIcon size={16} color="var(--color-orange-vif)" />
          <span
            style={{
              fontWeight: 600,
              fontSize: '0.95rem',
              color: 'var(--color-texte-principal)',
              maxWidth: '240px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {file.name}
          </span>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--color-texte-secondaire)' }}>
          {(file.size / (1024 * 1024)).toFixed(2)} Mo
        </p>
      </div>
    </div>
  );
};
