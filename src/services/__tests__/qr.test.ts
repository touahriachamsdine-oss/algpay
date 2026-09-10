jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn().mockResolvedValue(undefined),
  impactAsync: jest.fn().mockResolvedValue(undefined),
  NotificationFeedbackType: { Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR' },
  ImpactFeedbackStyle: { Light: 'LIGHT', Medium: 'MEDIUM', Heavy: 'HEAVY' },
}));

import { QRService } from '../qr';

describe('QRService', () => {
  const service = new QRService();

  describe('generateUserQR', () => {
    it('creates valid user payload', () => {
      const qr = service.generateUserQR('@karim.t', 'Karim');
      expect(qr.type).toBe('user');
      expect(qr.handle).toBe('@karim.t');
      expect(qr.timestamp).toBeGreaterThan(0);
    });
  });

  describe('generateMerchantQR', () => {
    it('creates valid merchant payload with amount', () => {
      const qr = service.generateMerchantQR('m1', 'Cafe Oran', 350);
      expect(qr.type).toBe('merchant');
      expect(qr.merchantId).toBe('m1');
      expect(qr.amount).toBe(350);
    });
  });

  describe('parseQRData — rejects malformed payloads', () => {
    it('rejects non-JSON strings', () => {
      expect(service.parseQRData('not json at all')).toBeNull();
    });

    it('rejects JSON without type field', () => {
      expect(service.parseQRData(JSON.stringify({ handle: '@x' }))).toBeNull();
    });

    it('rejects user QR missing handle', () => {
      expect(service.parseQRData(JSON.stringify({ type: 'user', timestamp: Date.now() }))).toBeNull();
    });

    it('rejects merchant QR missing merchantId', () => {
      expect(service.parseQRData(JSON.stringify({ type: 'merchant', timestamp: Date.now() }))).toBeNull();
    });

    it('rejects payment QR missing amount', () => {
      expect(
        service.parseQRData(JSON.stringify({ type: 'payment', handle: '@x', timestamp: Date.now() }))
      ).toBeNull();
    });

    it('rejects item QR missing itemId', () => {
      expect(
        service.parseQRData(JSON.stringify({ type: 'item', timestamp: Date.now() }))
      ).toBeNull();
    });

    it('rejects item QR missing both price and amount', () => {
      expect(
        service.parseQRData(JSON.stringify({ type: 'item', itemId: 'i1', timestamp: Date.now() }))
      ).toBeNull();
    });

    it('parses item QR and maps price to amount', () => {
      const qr = service.parseQRData(
        JSON.stringify({
          type: 'item',
          itemId: 'item_1',
          storeName: 'Café',
          itemName: 'Sandwich',
          price: 250,
          timestamp: Date.now(),
        })
      );
      expect(qr?.type).toBe('item');
      expect(qr?.itemId).toBe('item_1');
      expect(qr?.amount).toBe(250);
    });

    it('onQRScanned accepts a fresh item QR', async () => {
      const qr = service.parseQRData(
        JSON.stringify({
          type: 'item',
          itemId: 'item_1',
          itemName: 'Sandwich',
          price: 250,
          timestamp: Date.now(),
        })
      );
      const result = await service.onQRScanned(JSON.stringify(qr));
      expect(result.success).toBe(true);
      expect(result.type).toBe('item');
    });
  });

  describe('onQRScanned — expiry enforcement', () => {
    it('accepts fresh QR code', async () => {
      const qr = service.generateUserQR('@karim.t', 'Karim');
      const result = await service.onQRScanned(JSON.stringify(qr));
      expect(result.success).toBe(true);
      expect(result.data?.handle).toBe('@karim.t');
    });

    it('rejects expired QR code (older than 5 minutes)', async () => {
      const stale = { ...service.generateUserQR('@karim.t', 'Karim'), timestamp: Date.now() - 6 * 60 * 1000 };
      const result = await service.onQRScanned(JSON.stringify(stale));
      expect(result.success).toBe(false);
      expect(result.error).toContain('expired');
    });

    it('rejects invalid data', async () => {
      const result = await service.onQRScanned('garbage');
      expect(result.success).toBe(false);
    });
  });
});
