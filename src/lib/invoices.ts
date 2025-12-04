import { storage } from './storage';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  projectId?: string;
  issueDate: string;
  dueDate: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  status: InvoiceStatus;
  paymentDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'invoices';

// Generate invoice number
const generateInvoiceNumber = (existingInvoices: Invoice[]): string => {
  const year = new Date().getFullYear();
  const count = existingInvoices.filter(inv => 
    inv.invoiceNumber.startsWith(`INV-${year}`)
  ).length + 1;
  return `INV-${year}-${String(count).padStart(4, '0')}`;
};

// Calculate totals
export const calculateInvoiceTotals = (lineItems: InvoiceLineItem[], taxRate: number) => {
  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount;
  return { subtotal, taxAmount, total };
};

export const invoicesService = {
  getAll: (): Invoice[] => {
    const invoices = storage.get<Invoice[]>(STORAGE_KEY) || [];
    if (invoices.length === 0) {
      // Initialize with demo data
      const now = new Date().toISOString();
      const demoInvoices: Invoice[] = [
        {
          id: '1',
          invoiceNumber: 'INV-2025-0001',
          clientId: '1',
          projectId: '1',
          issueDate: '2025-01-01',
          dueDate: '2025-01-31',
          lineItems: [
            {
              id: '1',
              description: 'Design Phase - UI/UX Design',
              quantity: 40,
              rate: 75,
              amount: 3000
            },
            {
              id: '2',
              description: 'Development Phase - Frontend',
              quantity: 80,
              rate: 85,
              amount: 6800
            }
          ],
          subtotal: 9800,
          taxRate: 10,
          taxAmount: 980,
          total: 10780,
          status: 'paid',
          paymentDate: '2025-01-15',
          notes: 'Thank you for your business!',
          createdAt: now,
          updatedAt: now
        },
        {
          id: '2',
          invoiceNumber: 'INV-2025-0002',
          clientId: '2',
          projectId: '2',
          issueDate: '2025-02-01',
          dueDate: '2025-03-01',
          lineItems: [
            {
              id: '1',
              description: 'Mobile App Development',
              quantity: 120,
              rate: 90,
              amount: 10800
            },
            {
              id: '2',
              description: 'API Integration',
              quantity: 30,
              rate: 85,
              amount: 2550
            }
          ],
          subtotal: 13350,
          taxRate: 10,
          taxAmount: 1335,
          total: 14685,
          status: 'sent',
          createdAt: now,
          updatedAt: now
        },
        {
          id: '3',
          invoiceNumber: 'INV-2025-0003',
          clientId: '4',
          issueDate: '2025-02-15',
          dueDate: '2025-03-15',
          lineItems: [
            {
              id: '1',
              description: 'Consultation Services',
              quantity: 10,
              rate: 100,
              amount: 1000
            }
          ],
          subtotal: 1000,
          taxRate: 10,
          taxAmount: 100,
          total: 1100,
          status: 'draft',
          createdAt: now,
          updatedAt: now
        }
      ];

      storage.set(STORAGE_KEY, demoInvoices);
      return demoInvoices;
    }
    return invoices;
  },

  getById: (id: string): Invoice | null => {
    const invoices = invoicesService.getAll();
    return invoices.find(inv => inv.id === id) || null;
  },

  getByClient: (clientId: string): Invoice[] => {
    const invoices = invoicesService.getAll();
    return invoices.filter(inv => inv.clientId === clientId);
  },

  getByProject: (projectId: string): Invoice[] => {
    const invoices = invoicesService.getAll();
    return invoices.filter(inv => inv.projectId === projectId);
  },

  create: (invoiceData: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>): Invoice => {
    const invoices = invoicesService.getAll();
    const newInvoice: Invoice = {
      ...invoiceData,
      id: Date.now().toString(),
      invoiceNumber: invoiceData.invoiceNumber || generateInvoiceNumber(invoices),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    storage.set(STORAGE_KEY, [...invoices, newInvoice]);
    return newInvoice;
  },

  update: (id: string, invoiceData: Partial<Invoice>): Invoice | null => {
    const invoices = invoicesService.getAll();
    const index = invoices.findIndex(inv => inv.id === id);
    
    if (index === -1) return null;

    const updatedInvoice = {
      ...invoices[index],
      ...invoiceData,
      updatedAt: new Date().toISOString(),
    };

    invoices[index] = updatedInvoice;
    storage.set(STORAGE_KEY, invoices);
    return updatedInvoice;
  },

  delete: (id: string): boolean => {
    const invoices = invoicesService.getAll();
    const filtered = invoices.filter(inv => inv.id !== id);
    
    if (filtered.length === invoices.length) return false;
    
    storage.set(STORAGE_KEY, filtered);
    return true;
  },

  search: (query: string): Invoice[] => {
    const invoices = invoicesService.getAll();
    const lowerQuery = query.toLowerCase();
    
    return invoices.filter(inv =>
      inv.invoiceNumber.toLowerCase().includes(lowerQuery) ||
      inv.notes?.toLowerCase().includes(lowerQuery)
    );
  },

  getStatistics: () => {
    const invoices = invoicesService.getAll();
    
    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalPaid = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + inv.total, 0);
    const totalOutstanding = invoices
      .filter(inv => inv.status === 'sent' || inv.status === 'overdue')
      .reduce((sum, inv) => sum + inv.total, 0);
    const totalOverdue = invoices
      .filter(inv => inv.status === 'overdue')
      .reduce((sum, inv) => sum + inv.total, 0);

    return {
      totalInvoiced,
      totalPaid,
      totalOutstanding,
      totalOverdue,
      paidCount: invoices.filter(inv => inv.status === 'paid').length,
      overdueCount: invoices.filter(inv => inv.status === 'overdue').length,
    };
  },
};
