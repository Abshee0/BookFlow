import { storage } from './storage';

export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense';
export type AccountSubType = 
  | 'current_asset' | 'fixed_asset' | 'other_asset'
  | 'current_liability' | 'long_term_liability'
  | 'equity'
  | 'revenue' | 'other_income'
  | 'cost_of_goods_sold' | 'operating_expense' | 'other_expense';

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  subType: AccountSubType;
  description?: string;
  balance: number;
  isSystem: boolean; // System accounts cannot be deleted
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'chart_of_accounts';

// Default Chart of Accounts
const getDefaultAccounts = (now: string): Account[] => [
  // Assets
  { id: '1000', code: '1000', name: 'Cash', type: 'asset', subType: 'current_asset', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '1100', code: '1100', name: 'Bank Account', type: 'asset', subType: 'current_asset', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '1200', code: '1200', name: 'Accounts Receivable', type: 'asset', subType: 'current_asset', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '1500', code: '1500', name: 'Fixed Assets', type: 'asset', subType: 'fixed_asset', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '1510', code: '1510', name: 'Accumulated Depreciation', type: 'asset', subType: 'fixed_asset', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  
  // Liabilities
  { id: '2000', code: '2000', name: 'Accounts Payable', type: 'liability', subType: 'current_liability', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '2100', code: '2100', name: 'Salaries Payable', type: 'liability', subType: 'current_liability', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '2500', code: '2500', name: 'Long-term Debt', type: 'liability', subType: 'long_term_liability', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  
  // Equity
  { id: '3000', code: '3000', name: 'Owner\'s Equity', type: 'equity', subType: 'equity', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '3100', code: '3100', name: 'Retained Earnings', type: 'equity', subType: 'equity', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  
  // Income
  { id: '4000', code: '4000', name: 'Sales Revenue', type: 'income', subType: 'revenue', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '4100', code: '4100', name: 'Service Revenue', type: 'income', subType: 'revenue', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  
  // Expenses
  { id: '5000', code: '5000', name: 'Cost of Goods Sold', type: 'expense', subType: 'cost_of_goods_sold', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '6000', code: '6000', name: 'Salaries Expense', type: 'expense', subType: 'operating_expense', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '6100', code: '6100', name: 'Office Supplies Expense', type: 'expense', subType: 'operating_expense', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '6200', code: '6200', name: 'Software & Tools Expense', type: 'expense', subType: 'operating_expense', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '6300', code: '6300', name: 'Travel Expense', type: 'expense', subType: 'operating_expense', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '6400', code: '6400', name: 'Marketing Expense', type: 'expense', subType: 'operating_expense', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '6500', code: '6500', name: 'Depreciation Expense', type: 'expense', subType: 'operating_expense', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
  { id: '6600', code: '6600', name: 'Utilities Expense', type: 'expense', subType: 'operating_expense', balance: 0, isSystem: true, active: true, createdAt: now, updatedAt: now },
];

export const chartOfAccountsService = {
  getAll(): Account[] {
    const accounts = storage.get<Account[]>(STORAGE_KEY);
    if (!accounts || accounts.length === 0) {
      const now = new Date().toISOString();
      const defaultAccounts = getDefaultAccounts(now);
      storage.set(STORAGE_KEY, defaultAccounts);
      return defaultAccounts;
    }
    return accounts;
  },

  getById(id: string): Account | null {
    const accounts = this.getAll();
    return accounts.find(a => a.id === id) || null;
  },

  getByCode(code: string): Account | null {
    const accounts = this.getAll();
    return accounts.find(a => a.code === code) || null;
  },

  getByType(type: AccountType): Account[] {
    const accounts = this.getAll();
    return accounts.filter(a => a.type === type && a.active);
  },

  create(accountData: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>): Account {
    const accounts = this.getAll();
    const now = new Date().toISOString();
    const newAccount: Account = {
      ...accountData,
      id: Date.now().toString(),
      createdAt: now,
      updatedAt: now,
    };
    accounts.push(newAccount);
    storage.set(STORAGE_KEY, accounts);
    return newAccount;
  },

  update(id: string, accountData: Partial<Account>): Account | null {
    const accounts = this.getAll();
    const index = accounts.findIndex(a => a.id === id);
    
    if (index === -1) return null;

    const updatedAccount: Account = {
      ...accounts[index],
      ...accountData,
      id: accounts[index].id,
      isSystem: accounts[index].isSystem,
      createdAt: accounts[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    accounts[index] = updatedAccount;
    storage.set(STORAGE_KEY, accounts);
    return updatedAccount;
  },

  updateBalance(id: string, amount: number): Account | null {
    const account = this.getById(id);
    if (!account) return null;

    return this.update(id, { balance: account.balance + amount });
  },

  delete(id: string): boolean {
    const accounts = this.getAll();
    const account = accounts.find(a => a.id === id);
    
    if (!account || account.isSystem) return false;
    
    const filtered = accounts.filter(a => a.id !== id);
    storage.set(STORAGE_KEY, filtered);
    return true;
  },

  getTotalsByType(): Record<AccountType, number> {
    const accounts = this.getAll();
    const totals: Record<AccountType, number> = {
      asset: 0,
      liability: 0,
      equity: 0,
      income: 0,
      expense: 0,
    };

    accounts.forEach(account => {
      if (account.active) {
        totals[account.type] += account.balance;
      }
    });

    return totals;
  }
};

export const accountTypeLabels: Record<AccountType, string> = {
  asset: 'Asset',
  liability: 'Liability',
  equity: 'Equity',
  income: 'Income',
  expense: 'Expense',
};

export const accountSubTypeLabels: Record<AccountSubType, string> = {
  current_asset: 'Current Asset',
  fixed_asset: 'Fixed Asset',
  other_asset: 'Other Asset',
  current_liability: 'Current Liability',
  long_term_liability: 'Long-term Liability',
  equity: 'Equity',
  revenue: 'Revenue',
  other_income: 'Other Income',
  cost_of_goods_sold: 'Cost of Goods Sold',
  operating_expense: 'Operating Expense',
  other_expense: 'Other Expense',
};
