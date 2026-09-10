import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../theme';

import { HomeScreen } from '../screens/HomeScreen';
import { PayScreen } from '../screens/PayScreen';
import { ScanScreen } from '../screens/ScanScreen';
import { WalletScreen } from '../screens/WalletScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { TransactionDetailScreen } from '../screens/TransactionDetailScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { CardsScreen } from '../screens/CardsScreen';
import { RewardsScreen } from '../screens/RewardsScreen';
import { BillsScreen } from '../screens/BillsScreen';
import { RecurringScreen } from '../screens/RecurringScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { MerchantDashboard } from '../screens/MerchantDashboard';
import { LimitsScreen } from '../screens/LimitsScreen';
import { ParentDashboardScreen } from '../screens/ParentDashboardScreen';
import { ChildProfileScreen } from '../screens/ChildProfileScreen';
import { StoreInventoryScreen } from '../screens/StoreInventoryScreen';
import { ItemDetailScreen } from '../screens/ItemDetailScreen';
import { useApp } from '../context/AppContext';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TabIcon: React.FC<{
  name: string;
  focused: boolean;
  color: string;
  badge?: number;
}> = ({ name, focused, color, badge }) => (
  <View style={styles.tabIconContainer}>
    <Ionicons name={name as any} size={24} color={color} />
    {badge && badge > 0 ? (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>
    ) : null}
  </View>
);

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color }) => {
        let iconName: string;

        switch (route.name) {
          case 'Home':
            iconName = focused ? 'home' : 'home-outline';
            break;
          case 'Pay':
            iconName = focused ? 'send' : 'send-outline';
            break;
          case 'Scan':
            iconName = focused ? 'scan' : 'scan-outline';
            break;
          case 'Wallet':
            iconName = focused ? 'wallet' : 'wallet-outline';
            break;
          case 'Profile':
            iconName = focused ? 'person' : 'person-outline';
            break;
          default:
            iconName = 'ellipse';
        }

        return <TabIcon name={iconName} focused={focused} color={color} />;
      },
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textTertiary,
      tabBarStyle: styles.tabBar,
      tabBarLabelStyle: styles.tabBarLabel,
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Pay" component={PayScreen} />
    <Tab.Screen
      name="Scan"
      component={ScanScreen}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <View style={[styles.scanButton, focused && styles.scanButtonActive]}>
            <Ionicons name="scan" size={28} color={COLORS.white} />
          </View>
        ),
        tabBarLabel: () => null,
      }}
    />
    <Tab.Screen name="Wallet" component={WalletScreen} />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} color={color} badge={2} />
        ),
      }}
    />
  </Tab.Navigator>
);

export const AppNavigator = () => {
  const { isAuthenticated } = useApp();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
            <Stack.Screen name="Analytics" component={AnalyticsScreen} />
            <Stack.Screen name="Cards" component={CardsScreen} />
            <Stack.Screen name="Rewards" component={RewardsScreen} />
            <Stack.Screen name="Bills" component={BillsScreen} />
            <Stack.Screen name="Recurring" component={RecurringScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="Merchant" component={MerchantDashboard} />
            <Stack.Screen name="Limits" component={LimitsScreen} />
            <Stack.Screen name="ParentDashboard" component={ParentDashboardScreen} />
            <Stack.Screen name="ChildProfile" component={ChildProfileScreen} />
            <Stack.Screen name="StoreInventory" component={StoreInventoryScreen} />
            <Stack.Screen name="ItemDetail" component={ItemDetailScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: SPACING.lg,
    left: SPACING.lg,
    right: SPACING.lg,
    height: 64,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    paddingBottom: 0,
    paddingTop: SPACING.sm,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  tabIconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  scanButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  scanButtonActive: {
    transform: [{ scale: 1.05 }],
  },
});
