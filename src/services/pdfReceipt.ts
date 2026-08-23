import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { formatAmountWithDot } from '../utils/format';

export interface ReceiptData {
  reference: string;
  date: Date;
  fromName: string;
  fromHandle: string;
  toName: string;
  toHandle: string;
  amount: number;
  note?: string;
  emoji?: string;
  status: 'completed' | 'pending' | 'failed';
}

function buildHTML(r: ReceiptData): string {
  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { font-family: -apple-system, 'Segoe UI', Arial, sans-serif; padding: 32px; color: #1A1A1A; }
  .brand { color: #7C3AED; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
  .sub { color: #6B6B6B; margin-top: 4px; }
  hr { border: none; border-top: 2px solid #F5F1FE; margin: 20px 0; }
  .row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
  .label { color: #6B6B6B; }
  .amount { font-size: 40px; font-weight: 800; color: #7C3AED; text-align: center; margin: 24px 0; font-variant-numeric: tabular-nums; }
  .status { display: inline-block; background: #F5F1FE; color: #7C3AED; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .footer { text-align: center; color: #9CA3AF; font-size: 11px; margin-top: 32px; }
</style>
</head>
<body>
  <div class="brand">AlgPay</div>
  <div class="sub">Reçu de paiement · إيصال دفع</div>

  <div class="amount">${formatAmountWithDot(r.amount)} DA</div>
  <div style="text-align:center"><span class="status">${r.status.toUpperCase()}</span></div>

  <hr/>
  <div class="row"><span class="label">De / من</span><b>${r.fromName} (${r.fromHandle})</b></div>
  <div class="row"><span class="label">À / إلى</span><b>${r.toName} (${r.toHandle})</b></div>
  ${r.note ? `<div class="row"><span class="label">Note</span><b>${r.emoji || ''} ${r.note}</b></div>` : ''}
  <div class="row"><span class="label">Référence</span><b>${r.reference}</b></div>
  <div class="row"><span class="label">Date</span><b>${r.date.toLocaleString('fr-DZ')}</b></div>

  <div class="footer">Merci d'utiliser AlgPay · شكراً لاستخدامكم ألج باي<br/>Document généré électroniquement</div>
</body>
</html>`;
}

class PdfReceiptService {
  /**
   * Generates a branded PDF and opens the platform share sheet.
   * Returns the file URI on success.
   */
  async generateAndShare(receipt: ReceiptData): Promise<{ uri?: string; error?: string }> {
    try {
      const { uri } = await Print.printToFileAsync({
        html: buildHTML(receipt),
        base64: false,
      });

      if (Platform.OS === 'web') {
        // On web, printToFileAsync triggers the browser print dialog instead
        await Print.printAsync({ html: buildHTML(receipt) });
        return {};
      }

      if (!(await Sharing.isAvailableAsync())) {
        return { uri };
      }

      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `AlgPay Receipt ${receipt.reference}`,
        UTI: 'com.adobe.pdf',
      });

      return { uri };
    } catch (error) {
      console.error('PDF generation failed:', error);
      return { error: 'Could not generate receipt PDF' };
    }
  }
}

export default new PdfReceiptService();
