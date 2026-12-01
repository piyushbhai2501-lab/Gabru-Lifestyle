'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import { useCms } from './CmsProvider';
import { EditorialImage } from './EditorialImage';
import { Reveal } from './Reveal';
import { buildWhatsAppUrl } from '@/lib/cms-logic';

const BRAND_VALUES = [
  {
    number: '01',
    title: 'Fabric First',
    body: 'Every garment on our floor is chosen for breathable comfort, honest weave quality, and how naturally it drapes in Rajasthan weather.',
  },
  {
    number: '02',
    title: 'Considered Tailoring',
    body: 'From crisp mandarin collars to relaxed everyday overshirts, we prioritize clean silhouettes that remain relevant season after season.',
  },
  {
    number: '03',
    title: 'Personal Store Guidance',
    body: 'Shopping in person means honest styling advice, confident sizing help, and attentive care from Akshay and the showroom team.',
  },
  {
    number: '04',
    title: 'Rooted in Jobner',
    body: 'We are proud to serve our local community in Jobner with a calm, elevated retail space worthy of special milestones and daily wear alike.',
  },
];

export function AboutClient() {
  const { cms } = useCms();
  const { settings } = cms;

  const whatsappUrl = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: `Hello ${settings.businessName}, I would like to know more about your store in ${settings.locationLabel}.`,
  });

  return (
    <div className="bg-[#F7F4EF] text-[#252525]">
      {/* Editorial Hero */}
      <section className="bg-[#171717] text-[#F7F4EF] border-b border-[#2A2A2A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B99A65]">
              About {settings.businessName}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] text-balance">
              {settings.brandStoryHeadline}
            </h1>
            <p className="text-base sm:text-lg text-[#E8DED1]/85 leading-relaxed max-w-2xl">
              {settings.brandStoryBody}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden border border-[#2A2A2A]">
              <EditorialImage
                src={settings.storeExperienceImage}
                alt={`${settings.businessName} showroom in ${settings.locationLabel}`}
                fallbackLabel={settings.businessName}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Owner & Philosophy */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-5">
            <div className="aspect-[3/4] lg:h-full min-h-[380px] overflow-hidden border border-[#E8DED1] bg-[#E8DED1]/40">
              <EditorialImage
                src={settings.brandStoryImage}
                alt={`${settings.businessName} curated attire`}
                fallbackLabel={settings.ownerName}
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal
            delay={0.08}
            className="lg:col-span-7 flex flex-col justify-center space-y-8"
          >
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                Meet the Proprietor
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#171717]">
                Curated Personally by {settings.ownerName}
              </h2>
              <p className="text-base leading-relaxed text-[#77736D]">
                {settings.businessName} was built around a simple conviction:
                great clothing should feel effortless to discover right here in{' '}
                {settings.locationLabel}. {settings.ownerName} personally
                oversees the store&apos;s seasonal curation—selecting refined
                ethnic ensembles, tailored jackets, and comfortable everyday
                wear so customers never have to compromise on fabric or fit.
              </p>
            </div>

            <div className="border-t border-[#E8DED1] pt-6 space-y-4">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                Fashion Philosophy
              </p>
              <p className="text-base leading-relaxed text-[#77736D]">
                We believe true style relies on proportion, material honesty,
                and confidence rather than loud trends. Whether you are
                dressing for a family wedding, a festive gathering, or sharp
                day-to-day wear, our goal is to help you leave with pieces you
                genuinely enjoy wearing.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Brand Values */}
      <section className="bg-white border-y border-[#E8DED1] py-20 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto space-y-12">
          <Reveal>
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                What Guides Our Showroom
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#171717]">
                Our Brand Values
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {BRAND_VALUES.map((val, idx) => (
              <Reveal key={val.number} delay={idx * 0.05}>
                <div className="pt-5 border-t border-[#E8DED1] space-y-3">
                  <span className="font-display text-2xl text-[#B99A65] tabular-nums">
                    {val.number}.
                  </span>
                  <h3 className="font-display text-2xl font-medium text-[#171717]">
                    {val.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#77736D]">
                    {val.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Store Experience & Location */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20">
        <Reveal>
          <div className="bg-[#E8DED1]/40 border border-[#E8DED1] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#B99A65]">
                Visit Our Physical Store
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#171717]">
                {settings.storeExperienceHeadline}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#77736D]">
                {settings.storeExperienceBody}
              </p>
              <div className="flex items-start gap-2.5 pt-2 text-sm text-[#171717]">
                <MapPin className="w-4 h-4 text-[#B99A65] mt-0.5 shrink-0" />
                <div>
                  <span className="font-medium block">
                    {settings.locationLabel}
                  </span>
                  {settings.streetAddress && (
                    <span className="text-[#77736D] block">
                      {settings.streetAddress}
                    </span>
                  )}
                  {settings.storeHours && (
                    <span className="text-xs text-[#77736D] block mt-1">
                      {settings.storeHours}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2B2B2B] transition-colors rounded-sm w-full sm:w-auto lg:w-64"
              >
                <span>Explore Collections</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium bg-white border border-[#E8DED1] text-[#171717] hover:border-[#B99A65] transition-colors rounded-sm w-full sm:w-auto lg:w-64"
              >
                <MessageCircle className="w-4 h-4 text-[#B99A65]" />
                <span>WhatsApp {settings.ownerName}</span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
