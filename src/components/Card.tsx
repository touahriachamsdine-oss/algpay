import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'balance' | 'outlined' | 'flat';
  style?: ViewStyle;
  padding?: number;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  style,
  padding = SPACING.lg,
}) => {
  const getContainerStyle = (): ViewStyle[] => {
    const baseStyle: ViewStyle[] = [styles.base, { padding }];

    switch (variant) {
      case 'default':
        baseStyle.push(styles.default);
        baseStyle.push(SHADOWS.sm);
        break;
      case 'balance':
        baseStyle.push(styles.balance);
        baseStyle.push(SHADOWS.lg);
        break;
      case 'outlined':
        baseStyle.push(styles.outlined);
        break;
      case 'flat':
        baseStyle.push(styles.flat);
        break;
    }

    return baseStyle;
  };

  return <View style={[...getContainerStyle(), style]}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BORDER_RADIUS.lg,
  },
  default: {
    backgroundColor: COLORS.white,
  },
  balance: {
    backgroundColor: COLORS.primary,
  },
  outlined: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  flat: {
    backgroundColor: COLORS.backgroundGray,
  },
});
