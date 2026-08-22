import { Platform, Alert } from 'react-native';
import NfcManager, { NfcTech, Ndef } from 'react-native-nfc-manager';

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

      const paymentData = JSON.stringify({
        type: 'algpay_payment',
        amount,
        to: toHandle,
        note,
        timestamp: Date.now(),
      });

      const ndefRecord = {
        tnf: Ndef.TNF_MIME_MEDIA,
        type: Ndef.encodeMessage([paymentData]),
        payload: Ndef.encodeMessage([paymentData]),
      };

      await NfcManager.writeNdefMessage([ndefRecord as any]);
      await NfcManager.cancelTechnologyRequest();

      return true;
    } catch (error) {
      console.error('NFC write error:', error);
      await NfcManager.cancelTechnologyRequest();
      return false;
    }
  }

  async readPaymentData(): Promise<any> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);

      const tag = await NfcManager.getTag();
      if (!tag) {
        await NfcManager.cancelTechnologyRequest();
        return null;
      }

      const ndefMessage = tag.ndefMessage;
      if (!ndefMessage || ndefMessage.length === 0) {
        await NfcManager.cancelTechnologyRequest();
        return null;
      }

      const decoded = Ndef.decodeMessage(ndefMessage);
      if (decoded && decoded.length > 0) {
        const data = decoded[0];
        if (typeof data === 'string') {
          const paymentData = JSON.parse(data);
          await NfcManager.cancelTechnologyRequest();
          return paymentData;
        }
      }

      await NfcManager.cancelTechnologyRequest();
      return null;
    } catch (error) {
      console.error('NFC read error:', error);
      await NfcManager.cancelTechnologyRequest();
      return null;
    }
  }

  async enableReaderMode(
    onDiscover: (tag: any) => void,
    onFailure?: (error: any) => void
  ): Promise<void> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);

      NfcManager.setEventListener(NfcEvents.DiscoverTag, (tag: any) => {
        onDiscover(tag);
      });

      NfcManager.setEventListener(NfcEvents.SessionClosed, () => {
        NfcManager.setEventListener(NfcEvents.DiscoverTag, null);
        NfcManager.setEventListener(NfcEvents.SessionClosed, null);
      });
    } catch (error) {
      console.error('NFC reader mode error:', error);
      if (onFailure) onFailure(error);
    }
  }

  async disableReaderMode(): Promise<void> {
    try {
      await NfcManager.cancelTechnologyRequest();
      NfcManager.setEventListener(NfcEvents.DiscoverTag, null);
      NfcManager.setEventListener(NfcEvents.SessionClosed, null);
    } catch (error) {
      console.error('NFC disable reader mode error:', error);
    }
  }

  cleanup(): void {
    NfcManager.cancelTechnologyRequest();
    NfcManager.unregisterTagEvent();
  }
}

const NfcEvents = {
  DiscoverTag: 'NfcManagerDiscoverTag',
  SessionClosed: 'NfcManagerSessionClosed',
};

export default new NFCService();
export { NFCService };
