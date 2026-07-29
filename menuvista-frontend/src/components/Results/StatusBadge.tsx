import React from 'react';
import { Spinner } from '../UI/Spinner';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { JobStatus } from '../../types/upload';

interface StatusBadgeProps {
  status: JobStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  if (status === 'en_cours') {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.4rem 0.85rem',
          borderRadius: '9999px',
          backgroundColor: 'var(--color-orange-clair)',
          color: 'var(--color-orange-vif)',
          border: '1px solid rgba(255, 107, 53, 0.3)',
          fontWeight: 600,
          fontSize: '0.85rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        <Spinner size={14} color="var(--color-orange-vif)" />
        <span>EN COURS</span>
      </span>
    );
  }

  if (status === 'termine') {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.4rem 0.85rem',
          borderRadius: '9999px',
          backgroundColor: 'var(--color-succes-bg)',
          color: 'var(--color-succes)',
          border: '1px solid rgba(46, 204, 113, 0.3)',
          fontWeight: 600,
          fontSize: '0.85rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        <CheckCircle2 size={16} />
        <span>TERMINÉ</span>
      </span>
    );
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.4rem 0.85rem',
        borderRadius: '9999px',
        backgroundColor: 'var(--color-erreur-bg)',
        color: 'var(--color-erreur)',
        border: '1px solid rgba(231, 76, 60, 0.3)',
        fontWeight: 600,
        fontSize: '0.85rem',
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
      }}
    >
      <XCircle size={16} />
      <span>ÉCHEC</span>
    </span>
  );
};
