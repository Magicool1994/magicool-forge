/**
 * ObsidianCard & OpticalFilmGrain — Apple x Linear Precision Dark-Titanium Surface
 * Open-sourced by Magicool Forge (MIT License)
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';

export const ObsidianCard: React.FC<{
  style?: React.CSSProperties;
  /** Optional 0..100 animated metallic specular sweep position along top 2px rim */
  rimSheenPct?: number;
  /** Optional warm-orange ambient bounce light near upper-right rim */
  warmBounceLight?: boolean;
  accent?: string;
  children: React.ReactNode;
}> = ({style, rimSheenPct, warmBounceLight = false, accent = '#f58b3c', children}) => (
  <div
    style={{
      position: 'relative',
      borderRadius: 14,
      background: 'linear-gradient(166deg, #161820 0%, #0a0b0e 100%)',
      border: '1px solid rgba(255, 255, 255, 0.13)',
      boxShadow:
        'inset 0 1px 0 rgba(255,255,255,0.22), 0 36px 96px rgba(0, 0, 0, 0.65), 0 0 70px rgba(245,139,60,0.055)',
      overflow: 'hidden',
      ...style,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 2,
        background:
          rimSheenPct !== undefined
            ? `linear-gradient(90deg, transparent ${rimSheenPct - 26}%, ${accent} ${rimSheenPct}%, rgba(255,255,255,0.72) ${rimSheenPct + 10}%, transparent ${rimSheenPct + 34}%)`
            : `linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.24) 46%, ${accent} 82%, rgba(245,139,60,0.10) 100%)`,
        zIndex: 12,
        pointerEvents: 'none',
      }}
    />
    {warmBounceLight && (
      <div
        style={{
          position: 'absolute',
          right: 12,
          top: -28,
          width: 240,
          height: 120,
          background:
            'radial-gradient(ellipse 68% 60% at 55% 22%, rgba(245, 139, 60, 0.34) 0%, rgba(245, 139, 60, 0) 76%)',
          pointerEvents: 'none',
        }}
      />
    )}
    {children}
  </div>
);

/** Subtle 35mm fine optical film grain eliminates plastic CSS flatness */
export const OpticalFilmGrain: React.FC<{opacity?: number; id?: string}> = ({
  opacity = 0.03,
  id = 'magicoolFilmGrain',
}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'overlay', zIndex: 90}}>
    <svg width="100%" height="100%">
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  </AbsoluteFill>
);
