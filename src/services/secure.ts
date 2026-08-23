import * as SecureStore from 'expo-secure-store';

/**
 * Keychain/Keystore-backed storage for secrets.
 * Falls back to a memory map on web (no persistent plaintext on disk there either way).
 */
class SecureKV {
  private memoryFallback = new Map<string, string>();

  async get(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return this.memoryFallback.get(key) ?? null;
    }
  }

  async set(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value, {
        requireAuthentication: false,
      });
    } catch {
      this.memoryFallback.set(key, value);
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // ignore
    }
    this.memoryFallback.delete(key);
  }
}

export const secureKV = new SecureKV();

/**
 * PIN hashing — salted iterated SHA-256 via SubtleCrypto (web + Hermes-compatible).
 * The plain PIN never touches disk; only hash+salt are stored.
 */
const ITERATIONS = 50_000;

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256(data: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto unavailable');
  }
  const bytes = new TextEncoder().encode(data);
  const digest = await subtle.digest('SHA-256', bytes);
  return toHex(digest);
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  let acc = `${salt}:${pin}`;
  for (let i = 0; i < ITERATIONS; i++) {
    acc = await sha256(`${salt}:${acc}:${i}`);
  }
  return acc;
}

export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto?.getRandomValues?.(bytes);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Constant-time-ish comparison to avoid trivial timing leaks. */
export function secureEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
