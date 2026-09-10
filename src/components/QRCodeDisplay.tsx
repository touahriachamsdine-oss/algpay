import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import QRCodeSVG from 'react-native-qrcode-svg';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme';
import { Avatar } from './Avatar';
import { Ionicons } from '@expo/vector-icons';

interface QRCodeDisplayProps {
  data: string;
  userName?: string;
  userHandle?: string;
  amount?: number;
  size?: number;
  instruction?: string;
  onShare?: () => void;
  onDownload?: () => void;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  data,
  userName,
  userHandle,
  amount,
  size = 200,
  instruction,
  onShare,
  onDownload,
}) => {
  return (
    <View style={[styles.container, SHADOWS.lg]}>
      {userName && (
        <View style={styles.userInfo}>
          <Avatar name={userName} size="large" />
          <Text style={styles.name}>{userName}</Text>
          <Text style={styles.handle}>{userHandle}</Text>
        </View>
      )}

      <View style={styles.qrContainer}>
        <QRCodeSVG
          value={data}
          size={size}
          color={COLORS.textPrimary}
          backgroundColor={COLORS.white}
        />
      </View>

      <Text style={styles.instruction}>
        {instruction ?? `Scan to pay${amount ? ` ${amount.toLocaleString()} DA` : ''}`}
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={onShare}>
          <Ionicons name="share" size={20} color={COLORS.primary} />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={onDownload}>
          <Ionicons name="download" size={20} color={COLORS.primary} />
          <Text style={styles.actionText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  handle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  qrContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.lg,
  },
  instruction: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.primary50,
    borderRadius: BORDER_RADIUS.full,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 6,
  },
});
