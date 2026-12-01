'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { useCms } from './CmsProvider';
import { EditorialImage } from './EditorialImage';
import { filterGalleryItems, GALLERY_CATEGORIES } from '@/lib/cms-logic';

export function GalleryClient() {
  const { cms } = useCms();
  const { gallery, settings } = cms;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video'>(
    'all',
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = useMemo(
    () => filterGalleryItems(gallery, selectedCategory, mediaFilter),
    [gallery, selectedCategory, mediaFilter],
  );

  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + filtered.length) % filtered.length,
    );
  }, [filtered.length]);
  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % filtered.length,
    );
  }, [filtered.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activeItem = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div className="bg-[#F7F4EF] min-h-screen pb-24">
      {/* Header */}
      <section className="bg-[#171717] text-[#F7F4EF] border-b border-[#2A2A2A] py-16 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto space-y-4">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B99A65]">
            {settings.businessName} · Visual Archive
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#F7F4EF]">
            Store & Lookbook Gallery
          </h1>
          <p className="text-sm sm:text-base text-[#E8DED1]/80 max-w-2xl leading-relaxed">
            Explore showroom interiors, seasonal garment displays, fashion
            collections, and behind-the-scenes videos from our store in{' '}
            {settings.locationLabel}.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 pb-6 border-b border-[#E8DED1] space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...GALLERY_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#171717] text-[#F7F4EF] border-[#171717]'
                  : 'bg-white text-[#252525] border-[#E8DED1] hover:border-[#B99A65]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            {(
              [
                { id: 'all', label: 'All Media' },
                { id: 'image', label: 'Photos' },
                { id: 'video', label: 'Videos' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMediaFilter(opt.id)}
                className={`px-3 py-1.5 rounded-sm transition-colors ${
                  mediaFilter === opt.id
                    ? 'bg-[#E8DED1] text-[#171717] font-medium'
                    : 'text-[#77736D] hover:text-[#171717]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#77736D] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
          </p>
        </div>
      </section>

      {/* Editorial Masonry Grid */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E8DED1] p-12 text-center max-w-lg mx-auto space-y-3">
            <h2 className="font-display text-2xl font-medium text-[#171717]">
              No media in this view yet
            </h2>
            <p className="text-sm text-[#77736D]">
              Select another category or add new store photos and videos from
              Owner Studio.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setMediaFilter('all');
              }}
              className="px-5 py-2.5 text-xs font-medium bg-[#171717] text-[#F7F4EF] rounded-sm"
            >
              Show All Media
            </button>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filtered.map((item, idx) => (
              <figure
                key={item.id}
                className="break-inside-avoid bg-white border border-[#E8DED1] overflow-hidden group"
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Open ${item.title} in lightbox`}
                  className="block w-full text-left relative overflow-hidden bg-[#171717]/5"
                >
                  {item.mediaType === 'video' ? (
                    <div className="relative aspect-video bg-[#171717]">
                      <video
                        src={item.url}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover opacity-90"
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-[#171717]/85 border border-[#B99A65] text-[#F7F4EF] flex items-center justify-center">
                          <Play className="w-5 h-5 ml-0.5" />
                        </span>
                      </span>
                    </div>
                  ) : (
                    <div className="overflow-hidden">
                      <EditorialImage
                        src={item.url}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                </button>
                <figcaption className="p-4 space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-[#B99A65]">
                    {item.category}
                  </p>
                  <h2 className="font-display text-xl font-medium text-[#171717]">
                    {item.title}
                  </h2>
                  {item.caption && (
                    <p className="text-xs leading-relaxed text-[#77736D]">
                      {item.caption}
                    </p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-[#171717]/95 flex flex-col justify-between p-4 sm:p-8"
          onClick={closeLightbox}
        >
          <div className="flex items-center justify-between text-[#F7F4EF]">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#B99A65]">
                {activeItem.category}
              </p>
              <p className="font-display text-2xl">{activeItem.title}</p>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center relative my-4"
            onClick={(e) => e.stopPropagation()}
          >
            {filtered.length > 1 && (
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous gallery item"
                className="absolute left-0 sm:left-4 z-10 w-11 h-11 rounded-full bg-[#171717]/80 border border-white/20 text-white hover:border-[#B99A65] flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {activeItem.mediaType === 'video' ? (
              <video
                src={activeItem.url}
                controls
                autoPlay
                playsInline
                className="max-h-[75vh] max-w-4xl w-full bg-black"
              />
            ) : (
              <img
                src={activeItem.url}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] max-w-full w-auto object-contain"
              />
            )}

            {filtered.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                aria-label="Next gallery item"
                className="absolute right-0 sm:right-4 z-10 w-11 h-11 rounded-full bg-[#171717]/80 border border-white/20 text-white hover:border-[#B99A65] flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {activeItem.caption && (
            <p className="text-center text-sm text-[#E8DED1]/80 max-w-2xl mx-auto">
              {activeItem.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
