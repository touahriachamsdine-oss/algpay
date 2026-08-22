import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../context/AppContext';

const OFFLINE_KEYS = {
  PENDING_TRANSACTIONS: '@algpay_pending_transactions',
  CACHED_BALANCE: '@algpay_cached_balance',
  CACHED_USER: '@algpay_cached_user',
  LAST_SYNC: '@algpay_last_sync',
  OFFLINE_QUEUE: '@algpay_offline_queue',
};

interface OfflineQueueItem {
  id: string;
  action: string;
  data: any;
  timestamp: Date;
  retryCount: number;
}

class OfflineStorageService {
  private isOnline: boolean = true;

  setOnlineStatus(online: boolean) {
    this.isOnline = online;
  }

  getOnlineStatus(): boolean {
    return this.isOnline;
  }

  async cacheBalance(balance: number): Promise<void> {
    try {
      await AsyncStorage.setItem(OFFLINE_KEYS.CACHED_BALANCE, balance.toString());
    } catch (error) {
      console.error('Failed to cache balance:', error);
    }
  }

  async getCachedBalance(): Promise<number | null> {
    try {
      const balance = await AsyncStorage.getItem(OFFLINE_KEYS.CACHED_BALANCE);
      return balance ? parseInt(balance, 10) : null;
    } catch (error) {
      console.error('Failed to get cached balance:', error);
      return null;
    }
  }

  async cacheTransactions(transactions: Transaction[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        OFFLINE_KEYS.PENDING_TRANSACTIONS,
        JSON.stringify(transactions)
      );
    } catch (error) {
      console.error('Failed to cache transactions:', error);
    }
  }

  async getCachedTransactions(): Promise<Transaction[]> {
    try {
      const data = await AsyncStorage.getItem(OFFLINE_KEYS.PENDING_TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get cached transactions:', error);
      return [];
    }
  }

  async addToOfflineQueue(item: Omit<OfflineQueueItem, 'id' | 'timestamp' | 'retryCount'>): Promise<void> {
    try {
      const queue = await this.getOfflineQueue();
      const newItem: OfflineQueueItem = {
        ...item,
        id: Date.now().toString(),
        timestamp: new Date(),
        retryCount: 0,
      };
      queue.push(newItem);
      await AsyncStorage.setItem(OFFLINE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to add to offline queue:', error);
    }
  }

  async getOfflineQueue(): Promise<OfflineQueueItem[]> {
    try {
      const data = await AsyncStorage.getItem(OFFLINE_KEYS.OFFLINE_QUEUE);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get offline queue:', error);
      return [];
    }
  }

  async processOfflineQueue(processor: (item: OfflineQueueItem) => Promise<boolean>): Promise<void> {
    const queue = await this.getOfflineQueue();
    const remaining: OfflineQueueItem[] = [];

    for (const item of queue) {
      try {
        const success = await processor(item);
        if (!success) {
          remaining.push({ ...item, retryCount: item.retryCount + 1 });
        }
      } catch (error) {
        if (item.retryCount < 3) {
          remaining.push({ ...item, retryCount: item.retryCount + 1 });
        }
      }
    }

    await AsyncStorage.setItem(OFFLINE_KEYS.OFFLINE_QUEUE, JSON.stringify(remaining));
  }

  async updateLastSync(): Promise<void> {
    try {
      await AsyncStorage.setItem(OFFLINE_KEYS.LAST_SYNC, new Date().toISOString());
    } catch (error) {
      console.error('Failed to update last sync:', error);
    }
  }

  async getLastSync(): Promise<Date | null> {
    try {
      const lastSync = await AsyncStorage.getItem(OFFLINE_KEYS.LAST_SYNC);
      return lastSync ? new Date(lastSync) : null;
    } catch (error) {
      console.error('Failed to get last sync:', error);
      return null;
    }
  }

  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        OFFLINE_KEYS.CACHED_BALANCE,
        OFFLINE_KEYS.CACHED_USER,
        OFFLINE_KEYS.LAST_SYNC,
      ]);
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(OFFLINE_KEYS));
    } catch (error) {
      console.error('Failed to clear all offline data:', error);
    }
  }

  hasPendingOfflineActions(): Promise<boolean> {
    return this.getOfflineQueue().then(queue => queue.length > 0);
  }
}

export default new OfflineStorageService();
