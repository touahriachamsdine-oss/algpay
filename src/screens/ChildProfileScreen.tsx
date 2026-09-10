import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { formatAmountWithDot, getInitials } from '../utils/format';
import type { PurchaseRecord } from '../types/family';

interface ChildProfileProps {
  navigation: any;
  route: any;
}

export const ChildProfileScreen: React.FC<ChildProfileProps> = ({ navigation, route }) => {
  const { childId } = route.params;
  const { children, purchases } = useApp();

  const child = children.find(c => c.id === childId);
  const childPurchases = purchases.filter(p => p.childId === childId);

  if (!child) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Child not found</Text>
      </SafeAreaView>
    );
  }

  const spendingByCategory = childPurchases.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + p.amount;
    return acc;
  }, {} as Record<string, number>);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{child.name}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(child.name)}</Text>
          </View>
          <Text style={styles.childName}>{child.name}</Text>
          <Text style={styles.childHandle}>{child.handle}</Text>
        </View>

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Balance</Text>
            <Text style={styles.statValue}>{formatAmountWithDot(child.balance)} DA</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Today Spent</Text>
            <Text style={[styles.statValue, child.todaySpent > child.dailyLimit * 0.8 && styles.warningText]}>
              {formatAmountWithDot(child.todaySpent)} DA
            </Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Monthly Spent</Text>
            <Text style={styles.statValue}>{formatAmountWithDot(child.monthSpent)} DA</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Daily Limit</Text>
            <Text style={styles.statValue}>{formatAmountWithDot(child.dailyLimit)} DA</Text>
          </Card>
        </View>

        {Object.keys(spendingByCategory).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Spending by Category</Text>
            <Card>
              {Object.entries(spendingByCategory).map(([category, amount]) => (
                <View key={category} style={styles.categoryRow}>
                  <Text style={styles.categoryName}>{category}</Text>
                  <Text style={styles.categoryAmount}>{formatAmountWithDot(amount)} DA</Text>
                </View>
              ))}
            </Card>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Purchase History</Text>
          {childPurchases.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No purchases yet</Text>
            </Card>
          ) : (
            childPurchases.map((purchase) => (
              <PurchaseItem key={purchase.id} purchase={purchase} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const PurchaseItem: React.FC<{ purchase: PurchaseRecord }> = ({ purchase }) => (
  <Card style={styles.purchaseCard}>
    <View style={styles.purchaseHeader}>
      <View style={styles.purchaseInfo}>
        <Text style={styles.purchaseItemName}>{purchase.itemName}</Text>
        <Text style={styles.purchaseStoreName}>{purchase.storeName}</Text>
      </View>
      <Text style={styles.purchaseAmount}>{formatAmountWithDot(purchase.amount)} DA</Text>
    </View>
    <Text style={styles.purchaseDate}>
      {new Date(purchase.date).toLocaleDateString('fr-DZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })}
    </Text>
  </Card>
);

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
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  childName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  childHandle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statCard: {
    width: '47%',
    padding: SPACING.md,
  },
  statLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  statValue: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  warningText: {
    color: COLORS.warning,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  categoryName: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
  },
  categoryAmount: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  purchaseCard: {
    marginBottom: SPACING.md,
  },
  purchaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  purchaseInfo: {
    flex: 1,
  },
  purchaseItemName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  purchaseStoreName: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  purchaseAmount: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.primary,
  },
  purchaseDate: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textTertiary,
    marginTop: SPACING.sm,
  },
  errorText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.error,
    textAlign: 'center',
    marginTop: SPACING.xxxl,
  },
});
