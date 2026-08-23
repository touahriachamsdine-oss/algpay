import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';
import { formatAmountWithDot } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import AuthService from '../services/auth';

interface ProfileScreenProps {
  navigation: any;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, logout, language, setLanguage, rewards } = useApp();
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const activeRewards = rewards.filter(r => !r.redeemed).reduce((sum, r) => sum + r.amount, 0);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: logout,
      },
    ]);
  };

  const handleLanguageChange = (lang: 'ar' | 'fr') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLanguage(lang);
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      const available = await AuthService.isBiometricAvailable();
      if (!available) {
        Alert.alert('Not Available', 'Biometric authentication is not available on this device');
        return;
      }
      const success = await AuthService.authenticateWithBiometric();
      if (success) {
        setBiometricEnabled(true);
        await AuthService.setBiometricEnabled(true);
      }
    } else {
      setBiometricEnabled(false);
      await AuthService.setBiometricEnabled(false);
    }
  };

  interface MenuItem {
    icon: string;
    label: string;
    onPress?: () => void;
    value?: string;
    isSwitch?: boolean;
    switchValue?: boolean;
    onToggle?: (value: boolean) => void;
    isLanguage?: boolean;
  }

  const menuItems: { section: string; items: MenuItem[] }[] = [
    {
      section: 'Finance',
      items: [
        {
          icon: 'bar-chart',
          label: 'Analytics',
          onPress: () => navigation.navigate('Analytics'),
        },
        {
          icon: 'card',
          label: 'My Cards',
          onPress: () => navigation.navigate('Cards'),
        },
        {
          icon: 'gift',
          label: 'Rewards',
          value: `${activeRewards} pts`,
          onPress: () => navigation.navigate('Rewards'),
        },
        {
          icon: 'receipt',
          label: 'Pay Bills',
          onPress: () => navigation.navigate('Bills'),
        },
        {
          icon: 'repeat',
          label: 'Recurring Payments',
          onPress: () => navigation.navigate('Recurring'),
        },
        {
          icon: 'speedometer',
          label: 'Transaction Limits',
          onPress: () => navigation.navigate('Limits'),
        },
      ],
    },
    {
      section: 'Account',
      items: [
        {
          icon: 'person',
          label: 'Edit Profile',
          onPress: () => {},
        },
        {
          icon: 'at',
          label: '@handle Settings',
          value: user?.handle,
          onPress: () => {},
        },
        {
          icon: 'storefront',
          label: 'Merchant Dashboard',
          onPress: () => navigation.navigate('Merchant'),
        },
      ],
    },
    {
      section: 'Security',
      items: [
        {
          icon: 'lock-closed',
          label: 'Change PIN',
          onPress: () => {},
        },
        {
          icon: 'finger-print',
          label: 'Biometric Lock',
          isSwitch: true,
          switchValue: biometricEnabled,
          onToggle: handleBiometricToggle,
        },
        {
          icon: 'phone-portrait',
          label: 'Device Management',
          onPress: () => {},
        },
      ],
    },
    {
      section: 'Preferences',
      items: [
        {
          icon: 'language',
          label: 'Language',
          isLanguage: true,
        },
        {
          icon: 'eye-off',
          label: 'Privacy Settings',
          onPress: () => {},
        },
        {
          icon: 'notifications',
          label: 'Notification Settings',
          onPress: () => {},
        },
      ],
    },
    {
      section: 'Support',
      items: [
        {
          icon: 'help-circle',
          label: 'Help Center',
          onPress: () => {},
        },
        {
          icon: 'information-circle',
          label: 'About AlgPay',
          onPress: () => {},
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <Avatar name={user?.name || ''} size="xlarge" />
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.handle}>{user?.handle}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formatAmountWithDot(user?.balance || 0)}</Text>
              <Text style={styles.statLabel}>Balance</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{activeRewards}</Text>
              <Text style={styles.statLabel}>Rewards</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user?.handle}</Text>
              <Text style={styles.statLabel}>Handle</Text>
            </View>
          </View>
        </View>

        {menuItems.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.section}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.menuItem,
                    itemIndex < section.items.length - 1 && styles.menuItemBorder,
                  ]}
                  onPress={item.onPress}
                  disabled={item.isSwitch || item.isLanguage}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIcon}>
                      <Ionicons
                        name={item.icon as any}
                        size={20}
                        color={COLORS.primary}
                      />
                    </View>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                  </View>

                  {item.isSwitch ? (
                    <Switch
                      value={item.switchValue}
                      onValueChange={item.onToggle}
                      trackColor={{ false: COLORS.border, true: COLORS.primary + '50' }}
                      thumbColor={item.switchValue ? COLORS.primary : COLORS.white}
                    />
                  ) : item.isLanguage ? (
                    <View style={styles.languageSelector}>
                      <TouchableOpacity
                        style={[
                          styles.languageButton,
                          language === 'ar' && styles.languageButtonActive,
                        ]}
                        onPress={() => handleLanguageChange('ar')}
                      >
                        <Text
                          style={[
                            styles.languageText,
                            language === 'ar' && styles.languageTextActive,
                          ]}
                        >
                          AR
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.languageButton,
                          language === 'fr' && styles.languageButtonActive,
                        ]}
                        onPress={() => handleLanguageChange('fr')}
                      >
                        <Text
                          style={[
                            styles.languageText,
                            language === 'fr' && styles.languageTextActive,
                          ]}
                        >
                          FR
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.menuItemRight}>
                      {item.value && (
                        <Text style={styles.menuValue}>{item.value}</Text>
                      )}
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={COLORS.textTertiary}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>AlgPay v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  content: {
    padding: SPACING.lg,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  handle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
    width: '100%',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 4,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  menuLabel: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuValue: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  languageSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.sm,
    padding: 2,
  },
  languageButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.sm - 2,
  },
  languageButtonActive: {
    backgroundColor: COLORS.primary,
  },
  languageText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  languageTextActive: {
    color: COLORS.white,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.error + '10',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.error,
    marginLeft: SPACING.sm,
  },
  version: {
    fontSize: 12,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
});
