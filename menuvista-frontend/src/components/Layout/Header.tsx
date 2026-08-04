import React from 'react';
import { UtensilsCrossed } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header
      style={{
        backgroundColor: 'var(--color-blanc-pur)',
        borderBottom: '1px solid var(--color-gris-doux)',
        padding: '1rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: 'var(--shadow-subtle)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            backgroundColor: 'var(--color-orange-vif)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-button)',
          }}
        >
          <UtensilsCrossed size={20} color="#fff" strokeWidth={2.5} />
        </div>
        <span
          style={{
            fontWeight: 700,
            fontSize: '1.2rem',
            color: 'var(--color-texte-principal)',
            letterSpacing: '-0.02em',
          }}
        >
          Menu<span style={{ color: 'var(--color-orange-vif)' }}>Vista</span>
        </span>
      </div>

      <span
        style={{
          fontSize: '0.75rem',
          fontWeight: 500,
          color: 'var(--color-texte-secondaire)',
          backgroundColor: 'var(--color-gris-clair)',
          border: '1px solid var(--color-gris-doux)',
          borderRadius: '999px',
          padding: '0.25rem 0.75rem',
          letterSpacing: '0.02em',
        }}
      >
        Votre menu digitalisé en un instant
      </span>
    </header>
  );
};
