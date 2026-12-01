'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Instagram, Menu, X } from 'lucide-react';
import { useCms } from './CmsProvider';
import { buildWhatsAppUrl } from '@/lib/cms-logic';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Collections' },
  { href: '/about', label: 'About Us' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { cms } = useCms();
  const { settings } = cms;
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const whatsappHref = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: `Hello ${settings.businessName}, I would like to explore your latest clothing collection.`,
  });

  const instagramHref = settings.instagramUrl?.trim()
    ? settings.instagramUrl.trim()
    : '/contact#social-profiles';
  const instagramExternal = Boolean(settings.instagramUrl?.trim());

  const showAnnouncement =
    settings.announcementEnabled &&
    Boolean(settings.announcementText?.trim()) &&
    !bannerDismissed &&
    !pathname.startsWith('/admin');

  return (
    <div className="sticky top-0 z-40">
      {showAnnouncement && (
        <div className="bg-[#171717] text-[#F7F4EF] border-b border-[#2B2B2B] px-10 h-9 flex items-center justify-center relative text-xs tracking-wide">
          <p className="truncate max-w-full text-center">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#B99A65] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-[#F7F4EF]/95 backdrop-blur-md border-b border-[#E8DED1]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            href="/"
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#171717] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
          >
            {settings.businessName}
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#77736D]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#171717]'
                      : 'text-[#77736D] hover:text-[#171717]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#B99A65]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Instagram icon + Primary WhatsApp action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={instagramHref}
              target={instagramExternal ? '_blank' : undefined}
              rel={instagramExternal ? 'noopener noreferrer' : undefined}
              aria-label="Gabru LifeStyle Instagram"
              title={
                instagramExternal
                  ? 'Visit Instagram Profile'
                  : 'Instagram Profile & Social Links'
              }
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-md text-[#252525] hover:text-[#B99A65] hover:bg-[#E8DED1]/60 transition-colors"
            >
              <Instagram className="w-[18px] h-[18px]" />
            </Link>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium tracking-wide bg-[#171717] text-[#F7F4EF] hover:bg-[#2A2A2A] transition-colors whitespace-nowrap shrink-0 rounded-sm"
            >
              WhatsApp Store
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#171717] hover:bg-[#E8DED1]/60 rounded-md transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F7F4EF] border-t border-[#E8DED1] px-5 py-6 space-y-5">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`py-2.5 text-base font-medium border-b border-[#E8DED1]/70 flex items-center justify-between ${
                      isActive ? 'text-[#171717]' : 'text-[#77736D]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-xs text-[#B99A65]">Active</span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-col gap-3 pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 px-4 text-center text-sm font-medium bg-[#171717] text-[#F7F4EF] rounded-sm"
              >
                Enquire on WhatsApp
              </a>
              <div className="flex items-center justify-between text-xs text-[#77736D] pt-1">
                <Link
                  href={instagramHref}
                  target={instagramExternal ? '_blank' : undefined}
                  rel={instagramExternal ? 'noopener noreferrer' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-2 py-2 text-[#252525]"
                >
                  <Instagram className="w-4 h-4 text-[#B99A65]" />
                  <span>Instagram</span>
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-[#77736D] hover:text-[#171717]"
                >
                  Owner Studio
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
