import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../theme';
import { Avatar } from './Avatar';
import { User } from '../context/AppContext';

interface ContactItemProps {
  user: User;
  onPress: () => void;
  selected?: boolean;
  showHandle?: boolean;
  rightElement?: React.ReactNode;
}

export const ContactItem: React.FC<ContactItemProps> = ({
  user,
  onPress,
  selected = false,
  showHandle = true,
  rightElement,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, selected && styles.selected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Avatar name={user.name} size="medium" />

      <View style={styles.info}>
        <Text style={styles.name}>{user.name}</Text>
        {showHandle && <Text style={styles.handle}>{user.handle}</Text>}
      </View>

      {rightElement && <View>{rightElement}</View>}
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
  selected: {
    backgroundColor: COLORS.primary50,
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  handle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
