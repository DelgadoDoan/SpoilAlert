// lib/session.ts
import 'server-only';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = process.env.SESSION_SECRET || 'fallback-super-secret-change-me-in-production';
const encodedKey = new TextEncoder().encode(JWT_SECRET);

export type SessionPayload = {
  userId: string;
  username: string;
  expiresAt: Date;
};

// Sign a new JWT token
export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey);
}

// Verify an incoming JWT token
export async function decrypt(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ['HS256'],
    });
    return payload as unknown as SessionPayload;
  } catch (error) {
    return null;
  }
}

// Create a cookie-based session
export async function createSession(userId: string, username: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 Days
  const session = await encrypt({ userId, username, expiresAt });
  
  const cookieStore = await cookies();
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  });
}

// Clear the session cookie
export async function deleteSession() {
  const cookieStore = await cookies();
  
  // Explicitly target the root path when removing the cookie
  cookieStore.set('session', '', {
    httpOnly: true,
    maxAge: 0,
    path: '/',
  });
}