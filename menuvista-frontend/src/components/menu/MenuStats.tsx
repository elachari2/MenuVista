import React from 'react';
import { Utensils, FolderTree, DollarSign, Download, Printer } from 'lucide-react';
import type { MenuPreviewResponse } from '../../types/upload';

interface MenuStatsProps {
  menuData: MenuPreviewResponse;
  onExportJson: () => void;
  onPrint: () => void;
}

export const MenuStats: React.FC<MenuStatsProps> = ({ menuData, onExportJson, onPrint }) => {
  const totalCategories = menuData.categories.length;
  let totalPlats = 0;
  let totalPrice = 0;
  let platsWithPriceCount = 0;
  let platsWithoutPriceCount = 0;

  menuData.categories.forEach((cat) => {
    cat.plats.forEach((plat) => {
      totalPlats++;
      if (plat.prix !== null && plat.prix !== undefined && Number(plat.prix) > 0) {
        totalPrice += Number(plat.prix);
        platsWithPriceCount++;
      } else {
        platsWithoutPriceCount++;
      }
    });
  });

  const avgPrice = platsWithPriceCount > 0 ? (totalPrice / platsWithPriceCount).toFixed(2) : '0.00';
  const devise = menuData.devise || 'DH';

  return (
    <div
      className="card-clean"
      style={{
        padding: '1rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        backgroundColor: 'var(--color-blanc-pur)',
      }}
    >
      {/* Metrics group */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-orange-clair)',
              color: 'var(--color-orange-fonce)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FolderTree size={16} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-texte-secondaire)' }}>Catégories</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-texte-principal)' }}>
              {totalCategories}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: '#E8F8F0',
              color: '#27AE60',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Utensils size={16} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-texte-secondaire)' }}>Total Plats</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-texte-principal)' }}>
              {totalPlats}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: '#FEF9E7',
              color: '#B7950B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DollarSign size={16} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-texte-secondaire)' }}>Prix Moyen</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-texte-principal)' }}>
              {avgPrice} {devise}
            </div>
          </div>
        </div>

        {platsWithoutPriceCount > 0 && (
          <div style={{ fontSize: '0.72rem', color: '#E67E22', backgroundColor: '#FEF5E7', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid #F5CBA7', fontWeight: 600 }}>
            {platsWithoutPriceCount} plat{platsWithoutPriceCount > 1 ? 's' : ''} sans prix
          </div>
        )}
      </div>

      {/* Export actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={onExportJson}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.4rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-gris-doux)',
            backgroundColor: 'var(--color-blanc-pur)',
            color: 'var(--color-texte-principal)',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Download size={14} /> Exporter JSON
        </button>

        <button
          type="button"
          onClick={onPrint}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.4rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-gris-doux)',
            backgroundColor: 'var(--color-blanc-pur)',
            color: 'var(--color-texte-principal)',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Printer size={14} /> Imprimer
        </button>
      </div>
    </div>
  );
};
