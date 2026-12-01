'use client';

import React, { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useCms } from './CmsProvider';
import { EditorialImage } from './EditorialImage';
import { ProductCard } from './ProductCard';
import { filterProducts } from '@/lib/cms-logic';

type CollectionTag = 'all' | 'new-arrivals' | 'best-sellers' | 'featured';

export function ShopClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { cms } = useCms();
  const { settings, categories, products } = cms;

  const visibleCategories = categories.filter((c) => c.visible);
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const selectedCategory = searchParams.get('category') || 'all';
  const rawTag = searchParams.get('tag') as CollectionTag;
  const selectedTag: CollectionTag = [
    'all',
    'new-arrivals',
    'best-sellers',
    'featured',
  ].includes(rawTag)
    ? rawTag
    : 'all';

  const [searchQuery, setSearchQuery] = useState('');

  const updateParams = (nextCategory: string, nextTag: CollectionTag) => {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== 'all') {
      params.set('category', nextCategory);
    }
    if (nextTag && nextTag !== 'all') {
      params.set('tag', nextTag);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const setSelectedCategory = (cat: string) => updateParams(cat, selectedTag);
  const setSelectedTag = (tag: CollectionTag) =>
    updateParams(selectedCategory, tag);

  const activeCategoryObj = visibleCategories.find(
    (c) => c.slug === selectedCategory,
  );

  const filteredProducts = filterProducts(products, categories, {
    categorySlug: selectedCategory,
    collectionTag: selectedTag,
    searchQuery,
  });

  const resetFilters = () => {
    setSearchQuery('');
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      {/* Collection Banner */}
      <section className="bg-[#171717] text-[#F7F4EF] border-b border-[#2A2A2A]">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 px-5 sm:px-8 py-14 lg:py-16 flex flex-col justify-center space-y-4">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
              {settings.businessName} · Digital Showroom
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#F7F4EF] text-balance">
              {activeCategoryObj
                ? activeCategoryObj.name
                : selectedTag === 'new-arrivals'
                  ? 'New Arrivals'
                  : selectedTag === 'best-sellers'
                    ? 'Best Sellers'
                    : 'Shop & Collections'}
            </h1>
            <p className="text-sm sm:text-base text-[#E8DED1]/80 max-w-xl leading-relaxed">
              {activeCategoryObj?.description ||
                `Explore garments currently curated at our ${settings.locationLabel} showroom. Tap any piece for fabric details, sizing, and direct WhatsApp enquiry.`}
            </p>
          </div>
          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[280px] overflow-hidden">
            <EditorialImage
              src={
                activeCategoryObj?.bannerImage || settings.storeExperienceImage
              }
              alt={activeCategoryObj?.name || 'Gabru LifeStyle Collections'}
              fallbackLabel={activeCategoryObj?.name || settings.businessName}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#171717] via-[#171717]/30 to-transparent"
            />
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 pb-6 border-b border-[#E8DED1] space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Clothing Categories"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-[#171717] text-[#F7F4EF] border-[#171717]'
                  : 'bg-white text-[#252525] border-[#E8DED1] hover:border-[#B99A65]'
              }`}
            >
              All Categories
            </button>
            {visibleCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.slug)}
                className={`px-4 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === category.slug
                    ? 'bg-[#171717] text-[#F7F4EF] border-[#171717]'
                    : 'bg-white text-[#252525] border-[#E8DED1] hover:border-[#B99A65]'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search garments, fabrics..."
              aria-label="Search clothing catalog"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#E8DED1] rounded-sm text-[#171717] placeholder:text-[#77736D] focus:outline-none focus:border-[#171717]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#77736D] hover:text-[#171717]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Collection Tag Segmented Filter + Result Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#77736D] mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Edit:</span>
            </span>
            {(
              [
                { id: 'all', label: 'All Pieces' },
                { id: 'new-arrivals', label: 'New Arrivals' },
                { id: 'best-sellers', label: 'Best Sellers' },
                { id: 'featured', label: 'Featured' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTag(tab.id)}
                className={`px-3 py-1.5 rounded-sm transition-colors whitespace-nowrap ${
                  selectedTag === tab.id
                    ? 'bg-[#E8DED1] text-[#171717] font-medium'
                    : 'text-[#77736D] hover:text-[#171717]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-[#77736D] tabular-nums">
            Showing {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'garment' : 'garments'}
          </p>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 pb-24">
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E8DED1] p-12 text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-display text-2xl font-medium text-[#171717]">
              No matching pieces found
            </h2>
            <p className="text-sm text-[#77736D]">
              Try clearing your filters or search term to browse all pieces
              currently available at {settings.businessName}.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 text-xs font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2B2B2B] transition-colors rounded-sm"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                category={categoryMap.get(product.categoryId)}
                settings={settings}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
