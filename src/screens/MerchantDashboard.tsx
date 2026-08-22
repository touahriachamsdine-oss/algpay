import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, SHADOWS } from '../theme';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { formatAmountWithDot, getTimeAgo, formatDate } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface MerchantDashboardProps {
  navigation: any;
}

export const MerchantDashboard: React.FC<MerchantDashboardProps> = ({ navigation }) => {
  const { user, transactions } = useApp();
  const [showQR, setShowQR] = useState(false);

  const merchantTransactions = transactions.filter(
    t => t.type === 'received' || t.type === 'sent'
  );

  const todayReceived = merchantTransactions
    .filter(t => {
      const today = new Date();
      const tDate = new Date(t.date);
      return t.type === 'received' &&
        tDate.getDate() === today.getDate() &&
        tDate.getMonth() === today.getMonth();
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const weekReceived = merchantTransactions
    .filter(t => {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return t.type === 'received' && new Date(t.date) >= weekAgo;
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const monthReceived = merchantTransactions
    .filter(t => {
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      return t.type === 'received' && new Date(t.date) >= monthAgo;
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const recentPayments = merchantTransactions
    .filter(t => t.type === 'received')
    .slice(0, 10);

  const getMerchantQRData = () => {
    return JSON.stringify({
      type: 'merchant',
      merchantId: user?.id || '0',
      merchantName: user?.name || 'Merchant',
      timestamp: Date.now(),
    });
  };

  const renderQRModal = () => (
    <View style={styles.qrModal}>
      <View style={styles.qrModalContent}>
        <TouchableOpacity style={styles.closeButton} onPress={() => setShowQR(false)}>
          <Ionicons name="close" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.qrTitle}>My Merchant QR</Text>
        <Text style={styles.qrSubtitle}>Customers can scan to pay you</Text>

        <QRCodeDisplay
          data={getMerchantQRData()}
          userName={user?.name}
          userHandle={user?.handle}
        />

        <View style={styles.qrStats}>
          <View style={styles.qrStat}>
            <Text style={styles.qrStatValue}>156</Text>
            <Text style={styles.qrStatLabel}>Scans Today</Text>
          </View>
          <View style={styles.qrStat}>
            <Text style={styles.qrStatValue}>23</Text>
            <Text style={styles.qrStatLabel}>Conversions</Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Merchant Dashboard</Text>
        <TouchableOpacity onPress={() => setShowQR(true)}>
          <Ionicons name="qr-code" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.merchantName}>{user?.name}</Text>
          <Text style={styles.merchantHandle}>{user?.handle}</Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardPrimary]}>
            <Ionicons name="today" size={24} color={COLORS.white} />
            <Text style={styles.statValueWhite}>{formatAmountWithDot(todayReceived)} DA</Text>
            <Text style={styles.statLabelWhite}>Today</Text>
          </View>

          <View style={[styles.statCard, styles.statCardSecondary]}>
            <Ionicons name="calendar" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{formatAmountWithDot(weekReceived)} DA</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>

          <View style={[styles.statCard, styles.statCardSecondary]}>
            <Ionicons name="calendar-number" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{formatAmountWithDot(monthReceived)} DA</Text>
            <Text style={styles.statLabel}>This Month</Text>
          </View>

          <View style={[styles.statCard, styles.statCardSecondary]}>
            <Ionicons name="receipt" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{recentPayments.length}</Text>
            <Text style={styles.statLabel}>Transactions</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>

          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setShowQR(true)}
            >
              <View style={[styles.actionIcon, { backgroundColor: COLORS.primary50 }]}>
                <Ionicons name="qr-code" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.actionText}>Show QR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('Analytics')}
            >
              <View style={[styles.actionIcon, { backgroundColor: COLORS.success + '20' }]}>
                <Ionicons name="bar-chart" size={24} color={COLORS.success} />
              </View>
              <Text style={styles.actionText}>Analytics</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => Alert.alert('Feature', 'Invoice generation coming soon')}
            >
              <View style={[styles.actionIcon, { backgroundColor: COLORS.warning + '20' }]}>
                <Ionicons name="document-text" size={24} color={COLORS.warning} />
              </View>
              <Text style={styles.actionText}>Invoices</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => Alert.alert('Feature', 'Payout settings coming soon')}
            >
              <View style={[styles.actionIcon, { backgroundColor: COLORS.info + '20' }]}>
                <Ionicons name="cash" size={24} color={COLORS.info} />
              </View>
              <Text style={styles.actionText}>Payouts</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Payments</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentPayments.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyText}>No payments received yet</Text>
            </View>
          ) : (
            <View style={styles.paymentsCard}>
              {recentPayments.map(payment => (
                <View key={payment.id} style={styles.paymentItem}>
                  <View style={styles.paymentIcon}>
                    <Ionicons name="arrow-down" size={16} color={COLORS.success} />
                  </View>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentName}>{payment.from.name}</Text>
                    <Text style={styles.paymentTime}>{getTimeAgo(payment.date)}</Text>
                  </View>
                  <Text style={styles.paymentAmount}>+{formatAmountWithDot(payment.amount)} DA</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sales Insights</Text>
          </View>

          <View style={styles.insightsCard}>
            <View style={styles.insightItem}>
              <Ionicons name="trending-up" size={20} color={COLORS.success} />
              <Text style={styles.insightText}>Revenue up 15% from last week</Text>
            </View>
            <View style={styles.insightItem}>
              <Ionicons name="people" size={20} color={COLORS.primary} />
              <Text style={styles.insightText}>12 unique customers this week</Text>
            </View>
            <View style={styles.insightItem}>
              <Ionicons name="time" size={20} color={COLORS.info} />
              <Text style={styles.insightText}>Peak hours: 12:00 - 14:00</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {showQR && renderQRModal()}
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
  welcomeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  welcomeText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
  },
  merchantName: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: 4,
  },
  merchantHandle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.7,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  statCard: {
    width: '48%',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  statCardPrimary: {
    backgroundColor: COLORS.primary,
  },
  statCardSecondary: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  statValueWhite: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statLabelWhite: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.8,
    marginTop: 4,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  paymentsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  paymentIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.success + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  paymentTime: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  paymentAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.success,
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
  qrModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrModalContent: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    width: '90%',
    maxHeight: '80%',
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginBottom: SPACING.md,
  },
  qrTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  qrSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  qrStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.xl,
  },
  qrStat: {
    alignItems: 'center',
  },
  qrStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  qrStatLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});
