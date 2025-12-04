import { clientsService, Client, ClientType } from './clients';
import { chartOfAccountsService, AccountType, AccountSubType } from './chartOfAccounts';

export interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

// Parse CSV text into array of objects
export const parseCSV = (csvText: string): Record<string, string>[] => {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));
  const rows: Record<string, string>[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/['"]/g, ''));
    if (values.length === headers.length) {
      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });
      rows.push(row);
    }
  }
  
  return rows;
};

// Import clients from CSV
export const importClients = (csvText: string): ImportResult => {
  const rows = parseCSV(csvText);
  const result: ImportResult = { success: 0, failed: 0, errors: [] };
  
  for (const row of rows) {
    try {
      const clientType = (row.type?.toLowerCase() === 'business' ? 'business' : 'personal') as ClientType;
      
      if (!row.name || !row.email) {
        result.failed++;
        result.errors.push(`Row missing required fields: name or email`);
        continue;
      }
      
      clientsService.create({
        companyId: '1',
        type: clientType,
        name: row.name,
        contactPerson: row.contact_person || row.contactperson || '',
        email: row.email,
        phone: row.phone || '',
        billingAddress: row.billing_address || row.address || '',
        siteAddress: row.site_address || '',
        paymentTerms: parseInt(row.payment_terms || row.paymentterms || '30', 10) || 30,
        creditLimit: row.credit_limit ? parseFloat(row.credit_limit) : undefined,
        active: true,
      });
      result.success++;
    } catch (error) {
      result.failed++;
      result.errors.push(`Failed to import: ${row.name || 'unknown'}`);
    }
  }
  
  return result;
};

// Map account type to default subtype
const getDefaultSubType = (type: AccountType): AccountSubType => {
  const subtypeMap: Record<AccountType, AccountSubType> = {
    asset: 'current_asset',
    liability: 'current_liability',
    equity: 'equity',
    income: 'revenue',
    expense: 'operating_expense',
  };
  return subtypeMap[type];
};

// Import chart of accounts from CSV
export const importChartOfAccounts = (csvText: string): ImportResult => {
  const rows = parseCSV(csvText);
  const result: ImportResult = { success: 0, failed: 0, errors: [] };
  
  const validTypes: AccountType[] = ['asset', 'liability', 'equity', 'income', 'expense'];
  
  for (const row of rows) {
    try {
      const accountType = row.type?.toLowerCase() as AccountType;
      
      if (!row.code || !row.name || !validTypes.includes(accountType)) {
        result.failed++;
        result.errors.push(`Row missing required fields or invalid type: ${row.code || 'unknown'}`);
        continue;
      }
      
      // Check if account code already exists
      const existing = chartOfAccountsService.getByCode(row.code);
      if (existing) {
        result.failed++;
        result.errors.push(`Account code already exists: ${row.code}`);
        continue;
      }
      
      chartOfAccountsService.create({
        code: row.code,
        name: row.name,
        type: accountType,
        subType: getDefaultSubType(accountType),
        description: row.description || '',
        balance: 0,
        isSystem: false,
        active: true,
      });
      result.success++;
    } catch (error) {
      result.failed++;
      result.errors.push(`Failed to import: ${row.code || 'unknown'}`);
    }
  }
  
  return result;
};

// Generate CSV template for clients
export const getClientsTemplate = (): string => {
  return `type,name,contact_person,email,phone,billing_address,site_address,payment_terms,credit_limit
business,ABC Company,John Smith,john@abc.com,+1234567890,123 Main St,456 Site Ave,30,50000
personal,Jane Doe,,jane@email.com,+0987654321,789 Home Lane,,15,`;
};

// Generate CSV template for chart of accounts
export const getChartOfAccountsTemplate = (): string => {
  return `code,name,type,description,parent_id
1100,Petty Cash,asset,Cash on hand,
1200,Inventory,asset,Stock inventory,
2200,Loans Payable,liability,Long-term loans,
4100,Service Revenue,income,Revenue from services,
6100,Office Supplies,expense,Office supplies expense,`;
};

// Download template as file
export const downloadTemplate = (templateType: 'clients' | 'accounts') => {
  const content = templateType === 'clients' ? getClientsTemplate() : getChartOfAccountsTemplate();
  const blob = new Blob([content], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${templateType}-template.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Export data to CSV
export const exportToCSV = (data: Record<string, any>[], filename: string) => {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
