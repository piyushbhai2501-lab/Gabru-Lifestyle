import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import {
  isValidHttpOrLocalUrl,
  slugify,
  validateProductInput,
} from '@/lib/cms-logic';
import { upsertProduct } from '@/lib/cms-store';
import type { AvailabilityStatus, Product } from '@/lib/cms-types';

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<Product>;
    const parsedPrice =
      body.price === null || body.price === undefined || String(body.price) === ''
        ? null
        : Number(body.price);

    const validation = validateProductInput({
      ...body,
      price: parsedPrice,
    });
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.errors.join(' ') },
        { status: 400 },
      );
    }

    const images = Array.isArray(body.images)
      ? body.images
          .map((img) => String(img).trim())
          .filter((img) => img.length > 0 && isValidHttpOrLocalUrl(img))
      : [];

    const videoUrl =
      typeof body.videoUrl === 'string' && isValidHttpOrLocalUrl(body.videoUrl)
        ? body.videoUrl.trim()
        : '';

    const now = new Date().toISOString();
    const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
    const product: Product = {
      id,
      name: body.name!.trim(),
      slug: `${slugify(body.name!) || 'product'}-${id.slice(-4)}`,
      categoryId: body.categoryId!.trim(),
      description: (body.description ?? '').trim(),
      price: parsedPrice,
      sizes: Array.isArray(body.sizes)
        ? body.sizes.map((s) => String(s).trim()).filter(Boolean)
        : [],
      colors: Array.isArray(body.colors)
        ? body.colors.map((c) => String(c).trim()).filter(Boolean)
        : [],
      fabric: (body.fabric ?? '').trim(),
      features: Array.isArray(body.features)
        ? body.features.map((f) => String(f).trim()).filter(Boolean)
        : [],
      careInstructions: (body.careInstructions ?? '').trim(),
      availability: (body.availability ?? 'In Stock') as AvailabilityStatus,
      images,
      videoUrl,
      isNewArrival: Boolean(body.isNewArrival),
      isBestSeller: Boolean(body.isBestSeller),
      isFeatured: Boolean(body.isFeatured),
      createdAt: now,
      updatedAt: now,
    };

    const saved = await upsertProduct(product);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error('POST /api/cms/products failed:', error);
    return NextResponse.json(
      { error: 'Failed to create product.' },
      { status: 500 },
    );
  }
}
