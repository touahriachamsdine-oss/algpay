import { I18nManager } from 'react-native';
import { Lang, getT } from './index';

/**
 * RTL lifecycle. Call `applyLanguage` at app start and on language change.
 * A full restart is required for layout mirroring to apply cleanly —
 * Expo updates (expo-updates) handle this gracefully in production.
 */
export function isRTL(lang: Lang): boolean {
  return lang === 'ar';
}

export function applyLanguage(lang: Lang): void {
  const shouldForceRTL = isRTL(lang);
  if (I18nManager.isRTL !== shouldForceRTL) {
    I18nManager.allowRTL(shouldForceRTL);
    I18nManager.forceRTL(shouldForceRTL);
    I18nManager.swapLeftAndRightInRTL(shouldForceRTL);
    return; // caller should trigger a soft reload
  }
  I18nManager.allowRTL(shouldForceRTL);
}

/** Helper for components: logical direction based on language. */
export function useDir(lang: Lang) {
  const rtl = isRTL(lang);
  return {
    rtl,
    rowDirection: rtl ? ('row-reverse' as const) : ('row' as const),
    textAlign: rtl ? ('right' as const) : ('left' as const),
    t: getT(lang),
  };
}
