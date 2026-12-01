import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import { isValidHttpOrLocalUrl, sanitizeId, slugify } from '@/lib/cms-logic';
import { readCmsState, removeCategory, upsertCategory } from '@/lib/cms-store';
import type { Category } from '@/lib/cms-types';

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
    const existing = state.categories.find((c) => c.id === safeId);
    if (!existing) {
      return NextResponse.json(
        { error: 'Category not found.' },
        { status: 404 },
      );
    }

    const body = (await req.json()) as Partial<Category>;
    const name =
      typeof body.name === 'string' && body.name.trim().length >= 2
        ? body.name.trim()
        : existing.name;

    const updated: Category = {
      ...existing,
      name,
      slug:
        typeof body.slug === 'string' && body.slug.trim()
          ? slugify(body.slug)
          : name !== existing.name
            ? slugify(name)
            : existing.slug,
      description:
        body.description !== undefined
          ? body.description.trim()
          : existing.description,
      bannerImage:
        body.bannerImage !== undefined && isValidHttpOrLocalUrl(body.bannerImage)
          ? body.bannerImage.trim()
          : existing.bannerImage,
      sortOrder:
        typeof body.sortOrder === 'number' ? body.sortOrder : existing.sortOrder,
      visible:
        body.visible !== undefined ? Boolean(body.visible) : existing.visible,
    };

    const saved = await upsertCategory(updated);
    return NextResponse.json(saved, { status: 200 });
  } catch (error) {
    console.error('PUT /api/cms/categories/[id] failed:', error);
    return NextResponse.json(
      { error: 'Failed to update category.' },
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
  const removed = await removeCategory(sanitizeId(id));
  if (!removed) {
    return NextResponse.json(
      { error: 'Category not found.' },
      { status: 404 },
    );
  }
  return NextResponse.json({ deleted: true }, { status: 200 });
}
