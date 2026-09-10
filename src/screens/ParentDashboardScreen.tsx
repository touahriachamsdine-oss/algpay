import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { formatAmountWithDot, getInitials } from '../utils/format';
import type { ChildAccount } from '../types/family';

interface ParentDashboardProps {
  navigation: any;
}

export const ParentDashboardScreen: React.FC<ParentDashboardProps> = ({ navigation }) => {
  const { user, children, purchases, addChild, setChildLimit, getTotalChildSpending } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildPhone, setNewChildPhone] = useState('');

  const handleAddChild = async () => {
    if (!newChildName.trim() || !newChildPhone.trim()) {
      Alert.alert('Error', 'Please enter name and phone number');
      return;
    }
    const success = await addChild(newChildName.trim(), newChildPhone.trim());
    if (success) {
      setShowAddModal(false);
      setNewChildName('');
      setNewChildPhone('');
    }
  };

  const handleSetLimit = (childId: string, currentLimit: number) => {
    Alert.prompt(
      'Set Daily Limit',
      'Enter new daily limit in DA',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Set',
          onPress: (value: string | undefined) => {
            const newLimit = parseInt(value || '0', 10);
            if (newLimit > 0) setChildLimit(childId, newLimit);
          },
        },
      ],
      'plain-text',
      currentLimit.toString()
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>My Kids</Text>
        <TouchableOpacity onPress={() => setShowAddModal(true)}>
          <Ionicons name="add-circle" size={28} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {children.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={COLORS.textTertiary} />
            <Text style={styles.emptyTitle}>No Kids Added Yet</Text>
            <Text style={styles.emptySubtitle}>
              Add your children to track their spending and set limits
            </Text>
            <Button
              title="Add Child"
              onPress={() => setShowAddModal(true)}
              style={{ marginTop: SPACING.lg }}
            />
          </View>
        ) : (
          <>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Total Spending</Text>
              <Text style={styles.summaryAmount}>
                {formatAmountWithDot(getTotalChildSpending())} DA
              </Text>
              <Text style={styles.summarySubtitle}>
                {children.length} children tracked
              </Text>
            </View>

            {children.map((child) => (
              <ChildCard
                key={child.id}
                child={child}
                recentPurchases={purchases
                  .filter(p => p.childId === child.id)
                  .slice(0, 2)}
                onPress={() => navigation.navigate('ChildProfile', { childId: child.id })}
                onSetLimit={() => handleSetLimit(child.id, child.dailyLimit)}
              />
            ))}
          </>
        )}
      </ScrollView>

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Child</Text>
            <TextInput
              style={styles.input}
              placeholder="Child's name"
              value={newChildName}
              onChangeText={setNewChildName}
              placeholderTextColor={COLORS.textTertiary}
            />
            <TextInput
              style={styles.input}
              placeholder="Phone number"
              value={newChildPhone}
              onChangeText={setNewChildPhone}
              keyboardType="phone-pad"
              placeholderTextColor={COLORS.textTertiary}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="ghost"
                onPress={() => setShowAddModal(false)}
              />
              <Button
                title="Add"
                onPress={handleAddChild}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const ChildCard: React.FC<{
  child: ChildAccount;
  recentPurchases: any[];
  onPress: () => void;
  onSetLimit: () => void;
}> = ({ child, recentPurchases, onPress, onSetLimit }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
    <Card style={styles.childCard}>
      <View style={styles.childHeader}>
        <View style={styles.childAvatar}>
          <Text style={styles.childAvatarText}>{getInitials(child.name)}</Text>
        </View>
        <View style={styles.childInfo}>
          <Text style={styles.childName}>{child.name}</Text>
          <Text style={styles.childHandle}>{child.handle}</Text>
        </View>
        <TouchableOpacity onPress={onSetLimit} style={styles.limitButton}>
          <Ionicons name="settings-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.childStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Balance</Text>
          <Text style={styles.statValue}>{formatAmountWithDot(child.balance)} DA</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Today</Text>
          <Text style={[styles.statValue, child.todaySpent > child.dailyLimit * 0.8 && styles.warningText]}>
            {formatAmountWithDot(child.todaySpent)} DA
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Daily Limit</Text>
          <Text style={styles.statValue}>{formatAmountWithDot(child.dailyLimit)} DA</Text>
        </View>
      </View>

      {recentPurchases.length > 0 && (
        <View style={styles.recentPurchases}>
          <Text style={styles.recentTitle}>Recent Purchases</Text>
          {recentPurchases.map((purchase) => (
            <View key={purchase.id} style={styles.purchaseItem}>
              <Text style={styles.purchaseItemName}>{purchase.itemName}</Text>
              <Text style={styles.purchaseItemAmount}>{formatAmountWithDot(purchase.amount)} DA</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  </TouchableOpacity>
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
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.xxxl,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.primary,
  },
  summaryTitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.white,
    opacity: 0.8,
  },
  summaryAmount: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: SPACING.sm,
  },
  summarySubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.white,
    opacity: 0.7,
    marginTop: SPACING.xs,
  },
  childCard: {
    marginBottom: SPACING.md,
  },
  childHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  childAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childAvatarText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.primary,
  },
  childInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  childName: {
    fontSize: FONT_SIZE.base,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  childHandle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  limitButton: {
    padding: SPACING.sm,
  },
  childStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  warningText: {
    color: COLORS.warning,
  },
  recentPurchases: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  recentTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  purchaseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  purchaseItemName: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
  },
  purchaseItemAmount: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  modalTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  input: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZE.base,
    marginBottom: SPACING.md,
    color: COLORS.textPrimary,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
});
