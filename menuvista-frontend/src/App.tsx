import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { UploadPage } from './pages/UploadPage';
import { ResultPage } from './pages/ResultPage';
import { uploadMenuImage } from './services/api';
import './styles/globals.css';
import './styles/animations.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppContent() {
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleStartUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    try {
      const response = await uploadMenuImage(file);
      setActiveJobId(response.jobId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Échec de l\'envoi du fichier au serveur.';
      setUploadError(`Erreur lors du téléversement : ${msg}. Assurez-vous que le backend NestJS est démarré sur http://localhost:3000.`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleNewUpload = () => {
    setActiveJobId(null);
    setUploadError(null);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-blanc-pur)' }}>
      <Toaster position="top-right" richColors />
      <Header />

      <main style={{ flex: 1, padding: '3rem 1.5rem', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
        {uploadError && (
          <div
            style={{
              maxWidth: '680px',
              margin: '0 auto 1.5rem auto',
              padding: '1rem',
              backgroundColor: 'var(--color-erreur-bg)',
              border: '1px solid var(--color-erreur)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-erreur)',
              fontSize: '0.9rem',
            }}
          >
            {uploadError}
          </div>
        )}

        {!activeJobId ? (
          <UploadPage onStartUpload={handleStartUpload} isLoading={isUploading} />
        ) : (
          <ResultPage jobId={activeJobId} onNewUpload={handleNewUpload} />
        )}
      </main>

      <Footer />
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
