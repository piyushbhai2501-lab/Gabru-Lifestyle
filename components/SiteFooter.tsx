'use client';

import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCms } from './CmsProvider';
import { buildGoogleMapsFallbackUrl, buildWhatsAppUrl } from '@/lib/cms-logic';

export function SiteFooter() {
  const { cms } = useCms();
  const { settings } = cms;

  const whatsappHref = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: `Hello ${settings.businessName}, I would like to connect regarding your store in ${settings.locationLabel}.`,
  });

  const mapsHref = buildGoogleMapsFallbackUrl(settings);
  const hasInstagram = Boolean(settings.instagramUrl?.trim());
  const hasFacebook = Boolean(settings.facebookUrl?.trim());

  return (
    <footer className="bg-[#171717] text-[#F7F4EF] border-t border-[#2A2A2A]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link
              href="/"
              className="font-display text-3xl font-semibold tracking-tight text-[#F7F4EF] inline-block"
            >
              {settings.businessName}
            </Link>
            <p className="text-sm leading-relaxed text-[#E8DED1]/80 max-w-xs">
              Curated menswear, womenswear, and celebratory Indian attire
              presented in our physical showroom in {settings.locationLabel}.
            </p>
            <p className="text-xs text-[#B99A65]">
              Curated by {settings.ownerName}
            </p>
          </div>

          {/* Explore Links */}
          <div className="space-y-4">
            <h3 className="font-sans-ui text-xs font-semibold tracking-widest uppercase text-[#B99A65]">
              Showroom
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E8DED1]/85">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-white transition-colors"
                >
                  Shop & Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="hover:text-white transition-colors"
                >
                  Store Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact & Visit Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Visit & Direct Contact */}
          <div className="space-y-4">
            <h3 className="font-sans-ui text-xs font-semibold tracking-widest uppercase text-[#B99A65]">
              Visit & Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#E8DED1]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B99A65] mt-0.5 shrink-0" />
                <div>
                  {settings.streetAddress && (
                    <span className="block">{settings.streetAddress}</span>
                  )}
                  <span>{settings.locationLabel}</span>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-xs text-[#B99A65] hover:underline mt-1"
                  >
                    View on Google Maps
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B99A65] shrink-0" />
                <a
                  href={`tel:+91${settings.contactNumber.replace(/\D/g, '')}`}
                  className="tabular-nums hover:text-white transition-colors"
                >
                  +91 {settings.contactNumber}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#B99A65] shrink-0" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Enquiry
                </a>
              </li>
            </ul>
          </div>

          {/* Social & Owner Management */}
          <div className="space-y-4">
            <h3 className="font-sans-ui text-xs font-semibold tracking-widest uppercase text-[#B99A65]">
              Connect & Manage
            </h3>
            <div className="flex flex-col gap-3 text-sm text-[#E8DED1]/85">
              {hasInstagram ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#B99A65]" />
                  <span>Instagram</span>
                </a>
              ) : (
                <Link
                  href="/contact#social-profiles"
                  className="inline-flex items-center gap-2.5 text-[#E8DED1]/70 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#B99A65]" />
                  <span>Instagram (Setup Pending)</span>
                </Link>
              )}

              {hasFacebook ? (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Facebook className="w-4 h-4 text-[#B99A65]" />
                  <span>Facebook</span>
                </a>
              ) : (
                <Link
                  href="/contact#social-profiles"
                  className="inline-flex items-center gap-2.5 text-[#E8DED1]/70 hover:text-white transition-colors"
                >
                  <Facebook className="w-4 h-4 text-[#B99A65]" />
                  <span>Facebook (Setup Pending)</span>
                </Link>
              )}

              {settings.storeHours && (
                <p className="text-xs text-[#E8DED1]/60 pt-2 leading-relaxed">
                  Hours: {settings.storeHours}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#2A2A2A] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DED1]/60">
          <p>
            © {new Date().getFullYear()} {settings.businessName}.{' '}
            {settings.locationLabel}.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/shop" className="hover:text-white transition-colors">
              Catalog
            </Link>
            <Link
              href="/contact"
              className="hover:text-white transition-colors"
            >
              Enquire
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Owner Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
