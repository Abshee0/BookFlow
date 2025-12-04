import { chartOfAccountsService, Account, AccountType } from './chartOfAccounts';
import { journalEntriesService, JournalEntry } from './journalEntries';
import { invoicesService } from './invoices';

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface IncomeStatementData {
  revenue: number;
  expenses: number;
  netIncome: number;
  revenueAccounts: { name: string; amount: number }[];
  expenseAccounts: { name: string; amount: number }[];
}

export interface BalanceSheetData {
  assets: number;
  liabilities: number;
  equity: number;
  assetAccounts: { name: string; amount: number }[];
  liabilityAccounts: { name: string; amount: number }[];
  equityAccounts: { name: string; amount: number }[];
}

export interface CashFlowData {
  operatingActivities: number;
  investingActivities: number;
  financingActivities: number;
  netCashFlow: number;
  details: {
    operating: { description: string; amount: number }[];
    investing: { description: string; amount: number }[];
    financing: { description: string; amount: number }[];
  };
}

export interface AgedReceivablesData {
  current: { invoices: any[]; total: number };
  days30: { invoices: any[]; total: number };
  days60: { invoices: any[]; total: number };
  days90: { invoices: any[]; total: number };
  total: number;
}

export const reportsService = {
  getIncomeStatement(dateRange: DateRange): IncomeStatementData {
    const entries = journalEntriesService.getByDateRange(dateRange.startDate, dateRange.endDate);
    const postedEntries = entries.filter(e => e.posted);

    const revenueAccounts = new Map<string, { name: string; amount: number }>();
    const expenseAccounts = new Map<string, { name: string; amount: number }>();

    postedEntries.forEach(entry => {
      entry.lines.forEach(line => {
        const account = chartOfAccountsService.getById(line.accountId);
        if (!account) return;

        if (account.type === 'income') {
          const current = revenueAccounts.get(account.id) || { name: account.name, amount: 0 };
          current.amount += line.credit - line.debit;
          revenueAccounts.set(account.id, current);
        } else if (account.type === 'expense') {
          const current = expenseAccounts.get(account.id) || { name: account.name, amount: 0 };
          current.amount += line.debit - line.credit;
          expenseAccounts.set(account.id, current);
        }
      });
    });

    const revenue = Array.from(revenueAccounts.values()).reduce((sum, acc) => sum + acc.amount, 0);
    const expenses = Array.from(expenseAccounts.values()).reduce((sum, acc) => sum + acc.amount, 0);

    return {
      revenue,
      expenses,
      netIncome: revenue - expenses,
      revenueAccounts: Array.from(revenueAccounts.values()),
      expenseAccounts: Array.from(expenseAccounts.values()),
    };
  },

  getBalanceSheet(asOfDate: string): BalanceSheetData {
    const entries = journalEntriesService.getByDateRange('2000-01-01', asOfDate);
    const postedEntries = entries.filter(e => e.posted);

    const accountBalances = new Map<string, { name: string; type: AccountType; amount: number }>();

    postedEntries.forEach(entry => {
      entry.lines.forEach(line => {
        const account = chartOfAccountsService.getById(line.accountId);
        if (!account) return;

        const current = accountBalances.get(account.id) || { 
          name: account.name, 
          type: account.type, 
          amount: 0 
        };
        current.amount += line.debit - line.credit;
        accountBalances.set(account.id, current);
      });
    });

    const assetAccounts: { name: string; amount: number }[] = [];
    const liabilityAccounts: { name: string; amount: number }[] = [];
    const equityAccounts: { name: string; amount: number }[] = [];

    let assets = 0;
    let liabilities = 0;
    let equity = 0;

    accountBalances.forEach(account => {
      if (account.type === 'asset') {
        assetAccounts.push({ name: account.name, amount: account.amount });
        assets += account.amount;
      } else if (account.type === 'liability') {
        liabilityAccounts.push({ name: account.name, amount: -account.amount });
        liabilities += -account.amount;
      } else if (account.type === 'equity') {
        equityAccounts.push({ name: account.name, amount: -account.amount });
        equity += -account.amount;
      }
    });

    return {
      assets,
      liabilities,
      equity,
      assetAccounts,
      liabilityAccounts,
      equityAccounts,
    };
  },

  getCashFlow(dateRange: DateRange): CashFlowData {
    const entries = journalEntriesService.getByDateRange(dateRange.startDate, dateRange.endDate);
    const postedEntries = entries.filter(e => e.posted);

    const operating: { description: string; amount: number }[] = [];
    const investing: { description: string; amount: number }[] = [];
    const financing: { description: string; amount: number }[] = [];

    let operatingTotal = 0;
    let investingTotal = 0;
    let financingTotal = 0;

    postedEntries.forEach(entry => {
      // Simplified categorization based on entry type
      switch (entry.type) {
        case 'invoice_created':
        case 'invoice_paid':
        case 'expense_recorded':
        case 'payroll':
          const amount = entry.lines.reduce((sum, line) => {
            const account = chartOfAccountsService.getById(line.accountId);
            if (account?.code === '1000' || account?.code === '1100') {
              return sum + (line.debit - line.credit);
            }
            return sum;
          }, 0);
          operating.push({ description: entry.description, amount });
          operatingTotal += amount;
          break;
        case 'depreciation':
          // Non-cash item, typically shown as add-back
          operating.push({ description: entry.description, amount: 0 });
          break;
        case 'manual':
          // Check if it involves cash accounts
          const cashAmount = entry.lines.reduce((sum, line) => {
            const account = chartOfAccountsService.getById(line.accountId);
            if (account?.code === '1000' || account?.code === '1100') {
              return sum + (line.debit - line.credit);
            }
            return sum;
          }, 0);
          if (cashAmount !== 0) {
            operating.push({ description: entry.description, amount: cashAmount });
            operatingTotal += cashAmount;
          }
          break;
      }
    });

    return {
      operatingActivities: operatingTotal,
      investingActivities: investingTotal,
      financingActivities: financingTotal,
      netCashFlow: operatingTotal + investingTotal + financingTotal,
      details: {
        operating,
        investing,
        financing,
      },
    };
  },

  getAgedReceivables(): AgedReceivablesData {
    const invoices = invoicesService.getAll();
    const unpaidInvoices = invoices.filter(inv => inv.status !== 'paid');
    const today = new Date();

    const current: any[] = [];
    const days30: any[] = [];
    const days60: any[] = [];
    const days90: any[] = [];

    unpaidInvoices.forEach(invoice => {
      const dueDate = new Date(invoice.dueDate);
      const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysOverdue <= 0) {
        current.push(invoice);
      } else if (daysOverdue <= 30) {
        days30.push(invoice);
      } else if (daysOverdue <= 60) {
        days60.push(invoice);
      } else {
        days90.push(invoice);
      }
    });

    const calculateTotal = (invoices: any[]) => 
      invoices.reduce((sum, inv) => sum + (inv.total - inv.amountPaid), 0);

    return {
      current: { invoices: current, total: calculateTotal(current) },
      days30: { invoices: days30, total: calculateTotal(days30) },
      days60: { invoices: days60, total: calculateTotal(days60) },
      days90: { invoices: days90, total: calculateTotal(days90) },
      total: calculateTotal(unpaidInvoices),
    };
  },

  getAgedPayables(): AgedReceivablesData {
    // For MVP, we're treating expenses as payables
    // In a full system, you'd have a separate bills/payables module
    return {
      current: { invoices: [], total: 0 },
      days30: { invoices: [], total: 0 },
      days60: { invoices: [], total: 0 },
      days90: { invoices: [], total: 0 },
      total: 0,
    };
  }
};
