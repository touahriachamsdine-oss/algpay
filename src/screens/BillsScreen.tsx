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
import { Input } from '../components/Input';
import { formatAmountWithDot, getTimeAgo } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface BillsScreenProps {
  navigation: any;
}

const BILL_PROVIDERS = [
  { id: 'electricity', name: 'Sonelgaz', icon: 'flash', category: 'Electricity', color: '#FFA500' },
  { id: 'water', name: 'SEAAL', icon: 'water', category: 'Water', color: '#4A90D9' },
  { id: 'gas', name: 'Sonatrach', icon: 'flame', category: 'Gas', color: '#E74C3C' },
  { id: 'internet', name: 'Djezzy', icon: 'wifi', category: 'Internet', color: '#9B59B6' },
  { id: 'phone', name: 'Ooredoo', icon: 'call', category: 'Phone', color: '#E91E63' },
  { id: 'tv', name: 'Canal+', icon: 'tv', category: 'TV', color: '#3498DB' },
];

const PRESET_AMOUNTS = [500, 1000, 2000, 5000, 10000];

export const BillsScreen: React.FC<BillsScreenProps> = ({ navigation }) => {
  const { user, payBill, billPayments } = useApp();
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const handleProviderSelect = (provider: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedProvider(provider);
    setShowPayment(true);
  };

  const handlePay = async () => {
    if (!accountNumber) {
      Alert.alert('Error', 'Please enter account number');
      return;
    }

    if (!amount || parseInt(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (parseInt(amount) > (user?.balance || 0)) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const success = await payBill(
      selectedProvider.name,
      accountNumber,
      parseInt(amount),
      selectedProvider.category
    );

    setLoading(false);

    if (success) {
      Alert.alert(
        'Success',
        `Payment of ${formatAmountWithDot(parseInt(amount))} DA to ${selectedProvider.name} completed`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } else {
      Alert.alert('Error', 'Payment failed. Please try again.');
    }
  };

  const renderProvider = (provider: any) => (
    <TouchableOpacity
      key={provider.id}
      style={styles.providerCard}
      onPress={() => handleProviderSelect(provider)}
    >
      <View style={[styles.providerIcon, { backgroundColor: provider.color + '20' }]}>
        <Ionicons name={provider.icon as any} size={28} color={provider.color} />
      </View>
      <Text style={styles.providerName}>{provider.name}</Text>
      <Text style={styles.providerCategory}>{provider.category}</Text>
    </TouchableOpacity>
  );

  const renderPaymentForm = () => (
    <View style={styles.paymentForm}>
      <TouchableOpacity style={styles.backButton} onPress={() => setShowPayment(false)}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <View style={styles.selectedProvider}>
        <View style={[styles.providerIconLarge, { backgroundColor: selectedProvider.color + '20' }]}>
          <Ionicons name={selectedProvider.icon as any} size={32} color={selectedProvider.color} />
        </View>
        <Text style={styles.providerNameLarge}>{selectedProvider.name}</Text>
        <Text style={styles.providerCategoryLarge}>{selectedProvider.category}</Text>
      </View>

      <Input
        label="Account Number"
        value={accountNumber}
        onChangeText={setAccountNumber}
        placeholder="Enter account number"
        keyboardType="numeric"
      />

      <Text style={styles.amountLabel}>Amount</Text>
      <View style={styles.presetAmounts}>
        {PRESET_AMOUNTS.map(preset => (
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

      <View style={styles.balanceInfo}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceValue}>{formatAmountWithDot(user?.balance || 0)} DA</Text>
      </View>

      <Button
        title={`Pay ${amount ? formatAmountWithDot(parseInt(amount)) + ' DA' : ''}`}
        onPress={handlePay}
        loading={loading}
        fullWidth
        disabled={!accountNumber || !amount}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Pay Bills</Text>
        <View style={{ width: 24 }} />
      </View>

      {showPayment ? (
        <ScrollView contentContainerStyle={styles.content}>
          {renderPaymentForm()}
        </ScrollView>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.sectionTitle}>Select Provider</Text>
            <View style={styles.providersGrid}>
              {BILL_PROVIDERS.map(renderProvider)}
            </View>
          </ScrollView>

          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Recent Payments</Text>
            <FlatList
              data={billPayments.slice(0, 5)}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={styles.historyItem}>
                  <View style={styles.historyIcon}>
                    <Ionicons name="receipt" size={20} color={COLORS.primary} />
                  </View>
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyName}>{item.provider}</Text>
                    <Text style={styles.historyAccount}>•••• {item.accountNumber.slice(-4)}</Text>
                  </View>
                  <View style={styles.historyRight}>
                    <Text style={styles.historyAmount}>{formatAmountWithDot(item.amount)} DA</Text>
                    <Text style={styles.historyTime}>{getTimeAgo(item.date)}</Text>
                  </View>
                </View>
              )}
              scrollEnabled={false}
            />
          </View>
        </>
      )}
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  providersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  providerCard: {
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
  providerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  providerCategory: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  paymentForm: {
    paddingBottom: SPACING.xxl,
  },
  backButton: {
    marginBottom: SPACING.lg,
  },
  selectedProvider: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  providerIconLarge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  providerNameLarge: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  providerCategoryLarge: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  amountLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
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
  balanceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary50,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xl,
  },
  balanceLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  balanceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  historySection: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  historyInfo: {
    flex: 1,
  },
  historyName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  historyAccount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  historyTime: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
});
