import React from 'react';
import { Search, X, Globe, Filter, Tag, ArrowUpDown } from 'lucide-react';
import type { Lang } from './PlatCard';

interface MenuSearchBarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeTag: string | null;
  onTagChange: (tag: string | null) => void;
  availableTags: string[];
  sortBy: 'default' | 'price_asc' | 'price_desc' | 'name_asc';
  onSortChange: (sort: 'default' | 'price_asc' | 'price_desc' | 'name_asc') => void;
}

const LANG_LABELS: Record<Lang, string> = { fr: '🇫🇷 FR', ar: '🇸🇦 AR', en: '🇬🇧 EN' };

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

export const MenuSearchBar: React.FC<MenuSearchBarProps> = ({
  lang,
  onLangChange,
  searchQuery,
  onSearchChange,
  activeTag,
  onTagChange,
  availableTags,
  sortBy,
  onSortChange,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        backgroundColor: 'var(--color-blanc-pur)',
        border: '1px solid var(--color-gris-doux)',
        borderRadius: 'var(--radius-md)',
        padding: '1rem 1.15rem',
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      {/* Row 1: Search bar + Sort select */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search
            size={16}
            color="var(--color-texte-secondaire)"
            style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Rechercher un plat ou un ingrédient..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem 2.2rem 0.5rem 2.2rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-gris-doux)',
              fontSize: '0.83rem',
              fontFamily: 'var(--font-sans)',
              outline: 'none',
              transition: 'border-color 0.15s ease',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              style={{
                position: 'absolute',
                right: '0.6rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-texte-secondaire)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Sort select */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowUpDown size={14} color="var(--color-texte-secondaire)" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as any)}
            style={{
              padding: '0.48rem 0.65rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-gris-doux)',
              fontSize: '0.78rem',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
              color: 'var(--color-texte-principal)',
              backgroundColor: 'var(--color-blanc-pur)',
              cursor: 'pointer',
            }}
          >
            <option value="default">Tri par défaut</option>
            <option value="price_asc">Prix : croissant</option>
            <option value="price_desc">Prix : décroissant</option>
            <option value="name_asc">Nom : A-Z</option>
          </select>
        </div>
      </div>

      {/* Row 2: Languages + Tags */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        {/* Language selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Globe size={14} color="var(--color-texte-secondaire)" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-texte-secondaire)', marginRight: '0.2rem' }}>
            Langue :
          </span>
          {(['fr', 'ar', 'en'] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onLangChange(l)}
              style={{
                padding: '0.25rem 0.65rem',
                borderRadius: '999px',
                border: `1.5px solid ${lang === l ? 'var(--color-orange-vif)' : 'var(--color-gris-doux)'}`,
                backgroundColor: lang === l ? 'var(--color-orange-clair)' : 'transparent',
                color: lang === l ? 'var(--color-orange-fonce)' : 'var(--color-texte-secondaire)',
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                fontSize: '0.73rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>

        {/* Tags filter pills */}
        {availableTags.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
            <Filter size={13} color="var(--color-texte-secondaire)" />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--color-texte-secondaire)' }}>Tags :</span>
            <button
              type="button"
              onClick={() => onTagChange(null)}
              style={{
                padding: '0.2rem 0.55rem',
                borderRadius: '999px',
                border: `1.5px solid ${activeTag === null ? 'var(--color-texte-principal)' : 'var(--color-gris-doux)'}`,
                backgroundColor: activeTag === null ? 'var(--color-texte-principal)' : 'transparent',
                color: activeTag === null ? '#fff' : 'var(--color-texte-secondaire)',
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                fontSize: '0.68rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Tous
            </button>
            {availableTags.map((tag) => {
              const colors = TAG_COLORS[tag] ?? { bg: 'var(--color-orange-clair)', color: 'var(--color-orange-fonce)' };
              const isActive = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagChange(isActive ? null : tag)}
                  style={{
                    padding: '0.2rem 0.55rem',
                    borderRadius: '999px',
                    border: `1.5px solid ${isActive ? colors.color : 'var(--color-gris-doux)'}`,
                    backgroundColor: isActive ? colors.bg : 'transparent',
                    color: isActive ? colors.color : 'var(--color-texte-secondaire)',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: '0.68rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                  }}
                >
                  <Tag size={9} />
                  {tag}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
