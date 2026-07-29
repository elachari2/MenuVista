import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  size?: number;
  color?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 20, color = 'var(--color-orange-vif)' }) => {
  return (
    <Loader2 size={size} color={color} className="spin-animation" style={{ display: 'inline-block' }} />
  );
};
