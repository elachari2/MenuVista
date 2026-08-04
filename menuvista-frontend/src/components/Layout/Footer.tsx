import React from 'react';

export const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        backgroundColor: 'var(--color-gris-clair)',
        borderTop: '1px solid var(--color-gris-doux)',
        padding: '1.25rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <p
        style={{
          fontSize: '0.8rem',
          color: 'var(--color-texte-secondaire)',
          margin: 0,
        }}
      >
        © {year}{' '}
        <span style={{ fontWeight: 600, color: 'var(--color-texte-principal)' }}>MenuVista</span>
        {' '}— Numérisation intelligente de menus par OCR &amp; IA
      </p>
    </footer>
  );
};
