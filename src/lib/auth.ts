import { storage } from './storage';

export type UserRole = 'admin' | 'accountant' | 'manager' | 'field_user';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyId: string;
}

// Route permissions by role
export const rolePermissions: Record<UserRole, string[]> = {
  admin: ['*'], // Full access
  accountant: [
    '/dashboard',
    '/invoices',
    '/quotations',
    '/expenses',
    '/accounting',
    '/journal-entries',
    '/reports',
    '/assets',
    '/payroll',
    '/settings',
  ],
  manager: [
    '/dashboard',
    '/clients',
    '/projects',
    '/invoices',
    '/quotations',
    '/expenses',
    '/reports',
    '/settings',
  ],
  field_user: [
    '/dashboard',
    '/expenses',
    '/projects',
    '/settings',
  ],
};

// Navigation items with role visibility
export const navigationItems = [
  { path: '/dashboard', label: 'Dashboard', roles: ['admin', 'accountant', 'manager', 'field_user'] },
  { path: '/clients', label: 'Clients', roles: ['admin', 'manager'] },
  { path: '/projects', label: 'Projects', roles: ['admin', 'manager', 'field_user'] },
  { path: '/invoices', label: 'Invoices', roles: ['admin', 'accountant', 'manager'] },
  { path: '/quotations', label: 'Quotations', roles: ['admin', 'accountant', 'manager'] },
  { path: '/expenses', label: 'Expenses', roles: ['admin', 'accountant', 'manager', 'field_user'] },
  { path: '/accounting', label: 'Chart of Accounts', roles: ['admin', 'accountant'] },
  { path: '/journal-entries', label: 'Journal Entries', roles: ['admin', 'accountant'] },
  { path: '/reports', label: 'Reports', roles: ['admin', 'accountant', 'manager'] },
  { path: '/assets', label: 'Assets', roles: ['admin', 'accountant'] },
  { path: '/payroll', label: 'Payroll', roles: ['admin', 'accountant'] },
  { path: '/settings', label: 'Settings', roles: ['admin', 'accountant', 'manager', 'field_user'] },
];

const CURRENT_USER_KEY = 'current_user';
const USERS_KEY = 'users';

// Demo users for prototype
const demoUsers: User[] = [
  {
    id: '1',
    email: 'admin@demo.com',
    name: 'Admin User',
    role: 'admin',
    companyId: '1'
  },
  {
    id: '2',
    email: 'accountant@demo.com',
    name: 'Sarah Johnson',
    role: 'accountant',
    companyId: '1'
  },
  {
    id: '3',
    email: 'manager@demo.com',
    name: 'Mike Thompson',
    role: 'manager',
    companyId: '1'
  },
  {
    id: '4',
    email: 'field@demo.com',
    name: 'John Worker',
    role: 'field_user',
    companyId: '1'
  }
];

// Initialize demo users
if (!storage.get(USERS_KEY)) {
  storage.set(USERS_KEY, demoUsers);
}

export const auth = {
  login: (email: string, password: string): User | null => {
    const users = storage.get<User[]>(USERS_KEY) || demoUsers;
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (user) {
      storage.set(CURRENT_USER_KEY, user);
      return user;
    }
    return null;
  },

  logout: (): void => {
    storage.remove(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    return storage.get<User>(CURRENT_USER_KEY);
  },

  isAuthenticated: (): boolean => {
    return !!storage.get<User>(CURRENT_USER_KEY);
  },

  hasPermission: (path: string): boolean => {
    const user = storage.get<User>(CURRENT_USER_KEY);
    if (!user) return false;
    
    const permissions = rolePermissions[user.role];
    if (permissions.includes('*')) return true;
    
    return permissions.some(p => path.startsWith(p));
  },

  canAccessRoute: (path: string): boolean => {
    const user = storage.get<User>(CURRENT_USER_KEY);
    if (!user) return false;
    
    const permissions = rolePermissions[user.role];
    if (permissions.includes('*')) return true;
    
    return permissions.includes(path);
  },

  getRoleLabel: (role: UserRole): string => {
    const labels: Record<UserRole, string> = {
      admin: 'Administrator',
      accountant: 'Accountant',
      manager: 'Manager',
      field_user: 'Field User',
    };
    return labels[role];
  }
};
