import React from 'react';
import { Button } from '../UI/Button';
import { Spinner } from '../UI/Spinner';
import { ArrowRight } from 'lucide-react';

interface UploadButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export const UploadButton: React.FC<UploadButtonProps> = ({
  onClick,
  disabled,
  isLoading,
}) => {
  return (
    <Button
      variant="primary"
      size="lg"
      onClick={onClick}
      disabled={disabled || isLoading}
      style={{ width: '100%' }}
    >
      {isLoading ? (
        <>
          <Spinner color="#FFFFFF" size={20} />
          <span>Lancement de l'analyse...</span>
        </>
      ) : (
        <>
          <span>Lancer l'analyse</span>
          <ArrowRight size={18} />
        </>
      )}
    </Button>
  );
};
