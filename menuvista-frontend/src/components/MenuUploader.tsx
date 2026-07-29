import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, AlertCircle, X, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

interface MenuUploaderProps {
  onUpload: (file: File) => Promise<void>;
  isUploading: boolean;
}

export const MenuUploader: React.FC<MenuUploaderProps> = ({ onUpload, isUploading }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_SIZE_MB = 5;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/jpg'];

  const validateFile = (file: File): boolean => {
    setErrorMsg(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Format de fichier non supporté. Veuillez choisir une image JPEG ou PNG.');
      return false;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setErrorMsg(`Le fichier est trop volumineux. La taille maximale autorisée est de ${MAX_SIZE_MB} Mo.`);
      return false;
    }
    return true;
  };

  const handleFileChange = (file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    await onUpload(selectedFile);
  };

  return (
    <div className="glass-card" style={{ padding: '2rem', maxWidth: '720px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: '#FFF' }}>
          Téléverser une photo de menu
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem' }}>
          Envoyez la photo d'un menu papier pour déclencher le traitement OCR et obtenir le texte brut extrait.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {!selectedFile ? (
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragActive ? 'var(--primary)' : 'rgba(255, 255, 255, 0.15)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '3rem 2rem',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragActive ? 'rgba(99, 102, 241, 0.08)' : 'rgba(15, 23, 42, 0.4)',
              transition: 'all 0.25s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem'
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
              style={{ display: 'none' }}
            />
            <div style={{
              background: 'rgba(99, 102, 241, 0.12)',
              color: 'var(--primary)',
              padding: '1rem',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <UploadCloud size={36} />
            </div>
            <div>
              <p style={{ fontSize: '1.05rem', fontWeight: 600, color: '#FFF', marginBottom: '0.25rem' }}>
                Glissez-déposez la photo du menu ici
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                ou cliquez pour parcourir vos fichiers (JPG, PNG - Max 5 Mo)
              </p>
            </div>
          </div>
        ) : (
          <div style={{
            background: 'rgba(15, 23, 42, 0.6)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem'
          }}>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Aperçu du menu"
                style={{
                  width: '90px',
                  height: '90px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}
              />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <ImageIcon size={16} color="var(--accent-cyan)" />
                <span style={{ fontWeight: 600, color: '#FFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedFile.name}
                </span>
              </div>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                Taille : {(selectedFile.size / (1024 * 1024)).toFixed(2)} Mo
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.35rem', color: 'var(--accent-emerald)', fontSize: '0.8rem' }}>
                <CheckCircle2 size={14} /> Fichier prêt pour l'envoi
              </div>
            </div>

            {!isUploading && (
              <button
                type="button"
                onClick={handleRemoveFile}
                title="Changer de fichier"
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: 'none',
                  color: 'var(--text-muted)',
                  padding: '0.5rem',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}

        {errorMsg && (
          <div style={{
            marginTop: '1rem',
            padding: '0.85rem 1rem',
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--accent-rose)',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem'
          }}>
            <AlertCircle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            disabled={!selectedFile || isUploading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.9rem 1.5rem', fontSize: '1rem' }}
          >
            {isUploading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Création du job d'upload...</span>
              </>
            ) : (
              <>
                <span>Lancer l'analyse OCR</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
