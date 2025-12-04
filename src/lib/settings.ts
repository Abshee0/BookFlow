import { storage } from './storage';

// Company Settings
export interface CompanySettings {
  companyName: string;
  logo: string;
  registrationNumber: string;
  taxId: string;
  address: string;
  phone: string;
  email: string;
  defaultCurrency: string;
  fiscalYearStart: number; // Month 1-12
}

// Invoice & Quotation Settings
export interface InvoiceSettings {
  invoicePrefix: string;
  quotationPrefix: string;
  nextInvoiceNumber: number;
  nextQuotationNumber: number;
  defaultPaymentTerms: number; // days
  footerNotes: string;
  colorTheme: 'light' | 'dark' | 'blue' | 'grey';
}

// Tax Settings
export interface TaxRate {
  id: string;
  name: string;
  rate: number;
  isDefault: boolean;
}

export interface TaxSettings {
  taxRates: TaxRate[];
  taxIncludedInPrice: boolean;
}

// Payroll Settings
export interface PayrollSettings {
  payCycle: 'monthly' | 'biweekly' | 'weekly';
  allowOvertime: boolean;
  overtimeRate: number; // multiplier like 1.25, 1.5, 2.0
  defaultLeaveEntitlement: number; // days per year
}

// System Preferences
export interface SystemPreferences {
  timezone: string;
  dateFormat: string;
  darkMode: boolean;
  emailNotifications: {
    invoiceOverdue: boolean;
    payrollReady: boolean;
  };
}

// Granular Permissions
export const allPermissions = [
  // Invoicing
  'invoice.create',
  'invoice.edit',
  'invoice.markPaid',
  'invoice.delete',
  'invoice.createFromQuotation',
  // Quotations
  'quotation.create',
  'quotation.edit',
  'quotation.convertToInvoice',
  'quotation.delete',
  // Expenses & Accounting
  'expense.add',
  'expense.edit',
  'expense.delete',
  'reports.viewIncomeStatement',
  'reports.viewBalanceSheet',
  'reports.viewCashFlow',
  // Asset Management
  'asset.add',
  'asset.edit',
  'asset.depreciation',
  'asset.dispose',
  // Payroll
  'payroll.addEmployee',
  'payroll.editEmployee',
  'payroll.runPayroll',
  'payroll.approvePayroll',
  'payroll.viewHistory',
  // Clients & Projects
  'client.create',
  'client.edit',
  'client.delete',
  'project.create',
  'project.edit',
  'project.delete',
  // User Management (Admin only)
  'users.manage',
  'roles.manage',
  // Settings
  'settings.company',
  'settings.invoice',
  'settings.tax',
  'settings.payroll',
  'settings.backup',
] as const;

export type Permission = typeof allPermissions[number];

export interface RolePermissions {
  roleId: string;
  roleName: string;
  permissions: Permission[];
  isLocked: boolean; // Admin role is locked
}

// Default role permissions
export const defaultRolePermissions: Record<string, Permission[]> = {
  admin: [...allPermissions], // Full access
  accountant: [
    'invoice.create', 'invoice.edit', 'invoice.markPaid', 'invoice.createFromQuotation',
    'quotation.create', 'quotation.edit', 'quotation.convertToInvoice',
    'expense.add', 'expense.edit', 'expense.delete',
    'reports.viewIncomeStatement', 'reports.viewBalanceSheet', 'reports.viewCashFlow',
    'asset.add', 'asset.edit', 'asset.depreciation',
    'payroll.addEmployee', 'payroll.editEmployee', 'payroll.runPayroll', 'payroll.viewHistory',
    'settings.tax',
  ],
  manager: [
    'invoice.create', 'invoice.edit',
    'quotation.create', 'quotation.edit', 'quotation.convertToInvoice',
    'expense.add', 'expense.edit',
    'reports.viewIncomeStatement',
    'client.create', 'client.edit',
    'project.create', 'project.edit',
    'payroll.viewHistory',
  ],
  field_user: [
    'expense.add',
    'project.edit',
  ],
};

// Permission groups for UI
export const permissionGroups = [
  {
    name: 'Invoicing',
    icon: 'FileText',
    permissions: [
      { key: 'invoice.create', label: 'Create Invoice' },
      { key: 'invoice.edit', label: 'Edit Invoice' },
      { key: 'invoice.markPaid', label: 'Mark Invoice as Paid' },
      { key: 'invoice.delete', label: 'Delete Invoice' },
      { key: 'invoice.createFromQuotation', label: 'Create Invoice from Quotation' },
    ],
  },
  {
    name: 'Quotations',
    icon: 'FileSpreadsheet',
    permissions: [
      { key: 'quotation.create', label: 'Create Quotation' },
      { key: 'quotation.edit', label: 'Edit Quotation' },
      { key: 'quotation.convertToInvoice', label: 'Convert Quotation → Invoice' },
      { key: 'quotation.delete', label: 'Delete Quotation' },
    ],
  },
  {
    name: 'Expenses & Accounting',
    icon: 'DollarSign',
    permissions: [
      { key: 'expense.add', label: 'Add Expense' },
      { key: 'expense.edit', label: 'Edit Expense' },
      { key: 'expense.delete', label: 'Delete Expense' },
      { key: 'reports.viewIncomeStatement', label: 'View Income Statement' },
      { key: 'reports.viewBalanceSheet', label: 'View Balance Sheet' },
      { key: 'reports.viewCashFlow', label: 'View Cash Flow' },
    ],
  },
  {
    name: 'Asset Management',
    icon: 'Package',
    permissions: [
      { key: 'asset.add', label: 'Add Asset' },
      { key: 'asset.edit', label: 'Edit Asset' },
      { key: 'asset.depreciation', label: 'Depreciation Settings' },
      { key: 'asset.dispose', label: 'Dispose Asset' },
    ],
  },
  {
    name: 'Payroll',
    icon: 'UserCircle',
    permissions: [
      { key: 'payroll.addEmployee', label: 'Add Employee' },
      { key: 'payroll.editEmployee', label: 'Edit Employee Details' },
      { key: 'payroll.runPayroll', label: 'Run Payroll' },
      { key: 'payroll.approvePayroll', label: 'Approve Payroll' },
      { key: 'payroll.viewHistory', label: 'View Payroll History' },
    ],
  },
  {
    name: 'Clients & Projects',
    icon: 'Users',
    permissions: [
      { key: 'client.create', label: 'Create Client' },
      { key: 'client.edit', label: 'Edit Client' },
      { key: 'client.delete', label: 'Delete Client' },
      { key: 'project.create', label: 'Create Project' },
      { key: 'project.edit', label: 'Edit Project' },
      { key: 'project.delete', label: 'Delete Project' },
    ],
  },
  {
    name: 'User Management',
    icon: 'Shield',
    permissions: [
      { key: 'users.manage', label: 'Manage Users' },
      { key: 'roles.manage', label: 'Manage Roles' },
    ],
  },
];

const COMPANY_SETTINGS_KEY = 'company_settings';
const INVOICE_SETTINGS_KEY = 'invoice_settings';
const TAX_SETTINGS_KEY = 'tax_settings';
const PAYROLL_SETTINGS_KEY = 'payroll_settings';
const SYSTEM_PREFERENCES_KEY = 'system_preferences';
const ROLE_PERMISSIONS_KEY = 'role_permissions';

// Default values
const defaultCompanySettings: CompanySettings = {
  companyName: 'My Construction Company',
  logo: '',
  registrationNumber: '',
  taxId: '',
  address: '',
  phone: '',
  email: '',
  defaultCurrency: 'MVR',
  fiscalYearStart: 1,
};

const defaultInvoiceSettings: InvoiceSettings = {
  invoicePrefix: 'INV-',
  quotationPrefix: 'QT-',
  nextInvoiceNumber: 1001,
  nextQuotationNumber: 1001,
  defaultPaymentTerms: 30,
  footerNotes: 'Thank you for your business!',
  colorTheme: 'light',
};

const defaultTaxSettings: TaxSettings = {
  taxRates: [
    { id: '1', name: 'GST', rate: 8, isDefault: true },
    { id: '2', name: 'No Tax', rate: 0, isDefault: false },
  ],
  taxIncludedInPrice: false,
};

const defaultPayrollSettings: PayrollSettings = {
  payCycle: 'monthly',
  allowOvertime: true,
  overtimeRate: 1.5,
  defaultLeaveEntitlement: 20,
};

const defaultSystemPreferences: SystemPreferences = {
  timezone: 'Indian/Maldives',
  dateFormat: 'DD/MM/YYYY',
  darkMode: false,
  emailNotifications: {
    invoiceOverdue: true,
    payrollReady: true,
  },
};

// Initialize role permissions
const initRolePermissions = (): Record<string, Permission[]> => {
  const stored = storage.get<Record<string, Permission[]>>(ROLE_PERMISSIONS_KEY);
  if (!stored) {
    storage.set(ROLE_PERMISSIONS_KEY, defaultRolePermissions);
    return defaultRolePermissions;
  }
  return stored;
};

export const settingsService = {
  // Company Settings
  getCompanySettings: (): CompanySettings => {
    return storage.get<CompanySettings>(COMPANY_SETTINGS_KEY) || defaultCompanySettings;
  },
  saveCompanySettings: (settings: CompanySettings): void => {
    storage.set(COMPANY_SETTINGS_KEY, settings);
  },

  // Invoice Settings
  getInvoiceSettings: (): InvoiceSettings => {
    return storage.get<InvoiceSettings>(INVOICE_SETTINGS_KEY) || defaultInvoiceSettings;
  },
  saveInvoiceSettings: (settings: InvoiceSettings): void => {
    storage.set(INVOICE_SETTINGS_KEY, settings);
  },

  // Tax Settings
  getTaxSettings: (): TaxSettings => {
    return storage.get<TaxSettings>(TAX_SETTINGS_KEY) || defaultTaxSettings;
  },
  saveTaxSettings: (settings: TaxSettings): void => {
    storage.set(TAX_SETTINGS_KEY, settings);
  },

  // Payroll Settings
  getPayrollSettings: (): PayrollSettings => {
    return storage.get<PayrollSettings>(PAYROLL_SETTINGS_KEY) || defaultPayrollSettings;
  },
  savePayrollSettings: (settings: PayrollSettings): void => {
    storage.set(PAYROLL_SETTINGS_KEY, settings);
  },

  // System Preferences
  getSystemPreferences: (): SystemPreferences => {
    return storage.get<SystemPreferences>(SYSTEM_PREFERENCES_KEY) || defaultSystemPreferences;
  },
  saveSystemPreferences: (prefs: SystemPreferences): void => {
    storage.set(SYSTEM_PREFERENCES_KEY, prefs);
  },

  // Role Permissions
  getRolePermissions: (): Record<string, Permission[]> => {
    return initRolePermissions();
  },
  saveRolePermissions: (role: string, permissions: Permission[]): void => {
    const allRoles = initRolePermissions();
    allRoles[role] = permissions;
    storage.set(ROLE_PERMISSIONS_KEY, allRoles);
  },

  // Check if user has permission
  hasPermission: (userRole: string, permission: Permission): boolean => {
    const rolePerms = initRolePermissions();
    const perms = rolePerms[userRole] || [];
    // Admin has all permissions
    if (userRole === 'admin') return true;
    return perms.includes(permission);
  },

  // Export all data
  exportAllData: (): string => {
    const data = {
      companySettings: storage.get(COMPANY_SETTINGS_KEY),
      invoiceSettings: storage.get(INVOICE_SETTINGS_KEY),
      taxSettings: storage.get(TAX_SETTINGS_KEY),
      payrollSettings: storage.get(PAYROLL_SETTINGS_KEY),
      systemPreferences: storage.get(SYSTEM_PREFERENCES_KEY),
      rolePermissions: storage.get(ROLE_PERMISSIONS_KEY),
      clients: storage.get('clients'),
      projects: storage.get('projects'),
      invoices: storage.get('invoices'),
      quotations: storage.get('quotations'),
      expenses: storage.get('expenses'),
      accounts: storage.get('accounts'),
      journalEntries: storage.get('journal_entries'),
      assets: storage.get('assets'),
      employees: storage.get('employees'),
      payslips: storage.get('payslips'),
      users: storage.get('users'),
    };
    return JSON.stringify(data, null, 2);
  },

  // Import data
  importData: (jsonData: string): boolean => {
    try {
      const data = JSON.parse(jsonData);
      if (data.companySettings) storage.set(COMPANY_SETTINGS_KEY, data.companySettings);
      if (data.invoiceSettings) storage.set(INVOICE_SETTINGS_KEY, data.invoiceSettings);
      if (data.taxSettings) storage.set(TAX_SETTINGS_KEY, data.taxSettings);
      if (data.payrollSettings) storage.set(PAYROLL_SETTINGS_KEY, data.payrollSettings);
      if (data.systemPreferences) storage.set(SYSTEM_PREFERENCES_KEY, data.systemPreferences);
      if (data.rolePermissions) storage.set(ROLE_PERMISSIONS_KEY, data.rolePermissions);
      if (data.clients) storage.set('clients', data.clients);
      if (data.projects) storage.set('projects', data.projects);
      if (data.invoices) storage.set('invoices', data.invoices);
      if (data.quotations) storage.set('quotations', data.quotations);
      if (data.expenses) storage.set('expenses', data.expenses);
      if (data.accounts) storage.set('accounts', data.accounts);
      if (data.journalEntries) storage.set('journal_entries', data.journalEntries);
      if (data.assets) storage.set('assets', data.assets);
      if (data.employees) storage.set('employees', data.employees);
      if (data.payslips) storage.set('payslips', data.payslips);
      return true;
    } catch {
      return false;
    }
  },
};
