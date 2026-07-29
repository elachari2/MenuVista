import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchJobStatus } from '../services/api';
import { StatusBadge } from '../components/Results/StatusBadge';
import { StatsCard } from '../components/Results/StatsCard';
import { OcrTextDisplay } from '../components/Results/OcrTextDisplay';
import { StructuredDataDisplay } from '../components/Results/StructuredDataDisplay';
import { ResultActions } from '../components/Results/ResultActions';
import { Divider } from '../components/UI/Divider';
import { motion } from 'framer-motion';
import { FileText, Layers, Hash } from 'lucide-react';
import type { JobStatusResponse } from '../types/upload';

interface ResultPageProps {
  jobId: string;
  onNewUpload: () => void;
}

export const ResultPage: React.FC<ResultPageProps> = ({ jobId, onNewUpload }) => {
  const { data, isError, error } = useQuery<JobStatusResponse>({
    queryKey: ['jobStatus', jobId],
    queryFn: () => fetchJobStatus(jobId),
    refetchInterval: (query) => {
      const currentData = query.state.data;
      const statut = currentData?.statut || currentData?.status;
      if (statut === 'termine' || statut === 'echec') {
        return false; // Stop polling once finished
      }
      return 2000; // Poll every 2 seconds while EN COURS
    },
  });

  const statut = data?.statut || data?.status || 'en_cours';
  const rawText = data?.ocr_raw_text || '';

  const wordCount = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;
  const lineCount = rawText.trim() ? rawText.split('\n').length : 0;
  const charCount = rawText.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ maxWidth: '800px', margin: '0 auto' }}
    >
      <div
        className="card-clean"
        style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
      >
        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h2
              style={{
                fontSize: '1.4rem',
                fontWeight: 700,
                color: 'var(--color-texte-principal)',
                marginBottom: '0.25rem',
              }}
            >
              Résultat du Traitement OCR
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-texte-secondaire)' }}>
              Identifiant du job : <code style={{ color: 'var(--color-orange-vif)' }}>{jobId}</code>
            </p>
          </div>

          <StatusBadge status={statut} />
        </div>

        <Divider margin="0.5rem 0" />

        {isError && (
          <div
            style={{
              padding: '1rem',
              backgroundColor: 'var(--color-erreur-bg)',
              color: 'var(--color-erreur)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.9rem',
            }}
          >
            Impossible d'interroger le statut du job. Veuillez vérifier la connexion au backend NestJS. ({String(error)})
          </div>
        )}

        {/* Metrics Section */}
        {statut === 'termine' && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '1rem',
              }}
            >
              <StatsCard
                label="Mots"
                value={wordCount}
                icon={<FileText size={20} />}
              />
              <StatsCard
                label="Lignes"
                value={lineCount}
                icon={<Layers size={20} />}
              />
              <StatsCard
                label="Caractères"
                value={charCount}
                icon={<Hash size={20} />}
              />
            </div>

            <OcrTextDisplay text={rawText} />

            {data?.structured_data && (
              <>
                <Divider margin="2rem 0" />
                <h3
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: 'var(--color-texte-principal)',
                    marginBottom: '1rem',
                  }}
                >
                  Menu Structuré (IA)
                </h3>
                <StructuredDataDisplay data={data.structured_data} />
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <ResultActions textToCopy={rawText} onNewUpload={onNewUpload} />
            </div>
          </>
        )}

        {statut === 'en_cours' && (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-texte-principal)', marginBottom: '0.5rem' }}>
              Analyse de l'image en cours...
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-texte-secondaire)' }}>
              Le moteur OCR extrait actuellement le texte du menu papier. Les résultats s'afficheront automatiquement.
            </p>
          </div>
        )}

        {statut === 'echec' && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <p style={{ fontSize: '1rem', color: 'var(--color-erreur)', marginBottom: '1.25rem' }}>
              {data?.error_message || 'Échec de l\'extraction OCR. L\'image transmise est peut-être illisible.'}
            </p>
            <ResultActions textToCopy="" onNewUpload={onNewUpload} />
          </div>
        )}
      </div>
    </motion.div>
  );
};
