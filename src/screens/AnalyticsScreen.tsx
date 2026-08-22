import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { formatAmountWithDot } from '../utils/format';

interface AnalyticsScreenProps {
  navigation: any;
}

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - SPACING.lg * 4;

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ navigation }) => {
  const { transactions, user, getSpendingAnalytics } = useApp();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');

  const spendingData = getSpendingAnalytics();
  const totalSpending = Object.values(spendingData).reduce((a, b) => a + b, 0);

  const categories = [
    { name: 'Food & Drinks', icon: 'restaurant', color: '#FF6B6B' },
    { name: 'Transport', icon: 'car', color: '#4ECDC4' },
    { name: 'Shopping', icon: 'cart', color: '#45B7D1' },
    { name: 'Bills', icon: 'receipt', color: '#96CEB4' },
    { name: 'Entertainment', icon: 'game-controller', color: '#FFEAA7' },
    { name: 'Transfer', icon: 'swap-horizontal', color: '#DDA0DD' },
    { name: 'Other', icon: 'ellipsis-horizontal', color: '#98D8C8' },
  ];

  const maxAmount = Math.max(...Object.values(spendingData), 1);

  const recentTransactions = transactions.slice(0, 5);

  const monthlyStats = {
    sent: transactions.filter(t => t.type === 'sent').reduce((a, t) => a + t.amount, 0),
    received: transactions.filter(t => t.type === 'received').reduce((a, t) => a + t.amount, 0),
    count: transactions.length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Analytics</Text>
        <TouchableOpacity>
          <Ionicons name="download-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.periodSelector}>
          {(['week', 'month', 'year'] as const).map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.periodButton, period === p && styles.periodButtonActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Spent</Text>
            <Text style={styles.summaryValue}>{formatAmountWithDot(monthlyStats.sent)} DA</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Received</Text>
            <Text style={[styles.summaryValue, { color: COLORS.success }]}>
              +{formatAmountWithDot(monthlyStats.received)} DA
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Transactions</Text>
            <Text style={styles.summaryValue}>{monthlyStats.count}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending by Category</Text>
          <View style={styles.chartCard}>
            {categories.map(category => {
              const amount = spendingData[category.name] || 0;
              const percentage = totalSpending > 0 ? (amount / totalSpending) * 100 : 0;
              const barWidth = (amount / maxAmount) * CHART_WIDTH * 0.6;

              return (
                <View key={category.name} style={styles.categoryRow}>
                  <View style={styles.categoryInfo}>
                    <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
                      <Ionicons name={category.icon as any} size={16} color={category.color} />
                    </View>
                    <Text style={styles.categoryName}>{category.name}</Text>
                  </View>
                  <View style={styles.barContainer}>
                    <View style={[styles.bar, { width: barWidth, backgroundColor: category.color }]} />
                  </View>
                  <View style={styles.categoryAmount}>
                    <Text style={styles.amountText}>{formatAmountWithDot(amount)} DA</Text>
                    <Text style={styles.percentText}>{percentage.toFixed(1)}%</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <View style={styles.transactionsCard}>
            {recentTransactions.map(transaction => (
              <View key={transaction.id} style={styles.transactionRow}>
                <View style={[
                  styles.transactionIcon,
                  { backgroundColor: transaction.type === 'sent' ? COLORS.error + '20' : COLORS.success + '20' }
                ]}>
                  <Ionicons
                    name={transaction.type === 'sent' ? 'arrow-up' : 'arrow-down'}
                    size={16}
                    color={transaction.type === 'sent' ? COLORS.error : COLORS.success}
                  />
                </View>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionName}>
                    {transaction.type === 'sent' ? transaction.to.name : transaction.from.name}
                  </Text>
                  <Text style={styles.transactionNote}>{transaction.note || transaction.category}</Text>
                </View>
                <Text style={[
                  styles.transactionAmount,
                  { color: transaction.type === 'sent' ? COLORS.textPrimary : COLORS.success }
                ]}>
                  {transaction.type === 'sent' ? '-' : '+'}
                  {formatAmountWithDot(transaction.amount)} DA
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Insights</Text>
          <View style={styles.insightsCard}>
            <View style={styles.insightItem}>
              <Ionicons name="trending-up" size={20} color={COLORS.success} />
              <Text style={styles.insightText}>
                You spent {Math.floor(Math.random() * 20) + 5}% less than last month
              </Text>
            </View>
            <View style={styles.insightItem}>
              <Ionicons name="trophy" size={20} color={COLORS.primary} />
              <Text style={styles.insightText}>
                Top category: Food & Drinks
              </Text>
            </View>
            <View style={styles.insightItem}>
              <Ionicons name="time" size={20} color={COLORS.info} />
              <Text style={styles.insightText}>
                Most active day: Friday
              </Text>
            </View>
          </View>
        </View>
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
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  periodButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
  },
  periodButtonActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  periodText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  periodTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  summaryCard: {
    flexDirection: 'row',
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
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 4,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 120,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  categoryName: {
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  barContainer: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 4,
    marginHorizontal: SPACING.sm,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
  },
  categoryAmount: {
    alignItems: 'flex-end',
    width: 80,
  },
  amountText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  percentText: {
    fontSize: 10,
    color: COLORS.textTertiary,
  },
  transactionsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  transactionNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  insightsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  insightText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
    flex: 1,
  },
});
