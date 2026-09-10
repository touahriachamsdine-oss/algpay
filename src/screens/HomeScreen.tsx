import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, SHADOWS } from '../theme';
import { useApp } from '../context/AppContext';
import { BalanceCard } from '../components/BalanceCard';
import { ActivityItem } from '../components/ActivityItem';
import { formatAmountWithDot } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import { useDir } from '../i18n/rtl';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user, transactions, language, rewards, recurringPayments } = useApp();
  const dir = useDir(language);
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleTopUp = () => {
    navigation.navigate('Wallet');
  };

  const handleCashOut = () => {
    navigation.navigate('Wallet');
  };

  const handleTransactionPress = (transaction: any) => {
    navigation.navigate('TransactionDetail', { transaction });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return dir.t('goodMorning');
    if (hour < 18) return dir.t('goodAfternoon');
    return dir.t('goodEvening');
  };

  const activeRewards = rewards.filter(r => !r.redeemed).length;
  const activeRecurring = recurringPayments.filter(r => r.active).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.name}>{user?.name || 'Guest'}</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications-outline" size={24} color={COLORS.textPrimary} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>2</Text>
            </View>
          </TouchableOpacity>
        </View>

        <BalanceCard
          balance={user?.balance || 0}
          onTopUp={handleTopUp}
          onCashOut={handleCashOut}
        />

        <View style={[styles.quickActions, { flexDirection: dir.rowDirection }]}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Pay')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.primary50 }]}>
              <Ionicons name="send" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.quickActionText}>Send</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Pay')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.primary50 }]}>
              <Ionicons name="wallet" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.quickActionText}>Request</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Scan')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.primary50 }]}>
              <Ionicons name="qr-code" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.quickActionText}>Scan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Scan')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.primary50 }]}>
              <Ionicons name="radio-outline" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.quickActionText}>NFC</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.featuresSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => navigation.navigate('Bills')}
            >
              <View style={[styles.featureIcon, { backgroundColor: COLORS.warning + '20' }]}>
                <Ionicons name="receipt" size={24} color={COLORS.warning} />
              </View>
              <Text style={styles.featureTitle}>Pay Bills</Text>
              <Text style={styles.featureSubtitle}>Utilities & more</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => navigation.navigate('Recurring')}
            >
              <View style={[styles.featureIcon, { backgroundColor: COLORS.info + '20' }]}>
                <Ionicons name="repeat" size={24} color={COLORS.info} />
              </View>
              <Text style={styles.featureTitle}>Recurring</Text>
              <Text style={styles.featureSubtitle}>{activeRecurring} active</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => navigation.navigate('Cards')}
            >
              <View style={[styles.featureIcon, { backgroundColor: COLORS.success + '20' }]}>
                <Ionicons name="card" size={24} color={COLORS.success} />
              </View>
              <Text style={styles.featureTitle}>Cards</Text>
              <Text style={styles.featureSubtitle}>Virtual cards</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => navigation.navigate('Rewards')}
            >
              <View style={[styles.featureIcon, { backgroundColor: COLORS.primary + '20' }]}>
                <Ionicons name="gift" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.featureTitle}>Rewards</Text>
              <Text style={styles.featureSubtitle}>{activeRewards} pending</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => navigation.navigate('Analytics')}
            >
              <View style={[styles.featureIcon, { backgroundColor: '#9B59B6' + '20' }]}>
                <Ionicons name="bar-chart" size={24} color="#9B59B6" />
              </View>
              <Text style={styles.featureTitle}>Analytics</Text>
              <Text style={styles.featureSubtitle}>Spending stats</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => navigation.navigate('ParentDashboard')}
            >
              <View style={[styles.featureIcon, { backgroundColor: COLORS.warning + '20' }]}>
                <Ionicons name="people" size={24} color={COLORS.warning} />
              </View>
              <Text style={styles.featureTitle}>My Kids</Text>
              <Text style={styles.featureSubtitle}>Track spending</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => navigation.navigate('StoreInventory')}
            >
              <View style={[styles.featureIcon, { backgroundColor: COLORS.success + '20' }]}>
                <Ionicons name="storefront" size={24} color={COLORS.success} />
              </View>
              <Text style={styles.featureTitle}>My Store</Text>
              <Text style={styles.featureSubtitle}>Sell + QR codes</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{dir.t('recentActivity')}</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          {transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>{dir.t('noTransactions')}</Text>
              <Text style={styles.emptySubtitle}>{dir.t('sendToGetStarted')}</Text>
            </View>
          ) : (
            <View style={styles.transactionsList}>
              {transactions.slice(0, 5).map((transaction, index) => (
                <ActivityItem
                  key={transaction.id}
                  transaction={transaction}
                  onPress={() => handleTransactionPress(transaction)}
                  currentUserId={user?.id}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.promoCard}>
          <View style={styles.promoContent}>
            <Text style={styles.promoTitle}>Invite Friends</Text>
            <Text style={styles.promoSubtitle}>
              Get 500 DA for each friend who joins
            </Text>
            <TouchableOpacity style={styles.promoButton}>
              <Text style={styles.promoButtonText}>Share Code</Text>
            </TouchableOpacity>
          </View>
          <Ionicons name="people" size={64} color={COLORS.primary} style={styles.promoIcon} />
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
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  name: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  quickAction: {
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  featuresSection: {
    marginBottom: SPACING.xl,
  },
  featureCard: {
    width: 140,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.md,
    marginRight: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  featureSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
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
  transactionsList: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: 'hidden',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    backgroundColor: COLORS.white,
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  promoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary50,
    borderRadius: 16,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  promoContent: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  promoSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  promoButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  promoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  promoIcon: {
    marginLeft: SPACING.md,
  },
});
