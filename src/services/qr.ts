import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';

export interface QRData {
  type: 'user' | 'merchant' | 'payment' | 'item';
  handle?: string;
  name?: string;
  amount?: number;
  merchantId?: string;
  merchantName?: string;
  itemId?: string;
  itemName?: string;
  storeName?: string;
  storeId?: string;
  timestamp: number;
}

class QRService {
  generateUserQR(handle: string, name: string): QRData {
    return {
      type: 'user',
      handle,
      name,
      timestamp: Date.now(),
    };
  }

  generateMerchantQR(merchantId: string, merchantName: string, amount?: number): QRData {
    return {
      type: 'merchant',
      merchantId,
      merchantName,
      amount,
      timestamp: Date.now(),
    };
  }

  generatePaymentRequest(
    fromHandle: string,
    toHandle: string,
    amount: number,
    note?: string
  ): QRData {
    return {
      type: 'payment',
      handle: toHandle,
      amount,
      timestamp: Date.now(),
    };
  }

  parseQRData(data: string): QRData | null {
    try {
      const parsed = JSON.parse(data);

      if (!parsed.type || !parsed.timestamp) {
        return null;
      }

      if (parsed.type === 'user' && !parsed.handle) {
        return null;
      }

      if (parsed.type === 'merchant' && !parsed.merchantId) {
        return null;
      }

      if (parsed.type === 'payment' && (!parsed.handle || !parsed.amount)) {
        return null;
      }

      if (parsed.type === 'item' && (!parsed.itemId || (!parsed.price && !parsed.amount))) {
        return null;
      }

      if (parsed.type === 'item' && parsed.price && !parsed.amount) {
        parsed.amount = parsed.price;
      }

      return parsed as QRData;
    } catch (error) {
      console.error('Failed to parse QR data:', error);
      return null;
    }
  }

  async onQRScanned(data: string): Promise<{
    success: boolean;
    type?: string;
    data?: QRData;
    error?: string;
  }> {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const qrData = this.parseQRData(data);

    if (!qrData) {
      return {
        success: false,
        error: 'Invalid QR code',
      };
    }

    const now = Date.now();
    const age = now - qrData.timestamp;
    const maxAge = 5 * 60 * 1000; // 5 minutes

    if (age > maxAge) {
      return {
        success: false,
        type: qrData.type,
        data: qrData,
        error: 'QR code has expired',
      };
    }

    return {
      success: true,
      type: qrData.type,
      data: qrData,
    };
  }

  validateMerchantQR(qrData: QRData): boolean {
    return qrData.type === 'merchant' && !!qrData.merchantId;
  }

  validateUserQR(qrData: QRData): boolean {
    return qrData.type === 'user' && !!qrData.handle;
  }
}

export default new QRService();
export { QRService };
