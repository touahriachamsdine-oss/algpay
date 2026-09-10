import type { ChildAccount, PurchaseRecord } from '../../types/family';

// Pure logic tests for the parent/store feature.
// These mirror the validation rules in AppContext without React DOM.

const makeChild = (overrides: Partial<ChildAccount> = {}): ChildAccount => ({
  id: 'child_1',
  parentId: '0',
  name: 'Yacine',
  phone: '+213555123456',
  handle: '@yacine',
  balance: 1000,
  dailyLimit: 500,
  monthlyLimit: 10000,
  todaySpent: 0,
  monthSpent: 0,
  createdAt: new Date(),
  ...overrides,
});

interface PurchaseResult {
  ok: boolean;
  reason?: string;
}

/** Pure stand-in for recordPurchase validation in AppContext */
export const canRecordPurchase = (
  child: ChildAccount,
  amount: number
): PurchaseResult => {
  if (amount <= 0) return { ok: false, reason: 'Amount must be positive' };
  if (child.balance < amount) return { ok: false, reason: 'Insufficient balance' };
  if (child.todaySpent + amount > child.dailyLimit) {
    return { ok: false, reason: 'Daily limit exceeded' };
  }
  if (child.monthSpent + amount > child.monthlyLimit) {
    return { ok: false, reason: 'Monthly limit exceeded' };
  }
  return { ok: true };
};

describe('child purchase validation', () => {
  it('allows a purchase within balance and daily limit', () => {
    const child = makeChild();
    const result = canRecordPurchase(child, 300);
    expect(result).toEqual({ ok: true });
  });

  it('rejects a purchase over the daily limit', () => {
    const child = makeChild();
    const result = canRecordPurchase(child, 600);
    expect(result).toEqual({
      ok: false,
      reason: 'Daily limit exceeded',
    });
  });

  it('rejects a purchase that would exceed remaining limit today', () => {
    const child = makeChild({ todaySpent: 400 });
    const result = canRecordPurchase(child, 150);
    expect(result).toEqual({
      ok: false,
      reason: 'Daily limit exceeded',
    });
  });

  it('allows a purchase exactly at the daily limit', () => {
    const child = makeChild({ todaySpent: 450 });
    const result = canRecordPurchase(child, 50);
    expect(result).toEqual({ ok: true });
  });

  it('rejects a purchase over the balance', () => {
    const child = makeChild({ balance: 100 });
    const result = canRecordPurchase(child, 150);
    expect(result).toEqual({
      ok: false,
      reason: 'Insufficient balance',
    });
  });

  it('rejects a purchase over the monthly limit', () => {
    const child = makeChild({ monthSpent: 9800 });
    const result = canRecordPurchase(child, 300);
    expect(result).toEqual({
      ok: false,
      reason: 'Monthly limit exceeded',
    });
  });

  it('rejects a zero or negative amount', () => {
    const child = makeChild();
    expect(canRecordPurchase(child, 0).ok).toBe(false);
    expect(canRecordPurchase(child, -50).ok).toBe(false);
  });

  it('applies the exact remaining balance boundary', () => {
    const child = makeChild({ balance: 500 });
    const result = canRecordPurchase(child, 500);
    expect(result).toEqual({ ok: true });
  });
});

describe('spending aggregation', () => {
  const purchases: PurchaseRecord[] = [
    { id: 'p1', childId: 'child_1', childName: 'Yacine', storeOwnerId: '0', storeName: 'Café', itemId: 'item_1', itemName: 'Sandwich', amount: 250, category: 'food', date: new Date() },
    { id: 'p2', childId: 'child_1', childName: 'Yacine', storeOwnerId: '0', storeName: 'Boulangerie', itemId: 'item_2', itemName: 'Croissant', amount: 100, category: 'food', date: new Date() },
    { id: 'p3', childId: 'child_2', childName: 'Lina', storeOwnerId: '0', storeName: 'Papeterie', itemId: 'item_3', itemName: 'Cahier', amount: 80, category: 'school', date: new Date() },
  ];

  it('totals spending for a specific child', () => {
    const total = purchases
      .filter(p => p.childId === 'child_1')
      .reduce((sum, p) => sum + p.amount, 0);
    expect(total).toBe(350);
  });

  it('groups spending by category', () => {
    const byCategory = purchases
      .filter(p => p.childId === 'child_1')
      .reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + p.amount;
        return acc;
      }, {} as Record<string, number>);
    expect(byCategory).toEqual({ food: 350 });
  });

  it('totals spending across all children', () => {
    const total = purchases.reduce((sum, p) => sum + p.amount, 0);
    expect(total).toBe(430);
  });
});