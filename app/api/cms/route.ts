import { NextResponse } from 'next/server';
import { readPublicCmsState } from '@/lib/cms-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await readPublicCmsState();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('GET /api/cms failed:', error);
    return NextResponse.json(
      { error: 'Failed to load store data.' },
      { status: 500 },
    );
  }
}
