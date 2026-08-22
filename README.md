# AlgPay - Algerian P2P Payment App

A complete React Native payment application built with Expo, featuring QR code payments, NFC capability, and a full suite of financial features.

## Features

### Core Payment Features
- **P2P Transfers**: Send/receive money instantly between contacts
- **Split Bills**: Create group charges and track who paid
- **QR Code Payments**: Scan-to-pay at merchants, generate personal QR codes
- **NFC Payments**: Tap-to-pay using NFC technology
- **Social Feed**: See payment activity from friends (amounts hidden by default)

### Wallet Features
- **Top-Up**: Add funds from linked bank accounts
- **Cash Out**: Transfer to bank accounts
- **Transaction History**: Complete payment history with filters

### Virtual Cards
- **Create Cards**: Generate virtual cards for online payments
- **Freeze/Unfreeze**: Instantly disable/enable cards
- **Card Management**: View card details, set spending limits

### Bill Payments
- **Utility Bills**: Pay Sonelgaz, SEAAL, Sonatrach
- **Phone Credit**: Top up Ooredoo, Djezzy
- **Internet**: Pay internet bills
- **TV Subscriptions**: Canal+ and other services

### Recurring Payments
- **Auto-Pay**: Set up automatic payments (daily/weekly/monthly)
- **Manage**: View, pause, or cancel recurring payments
- **Reminders**: Get notified before payments process

### Rewards & Cashback
- **Cashback**: Earn 1% on every transaction
- **Points**: Earn points for using the app
- **Rewards**: Redeem rewards for wallet balance

### Merchant Features
- **Merchant Dashboard**: View sales analytics
- **QR Display**: Show merchant QR for customer payments
- **Invoices**: Generate invoices (coming soon)

### Analytics
- **Spending Charts**: Visual breakdown by category
- **Monthly Reports**: Compare spending over time
- **Insights**: Get personalized spending insights

### Security
- **PIN Authentication**: 4-digit PIN for transaction confirmation
- **Biometric Lock**: Face ID / Fingerprint authentication
- **Device Management**: View and manage trusted devices
- **Transaction Limits**: Set daily/monthly limits

### Communication
- **In-App Chat**: Message about specific transactions
- **Quick Replies**: Pre-defined responses
- **Notifications**: Real-time alerts for all activities

### Localization
- **Arabic (RTL)**: Full right-to-left layout support
- **French**: Secondary language option
- **Currency**: Algerian Dinar (DZD) formatting

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation 7
- **State Management**: React Context API
- **Camera**: Expo Camera for QR scanning
- **QR Generation**: react-native-qrcode-svg
- **NFC**: react-native-nfc-manager
- **Biometrics**: expo-local-authentication
- **Storage**: AsyncStorage for local persistence
- **Haptics**: expo-haptics for feedback

## Project Structure

```
AlgPay/
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── ActivityItem.tsx
│   │   ├── Avatar.tsx
│   │   ├── BalanceCard.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── ContactItem.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── Input.tsx
│   │   ├── NotificationItem.tsx
│   │   ├── PINInput.tsx
│   │   ├── QRCodeDisplay.tsx
│   │   ├── SplitBillItem.tsx
│   │   └── TabBar.tsx
│   ├── context/         # React Context providers
│   │   └── AppContext.tsx
│   ├── navigation/      # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── screens/         # Screen components
│   │   ├── AnalyticsScreen.tsx
│   │   ├── BillsScreen.tsx
│   │   ├── CardsScreen.tsx
│   │   ├── ChatScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── LimitsScreen.tsx
│   │   ├── MerchantDashboard.tsx
│   │   ├── NotificationsScreen.tsx
│   │   ├── OnboardingScreen.tsx
│   │   ├── PayScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RecurringScreen.tsx
│   │   ├── RewardsScreen.tsx
│   │   ├── ScanScreen.tsx
│   │   ├── TransactionDetailScreen.tsx
│   │   └── WalletScreen.tsx
│   ├── services/        # Business logic services
│   │   ├── auth.ts
│   │   ├── nfc.ts
│   │   ├── notification.ts
│   │   ├── offline.ts
│   │   ├── payment.ts
│   │   ├── qr.ts
│   │   └── receipt.ts
│   ├── theme/           # Design tokens and constants
│   │   └── index.ts
│   └── utils/           # Utility functions
│       └── format.ts
├── assets/              # Static assets
├── App.tsx              # Root component
├── index.ts             # Entry point
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your mobile device

### Installation

1. Clone the repository:
```bash
cd AlgPay
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Scan the QR code with Expo Go (Android) or Camera (iOS)

### Demo Credentials

For testing, use:
- **OTP**: `123456`
- **PIN**: Any 4 digits

## Screen Flow

1. **Onboarding**: Language selection → Phone verification → PIN setup
2. **Home**: Balance card, quick actions, feature cards, activity feed
3. **Pay**: Send/Request/Split tabs with contact picker
4. **Scan**: QR scanner, My QR display, NFC payment
5. **Wallet**: Balance management, linked accounts, history
6. **Analytics**: Spending charts, category breakdown, insights
7. **Cards**: Virtual card management
8. **Rewards**: Cashback, points, redemption
9. **Bills**: Utility bill payments
10. **Recurring**: Automatic payment management
11. **Merchant**: Business dashboard
12. **Limits**: Transaction limit settings
13. **Chat**: In-app messaging about transactions
14. **Profile**: Settings, security, language preferences

## Design System

### Colors
- Primary: `#7C3AED` (Purple)
- Background: `#FFFFFF` (White)
- Text: `#1A1A1A` (Near-black)

### Typography
- Font Family: System default
- Amount Display: Tabular numerals for alignment

### Spacing
- Base unit: 4px
- Common values: 8, 16, 24, 32, 48

## Key Features

### QR Code Integration
- **Scan Tab**: Camera viewfinder for scanning merchant/user QR codes
- **My QR Tab**: Display personal QR code for others to scan
- QR data includes type, handle, amount, and timestamp

### NFC Integration
- Read payment data from NFC tags
- Write payment data to NFC tags
- Peer-to-peer NFC transfers

### Offline Support
- Cache balance and transactions
- Queue actions for when offline
- Sync when connection is restored

### Receipt Generation
- Generate receipts for all transactions
- Export as text or HTML
- CSV export for transaction history

## Security Features

- PIN verification with attempt limiting (3 max)
- 30-minute lockout after failed attempts
- Biometric authentication option
- Secure storage for credentials
- Transaction limits (daily/monthly/single)

## Future Enhancements

- [ ] Backend API integration
- [ ] Real payment gateway
- [ ] Push notifications (FCM/APNs)
- [ ] Multi-currency support
- [ ] International transfers
- [ ] Credit scoring
- [ ] Micro-investments
- [ ] Bill splitting with photos
- [ ] Receipt scanning
- [ ] Budget planning tools

## License

This is a demo/prototype application.
