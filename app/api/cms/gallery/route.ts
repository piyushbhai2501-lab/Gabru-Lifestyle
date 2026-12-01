import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import { GALLERY_CATEGORIES, isValidHttpOrLocalUrl } from '@/lib/cms-logic';
import { addGalleryItem } from '@/lib/cms-store';
import type { GalleryCategory, GalleryItem, GalleryMediaType } from '@/lib/cms-types';

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<GalleryItem>;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const url = typeof body.url === 'string' ? body.url.trim() : '';

    if (title.length < 2) {
      return NextResponse.json(
        { error: 'Gallery item title is required.' },
        { status: 400 },
      );
    }
    if (!url || !isValidHttpOrLocalUrl(url)) {
      return NextResponse.json(
        { error: 'Please provide a valid photo or video URL.' },
        { status: 400 },
      );
    }

    const category: GalleryCategory =
      body.category && GALLERY_CATEGORIES.includes(body.category)
        ? body.category
        : 'Collections';
    const mediaType: GalleryMediaType =
      body.mediaType === 'video' ? 'video' : 'image';

    const item: GalleryItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      mediaType,
      url,
      caption: (body.caption ?? '').trim(),
      featuredOnHome: Boolean(body.featuredOnHome),
      createdAt: new Date().toISOString(),
    };

    const saved = await addGalleryItem(item);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error('POST /api/cms/gallery failed:', error);
    return NextResponse.json(
      { error: 'Failed to add gallery item.' },
      { status: 500 },
    );
  }
}
