import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import { isValidHttpOrLocalUrl, slugify } from '@/lib/cms-logic';
import { readCmsState, upsertCategory } from '@/lib/cms-store';
import type { Category } from '@/lib/cms-types';

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<Category>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Category name must be at least 2 characters.' },
        { status: 400 },
      );
    }

    const state = await readCmsState();
    const id = `cat-${slugify(name) || crypto.randomUUID().slice(0, 6)}`;
    const uniqueId = state.categories.some((c) => c.id === id)
      ? `${id}-${crypto.randomUUID().slice(0, 4)}`
      : id;

    const category: Category = {
      id: uniqueId,
      name,
      slug: slugify(body.slug || name) || uniqueId,
      description: (body.description ?? '').trim(),
      bannerImage:
        body.bannerImage && isValidHttpOrLocalUrl(body.bannerImage)
          ? body.bannerImage.trim()
          : '',
      sortOrder:
        typeof body.sortOrder === 'number'
          ? body.sortOrder
          : state.categories.length + 1,
      visible: body.visible !== false,
    };

    const saved = await upsertCategory(category);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error('POST /api/cms/categories failed:', error);
    return NextResponse.json(
      { error: 'Failed to create category.' },
      { status: 500 },
    );
  }
}
