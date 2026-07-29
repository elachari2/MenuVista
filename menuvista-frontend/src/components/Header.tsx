import React from 'react';
import { UtensilsCrossed, Sparkles, Server } from 'lucide-react';

interface HeaderProps {
  apiStatus: 'checking' | 'connected' | 'error';
}

export const Header: React.FC<HeaderProps> = ({ apiStatus }) => {
  return (
    <header style={{
      borderBottom: '1px solid var(--border-color)',
      background: 'rgba(11, 15, 25, 0.8)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      padding: '1rem 2rem'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-cyan) 100%)',
            padding: '0.6rem',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
          }}>
            <UtensilsCrossed size={24} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#FFF' }}>
                MenuVista
              </h1>
              <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#A5B4FC', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                Sprint 1
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Digitalisation IA & Extraction OCR de Menus
            </p>
          </div>
        </div>

        {/* Backend Status Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.825rem',
            background: 'rgba(255, 255, 255, 0.04)',
            padding: '0.4rem 0.85rem',
            borderRadius: '9999px',
            border: '1px solid var(--border-color)'
          }}>
            <Server size={14} color="var(--text-muted)" />
            <span style={{ color: 'var(--text-muted)' }}>NestJS API:</span>
            {apiStatus === 'connected' && (
              <span style={{ color: 'var(--accent-emerald)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-emerald)' }}></span>
                En ligne
              </span>
            )}
            {apiStatus === 'error' && (
              <span style={{ color: 'var(--accent-rose)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-rose)' }}></span>
                Inaccessible (Port 3000)
              </span>
            )}
            {apiStatus === 'checking' && (
              <span style={{ color: 'var(--accent-amber)', fontWeight: 600 }}>Vérification...</span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: 600 }}>
            <Sparkles size={14} />
            <span>OCR Tesseract Service</span>
          </div>
        </div>
      </div>
    </header>
  );
};
