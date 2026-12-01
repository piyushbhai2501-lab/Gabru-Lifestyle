'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Expand,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { useCms } from './CmsProvider';
import { EditorialImage } from './EditorialImage';
import { ProductCard } from './ProductCard';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatInrPrice,
  getRelatedProducts,
} from '@/lib/cms-logic';

export function ProductDetailClient({ productId }: { productId: string }) {
  const { cms } = useCms();
  const { settings, categories, products } = cms;

  const product = products.find(
    (p) => p.id === productId || p.slug === productId,
  );
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-medium text-[#171717]">
          Product Not Found
        </h1>
        <p className="text-sm text-[#77736D]">
          This garment may have been moved or updated in our catalog.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 text-xs font-medium bg-[#171717] text-[#F7F4EF] rounded-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Collections</span>
        </Link>
      </div>
    );
  }

  const category = categoryMap.get(product.categoryId);
  const images = product.images.length > 0 ? product.images : [''];
  const activeImage = images[activeImageIdx] ?? images[0];
  const formattedPrice = formatInrPrice(product.price);

  const effectiveSize =
    selectedSize || (product.sizes.length === 1 ? product.sizes[0] : '');
  const effectiveColor =
    selectedColor || (product.colors.length === 1 ? product.colors[0] : '');

  const whatsappUrl = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: buildProductWhatsAppMessage({
      businessName: settings.businessName,
      productName: product.name,
      selectedSize: effectiveSize || undefined,
      selectedColor: effectiveColor || undefined,
    }),
  });

  const related = getRelatedProducts(product, products, 3);

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : '';
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — ${settings.businessName}`,
          text: product.description || product.name,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && shareUrl) {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="bg-[#F7F4EF] min-h-screen pb-24">
      {/* Breadcrumb */}
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-8 pb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#77736D]"
        >
          <Link href="/" className="hover:text-[#171717]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/shop" className="hover:text-[#171717]">
            Collections
          </Link>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="hover:text-[#171717]"
              >
                {category.name}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#171717] truncate">{product.name}</span>
        </nav>
      </div>

      {/* Contiguous Product Module */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-white border border-[#E8DED1] group">
              <EditorialImage
                src={activeImage}
                alt={product.name}
                fallbackLabel={product.name}
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              {activeImage && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#171717]/85 text-[#F7F4EF] hover:bg-[#171717] transition-colors rounded-sm"
                >
                  <Expand className="w-3.5 h-3.5 text-[#B99A65]" />
                  <span>Zoom</span>
                </button>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`aspect-[3/4] overflow-hidden border transition-all ${
                      activeImageIdx === idx
                        ? 'border-[#171717] ring-1 ring-[#171717]'
                        : 'border-[#E8DED1] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <EditorialImage
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {product.videoUrl && (
              <div className="border border-[#E8DED1] bg-white p-4 space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-[#77736D]">
                  Garment Movement & Detail Video
                </p>
                <video
                  src={product.videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full aspect-video bg-[#171717] object-contain"
                />
              </div>
            )}
          </div>

          {/* Right: Sticky Purchase / Enquiry Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 bg-white border border-[#E8DED1] p-6 sm:p-8 space-y-6">
            <div className="space-y-3 border-b border-[#E8DED1] pb-5">
              <div className="flex items-center gap-2 text-xs tracking-wide text-[#77736D]">
                <span>{category?.name ?? 'Collection'}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#171717] font-medium">
                  {product.availability}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#171717] leading-tight">
                {product.name}
              </h1>

              {formattedPrice ? (
                <p className="text-xl font-semibold text-[#171717] tabular-nums">
                  {formattedPrice}
                </p>
              ) : (
                <p className="text-sm text-[#77736D]">
                  Available in store — enquire on WhatsApp for pricing
                </p>
              )}
            </div>

            {product.description && (
              <p className="text-sm sm:text-base leading-relaxed text-[#252525]">
                {product.description}
              </p>
            )}

            {/* Available Sizes (only if provided) */}
            {product.sizes.length > 0 && (
              <div className="space-y-2.5">
                <span className="block text-xs font-medium uppercase tracking-wider text-[#77736D]">
                  Available Sizes
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = effectiveSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() =>
                          setSelectedSize((prev) => (prev === size ? '' : size))
                        }
                        className={`min-w-[44px] h-10 px-3 text-xs font-medium border rounded-sm transition-colors ${
                          active
                            ? 'bg-[#171717] text-[#F7F4EF] border-[#171717]'
                            : 'bg-[#F7F4EF] text-[#171717] border-[#E8DED1] hover:border-[#171717]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Colors (only if provided) */}
            {product.colors.length > 0 && (
              <div className="space-y-2.5">
                <span className="block text-xs font-medium uppercase tracking-wider text-[#77736D]">
                  Available Colors
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = effectiveColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() =>
                          setSelectedColor((prev) =>
                            prev === color ? '' : color,
                          )
                        }
                        className={`px-3.5 py-2 text-xs font-medium border rounded-sm transition-colors ${
                          active
                            ? 'bg-[#171717] text-[#F7F4EF] border-[#171717]'
                            : 'bg-[#F7F4EF] text-[#171717] border-[#E8DED1] hover:border-[#171717]'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary WhatsApp & Share CTAs */}
            <div className="space-y-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2A2A2A] transition-colors rounded-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#B99A65]" />
                <span>Enquire on WhatsApp</span>
              </a>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#E8DED1] text-[#252525] hover:border-[#171717] transition-colors rounded-sm"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#B99A65]" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share Piece</span>
                    </>
                  )}
                </button>

                <Link
                  href="/contact"
                  className="text-xs font-medium text-[#77736D] hover:text-[#171717] underline underline-offset-4"
                >
                  Visit Store in {settings.locationLabel}
                </Link>
              </div>
            </div>

            {/* Fabric, Features & Care (strictly rendered only if provided) */}
            {(product.fabric ||
              product.features.length > 0 ||
              product.careInstructions) && (
              <div className="pt-5 border-t border-[#E8DED1] space-y-4 text-sm">
                {product.fabric && (
                  <div>
                    <h2 className="text-xs font-medium uppercase tracking-wider text-[#77736D] mb-1">
                      Fabric
                    </h2>
                    <p className="text-[#252525]">{product.fabric}</p>
                  </div>
                )}

                {product.features.length > 0 && (
                  <div>
                    <h2 className="text-xs font-medium uppercase tracking-wider text-[#77736D] mb-1.5">
                      Garment Details
                    </h2>
                    <ul className="space-y-1.5 text-[#252525]">
                      {product.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="text-[#B99A65] mt-0.5"
                          >
                            ·
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {product.careInstructions && (
                  <div>
                    <h2 className="text-xs font-medium uppercase tracking-wider text-[#77736D] mb-1">
                      Care Instructions
                    </h2>
                    <p className="text-[#77736D]">{product.careInstructions}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 mt-12 border-t border-[#E8DED1]">
          <div className="flex items-end justify-between gap-4 pb-8">
            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                Curated Pairings
              </p>
              <h2 className="font-display text-3xl font-medium text-[#171717]">
                You May Also Like
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-medium text-[#171717] hover:text-[#B99A65] underline underline-offset-4"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                category={categoryMap.get(item.categoryId)}
                settings={settings}
              />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom Modal */}
      {zoomOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${product.name}`}
          className="fixed inset-0 z-50 bg-[#171717]/95 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoomed image"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-3xl max-h-[88vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeImage}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
