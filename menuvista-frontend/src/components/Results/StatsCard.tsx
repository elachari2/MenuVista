import React from 'react';

interface StatsCardProps {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
}

export const StatsCard: React.FC<StatsCardProps> = ({ label, value, icon }) => {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-blanc-pur)',
        border: '1px solid var(--color-gris-doux)',
        borderRadius: 'var(--radius-md)',
        padding: '1.1rem 1.25rem',
        boxShadow: 'var(--shadow-subtle)',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
      }}
    >
      {icon && (
        <div
          style={{
            padding: '0.6rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--color-orange-clair)',
            color: 'var(--color-orange-vif)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </div>
      )}
      <div>
        <p
          style={{
            fontSize: '0.8rem',
            color: 'var(--color-texte-secondaire)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            fontWeight: 600,
          }}
        >
          {label}
        </p>
        <p
          style={{
            fontSize: '1.4rem',
            fontWeight: 700,
            color: 'var(--color-orange-vif)',
            lineHeight: 1.2,
          }}
        >
          {value}
        </p>
      </div>
    </div>
  );
};
