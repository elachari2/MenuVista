import React, { useState } from 'react';
import { Button } from '../UI/Button';
import { Copy, Check, RefreshCw } from 'lucide-react';

interface ResultActionsProps {
  textToCopy: string;
  onNewUpload: () => void;
}

export const ResultActions: React.FC<ResultActionsProps> = ({ textToCopy, onNewUpload }) => {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap',
      }}
    >
      <Button variant="outline" onClick={handleCopy}>
        {copied ? (
          <>
            <Check size={18} color="var(--color-succes)" />
            <span style={{ color: 'var(--color-succes)' }}>Copié !</span>
          </>
        ) : (
          <>
            <Copy size={18} />
            <span>Copier le texte</span>
          </>
        )}
      </Button>

      <Button variant="primary" onClick={onNewUpload}>
        <RefreshCw size={18} />
        <span>Nouveau menu</span>
      </Button>
    </div>
  );
};
