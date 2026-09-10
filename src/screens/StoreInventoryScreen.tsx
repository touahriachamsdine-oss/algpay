import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { formatAmountWithDot } from '../utils/format';
import type { StoreItem, StoreProfile } from '../types/family';

interface StoreInventoryProps {
  navigation: any;
}

export const StoreInventoryScreen: React.FC<StoreInventoryProps> = ({ navigation }) => {
  const { user, storeProfile, addItem, updateItem, deleteItem, getStorePurchases, createStore } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<StoreItem | null>(null);
  const [showCreateStoreModal, setShowCreateStoreModal] = useState(false);
  const [newStore, setNewStore] = useState({
    storeName: '',
    description: '',
    category: 'grocery' as StoreProfile['category'],
    emoji: '🏪',
  });
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    category: 'food' as StoreItem['category'],
    emoji: '📦',
  });

  const handleCreateStore = async () => {
    if (!newStore.storeName.trim()) {
      Alert.alert('Error', 'Please enter a store name');
      return;
    }
    const success = await createStore(
      newStore.storeName.trim(),
      newStore.description.trim(),
      newStore.category,
      newStore.emoji
    );
    if (success) {
      setShowCreateStoreModal(false);
      setNewStore({ storeName: '', description: '', category: 'grocery', emoji: '🏪' });
    }
  };

  const handleAddItem = async () => {
    if (!newItem.name.trim() || !newItem.price) {
      Alert.alert('Error', 'Please enter item name and price');
      return;
    }
    const success = await addItem({
      ...newItem,
      price: parseInt(newItem.price, 10),
    });
    if (success) {
      setShowAddModal(false);
      resetForm();
    }
  };

  const handleEditItem = (item: StoreItem) => {
    setEditingItem(item);
    setNewItem({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      emoji: item.emoji,
    });
    setShowAddModal(true);
  };

  const handleUpdateItem = async () => {
    if (!editingItem) return;
    const success = await updateItem(editingItem.id, {
      ...newItem,
      price: parseInt(newItem.price, 10),
    });
    if (success) {
      setShowAddModal(false);
      setEditingItem(null);
      resetForm();
    }
  };

  const handleDeleteItem = (itemId: string) => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteItem(itemId) },
      ]
    );
  };

  const resetForm = () => {
    setNewItem({
      name: '',
      description: '',
      price: '',
      category: 'food',
      emoji: '📦',
    });
  };

  const purchases = getStorePurchases();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>My Store</Text>
        {storeProfile ? (
          <TouchableOpacity onPress={() => setShowAddModal(true)}>
            <Ionicons name="add-circle" size={28} color={COLORS.primary} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 28 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {storeProfile ? (
          <>
            <View style={styles.storeHeader}>
              <View style={styles.storeEmoji}>
                <Text style={styles.emojiText}>{storeProfile.emoji}</Text>
              </View>
              <View style={styles.storeInfo}>
                <Text style={styles.storeName}>{storeProfile.storeName}</Text>
                <Text style={styles.storeDescription}>{storeProfile.description}</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <Text style={styles.statLabel}>Items</Text>
                <Text style={styles.statValue}>{storeProfile.items.length}</Text>
              </Card>
              <Card style={styles.statCard}>
                <Text style={styles.statLabel}>Sales</Text>
                <Text style={styles.statValue}>{purchases.length}</Text>
              </Card>
              <Card style={styles.statCard}>
                <Text style={styles.statLabel}>Revenue</Text>
                <Text style={styles.statValue}>
                  {formatAmountWithDot(purchases.reduce((sum, p) => sum + p.amount, 0))} DA
                </Text>
              </Card>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Inventory</Text>
              {storeProfile.items.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No items yet. Add your first product!</Text>
                </Card>
              ) : (
                storeProfile.items.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onPress={() => navigation.navigate('ItemDetail', { itemId: item.id })}
                    onEdit={() => handleEditItem(item)}
                    onDelete={() => handleDeleteItem(item.id)}
                  />
                ))
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Sales</Text>
              {purchases.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No sales yet</Text>
                </Card>
              ) : (
                purchases.slice(0, 10).map((purchase) => (
                  <View key={purchase.id} style={styles.purchaseRow}>
                    <View style={styles.purchaseInfo}>
                      <Text style={styles.purchaseItem}>{purchase.itemName}</Text>
                      <Text style={styles.purchaseChild}>{purchase.childName}</Text>
                    </View>
                    <Text style={styles.purchaseAmount}>
                      {formatAmountWithDot(purchase.amount)} DA
                    </Text>
                  </View>
                ))
              )}
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="storefront-outline" size={64} color={COLORS.textTertiary} />
            <Text style={styles.emptyTitle}>No Store Yet</Text>
            <Text style={styles.emptySubtitle}>
              Create your store to start selling and generating QR codes
            </Text>
            <Button
              title="Create My Store"
              onPress={() => setShowCreateStoreModal(true)}
              style={{ marginTop: SPACING.lg }}
            />
          </View>
        )}
      </ScrollView>

      <Modal visible={showCreateStoreModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create My Store</Text>
            <TextInput
              style={styles.input}
              placeholder="Store name"
              value={newStore.storeName}
              onChangeText={(t) => setNewStore({ ...newStore, storeName: t })}
              placeholderTextColor={COLORS.textTertiary}
            />
            <TextInput
              style={styles.input}
              placeholder="Description (optional)"
              value={newStore.description}
              onChangeText={(t) => setNewStore({ ...newStore, description: t })}
              placeholderTextColor={COLORS.textTertiary}
            />
            <Text style={styles.storeCategoryLabel}>Store type</Text>
            <View style={styles.categoryRow}>
              {(['grocery', 'restaurant', 'stationery', 'clothing', 'transport', 'entertainment', 'other'] as const).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    newStore.category === cat && styles.categoryButtonActive,
                  ]}
                  onPress={() => setNewStore({ ...newStore, category: cat })}
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      newStore.category === cat && styles.categoryButtonTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="ghost"
                onPress={() => setShowCreateStoreModal(false)}
              />
              <Button title="Create" onPress={handleCreateStore} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit Item' : 'Add Item'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Item name"
              value={newItem.name}
              onChangeText={(t) => setNewItem({ ...newItem, name: t })}
              placeholderTextColor={COLORS.textTertiary}
            />
            <TextInput
              style={styles.input}
              placeholder="Description (optional)"
              value={newItem.description}
              onChangeText={(t) => setNewItem({ ...newItem, description: t })}
              placeholderTextColor={COLORS.textTertiary}
            />
            <TextInput
              style={styles.input}
              placeholder="Price in DA"
              value={newItem.price}
              onChangeText={(t) => setNewItem({ ...newItem, price: t })}
              keyboardType="numeric"
              placeholderTextColor={COLORS.textTertiary}
            />
            <View style={styles.categoryRow}>
              {(['food', 'drinks', 'snacks', 'school', 'clothing', 'entertainment', 'other'] as const).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    newItem.category === cat && styles.categoryButtonActive,
                  ]}
                  onPress={() => setNewItem({ ...newItem, category: cat })}
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      newItem.category === cat && styles.categoryButtonTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="ghost"
                onPress={() => {
                  setShowAddModal(false);
                  setEditingItem(null);
                  resetForm();
                }}
              />
              <Button
                title={editingItem ? 'Update' : 'Add'}
                onPress={editingItem ? handleUpdateItem : handleAddItem}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const ItemCard: React.FC<{
  item: StoreItem;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ item, onPress, onEdit, onDelete }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
    <Card style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemEmoji}>{item.emoji}</Text>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemCategory}>{item.category}</Text>
        </View>
        <Text style={styles.itemPrice}>{formatAmountWithDot(item.price)} DA</Text>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity onPress={onEdit} style={styles.itemAction}>
          <Ionicons name="create-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={styles.itemAction}>
          <Ionicons name="trash-outline" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </Card>
  </TouchableOpacity>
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
  emptyState: {
    alignItems: 'center',
    paddingTop: SPACING.xxxl,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  storeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  storeEmoji: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 32,
  },
  storeInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  storeName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  storeDescription: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statCard: {
    flex: 1,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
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
  itemCard: {
    marginBottom: SPACING.md,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemEmoji: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  itemCategory: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.primary,
  },
  itemActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: SPACING.sm,
  },
  itemAction: {
    padding: SPACING.sm,
    marginLeft: SPACING.md,
  },
  purchaseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  purchaseInfo: {
    flex: 1,
  },
  purchaseItem: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  purchaseChild: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  purchaseAmount: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  modalTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  input: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZE.base,
    marginBottom: SPACING.md,
    color: COLORS.textPrimary,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  categoryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.backgroundGray,
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
  },
  categoryButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  categoryButtonTextActive: {
    color: COLORS.white,
  },
  storeCategoryLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
});
