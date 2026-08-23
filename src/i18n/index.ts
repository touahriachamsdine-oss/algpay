export type Lang = 'ar' | 'fr';

const ar = {
  // Common
  cancel: 'إلغاء',
  ok: 'حسناً',
  continue: 'متابعة',
  send: 'إرسال',
  request: 'طلب',
  done: 'تم',

  // Greetings
  goodMorning: 'صباح الخير',
  goodAfternoon: 'مساء الخير' /* afternoon & evening share the greeting in DZ usage */,
  goodEvening: 'مساء الخير',

  // Home
  walletBalance: 'رصيد المحفظة',
  topUp: 'إيداع',
  cashOut: 'سحب',
  recentActivity: 'النشاط الأخير',
  seeAll: 'الكل',
  noTransactions: 'لا توجد معاملات بعد',
  sendToGetStarted: 'أرسل المال للبدء',
  payBills: 'دفع الفواتير',
  recurring: 'مدفوعات دورية',
  cards: 'بطاقات',
  rewards: 'المكافآت',
  analytics: 'الإحصائيات',
  inviteFriends: 'ادعُ أصدقاءك',
  inviteSubtitle: 'احصل على 500 دج عن كل صديق ينضم',

  // Pay
  searchHandle: 'ابحث بالاسم أو @المعرف',
  amount: 'المبلغ',
  addNoteOptional: 'أضف ملاحظة (اختياري)',
  whatsThisFor: 'ما الغرض؟',
  sentSuccess: 'تم الإرسال بنجاح',
  insufficientBalance: 'الرصيد غير كافٍ',
  selectContact: 'اختر جهة اتصال',
  enterValidAmount: 'أدخل مبلغاً صحيحاً',

  // Scan
  scanPay: 'امسح وادفع',
  scanQR: 'مسح رمز QR',
  myQR: 'رمزي',
  nfcPayment: 'دفع NFC',
  positionQR: 'ضع رمز QR داخل الإطار',
  cameraPermission: 'يجب السماح بالكاميرا لمسح الرموز',
  grantPermission: 'منح الإذن',
  scanToPay: 'امسح للدفع',

  // Wallet
  linkedAccounts: 'الحسابات المرتبطة',
  transactionHistory: 'سجل المعاملات',
  defaultAccount: 'افتراضي',

  // Bills
  selectProvider: 'اختر مزود الخدمة',
  accountNumber: 'رقم الحساب',
  availableBalance: 'الرصيد المتاح',

  // Security
  enterPIN: 'أدخل رمز PIN',
  pinSubtitle: 'أدخل الرمز للتأكيد',
  signOut: 'تسجيل الخروج',
  signOutConfirm: 'هل أنت متأكد من تسجيل الخروج؟',

  // Errors
  error: 'خطأ',
  success: 'نجاح',
};

const fr: typeof ar = {
  cancel: 'Annuler',
  ok: "D'accord",
  continue: 'Continuer',
  send: 'Envoyer',
  request: 'Demander',
  done: 'Terminé',

  goodMorning: 'Bonjour',
  goodAfternoon: 'Bon après-midi',
  goodEvening: 'Bonsoir',

  walletBalance: 'SOLDE DU PORTEFEUILLE',
  topUp: 'Recharger',
  cashOut: 'Retirer',
  recentActivity: 'Activité récente',
  seeAll: 'Tout voir',
  noTransactions: 'Aucune transaction',
  sendToGetStarted: 'Envoyez de l’argent pour commencer',
  payBills: 'Payer factures',
  recurring: 'Récurrent',
  cards: 'Cartes',
  rewards: 'Récompenses',
  analytics: 'Statistiques',
  inviteFriends: 'Invitez vos amis',
  inviteSubtitle: 'Gagnez 500 DA par ami inscrit',

  searchHandle: 'Rechercher par nom ou @pseudo',
  amount: 'Montant',
  addNoteOptional: 'Ajouter une note (optionnel)',
  whatsThisFor: 'C’est pour quoi ?',
  sentSuccess: 'Envoi réussi',
  insufficientBalance: 'Solde insuffisant',
  selectContact: 'Choisir un contact',
  enterValidAmount: 'Entrez un montant valide',

  scanPay: 'Scanner & Payer',
  scanQR: 'Scanner QR',
  myQR: 'Mon QR',
  nfcPayment: 'Paiement NFC',
  positionQR: 'Positionnez le code QR dans le cadre',
  cameraPermission: 'Autorisez la caméra pour scanner les codes',
  grantPermission: 'Autoriser',
  scanToPay: 'Scannez pour payer',

  linkedAccounts: 'Comptes liés',
  transactionHistory: 'Historique',
  defaultAccount: 'Défaut',

  selectProvider: 'Choisir un fournisseur',
  accountNumber: 'Numéro de compte',
  availableBalance: 'Solde disponible',

  enterPIN: 'Entrez le code PIN',
  pinSubtitle: 'Entrez le code pour confirmer',
  signOut: 'Se déconnecter',
  signOutConfirm: 'Confirmer la déconnexion ?',

  error: 'Erreur',
  success: 'Succès',
};

export const translations: Record<Lang, typeof ar> = { ar, fr };

export type TranslationKey = keyof typeof ar;

export const getT = (lang: Lang) => (key: TranslationKey): string =>
  translations[lang][key] ?? translations.fr[key] ?? key;
