import { storage } from './storage';

export type ClientType = 'business' | 'personal';

export interface Client {
  id: string;
  companyId: string;
  type: ClientType;
  name: string; // Company name for business, Full name for personal
  contactPerson?: string; // Only for business clients
  email: string;
  phone: string;
  billingAddress: string;
  siteAddress?: string;
  paymentTerms: number; // days
  creditLimit?: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

const CLIENTS_KEY = 'clients';

// Demo data
const demoClients: Client[] = [
  {
    id: '1',
    companyId: '1',
    type: 'business',
    name: 'ABC Construction Ltd',
    contactPerson: 'John Smith',
    email: 'john@abcconstruction.com',
    phone: '+1 (555) 123-4567',
    billingAddress: '123 Main St, Suite 100, City, State 12345',
    siteAddress: '456 Project Ave, City, State 12345',
    paymentTerms: 30,
    creditLimit: 100000,
    active: true,
    createdAt: new Date(2024, 0, 15).toISOString(),
    updatedAt: new Date(2024, 0, 15).toISOString()
  },
  {
    id: '2',
    companyId: '1',
    type: 'business',
    name: 'Metro Real Estate Inc',
    contactPerson: 'Sarah Johnson',
    email: 'sarah@metrorealestate.com',
    phone: '+1 (555) 234-5678',
    billingAddress: '789 Business Blvd, City, State 12345',
    paymentTerms: 45,
    creditLimit: 150000,
    active: true,
    createdAt: new Date(2024, 1, 20).toISOString(),
    updatedAt: new Date(2024, 1, 20).toISOString()
  },
  {
    id: '3',
    companyId: '1',
    type: 'personal',
    name: 'Robert Williams',
    email: 'robert.williams@email.com',
    phone: '+1 (555) 456-7890',
    billingAddress: '555 Residential Lane, City, State 12345',
    siteAddress: '555 Residential Lane, City, State 12345',
    paymentTerms: 15,
    active: true,
    createdAt: new Date(2024, 2, 25).toISOString(),
    updatedAt: new Date(2024, 2, 25).toISOString()
  },
  {
    id: '4',
    companyId: '1',
    type: 'personal',
    name: 'Emily Davis',
    email: 'emily.davis@email.com',
    phone: '+1 (555) 567-8901',
    billingAddress: '789 Home Ave, City, State 12345',
    paymentTerms: 30,
    active: true,
    createdAt: new Date(2024, 3, 5).toISOString(),
    updatedAt: new Date(2024, 3, 5).toISOString()
  }
];

// Initialize demo data
if (!storage.get(CLIENTS_KEY)) {
  storage.set(CLIENTS_KEY, demoClients);
}

export const clientsService = {
  getAll: (): Client[] => {
    return storage.get<Client[]>(CLIENTS_KEY) || [];
  },

  getById: (id: string): Client | null => {
    const clients = clientsService.getAll();
    return clients.find(c => c.id === id) || null;
  },

  create: (clientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Client => {
    const clients = clientsService.getAll();
    const newClient: Client = {
      ...clientData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    clients.push(newClient);
    storage.set(CLIENTS_KEY, clients);
    return newClient;
  },

  update: (id: string, clientData: Partial<Client>): Client | null => {
    const clients = clientsService.getAll();
    const index = clients.findIndex(c => c.id === id);
    
    if (index === -1) return null;
    
    clients[index] = {
      ...clients[index],
      ...clientData,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString()
    };
    
    storage.set(CLIENTS_KEY, clients);
    return clients[index];
  },

  delete: (id: string): boolean => {
    const clients = clientsService.getAll();
    const filtered = clients.filter(c => c.id !== id);
    
    if (filtered.length === clients.length) return false;
    
    storage.set(CLIENTS_KEY, filtered);
    return true;
  },

  search: (query: string): Client[] => {
    const clients = clientsService.getAll();
    const lowerQuery = query.toLowerCase();
    
    return clients.filter(c => 
      c.name.toLowerCase().includes(lowerQuery) ||
      c.contactPerson.toLowerCase().includes(lowerQuery) ||
      c.email.toLowerCase().includes(lowerQuery) ||
      c.phone.includes(query)
    );
  }
};
