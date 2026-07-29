import React from 'react';

interface OcrTextDisplayProps {
  text: string | null;
}

export const OcrTextDisplay: React.FC<OcrTextDisplayProps> = ({ text }) => {
  return (
    <div style={{ width: '100%' }}>
      <p
        style={{
          fontSize: '0.85rem',
          fontWeight: 600,
          color: 'var(--color-texte-secondaire)',
          marginBottom: '0.5rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        Texte extrait par OCR :
      </p>
      <pre
        style={{
          backgroundColor: 'var(--color-gris-clair)',
          border: '1px solid var(--color-gris-doux)',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem',
          fontSize: '0.925rem',
          color: 'var(--color-texte-principal)',
          fontFamily: 'var(--font-mono)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          maxHeight: '380px',
          overflowY: 'auto',
          lineHeight: '1.6',
        }}
      >
        {text || 'Aucun texte n\'a pu être extrait.'}
      </pre>
    </div>
  );
};
