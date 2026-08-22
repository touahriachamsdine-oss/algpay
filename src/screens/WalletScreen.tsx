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
import { BalanceCard } from '../components/BalanceCard';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';
import { formatAmountWithDot, getTimeAgo } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';

interface WalletScreenProps {
  navigation: any;
}

export const WalletScreen: React.FC<WalletScreenProps> = ({ navigation }) => {
  const { user, topUp, cashOut, transactions } = useApp();
  const [showTopUp, setShowTopUp] = useState(false);
  const [showCashOut, setShowCashOut] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const presetAmounts = [1000, 2000, 5000, 10000, 20000];

  const handleTopUp = async () => {
    if (!amount) {
      Alert.alert('Error', 'Please enter an amount');
      return;
    }

    const amountNum = parseInt(amount, 10);
    if (amountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    const success = await topUp(amountNum, 'Algérie Poste');
    setLoading(false);

    if (success) {
      Alert.alert('Success', `${formatAmountWithDot(amountNum)} DA added to your wallet`);
      setShowTopUp(false);
      setAmount('');
    } else {
      Alert.alert('Error', 'Top up failed. Please try again.');
    }
  };

  const handleCashOut = async () => {
    if (!amount) {
      Alert.alert('Error', 'Please enter an amount');
      return;
    }

    const amountNum = parseInt(amount, 10);
    if (amountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (amountNum > (user?.balance || 0)) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    setLoading(true);
    const success = await cashOut(amountNum, 'CCP Account');
    setLoading(false);

    if (success) {
      Alert.alert('Success', `${formatAmountWithDot(amountNum)} DA transferred to your account`);
      setShowCashOut(false);
      setAmount('');
    } else {
      Alert.alert('Error', 'Cash out failed. Please try again.');
    }
  };

  const renderTopUpModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Top Up Wallet</Text>
          <TouchableOpacity onPress={() => setShowTopUp(false)}>
            <Ionicons name="close" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.modalLabel}>Select Amount</Text>
        <View style={styles.presetAmounts}>
          {presetAmounts.map(preset => (
            <TouchableOpacity
              key={preset}
              style={[
                styles.presetButton,
                amount === preset.toString() && styles.presetButtonSelected,
              ]}
              onPress={() => setAmount(preset.toString())}
            >
              <Text
                style={[
                  styles.presetText,
                  amount === preset.toString() && styles.presetTextSelected,
                ]}
              >
                {preset.toLocaleString()} DA
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input
          label="Or enter custom amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          placeholder="Enter amount"
        />

        <Text style={styles.modalLabel}>From</Text>
        <View style={styles.sourceCard}>
          <Ionicons name="business" size={24} color={COLORS.primary} />
          <View style={styles.sourceInfo}>
            <Text style={styles.sourceName}>Algérie Poste</Text>
            <Text style={styles.sourceNumber}>•••• 1234</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
        </View>

        <Button
          title="Top Up"
          onPress={handleTopUp}
          loading={loading}
          fullWidth
          style={styles.modalButton}
        />
      </View>
    </View>
  );

  const renderCashOutModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Cash Out</Text>
          <TouchableOpacity onPress={() => setShowCashOut(false)}>
            <Ionicons name="close" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <Input
          label="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          placeholder="Enter amount"
        />

        <Text style={styles.balanceInfo}>
          Available: {formatAmountWithDot(user?.balance || 0)} DA
        </Text>

        <Text style={styles.modalLabel}>To</Text>
        <View style={styles.sourceCard}>
          <Ionicons name="card" size={24} color={COLORS.primary} />
          <View style={styles.sourceInfo}>
            <Text style={styles.sourceName}>CCP Account</Text>
            <Text style={styles.sourceNumber}>•••• 5678</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
        </View>

        <Button
          title="Cash Out"
          onPress={handleCashOut}
          loading={loading}
          fullWidth
          style={styles.modalButton}
        />
      </View>
    </View>
  );

  const transactionHistory = transactions.filter(
    t => t.type === 'sent' || t.type === 'received'
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Wallet</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <BalanceCard
          balance={user?.balance || 0}
          onTopUp={() => {
            setAmount('');
            setShowTopUp(true);
          }}
          onCashOut={() => {
            setAmount('');
            setShowCashOut(true);
          }}
        />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Linked Accounts</Text>
            <TouchableOpacity>
              <Text style={styles.addAccount}>+ Add</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.accountsList}>
            <View style={styles.accountCard}>
              <Ionicons name="business" size={24} color={COLORS.primary} />
              <View style={styles.accountInfo}>
                <Text style={styles.accountName}>Algérie Poste</Text>
                <Text style={styles.accountNumber}>•••• 1234</Text>
              </View>
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultText}>Default</Text>
              </View>
            </View>

            <View style={styles.accountCard}>
              <Ionicons name="card" size={24} color={COLORS.primary} />
              <View style={styles.accountInfo}>
                <Text style={styles.accountName}>CCP Account</Text>
                <Text style={styles.accountNumber}>•••• 5678</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transaction History</Text>
          </View>

          {transactionHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No transactions yet</Text>
            </View>
          ) : (
            <View style={styles.transactionList}>
              {transactionHistory.slice(0, 10).map(transaction => (
                <View key={transaction.id} style={styles.transactionItem}>
                  <View
                    style={[
                      styles.transactionIcon,
                      {
                        backgroundColor:
                          transaction.type === 'received'
                            ? COLORS.success + '20'
                            : COLORS.primary50,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        transaction.type === 'received'
                          ? 'arrow-down'
                          : 'arrow-up'
                      }
                      size={20}
                      color={
                        transaction.type === 'received'
                          ? COLORS.success
                          : COLORS.primary
                      }
                    />
                  </View>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle}>
                      {transaction.type === 'received'
                        ? `From ${transaction.from.name}`
                        : `To ${transaction.to.name}`}
                    </Text>
                    <Text style={styles.transactionTime}>
                      {getTimeAgo(transaction.date)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      {
                        color:
                          transaction.type === 'received'
                            ? COLORS.success
                            : COLORS.textPrimary,
                      },
                    ]}
                  >
                    {transaction.type === 'received' ? '+' : '-'}
                    {formatAmountWithDot(transaction.amount)} DA
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {showTopUp && renderTopUpModal()}
      {showCashOut && renderCashOutModal()}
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
  section: {
    marginTop: SPACING.xl,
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
  addAccount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  accountsList: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  accountInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  accountNumber: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  defaultBadge: {
    backgroundColor: COLORS.primary50,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.sm,
  },
  defaultText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  transactionList: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  transactionTime: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },
  presetAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  presetButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.backgroundGray,
  },
  presetButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  presetText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  presetTextSelected: {
    color: COLORS.white,
  },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.lg,
  },
  sourceInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  sourceName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sourceNumber: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  balanceInfo: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  modalButton: {
    marginTop: SPACING.md,
  },
});
