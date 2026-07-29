import React from 'react';
import type { StructurationResult } from '../../types/upload';
import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface StructuredDataDisplayProps {
  data: StructurationResult;
}

export const StructuredDataDisplay: React.FC<StructuredDataDisplayProps> = ({ data }) => {
  if (!data.categories || data.categories.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500 bg-gray-50 rounded-xl">
        Aucune donnée structurée disponible.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {data.categories.map((cat, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden"
        >
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3">
            <h3 className="text-lg font-bold text-white tracking-wide uppercase">
              {cat.nom}
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {cat.plats.map((plat, pIdx) => (
              <div
                key={pIdx}
                className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center group"
              >
                <div className="flex flex-col">
                  <span className="font-medium text-gray-800">{plat.nom}</span>
                  {plat.incertitude === 'ligne_bruitee' && (
                    <span className="text-xs text-orange-500 flex items-center mt-1">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Ligne bruitée
                    </span>
                  )}
                  {plat.incertitude === 'prix_manquant' && (
                    <span className="text-xs text-yellow-500 flex items-center mt-1">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Prix manquant
                    </span>
                  )}
                </div>
                <div className="flex items-center">
                  <span className="font-bold text-indigo-600">
                    {plat.prix !== null ? `${plat.prix} DH` : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
      
      {/* Stats summary */}
      <div className="mt-6 p-4 bg-indigo-50 rounded-xl text-sm text-indigo-800 flex justify-between items-center">
        <div>
          <span className="font-bold">{data.stats?.totalCategories || 0}</span> catégories,{' '}
          <span className="font-bold">{data.stats?.totalPlats || 0}</span> plats extraits.
        </div>
        <div className="flex gap-4">
          <span className="flex items-center text-orange-600">
            <AlertCircle className="w-4 h-4 mr-1" />
            {data.stats?.lignesBruitees || 0} bruit(s)
          </span>
          <span className="flex items-center text-yellow-600">
            <AlertCircle className="w-4 h-4 mr-1" />
            {data.stats?.platsSansPrix || 0} sans prix
          </span>
        </div>
      </div>
    </div>
  );
};
