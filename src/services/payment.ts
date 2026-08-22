import { User, Transaction } from '../context/AppContext';
import { formatAmountWithDot, generateTransactionId, TRANSACTION_LIMITS } from '../utils/format';

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

class PaymentService {
  private dailyTotal = 0;
  private monthlyTotal = 0;

  async processP2PTransfer(
    from: User,
    to: User,
    amount: number,
    note?: string,
    emoji?: string
  ): Promise<PaymentResult> {
    const validation = this.validateTransaction(from, amount);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    await this.simulateProcessing();

    this.dailyTotal += amount;
    this.monthlyTotal += amount;

    const transactionId = generateTransactionId();

    return {
      success: true,
      transactionId,
    };
  }

  async processQRPayment(
    payer: User,
    merchantId: string,
    amount: number,
    merchantName?: string
  ): Promise<PaymentResult> {
    const validation = this.validateTransaction(payer, amount);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    await this.simulateProcessing();

    this.dailyTotal += amount;
    this.monthlyTotal += amount;

    const transactionId = generateTransactionId();

    return {
      success: true,
      transactionId,
    };
  }

  async processNFCPayment(
    payer: User,
    recipientHandle: string,
    amount: number,
    note?: string
  ): Promise<PaymentResult> {
    const validation = this.validateTransaction(payer, amount);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    await this.simulateProcessing();

    this.dailyTotal += amount;
    this.monthlyTotal += amount;

    const transactionId = generateTransactionId();

    return {
      success: true,
      transactionId,
    };
  }

  async processRequest(
    requester: User,
    debtor: User,
    amount: number
  ): Promise<PaymentResult> {
    if (amount <= 0) {
      return { success: false, error: 'Invalid amount' };
    }

    if (amount > TRANSACTION_LIMITS.single) {
      return { success: false, error: 'Request exceeds single transaction limit' };
    }

    await this.simulateProcessing();

    const transactionId = generateTransactionId();

    return {
      success: true,
      transactionId,
    };
  }

  async processSplitBill(
    creator: User,
    participants: User[],
    totalAmount: number,
    description: string
  ): Promise<PaymentResult> {
    if (totalAmount <= 0) {
      return { success: false, error: 'Invalid amount' };
    }

    if (participants.length === 0) {
      return { success: false, error: 'No participants selected' };
    }

    await this.simulateProcessing();

    const transactionId = generateTransactionId();

    return {
      success: true,
      transactionId,
    };
  }

  async processTopUp(user: User, amount: number, source: string): Promise<PaymentResult> {
    if (amount <= 0) {
      return { success: false, error: 'Invalid amount' };
    }

    await this.simulateProcessing();

    const transactionId = generateTransactionId();

    return {
      success: true,
      transactionId,
    };
  }

  async processCashOut(user: User, amount: number, destination: string): Promise<PaymentResult> {
    if (amount <= 0) {
      return { success: false, error: 'Invalid amount' };
    }

    if (amount > user.balance) {
      return { success: false, error: 'Insufficient balance' };
    }

    await this.simulateProcessing();

    const transactionId = generateTransactionId();

    return {
      success: true,
      transactionId,
    };
  }

  private validateTransaction(user: User, amount: number): { valid: boolean; error?: string } {
    if (amount <= 0) {
      return { valid: false, error: 'Amount must be greater than 0' };
    }

    if (amount > user.balance) {
      return { valid: false, error: 'Insufficient balance' };
    }

    if (amount > TRANSACTION_LIMITS.single) {
      return { valid: false, error: 'Exceeds single transaction limit (20.000 DA)' };
    }

    if (this.dailyTotal + amount > TRANSACTION_LIMITS.daily) {
      return { valid: false, error: 'Exceeds daily limit (50.000 DA)' };
    }

    return { valid: true };
  }

  private async simulateProcessing(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 1500));
  }

  getDailyRemaining(): number {
    return TRANSACTION_LIMITS.daily - this.dailyTotal;
  }

  getMonthlyRemaining(): number {
    return TRANSACTION_LIMITS.monthly - this.monthlyTotal;
  }

  resetDaily(): void {
    this.dailyTotal = 0;
  }

  resetMonthly(): void {
    this.monthlyTotal = 0;
  }
}

export default new PaymentService();
