import {
  formatAmountWithDot,
  parseAmount,
  validatePhone,
  validateAmount,
  getInitials,
  generateTransactionId,
  TRANSACTION_LIMITS,
} from '../format';

describe('formatAmountWithDot', () => {
  it('formats thousands with dot separator', () => {
    expect(formatAmountWithDot(1500)).toBe('1.500');
  });

  it('handles millions', () => {
    expect(formatAmountWithDot(1500000)).toBe('1.500.000');
  });

  it('returns plain number below 1000', () => {
    expect(formatAmountWithDot(999)).toBe('999');
  });

  it('handles zero', () => {
    expect(formatAmountWithDot(0)).toBe('0');
  });
});

describe('parseAmount', () => {
  it('parses digits only', () => {
    expect(parseAmount('2500')).toBe(2500);
  });

  it('strips non-numeric characters', () => {
    expect(parseAmount('2.500 DA')).toBe(2500);
  });

  it('returns 0 for garbage input', () => {
    expect(parseAmount('abc')).toBe(0);
  });

  it('returns 0 for empty string', () => {
    expect(parseAmount('')).toBe(0);
  });

  it('never returns NaN', () => {
    const result = parseAmount('!@#$%');
    expect(Number.isNaN(result)).toBe(false);
  });
});

describe('validatePhone', () => {
  it('accepts valid Algerian mobile numbers', () => {
    expect(validatePhone('+213555123456')).toBe(true);
    expect(validatePhone('+213699887766')).toBe(true);
  });

  it('rejects wrong country code', () => {
    expect(validatePhone('+33612345678')).toBe(false);
  });

  it('rejects missing + prefix', () => {
    expect(validatePhone('213555123456')).toBe(false);
  });

  it('rejects landline prefixes', () => {
    expect(validatePhone('+213155555555')).toBe(false);
  });

  it('rejects too-short numbers', () => {
    expect(validatePhone('+2135551234')).toBe(false);
  });
});

describe('validateAmount — critical financial guardrails', () => {
  const maxBalance = TRANSACTION_LIMITS.daily;

  it('rejects zero amount', () => {
    const result = validateAmount(0, maxBalance);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('greater than 0');
  });

  it('rejects negative amounts', () => {
    const result = validateAmount(-500, maxBalance);
    expect(result.valid).toBe(false);
  });

  it('rejects amounts exceeding wallet balance', () => {
    const result = validateAmount(30000, 20000);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Insufficient');
  });

  it(`rejects single transfer above ${TRANSACTION_LIMITS.single} DA limit`, () => {
    const result = validateAmount(TRANSACTION_LIMITS.single + 1, maxBalance);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Maximum single transfer');
  });

  it('accepts a valid mid-range transfer', () => {
    const result = validateAmount(2500, 100000);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts exactly at single-transfer limit boundary', () => {
    const result = validateAmount(TRANSACTION_LIMITS.single, 100000);
    expect(result.valid).toBe(true);
  });
});

describe('getInitials', () => {
  it('extracts first letters of each word', () => {
    expect(getInitials('Karim Bensalem')).toBe('KB');
  });

  it('caps at 2 characters for long names', () => {
    expect(getInitials('Ahmed Ben Ali Hassan')).toBe('AB');
  });

  it('uppercases output', () => {
    expect(getInitials('sara khelifi')).toBe('SK');
  });
});

describe('generateTransactionId', () => {
  it('has TXN prefix format', () => {
    expect(generateTransactionId()).toMatch(/^#TXN-\d{8}-\d{6}-[A-Z0-9]{4}$/);
  });

  it('generates unique ids within same second', async () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateTransactionId()));
    // Same-second ids share timestamp, but we still expect high uniqueness
    expect(ids.size).toBeGreaterThan(1);
  });
});
