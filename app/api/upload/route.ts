import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
const MAX_BYTES = 25 * 1024 * 1024; // 25 MB

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov']);

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'No media file uploaded.' },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 25 MB.' },
        { status: 400 },
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    const isImage = IMAGE_EXTENSIONS.has(ext) || file.type.startsWith('image/');
    const isVideo = VIDEO_EXTENSIONS.has(ext) || file.type.startsWith('video/');

    if (!isImage && !isVideo) {
      return NextResponse.json(
        {
          error:
            'Unsupported file format. Upload JPG, PNG, WebP, MP4, or WebM media.',
        },
        { status: 400 },
      );
    }

    const safeExt = isVideo
      ? VIDEO_EXTENSIONS.has(ext)
        ? ext
        : '.mp4'
      : IMAGE_EXTENSIONS.has(ext)
        ? ext
        : '.jpg';

    const baseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .slice(0, 32);

    const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 6)}-${baseName || 'media'}${safeExt}`;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(UPLOAD_DIR, fileName), buffer);

    return NextResponse.json(
      {
        url: `/uploads/${fileName}`,
        mediaType: isVideo ? 'video' : 'image',
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST /api/upload failed:', error);
    return NextResponse.json(
      { error: 'Media upload failed.' },
      { status: 500 },
    );
  }
}
