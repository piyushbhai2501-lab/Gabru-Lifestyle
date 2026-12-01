'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useCms } from './CmsProvider';
import { buildWhatsAppUrl } from '@/lib/cms-logic';

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { cms } = useCms();
  const { settings } = cms;

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const href = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: `Hello ${settings.businessName}, I am browsing your digital showroom and would like assistance.`,
  });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Gabru LifeStyle on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 bg-[#171717] text-[#F7F4EF] border border-[#B99A65]/60 px-4 py-3 rounded-sm shadow-lg hover:bg-[#252525] transition-all duration-200 hover:-translate-y-0.5"
    >
      <MessageCircle className="w-4 h-4 text-[#B99A65] shrink-0" />
      <span className="text-xs font-medium tracking-wide whitespace-nowrap">
        WhatsApp
      </span>
    </a>
  );
}
