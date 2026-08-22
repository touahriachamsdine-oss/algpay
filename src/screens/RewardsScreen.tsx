import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, SHADOWS } from '../theme';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { formatAmountWithDot, getTimeAgo } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface RewardsScreenProps {
  navigation: any;
}

export const RewardsScreen: React.FC<RewardsScreenProps> = ({ navigation }) => {
  const { rewards, user, redeemReward } = useApp();
  const [loading, setLoading] = useState(false);

  const totalRewards = rewards
    .filter(r => !r.redeemed)
    .reduce((sum, r) => sum + r.amount, 0);

  const handleRedeem = async (rewardId: string, amount: number) => {
    Alert.alert(
      'Redeem Reward',
      `Redeem ${amount} points to your wallet?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Redeem',
          onPress: async () => {
            setLoading(true);
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            const success = await redeemReward(rewardId);
            setLoading(false);
            if (success) {
              Alert.alert('Success', `${amount} points added to your wallet`);
            }
          },
        },
      ]
    );
  };

  const renderReward = (reward: any) => {
    const getIcon = () => {
      switch (reward.type) {
        case 'cashback':
          return 'cash';
        case 'points':
          return 'star';
        case 'bonus':
          return 'gift';
        default:
          return 'reward';
      }
    };

    const getColor = () => {
      switch (reward.type) {
        case 'cashback':
          return COLORS.success;
        case 'points':
          return COLORS.primary;
        case 'bonus':
          return COLORS.warning;
        default:
          return COLORS.primary;
      }
    };

    return (
      <View
        key={reward.id}
        style={[styles.rewardCard, reward.redeemed && styles.rewardRedeemed]}
      >
        <View style={[styles.rewardIcon, { backgroundColor: getColor() + '20' }]}>
          <Ionicons name={getIcon() as any} size={24} color={getColor()} />
        </View>

        <View style={styles.rewardInfo}>
          <Text style={styles.rewardDescription}>{reward.description}</Text>
          <Text style={styles.rewardDate}>{getTimeAgo(reward.date)}</Text>
          {reward.expiresAt && (
            <Text style={styles.rewardExpiry}>
              Expires: {new Date(reward.expiresAt).toLocaleDateString()}
            </Text>
          )}
        </View>

        <View style={styles.rewardRight}>
          <Text style={[styles.rewardAmount, { color: getColor() }]}>
            +{reward.amount}
          </Text>
          {reward.redeemed ? (
            <View style={styles.redeemedBadge}>
              <Text style={styles.redeemedText}>Redeemed</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.redeemButton, { backgroundColor: getColor() }]}
              onPress={() => handleRedeem(reward.id, reward.amount)}
            >
              <Text style={styles.redeemText}>Redeem</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Rewards</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.balanceCard}>
          <View style={styles.balanceIcon}>
            <Ionicons name="trophy" size={40} color={COLORS.primary} />
          </View>
          <Text style={styles.balanceLabel}>Total Rewards</Text>
          <Text style={styles.balanceAmount}>{totalRewards} Points</Text>
          <Text style={styles.balanceEquivalent}>
            ≈ {formatAmountWithDot(totalRewards)} DA
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="cash" size={24} color={COLORS.success} />
            <Text style={styles.statValue}>
              {rewards.filter(r => r.type === 'cashback' && !r.redeemed).reduce((s, r) => s + r.amount, 0)}
            </Text>
            <Text style={styles.statLabel}>Cashback</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="star" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>
              {rewards.filter(r => r.type === 'points' && !r.redeemed).reduce((s, r) => s + r.amount, 0)}
            </Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="gift" size={24} color={COLORS.warning} />
            <Text style={styles.statValue}>
              {rewards.filter(r => r.type === 'bonus' && !r.redeemed).reduce((s, r) => s + r.amount, 0)}
            </Text>
            <Text style={styles.statLabel}>Bonus</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Rewards</Text>
          {rewards.filter(r => !r.redeemed).length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="gift-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyText}>No rewards available</Text>
            </View>
          ) : (
            rewards.filter(r => !r.redeemed).map(renderReward)
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Redeemed</Text>
          {rewards.filter(r => r.redeemed).length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No redeemed rewards yet</Text>
            </View>
          ) : (
            rewards.filter(r => r.redeemed).map(renderReward)
          )}
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={COLORS.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>How Rewards Work</Text>
            <Text style={styles.infoText}>
              Earn 1% cashback on every transaction. Points can be redeemed for wallet balance. Bonus rewards are given for special actions.
            </Text>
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
  balanceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  balanceIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  balanceLabel: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.white,
  },
  balanceEquivalent: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.7,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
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
  rewardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  rewardRedeemed: {
    opacity: 0.6,
  },
  rewardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rewardDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rewardExpiry: {
    fontSize: 11,
    color: COLORS.warning,
    marginTop: 2,
  },
  rewardRight: {
    alignItems: 'flex-end',
  },
  rewardAmount: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  redeemedBadge: {
    backgroundColor: COLORS.backgroundGray,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.sm,
  },
  redeemedText: {
    fontSize: 10,
    color: COLORS.textTertiary,
  },
  redeemButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.full,
  },
  redeemText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary50,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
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
});
