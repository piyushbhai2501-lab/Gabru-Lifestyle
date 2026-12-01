import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ShopClient } from '@/components/ShopClient';

export const metadata: Metadata = {
  title: 'Shop & Collections',
  description:
    "Browse Men's Wear, Women's Wear, Casual Wear, Traditional Wear, and Party Wear curated at Gabru LifeStyle in Jobner, Rajasthan.",
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 text-sm text-[#77736D]">
          Loading collections...
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
