import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../theme';
import { getTimeAgo } from '../utils/format';
import { Notification } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

interface NotificationItemProps {
  notification: Notification;
  onPress: () => void;
  onAction?: (action: any) => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onPress,
  onAction,
}) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'payment':
        return <Ionicons name="cash" size={24} color={COLORS.success} />;
      case 'request':
        return <Ionicons name="person-add" size={24} color={COLORS.primary} />;
      case 'split':
        return <Ionicons name="people" size={24} color={COLORS.primaryLight} />;
      case 'reminder':
        return <Ionicons name="alert-circle" size={24} color={COLORS.warning} />;
      default:
        return <Ionicons name="notifications" size={24} color={COLORS.primary} />;
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, !notification.read && styles.unread]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>{getIcon()}</View>

      <View style={styles.content}>
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.message}>{notification.message}</Text>
        <Text style={styles.time}>{getTimeAgo(notification.date)}</Text>
      </View>

      {notification.action && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onAction?.(notification.action)}
        >
          <Text style={styles.actionText}>
            {notification.action.type === 'pay' ? 'Pay' : 'View'}
          </Text>
        </TouchableOpacity>
      )}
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
  unread: {
    backgroundColor: COLORS.primary50,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  time: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
});
