import { storage } from './storage';
import { InvoiceLineItem, calculateInvoiceTotals } from './invoices';

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'converted' | 'expired';

export interface Quotation {
  id: string;
  quotationNumber: string;
  clientId: string;
  projectId?: string;
  issueDate: string;
  validUntil: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  status: QuotationStatus;
  notes?: string;
  terms?: string;
  convertedToInvoiceId?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'quotations';

const generateQuotationNumber = (existingQuotations: Quotation[]): string => {
  const year = new Date().getFullYear();
  const count = existingQuotations.filter(quote => 
    quote.quotationNumber.startsWith(`QUO-${year}`)
  ).length + 1;
  return `QUO-${year}-${String(count).padStart(4, '0')}`;
};

export const quotationsService = {
  getAll(): Quotation[] {
    const quotations = storage.get<Quotation[]>(STORAGE_KEY) || [];
    if (quotations.length === 0) {
      // Initialize with demo data
      const now = new Date().toISOString();
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + 30);
      
      const demoQuotations: Quotation[] = [
        {
          id: '1',
          quotationNumber: 'QUO-2025-0001',
          clientId: '3',
          issueDate: '2025-02-15',
          validUntil: validUntil.toISOString().split('T')[0],
          lineItems: [
            {
              id: '1',
              description: 'Website Redesign - Complete Package',
              quantity: 1,
              rate: 5000,
              amount: 5000
            },
            {
              id: '2',
              description: 'SEO Optimization',
              quantity: 1,
              rate: 1500,
              amount: 1500
            }
          ],
          subtotal: 6500,
          taxRate: 10,
          taxAmount: 650,
          total: 7150,
          status: 'sent',
          notes: 'This quotation is valid for 30 days',
          terms: 'Payment terms: 50% upfront, 50% on completion',
          createdAt: now,
          updatedAt: now
        }
      ];

      storage.set(STORAGE_KEY, demoQuotations);
      return demoQuotations;
    }
    return quotations;
  },

  getById(id: string): Quotation | null {
    const quotations = this.getAll();
    return quotations.find(q => q.id === id) || null;
  },

  getByClient(clientId: string): Quotation[] {
    const quotations = this.getAll();
    return quotations.filter(q => q.clientId === clientId);
  },

  getByProject(projectId: string): Quotation[] {
    const quotations = this.getAll();
    return quotations.filter(q => q.projectId === projectId);
  },

  create(quotationData: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'updatedAt'>): Quotation {
    const quotations = this.getAll();
    const now = new Date().toISOString();
    
    const newQuotation: Quotation = {
      ...quotationData,
      id: Date.now().toString(),
      quotationNumber: generateQuotationNumber(quotations),
      createdAt: now,
      updatedAt: now,
    };

    quotations.push(newQuotation);
    storage.set(STORAGE_KEY, quotations);
    return newQuotation;
  },

  update(id: string, quotationData: Partial<Quotation>): Quotation | null {
    const quotations = this.getAll();
    const index = quotations.findIndex(q => q.id === id);
    
    if (index === -1) return null;

    const updatedQuotation: Quotation = {
      ...quotations[index],
      ...quotationData,
      id: quotations[index].id,
      quotationNumber: quotations[index].quotationNumber,
      createdAt: quotations[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    quotations[index] = updatedQuotation;
    storage.set(STORAGE_KEY, quotations);
    return updatedQuotation;
  },

  delete(id: string): boolean {
    const quotations = this.getAll();
    const filtered = quotations.filter(q => q.id !== id);
    
    if (filtered.length === quotations.length) return false;
    
    storage.set(STORAGE_KEY, filtered);
    return true;
  },

  search(query: string): Quotation[] {
    const quotations = this.getAll();
    const lowerQuery = query.toLowerCase();
    return quotations.filter(q => 
      q.quotationNumber.toLowerCase().includes(lowerQuery) ||
      q.notes?.toLowerCase().includes(lowerQuery)
    );
  },

  getStatistics() {
    const quotations = this.getAll();
    
    const totalValue = quotations.reduce((sum, q) => sum + q.total, 0);
    const acceptedValue = quotations
      .filter(q => q.status === 'accepted' || q.status === 'converted')
      .reduce((sum, q) => sum + q.total, 0);
    const pendingValue = quotations
      .filter(q => q.status === 'sent')
      .reduce((sum, q) => sum + q.total, 0);
    
    const conversionRate = quotations.length > 0
      ? (quotations.filter(q => q.status === 'converted').length / quotations.length) * 100
      : 0;

    return {
      totalValue,
      acceptedValue,
      pendingValue,
      conversionRate: Math.round(conversionRate * 10) / 10,
      totalQuotations: quotations.length,
      byStatus: {
        draft: quotations.filter(q => q.status === 'draft').length,
        sent: quotations.filter(q => q.status === 'sent').length,
        accepted: quotations.filter(q => q.status === 'accepted').length,
        rejected: quotations.filter(q => q.status === 'rejected').length,
        converted: quotations.filter(q => q.status === 'converted').length,
        expired: quotations.filter(q => q.status === 'expired').length,
      }
    };
  }
};

export const quotationStatusLabels: Record<QuotationStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  accepted: 'Accepted',
  rejected: 'Rejected',
  converted: 'Converted to Invoice',
  expired: 'Expired',
};
