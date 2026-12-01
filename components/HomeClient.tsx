'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Instagram,
  MapPin,
  MessageCircle,
  Play,
} from 'lucide-react';
import { useCms } from './CmsProvider';
import { EditorialImage } from './EditorialImage';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';
import { buildWhatsAppUrl } from '@/lib/cms-logic';

export function HomeClient() {
  const { cms } = useCms();
  const { settings, categories, products, gallery } = cms;

  const visibleCategories = categories.filter((c) => c.visible);
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const visibleProducts = products.filter(
    (p) => !p.categoryId || categoryMap.get(p.categoryId)?.visible !== false,
  );

  const newArrivals = visibleProducts
    .filter((p) => p.isNewArrival)
    .slice(0, 3);
  const bestSellers = visibleProducts
    .filter((p) => p.isBestSeller)
    .slice(0, 3);

  const galleryPreview = (
    gallery.some((g) => g.featuredOnHome)
      ? gallery.filter((g) => g.featuredOnHome)
      : gallery
  ).slice(0, 4);

  const socialGrid = gallery.slice(0, 4);

  const whatsappGeneralUrl = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: `Hello ${settings.businessName}, I would like to explore your clothing collections and visit your store in ${settings.locationLabel}.`,
  });

  const hasInstagram = Boolean(settings.instagramUrl?.trim());

  return (
    <div className="bg-[#F7F4EF] text-[#252525]">
      {/* 1. Cinematic Hero Section */}
      <section className="relative bg-[#171717] text-[#F7F4EF] overflow-hidden">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[540px] lg:min-h-[680px]">
          <div className="lg:col-span-6 px-5 sm:px-8 py-10 sm:py-14 lg:py-20 flex flex-col justify-center gap-4 sm:gap-6 z-10">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-medium tracking-[0.2em] uppercase text-[#B99A65]"
            >
              {settings.heroEyebrow}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.08] font-medium tracking-tight text-[#F7F4EF] text-balance"
            >
              {settings.heroHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.16,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="text-sm sm:text-base leading-relaxed text-[#E8DED1]/85 max-w-xl"
            >
              {settings.heroIntro}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.24,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1"
            >
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 text-sm font-medium bg-[#B99A65] text-[#171717] hover:bg-[#C9AC79] transition-colors rounded-sm whitespace-nowrap"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 text-sm font-medium border border-[#E8DED1]/40 text-[#F7F4EF] hover:border-[#B99A65] hover:text-[#B99A65] transition-colors rounded-sm whitespace-nowrap"
              >
                <span>Explore Our Store</span>
              </Link>
            </motion.div>
          </div>

          <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[420px] lg:min-h-full overflow-hidden">
            <EditorialImage
              src={settings.heroImage}
              alt={`${settings.businessName} campaign photography in Rajasthan`}
              fallbackLabel={settings.businessName}
              loading="eager"
              className="w-full h-full object-cover object-top lg:object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#171717] via-[#171717]/30 to-transparent lg:via-transparent"
            />
          </div>
        </div>
      </section>

      {/* 2. Featured Clothing Collections */}
      {visibleCategories.length > 0 && (
        <section className="py-20 md:py-24 px-5 sm:px-8 max-w-[1280px] mx-auto">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[#E8DED1]">
              <div className="space-y-2">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                  Curated Wardrobe
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-medium text-[#171717] text-balance">
                  Featured Collections
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#171717] hover:text-[#B99A65] transition-colors whitespace-nowrap"
              >
                <span>Explore Full Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {visibleCategories.slice(0, 6).map((cat, index) => (
              <Reveal key={cat.id} delay={index * 0.05}>
                <Link
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group block bg-white border border-[#E8DED1] overflow-hidden transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8DED1]/40">
                    <EditorialImage
                      src={cat.bannerImage}
                      alt={`${cat.name} collection at ${settings.businessName}`}
                      fallbackLabel={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-6 flex items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display text-2xl font-medium text-[#171717] group-hover:text-[#B99A65] transition-colors truncate">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-sm text-[#77736D] line-clamp-2">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#B99A65] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 3. New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-20 md:py-24 bg-white border-y border-[#E8DED1]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10">
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                    Just Landed In Store
                  </p>
                  <h2 className="font-display text-3xl md:text-4xl font-medium text-[#171717]">
                    New Arrivals
                  </h2>
                </div>
                <Link
                  href="/shop?tag=new-arrivals"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#171717] hover:text-[#B99A65] transition-colors whitespace-nowrap"
                >
                  <span>View All New Arrivals</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {newArrivals.map((product, idx) => (
                <Reveal key={product.id} delay={idx * 0.06}>
                  <ProductCard
                    product={product}
                    category={categoryMap.get(product.categoryId)}
                    settings={settings}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Visual Brand Story */}
      <section className="py-20 md:py-28 px-5 sm:px-8 max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-6">
            <div className="aspect-[3/4] lg:aspect-auto lg:h-full min-h-[420px] overflow-hidden border border-[#E8DED1] bg-[#E8DED1]/40">
              <EditorialImage
                src={settings.brandStoryImage}
                alt={`${settings.businessName} menswear tailoring story`}
                fallbackLabel={settings.businessName}
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal
            delay={0.1}
            className="lg:col-span-6 flex flex-col justify-center space-y-6 py-4"
          >
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
              Our Brand Story
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] leading-[1.12] font-medium text-[#171717] text-balance">
              {settings.brandStoryHeadline}
            </h2>
            <p className="text-base leading-relaxed text-[#77736D]">
              {settings.brandStoryBody}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-6 text-sm">
              <div>
                <span className="block text-xs uppercase tracking-wider text-[#77736D]">
                  Proprietor
                </span>
                <span className="font-medium text-[#171717]">
                  {settings.ownerName}
                </span>
              </div>
              <span aria-hidden="true" className="text-[#E8DED1]">
                |
              </span>
              <div>
                <span className="block text-xs uppercase tracking-wider text-[#77736D]">
                  Showroom Location
                </span>
                <span className="font-medium text-[#171717]">
                  {settings.locationLabel}
                </span>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-[#F7F4EF] transition-colors rounded-sm"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="py-20 md:py-24 bg-[#E8DED1]/35 border-y border-[#E8DED1]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10">
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                    Customer Favorites
                  </p>
                  <h2 className="font-display text-3xl md:text-4xl font-medium text-[#171717]">
                    Best Sellers
                  </h2>
                </div>
                <Link
                  href="/shop?tag=best-sellers"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#171717] hover:text-[#B99A65] transition-colors whitespace-nowrap"
                >
                  <span>Browse Best Sellers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {bestSellers.map((product, idx) => (
                <Reveal key={product.id} delay={idx * 0.06}>
                  <ProductCard
                    product={product}
                    category={categoryMap.get(product.categoryId)}
                    settings={settings}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Store Experience Section */}
      <section className="py-20 md:py-28 px-5 sm:px-8 max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <Reveal className="lg:col-span-5 flex flex-col justify-center space-y-6 order-2 lg:order-1">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
              In-Store Experience
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#171717] leading-tight text-balance">
              {settings.storeExperienceHeadline}
            </h2>
            <p className="text-base leading-relaxed text-[#77736D]">
              {settings.storeExperienceBody}
            </p>

            <div className="pt-2 space-y-3 border-t border-[#E8DED1] text-sm">
              <div className="flex items-start gap-2.5 pt-2">
                <MapPin className="w-4 h-4 text-[#B99A65] mt-0.5 shrink-0" />
                <div>
                  <span className="font-medium text-[#171717] block">
                    {settings.locationLabel}
                  </span>
                  {settings.streetAddress && (
                    <span className="text-[#77736D] block">
                      {settings.streetAddress}
                    </span>
                  )}
                </div>
              </div>
              {settings.storeHours && (
                <p className="text-xs text-[#77736D] pl-6">
                  {settings.storeHours}
                </p>
              )}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2B2B2B] transition-colors rounded-sm"
              >
                <span>Plan Your Visit</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappGeneralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#E8DED1] bg-white text-[#171717] hover:border-[#B99A65] transition-colors rounded-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#B99A65]" />
                <span>Message Akshay</span>
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7 order-1 lg:order-2">
            <div className="aspect-[16/10] lg:h-full min-h-[340px] overflow-hidden border border-[#E8DED1] bg-[#E8DED1]/40">
              <EditorialImage
                src={settings.storeExperienceImage}
                alt={`${settings.businessName} showroom interior in ${settings.locationLabel}`}
                fallbackLabel={settings.businessName}
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Fashion Photography Gallery Preview */}
      {galleryPreview.length > 0 && (
        <section className="py-20 bg-white border-t border-[#E8DED1] px-5 sm:px-8">
          <div className="max-w-[1280px] mx-auto">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10">
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                    Visual Lookbook
                  </p>
                  <h2 className="font-display text-3xl md:text-4xl font-medium text-[#171717]">
                    From the Showroom Gallery
                  </h2>
                </div>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#171717] hover:text-[#B99A65] transition-colors whitespace-nowrap"
                >
                  <span>View Complete Gallery</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {galleryPreview.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.05}>
                  <Link
                    href="/gallery"
                    className="group block relative aspect-[3/4] overflow-hidden bg-[#E8DED1]/40 border border-[#E8DED1]"
                  >
                    {item.mediaType === 'video' ? (
                      <div className="w-full h-full relative bg-[#171717] flex items-center justify-center">
                        <video
                          src={item.url}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover opacity-85"
                        />
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="w-12 h-12 rounded-full bg-[#171717]/80 text-[#F7F4EF] flex items-center justify-center border border-[#B99A65]">
                            <Play className="w-5 h-5 ml-0.5" />
                          </span>
                        </span>
                      </div>
                    ) : (
                      <EditorialImage
                        src={item.url}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 text-[#F7F4EF]">
                      <p className="text-[11px] uppercase tracking-wider text-[#B99A65]">
                        {item.category}
                      </p>
                      <p className="font-display text-lg leading-snug mt-0.5">
                        {item.title}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Instagram-Inspired Social Showcase */}
      <section className="py-20 px-5 sm:px-8 max-w-[1280px] mx-auto">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                Social Journal
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-medium text-[#171717]">
                Style Moments & Social Updates
              </h2>
            </div>
            {hasInstagram ? (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium border border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-[#F7F4EF] transition-colors rounded-sm whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 text-[#B99A65]" />
                <span>Follow on Instagram</span>
              </a>
            ) : (
              <Link
                href="/contact#social-profiles"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#77736D] hover:text-[#171717] transition-colors whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 text-[#B99A65]" />
                <span>Connect Social Profiles in Owner Studio</span>
              </Link>
            )}
          </div>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {socialGrid.map((item) => (
            <Link
              key={`social-${item.id}`}
              href={hasInstagram ? settings.instagramUrl : '/gallery'}
              target={hasInstagram ? '_blank' : undefined}
              rel={hasInstagram ? 'noopener noreferrer' : undefined}
              className="group relative aspect-square overflow-hidden bg-[#E8DED1]/40 border border-[#E8DED1]"
            >
              {item.mediaType === 'video' ? (
                <video
                  src={item.url}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <EditorialImage
                  src={item.url}
                  alt={item.title}
                  fallbackLabel={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-end p-4 opacity-0 group-hover:opacity-100">
                <span className="text-xs text-white font-medium truncate">
                  {item.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. Final Editorial CTA */}
      <section className="bg-[#171717] text-[#F7F4EF] py-20 px-5 sm:px-8 border-t border-[#2A2A2A]">
        <Reveal>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B99A65]">
              {settings.businessName} · {settings.locationLabel}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium leading-tight text-balance">
              Visit Our Showroom or Enquire Directly on WhatsApp
            </h2>
            <p className="text-base text-[#E8DED1]/80 max-w-xl mx-auto leading-relaxed">
              Looking for a specific size, occasion outfit, or latest arrival?
              Browse our catalog online and connect directly with{' '}
              {settings.ownerName} before stepping into the store.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-medium bg-[#B99A65] text-[#171717] hover:bg-[#C9AC79] transition-colors rounded-sm"
              >
                <span>Browse Collections</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappGeneralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-medium border border-[#E8DED1]/40 text-[#F7F4EF] hover:border-[#B99A65] transition-colors rounded-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#B99A65]" />
                <span>WhatsApp +91 {settings.contactNumber}</span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
