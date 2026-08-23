import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, BORDER_RADIUS } from '../theme';
import { getInitials } from '../utils/format';

interface AvatarProps {
  name: string;
  image?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  style?: ViewStyle;
  showOnline?: boolean;
  isOnline?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  image,
  size = 'medium',
  style,
  showOnline = false,
  isOnline = false,
}) => {
  const getSize = (): number => {
    switch (size) {
      case 'small':
        return 32;
      case 'medium':
        return 48;
      case 'large':
        return 64;
      case 'xlarge':
        return 96;
    }
  };

  const getInitialsSize = (): number => {
    switch (size) {
      case 'small':
        return 12;
      case 'medium':
        return 16;
      case 'large':
        return 22;
      case 'xlarge':
        return 32;
    }
  };

  const sizeValue = getSize();
  const initials = getInitials(name);

  const containerStyle: ViewStyle[] = [
    styles.container,
    {
      width: sizeValue,
      height: sizeValue,
      borderRadius: sizeValue / 2,
    },
    ...(style ? [style] : []),
  ];

  const getBackgroundColor = (): string => {
    const colors = [
      COLORS.primary,
      COLORS.primaryLight,
      COLORS.primaryDark,
      '#8B5CF6',
      '#6D28D9',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <View
      style={containerStyle}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${name} avatar`}
    >
      {image ? (
        <Image
          source={{ uri: image }}
          style={[
            styles.image,
            {
              width: sizeValue,
              height: sizeValue,
              borderRadius: sizeValue / 2,
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.initialsContainer,
            {
              width: sizeValue,
              height: sizeValue,
              borderRadius: sizeValue / 2,
              backgroundColor: getBackgroundColor(),
            },
          ]}
        >
          <Text
            style={[
              styles.initials,
              { fontSize: getInitialsSize() },
            ]}
          >
            {initials}
          </Text>
        </View>
      )}
      {showOnline && (
        <View
          style={[
            styles.onlineIndicator,
            {
              backgroundColor: isOnline ? COLORS.success : COLORS.textTertiary,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    overflow: 'hidden',
  },
  initialsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: COLORS.white,
    fontWeight: '600',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
});
