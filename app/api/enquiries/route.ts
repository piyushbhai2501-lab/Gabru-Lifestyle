import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import { validateEnquiryInput } from '@/lib/cms-logic';
import { addEnquiry, readCmsState } from '@/lib/cms-store';
import type { Enquiry } from '@/lib/cms-types';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const state = await readCmsState();
  return NextResponse.json(state.enquiries, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<Enquiry>;
    const validation = validateEnquiryInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.errors.join(' ') },
        { status: 400 },
      );
    }

    const enquiry: Enquiry = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      name: body.name!.trim(),
      phone: body.phone!.trim(),
      email: (body.email ?? '').trim(),
      subject: (body.subject ?? 'Store Enquiry').trim() || 'Store Enquiry',
      message: body.message!.trim(),
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    const saved = await addEnquiry(enquiry);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error('POST /api/enquiries failed:', error);
    return NextResponse.json(
      { error: 'Failed to submit enquiry.' },
      { status: 500 },
    );
  }
}
