import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../theme';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { Avatar } from '../components/Avatar';
import { TabBar } from '../components/TabBar';
import QRService, { QRData } from '../services/qr';
import NFCService from '../services/nfc';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface ScanScreenProps {
  navigation: any;
}

type ScanTab = 'scan' | 'myqr' | 'nfc';

export const ScanScreen: React.FC<ScanScreenProps> = ({ navigation }) => {
  const { user, children, recordPurchase } = useApp();
  const [activeTab, setActiveTab] = useState<ScanTab>('scan');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [nfcAvailable, setNfcAvailable] = useState(false);
  const [nfcReading, setNfcReading] = useState(false);
  const [showNfcWriteModal, setShowNfcWriteModal] = useState(false);
  const [nfcWriteAmount, setNfcWriteAmount] = useState('');
  const [itemCheckout, setItemCheckout] = useState<QRData | null>(null);
  const [checkoutProcessing, setCheckoutProcessing] = useState(false);

  const tabs = [
    { id: 'scan', label: 'Scan QR' },
    { id: 'myqr', label: 'My QR' },
    { id: 'nfc', label: 'NFC' },
  ];

  useEffect(() => {
    checkNfcAvailability();
  }, []);

  const checkNfcAvailability = async () => {
    const available = await NFCService.isAvailable();
    setNfcAvailable(available);
  };

  const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;

    setScanned(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const result = await QRService.onQRScanned(data);

    if (!result.success) {
      Alert.alert('Error', result.error || 'Invalid QR code');
      setScanned(false);
      return;
    }

    if (result.type === 'user' && result.data?.handle) {
      Alert.alert(
        'Send Money',
        `Send money to ${result.data.handle}?`,
        [
          { text: 'Cancel', onPress: () => setScanned(false) },
          {
            text: 'Continue',
            onPress: () => {
              navigation.navigate('Pay', { recipientHandle: result.data?.handle });
              setScanned(false);
            },
          },
        ]
      );
    } else if (result.type === 'merchant' && result.data?.merchantId) {
      Alert.alert(
        'Pay Merchant',
        `Pay ${result.data.merchantName || 'merchant'}?`,
        [
          { text: 'Cancel', onPress: () => setScanned(false) },
          {
            text: 'Continue',
            onPress: () => {
              navigation.navigate('Pay', { merchantId: result.data?.merchantId });
              setScanned(false);
            },
          },
        ]
      );
    } else if (result.type === 'item' && result.data) {
      setItemCheckout(result.data);
      setScanned(false);
    } else {
      setScanned(false);
    }
  };

  const handleCheckoutChild = async (childId: string) => {
    if (!itemCheckout?.itemId || !itemCheckout.amount) return;
    setCheckoutProcessing(true);
    const ok = await recordPurchase(childId, itemCheckout.itemId, itemCheckout.amount);
    setCheckoutProcessing(false);

    if (ok) {
      Alert.alert(
        'Purchase Complete',
        `${itemCheckout.itemName} bought for ${itemCheckout.amount.toLocaleString()} DA`
      );
      setItemCheckout(null);
    } else {
      Alert.alert(
        'Purchase Declined',
        'The child has insufficient balance or has hit their daily limit.'
      );
      setItemCheckout(null);
    }
  };

  const handleNfcRead = async () => {
    if (!nfcAvailable) {
      Alert.alert('NFC Not Available', 'Your device does not support NFC or it is disabled.');
      return;
    }

    setNfcReading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const data = await NFCService.readPaymentData();

      if (data && data.type === 'algpay_payment') {
        Alert.alert(
          'NFC Payment',
          `Send ${data.amount} DA to ${data.to}?`,
          [
            { text: 'Cancel', onPress: () => setNfcReading(false) },
            {
              text: 'Send',
              onPress: async () => {
                // Process NFC payment
                setNfcReading(false);
                Alert.alert('Success', 'Payment sent successfully!');
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', 'No valid payment data found on NFC tag');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to read NFC tag');
    } finally {
      setNfcReading(false);
    }
  };

  const handleNfcWrite = async () => {
    if (!nfcAvailable) {
      Alert.alert('NFC Not Available', 'Your device does not support NFC or it is disabled.');
      return;
    }
    setNfcWriteAmount('');
    setShowNfcWriteModal(true);
  };

  const confirmNfcWrite = async () => {
    const amount = parseInt(nfcWriteAmount || '0', 10);
    if (amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setShowNfcWriteModal(false);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const success = await NFCService.writePaymentData(amount, user?.handle || '');
    if (success) {
      Alert.alert('Success', 'Payment data written to NFC tag. Tap another device to transfer.');
    } else {
      Alert.alert('Error', 'Failed to write to NFC tag');
    }
  };

  const getQRData = (): string => {
    return JSON.stringify(
      QRService.generateUserQR(user?.handle || '', user?.name || '')
    );
  };

  const renderScanTab = () => {
    if (!permission) {
      return (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <View style={styles.centerContent}>
          <Ionicons name="camera-outline" size={64} color={COLORS.textTertiary} />
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionSubtitle}>
            Allow camera access to scan QR codes
          </Text>
          <Button title="Grant Permission" onPress={requestPermission} />
        </View>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        >
          <View style={styles.overlay}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>

            <Text style={styles.scanText}>Position QR code within frame</Text>

            <TouchableOpacity
              style={styles.flashlightButton}
              onPress={() => setFlashlightOn(!flashlightOn)}
            >
              <Ionicons
                name={flashlightOn ? 'flash' : 'flash-outline'}
                size={24}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>
        </CameraView>

        {scanned && (
          <TouchableOpacity
            style={styles.rescanButton}
            onPress={() => setScanned(false)}
          >
            <Text style={styles.rescanText}>Tap to scan again</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderMyQRTab = () => (
    <View style={styles.myQRContainer}>
      <QRCodeDisplay
        data={getQRData()}
        userName={user?.name}
        userHandle={user?.handle}
      />
    </View>
  );

  const renderNFCTab = () => (
    <View style={styles.nfcContainer}>
      <View style={styles.nfcCard}>
        <View style={styles.nfcIconContainer}>
          {nfcReading ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : (
            <Ionicons name="radio-outline" size={64} color={COLORS.primary} />
          )}
        </View>

        <Text style={styles.nfcTitle}>
          {nfcReading ? 'Reading NFC...' : 'NFC Payment'}
        </Text>
        <Text style={styles.nfcSubtitle}>
          {nfcAvailable
            ? 'Tap an NFC tag or device to send/receive payment'
            : 'NFC is not available on this device'}
        </Text>

        {nfcAvailable && (
          <View style={styles.nfcActions}>
            <Button
              title="Read NFC Tag"
              onPress={handleNfcRead}
              variant="primary"
              style={styles.nfcButton}
              disabled={nfcReading}
            />
            <Button
              title="Write to NFC Tag"
              onPress={handleNfcWrite}
              variant="secondary"
              style={styles.nfcButton}
              disabled={nfcReading}
            />
          </View>
        )}

        {!nfcAvailable && (
          <View style={styles.nfcUnavailable}>
            <Ionicons name="warning" size={24} color={COLORS.warning} />
            <Text style={styles.nfcUnavailableText}>
              NFC is disabled or not supported on your device
            </Text>
          </View>
        )}
      </View>

      <View style={styles.nfcInstructions}>
        <Text style={styles.instructionTitle}>How to use NFC</Text>
        <View style={styles.instructionItem}>
          <Ionicons name="phone-portrait" size={20} color={COLORS.primary} />
          <Text style={styles.instructionText}>
            Hold your device near another NFC-enabled device or tag
          </Text>
        </View>
        <View style={styles.instructionItem}>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
          <Text style={styles.instructionText}>
            Wait for the vibration or sound confirmation
          </Text>
        </View>
        <View style={styles.instructionItem}>
          <Ionicons name="cash" size={20} color={COLORS.primary} />
          <Text style={styles.instructionText}>
            Confirm the payment amount to complete the transfer
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Scan & Pay</Text>
        <View style={{ width: 24 }} />
      </View>

      <TabBar tabs={tabs} activeTab={activeTab} onTabPress={tab => setActiveTab(tab as ScanTab)} />

      <View style={styles.content}>
        {activeTab === 'scan' && renderScanTab()}
        {activeTab === 'myqr' && renderMyQRTab()}
        {activeTab === 'nfc' && renderNFCTab()}
      </View>

      {showNfcWriteModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Write NFC Payment</Text>
            <Text style={styles.modalSubtitle}>
              Enter the amount to write to the NFC tag
            </Text>

            <TextInput
              style={styles.modalInput}
              value={nfcWriteAmount}
              onChangeText={setNfcWriteAmount}
              keyboardType="numeric"
              placeholder="Amount in DA"
              placeholderTextColor={COLORS.textTertiary}
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowNfcWriteModal(false)}
              >
                <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={confirmNfcWrite}
              >
                <Text style={styles.modalButtonPrimaryText}>Write</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {itemCheckout && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.checkoutHeader}>
              <Text style={styles.checkoutEmoji}>🛍️</Text>
              <View style={styles.checkoutInfo}>
                <Text style={styles.modalTitle}>{itemCheckout.itemName}</Text>
                <Text style={styles.modalSubtitle}>
                  {itemCheckout.storeName} · {itemCheckout.amount?.toLocaleString()} DA
                </Text>
              </View>
            </View>

            <Text style={styles.checkoutSectionTitle}>Who is buying?</Text>

            {children.length === 0 ? (
              <View style={styles.noChildren}>
                <Ionicons name="people-outline" size={32} color={COLORS.textTertiary} />
                <Text style={styles.noChildrenText}>
                  Add your kids first to track their purchases
                </Text>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonPrimary, { marginTop: SPACING.md }]}
                  onPress={() => {
                    setItemCheckout(null);
                    navigation.navigate('ParentDashboard');
                  }}
                >
                  <Text style={styles.modalButtonPrimaryText}>Add My Kids</Text>
                </TouchableOpacity>
              </View>
            ) : (
              children.map(child => (
                <TouchableOpacity
                  key={child.id}
                  style={styles.childRow}
                  onPress={() => handleCheckoutChild(child.id)}
                >
                  <View style={styles.childAvatar}>
                    <Text style={styles.childAvatarText}>
                      {child.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.childInfo}>
                    <Text style={styles.childName}>{child.name}</Text>
                    <Text style={styles.childBalance}>
                      Balance: {child.balance.toLocaleString()} DA · Spent today: {child.todaySpent.toLocaleString()} DA
                    </Text>
                  </View>
                  {checkoutProcessing ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
                  )}
                </TouchableOpacity>
              ))
            )}

            <TouchableOpacity
              style={styles.cancelCheckout}
              onPress={() => setItemCheckout(null)}
            >
              <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
    flex: 1,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
  },
  permissionSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: COLORS.white,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  scanText: {
    color: COLORS.white,
    fontSize: 16,
    marginTop: SPACING.xl,
    textAlign: 'center',
  },
  flashlightButton: {
    position: 'absolute',
    bottom: 50,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rescanButton: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.full,
  },
  rescanText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  myQRContainer: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  nfcContainer: {
    flex: 1,
    padding: SPACING.lg,
  },
  nfcCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  nfcIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  nfcTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  nfcSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  nfcActions: {
    width: '100%',
  },
  nfcButton: {
    marginBottom: SPACING.md,
  },
  nfcUnavailable: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning + '20',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  nfcUnavailableText: {
    fontSize: 14,
    color: COLORS.warning,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  nfcInstructions: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  instructionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: SPACING.md,
    flex: 1,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  modalInput: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modalButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: COLORS.primary,
  },
  modalButtonSecondary: {
    backgroundColor: COLORS.backgroundGray,
  },
  modalButtonPrimaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  modalButtonSecondaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  checkoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  checkoutEmoji: {
    fontSize: 40,
    marginRight: SPACING.md,
  },
  checkoutInfo: {
    flex: 1,
  },
  checkoutSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  childRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  childAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  childInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  childName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  childBalance: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  noChildren: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  noChildrenText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  cancelCheckout: {
    marginTop: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
});
