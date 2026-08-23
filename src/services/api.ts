import { secureKV } from './secure';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
const TOKEN_KEY = '@algpay_jwt';

class ApiClient {
  private token: string | null = null;

  async setToken(token: string | null): Promise<void> {
    this.token = token;
    if (token) {
      await secureKV.set(TOKEN_KEY, token);
    } else {
      await secureKV.delete(TOKEN_KEY);
    }
  }

  async loadToken(): Promise<void> {
    if (!this.token) {
      this.token = await secureKV.get(TOKEN_KEY);
    }
  }

  private async request<T>(
    path: string,
    options: RequestInit & { timeoutMs?: number } = {}
  ): Promise<T> {
    const { timeoutMs = 10_000, ...init } = options;

    await this.loadToken();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${API_URL}${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
          ...(init.headers || {}),
        },
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((body as { error?: string }).error || `HTTP ${res.status}`);
      }
      return body as T;
    } finally {
      clearTimeout(timer);
    }
  }

  /** True if the backend is reachable. Used to decide online vs offline mode. */
  async ping(): Promise<boolean> {
    try {
      const res = await fetch(`${API_URL}/health`, { method: 'GET' });
      return res.ok;
    } catch {
      return false;
    }
  }

  async login(phone: string): Promise<{ token: string; user: { id: string; name: string; handle: string } }> {
    const result = await this.request<{
      token: string;
      user: { id: string; name: string; handle: string };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
    await this.setToken(result.token);
    return result;
  }

  async logout(): Promise<void> {
    await this.setToken(null);
  }

  getMe() {
    return this.request<{ id: string; name: string; handle: string; balance: number }>('/me');
  }

  /**
   * Idempotent transfer — the SAME key must be reused on retry so the
   * server never double-charges. Callers should generate once per intent.
   */
  transfer(toHandle: string, amountDZD: number, note?: string, idempotencyKey?: string) {
    return this.request<{ ok: true; transactionId: string; balanceAfter?: number }>('/transfers', {
      method: 'POST',
      body: JSON.stringify({
        toHandle,
        amount: amountDZD,
        note,
        idempotencyKey: idempotencyKey ?? generateIntentKey(),
      }),
    });
  }

  topUp(amountDZD: number, source: string, idempotencyKey?: string) {
    return this.request<{ ok: true; transactionId: string }>('/topups', {
      method: 'POST',
      body: JSON.stringify({
        amount: amountDZD,
        source,
        idempotencyKey: idempotencyKey ?? generateIntentKey(),
      }),
    });
  }

  transactions() {
    return this.request<
      Array<{
        type: 'sent' | 'received';
        amount: number;
        note: string | null;
        transactionId: string;
        date: string;
      }>
    >('/transactions');
  }
}

/** Unique per payment INTENT (not per attempt) — retry with the same key. */
export function generateIntentKey(): string {
  return `intent_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default new ApiClient();
