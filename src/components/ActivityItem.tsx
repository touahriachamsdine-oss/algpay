import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../theme';
import { Avatar } from './Avatar';
import { getTimeAgo } from '../utils/format';
import { Transaction } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

interface ActivityItemProps {
  transaction: Transaction;
  onPress: () => void;
  currentUserId?: string;
}

export const ActivityItem: React.FC<ActivityItemProps> = ({
  transaction,
  onPress,
  currentUserId,
}) => {
  const isSent = transaction.type === 'sent';
  const isRequest = transaction.type === 'request';
  const isPending = transaction.status === 'pending';

  const getTransactionLabel = (): string => {
    if (isRequest) {
      return `${transaction.from.name} requested`;
    }
    return isSent ? `You paid ${transaction.to.name}` : `${transaction.from.name} paid you`;
  };

  const getAmountDisplay = (): string => {
    const prefix = isSent ? '-' : '+';
    return `${prefix}${transaction.amount.toLocaleString()} DA`;
  };

  const getIcon = () => {
    if (isRequest) {
      return <Ionicons name="time-outline" size={16} color={COLORS.warning} />;
    }
    if (isPending) {
      return <Ionicons name="time-outline" size={16} color={COLORS.warning} />;
    }
    return <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />;
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatarContainer}>
        <Avatar
          name={isSent ? transaction.to.name : transaction.from.name}
          size="medium"
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.label} numberOfLines={1}>
          {getTransactionLabel()}
        </Text>
        <Text style={styles.note}>
          {transaction.emoji && `${transaction.emoji} `}
          {transaction.note || 'Payment'}
        </Text>
        <Text style={styles.time}>{getTimeAgo(transaction.date)}</Text>
      </View>

      <View style={styles.rightSection}>
        <Text
          style={[
            styles.amount,
            isSent ? styles.amountSent : styles.amountReceived,
          ]}
        >
          {getAmountDisplay()}
        </Text>
        <View style={styles.statusRow}>
          {getIcon()}
          {isPending && <Text style={styles.pendingText}>Pending</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  avatarContainer: {
    marginRight: SPACING.md,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  note: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  time: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginBottom: 4,
  },
  amountSent: {
    color: COLORS.textPrimary,
  },
  amountReceived: {
    color: COLORS.success,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingText: {
    fontSize: 11,
    color: COLORS.warning,
    marginLeft: 4,
  },
});
