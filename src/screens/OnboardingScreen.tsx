import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, SHADOWS } from '../theme';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { PINInput } from '../components/PINInput';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface OnboardingScreenProps {
  navigation: any;
}

type OnboardingStep = 'welcome' | 'phone' | 'otp' | 'pin' | 'complete';

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
  const { login, language, setLanguage } = useApp();
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLanguageToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLanguage(language === 'ar' ? 'fr' : 'ar');
  };

  const handleSendOTP = async () => {
    if (!phone) {
      setError('Please enter your phone number');
      return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
    setStep('otp');
  };

  const handleVerifyOTP = async () => {
    if (otp !== '123456') {
      setError('Invalid OTP. Use 123456 for demo.');
      return;
    }

    setLoading(true);
    const success = await login(phone, otp);
    setLoading(false);

    if (success) {
      setStep('pin');
    } else {
      setError('Verification failed');
    }
  };

  const handleSetPin = async (newPin: string) => {
    setPin(newPin);
    setStep('complete');

    // Auto-login after PIN setup
    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    }, 1500);
  };

  const renderWelcome = () => (
    <View style={styles.stepContainer}>
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>AlgPay</Text>
        </View>
      </View>

      <Text style={styles.title}>
        {language === 'ar' ? 'مرحبا بك في' : 'Welcome to'}
      </Text>
      <Text style={styles.brandName}>AlgPay</Text>
      <Text style={styles.subtitle}>
        {language === 'ar'
          ? 'أرسل المال بسهولة如同 إرسال رسالة'
          : 'Send money as easy as texting'}
      </Text>

      <Button
        title={language === 'ar' ? 'ابدأ' : 'Get Started'}
        onPress={() => setStep('phone')}
        fullWidth
        size="large"
      />

      <TouchableOpacity style={styles.languageToggle} onPress={handleLanguageToggle}>
        <Ionicons name="language" size={20} color={COLORS.primary} />
        <Text style={styles.languageText}>
          {language === 'ar' ? 'Français' : 'العربية'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPhoneInput = () => (
    <View style={styles.stepContainer}>
      <TouchableOpacity style={styles.backButton} onPress={() => setStep('welcome')}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <Text style={styles.stepTitle}>
        {language === 'ar' ? 'أدخل رقم هاتفك' : 'Enter your phone number'}
      </Text>
      <Text style={styles.stepSubtitle}>
        {language === 'ar'
          ? 'سنرسل لك رمز التحقق'
          : "We'll send you a verification code"}
      </Text>

      <View style={styles.phoneInputContainer}>
        <View style={styles.countryCode}>
          <Text style={styles.flag}>🇩🇿</Text>
          <Text style={styles.code}>+213</Text>
        </View>
        <TextInput
          style={styles.phoneInput}
          value={phone}
          onChangeText={setPhone}
          placeholder="5XX XXX XXX"
          placeholderTextColor={COLORS.textTertiary}
          keyboardType="phone-pad"
          maxLength={10}
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Button
        title={language === 'ar' ? 'إرسال الرمز' : 'Send Code'}
        onPress={handleSendOTP}
        loading={loading}
        fullWidth
        size="large"
      />
    </View>
  );

  const renderOTP = () => (
    <View style={styles.stepContainer}>
      <TouchableOpacity style={styles.backButton} onPress={() => setStep('phone')}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <Text style={styles.stepTitle}>
        {language === 'ar' ? 'أدخل رمز التحقق' : 'Enter verification code'}
      </Text>
      <Text style={styles.stepSubtitle}>
        {language === 'ar'
          ? `تم إرسال الرمز إلى ${phone}`
          : `Code sent to ${phone}`}
      </Text>

      <PINInput
        length={6}
        onComplete={code => {
          setOtp(code);
          handleVerifyOTP();
        }}
        error={error}
        title=""
        subtitle=""
      />

      <TouchableOpacity style={styles.resendButton}>
        <Text style={styles.resendText}>
          {language === 'ar' ? 'إعادة الإرسال' : 'Resend Code'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPIN = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>
        {language === 'ar' ? 'أنشئ رمز PIN' : 'Create PIN'}
      </Text>
      <Text style={styles.stepSubtitle}>
        {language === 'ar'
          ? 'أدخل 4 أرقام للحماية'
          : 'Enter 4 digits for security'}
      </Text>

      <PINInput
        length={4}
        onComplete={handleSetPin}
        title=""
        subtitle=""
      />
    </View>
  );

  const renderComplete = () => (
    <View style={styles.stepContainer}>
      <View style={styles.completeContainer}>
        <View style={styles.checkmark}>
          <Ionicons name="checkmark-circle" size={80} color={COLORS.success} />
        </View>
        <Text style={styles.completeTitle}>
          {language === 'ar' ? 'تم الإعداد!' : "You're all set!"}
        </Text>
        <Text style={styles.completeSubtitle}>
          {language === 'ar'
            ? 'ابدأ بإضافة أموال أو إرسال لصديق'
            : 'Start by adding funds or sending to a friend'}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <View style={styles.languageSelector}>
          <TouchableOpacity
            style={[styles.langButton, language === 'ar' && styles.langButtonActive]}
            onPress={() => setLanguage('ar')}
          >
            <Text style={[styles.langText, language === 'ar' && styles.langTextActive]}>
              AR
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.langButton, language === 'fr' && styles.langButtonActive]}
            onPress={() => setLanguage('fr')}
          >
            <Text style={[styles.langText, language === 'fr' && styles.langTextActive]}>
              FR
            </Text>
          </TouchableOpacity>
        </View>

        {step === 'welcome' && renderWelcome()}
        {step === 'phone' && renderPhoneInput()}
        {step === 'otp' && renderOTP()}
        {step === 'pin' && renderPIN()}
        {step === 'complete' && renderComplete()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  languageSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  langButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.backgroundGray,
  },
  langButtonActive: {
    backgroundColor: COLORS.primary,
  },
  langText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  langTextActive: {
    color: COLORS.white,
  },
  stepContainer: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: SPACING.lg,
    left: SPACING.lg,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
  },
  title: {
    fontSize: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  brandName: {
    fontSize: 40,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
  },
  languageToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xl,
    padding: SPACING.md,
  },
  languageText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: SPACING.sm,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  stepSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xl,
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
  },
  flag: {
    fontSize: 20,
    marginRight: SPACING.xs,
  },
  code: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  phoneInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  errorText: {
    fontSize: 14,
    color: COLORS.error,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  resendButton: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  resendText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  completeContainer: {
    alignItems: 'center',
  },
  checkmark: {
    marginBottom: SPACING.xl,
  },
  completeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  completeSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
