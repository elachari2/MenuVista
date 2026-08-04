import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PlatCard } from './PlatCard';
import type { Lang } from './PlatCard';
import type { CategoriePreview, PlatPreview, TraductionMultilingue } from '../../types/upload';

interface CategorieSectionProps {
  categorie: CategoriePreview;
  lang: Lang;
  devise: string;
  searchQuery: string;
  activeTag: string | null;
  sortBy: 'default' | 'price_asc' | 'price_desc' | 'name_asc';
  isAdminMode: boolean;
  systemAllergens: string[];
  onToggleAllergen: (platId: string, allergen: string) => void;
  onEditPlat?: (plat: PlatPreview) => void;
}

function getLabel(val: string | TraductionMultilingue | undefined, lang: Lang): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return val[lang] ?? val.fr ?? val.en ?? val.ar ?? '';
}

export const CategorieSection: React.FC<CategorieSectionProps> = ({
  categorie,
  lang,
  devise,
  searchQuery,
  activeTag,
  sortBy,
  isAdminMode,
  systemAllergens,
  onToggleAllergen,
  onEditPlat,
}) => {
  const [open, setOpen] = useState(true);
  const isRTL = lang === 'ar';

  // Search & Filter plats
  let filteredPlats = categorie.plats.filter((plat) => {
    const nom = getLabel(plat.nom_multilingue ?? plat.nom, lang).toLowerCase();
    const desc = getLabel(plat.description_multilingue ?? plat.description, lang).toLowerCase();
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch = !query || nom.includes(query) || desc.includes(query);
    const matchesTag = !activeTag || (plat.tags ?? []).includes(activeTag);

    return matchesSearch && matchesTag;
  });

  // Sort plats
  if (sortBy === 'price_asc') {
    filteredPlats = [...filteredPlats].sort((a, b) => (a.prix ?? 0) - (b.prix ?? 0));
  } else if (sortBy === 'price_desc') {
    filteredPlats = [...filteredPlats].sort((a, b) => (b.prix ?? 0) - (a.prix ?? 0));
  } else if (sortBy === 'name_asc') {
    filteredPlats = [...filteredPlats].sort((a, b) => {
      const nameA = getLabel(a.nom_multilingue ?? a.nom, lang);
      const nameB = getLabel(b.nom_multilingue ?? b.nom, lang);
      return nameA.localeCompare(nameB);
    });
  }

  if (filteredPlats.length === 0) return null;

  return (
    <div
      className="card-clean"
      style={{
        overflow: 'hidden',
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          width: '100%',
          padding: '0.95rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'var(--color-blanc-pur)',
          border: 'none',
          cursor: 'pointer',
          fontFamily: 'var(--font-sans)',
          direction: isRTL ? 'rtl' : 'ltr',
          borderBottom: open ? '1px solid var(--color-gris-doux)' : 'none',
          gap: '0.75rem',
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: '0.98rem',
            color: 'var(--color-texte-principal)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            flex: 1,
            textAlign: isRTL ? 'right' : 'left',
            unicodeBidi: 'plaintext',
            wordBreak: 'break-word',
          }}
        >
          {getLabel(categorie.nom_multilingue ?? categorie.nom, lang)}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexShrink: 0 }}>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 600,
              backgroundColor: 'var(--color-orange-clair)',
              color: 'var(--color-orange-fonce)',
              borderRadius: '999px',
              padding: '0.18rem 0.6rem',
            }}
          >
            {filteredPlats.length} plat{filteredPlats.length > 1 ? 's' : ''}
          </span>
          {open ? <ChevronUp size={16} color="var(--color-texte-secondaire)" /> : <ChevronDown size={16} color="var(--color-texte-secondaire)" />}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            style={{ overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '0.95rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
                backgroundColor: 'var(--color-gris-clair)',
              }}
            >
              {filteredPlats.map((plat) => (
                <PlatCard
                  key={plat.id}
                  plat={plat}
                  lang={lang}
                  devise={devise}
                  isAdminMode={isAdminMode}
                  systemAllergens={systemAllergens}
                  onToggleAllergen={onToggleAllergen}
                  onEditPlat={onEditPlat}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
