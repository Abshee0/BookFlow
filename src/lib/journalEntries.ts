import { storage } from './storage';
import { chartOfAccountsService } from './chartOfAccounts';

export type JournalEntryType = 
  | 'invoice_created'
  | 'invoice_paid'
  | 'expense_recorded'
  | 'depreciation'
  | 'payroll'
  | 'manual';

export interface JournalLine {
  id: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  description?: string;
}

export interface JournalEntry {
  id: string;
  entryNumber: string;
  date: string;
  type: JournalEntryType;
  description: string;
  lines: JournalLine[];
  referenceId?: string; // ID of related invoice, expense, etc.
  referenceType?: string; // 'invoice', 'expense', 'payroll', etc.
  posted: boolean;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'journal_entries';

const generateEntryNumber = (existingEntries: JournalEntry[]): string => {
  const year = new Date().getFullYear();
  const count = existingEntries.filter(entry => 
    entry.entryNumber.startsWith(`JE-${year}`)
  ).length + 1;
  return `JE-${year}-${String(count).padStart(4, '0')}`;
};

export const journalEntriesService = {
  getAll(): JournalEntry[] {
    return storage.get<JournalEntry[]>(STORAGE_KEY) || [];
  },

  getById(id: string): JournalEntry | null {
    const entries = this.getAll();
    return entries.find(e => e.id === id) || null;
  },

  getByReference(referenceId: string, referenceType: string): JournalEntry[] {
    const entries = this.getAll();
    return entries.filter(e => 
      e.referenceId === referenceId && e.referenceType === referenceType
    );
  },

  getByDateRange(startDate: string, endDate: string): JournalEntry[] {
    const entries = this.getAll();
    return entries.filter(e => e.date >= startDate && e.date <= endDate);
  },

  create(entryData: Omit<JournalEntry, 'id' | 'entryNumber' | 'createdAt' | 'updatedAt'>): JournalEntry {
    const entries = this.getAll();
    const now = new Date().toISOString();
    
    // Validate that debits equal credits
    const totalDebits = entryData.lines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredits = entryData.lines.reduce((sum, line) => sum + line.credit, 0);
    
    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      throw new Error('Debits must equal credits');
    }

    const newEntry: JournalEntry = {
      ...entryData,
      id: Date.now().toString(),
      entryNumber: generateEntryNumber(entries),
      createdAt: now,
      updatedAt: now,
    };

    entries.push(newEntry);
    storage.set(STORAGE_KEY, entries);

    // Post to accounts if marked as posted
    if (newEntry.posted) {
      this.postToAccounts(newEntry);
    }

    return newEntry;
  },

  update(id: string, entryData: Partial<JournalEntry>): JournalEntry | null {
    const entries = this.getAll();
    const index = entries.findIndex(e => e.id === id);
    
    if (index === -1) return null;

    // If already posted, don't allow updates
    if (entries[index].posted) {
      throw new Error('Cannot update posted journal entry');
    }

    const updatedEntry: JournalEntry = {
      ...entries[index],
      ...entryData,
      id: entries[index].id,
      entryNumber: entries[index].entryNumber,
      createdAt: entries[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    entries[index] = updatedEntry;
    storage.set(STORAGE_KEY, entries);
    return updatedEntry;
  },

  post(id: string): JournalEntry | null {
    const entry = this.getById(id);
    if (!entry) return null;

    if (entry.posted) {
      throw new Error('Journal entry already posted');
    }

    const updatedEntry = this.update(id, { posted: true });
    if (updatedEntry) {
      this.postToAccounts(updatedEntry);
    }
    return updatedEntry;
  },

  postToAccounts(entry: JournalEntry): void {
    entry.lines.forEach(line => {
      const netAmount = line.debit - line.credit;
      chartOfAccountsService.updateBalance(line.accountId, netAmount);
    });
  },

  delete(id: string): boolean {
    const entries = this.getAll();
    const entry = entries.find(e => e.id === id);
    
    if (!entry) return false;
    if (entry.posted) {
      throw new Error('Cannot delete posted journal entry');
    }
    
    const filtered = entries.filter(e => e.id !== id);
    storage.set(STORAGE_KEY, filtered);
    return true;
  },

  // Helper to create automatic journal entries
  createInvoiceEntry(invoiceId: string, clientName: string, total: number, date: string): JournalEntry {
    const arAccount = chartOfAccountsService.getByCode('1200'); // Accounts Receivable
    const revenueAccount = chartOfAccountsService.getByCode('4100'); // Service Revenue

    if (!arAccount || !revenueAccount) {
      throw new Error('Required accounts not found');
    }

    return this.create({
      date,
      type: 'invoice_created',
      description: `Invoice for ${clientName}`,
      lines: [
        {
          id: '1',
          accountId: arAccount.id,
          accountCode: arAccount.code,
          accountName: arAccount.name,
          debit: total,
          credit: 0,
          description: `Accounts Receivable - ${clientName}`,
        },
        {
          id: '2',
          accountId: revenueAccount.id,
          accountCode: revenueAccount.code,
          accountName: revenueAccount.name,
          debit: 0,
          credit: total,
          description: 'Service Revenue',
        },
      ],
      referenceId: invoiceId,
      referenceType: 'invoice',
      posted: true,
    });
  },

  createPaymentEntry(invoiceId: string, clientName: string, amount: number, date: string, paymentMethod: string): JournalEntry {
    const cashAccount = chartOfAccountsService.getByCode(paymentMethod === 'cash' ? '1000' : '1100');
    const arAccount = chartOfAccountsService.getByCode('1200');

    if (!cashAccount || !arAccount) {
      throw new Error('Required accounts not found');
    }

    return this.create({
      date,
      type: 'invoice_paid',
      description: `Payment received from ${clientName}`,
      lines: [
        {
          id: '1',
          accountId: cashAccount.id,
          accountCode: cashAccount.code,
          accountName: cashAccount.name,
          debit: amount,
          credit: 0,
          description: `Payment via ${paymentMethod}`,
        },
        {
          id: '2',
          accountId: arAccount.id,
          accountCode: arAccount.code,
          accountName: arAccount.name,
          debit: 0,
          credit: amount,
          description: `Payment from ${clientName}`,
        },
      ],
      referenceId: invoiceId,
      referenceType: 'payment',
      posted: true,
    });
  },

  createExpenseEntry(expenseId: string, category: string, vendor: string, amount: number, date: string): JournalEntry {
    // Map expense categories to account codes
    const categoryAccountMap: Record<string, string> = {
      'office_supplies': '6100',
      'software': '6200',
      'travel': '6300',
      'marketing': '6400',
      'utilities': '6600',
    };

    const accountCode = categoryAccountMap[category] || '6100';
    const expenseAccount = chartOfAccountsService.getByCode(accountCode);
    const cashAccount = chartOfAccountsService.getByCode('1100'); // Bank Account

    if (!expenseAccount || !cashAccount) {
      throw new Error('Required accounts not found');
    }

    return this.create({
      date,
      type: 'expense_recorded',
      description: `Expense - ${vendor}`,
      lines: [
        {
          id: '1',
          accountId: expenseAccount.id,
          accountCode: expenseAccount.code,
          accountName: expenseAccount.name,
          debit: amount,
          credit: 0,
          description: `${category} expense`,
        },
        {
          id: '2',
          accountId: cashAccount.id,
          accountCode: cashAccount.code,
          accountName: cashAccount.name,
          debit: 0,
          credit: amount,
          description: `Payment to ${vendor}`,
        },
      ],
      referenceId: expenseId,
      referenceType: 'expense',
      posted: true,
    });
  }
};

export const journalEntryTypeLabels: Record<JournalEntryType, string> = {
  invoice_created: 'Invoice Created',
  invoice_paid: 'Invoice Payment',
  expense_recorded: 'Expense Recorded',
  depreciation: 'Depreciation',
  payroll: 'Payroll',
  manual: 'Manual Entry',
};
