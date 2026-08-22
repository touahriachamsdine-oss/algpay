import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PIN_STORAGE_KEY = '@algpay_pin';
const BIOMETRIC_ENABLED_KEY = '@algpay_biometric';

class AuthService {
  private pin: string | null = null;
  private biometricEnabled = false;
  private failedAttempts = 0;
  private lockoutUntil: number | null = null;

  async initialize(): Promise<void> {
    try {
      const storedPin = await AsyncStorage.getItem(PIN_STORAGE_KEY);
      if (storedPin) {
        this.pin = storedPin;
      }

      const biometricSetting = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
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
      await AsyncStorage.setItem(PIN_STORAGE_KEY, newPin);
      this.pin = newPin;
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

    if (!this.pin) {
      return false;
    }

    if (enteredPin === this.pin) {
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
    return this.pin !== null;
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
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, enabled.toString());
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

  async authenticateForTransaction(): Promise<boolean> {
    if (this.biometricEnabled) {
      const biometricAvailable = await this.isBiometricAvailable();
      if (biometricAvailable) {
        return this.authenticateWithBiometric();
      }
    }
    return true; // Will require PIN
  }

  async changePin(oldPin: string, newPin: string): Promise<boolean> {
    if (!this.verifyPin(oldPin)) {
      return false;
    }
    return this.setPin(newPin);
  }

  async resetPin(): Promise<void> {
    await AsyncStorage.removeItem(PIN_STORAGE_KEY);
    this.pin = null;
    this.failedAttempts = 0;
    this.lockoutUntil = null;
  }
}

export default new AuthService();
