export interface ChildAccount {
  id: string;
  parentId: string;
  name: string;
  avatar?: string;
  phone: string;
  handle: string;
  balance: number;
  dailyLimit: number;
  monthlyLimit: number;
  todaySpent: number;
  monthSpent: number;
  createdAt: Date;
}

export interface StoreItem {
  id: string;
  storeOwnerId: string;
  name: string;
  description: string;
  price: number;
  category: 'food' | 'drinks' | 'snacks' | 'school' | 'clothing' | 'entertainment' | 'transport' | 'other';
  emoji: string;
  qrCode: string;
  active: boolean;
  createdAt: Date;
}

export interface StoreProfile {
  id: string;
  ownerId: string;
  storeName: string;
  description: string;
  category: 'grocery' | 'restaurant' | 'stationery' | 'clothing' | 'transport' | 'entertainment' | 'other';
  emoji: string;
  items: StoreItem[];
  purchases: PurchaseRecord[];
  createdAt: Date;
}

export interface PurchaseRecord {
  id: string;
  childId: string;
  childName: string;
  storeOwnerId: string;
  storeName: string;
  itemId: string;
  itemName: string;
  amount: number;
  category: string;
  date: Date;
}

export interface ChildSpendingSummary {
  child: ChildAccount;
  totalSpent: number;
  recentPurchases: PurchaseRecord[];
  spendingByCategory: Record<string, number>;
}
