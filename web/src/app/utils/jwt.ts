export interface JwtPayloadLike {
  sub?: string;
  orgId?: string;
  role?: 'OWNER' | 'ADMIN' | 'MANAGER' | 'MEMBER' | 'GUEST' | string;
  [key: string]: unknown;
}

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem('accessToken');
  } catch {
    return null;
  }
}

export function decodeJwt(token: string | null): JwtPayloadLike | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const payload = JSON.parse(atob(parts[1]));
    return payload as JwtPayloadLike;
  } catch {
    return null;
  }
}

export function getUserRoleFromToken(): string | null {
  const payload = decodeJwt(getAccessToken());
  return (payload?.role as string) || null;
}


