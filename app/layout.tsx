import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { readPublicCmsState } from '@/lib/cms-store';
import { CmsProvider } from '@/components/CmsProvider';
import { MotionRoot } from '@/components/Reveal';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Gabru LifeStyle – Luxury Fashion & Clothing Showroom in Jobner',
    template: '%s | Gabru LifeStyle',
  },
  description:
    'Explore curated menswear, womenswear, traditional wear, and contemporary fashion at Gabru LifeStyle in Jobner, Rajasthan.',
  keywords: [
    'Gabru LifeStyle',
    'Clothing Shop Jobner',
    'Fashion Store Jobner Rajasthan',
    'Mens Wear Jobner',
    'Traditional Wear Jobner',
    'Party Wear Rajasthan',
  ],
  openGraph: {
    title: 'Gabru LifeStyle – Luxury Fashion & Clothing Showroom in Jobner',
    description:
      'Explore curated menswear, womenswear, traditional wear, and contemporary fashion at Gabru LifeStyle in Jobner, Rajasthan.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'Gabru LifeStyle',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gabru LifeStyle – Fashion & Clothing Showroom in Jobner',
    description:
      'Curated menswear, womenswear, casuals, and celebratory Indian attire in Jobner, Rajasthan.',
  },
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cmsData = await readPublicCmsState();
  const { settings } = cmsData;

  const sameAs = [settings.instagramUrl, settings.facebookUrl]
    .map((u) => u?.trim())
    .filter(Boolean);

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: settings.businessName,
    telephone: `+91-${settings.contactNumber}`,
    address: {
      '@type': 'PostalAddress',
      ...(settings.streetAddress
        ? { streetAddress: settings.streetAddress }
        : {}),
      addressLocality: 'Jobner',
      addressRegion: 'Rajasthan',
      addressCountry: 'IN',
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema),
          }}
        />
        <CmsProvider initialData={cmsData}>
          <MotionRoot>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <FloatingWhatsApp />
          </MotionRoot>
        </CmsProvider>
      </body>
    </html>
  );
}
