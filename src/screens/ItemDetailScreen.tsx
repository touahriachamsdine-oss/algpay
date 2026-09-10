import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { Ionicons } from '@expo/vector-icons';
import { formatAmountWithDot } from '../utils/format';
import type { PurchaseRecord, StoreItem } from '../types/family';

interface ItemDetailProps {
  navigation: any;
  route: any;
}

export const ItemDetailScreen: React.FC<ItemDetailProps> = ({ navigation, route }) => {
  const { itemId } = route.params;
  const { storeProfile, purchases } = useApp();

  const item = storeProfile?.items.find(i => i.id === itemId);
  const itemPurchases = purchases.filter(p => p.itemId === itemId);

  if (!item) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Item not found</Text>
      </SafeAreaView>
    );
  }

  const handleShare = async () => {
    await Share.share({
      message: `Check out ${item.name} at ${storeProfile?.storeName}! Price: ${formatAmountWithDot(item.price)} DA`,
    });
  };

  const qrData = JSON.stringify({
    type: 'item',
    itemId: item.id,
    storeId: storeProfile?.id,
    storeName: storeProfile?.storeName,
    itemName: item.name,
    price: item.price,
    timestamp: Date.now(),
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{item.name}</Text>
        <TouchableOpacity onPress={handleShare}>
          <Ionicons name="share-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.qrCard}>
          <View style={styles.qrContainer}>
            <QRCodeDisplay data={qrData} size={200} />
          </View>
          <Text style={styles.qrInstruction}>
            Show this QR code to customers for payment
          </Text>
        </Card>

        <Card style={styles.itemInfoCard}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <View style={styles.itemDetails}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemCategory}>{item.category}</Text>
            </View>
            <Text style={styles.itemPrice}>{formatAmountWithDot(item.price)} DA</Text>
          </View>
          {item.description && (
            <Text style={styles.itemDescription}>{item.description}</Text>
          )}
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Who Bought This</Text>
          {itemPurchases.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No purchases yet</Text>
            </Card>
          ) : (
            itemPurchases.map((purchase) => (
              <PurchaseRecordItem key={purchase.id} purchase={purchase} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const PurchaseRecordItem: React.FC<{ purchase: PurchaseRecord }> = ({ purchase }) => (
  <Card style={styles.purchaseCard}>
    <View style={styles.purchaseHeader}>
      <View style={styles.purchaseInfo}>
        <Text style={styles.childName}>{purchase.childName}</Text>
        <Text style={styles.purchaseDate}>
          {new Date(purchase.date).toLocaleDateString('fr-DZ', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
      <Text style={styles.purchaseAmount}>{formatAmountWithDot(purchase.amount)} DA</Text>
    </View>
  </Card>
);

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
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  qrCard: {
    alignItems: 'center',
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  qrContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  qrInstruction: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  itemInfoCard: {
    marginBottom: SPACING.lg,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemEmoji: {
    fontSize: 48,
    marginRight: SPACING.md,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  itemCategory: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  itemPrice: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  itemDescription: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  purchaseCard: {
    marginBottom: SPACING.md,
  },
  purchaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  purchaseInfo: {
    flex: 1,
  },
  childName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  purchaseDate: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  purchaseAmount: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.primary,
  },
  errorText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.error,
    textAlign: 'center',
    marginTop: SPACING.xxxl,
  },
});
