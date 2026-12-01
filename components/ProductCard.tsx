'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import type { Category, Product, SiteSettings } from '@/lib/cms-types';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatInrPrice,
} from '@/lib/cms-logic';
import { EditorialImage } from './EditorialImage';

interface ProductCardProps {
  product: Product;
  category?: Category;
  settings: SiteSettings;
}

export function ProductCard({ product, category, settings }: ProductCardProps) {
  const formattedPrice = formatInrPrice(product.price);
  const whatsappUrl = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: buildProductWhatsAppMessage({
      businessName: settings.businessName,
      productName: product.name,
    }),
  });

  const secondaryImage =
    product.images.length > 1 ? product.images[1] : undefined;

  return (
    <article className="group flex flex-col bg-white border border-[#E8DED1] transition-transform duration-300 hover:-translate-y-0.5">
      {/* Media frame: uniform 3:4 portrait aspect with hover zoom & optional secondary image crossfade */}
      <Link
        href={`/products/${product.id}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#E8DED1]/40 block"
      >
        <EditorialImage
          src={product.images[0]}
          alt={`${product.name} — ${category?.name ?? 'Gabru LifeStyle'}`}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {secondaryImage && (
          <EditorialImage
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            fallbackLabel={product.name}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.04]"
          />
        )}
      </Link>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Zero-pill unboxed metadata */}
          <div className="flex items-center gap-2 text-xs tracking-wide text-[#77736D]">
            <span className="truncate">{category?.name ?? 'Collection'}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                product.availability === 'Sold Out'
                  ? 'text-[#77736D]'
                  : 'text-[#252525]'
              }
            >
              {product.availability}
            </span>
          </div>

          <h3 className="font-display text-xl font-medium text-[#171717] leading-snug">
            <Link
              href={`/products/${product.id}`}
              className="hover:text-[#B99A65] transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          {formattedPrice ? (
            <p className="text-sm font-medium text-[#252525] tabular-nums">
              {formattedPrice}
            </p>
          ) : (
            <p className="text-xs text-[#77736D]">Price on store enquiry</p>
          )}
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-[#E8DED1]/80 flex items-center justify-between gap-3">
          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] hover:text-[#B99A65] transition-colors whitespace-nowrap py-1.5"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Enquire on WhatsApp about ${product.name}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2B2B2B] transition-colors rounded-sm whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#B99A65]" />
            <span>Enquire</span>
          </a>
        </div>
      </div>
    </article>
  );
}
