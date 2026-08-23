import { useEffect, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import offlineStorage from '../services/offline';

/**
 * Watches connectivity and drains queued offline actions when back online.
 * Mount once near the app root.
 */
export function useOfflineSync(
  processAction: (action: { action: string; data: any }) => Promise<boolean>
) {
  const processorRef = useRef(processAction);
  processorRef.current = processAction;

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const online = !!state.isConnected && state.isInternetReachable !== false;
      offlineStorage.setOnlineStatus(online);

      if (online) {
        void (async () => {
          await offlineStorage.processOfflineQueue(async item => {
            try {
              return await processorRef.current({
                action: item.action,
                data: item.data,
              });
            } catch {
              return false; // keep for retry
            }
          });
          await offlineStorage.updateLastSync();
        })();
      }
    });

    return () => unsubscribe();
  }, []);
}
