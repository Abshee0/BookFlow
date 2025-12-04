import { storage } from './storage';

export type ExpenseCategory = 
  | 'office_supplies'
  | 'software'
  | 'travel'
  | 'meals'
  | 'utilities'
  | 'rent'
  | 'equipment'
  | 'marketing'
  | 'professional_services'
  | 'insurance'
  | 'taxes'
  | 'other';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
  projectId?: string;
  clientId?: string;
  vendor?: string;
  receiptUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'expenses';

export const expensesService = {
  getAll(): Expense[] {
    const expenses = storage.get<Expense[]>(STORAGE_KEY) || [];
    if (expenses.length === 0) {
      // Initialize with demo data
      const now = new Date().toISOString();
      const demoExpenses: Expense[] = [
        {
          id: '1',
          category: 'software',
          description: 'Adobe Creative Cloud Subscription',
          amount: 52.99,
          date: '2025-01-15',
          projectId: '1',
          vendor: 'Adobe Inc.',
          notes: 'Monthly subscription for design software',
          createdAt: now,
          updatedAt: now
        },
        {
          id: '2',
          category: 'office_supplies',
          description: 'Office furniture and supplies',
          amount: 350.00,
          date: '2025-01-20',
          vendor: 'Office Depot',
          notes: 'Desk chair and various supplies',
          createdAt: now,
          updatedAt: now
        },
        {
          id: '3',
          category: 'travel',
          description: 'Client meeting travel expenses',
          amount: 245.50,
          date: '2025-02-01',
          projectId: '2',
          clientId: '2',
          vendor: 'Various',
          notes: 'Gas and parking for client meeting',
          createdAt: now,
          updatedAt: now
        },
        {
          id: '4',
          category: 'marketing',
          description: 'Social media advertising',
          amount: 500.00,
          date: '2025-02-10',
          vendor: 'Facebook Ads',
          notes: 'February marketing campaign',
          createdAt: now,
          updatedAt: now
        }
      ];

      storage.set(STORAGE_KEY, demoExpenses);
      return demoExpenses;
    }
    return expenses;
  },

  getById(id: string): Expense | null {
    const expenses = this.getAll();
    return expenses.find(e => e.id === id) || null;
  },

  getByProjectId(projectId: string): Expense[] {
    const expenses = this.getAll();
    return expenses.filter(e => e.projectId === projectId);
  },

  getByClientId(clientId: string): Expense[] {
    const expenses = this.getAll();
    return expenses.filter(e => e.clientId === clientId);
  },

  getByCategory(category: ExpenseCategory): Expense[] {
    const expenses = this.getAll();
    return expenses.filter(e => e.category === category);
  },

  create(expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Expense {
    const expenses = this.getAll();
    const now = new Date().toISOString();
    const newExpense: Expense = {
      ...expenseData,
      id: Date.now().toString(),
      createdAt: now,
      updatedAt: now,
    };
    expenses.push(newExpense);
    storage.set(STORAGE_KEY, expenses);
    return newExpense;
  },

  update(id: string, expenseData: Partial<Expense>): Expense | null {
    const expenses = this.getAll();
    const index = expenses.findIndex(e => e.id === id);
    
    if (index === -1) return null;

    const updatedExpense: Expense = {
      ...expenses[index],
      ...expenseData,
      id: expenses[index].id,
      createdAt: expenses[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    expenses[index] = updatedExpense;
    storage.set(STORAGE_KEY, expenses);
    return updatedExpense;
  },

  delete(id: string): boolean {
    const expenses = this.getAll();
    const filtered = expenses.filter(e => e.id !== id);
    
    if (filtered.length === expenses.length) return false;
    
    storage.set(STORAGE_KEY, filtered);
    return true;
  },

  search(query: string): Expense[] {
    const expenses = this.getAll();
    const lowerQuery = query.toLowerCase();
    return expenses.filter(e => 
      e.description.toLowerCase().includes(lowerQuery) ||
      e.vendor?.toLowerCase().includes(lowerQuery) ||
      e.notes?.toLowerCase().includes(lowerQuery)
    );
  },

  getTotalByCategory(): Record<ExpenseCategory, number> {
    const expenses = this.getAll();
    const totals: Record<ExpenseCategory, number> = {
      office_supplies: 0,
      software: 0,
      travel: 0,
      meals: 0,
      utilities: 0,
      rent: 0,
      equipment: 0,
      marketing: 0,
      professional_services: 0,
      insurance: 0,
      taxes: 0,
      other: 0,
    };

    expenses.forEach(expense => {
      totals[expense.category] += expense.amount;
    });

    return totals;
  },

  getTotalByProject(projectId: string): number {
    const expenses = this.getByProjectId(projectId);
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  },

  getTotalExpenses(): number {
    const expenses = this.getAll();
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }
};

export const categoryLabels: Record<ExpenseCategory, string> = {
  office_supplies: 'Office Supplies',
  software: 'Software & Tools',
  travel: 'Travel',
  meals: 'Meals & Entertainment',
  utilities: 'Utilities',
  rent: 'Rent & Lease',
  equipment: 'Equipment',
  marketing: 'Marketing & Advertising',
  professional_services: 'Professional Services',
  insurance: 'Insurance',
  taxes: 'Taxes & Fees',
  other: 'Other',
};
