import { NextRequest, NextResponse } from 'next/server';
import {
  createSessionToken,
  getOwnerAuthStatus,
  SESSION_COOKIE_NAME,
  setupOwnerPasscode,
  verifyOwnerPasscode,
} from '@/lib/cms-auth';

export const dynamic = 'force-dynamic';

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get('x-forwarded-proto');
  if (proto) return proto === 'https';
  return req.url.startsWith('https://');
}

export async function GET() {
  const status = await getOwnerAuthStatus();
  return NextResponse.json(status, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      passcode?: string;
      mode?: 'setup' | 'login';
    };
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';

    if (passcode.length < 6) {
      return NextResponse.json(
        { error: 'Passcode must be at least 6 characters.' },
        { status: 400 },
      );
    }

    const status = await getOwnerAuthStatus();
    if (status.needsSetup) {
      const ok = await setupOwnerPasscode(passcode);
      if (!ok) {
        return NextResponse.json(
          { error: 'Owner passcode is already configured.' },
          { status: 409 },
        );
      }
    } else {
      const valid = await verifyOwnerPasscode(passcode);
      if (!valid) {
        return NextResponse.json(
          { error: 'Incorrect passcode. Please try again.' },
          { status: 401 },
        );
      }
    }

    const token = await createSessionToken();
    const res = NextResponse.json(
      { authenticated: true, needsSetup: false },
      { status: 200 },
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttpsRequest(req),
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error('POST /api/auth failed:', error);
    return NextResponse.json(
      { error: 'Authentication failed.' },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ authenticated: false }, { status: 200 });
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(req),
    path: '/',
    maxAge: 0,
  });
  return res;
}
