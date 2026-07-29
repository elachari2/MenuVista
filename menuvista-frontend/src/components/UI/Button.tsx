import React from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'outline' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  disabled,
  style,
  ...props
}) => {
  let baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    fontWeight: 600,
    borderRadius: 'var(--radius-md)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none',
    transition: 'background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease',
    opacity: disabled ? 0.6 : 1,
    fontFamily: 'var(--font-sans)',
  };

  if (size === 'sm') {
    baseStyle = { ...baseStyle, padding: '0.4rem 0.85rem', fontSize: '0.875rem' };
  } else if (size === 'lg') {
    baseStyle = { ...baseStyle, padding: '0.85rem 1.75rem', fontSize: '1.05rem' };
  } else {
    baseStyle = { ...baseStyle, padding: '0.65rem 1.25rem', fontSize: '0.95rem' };
  }

  if (variant === 'primary') {
    baseStyle = {
      ...baseStyle,
      backgroundColor: 'var(--color-orange-vif)',
      color: '#FFFFFF',
      boxShadow: disabled ? 'none' : 'var(--shadow-button)',
    };
  } else if (variant === 'outline') {
    baseStyle = {
      ...baseStyle,
      backgroundColor: 'transparent',
      color: 'var(--color-orange-vif)',
      border: '2px solid var(--color-orange-vif)',
    };
  } else if (variant === 'secondary') {
    baseStyle = {
      ...baseStyle,
      backgroundColor: 'var(--color-gris-clair)',
      color: 'var(--color-texte-principal)',
      border: '1px solid var(--color-gris-doux)',
    };
  }

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      disabled={disabled}
      style={{ ...baseStyle, ...style }}
      {...props}
    >
      {children}
    </motion.button>
  );
};
