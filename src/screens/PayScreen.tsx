import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, SHADOWS } from '../theme';
import { useApp, MOCK_USERS, User } from '../context/AppContext';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';
import { ContactItem } from '../components/ContactItem';
import { TabBar } from '../components/TabBar';
import { formatAmountWithDot, TRAVEL_EMOJIS } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface PayScreenProps {
  navigation: any;
}

type PayTab = 'send' | 'request' | 'split';

export const PayScreen: React.FC<PayScreenProps> = ({ navigation }) => {
  const { user, sendMoney, requestMoney, createSplit } = useApp();
  const [activeTab, setActiveTab] = useState<PayTab>('send');
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { id: 'send', label: 'Send' },
    { id: 'request', label: 'Request' },
    { id: 'split', label: 'Split' },
  ];

  const filteredContacts = MOCK_USERS.filter(
    contact =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.handle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContactSelect = (contact: User) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedContact(contact);
  };

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setAmount(cleaned);
  };

  const handleSend = async () => {
    if (!selectedContact || !amount) {
      Alert.alert('Error', 'Please select a contact and enter an amount');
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
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const success = await sendMoney(
      selectedContact,
      amountNum,
      note || undefined,
      selectedEmoji || undefined
    );

    setLoading(false);

    if (success) {
      Alert.alert('Success', `Sent ${formatAmountWithDot(amountNum)} DA to ${selectedContact.name}`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Error', 'Payment failed. Please try again.');
    }
  };

  const handleRequest = async () => {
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

    const success = await requestMoney(selectedContact, amountNum, note || undefined);

    setLoading(false);

    if (success) {
      Alert.alert('Success', `Request sent to ${selectedContact.name}`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Error', 'Request failed. Please try again.');
    }
  };

  const handleSplit = async () => {
    if (!amount) {
      Alert.alert('Error', 'Please enter an amount');
      return;
    }

    const amountNum = parseInt(amount, 10);
    if (amountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (!selectedContact) {
      Alert.alert('Error', 'Please select at least one participant');
      return;
    }

    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const success = await createSplit(amountNum, [selectedContact], note || 'Split bill');

    setLoading(false);

    if (success) {
      Alert.alert('Success', 'Split bill created', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Error', 'Failed to create split. Please try again.');
    }
  };

  const renderContactList = () => (
    <View style={styles.contactSection}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or @handle"
          placeholderTextColor={COLORS.textTertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <Text style={styles.sectionLabel}>Recent</Text>
      <FlatList
        data={filteredContacts.slice(0, 3)}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ContactItem
            user={item}
            onPress={() => handleContactSelect(item)}
            selected={selectedContact?.id === item.id}
          />
        )}
        scrollEnabled={false}
      />

      <Text style={styles.sectionLabel}>All Contacts</Text>
      <FlatList
        data={filteredContacts.slice(3)}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ContactItem
            user={item}
            onPress={() => handleContactSelect(item)}
            selected={selectedContact?.id === item.id}
          />
        )}
        scrollEnabled={false}
      />
    </View>
  );

  const renderAmountInput = () => (
    <View style={styles.amountSection}>
      <Text style={styles.amountLabel}>Amount</Text>
      <View style={styles.amountInputContainer}>
        <TextInput
          style={styles.amountInput}
          value={amount}
          onChangeText={handleAmountChange}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={COLORS.textTertiary}
        />
        <Text style={styles.currency}>DA</Text>
      </View>

      <View style={styles.emojiSection}>
        <Text style={styles.emojiLabel}>Add emoji (optional)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TRAVEL_EMOJIS.map(emoji => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.emojiButton,
                selectedEmoji === emoji && styles.emojiButtonSelected,
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedEmoji(selectedEmoji === emoji ? null : emoji);
              }}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.noteSection}>
        <Text style={styles.noteLabel}>Add note (optional)</Text>
        <TextInput
          style={styles.noteInput}
          value={note}
          onChangeText={setNote}
          placeholder="What's this for?"
          placeholderTextColor={COLORS.textTertiary}
          maxLength={100}
        />
      </View>
    </View>
  );

  const renderConfirmation = () => (
    <View style={styles.confirmationSection}>
      <View style={styles.confirmationCard}>
        <Avatar name={selectedContact?.name || ''} size="xlarge" />
        <Text style={styles.confirmName}>{selectedContact?.name}</Text>
        <Text style={styles.confirmHandle}>{selectedContact?.handle}</Text>

        <Text style={styles.confirmAmount}>
          {formatAmountWithDot(parseInt(amount || '0', 10))} DA
        </Text>

        {(note || selectedEmoji) && (
          <Text style={styles.confirmNote}>
            {selectedEmoji && `${selectedEmoji} `}
            {note}
          </Text>
        )}
      </View>

      <Button
        title={
          activeTab === 'send'
            ? `Send ${formatAmountWithDot(parseInt(amount || '0', 10))} DA`
            : activeTab === 'request'
            ? 'Request Money'
            : 'Create Split'
        }
        onPress={activeTab === 'send' ? handleSend : activeTab === 'request' ? handleRequest : handleSplit}
        loading={loading}
        fullWidth
        size="large"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Pay</Text>
        <View style={{ width: 24 }} />
      </View>

      <TabBar tabs={tabs} activeTab={activeTab} onTabPress={tab => setActiveTab(tab as PayTab)} />

      <ScrollView contentContainerStyle={styles.content}>
        {!selectedContact ? (
          renderContactList()
        ) : (
          <>
            <View style={styles.selectedContact}>
              <Avatar name={selectedContact.name} size="medium" />
              <View style={styles.selectedInfo}>
                <Text style={styles.selectedName}>{selectedContact.name}</Text>
                <Text style={styles.selectedHandle}>{selectedContact.handle}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedContact(null)}>
                <Ionicons name="close-circle" size={24} color={COLORS.textTertiary} />
              </TouchableOpacity>
            </View>

            {renderAmountInput()}
            {renderConfirmation()}
          </>
        )}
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
    flex: 1,
  },
  contactSection: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    marginLeft: SPACING.sm,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },
  selectedContact: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.primary50,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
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
  amountSection: {
    padding: SPACING.lg,
  },
  amountLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  amountInput: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    minWidth: 100,
  },
  currency: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  emojiSection: {
    marginBottom: SPACING.lg,
  },
  emojiLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  emojiButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  emojiButtonSelected: {
    backgroundColor: COLORS.primary50,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  emoji: {
    fontSize: 24,
  },
  noteSection: {
    marginBottom: SPACING.lg,
  },
  noteLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  noteInput: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  confirmationSection: {
    padding: SPACING.lg,
  },
  confirmationCard: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  confirmName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  confirmHandle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  confirmAmount: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: SPACING.lg,
  },
  confirmNote: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
});
