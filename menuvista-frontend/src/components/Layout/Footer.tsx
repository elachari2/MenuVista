import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--color-blanc-pur)',
        borderTop: '2px solid var(--color-orange-vif)',
        padding: '1.75rem 1rem',
        textAlign: 'center',
        marginTop: 'auto',
      }}
    >
      <p
        style={{
          fontSize: '0.875rem',
          color: 'var(--color-texte-secondaire)',
          fontWeight: 500,
        }}
      >
        Conçu avec passion pour les restaurateurs — <span style={{ color: 'var(--color-orange-vif)', fontWeight: 600 }}>MenuVista</span>
      </p>
    </footer>
  );
};
