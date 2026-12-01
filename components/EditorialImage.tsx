'use client';

import React, { useState } from 'react';

interface EditorialImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function EditorialImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel = 'Gabru LifeStyle',
  loading = 'lazy',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);
  const cleanSrc = src?.trim() ?? '';

  if (!cleanSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#E8DED1] via-[#F7F4EF] to-[#DFD2C0] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <span className="font-display text-2xl tracking-wide text-[#171717]">
          {fallbackLabel}
        </span>
        <span className="mt-2 text-xs tracking-wider text-[#77736D]">
          Jobner · Rajasthan
        </span>
      </div>
    );
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
