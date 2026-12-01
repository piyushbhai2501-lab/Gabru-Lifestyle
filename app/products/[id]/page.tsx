import React from 'react';
import type { Metadata } from 'next';
import { readPublicCmsState } from '@/lib/cms-store';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const cms = await readPublicCmsState();
  const product = cms.products.find((p) => p.id === id || p.slug === id);
  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }
  return {
    title: product.name,
    description:
      product.description ||
      `${product.name} available at Gabru LifeStyle in Jobner, Rajasthan.`,
    openGraph: {
      title: `${product.name} | Gabru LifeStyle`,
      description:
        product.description ||
        `Available at Gabru LifeStyle, ${cms.settings.locationLabel}.`,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cms = await readPublicCmsState();
  const product = cms.products.find((p) => p.id === id || p.slug === id);

  const productSchema = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description || undefined,
        brand: {
          '@type': 'Brand',
          name: cms.settings.businessName,
        },
        ...(product.price
          ? {
              offers: {
                '@type': 'Offer',
                priceCurrency: 'INR',
                price: product.price,
                availability:
                  product.availability === 'Sold Out'
                    ? 'https://schema.org/OutOfStock'
                    : 'https://schema.org/InStock',
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      )}
      <ProductDetailClient productId={id} />
    </>
  );
}
