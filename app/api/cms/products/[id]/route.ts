import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import {
  isValidHttpOrLocalUrl,
  sanitizeId,
  slugify,
  validateProductInput,
} from '@/lib/cms-logic';
import { readCmsState, removeProduct, upsertProduct } from '@/lib/cms-store';
import type { AvailabilityStatus, Product } from '@/lib/cms-types';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const safeId = sanitizeId(id);
    const state = await readCmsState();
    const existing = state.products.find((p) => p.id === safeId);
    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const body = (await req.json()) as Partial<Product>;
    const parsedPrice =
      body.price === null || body.price === undefined || String(body.price) === ''
        ? null
        : Number(body.price);

    const validation = validateProductInput({
      name: body.name ?? existing.name,
      categoryId: body.categoryId ?? existing.categoryId,
      price: parsedPrice,
      availability: body.availability ?? existing.availability,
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
      : existing.images;

    const videoUrl =
      body.videoUrl !== undefined
        ? isValidHttpOrLocalUrl(body.videoUrl)
          ? body.videoUrl.trim()
          : existing.videoUrl
        : existing.videoUrl;

    const updatedName = (body.name ?? existing.name).trim();
    const updated: Product = {
      ...existing,
      name: updatedName,
      slug:
        updatedName !== existing.name
          ? `${slugify(updatedName) || 'product'}-${existing.id.slice(-4)}`
          : existing.slug,
      categoryId: (body.categoryId ?? existing.categoryId).trim(),
      description:
        body.description !== undefined
          ? body.description.trim()
          : existing.description,
      price: parsedPrice,
      sizes: Array.isArray(body.sizes)
        ? body.sizes.map((s) => String(s).trim()).filter(Boolean)
        : existing.sizes,
      colors: Array.isArray(body.colors)
        ? body.colors.map((c) => String(c).trim()).filter(Boolean)
        : existing.colors,
      fabric:
        body.fabric !== undefined ? body.fabric.trim() : existing.fabric,
      features: Array.isArray(body.features)
        ? body.features.map((f) => String(f).trim()).filter(Boolean)
        : existing.features,
      careInstructions:
        body.careInstructions !== undefined
          ? body.careInstructions.trim()
          : existing.careInstructions,
      availability: (body.availability ??
        existing.availability) as AvailabilityStatus,
      images,
      videoUrl,
      isNewArrival:
        body.isNewArrival !== undefined
          ? Boolean(body.isNewArrival)
          : existing.isNewArrival,
      isBestSeller:
        body.isBestSeller !== undefined
          ? Boolean(body.isBestSeller)
          : existing.isBestSeller,
      isFeatured:
        body.isFeatured !== undefined
          ? Boolean(body.isFeatured)
          : existing.isFeatured,
      updatedAt: new Date().toISOString(),
    };

    const saved = await upsertProduct(updated);
    return NextResponse.json(saved, { status: 200 });
  } catch (error) {
    console.error('PUT /api/cms/products/[id] failed:', error);
    return NextResponse.json(
      { error: 'Failed to update product.' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const removed = await removeProduct(sanitizeId(id));
  if (!removed) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  return NextResponse.json({ deleted: true }, { status: 200 });
}
