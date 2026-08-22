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
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../theme';
import { useApp, MOCK_USERS, User } from '../context/AppContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Avatar } from '../components/Avatar';
import { ContactItem } from '../components/ContactItem';
import { formatAmountWithDot, getTimeAgo } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface RecurringScreenProps {
  navigation: any;
}

type Step = 'list' | 'create' | 'select-contact';

const FREQUENCIES = [
  { id: 'daily', label: 'Daily', icon: 'calendar' },
  { id: 'weekly', label: 'Weekly', icon: 'calendar-outline' },
  { id: 'monthly', label: 'Monthly', icon: 'calendar-number' },
];

export const RecurringScreen: React.FC<RecurringScreenProps> = ({ navigation }) => {
  const { recurringPayments, createRecurring, cancelRecurring } = useApp();
  const [step, setStep] = useState<Step>('list');
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState('weekly');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!selectedContact || !amount) {
      Alert.alert('Error', 'Please select a contact and enter an amount');
      return;
    }

    const amountNum = parseInt(amount, 10);
    if (amountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const success = await createRecurring(selectedContact, amountNum, frequency, note || undefined);

    setLoading(false);

    if (success) {
      Alert.alert('Success', 'Recurring payment created');
      setStep('list');
      setSelectedContact(null);
      setAmount('');
      setNote('');
    } else {
      Alert.alert('Error', 'Failed to create recurring payment');
    }
  };

  const handleCancel = async (id: string) => {
    Alert.alert(
      'Cancel Recurring',
      'Are you sure you want to cancel this recurring payment?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            await cancelRecurring(id);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const renderRecurringItem = (item: any) => (
    <View key={item.id} style={styles.recurringCard}>
      <View style={styles.recurringHeader}>
        <Avatar name={item.to.name} size="medium" />
        <View style={styles.recurringInfo}>
          <Text style={styles.recurringName}>{item.to.name}</Text>
          <Text style={styles.recurringHandle}>{item.to.handle}</Text>
        </View>
        <View style={[styles.statusBadge, item.active ? styles.activeBadge : styles.inactiveBadge]}>
          <Text style={[styles.statusText, item.active ? styles.activeText : styles.inactiveText]}>
            {item.active ? 'Active' : 'Cancelled'}
          </Text>
        </View>
      </View>

      <View style={styles.recurringDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Amount</Text>
          <Text style={styles.detailValue}>{formatAmountWithDot(item.amount)} DA</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Frequency</Text>
          <Text style={styles.detailValue}>{item.frequency}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Next Payment</Text>
          <Text style={styles.detailValue}>{new Date(item.nextDate).toLocaleDateString()}</Text>
        </View>
      </View>

      {item.note && (
        <Text style={styles.recurringNote}>📝 {item.note}</Text>
      )}

      {item.active && (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => handleCancel(item.id)}
        >
          <Ionicons name="close-circle" size={16} color={COLORS.error} />
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderList = () => (
    <ScrollView contentContainerStyle={styles.content}>
      {recurringPayments.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="repeat-outline" size={64} color={COLORS.textTertiary} />
          <Text style={styles.emptyTitle}>No recurring payments</Text>
          <Text style={styles.emptySubtitle}>Set up automatic payments to friends</Text>
        </View>
      ) : (
        <>
          {recurringPayments.filter(r => r.active).map(renderRecurringItem)}
          {recurringPayments.filter(r => !r.active).length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Cancelled</Text>
              {recurringPayments.filter(r => !r.active).map(renderRecurringItem)}
            </>
          )}
        </>
      )}

      <Button
        title="Create Recurring Payment"
        onPress={() => setStep('create')}
        fullWidth
        icon={<Ionicons name="add" size={20} color={COLORS.white} />}
      />
    </ScrollView>
  );

  const renderCreate = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.backButton} onPress={() => setStep('list')}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <Text style={styles.formTitle}>Create Recurring Payment</Text>

      {selectedContact ? (
        <TouchableOpacity style={styles.selectedContact} onPress={() => setStep('select-contact')}>
          <Avatar name={selectedContact.name} size="medium" />
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedName}>{selectedContact.name}</Text>
            <Text style={styles.selectedHandle}>{selectedContact.handle}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
        </TouchableOpacity>
      ) : (
        <Button
          title="Select Contact"
          onPress={() => setStep('select-contact')}
          variant="secondary"
          fullWidth
          icon={<Ionicons name="person-add" size={20} color={COLORS.primary} />}
        />
      )}

      <Input
        label="Amount"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        placeholder="Enter amount"
      />

      <Text style={styles.label}>Frequency</Text>
      <View style={styles.frequencyOptions}>
        {FREQUENCIES.map(f => (
          <TouchableOpacity
            key={f.id}
            style={[styles.frequencyButton, frequency === f.id && styles.frequencyButtonActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setFrequency(f.id);
            }}
          >
            <Ionicons
              name={f.icon as any}
              size={20}
              color={frequency === f.id ? COLORS.white : COLORS.primary}
            />
            <Text style={[styles.frequencyText, frequency === f.id && styles.frequencyTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Input
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        placeholder="What's this for?"
      />

      <Button
        title="Create Recurring Payment"
        onPress={handleCreate}
        loading={loading}
        fullWidth
        disabled={!selectedContact || !amount}
      />
    </ScrollView>
  );

  const renderSelectContact = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.backButton} onPress={() => setStep('create')}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <Text style={styles.formTitle}>Select Contact</Text>

      <FlatList
        data={MOCK_USERS}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ContactItem
            user={item}
            onPress={() => {
              setSelectedContact(item);
              setStep('create');
            }}
            selected={selectedContact?.id === item.id}
          />
        )}
        scrollEnabled={false}
      />
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Recurring Payments</Text>
        <View style={{ width: 24 }} />
      </View>

      {step === 'list' && renderList()}
      {step === 'create' && renderCreate()}
      {step === 'select-contact' && renderSelectContact()}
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
    marginBottom: SPACING.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  recurringCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  recurringHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  recurringInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  recurringName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  recurringHandle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.sm,
  },
  activeBadge: {
    backgroundColor: COLORS.success + '20',
  },
  inactiveBadge: {
    backgroundColor: COLORS.backgroundGray,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeText: {
    color: COLORS.success,
  },
  inactiveText: {
    color: COLORS.textTertiary,
  },
  recurringDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  recurringNote: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  cancelText: {
    fontSize: 14,
    color: COLORS.error,
    marginLeft: 4,
  },
  backButton: {
    marginBottom: SPACING.lg,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xl,
  },
  selectedContact: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary50,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.xl,
  },
  selectedInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  selectedName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  selectedHandle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  frequencyOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  frequencyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary50,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginHorizontal: 4,
  },
  frequencyButtonActive: {
    backgroundColor: COLORS.primary,
  },
  frequencyText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 6,
  },
  frequencyTextActive: {
    color: COLORS.white,
  },
});
