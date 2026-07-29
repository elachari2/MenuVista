import React from 'react';

interface DividerProps {
  color?: string;
  margin?: string;
}

export const Divider: React.FC<DividerProps> = ({
  color = 'var(--color-gris-doux)',
  margin = '1.5rem 0',
}) => {
  return (
    <div
      style={{
        width: '100%',
        height: '1px',
        backgroundColor: color,
        margin,
      }}
    />
  );
};
