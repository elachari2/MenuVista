import React from 'react';
import { Loader2, CheckCircle2, XCircle, Settings, Image as ImageIcon } from 'lucide-react';
import type { JobStatusResponse, MenuPreviewResponse } from '../../types/upload';

interface JobStatusBannerProps {
  jobId: string;
  jobData: JobStatusResponse | null;
  menuData: MenuPreviewResponse | null;
  polling: boolean;
  loadingPreview: boolean;
  error: string | null;
  isAdminMode: boolean;
  onToggleAdminMode: () => void;
  onOpenOriginalImage?: () => void;
  hasOriginalImage?: boolean;
}

export const JobStatusBanner: React.FC<JobStatusBannerProps> = ({
  jobId,
  jobData,
  menuData,
  polling,
  loadingPreview,
  error,
  isAdminMode,
  onToggleAdminMode,
  onOpenOriginalImage,
  hasOriginalImage,
}) => {
  const status = jobData?.status ?? jobData?.statut;
  const totalPlats = menuData?.categories.reduce((acc, c) => acc + c.plats.length, 0) ?? 0;

  return (
    <div
      className="card-clean"
      style={{
        padding: '1.1rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {(polling || status === 'en_cours') && (
          <>
            <Loader2
              size={22}
              color="var(--color-orange-vif)"
              style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }}
            />
            <div>
              <p style={{ fontWeight: 600, color: 'var(--color-texte-principal)', margin: 0 }}>
                Analyse OCR &amp; enrichissement IA en cours…
              </p>
              <p style={{ fontSize: '0.78rem', color: 'var(--color-texte-secondaire)', margin: 0 }}>
                Job : <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>{jobId}</code>
              </p>
            </div>
          </>
        )}

        {loadingPreview && !polling && (
          <>
            <Loader2
              size={22}
              color="var(--color-orange-vif)"
              style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }}
            />
            <p style={{ fontWeight: 600, color: 'var(--color-texte-principal)', margin: 0 }}>
              Chargement du menu enrichi par l'IA…
            </p>
          </>
        )}

        {!polling && !loadingPreview && status === 'termine' && menuData && (
          <>
            <CheckCircle2 size={22} color="var(--color-succes)" style={{ flexShrink: 0 }} />
            <div>
              <p style={{ fontWeight: 600, color: 'var(--color-texte-principal)', margin: 0 }}>
                Menu enrichi avec succès
              </p>
              <p style={{ fontSize: '0.78rem', color: 'var(--color-texte-secondaire)', margin: 0 }}>
                {menuData.categories.length} catégorie{menuData.categories.length > 1 ? 's' : ''} · {totalPlats} plats · descriptions &amp; allergènes
              </p>
            </div>
          </>
        )}

        {!polling && status === 'echec' && (
          <>
            <XCircle size={22} color="var(--color-erreur)" style={{ flexShrink: 0 }} />
            <div>
              <p style={{ fontWeight: 600, color: 'var(--color-erreur)', margin: 0 }}>Échec du traitement</p>
              {jobData?.error_message && (
                <p style={{ fontSize: '0.78rem', color: 'var(--color-texte-secondaire)', margin: 0 }}>
                  {jobData.error_message}
                </p>
              )}
            </div>
          </>
        )}

        {error && (
          <>
            <XCircle size={22} color="var(--color-erreur)" style={{ flexShrink: 0 }} />
            <p style={{ fontWeight: 500, color: 'var(--color-erreur)', margin: 0 }}>{error}</p>
          </>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        {/* Button: Voir photo original */}
        {hasOriginalImage && onOpenOriginalImage && (
          <button
            type="button"
            onClick={onOpenOriginalImage}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              border: '1.5px solid var(--color-gris-doux)',
              backgroundColor: 'var(--color-blanc-pur)',
              color: 'var(--color-texte-principal)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: '0.78rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <ImageIcon size={14} color="var(--color-orange-vif)" />
            Menu original
          </button>
        )}

        {/* Button: Admin mode */}
        <button
          type="button"
          onClick={onToggleAdminMode}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.85rem',
            borderRadius: '999px',
            border: `1.5px solid ${isAdminMode ? '#D35400' : 'var(--color-gris-doux)'}`,
            backgroundColor: isAdminMode ? '#FEF5E7' : 'var(--color-blanc-pur)',
            color: isAdminMode ? '#D35400' : 'var(--color-texte-secondaire)',
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '0.78rem',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: isAdminMode ? '0 2px 6px rgba(211,84,0,0.15)' : 'none',
          }}
        >
          <Settings size={14} color={isAdminMode ? '#D35400' : 'var(--color-texte-secondaire)'} />
          {isAdminMode ? 'Allergènes Mode : ACTIF' : 'Allergènes Mode'}
        </button>
      </div>
    </div>
  );
};
