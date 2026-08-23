import { Platform } from 'react-native';
import NfcManager, {
  NfcTech,
  Ndef,
  NfcEvents,
  NdefRecord,
  TagEvent,
} from 'react-native-nfc-manager';

export interface NfcPaymentData {
  type: 'algpay_payment';
  amount: number;
  to: string;
  note?: string;
  timestamp: number;
}

class NFCService {
  private isInitialized = false;

  async initialize(): Promise<boolean> {
    try {
      const supported = await NfcManager.isSupported();
      if (!supported) {
        console.log('NFC is not supported on this device');
        return false;
      }

      await NfcManager.start();
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Failed to initialize NFC:', error);
      return false;
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const supported = await NfcManager.isSupported();
      if (!supported) return false;

      const enabled = await NfcManager.isEnabled();
      return enabled;
    } catch (error) {
      return false;
    }
  }

  async writePaymentData(amount: number, toHandle: string, note?: string): Promise<boolean> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);

      const paymentData: NfcPaymentData = {
        type: 'algpay_payment',
        amount,
        to: toHandle,
        note,
        timestamp: Date.now(),
      };

      const bytes = Ndef.encodeMessage([
        Ndef.uriRecord(JSON.stringify(paymentData)),
      ]);

      await NfcManager.ndefHandler.writeNdefMessage(bytes);
      await NfcManager.cancelTechnologyRequest();

      return true;
    } catch (error) {
      console.error('NFC write error:', error);
      try {
        await NfcManager.cancelTechnologyRequest();
      } catch {
        // ignore cancel errors
      }
      return false;
    }
  }

  async readPaymentData(): Promise<NfcPaymentData | null> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);

      const tag = await NfcManager.getTag();
      if (!tag || !tag.ndefMessage || tag.ndefMessage.length === 0) {
        await NfcManager.cancelTechnologyRequest();
        return null;
      }

      const parsed = this.parseNdefRecords(tag.ndefMessage);
      await NfcManager.cancelTechnologyRequest();
      return parsed;
    } catch (error) {
      console.error('NFC read error:', error);
      try {
        await NfcManager.cancelTechnologyRequest();
      } catch {
        // ignore cancel errors
      }
      return null;
    }
  }

  private parseNdefRecords(records: NdefRecord[]): NfcPaymentData | null {
    for (const record of records) {
      try {
        const text = String.fromCharCode(...Array.from(record.payload));
        const data = JSON.parse(text) as NfcPaymentData;

        if (data.type === 'algpay_payment' && typeof data.amount === 'number') {
          return data;
        }
      } catch {
        // Not JSON — try next record
        continue;
      }
    }
    return null;
  }

  async registerTagListener(onDiscover: (data: NfcPaymentData | null) => void): Promise<void> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);

      NfcManager.setEventListener(NfcEvents.DiscoverTag, (tag: TagEvent) => {
        const data = tag.ndefMessage
          ? this.parseNdefRecords(tag.ndefMessage)
          : null;
        onDiscover(data);
      });

      NfcManager.setEventListener(NfcEvents.SessionClosed, () => {
        NfcManager.setEventListener(NfcEvents.DiscoverTag, null);
        NfcManager.setEventListener(NfcEvents.SessionClosed, null);
      });
    } catch (error) {
      console.error('NFC listener registration error:', error);
    }
  }

  async unregisterTagListener(): Promise<void> {
    try {
      await NfcManager.cancelTechnologyRequest();
      NfcManager.setEventListener(NfcEvents.DiscoverTag, null);
      NfcManager.setEventListener(NfcEvents.SessionClosed, null);
    } catch (error) {
      console.error('NFC unregister error:', error);
    }
  }

  cleanup(): void {
    try {
      void NfcManager.cancelTechnologyRequest();
    } catch {
      // ignore
    }
  }
}

export default new NFCService();
export { NFCService };
