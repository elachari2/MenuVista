import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { getOriginalImageUrl } from '../../services/api';

interface OriginalImageModalProps {
  imagePath: string | null | undefined;
  isOpen: boolean;
  onClose: () => void;
}

export const OriginalImageModal: React.FC<OriginalImageModalProps> = ({
  imagePath,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !imagePath) return null;

  const fullUrl = getOriginalImageUrl(imagePath);

  return (
    <AnimatePresence>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem',
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: '900px',
            maxHeight: '90vh',
            width: '100%',
            backgroundColor: 'var(--color-blanc-pur)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '1rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--color-gris-doux)',
              backgroundColor: 'var(--color-blanc-pur)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ImageIcon size={18} color="var(--color-orange-vif)" />
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--color-texte-principal)' }}>
                Photo du menu original d'origine
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {fullUrl && (
                <a
                  href={fullUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.78rem',
                    color: 'var(--color-orange-vif)',
                    textDecoration: 'none',
                    fontWeight: 600,
                    marginRight: '0.5rem',
                  }}
                >
                  Ouvrir dans un onglet <ExternalLink size={13} />
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-texte-secondaire)',
                  padding: '0.2rem',
                }}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Image container */}
          <div
            style={{
              flex: 1,
              overflow: 'auto',
              padding: '1rem',
              backgroundColor: '#1E1A18',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {fullUrl ? (
              <img
                src={fullUrl}
                alt="Photo du menu papier original"
                style={{
                  maxWidth: '100%',
                  maxHeight: '75vh',
                  objectFit: 'contain',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)',
                }}
              />
            ) : (
              <div style={{ color: '#fff', fontSize: '0.9rem' }}>Image indisponible</div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
