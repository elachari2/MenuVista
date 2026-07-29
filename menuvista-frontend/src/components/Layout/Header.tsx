import React from 'react';
import { Utensils } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header
      style={{
        backgroundColor: 'var(--color-blanc-pur)',
        borderBottom: '1px solid var(--color-gris-doux)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '1rem 2rem',
        boxShadow: 'var(--shadow-subtle)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              backgroundColor: 'var(--color-orange-clair)',
              color: 'var(--color-orange-vif)',
              padding: '0.6rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255, 107, 53, 0.2)',
            }}
          >
            <Utensils size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1
                style={{
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  color: 'var(--color-orange-vif)',
                  letterSpacing: '-0.02em',
                }}
              >
                MenuVista
              </h1>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--color-texte-secondaire)' }}>
              Digitalisation intelligente des menus
            </p>
          </div>
        </div>

        {/* GitHub Nav */}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-gris-clair)',
            color: 'var(--color-texte-principal)',
            textDecoration: 'none',
            fontSize: '0.875rem',
            fontWeight: 500,
            border: '1px solid var(--color-gris-doux)',
            transition: 'all 0.2s ease',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path>
            <path d="M9 18c-4.51 2-5-2-7-2"></path>
          </svg>
          <span>GitHub</span>
        </a>
      </div>
    </header>
  );
};
