// Chiffrement local (ADR 0002) : AES-GCM, clé dérivée du code ou du mot de passe par PBKDF2-SHA-256.
const ITERATIONS = 310_000;
const enc = new TextEncoder();
const dec = new TextDecoder();

export interface Paquet {
  sel: string;
  iv: string;
  donnees: string;
}

const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export function nouveauSel(): string {
  return b64(crypto.getRandomValues(new Uint8Array(16)));
}

export async function deriverCle(secret: string, sel: string): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: deB64(sel), iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function chiffrer(valeur: unknown, cle: CryptoKey, sel: string): Promise<Paquet> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const brut = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, enc.encode(JSON.stringify(valeur)));
  return { sel, iv: b64(iv), donnees: b64(new Uint8Array(brut)) };
}

/** Lève une erreur si la clé est fausse (code erroné). */
export async function dechiffrer<T>(p: Paquet, cle: CryptoKey): Promise<T> {
  const brut = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(p.iv) }, cle, deB64(p.donnees));
  return JSON.parse(dec.decode(brut)) as T;
}
