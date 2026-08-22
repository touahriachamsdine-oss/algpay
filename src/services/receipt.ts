import { Transaction } from '../context/AppContext';
import { formatAmountWithDot, formatDate, formatTime, generateTransactionId } from '../utils/format';

export interface Receipt {
  id: string;
  transactionId: string;
  date: Date;
  from: string;
  to: string;
  amount: number;
  fee: number;
  total: number;
  note?: string;
  emoji?: string;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod: string;
  reference: string;
}

class ReceiptService {
  generateReceipt(transaction: Transaction): Receipt {
    return {
      id: `RCP-${Date.now()}`,
      transactionId: transaction.id,
      date: transaction.date,
      from: `${transaction.from.name} (${transaction.from.handle})`,
      to: `${transaction.to.name} (${transaction.to.handle})`,
      amount: transaction.amount,
      fee: 0,
      total: transaction.amount,
      note: transaction.note,
      emoji: transaction.emoji,
      status: transaction.status as any,
      paymentMethod: 'AlgPay Wallet',
      reference: generateTransactionId(),
    };
  }

  formatReceiptAsText(receipt: Receipt): string {
    return `
╔══════════════════════════════════════╗
║           ALGPAY RECEIPT             ║
╚══════════════════════════════════════╝

Reference: ${receipt.reference}
Date: ${formatDate(receipt.date)} ${formatTime(receipt.date)}
Status: ${receipt.status.toUpperCase()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FROM: ${receipt.from}
TO:   ${receipt.to}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Amount:  ${formatAmountWithDot(receipt.amount)} DA
Fee:     ${formatAmountWithDot(receipt.fee)} DA
Total:   ${formatAmountWithDot(receipt.total)} DA

${receipt.emoji ? `Note: ${receipt.emoji} ${receipt.note || ''}` : receipt.note ? `Note: ${receipt.note}` : ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Payment Method: ${receipt.paymentMethod}
Transaction ID: ${receipt.transactionId}

Thank you for using AlgPay!
    `.trim();
  }

  generateCSV(transactions: Transaction[]): string {
    const headers = 'Date,Type,From,To,Amount,Note,Status,Reference\n';
    const rows = transactions.map(t => {
      return `${formatDate(t.date)},${t.type},"${t.from.name}","${t.to.name}",${t.amount},"${t.note || ''}",${t.status},${t.id}`;
    }).join('\n');
    return headers + rows;
  }

  generateReceiptHTML(receipt: Receipt): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; }
    .header { text-align: center; border-bottom: 2px solid #7C3AED; padding-bottom: 20px; }
    .logo { font-size: 28px; font-weight: bold; color: #7C3AED; }
    .details { margin: 20px 0; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; }
    .label { color: #666; }
    .value { font-weight: bold; }
    .amount { font-size: 24px; color: #7C3AED; text-align: center; margin: 20px 0; }
    .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">AlgPay</div>
    <p>Payment Receipt</p>
  </div>
  
  <div class="details">
    <div class="row">
      <span class="label">Reference</span>
      <span class="value">${receipt.reference}</span>
    </div>
    <div class="row">
      <span class="label">Date</span>
      <span class="value">${formatDate(receipt.date)} ${formatTime(receipt.date)}</span>
    </div>
    <div class="row">
      <span class="label">Status</span>
      <span class="value">${receipt.status.toUpperCase()}</span>
    </div>
  </div>
  
  <div class="amount">
    ${formatAmountWithDot(receipt.amount)} DA
  </div>
  
  <div class="details">
    <div class="row">
      <span class="label">From</span>
      <span class="value">${receipt.from}</span>
    </div>
    <div class="row">
      <span class="label">To</span>
      <span class="value">${receipt.to}</span>
    </div>
    ${receipt.note ? `
    <div class="row">
      <span class="label">Note</span>
      <span class="value">${receipt.emoji || ''} ${receipt.note}</span>
    </div>
    ` : ''}
  </div>
  
  <div class="footer">
    <p>Thank you for using AlgPay</p>
    <p>This is a computer-generated receipt.</p>
  </div>
</body>
</html>
    `.trim();
  }
}

export default new ReceiptService();
