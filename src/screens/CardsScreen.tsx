import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, SHADOWS } from '../theme';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { formatAmountWithDot } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface CardsScreenProps {
  navigation: any;
}

export const CardsScreen: React.FC<CardsScreenProps> = ({ navigation }) => {
  const { virtualCards, createVirtualCard, freezeCard, unfreezeCard } = useApp();
  const [loading, setLoading] = useState(false);

  const handleCreateCard = async () => {
    Alert.alert(
      'Create Virtual Card',
      'Create a new virtual card for online payments?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: async () => {
            setLoading(true);
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            const success = await createVirtualCard();
            setLoading(false);
            if (success) {
              Alert.alert('Success', 'Virtual card created successfully');
            }
          },
        },
      ]
    );
  };

  const handleFreezeCard = async (cardId: string) => {
    Alert.alert(
      'Freeze Card',
      'Are you sure you want to freeze this card?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Freeze',
          style: 'destructive',
          onPress: async () => {
            await freezeCard(cardId);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const handleUnfreezeCard = async (cardId: string) => {
    await unfreezeCard(cardId);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const renderCard = (card: any, index: number) => (
    <View key={card.id} style={[styles.card, SHADOWS.lg]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardType}>Virtual Card</Text>
        <View style={[styles.cardStatus, card.active ? styles.cardActive : styles.cardFrozen]}>
          <Text style={[styles.cardStatusText, card.active ? styles.cardActiveText : styles.cardFrozenText]}>
            {card.active ? 'Active' : 'Frozen'}
          </Text>
        </View>
      </View>

      <View style={styles.cardChip}>
        <View style={styles.chipLine} />
        <View style={[styles.chipLine, { width: 40 }]} />
      </View>

      <Text style={styles.cardNumber}>{card.cardNumber}</Text>

      <View style={styles.cardFooter}>
        <View>
          <Text style={styles.cardLabel}>Card Holder</Text>
          <Text style={styles.cardValue}>KARIM BENSALLEM</Text>
        </View>
        <View>
          <Text style={styles.cardLabel}>Expires</Text>
          <Text style={styles.cardValue}>{card.expiry}</Text>
        </View>
        <View>
          <Text style={styles.cardLabel}>CVV</Text>
          <Text style={styles.cardValue}>•••</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.cardAction}
          onPress={() => card.active ? handleFreezeCard(card.id) : handleUnfreezeCard(card.id)}
        >
          <Ionicons
            name={card.active ? 'lock-closed' : 'lock-open'}
            size={20}
            color={COLORS.white}
          />
          <Text style={styles.cardActionText}>{card.active ? 'Freeze' : 'Unfreeze'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cardAction}>
          <Ionicons name="settings" size={20} color={COLORS.white} />
          <Text style={styles.cardActionText}>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cardAction}>
          <Ionicons name="eye" size={20} color={COLORS.white} />
          <Text style={styles.cardActionText}>Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>My Cards</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {virtualCards.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="card-outline" size={64} color={COLORS.textTertiary} />
            <Text style={styles.emptyTitle}>No cards yet</Text>
            <Text style={styles.emptySubtitle}>Create a virtual card for online payments</Text>
            <Button
              title="Create Virtual Card"
              onPress={handleCreateCard}
              loading={loading}
              style={styles.createButton}
            />
          </View>
        ) : (
          <>
            {virtualCards.map((card, index) => renderCard(card, index))}

            <Button
              title="Create Another Card"
              onPress={handleCreateCard}
              variant="secondary"
              loading={loading}
              style={styles.addButton}
            />
          </>
        )}

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={COLORS.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>About Virtual Cards</Text>
            <Text style={styles.infoText}>
              Use your virtual card for secure online payments. You can create multiple cards and freeze/unfreeze them anytime.
            </Text>
          </View>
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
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
    marginBottom: SPACING.xl,
  },
  createButton: {
    width: '100%',
  },
  card: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  cardType: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    opacity: 0.8,
  },
  cardStatus: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.full,
  },
  cardActive: {
    backgroundColor: COLORS.success,
  },
  cardFrozen: {
    backgroundColor: COLORS.warning,
  },
  cardStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardActiveText: {
    color: COLORS.white,
  },
  cardFrozenText: {
    color: COLORS.white,
  },
  cardChip: {
    width: 50,
    height: 40,
    backgroundColor: '#FFD700',
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: 8,
    marginBottom: SPACING.lg,
  },
  chipLine: {
    height: 2,
    backgroundColor: '#B8860B',
    marginBottom: 4,
    width: 30,
  },
  cardNumber: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.white,
    letterSpacing: 2,
    marginBottom: SPACING.xl,
    fontVariant: ['tabular-nums'],
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  cardLabel: {
    fontSize: 10,
    color: COLORS.white,
    opacity: 0.7,
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: SPACING.md,
  },
  cardAction: {
    alignItems: 'center',
  },
  cardActionText: {
    fontSize: 12,
    color: COLORS.white,
    marginTop: 4,
  },
  addButton: {
    marginBottom: SPACING.xl,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary50,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  infoContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
