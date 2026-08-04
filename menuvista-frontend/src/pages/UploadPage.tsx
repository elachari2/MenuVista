import React, { useState } from 'react';
import { UploadZone } from '../components/upload/UploadZone';
import { FilePreview } from '../components/upload/FilePreview';
import { UploadButton } from '../components/upload/UploadButton';
import { motion } from 'framer-motion';

interface UploadPageProps {
  onStartUpload: (file: File) => Promise<void>;
  isLoading: boolean;
}

export const UploadPage: React.FC<UploadPageProps> = ({ onStartUpload, isLoading }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleSubmit = async () => {
    if (!selectedFile) return;
    await onStartUpload(selectedFile);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ maxWidth: '680px', margin: '0 auto' }}
    >
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2
          style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            color: 'var(--color-texte-principal)',
            marginBottom: '0.5rem',
            letterSpacing: '-0.02em',
          }}
        >
          Numérisez vos menus papier
        </h2>
        <p style={{ color: 'var(--color-texte-secondaire)', fontSize: '1rem' }}>
          Téléversez une photo claire pour en extraire instantanément le texte et les informations par OCR.
        </p>
      </div>

      <div
        className="card-clean"
        style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}
      >
        {!selectedFile ? (
          <UploadZone onFileSelect={(file: File) => setSelectedFile(file)} />
        ) : (
          <FilePreview file={selectedFile} onRemove={() => setSelectedFile(null)} />
        )}

        <UploadButton
          onClick={handleSubmit}
          disabled={!selectedFile}
          isLoading={isLoading}
        />
      </div>
    </motion.div>
  );
};
