import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCcw, Shield, Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  fetchJobStatus,
  fetchMenuPreview,
  fetchSystemAllergens,
  createSystemAllergen,
  updatePlatAllergens,
  updatePlatDetails,
} from '../services/api';
import type {
  JobStatusResponse,
  MenuPreviewResponse,
  PlatPreview,
} from '../types/upload';
import { JobStatusBanner } from '../components/pipeline/JobStatusBanner';
import { MenuSkeleton } from '../components/pipeline/MenuSkeleton';
import { MenuStats } from '../components/menu/MenuStats';
import { MenuSearchBar } from '../components/menu/MenuSearchBar';
import { CategorieSection } from '../components/menu/CategorieSection';
import { DishEditModal } from '../components/menu/DishEditModal';
import { OriginalImageModal } from '../components/menu/OriginalImageModal';
import type { Lang } from '../components/menu/PlatCard';

interface ResultPageProps {
  jobId: string;
  onNewUpload: () => void;
}

const ALL_TAGS = [
  'Végétarien',
  'Végétalien',
  'Sans Gluten',
  'Halal',
  'Épicé',
  'Plat Chaud',
  'Plat Froid',
  'Fait Maison',
  'Chef Special',
  'Fruits de Mer',
  'Viande',
];

export const ResultPage: React.FC<ResultPageProps> = ({ jobId, onNewUpload }) => {
  const [jobData, setJobData] = useState<JobStatusResponse | null>(null);
  const [menuData, setMenuData] = useState<MenuPreviewResponse | null>(null);
  const [polling, setPolling] = useState(true);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Filters & Controls
  const [lang, setLang] = useState<Lang>('fr');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'name_asc'>('default');

  // Modals & Panels
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [editingPlat, setEditingPlat] = useState<PlatPreview | null>(null);
  const [isOriginalImageOpen, setIsOriginalImageOpen] = useState(false);

  // Admin Allergens State
  const [systemAllergens, setSystemAllergens] = useState<string[]>([
    'Gluten', 'Crustacés', 'Œufs', 'Poissons', 'Arachides', 'Soja',
    'Lait', 'Fruits à coque', 'Céleri', 'Moutarde', 'Graines de sésame',
    'Sulfites', 'Lupin', 'Mollusques',
  ]);
  const [newAllergenInput, setNewAllergenInput] = useState('');
  const [isAddingAllergen, setIsAddingAllergen] = useState(false);

  useEffect(() => {
    fetchSystemAllergens()
      .then((res) => {
        if (res?.allergenes?.length) {
          setSystemAllergens(res.allergenes);
        }
      })
      .catch(() => {});
  }, []);

  // Polling Job Status
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetchJobStatus(jobId);
        setJobData(res);
        const status = res.status ?? res.statut;

        if (status === 'termine') {
          setPolling(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (res.menuId) {
            setLoadingPreview(true);
            try {
              const preview = await fetchMenuPreview(res.menuId);
              setMenuData(preview);
              toast.success('Menu structuré et enrichi par l\'IA avec succès !');
            } catch {
              const errMsg = 'Le menu enrichi est introuvable. Assurez-vous que le serveur backend est actif.';
              setError(errMsg);
              toast.error(errMsg);
            } finally {
              setLoadingPreview(false);
            }
          }
        } else if (status === 'echec') {
          setPolling(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
          const failMsg = res.error_message || 'Échec du traitement du menu par le serveur.';
          toast.error(failMsg);
        }
      } catch {
        const netErr = 'Impossible de contacter le serveur backend. Vérifiez http://localhost:3000.';
        setError(netErr);
        toast.error(netErr);
        setPolling(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 3000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [jobId]);

  // Admin: Add System Allergen
  const handleAddSystemAllergen = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAllergenInput.trim();
    if (!clean) return;
    setIsAddingAllergen(true);

    try {
      const res = await createSystemAllergen(clean);
      if (res?.allergenes) {
        setSystemAllergens(res.allergenes);
      }
      setNewAllergenInput('');
      toast.success(`Allergène « ${clean} » ajouté au système avec succès`);
    } catch {
      if (!systemAllergens.includes(clean)) {
        setSystemAllergens((prev) => [...prev, clean]);
      }
      setNewAllergenInput('');
      toast.info(`Allergène « ${clean} » ajouté localement`);
    } finally {
      setIsAddingAllergen(false);
    }
  };

  // Admin: Toggle Allergen on a dish
  const handleTogglePlatAllergen = useCallback(
    async (platId: string, allergen: string) => {
      if (!menuData) return;

      let currentAllergens: string[] = [];
      menuData.categories.forEach((cat) => {
        const found = cat.plats.find((p) => p.id === platId);
        if (found) currentAllergens = found.allergenes ?? [];
      });

      const hasAllergen = currentAllergens.includes(allergen);
      const updatedAllergens = hasAllergen
        ? currentAllergens.filter((a) => a !== allergen)
        : [...currentAllergens, allergen];

      // Optimistic update
      setMenuData((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          categories: prev.categories.map((cat) => ({
            ...cat,
            plats: cat.plats.map((p) =>
              p.id === platId ? { ...p, allergenes: updatedAllergens } : p,
            ),
          })),
        };
      });

      try {
        await updatePlatAllergens(platId, updatedAllergens);
        toast.success(
          hasAllergen
            ? `Allergène ${allergen} retiré du plat`
            : `Allergène ${allergen} affecté au plat`,
        );
      } catch (err) {
        toast.error('Échec de la sauvegarde des allergènes sur le serveur');
      }
    },
    [menuData],
  );

  // Edit Plat details
  const handleSavePlatDetails = async (
    platId: string,
    updatedData: { nom: string; description: string; prix: number | null; tags: string[] },
  ) => {
    try {
      await updatePlatDetails(platId, updatedData);

      setMenuData((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          categories: prev.categories.map((cat) => ({
            ...cat,
            plats: cat.plats.map((p) => (p.id === platId ? { ...p, ...updatedData } : p)),
          })),
        };
      });

      toast.success('Détails du plat mis à jour avec succès');
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de la mise à jour du plat');
      throw err;
    }
  };

  // Export JSON
  const handleExportJson = () => {
    if (!menuData) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(menuData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `menuvista_${menuData.id || 'export'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Fichier JSON téléchargé avec succès');
  };

  // Print Menu
  const handlePrint = () => {
    window.print();
  };

  const availableTags = useMemo(() => {
    if (!menuData) return [];
    const tagSet = new Set<string>();
    menuData.categories.forEach((cat) =>
      cat.plats.forEach((p) => (p.tags ?? []).forEach((t) => tagSet.add(t))),
    );
    return ALL_TAGS.filter((t) => tagSet.has(t));
  }, [menuData]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
    >
      {/* Top Banner */}
      <JobStatusBanner
        jobId={jobId}
        jobData={jobData}
        menuData={menuData}
        polling={polling}
        loadingPreview={loadingPreview}
        error={error}
        isAdminMode={isAdminMode}
        onToggleAdminMode={() => setIsAdminMode((prev) => !prev)}
        onOpenOriginalImage={() => setIsOriginalImageOpen(true)}
        hasOriginalImage={Boolean(menuData?.imagePath)}
      />

      {/* Skeleton screen during loading */}
      {(polling || loadingPreview) && <MenuSkeleton />}

      {/* Admin Panel Banner */}
      {isAdminMode && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          style={{
            backgroundColor: '#FFFBF5',
            border: '1.5px solid #FADBD8',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem 1.3rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={18} color="#D35400" />
            <h3 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#D35400' }}>
              Gestion des allergènes système (Admin)
            </h3>
          </div>
          <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-texte-secondaire)', lineHeight: 1.5 }}>
            Créez de nouveaux allergènes personnalisés ci-dessous ou cliquez sur les badges sous chaque plat pour affecter/retirer des allergènes en direct.
          </p>

          <form onSubmit={handleAddSystemAllergen} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Nom du nouvel allergène (ex: Sésame, Sulfites...)"
              value={newAllergenInput}
              onChange={(e) => setNewAllergenInput(e.target.value)}
              style={{
                flex: 1,
                minWidth: '220px',
                padding: '0.45rem 0.8rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-gris-doux)',
                fontSize: '0.8rem',
                fontFamily: 'var(--font-sans)',
              }}
            />
            <button
              type="submit"
              disabled={isAddingAllergen || !newAllergenInput.trim()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.45rem 0.95rem',
                backgroundColor: 'var(--color-orange-vif)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              <Plus size={14} /> Ajouter l'allergène
            </button>
          </form>
        </motion.div>
      )}

      {/* Main AI Structured Menu */}
      {menuData && !loadingPreview && (
        <>
          {/* Menu Stats Bar */}
          <MenuStats
            menuData={menuData}
            onExportJson={handleExportJson}
            onPrint={handlePrint}
          />

          {/* Search, Filter & Controls */}
          <MenuSearchBar
            lang={lang}
            onLangChange={setLang}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeTag={activeTag}
            onTagChange={setActiveTag}
            availableTags={availableTags}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {/* Categories Accordions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[...menuData.categories]
              .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
              .map((cat) => (
                <CategorieSection
                  key={cat.id}
                  categorie={cat}
                  lang={lang}
                  devise={menuData.devise || 'DH'}
                  searchQuery={searchQuery}
                  activeTag={activeTag}
                  sortBy={sortBy}
                  isAdminMode={isAdminMode}
                  systemAllergens={systemAllergens}
                  onToggleAllergen={handleTogglePlatAllergen}
                  onEditPlat={(plat) => setEditingPlat(plat)}
                />
              ))}
          </div>
        </>
      )}

      {/* OCR raw text debug (collapsed) */}
      {jobData?.ocr_raw_text && (
        <details
          style={{
            border: '1px solid var(--color-gris-doux)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
          }}
        >
          <summary
            style={{
              padding: '0.7rem 1.25rem',
              fontWeight: 600,
              fontSize: '0.75rem',
              color: 'var(--color-texte-secondaire)',
              cursor: 'pointer',
              userSelect: 'none',
              backgroundColor: 'var(--color-gris-clair)',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            Texte OCR brut (debug &amp; diagnostic)
          </summary>
          <pre
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.73rem',
              color: 'var(--color-texte-principal)',
              backgroundColor: 'var(--color-blanc-pur)',
              padding: '1rem 1.25rem',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              maxHeight: '200px',
              overflowY: 'auto',
              margin: 0,
            }}
          >
            {jobData.ocr_raw_text}
          </pre>
        </details>
      )}

      {/* New Upload Button */}
      <button
        type="button"
        onClick={onNewUpload}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          padding: '0.85rem 1.5rem',
          backgroundColor: 'transparent',
          border: '1.5px solid var(--color-gris-doux)',
          borderRadius: 'var(--radius-md)',
          fontFamily: 'var(--font-sans)',
          fontWeight: 600,
          fontSize: '0.9rem',
          color: 'var(--color-texte-secondaire)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--color-orange-vif)';
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-orange-vif)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--color-gris-doux)';
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-texte-secondaire)';
        }}
      >
        <RefreshCcw size={16} />
        Numériser un autre menu papier
      </button>

      {/* Dish Edit Modal */}
      <DishEditModal
        plat={editingPlat}
        isOpen={Boolean(editingPlat)}
        onClose={() => setEditingPlat(null)}
        onSave={handleSavePlatDetails}
        devise={menuData?.devise || 'DH'}
      />

      {/* Original Paper Menu Image Modal */}
      <OriginalImageModal
        imagePath={menuData?.imagePath}
        isOpen={isOriginalImageOpen}
        onClose={() => setIsOriginalImageOpen(false)}
      />
    </motion.div>
  );
};
