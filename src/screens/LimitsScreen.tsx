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
import { Button } from '../components/Button';
import { formatAmountWithDot, TRANSACTION_LIMITS } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface LimitsScreenProps {
  navigation: any;
}

export const LimitsScreen: React.FC<LimitsScreenProps> = ({ navigation }) => {
  const { user } = useApp();
  const [dailyLimit, setDailyLimit] = useState(user?.dailyLimit || TRANSACTION_LIMITS.daily);
  const [monthlyLimit, setMonthlyLimit] = useState(user?.monthlyLimit || TRANSACTION_LIMITS.monthly);
  const [singleLimit, setSingleLimit] = useState(TRANSACTION_LIMITS.single);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [alertThreshold, setAlertThreshold] = useState(80); // Alert at 80% usage

  const usageStats = {
    today: 12500, // Mock data
    thisWeek: 45000,
    thisMonth: 185000,
  };

  const handleUpdateLimits = () => {
    Alert.alert(
      'Update Limits',
      'Are you sure you want to update your transaction limits?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Transaction limits updated');
          },
        },
      ]
    );
  };

  const renderLimitSlider = (
    value: number,
    onValueChange: (value: number) => void,
    min: number,
    max: number,
    step: number
  ) => (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderTrack}>
        <View
          style={[
            styles.sliderFill,
            { width: `${((value - min) / (max - min)) * 100}%` },
          ]}
        />
      </View>
      <View style={styles.sliderButtons}>
        <TouchableOpacity
          style={styles.sliderButton}
          onPress={() => onValueChange(Math.max(min, value - step))}
        >
          <Ionicons name="remove" size={16} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.sliderValue}>{formatAmountWithDot(value)} DA</Text>
        <TouchableOpacity
          style={styles.sliderButton}
          onPress={() => onValueChange(Math.min(max, value + step))}
        >
          <Ionicons name="add" size={16} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Transaction Limits</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.usageCard}>
          <Text style={styles.usageTitle}>Current Usage</Text>

          <View style={styles.usageItem}>
            <View style={styles.usageHeader}>
              <Text style={styles.usageLabel}>Today</Text>
              <Text style={styles.usageValue}>
                {formatAmountWithDot(usageStats.today)} / {formatAmountWithDot(dailyLimit)} DA
              </Text>
            </View>
            <View style={styles.usageBar}>
              <View
                style={[
                  styles.usageBarFill,
                  {
                    width: `${Math.min((usageStats.today / dailyLimit) * 100, 100)}%`,
                    backgroundColor:
                      usageStats.today / dailyLimit > 0.8 ? COLORS.warning : COLORS.primary,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.usageItem}>
            <View style={styles.usageHeader}>
              <Text style={styles.usageLabel}>This Month</Text>
              <Text style={styles.usageValue}>
                {formatAmountWithDot(usageStats.thisMonth)} / {formatAmountWithDot(monthlyLimit)} DA
              </Text>
            </View>
            <View style={styles.usageBar}>
              <View
                style={[
                  styles.usageBarFill,
                  {
                    width: `${Math.min((usageStats.thisMonth / monthlyLimit) * 100, 100)}%`,
                    backgroundColor:
                      usageStats.thisMonth / monthlyLimit > 0.8 ? COLORS.warning : COLORS.primary,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Limit</Text>
          <View style={styles.limitCard}>
            <Text style={styles.limitDescription}>
              Maximum amount you can send per day
            </Text>
            {renderLimitSlider(dailyLimit, setDailyLimit, 10000, 200000, 10000)}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Limit</Text>
          <View style={styles.limitCard}>
            <Text style={styles.limitDescription}>
              Maximum amount you can send per month
            </Text>
            {renderLimitSlider(monthlyLimit, setMonthlyLimit, 100000, 2000000, 50000)}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Single Transaction Limit</Text>
          <View style={styles.limitCard}>
            <Text style={styles.limitDescription}>
              Maximum amount per single transaction
            </Text>
            {renderLimitSlider(singleLimit, setSingleLimit, 5000, 100000, 5000)}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Usage Alerts</Text>
                <Text style={styles.settingDescription}>
                  Get notified when approaching limits
                </Text>
              </View>
              <Switch
                value={alertsEnabled}
                onValueChange={setAlertsEnabled}
                trackColor={{ false: COLORS.border, true: COLORS.primary + '50' }}
                thumbColor={alertsEnabled ? COLORS.primary : COLORS.white}
              />
            </View>

            {alertsEnabled && (
              <View style={styles.thresholdSection}>
                <Text style={styles.thresholdLabel}>
                  Alert at {alertThreshold}% usage
                </Text>
                <View style={styles.thresholdButtons}>
                  {[50, 70, 80, 90].map(threshold => (
                    <TouchableOpacity
                      key={threshold}
                      style={[
                        styles.thresholdButton,
                        alertThreshold === threshold && styles.thresholdButtonActive,
                      ]}
                      onPress={() => setAlertThreshold(threshold)}
                    >
                      <Text
                        style={[
                          styles.thresholdText,
                          alertThreshold === threshold && styles.thresholdTextActive,
                        ]}
                      >
                        {threshold}%
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={COLORS.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>About Limits</Text>
            <Text style={styles.infoText}>
              Transaction limits help protect your account. You can request higher limits by completing identity verification.
            </Text>
          </View>
        </View>

        <Button
          title="Update Limits"
          onPress={handleUpdateLimits}
          fullWidth
          style={styles.updateButton}
        />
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
  usageCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  usageTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  usageItem: {
    marginBottom: SPACING.lg,
  },
  usageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  usageLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  usageValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  usageBar: {
    height: 8,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 4,
    overflow: 'hidden',
  },
  usageBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  limitCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  limitDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  sliderContainer: {
    marginTop: SPACING.sm,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 2,
    marginBottom: SPACING.md,
  },
  sliderFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  sliderButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  settingsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  settingDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  thresholdSection: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  thresholdLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  thresholdButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  thresholdButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.backgroundGray,
  },
  thresholdButtonActive: {
    backgroundColor: COLORS.primary,
  },
  thresholdText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  thresholdTextActive: {
    color: COLORS.white,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary50,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  infoContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  updateButton: {
    marginBottom: SPACING.xl,
  },
});
