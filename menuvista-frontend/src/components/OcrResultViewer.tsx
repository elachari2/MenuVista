import React, { useState } from 'react';
import { Copy, Check, FileText, RefreshCw, Sparkles, Layers, Type } from 'lucide-react';
import type { JobStatusResponse } from '../types/upload';

interface OcrResultViewerProps {
  jobStatus: JobStatusResponse;
  onReset: () => void;
}

export const OcrResultViewer: React.FC<OcrResultViewerProps> = ({ jobStatus, onReset }) => {
  const [copied, setCopied] = useState<boolean>(false);

  const rawText = jobStatus.ocr_raw_text || '';
  const charCount = rawText.length;
  const wordCount = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;
  const lineCount = rawText.trim() ? rawText.split('\n').length : 0;

  const handleCopyText = () => {
    navigator.clipboard.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card" style={{ padding: '2rem', maxWidth: '850px', margin: '0 auto' }}>
      {/* Top Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            color: 'var(--accent-emerald)',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)'
          }}>
            <FileText size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFF' }}>
              Texte Brut Extrait par OCR
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Résultat sauvegardé en base de données pour le job <code style={{ color: '#A5B4FC' }}>{jobStatus.jobId.slice(0, 8)}...</code>
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={handleCopyText}
            className="btn btn-secondary"
            style={{ fontSize: '0.875rem', padding: '0.55rem 1rem' }}
          >
            {copied ? (
              <>
                <Check size={16} color="var(--accent-emerald)" />
                <span style={{ color: 'var(--accent-emerald)' }}>Copié !</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span>Copier le texte</span>
              </>
            )}
          </button>

          <button
            onClick={onReset}
            className="btn btn-primary"
            style={{ fontSize: '0.875rem', padding: '0.55rem 1rem' }}
          >
            <RefreshCw size={16} />
            <span>Nouveau Menu</span>
          </button>
        </div>
      </div>

      {/* Metrics Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div style={{
          background: 'rgba(15, 23, 42, 0.5)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <Type size={18} color="var(--accent-cyan)" />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Mots</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFF' }}>{wordCount}</div>
          </div>
        </div>

        <div style={{
          background: 'rgba(15, 23, 42, 0.5)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <Layers size={18} color="var(--primary)" />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Lignes</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFF' }}>{lineCount}</div>
          </div>
        </div>

        <div style={{
          background: 'rgba(15, 23, 42, 0.5)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <Sparkles size={18} color="var(--accent-amber)" />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Caractères</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFF' }}>{charCount}</div>
          </div>
        </div>
      </div>

      {/* Raw OCR Text Box */}
      <div style={{ position: 'relative' }}>
        <div style={{
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          marginBottom: '0.5rem',
          fontWeight: 600,
          letterSpacing: '0.05em',
          textTransform: 'uppercase'
        }}>
          Contenu Brut Extrait (ocr_raw_text) :
        </div>
        <pre style={{
          background: 'rgba(10, 14, 23, 0.9)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem',
          fontSize: '0.925rem',
          color: '#E2E8F0',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          maxHeight: '400px',
          overflowY: 'auto',
          lineHeight: '1.6'
        }}>
          {rawText || 'Aucun texte n\'a pu être extrait du document.'}
        </pre>
      </div>
    </div>
  );
};
