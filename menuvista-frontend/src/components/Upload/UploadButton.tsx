import React from 'react';
import { Loader2, ArrowRight } from 'lucide-react';

interface UploadButtonProps {
  onClick: () => void;
  disabled: boolean;
  isLoading: boolean;
}

export const UploadButton: React.FC<UploadButtonProps> = ({ onClick, disabled, isLoading }) => {
  const isDisabled = disabled || isLoading;

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      style={{
        width: '100%',
        padding: '0.875rem 1.5rem',
        backgroundColor: isDisabled ? 'var(--color-gris-doux)' : 'var(--color-orange-vif)',
        color: isDisabled ? 'var(--color-texte-secondaire)' : '#fff',
        border: 'none',
        borderRadius: 'var(--radius-md)',
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        fontSize: '1rem',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        transition: 'all 0.2s ease',
        boxShadow: isDisabled ? 'none' : 'var(--shadow-button)',
        letterSpacing: '0.01em',
      }}
    >
      {isLoading ? (
        <>
          <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
          Traitement OCR en cours…
        </>
      ) : (
        <>
          Analyser le menu
          <ArrowRight size={18} />
        </>
      )}
    </button>
  );
};
