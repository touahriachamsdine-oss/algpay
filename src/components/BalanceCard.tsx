import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, FONT_SIZE } from '../theme';
import { formatAmountWithDot } from '../utils/format';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

interface BalanceCardProps {
  balance: number;
  onTopUp: () => void;
  onCashOut: () => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  balance,
  onTopUp,
  onCashOut,
}) => {
  const { language } = useApp();
  const t = {
    ar: {
      balance: 'رصيد المحفظة',
      topUp: 'إيداع',
      cashOut: 'سحب',
    },
    fr: {
      balance: 'SOLDE DU PORTEFEUILLE',
      topUp: 'Recharger',
      cashOut: 'Retirer',
    },
  }[language];
  return (
    <View style={[styles.container, SHADOWS.lg]}>
      <View style={styles.header}>
        <Text style={[styles.label, { writingDirection: language === 'ar' ? 'rtl' : 'ltr' }]}>
          {t.balance}
        </Text>
        <TouchableOpacity style={styles.eyeButton}>
          <Ionicons name="eye" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <Text style={styles.amount}>{formatAmountWithDot(balance)} DA</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={onTopUp}>
          <View style={styles.iconContainer}>
            <Ionicons name="arrow-up" size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.actionText}>{t.topUp}</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.actionButton} onPress={onCashOut}>
          <View style={styles.iconContainer}>
            <Ionicons name="arrow-down" size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.actionText}>{t.cashOut}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
    opacity: 0.8,
    letterSpacing: 1,
  },
  eyeButton: {
    padding: SPACING.xs,
  },
  amount: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.lg,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  iconContainer: {
    backgroundColor: COLORS.white,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.white,
    opacity: 0.3,
    marginHorizontal: SPACING.md,
  },
});
