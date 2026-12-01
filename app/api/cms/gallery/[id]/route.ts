import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import { sanitizeId } from '@/lib/cms-logic';
import { removeGalleryItem, updateGalleryItem } from '@/lib/cms-store';
import type { GalleryItem } from '@/lib/cms-types';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await req.json()) as Partial<GalleryItem>;
  const updated = await updateGalleryItem(sanitizeId(id), {
    ...(body.title !== undefined ? { title: body.title.trim() } : {}),
    ...(body.caption !== undefined ? { caption: body.caption.trim() } : {}),
    ...(body.featuredOnHome !== undefined
      ? { featuredOnHome: Boolean(body.featuredOnHome) }
      : {}),
  });
  if (!updated) {
    return NextResponse.json({ error: 'Gallery item not found.' }, { status: 404 });
  }
  return NextResponse.json(updated, { status: 200 });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const removed = await removeGalleryItem(sanitizeId(id));
  if (!removed) {
    return NextResponse.json({ error: 'Gallery item not found.' }, { status: 404 });
  }
  return NextResponse.json({ deleted: true }, { status: 200 });
}
