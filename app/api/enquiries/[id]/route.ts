import { NextRequest, NextResponse } from 'next/server';
import { isOwnerAuthenticated } from '@/lib/cms-auth';
import { sanitizeId } from '@/lib/cms-logic';
import { updateEnquiryStatus } from '@/lib/cms-store';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await req.json()) as { status?: string };
  const status = body.status === 'Contacted' ? 'Contacted' : 'New';
  const updated = await updateEnquiryStatus(sanitizeId(id), status);
  if (!updated) {
    return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
  }
  return NextResponse.json(updated, { status: 200 });
}
