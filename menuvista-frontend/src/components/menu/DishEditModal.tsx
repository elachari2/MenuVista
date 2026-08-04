import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, AlertCircle } from 'lucide-react';
import type { PlatPreview } from '../../types/upload';

interface DishEditModalProps {
  plat: PlatPreview | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (platId: string, updatedData: { nom: string; description: string; prix: number | null; tags: string[] }) => Promise<void>;
  devise: string;
}

const ALL_AVAILABLE_TAGS = [
  'Végétarien',
  'Végétalien',
  'Sans Gluten',
  'Halal',
  'Épicé',
  'Plat Chaud',
  'Plat Froid',
  'Fait Maison',
  'Chef Special',
  'Fruits de Mer',
  'Viande',
];

export const DishEditModal: React.FC<DishEditModalProps> = ({
  plat,
  isOpen,
  onClose,
  onSave,
  devise,
}) => {
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [prixInput, setPrixInput] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (plat) {
      setNom(plat.nom || '');
      setDescription(plat.description || '');
      setPrixInput(plat.prix !== null && plat.prix !== undefined ? String(plat.prix) : '');
      setSelectedTags(plat.tags || []);
      setError(null);
    }
  }, [plat]);

  if (!isOpen || !plat) return null;

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) {
      setError('Le nom du plat est obligatoire.');
      return;
    }

    let parsedPrix: number | null = null;
    if (prixInput.trim() !== '') {
      const num = parseFloat(prixInput.replace(',', '.'));
      if (isNaN(num) || num < 0) {
        setError('Veuillez saisir un prix valide (nombre positif).');
        return;
      }
      parsedPrix = num;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSave(plat.id, {
        nom: nom.trim(),
        description: description.trim(),
        prix: parsedPrix,
        tags: selectedTags,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Erreur lors de la sauvegarde du plat.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem',
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="card-clean"
          style={{
            maxWidth: '520px',
            width: '100%',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-card)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
          }}
        >
          {/* Modal Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-texte-principal)' }}>
              Modifier le plat
            </h3>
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
              <X size={18} />
            </button>
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--color-erreur-bg)',
                border: '1px solid var(--color-erreur)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--color-erreur)',
                fontSize: '0.8rem',
              }}
            >
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Nom */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--color-texte-principal)',
                  marginBottom: '0.35rem',
                }}
              >
                Nom du plat *
              </label>
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-gris-doux)',
                  fontSize: '0.88rem',
                  fontFamily: 'var(--font-sans)',
                }}
              />
            </div>

            {/* Description */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--color-texte-principal)',
                  marginBottom: '0.35rem',
                }}
              >
                Description appétissante
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-gris-doux)',
                  fontSize: '0.85rem',
                  fontFamily: 'var(--font-sans)',
                  resize: 'vertical',
                }}
              />
            </div>

            {/* Prix */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--color-texte-principal)',
                  marginBottom: '0.35rem',
                }}
              >
                Prix ({devise})
              </label>
              <input
                type="text"
                placeholder="Ex: 85.00"
                value={prixInput}
                onChange={(e) => setPrixInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-gris-doux)',
                  fontSize: '0.88rem',
                  fontFamily: 'var(--font-sans)',
                }}
              />
            </div>

            {/* Tags selection */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--color-texte-principal)',
                  marginBottom: '0.35rem',
                }}
              >
                Tags du plat
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {ALL_AVAILABLE_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleToggleTag(tag)}
                      style={{
                        padding: '0.25rem 0.55rem',
                        borderRadius: '999px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        border: isSelected
                          ? '1.5px solid var(--color-orange-vif)'
                          : '1px solid var(--color-gris-doux)',
                        backgroundColor: isSelected
                          ? 'var(--color-orange-clair)'
                          : 'var(--color-blanc-pur)',
                        color: isSelected
                          ? 'var(--color-orange-fonce)'
                          : 'var(--color-texte-secondaire)',
                      }}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                style={{
                  padding: '0.55rem 1.1rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-gris-doux)',
                  backgroundColor: 'transparent',
                  color: 'var(--color-texte-secondaire)',
                  fontWeight: 600,
                  fontSize: '0.83rem',
                  cursor: 'pointer',
                }}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.55rem 1.25rem',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  backgroundColor: 'var(--color-orange-vif)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.83rem',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-button)',
                }}
              >
                <Save size={15} />
                {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
