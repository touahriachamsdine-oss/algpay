import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyLanguage } from '../i18n/rtl';
import type { ChildAccount, StoreProfile, StoreItem, PurchaseRecord } from '../types/family';

interface User {
  id: string;
  name: string;
  handle: string;
  phone: string;
  avatar?: string;
  balance: number;
  dailyLimit: number;
  monthlyLimit: number;
  rewards: number;
  cardNumber?: string;
  cardExpiry?: string;
  cardCVV?: string;
}

interface Transaction {
  id: string;
  type: 'sent' | 'received' | 'request' | 'split' | 'topup' | 'cashout' | 'bill' | 'recurring';
  amount: number;
  note?: string;
  emoji?: string;
  from: User;
  to: User;
  date: Date;
  status: 'completed' | 'pending' | 'failed' | 'scheduled';
  category?: string;
  recurring?: RecurringPayment;
  receiptId?: string;
}

interface RecurringPayment {
  id: string;
  to: User;
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextDate: Date;
  note?: string;
  active: boolean;
}

interface Message {
  id: string;
  transactionId: string;
  senderId: string;
  text: string;
  date: Date;
  read: boolean;
}

interface SplitBill {
  id: string;
  description: string;
  totalAmount: number;
  creator: User;
  participants: SplitParticipant[];
  date: Date;
  status: 'active' | 'settled';
}

interface SplitParticipant {
  user: User;
  amount: number;
  paid: boolean;
  paidDate?: Date;
}

interface VirtualCard {
  id: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  balance: number;
  active: boolean;
  frozen: boolean;
  spendingLimit: number;
  transactions: string[];
}

interface BillPayment {
  id: string;
  provider: string;
  accountNumber: string;
  amount: number;
  category: 'electricity' | 'water' | 'gas' | 'internet' | 'phone' | 'tv';
  date: Date;
  status: 'completed' | 'pending' | 'failed';
  receipt?: string;
}

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  language: 'ar' | 'fr';
  transactions: Transaction[];
  notifications: Notification[];
  recurringPayments: RecurringPayment[];
  messages: Message[];
  splitBills: SplitBill[];
  virtualCards: VirtualCard[];
  billPayments: BillPayment[];
  contacts: Contact[];
  rewards: Reward[];
  spendingByCategory: Record<string, number>;
  children: ChildAccount[];
  storeProfile: StoreProfile | null;
  purchases: PurchaseRecord[];
}

interface Contact {
  id: string;
  name: string;
  phone: string;
  handle?: string;
  avatar?: string;
  isAlgPayUser: boolean;
}

interface Reward {
  id: string;
  type: 'cashback' | 'points' | 'bonus';
  amount: number;
  description: string;
  date: Date;
  expiresAt?: Date;
  redeemed: boolean;
}

interface Notification {
  id: string;
  type: 'payment' | 'request' | 'split' | 'reminder' | 'reward' | 'security' | 'system';
  title: string;
  message: string;
  date: Date;
  read: boolean;
  action?: {
    type: string;
    data: any;
  };
}

interface AppContextType extends AppState {
  login: (phone: string, otp: string) => Promise<boolean>;
  logout: () => void;
  setLanguage: (lang: 'ar' | 'fr') => void;
  sendMoney: (to: User, amount: number, note?: string, emoji?: string) => Promise<boolean>;
  requestMoney: (from: User, amount: number, message?: string) => Promise<boolean>;
  createSplit: (amount: number, participants: User[], description: string) => Promise<boolean>;
  topUp: (amount: number, source: string) => Promise<boolean>;
  cashOut: (amount: number, destination: string) => Promise<boolean>;
  payBill: (provider: string, accountNumber: string, amount: number, category: string) => Promise<boolean>;
  createRecurring: (to: User, amount: number, frequency: string, note?: string) => Promise<boolean>;
  cancelRecurring: (id: string) => Promise<boolean>;
  sendMessage: (transactionId: string, text: string) => Promise<boolean>;
  settleSplit: (splitId: string, participantId: string) => Promise<boolean>;
  createVirtualCard: () => Promise<boolean>;
  freezeCard: (cardId: string) => Promise<boolean>;
  unfreezeCard: (cardId: string) => Promise<boolean>;
  markNotificationRead: (id: string) => void;
  getUserByHandle: (handle: string) => User | undefined;
  getSpendingAnalytics: () => Record<string, number>;
  exportTransactions: (format: 'csv' | 'pdf') => Promise<string>;
  syncContacts: () => Promise<void>;
  redeemReward: (rewardId: string) => Promise<boolean>;
  addChild: (name: string, phone: string) => Promise<boolean>;
  setChildLimit: (childId: string, dailyLimit: number) => Promise<boolean>;
  removeChild: (childId: string) => Promise<boolean>;
  createStore: (storeName: string, description: string, category: StoreProfile['category'], emoji: string) => Promise<boolean>;
  addItem: (item: { name: string; description: string; price: number; category: StoreItem['category']; emoji: string }) => Promise<boolean>;
  updateItem: (itemId: string, item: { name: string; description: string; price: number; category: StoreItem['category']; emoji: string }) => Promise<boolean>;
  deleteItem: (itemId: string) => Promise<boolean>;
  getStorePurchases: () => PurchaseRecord[];
  getTotalChildSpending: () => number;
  recordPurchase: (childId: string, itemId: string, amount: number) => Promise<boolean>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const MOCK_USERS: User[] = [
  { id: '1', name: 'Ahmed Benali', handle: '@ahmed.b', phone: '+213555123456', balance: 15500, dailyLimit: 50000, monthlyLimit: 500000, rewards: 250 },
  { id: '2', name: 'Sara Khelifi', handle: '@sara.k', phone: '+213555234567', balance: 8200, dailyLimit: 50000, monthlyLimit: 500000, rewards: 180 },
  { id: '3', name: 'Yasmine Hadj', handle: '@yasmine.a', phone: '+213555345678', balance: 22000, dailyLimit: 50000, monthlyLimit: 500000, rewards: 520 },
  { id: '4', name: 'Karim Touati', handle: '@karim.t', phone: '+213555456789', balance: 5000, dailyLimit: 50000, monthlyLimit: 500000, rewards: 90 },
  { id: '5', name: 'Nadia Hamidi', handle: '@nadia.h', phone: '+213555567890', balance: 12000, dailyLimit: 50000, monthlyLimit: 500000, rewards: 310 },
];

const MOCK_CONTACTS: Contact[] = [
  { id: '1', name: 'Ahmed Benali', phone: '+213555123456', handle: '@ahmed.b', isAlgPayUser: true },
  { id: '2', name: 'Sara Khelifi', phone: '+213555234567', handle: '@sara.k', isAlgPayUser: true },
  { id: '3', name: 'Yasmine Hadj', phone: '+213555345678', handle: '@yasmine.a', isAlgPayUser: true },
  { id: '4', name: 'Karim Touati', phone: '+213555456789', handle: '@karim.t', isAlgPayUser: true },
  { id: '5', name: 'Nadia Hamidi', phone: '+213555567890', handle: '@nadia.h', isAlgPayUser: true },
  { id: '6', name: 'Omar Saidi', phone: '+213555678901', isAlgPayUser: false },
  { id: '7', name: 'Fatima Boubekur', phone: '+213555789012', isAlgPayUser: false },
  { id: '8', name: 'Youcef Mansouri', phone: '+213555890123', handle: '@youcef.m', isAlgPayUser: true },
];

const STORAGE_KEYS = {
  USER: '@algpay_user',
  TRANSACTIONS: '@algpay_transactions',
  LANGUAGE: '@algpay_language',
  RECURRING: '@algpay_recurring',
  SPLIT_BILLS: '@algpay_splits',
  VIRTUAL_CARDS: '@algpay_cards',
  BILL_PAYMENTS: '@algpay_bills',
  MESSAGES: '@algpay_messages',
  REWARDS: '@algpay_rewards',
  CHILDREN: '@algpay_children',
  STORE_PROFILE: '@algpay_store',
  PURCHASES: '@algpay_purchases',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    user: null,
    isAuthenticated: false,
    language: 'ar',
    transactions: [],
    notifications: [],
    recurringPayments: [],
    messages: [],
    splitBills: [],
    virtualCards: [],
    billPayments: [],
    contacts: MOCK_CONTACTS,
    rewards: [],
    spendingByCategory: {},
    children: [],
    storeProfile: null,
    purchases: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPersistedData();
  }, []);

  useEffect(() => {
    if (state.isAuthenticated) {
      persistData();
    }
  }, [state]);

  const loadPersistedData = async () => {
    try {
      const [user, transactions, language, recurring, splits, cards, bills, messages, rewards, children, storeProfile, purchases] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS),
        AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE),
        AsyncStorage.getItem(STORAGE_KEYS.RECURRING),
        AsyncStorage.getItem(STORAGE_KEYS.SPLIT_BILLS),
        AsyncStorage.getItem(STORAGE_KEYS.VIRTUAL_CARDS),
        AsyncStorage.getItem(STORAGE_KEYS.BILL_PAYMENTS),
        AsyncStorage.getItem(STORAGE_KEYS.MESSAGES),
        AsyncStorage.getItem(STORAGE_KEYS.REWARDS),
        AsyncStorage.getItem(STORAGE_KEYS.CHILDREN),
        AsyncStorage.getItem(STORAGE_KEYS.STORE_PROFILE),
        AsyncStorage.getItem(STORAGE_KEYS.PURCHASES),
      ]);

      setState(prev => ({
        ...prev,
        user: user ? JSON.parse(user) : null,
        isAuthenticated: !!user,
        language: (language as 'ar' | 'fr') || 'ar',
        transactions: transactions ? JSON.parse(transactions) : [],
        recurringPayments: recurring ? JSON.parse(recurring) : [],
        splitBills: splits ? JSON.parse(splits) : [],
        virtualCards: cards ? JSON.parse(cards) : [],
        billPayments: bills ? JSON.parse(bills) : [],
        messages: messages ? JSON.parse(messages) : [],
        rewards: rewards ? JSON.parse(rewards) : [],
        children: children ? JSON.parse(children).map((c: ChildAccount) => ({
          ...c,
          createdAt: new Date(c.createdAt),
        })) : [],
        storeProfile: storeProfile ? JSON.parse(storeProfile) : null,
        purchases: purchases ? JSON.parse(purchases).map((p: PurchaseRecord) => ({
          ...p,
          date: new Date(p.date),
        })) : [],
      }));
    } catch (error) {
      console.error('Failed to load persisted data:', error);
    } finally {
      setLoading(false);
    }
  };

  const persistData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user)),
        AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(state.transactions)),
        AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, state.language),
        AsyncStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(state.recurringPayments)),
        AsyncStorage.setItem(STORAGE_KEYS.SPLIT_BILLS, JSON.stringify(state.splitBills)),
        AsyncStorage.setItem(STORAGE_KEYS.VIRTUAL_CARDS, JSON.stringify(state.virtualCards)),
        AsyncStorage.setItem(STORAGE_KEYS.BILL_PAYMENTS, JSON.stringify(state.billPayments)),
        AsyncStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(state.messages)),
        AsyncStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(state.rewards)),
        AsyncStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(state.children)),
        AsyncStorage.setItem(STORAGE_KEYS.STORE_PROFILE, JSON.stringify(state.storeProfile)),
        AsyncStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(state.purchases)),
      ]);
    } catch (error) {
      console.error('Failed to persist data:', error);
    }
  };

  const login = async (phone: string, otp: string): Promise<boolean> => {
    if (otp === '123456') {
      const defaultCard = {
        id: 'card_1',
        cardNumber: '4242 4242 4242 ' + Math.floor(1000 + Math.random() * 9000),
        expiry: '12/28',
        cvv: Math.floor(100 + Math.random() * 900).toString(),
        balance: 0,
        active: true,
        frozen: false,
        spendingLimit: 100000,
        transactions: [],
      };

      setState(prev => ({
        ...prev,
        user: {
          id: '0',
          name: 'Karim Bensalem',
          handle: '@karim.t',
          phone,
          balance: 15500,
          dailyLimit: 50000,
          monthlyLimit: 500000,
          rewards: 500,
          cardNumber: defaultCard.cardNumber,
          cardExpiry: defaultCard.expiry,
          cardCVV: defaultCard.cvv,
        },
        isAuthenticated: true,
        virtualCards: [defaultCard],
        rewards: [
          { id: 'r1', type: 'cashback', amount: 50, description: 'Welcome bonus', date: new Date(), redeemed: false },
          { id: 'r2', type: 'points', amount: 100, description: 'First transaction bonus', date: new Date(), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), redeemed: false },
        ],
      }));
      return true;
    }
    return false;
  };

  const logout = async () => {
    await AsyncStorage.removeMany(Object.values(STORAGE_KEYS));
    setState({
      user: null,
      isAuthenticated: false,
      language: 'ar',
      transactions: [],
      notifications: [],
      recurringPayments: [],
      messages: [],
      splitBills: [],
      virtualCards: [],
      billPayments: [],
      contacts: MOCK_CONTACTS,
      rewards: [],
      spendingByCategory: {},
      children: [],
      storeProfile: null,
      purchases: [],
    });
  };

  const setLanguage = (lang: 'ar' | 'fr') => {
    applyLanguage(lang);
    setState(prev => ({ ...prev, language: lang }));
  };

  const sendMoney = async (to: User, amount: number, note?: string, emoji?: string): Promise<boolean> => {
    if (!state.user || state.user.balance < amount) return false;

    const cashback = Math.floor(amount * 0.01); // 1% cashback
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'sent',
      amount,
      note,
      emoji,
      from: state.user,
      to,
      date: new Date(),
      status: 'completed',
      category: 'transfer',
      receiptId: `RCP-${Date.now()}`,
    };

    const newReward: Reward | null = cashback > 0 ? {
      id: `reward_${Date.now()}`,
      type: 'cashback',
      amount: cashback,
      description: `Cashback for sending ${amount.toLocaleString()} DA`,
      date: new Date(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      redeemed: false,
    } : null;

    setState(prev => ({
      ...prev,
      user: prev.user ? { ...prev.user, balance: prev.user.balance - amount, rewards: prev.user.rewards + cashback } : null,
      transactions: [newTransaction, ...prev.transactions],
      rewards: newReward ? [newReward, ...prev.rewards] : prev.rewards,
    }));
    return true;
  };

  const requestMoney = async (from: User, amount: number, message?: string): Promise<boolean> => {
    if (!state.user) return false;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'request',
      amount,
      note: message,
      from,
      to: state.user,
      date: new Date(),
      status: 'pending',
    };

    setState(prev => ({
      ...prev,
      transactions: [newTransaction, ...prev.transactions],
    }));
    return true;
  };

  const createSplit = async (amount: number, participants: User[], description: string): Promise<boolean> => {
    if (!state.user) return false;

    const perPerson = Math.floor(amount / (participants.length + 1));
    const newSplit: SplitBill = {
      id: Date.now().toString(),
      description,
      totalAmount: amount,
      creator: state.user,
      participants: participants.map(p => ({ user: p, amount: perPerson, paid: false })),
      date: new Date(),
      status: 'active',
    };

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'split',
      amount,
      note: description,
      from: state.user,
      to: participants[0],
      date: new Date(),
      status: 'pending',
      category: 'split',
    };

    setState(prev => ({
      ...prev,
      splitBills: [newSplit, ...prev.splitBills],
      transactions: [newTransaction, ...prev.transactions],
    }));
    return true;
  };

  const topUp = async (amount: number, source: string): Promise<boolean> => {
    if (!state.user) return false;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'topup',
      amount,
      from: { ...state.user, id: 'bank', name: source } as User,
      to: state.user,
      date: new Date(),
      status: 'completed',
      category: 'topup',
    };

    setState(prev => ({
      ...prev,
      user: prev.user ? { ...prev.user, balance: prev.user.balance + amount } : null,
      transactions: [newTransaction, ...prev.transactions],
    }));
    return true;
  };

  const cashOut = async (amount: number, destination: string): Promise<boolean> => {
    if (!state.user || state.user.balance < amount) return false;

    const fee = Math.floor(amount * 0.01); // 1% fee
    const totalDeduction = amount + fee;

    if (state.user.balance < totalDeduction) return false;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'cashout',
      amount,
      from: state.user,
      to: { ...state.user, id: 'bank', name: destination } as User,
      date: new Date(),
      status: 'completed',
      category: 'cashout',
    };

    setState(prev => ({
      ...prev,
      user: prev.user ? { ...prev.user, balance: prev.user.balance - totalDeduction } : null,
      transactions: [newTransaction, ...prev.transactions],
    }));
    return true;
  };

  const payBill = async (provider: string, accountNumber: string, amount: number, category: string): Promise<boolean> => {
    if (!state.user || state.user.balance < amount) return false;

    const newBill: BillPayment = {
      id: Date.now().toString(),
      provider,
      accountNumber,
      amount,
      category: category as any,
      date: new Date(),
      status: 'completed',
    };

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'bill',
      amount,
      from: state.user,
      to: { ...state.user, id: 'bill', name: provider } as User,
      date: new Date(),
      status: 'completed',
      category: 'bill',
    };

    setState(prev => ({
      ...prev,
      user: prev.user ? { ...prev.user, balance: prev.user.balance - amount } : null,
      billPayments: [newBill, ...prev.billPayments],
      transactions: [newTransaction, ...prev.transactions],
    }));
    return true;
  };

  const createRecurring = async (to: User, amount: number, frequency: string, note?: string): Promise<boolean> => {
    if (!state.user) return false;

    const newRecurring: RecurringPayment = {
      id: Date.now().toString(),
      to,
      amount,
      frequency: frequency as any,
      nextDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      note,
      active: true,
    };

    setState(prev => ({
      ...prev,
      recurringPayments: [newRecurring, ...prev.recurringPayments],
    }));
    return true;
  };

  const cancelRecurring = async (id: string): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      recurringPayments: prev.recurringPayments.map(r =>
        r.id === id ? { ...r, active: false } : r
      ),
    }));
    return true;
  };

  const sendMessage = async (transactionId: string, text: string): Promise<boolean> => {
    if (!state.user) return false;

    const newMessage: Message = {
      id: Date.now().toString(),
      transactionId,
      senderId: state.user.id,
      text,
      date: new Date(),
      read: false,
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, newMessage],
    }));
    return true;
  };

  const settleSplit = async (splitId: string, participantId: string): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      splitBills: prev.splitBills.map(split =>
        split.id === splitId
          ? {
              ...split,
              participants: split.participants.map(p =>
                p.user.id === participantId ? { ...p, paid: true, paidDate: new Date() } : p
              ),
              status: split.participants.every(p => p.paid) ? 'settled' : 'active',
            }
          : split
      ),
    }));
    return true;
  };

  const createVirtualCard = async (): Promise<boolean> => {
    const newCard: VirtualCard = {
      id: `card_${Date.now()}`,
      cardNumber: '4242 4242 4242 ' + Math.floor(1000 + Math.random() * 9000),
      expiry: `${String(new Date().getMonth() + 1).padStart(2, '0')}/${new Date().getFullYear() + 3}`,
      cvv: Math.floor(100 + Math.random() * 900).toString(),
      balance: 0,
      active: true,
      frozen: false,
      spendingLimit: 50000,
      transactions: [],
    };

    setState(prev => ({
      ...prev,
      virtualCards: [...prev.virtualCards, newCard],
    }));
    return true;
  };

  const freezeCard = async (cardId: string): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      virtualCards: prev.virtualCards.map(card =>
        card.id === cardId ? { ...card, active: false, frozen: true } : card
      ),
    }));
    return true;
  };

  const unfreezeCard = async (cardId: string): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      virtualCards: prev.virtualCards.map(card =>
        card.id === cardId ? { ...card, active: true, frozen: false } : card
      ),
    }));
    return true;
  };

  const markNotificationRead = (id: string) => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const getUserByHandle = (handle: string): User | undefined => {
    return MOCK_USERS.find(u => u.handle === handle);
  };

  const getSpendingAnalytics = (): Record<string, number> => {
    const analytics: Record<string, number> = {
      'Food & Drinks': 0,
      'Transport': 0,
      'Shopping': 0,
      'Bills': 0,
      'Entertainment': 0,
      'Transfer': 0,
      'Other': 0,
    };

    state.transactions.forEach(t => {
      if (t.type === 'sent') {
        const category = t.category || 'Other';
        analytics[category] = (analytics[category] || 0) + t.amount;
      }
    });

    return analytics;
  };

  const exportTransactions = async (format: 'csv' | 'pdf'): Promise<string> => {
    if (format === 'csv') {
      const headers = 'Date,Type,Amount,From,To,Note,Status\n';
      const rows = state.transactions.map(t =>
        `${t.date},${t.type},${t.amount},${t.from.name},${t.to.name},${t.note || ''},${t.status}`
      ).join('\n');
      return headers + rows;
    }
    return 'PDF export not implemented';
  };

  const syncContacts = async () => {
    // In real app, would request contact permissions and sync
    setState(prev => ({
      ...prev,
      contacts: MOCK_CONTACTS,
    }));
  };

  const redeemReward = async (rewardId: string): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      rewards: prev.rewards.map(r =>
        r.id === rewardId ? { ...r, redeemed: true } : r
      ),
    }));
    return true;
  };

  // ======= Parent / Child management =======
  const addChild = async (name: string, phone: string): Promise<boolean> => {
    if (!state.user) return false;
    const now = new Date();
    const childId = `child_${Date.now()}`;
    const newChild: ChildAccount = {
      id: childId,
      parentId: state.user.id,
      name,
      phone,
      handle: `@${name.toLowerCase().replace(/\s+/g, '.')}`,
      balance: 1000,
      dailyLimit: 500,
      monthlyLimit: 10000,
      todaySpent: 0,
      monthSpent: 0,
      createdAt: now,
    };
    setState(prev => ({
      ...prev,
      children: [...prev.children, newChild],
    }));
    return true;
  };

  const setChildLimit = async (childId: string, dailyLimit: number): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      children: prev.children.map(c =>
        c.id === childId ? { ...c, dailyLimit } : c
      ),
    }));
    return true;
  };

  const removeChild = async (childId: string): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      children: prev.children.filter(c => c.id !== childId),
    }));
    return true;
  };

  // ======= Store owner management =======
  const createStore = async (
    storeName: string,
    description: string,
    category: StoreProfile['category'],
    emoji: string
  ): Promise<boolean> => {
    if (!state.user) return false;
    const newStore: StoreProfile = {
      id: `store_${Date.now()}`,
      ownerId: state.user.id,
      storeName,
      description,
      category,
      emoji,
      items: [],
      purchases: [],
      createdAt: new Date(),
    };
    setState(prev => ({
      ...prev,
      storeProfile: newStore,
    }));
    return true;
  };

  const addItem = async (item: Omit<StoreItem, 'id' | 'storeOwnerId' | 'qrCode' | 'active' | 'createdAt'>): Promise<boolean> => {
    if (!state.storeProfile) return false;
    const itemId = `item_${Date.now()}`;
    const newItem: StoreItem = {
      ...item,
      id: itemId,
      storeOwnerId: state.storeProfile.ownerId,
      qrCode: `ALGPAY-ITEM-${itemId.toUpperCase()}`,
      active: true,
      createdAt: new Date(),
    };
    setState(prev => ({
      ...prev,
      storeProfile: prev.storeProfile
        ? { ...prev.storeProfile, items: [...prev.storeProfile.items, newItem] }
        : null,
    }));
    return true;
  };

  const updateItem = async (
    itemId: string,
    item: { name: string; description: string; price: number; category: StoreItem['category']; emoji: string }
  ): Promise<boolean> => {
    if (!state.storeProfile) return false;
    setState(prev => ({
      ...prev,
      storeProfile: prev.storeProfile
        ? {
            ...prev.storeProfile,
            items: prev.storeProfile.items.map(i =>
              i.id === itemId ? { ...i, ...item } : i
            ),
          }
        : null,
    }));
    return true;
  };

  const deleteItem = async (itemId: string): Promise<boolean> => {
    if (!state.storeProfile) return false;
    setState(prev => ({
      ...prev,
      storeProfile: prev.storeProfile
        ? {
            ...prev.storeProfile,
            items: prev.storeProfile.items.filter(i => i.id !== itemId),
          }
        : null,
    }));
    return true;
  };

  const getStorePurchases = (): PurchaseRecord[] => {
    if (!state.storeProfile) return [];
    return state.purchases.filter(p => p.storeOwnerId === state.user?.id);
  };

  const getTotalChildSpending = (): number => {
    return state.children.reduce((sum, c) => sum + c.todaySpent, 0);
  };

  const recordPurchase = async (childId: string, itemId: string, amount: number): Promise<boolean> => {
    if (!state.storeProfile || !state.user) return false;
    const child = state.children.find(c => c.id === childId);
    const item = state.storeProfile.items.find(i => i.id === itemId);
    if (!child || !item) return false;
    if (child.balance < amount) return false;
    if (child.todaySpent + amount > child.dailyLimit) return false;

    const purchase: PurchaseRecord = {
      id: `purchase_${Date.now()}`,
      childId,
      childName: child.name,
      storeOwnerId: state.user.id,
      storeName: state.storeProfile.storeName,
      itemId,
      itemName: item.name,
      amount,
      category: item.category,
      date: new Date(),
    };

    setState(prev => ({
      ...prev,
      purchases: [purchase, ...prev.purchases],
      children: prev.children.map(c =>
        c.id === childId
          ? {
              ...c,
              balance: c.balance - amount,
              todaySpent: c.todaySpent + amount,
              monthSpent: c.monthSpent + amount,
            }
          : c
      ),
    }));
    return true;
  };

  if (loading) {
    return null;
  }

  return (
    <AppContext.Provider
      value={{
        ...state,
        login,
        logout,
        setLanguage,
        sendMoney,
        requestMoney,
        createSplit,
        topUp,
        cashOut,
        payBill,
        createRecurring,
        cancelRecurring,
        sendMessage,
        settleSplit,
        createVirtualCard,
        freezeCard,
        unfreezeCard,
        markNotificationRead,
        getUserByHandle,
        getSpendingAnalytics,
        exportTransactions,
        syncContacts,
        redeemReward,
        addChild,
        setChildLimit,
        removeChild,
        createStore,
        addItem,
        updateItem,
        deleteItem,
        getStorePurchases,
        getTotalChildSpending,
        recordPurchase,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export { MOCK_USERS, MOCK_CONTACTS };
export type { User, Transaction, Notification, RecurringPayment, Message, SplitBill, SplitParticipant, VirtualCard, BillPayment, Contact, Reward };
