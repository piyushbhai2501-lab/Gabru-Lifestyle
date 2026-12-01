import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import { isValidHttpOrLocalUrl } from '@/lib/cms-logic';
import { updateSettings } from '@/lib/cms-store';
import type { SiteSettings } from '@/lib/cms-types';

const ALLOWED_URL_FIELDS: (keyof SiteSettings)[] = [
  'heroImage',
  'brandStoryImage',
  'storeExperienceImage',
  'googleMapsUrl',
  'googleMapsEmbedUrl',
  'instagramUrl',
  'facebookUrl',
];

export async function PUT(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<SiteSettings>;
    const sanitized: Partial<SiteSettings> = {};

    const stringFields: (keyof SiteSettings)[] = [
      'businessName',
      'ownerName',
      'contactNumber',
      'whatsappCountryCode',
      'locationLabel',
      'streetAddress',
      'storeHours',
      'announcementText',
      'heroEyebrow',
      'heroHeadline',
      'heroIntro',
      'brandStoryHeadline',
      'brandStoryBody',
      'storeExperienceHeadline',
      'storeExperienceBody',
      ...ALLOWED_URL_FIELDS,
    ];

    for (const key of stringFields) {
      const value = body[key];
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (ALLOWED_URL_FIELDS.includes(key) && !isValidHttpOrLocalUrl(trimmed)) {
          return NextResponse.json(
            { error: `Invalid URL provided for ${key}.` },
            { status: 400 },
          );
        }
        (sanitized as Record<string, string>)[key] = trimmed;
      }
    }

    if (typeof body.announcementEnabled === 'boolean') {
      sanitized.announcementEnabled = body.announcementEnabled;
    }

    const saved = await updateSettings(sanitized);
    return NextResponse.json(saved, { status: 200 });
  } catch (error) {
    console.error('PUT /api/cms/settings failed:', error);
    return NextResponse.json(
      { error: 'Failed to update store settings.' },
      { status: 500 },
    );
  }
}
