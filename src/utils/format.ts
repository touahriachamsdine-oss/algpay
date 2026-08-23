export const formatCurrency = (amount: number, currency: string = 'DA'): string => {
  const formatted = amount.toLocaleString('fr-DZ');
  return `${formatted} ${currency}`;
};

export const formatAmountWithDot = (amount: number): string => {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

export const parseAmount = (text: string): number => {
  const cleaned = text.replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
};

export const getTimeAgo = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return days === 1 ? 'Yesterday' : `${days} days ago`;
  }
  if (hours > 0) {
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  }
  if (minutes > 0) {
    return minutes === 1 ? '1 min ago' : `${minutes} min ago`;
  }
  return 'Just now';
};

export const formatDate = (date: Date, language: 'ar' | 'fr' = 'fr'): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return date.toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'fr-DZ', options);
};

export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

export const generateTransactionId = (): string => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `#TXN-${dateStr}-${timeStr}-${rand}`;
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\+213[5-9]\d{8}$/;
  return phoneRegex.test(phone);
};

export const validateAmount = (amount: number, max: number): { valid: boolean; error?: string } => {
  if (amount <= 0) {
    return { valid: false, error: 'Amount must be greater than 0' };
  }
  if (amount > max) {
    return { valid: false, error: 'Insufficient balance' };
  }
  if (amount > 20000) {
    return { valid: false, error: 'Maximum single transfer is 20.000 DA' };
  }
  return { valid: true };
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const TRAVEL_EMOJIS = ['🍕', '☕', '🎂', '🚕', '🎁', '🎬', '🛒', '💡', '🏠', '📱'];

export const TRANSACTION_LIMITS = {
  daily: 50000,
  single: 20000,
  monthly: 500000,
};
