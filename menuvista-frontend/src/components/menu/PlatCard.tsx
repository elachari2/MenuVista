import React from 'react';
import { motion } from 'framer-motion';
import { Tag, AlertTriangle, Shield, Plus, Pencil } from 'lucide-react';
import type { PlatPreview, TraductionMultilingue } from '../../types/upload';

export type Lang = 'fr' | 'ar' | 'en';

interface PlatCardProps {
  plat: PlatPreview;
  lang: Lang;
  devise: string;
  isAdminMode: boolean;
  systemAllergens: string[];
  onToggleAllergen: (platId: string, allergen: string) => void;
  onEditPlat?: (plat: PlatPreview) => void;
}

const TAG_COLORS: Record<string, { bg: string; color: string }> = {
  'Végétarien': { bg: '#E8F8F0', color: '#27AE60' },
  'Végétalien': { bg: '#D4EFDF', color: '#1E8449' },
  'Sans Gluten': { bg: '#EBF5FB', color: '#2E86C1' },
  Halal: { bg: '#FEF9E7', color: '#B7950B' },
  'Épicé': { bg: '#FDEDEC', color: '#E74C3C' },
  'Plat Chaud': { bg: '#FEF5E7', color: '#E67E22' },
  'Plat Froid': { bg: '#EBF5FB', color: '#2980B9' },
  'Fait Maison': { bg: '#F5EEF8', color: '#8E44AD' },
  'Chef Special': { bg: '#FFF0E8', color: '#FF6B35' },
  'Fruits de Mer': { bg: '#EAF2FF', color: '#2471A3' },
  Viande: { bg: '#FDEDEC', color: '#C0392B' },
};

function getLabel(val: string | TraductionMultilingue | undefined, lang: Lang): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return val[lang] ?? val.fr ?? val.en ?? val.ar ?? '';
}

export const PlatCard: React.FC<PlatCardProps> = React.memo(({
  plat,
  lang,
  devise,
  isAdminMode,
  systemAllergens,
  onToggleAllergen,
  onEditPlat,
}) => {
  const isRTL = lang === 'ar';
  const nomLabel = getLabel(plat.nom_multilingue ?? plat.nom, lang);
  const descLabel = getLabel(plat.description_multilingue ?? plat.description, lang);
  const allergenesActifs = (plat.allergenes ?? []).filter((a) => a && a !== 'Aucun connu');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="card-clean"
      style={{
        padding: '1rem 1.15rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.55rem',
        direction: isRTL ? 'rtl' : 'ltr',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {/* Header: Nom + Prix + Edit */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span
            style={{
              fontWeight: 700,
              fontSize: '0.98rem',
              color: 'var(--color-texte-principal)',
              unicodeBidi: 'plaintext',
              textAlign: isRTL ? 'right' : 'left',
              wordBreak: 'break-word',
            }}
          >
            {nomLabel}
          </span>
          {onEditPlat && (
            <button
              type="button"
              onClick={() => onEditPlat(plat)}
              aria-label={`Modifier le plat ${nomLabel}`}
              title="Modifier ce plat"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-texte-secondaire)',
                cursor: 'pointer',
                padding: '0.2rem',
                borderRadius: 'var(--radius-sm)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'color 0.15s ease, background-color 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-orange-vif)';
                e.currentTarget.style.backgroundColor = 'var(--color-orange-clair)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-texte-secondaire)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <Pencil size={13} />
            </button>
          )}
        </div>

        {plat.prix !== null && plat.prix !== undefined ? (
          <span
            style={{
              fontWeight: 700,
              fontSize: '0.92rem',
              color: 'var(--color-orange-vif)',
              whiteSpace: 'nowrap',
              backgroundColor: 'var(--color-orange-clair)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.18rem 0.6rem',
              border: '1px solid rgba(255, 107, 53, 0.15)',
            }}
          >
            {Number(plat.prix).toFixed(2)} {devise}
          </span>
        ) : (
          <span
            style={{
              fontSize: '0.72rem',
              color: '#636E72',
              backgroundColor: '#F8F9FA',
              border: '1px dashed #CED4DA',
              borderRadius: 'var(--radius-sm)',
              padding: '0.15rem 0.5rem',
              whiteSpace: 'nowrap',
              fontWeight: 500,
            }}
          >
            Prix selon option / Sur demande
          </span>
        )}
      </div>

      {/* Description */}
      {descLabel && (
        <p
          style={{
            fontSize: '0.83rem',
            color: 'var(--color-texte-secondaire)',
            margin: 0,
            fontStyle: 'italic',
            lineHeight: 1.55,
            unicodeBidi: 'plaintext',
            textAlign: isRTL ? 'right' : 'left',
          }}
        >
          {descLabel}
        </p>
      )}

      {/* Tags */}
      {(plat.tags ?? []).length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
          {(plat.tags ?? []).map((tag) => {
            const colors = TAG_COLORS[tag] ?? { bg: 'var(--color-orange-clair)', color: 'var(--color-orange-fonce)' };
            return (
              <span
                key={tag}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  backgroundColor: colors.bg,
                  color: colors.color,
                  borderRadius: '999px',
                  padding: '0.2rem 0.55rem',
                }}
              >
                <Tag size={9} />
                {tag}
              </span>
            );
          })}
        </div>
      )}

      {/* Normal Mode: Allergen Badges */}
      {!isAdminMode && allergenesActifs.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.2rem' }}>
          {allergenesActifs.map((a) => (
            <span
              key={a}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.68rem',
                fontWeight: 600,
                backgroundColor: '#FEF5E7',
                color: '#E67E22',
                borderRadius: '999px',
                padding: '0.2rem 0.55rem',
                border: '1px solid #F5CBA7',
              }}
            >
              <AlertTriangle size={10} />
              {a}
            </span>
          ))}
        </div>
      )}

      {/* Admin Mode: Interactive Allergen Assignment */}
      {isAdminMode && (
        <div
          style={{
            marginTop: '0.4rem',
            padding: '0.6rem 0.75rem',
            backgroundColor: '#FFFBF5',
            border: '1px solid #FDEBD0',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#D35400', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Shield size={12} /> Affectation des allergènes :
            </span>
            <span style={{ fontSize: '0.65rem', color: 'var(--color-texte-secondaire)' }}>
              Cliquez pour ajouter/retirer
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {systemAllergens.map((alg) => {
              const isAssigned = (plat.allergenes ?? []).includes(alg);
              return (
                <button
                  key={alg}
                  type="button"
                  onClick={() => onToggleAllergen(plat.id, alg)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '999px',
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    border: isAssigned ? '1.5px solid #E67E22' : '1px solid var(--color-gris-doux)',
                    backgroundColor: isAssigned ? '#FEF5E7' : 'var(--color-blanc-pur)',
                    color: isAssigned ? '#D35400' : 'var(--color-texte-secondaire)',
                  }}
                >
                  {isAssigned ? <AlertTriangle size={10} color="#E67E22" /> : <Plus size={10} />}
                  {alg}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
});

PlatCard.displayName = 'PlatCard';
