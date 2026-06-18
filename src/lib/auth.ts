import { cookies } from 'next/headers';
import crypto from 'crypto';
import prisma from './db';

// Fallback secret for local development, production MUST use environment variable
const SESSION_SECRET = process.env.SESSION_SECRET || 'loom-and-petal-artisan-boutique-secret-key-2026';
const SESSION_COOKIE_NAME = 'lp_session';
const SESSION_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  expiresAt: number;
}

// 1. Sign a payload with HMAC SHA-256
function signPayload(payloadStr: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadStr)
    .digest('base64url');
}

// 2. Encrypt/Create a signed session string
export function createSessionToken(payload: Omit<SessionPayload, 'expiresAt'>): string {
  const expiresAt = Date.now() + SESSION_EXPIRY;
  const fullPayload: SessionPayload = { ...payload, expiresAt };
  const serialized = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = signPayload(serialized);
  return `${serialized}.${signature}`;
}

// 3. Verify a signed session token using time-constant comparison
export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [serialized, signature] = parts;
    
    // Perform time-constant signature verification to prevent timing attacks
    const expectedSignature = signPayload(serialized);
    const sigBuffer = Buffer.from(signature, 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

    if (sigBuffer.length !== expectedBuffer.length) return null;
    if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return null;

    const decodedJSON = Buffer.from(serialized, 'base64url').toString('utf8');
    const payload = JSON.parse(decodedJSON) as SessionPayload;

    if (payload.expiresAt < Date.now()) {
      return null; // Session expired
    }

    return payload;
  } catch (error) {
    return null;
  }
}

// 4. Create and set session cookie
export async function loginUser(userId: string, email: string, role: string) {
  const token = createSessionToken({ userId, email, role });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_EXPIRY / 1000,
  });
}

// 5. Clear session cookie
export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

// 6. Get session details from cookie
export async function getSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (!cookie || !cookie.value) return null;
    return verifySessionToken(cookie.value);
  } catch {
    return null;
  }
}

// 7. Fetch full user object based on active session
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  
  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    return user;
  } catch {
    return null;
  }
}

// 8. Auth Guards (Middleware and Server Action level checks)
export async function isAdmin(): Promise<boolean> {
  const session = await getSession();
  return session?.role === 'ADMIN';
}

export async function isCustomer(): Promise<boolean> {
  const session = await getSession();
  return !!session;
}
