import React, { useState } from 'react';
import { Loader2, CheckCircle2, XCircle, Copy, Check, Hash } from 'lucide-react';
import type { JobStatusResponse } from '../types/upload';

interface OcrStatusTrackerProps {
  jobStatus: JobStatusResponse | null;
  onReset?: () => void;
}

export const OcrStatusTracker: React.FC<OcrStatusTrackerProps> = ({ jobStatus }) => {
  const [copiedId, setCopiedId] = useState<boolean>(false);

  if (!jobStatus) return null;

  const currentStatut = jobStatus.statut || jobStatus.status;

  const handleCopyJobId = () => {
    navigator.clipboard.writeText(jobStatus.jobId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="glass-card" style={{ padding: '1.75rem', maxWidth: '720px', margin: '0 auto 2rem auto' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        paddingBottom: '1.25rem',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Hash size={18} color="var(--primary)" />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>ID du Job d'Upload :</span>
          <code style={{
            background: 'rgba(255, 255, 255, 0.06)',
            padding: '0.2rem 0.5rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            color: '#A5B4FC'
          }}>
            {jobStatus.jobId}
          </code>
          <button
            onClick={handleCopyJobId}
            title="Copier le Job ID"
            style={{
              background: 'transparent',
              border: 'none',
              color: copiedId ? 'var(--accent-emerald)' : 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '0.2rem'
            }}
          >
            {copiedId ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        <div>
          {currentStatut === 'en_cours' && (
            <span className="badge badge-pending">
              <Loader2 size={13} className="animate-spin" />
              Traitement OCR En Cours
            </span>
          )}
          {currentStatut === 'termine' && (
            <span className="badge badge-success">
              <CheckCircle2 size={13} />
              OCR Terminé avec Succès
            </span>
          )}
          {currentStatut === 'echec' && (
            <span className="badge badge-error">
              <XCircle size={13} />
              Échec du Traitement
            </span>
          )}
        </div>
      </div>

      {/* Stepper Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Step 1: Upload */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.2)',
            color: 'var(--accent-emerald)',
            padding: '0.4rem',
            borderRadius: '50%',
            marginTop: '0.1rem'
          }}>
            <CheckCircle2 size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#FFF' }}>
              1. Enregistrement de l'image de menu
            </h4>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Fichier stocké et `jobId` UUID généré en base PostgreSQL.
            </p>
          </div>
        </div>

        {/* Line divider */}
        <div style={{ width: '2px', height: '16px', background: 'rgba(255, 255, 255, 0.1)', marginLeft: '12px' }}></div>

        {/* Step 2: OCR Service */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{
            background: currentStatut === 'en_cours' 
              ? 'rgba(245, 158, 11, 0.2)' 
              : currentStatut === 'termine' 
                ? 'rgba(16, 185, 129, 0.2)' 
                : 'rgba(239, 68, 68, 0.2)',
            color: currentStatut === 'en_cours' 
              ? 'var(--accent-amber)' 
              : currentStatut === 'termine' 
                ? 'var(--accent-emerald)' 
                : 'var(--accent-rose)',
            padding: '0.4rem',
            borderRadius: '50%',
            marginTop: '0.1rem'
          }}>
            {currentStatut === 'en_cours' && <Loader2 size={18} className="animate-spin" />}
            {currentStatut === 'termine' && <CheckCircle2 size={18} />}
            {currentStatut === 'echec' && <XCircle size={18} />}
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#FFF' }}>
              2. Extraction de texte par le moteur OCR (Tesseract.js)
            </h4>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              {currentStatut === 'en_cours' && 'Analyse des zones de texte et reconnaissance des caractères en arrière-plan...'}
              {currentStatut === 'termine' && 'Texte brut extrait et sauvegardé dans la colonne `ocr_raw_text`.'}
              {currentStatut === 'echec' && `Erreur OCR : ${jobStatus.error_message || 'Échec de la lecture de l\'image.'}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
