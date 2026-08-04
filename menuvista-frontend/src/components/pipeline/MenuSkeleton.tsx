import React from 'react';
import { motion } from 'framer-motion';

export const MenuSkeleton: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      {/* Skeleton header bar */}
      <div
        className="card-clean pulse-animation"
        style={{
          height: '60px',
          backgroundColor: 'var(--color-gris-clair)',
          borderRadius: 'var(--radius-md)',
        }}
      />

      {/* Skeleton search bar */}
      <div
        className="card-clean pulse-animation"
        style={{
          height: '75px',
          backgroundColor: 'var(--color-gris-clair)',
          borderRadius: 'var(--radius-md)',
        }}
      />

      {/* Skeleton categories */}
      {[1, 2, 3].map((catIndex) => (
        <motion.div
          key={catIndex}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
          className="card-clean pulse-animation"
          style={{
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
            backgroundColor: 'var(--color-blanc-pur)',
          }}
        >
          {/* Skeleton category title */}
          <div
            style={{
              width: '180px',
              height: '22px',
              backgroundColor: 'var(--color-gris-doux)',
              borderRadius: 'var(--radius-sm)',
            }}
          />

          {/* Skeleton dish items */}
          {[1, 2].map((dishIndex) => (
            <div
              key={dishIndex}
              style={{
                height: '80px',
                backgroundColor: 'var(--color-gris-clair)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ width: '40%', height: '16px', backgroundColor: 'var(--color-gris-doux)', borderRadius: '4px' }} />
                <div style={{ width: '60px', height: '16px', backgroundColor: 'var(--color-gris-doux)', borderRadius: '4px' }} />
              </div>
              <div style={{ width: '70%', height: '12px', backgroundColor: 'var(--color-gris-doux)', borderRadius: '4px' }} />
            </div>
          ))}
        </motion.div>
      ))}
    </div>
  );
};
