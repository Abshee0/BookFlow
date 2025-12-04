import { storage } from './storage';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'check' | 'credit_card' | 'mobile_money' | 'other';

export interface Payment {
  id: string;
  paymentNumber: string;
  invoiceId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'payments';

const generatePaymentNumber = (existingPayments: Payment[]): string => {
  const year = new Date().getFullYear();
  const count = existingPayments.filter(payment => 
    payment.paymentNumber.startsWith(`PAY-${year}`)
  ).length + 1;
  return `PAY-${year}-${String(count).padStart(4, '0')}`;
};

export const paymentsService = {
  getAll(): Payment[] {
    return storage.get<Payment[]>(STORAGE_KEY) || [];
  },

  getById(id: string): Payment | null {
    const payments = this.getAll();
    return payments.find(p => p.id === id) || null;
  },

  getByInvoice(invoiceId: string): Payment[] {
    const payments = this.getAll();
    return payments.filter(p => p.invoiceId === invoiceId);
  },

  getTotalPaidForInvoice(invoiceId: string): number {
    const payments = this.getByInvoice(invoiceId);
    return payments.reduce((sum, p) => sum + p.amount, 0);
  },

  create(paymentData: Omit<Payment, 'id' | 'paymentNumber' | 'createdAt' | 'updatedAt'>): Payment {
    const payments = this.getAll();
    const now = new Date().toISOString();
    
    const newPayment: Payment = {
      ...paymentData,
      id: Date.now().toString(),
      paymentNumber: generatePaymentNumber(payments),
      createdAt: now,
      updatedAt: now,
    };

    payments.push(newPayment);
    storage.set(STORAGE_KEY, payments);
    return newPayment;
  },

  update(id: string, paymentData: Partial<Payment>): Payment | null {
    const payments = this.getAll();
    const index = payments.findIndex(p => p.id === id);
    
    if (index === -1) return null;

    const updatedPayment: Payment = {
      ...payments[index],
      ...paymentData,
      id: payments[index].id,
      paymentNumber: payments[index].paymentNumber,
      createdAt: payments[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    payments[index] = updatedPayment;
    storage.set(STORAGE_KEY, payments);
    return updatedPayment;
  },

  delete(id: string): boolean {
    const payments = this.getAll();
    const filtered = payments.filter(p => p.id !== id);
    
    if (filtered.length === payments.length) return false;
    
    storage.set(STORAGE_KEY, filtered);
    return true;
  }
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  cash: 'Cash',
  bank_transfer: 'Bank Transfer',
  check: 'Check',
  credit_card: 'Credit Card',
  mobile_money: 'Mobile Money',
  other: 'Other',
};
