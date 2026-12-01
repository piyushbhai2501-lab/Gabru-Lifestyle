import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';

const DATA_DIR = path.join(process.cwd(), '.cms-data');
const AUTH_PATH = path.join(DATA_DIR, 'auth.json');
export const SESSION_COOKIE_NAME = 'gabru_owner_session';

interface AuthConfigFile {
  passcodeHash?: string;
  passcodeSalt?: string;
  sessionSecret: string;
}

async function readAuthFile(): Promise<AuthConfigFile> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(AUTH_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AuthConfigFile>;
    if (parsed.sessionSecret) {
      return {
        passcodeHash: parsed.passcodeHash,
        passcodeSalt: parsed.passcodeSalt,
        sessionSecret: parsed.sessionSecret,
      };
    }
  } catch {
    // Initialize fresh auth file below
  }
  const created: AuthConfigFile = {
    sessionSecret: crypto.randomBytes(32).toString('hex'),
  };
  await fs.writeFile(AUTH_PATH, JSON.stringify(created, null, 2), 'utf8');
  return created;
}

async function getSessionSecret(): Promise<string> {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const file = await readAuthFile();
  return file.sessionSecret;
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

export async function getOwnerAuthStatus(): Promise<{
  needsSetup: boolean;
  authenticated: boolean;
}> {
  const envPasscode = process.env.OWNER_ACCESS_CODE?.trim();
  const authFile = await readAuthFile();
  const needsSetup = !envPasscode && !authFile.passcodeHash;
  const authenticated = await isOwnerAuthenticated();
  return { needsSetup, authenticated };
}

export async function setupOwnerPasscode(passcode: string): Promise<boolean> {
  const envPasscode = process.env.OWNER_ACCESS_CODE?.trim();
  if (envPasscode) {
    return false;
  }
  const authFile = await readAuthFile();
  if (authFile.passcodeHash) {
    return false;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const passcodeHash = hashPasscode(passcode, salt);
  await fs.writeFile(
    AUTH_PATH,
    JSON.stringify(
      {
        ...authFile,
        passcodeSalt: salt,
        passcodeHash,
      },
      null,
      2,
    ),
    'utf8',
  );
  return true;
}

export async function verifyOwnerPasscode(passcode: string): Promise<boolean> {
  const envPasscode = process.env.OWNER_ACCESS_CODE?.trim();
  if (envPasscode) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPasscode);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const authFile = await readAuthFile();
  if (!authFile.passcodeHash || !authFile.passcodeSalt) {
    return false;
  }
  const computed = hashPasscode(passcode, authFile.passcodeSalt);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(authFile.passcodeHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function createSessionToken(): Promise<string> {
  const secret = await getSessionSecret();
  const payload = JSON.stringify({
    role: 'owner',
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export async function verifySessionToken(
  token: string | undefined,
): Promise<boolean> {
  if (!token || !token.includes('.')) return false;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return false;
  const secret = await getSessionSecret();
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }
  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as { role?: string; exp?: number };
    return (
      decoded.role === 'owner' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export async function isOwnerAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
