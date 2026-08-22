import { Notification } from '../context/AppContext';

class NotificationService {
  private notifications: Notification[] = [];

  constructor() {
    this.generateMockNotifications();
  }

  private generateMockNotifications(): void {
    this.notifications = [
      {
        id: '1',
        type: 'payment',
        title: 'Payment Received',
        message: 'Sara sent you 3.000 DA',
        date: new Date(Date.now() - 120000),
        read: false,
      },
      {
        id: '2',
        type: 'request',
        title: 'Payment Request',
        message: 'Karim requested 1.500 DA',
        date: new Date(Date.now() - 3600000),
        read: false,
        action: {
          type: 'pay',
          data: { requestId: '2', amount: 1500 },
        },
      },
      {
        id: '3',
        type: 'split',
        title: 'Split Bill Settled',
        message: 'You settled dinner split with Sara',
        date: new Date(Date.now() - 86400000),
        read: true,
      },
      {
        id: '4',
        type: 'reminder',
        title: 'Payment Reminder',
        message: 'Ahmed hasn\'t paid for dinner (2.000 DA)',
        date: new Date(Date.now() - 172800000),
        read: true,
        action: {
          type: 'view',
          data: { splitId: '4' },
        },
      },
    ];
  }

  getNotifications(): Notification[] {
    return this.notifications.sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
    }
  }

  markAllAsRead(): void {
    this.notifications.forEach(n => {
      n.read = true;
    });
  }

  addNotification(notification: Omit<Notification, 'id' | 'date' | 'read'>): void {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      date: new Date(),
      read: false,
    };
    this.notifications.unshift(newNotification);
  }

  deleteNotification(id: string): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  clearAll(): void {
    this.notifications = [];
  }

  getTodayNotifications(): Notification[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.getNotifications().filter(n => n.date >= today);
  }

  getYesterdayNotifications(): Notification[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    return this.getNotifications().filter(n => n.date >= yesterday && n.date < today);
  }

  getOlderNotifications(): Notification[] {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    return this.getNotifications().filter(n => n.date < yesterday);
  }
}

export default new NotificationService();
