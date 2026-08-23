import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../theme';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { formatAmountWithDot, formatDate, formatTime, generateTransactionId } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import PdfReceiptService from '../services/pdfReceipt';

interface TransactionDetailScreenProps {
  navigation: any;
  route?: {
    params?: {
      transaction?: any;
    };
  };
}

export const TransactionDetailScreen = ({
  navigation,
  route,
}: TransactionDetailScreenProps) => {
  const transaction = route?.params?.transaction ?? {
    type: 'sent',
    amount: 0,
    from: { name: 'Unknown', handle: '@unknown' },
    to: { name: 'Unknown', handle: '@unknown' },
    date: new Date(),
    status: 'completed',
  };

  const isSent = transaction.type === 'sent';
  const isRequest = transaction.type === 'request';

  const handleDownloadReceipt = async () => {
    const result = await PdfReceiptService.generateAndShare({
      reference: generateTransactionId(),
      date: new Date(transaction.date),
      fromName: transaction.from.name,
      fromHandle: transaction.from.handle,
      toName: transaction.to.name,
      toHandle: transaction.to.handle,
      amount: transaction.amount,
      note: transaction.note,
      emoji: transaction.emoji,
      status: transaction.status,
    });
    if (result.error) {
      Alert.alert('Error', result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Transaction Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.userSection}>
          <Avatar
            name={isSent ? transaction.to.name : transaction.from.name}
            size="xlarge"
          />
          <Text style={styles.userName}>
            {isSent ? transaction.to.name : transaction.from.name}
          </Text>
          <Text style={styles.userHandle}>
            {isSent ? transaction.to.handle : transaction.from.handle}
          </Text>
        </View>

        <View style={styles.amountSection}>
          <Text
            style={[
              styles.amount,
              isSent ? styles.amountSent : styles.amountReceived,
            ]}
          >
            {isSent ? '-' : '+'}
            {formatAmountWithDot(transaction.amount)} DA
          </Text>

          {(transaction.note || transaction.emoji) && (
            <Text style={styles.note}>
              {transaction.emoji && `${transaction.emoji} `}
              {transaction.note}
            </Text>
          )}
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <View style={styles.statusContainer}>
              {transaction.status === 'completed' ? (
                <>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                  <Text style={[styles.statusText, { color: COLORS.success }]}>
                    Completed
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="time" size={16} color={COLORS.warning} />
                  <Text style={[styles.statusText, { color: COLORS.warning }]}>
                    Pending
                  </Text>
                </>
              )}
            </View>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{formatDate(transaction.date)}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Time</Text>
            <Text style={styles.detailValue}>{formatTime(transaction.date)}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction ID</Text>
            <Text style={styles.detailValue}>{generateTransactionId()}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>From</Text>
            <Text style={styles.detailValue}>Wallet (•••• 1234)</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            title="Report Issue"
            onPress={() => {}}
            variant="secondary"
            style={styles.actionButton}
          />
          <Button
            title="Download Receipt"
            onPress={handleDownloadReceipt}
            variant="ghost"
            style={styles.actionButton}
          />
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
  userSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  userHandle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  amountSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  amount: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  amountSent: {
    color: COLORS.textPrimary,
  },
  amountReceived: {
    color: COLORS.success,
  },
  note: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  detailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  detailLabel: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 4,
  },
  actions: {
    gap: SPACING.md,
  },
  actionButton: {
    width: '100%',
  },
});
