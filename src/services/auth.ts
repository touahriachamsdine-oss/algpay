import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import { secureKV, hashPin, generateSalt, secureEqual } from './secure';

const PIN_HASH_KEY = '@algpay_pin_hash';
const PIN_SALT_KEY = '@algpay_pin_salt';
const BIOMETRIC_ENABLED_KEY = '@algpay_biometric';

class AuthService {
  private pinHash: string | null = null;
  private pinSalt: string | null = null;
  private biometricEnabled = false;
  private failedAttempts = 0;
  private lockoutUntil: number | null = null;

  async initialize(): Promise<void> {
    try {
      this.pinHash = await secureKV.get(PIN_HASH_KEY);
      this.pinSalt = await secureKV.get(PIN_SALT_KEY);

      const biometricSetting = await secureKV.get(BIOMETRIC_ENABLED_KEY);
      this.biometricEnabled = biometricSetting === 'true';
    } catch (error) {
      console.error('Failed to initialize auth service:', error);
    }
  }

  async setPin(newPin: string): Promise<boolean> {
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      return false;
    }

    try {
      const salt = generateSalt();
      const hash = await hashPin(newPin, salt);

      // Persist hash BEFORE clearing memory state (write-then-commit)
      await secureKV.set(PIN_SALT_KEY, salt);
      await secureKV.set(PIN_HASH_KEY, hash);

      this.pinSalt = salt;
      this.pinHash = hash;
      return true;
    } catch (error) {
      console.error('Failed to set PIN:', error);
      return false;
    }
  }

  async verifyPin(enteredPin: string): Promise<boolean> {
    if (this.isLockedOut()) {
      return false;
    }

    if (!this.pinHash || !this.pinSalt) {
      return false;
    }

    const candidateHash = await hashPin(enteredPin, this.pinSalt);

    if (secureEqual(candidateHash, this.pinHash)) {
      this.failedAttempts = 0;
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return true;
    }

    this.failedAttempts++;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

    if (this.failedAttempts >= 3) {
      this.lockoutUntil = Date.now() + 30 * 60 * 1000; // 30 minutes
    }

    return false;
  }

  isLockedOut(): boolean {
    if (!this.lockoutUntil) return false;

    if (Date.now() > this.lockoutUntil) {
      this.lockoutUntil = null;
      this.failedAttempts = 0;
      return false;
    }

    return true;
  }

  getLockoutTimeRemaining(): number {
    if (!this.lockoutUntil) return 0;
    return Math.max(0, this.lockoutUntil - Date.now());
  }

  hasPin(): boolean {
    return this.pinHash !== null;
  }

  async isBiometricAvailable(): Promise<boolean> {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      return compatible && enrolled;
    } catch (error) {
      return false;
    }
  }

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    try {
      await secureKV.set(BIOMETRIC_ENABLED_KEY, enabled.toString());
      this.biometricEnabled = enabled;
    } catch (error) {
      console.error('Failed to set biometric preference:', error);
    }
  }

  isBiometricEnabled(): boolean {
    return this.biometricEnabled;
  }

  async authenticateWithBiometric(): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate with biometrics',
        cancelLabel: 'Use PIN',
        disableDeviceFallback: false,
      });

      if (result.success) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return false;
    }
  }

  /** Returns true if biometric can replace PIN for this transaction. */
  async authenticateForTransaction(): Promise<boolean> {
    if (this.biometricEnabled) {
      const available = await this.isBiometricAvailable();
      if (available) {
        return this.authenticateWithBiometric();
      }
    }
    return true; // fall through to PIN entry
  }

  async changePin(oldPin: string, newPin: string): Promise<boolean> {
    const oldOk = await this.verifyPin(oldPin);
    if (!oldOk) {
      return false;
    }
    return this.setPin(newPin);
  }

  async resetPin(): Promise<void> {
    await secureKV.delete(PIN_HASH_KEY);
    await secureKV.delete(PIN_SALT_KEY);
    this.pinHash = null;
    this.pinSalt = null;
    this.failedAttempts = 0;
    this.lockoutUntil = null;
  }
}

export default new AuthService();
