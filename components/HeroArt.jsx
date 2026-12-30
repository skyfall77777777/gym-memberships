'use client';

import { useEffect, useState } from 'react';
import { CONFIG } from '@/lib/config';

export default function HeroArt() {
  const [heroUrl, setHeroUrl] = useState('');

  useEffect(() => {
    if (!CONFIG.heroImage) return;
    const img = new window.Image();
    img.onload = () => setHeroUrl(CONFIG.heroImage);
    img.src = CONFIG.heroImage;
  }, []);

  return (
    <div className="hero-art" id="heroArt" aria-hidden="true">
      {heroUrl ? (
        <img src={heroUrl} alt="" />
      ) : (
        <svg viewBox="0 0 600 600">
          <defs>
            <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4a4d55" />
              <stop offset=".5" stopColor="#15161a" />
              <stop offset="1" stopColor="#050506" />
            </linearGradient>
          </defs>
          <circle
            cx="300"
            cy="300"
            r="230"
            fill="url(#steel)"
            stroke="#e5242a"
            strokeWidth="3"
          />
          <circle cx="300" cy="300" r="185" fill="none" stroke="#000" strokeWidth="22" />
          <circle cx="300" cy="300" r="120" fill="none" stroke="#3a3d44" strokeWidth="3" />
          <circle
            cx="300"
            cy="300"
            r="48"
            fill="#08080a"
            stroke="#8b8e96"
            strokeWidth="12"
          />
          <text
            x="300"
            y="212"
            fill="#b9bcc4"
            fontFamily="var(--font-anton), Anton, Impact, sans-serif"
            fontSize="44"
            textAnchor="middle"
            letterSpacing="8"
          >
            IRONPULSE
          </text>
          <text
            x="300"
            y="418"
            fill="#e5242a"
            fontFamily="var(--font-anton), Anton, Impact, sans-serif"
            fontSize="56"
            textAnchor="middle"
          >
            20 KG
          </text>
        </svg>
      )}
    </div>
  );
}
