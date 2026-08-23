import React, { useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { useOfflineSync } from './src/hooks/useOfflineSync';
import api, { generateIntentKey } from './src/services/api';

function OfflineBridge() {
  const processAction = useCallback(async ({ action, data }: { action: string; data: any }) => {
    switch (action) {
      case 'transfer':
        // Reuse the same idempotency key so the server can dedupe safely
        await api.transfer(data.toHandle, data.amount, data.note, data.idempotencyKey);
        return true;
      case 'topup':
        await api.topUp(data.amount, data.source, data.idempotencyKey);
        return true;
      default:
        return false;
    }
  }, []);

  useOfflineSync(processAction);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <AppProvider>
          <OfflineBridge />
          <StatusBar style="dark" />
          <AppNavigator />
        </AppProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
