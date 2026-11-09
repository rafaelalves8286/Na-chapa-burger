import { JwtPayload } from '../models';

/** Lê o payload de um JWT (sem validar assinatura — quem valida é o back). */
export function decodificarJwt(token: string): JwtPayload | null {
  try {
    const parte = token.split('.')[1];
    const base64 = parte.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as JwtPayload;
  } catch {
    return null;
  }
}

export function tokenExpirado(token: string): boolean {
  const payload = decodificarJwt(token);
  return !payload || payload.exp * 1000 <= Date.now();
}
