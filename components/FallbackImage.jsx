'use client';

import { useEffect, useState } from 'react';
import { placeholder } from '@/lib/helpers';

export default function FallbackImage({ src, label, index = 0, className = '' }) {
  const fallback = placeholder(label, index);
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={label}
      className={className}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
    />
  );
}
