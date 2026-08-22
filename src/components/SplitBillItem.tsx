import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../theme';
import { Avatar } from './Avatar';
import { formatAmountWithDot } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';

interface SplitParticipant {
  id: string;
  name: string;
  avatar?: string;
  amount: number;
  paid: boolean;
}

interface SplitBillItemProps {
  id: string;
  description: string;
  totalAmount: number;
  creator: string;
  participants: SplitParticipant[];
  date: Date;
  onPress: () => void;
  onRemind?: (participantId: string) => void;
}

export const SplitBillItem: React.FC<SplitBillItemProps> = ({
  id,
  description,
  totalAmount,
  creator,
  participants,
  date,
  onPress,
  onRemind,
}) => {
  const paidCount = participants.filter(p => p.paid).length;
  const totalCount = participants.length;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="people" size={20} color={COLORS.primary} />
          <Text style={styles.description}>{description}</Text>
        </View>
        <Text style={styles.totalAmount}>{formatAmountWithDot(totalAmount)} DA</Text>
      </View>

      <View style={styles.participantsRow}>
        <View style={styles.avatars}>
          {participants.slice(0, 3).map((participant, index) => (
            <View
              key={participant.id}
              style={[styles.avatarWrapper, { marginLeft: index > 0 ? -8 : 0 }]}
            >
              <Avatar name={participant.name} size="small" />
            </View>
          ))}
          {participants.length > 3 && (
            <View style={[styles.moreCount, { marginLeft: -8 }]}>
              <Text style={styles.moreCountText}>+{participants.length - 3}</Text>
            </View>
          )}
        </View>

        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>
            {paidCount}/{totalCount} paid
          </Text>
        </View>
      </View>

      <View style={styles.participantsList}>
        {participants.slice(0, 3).map(participant => (
          <View key={participant.id} style={styles.participantRow}>
            <Text style={styles.participantName}>{participant.name}</Text>
            <View style={styles.participantStatus}>
              {participant.paid ? (
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              ) : (
                <TouchableOpacity
                  onPress={() => onRemind?.(participant.id)}
                  style={styles.remindButton}
                >
                  <Ionicons name="time-outline" size={16} color={COLORS.warning} />
                  <Text style={styles.remindText}>Remind</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  description: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  participantsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatars: {
    flexDirection: 'row',
  },
  avatarWrapper: {
    borderWidth: 2,
    borderColor: COLORS.white,
    borderRadius: 16,
  },
  moreCount: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  moreCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statusContainer: {
    backgroundColor: COLORS.primary50,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  participantsList: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: SPACING.md,
  },
  participantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  participantName: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  participantStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  remindButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  remindText: {
    fontSize: 12,
    color: COLORS.warning,
    marginLeft: 4,
  },
});
