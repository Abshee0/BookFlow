import { storage } from './storage';
import { journalEntriesService } from './journalEntries';
import { chartOfAccountsService } from './chartOfAccounts';

export interface Employee {
  id: string;
  employeeNumber: string;
  name: string;
  position: string;
  department?: string;
  email?: string;
  phone?: string;
  basicSalary: number;
  active: boolean;
  hireDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payslip {
  id: string;
  payslipNumber: string;
  employeeId: string;
  employeeName: string;
  period: string; // YYYY-MM format
  payDate: string;
  basicSalary: number;
  deductions: number;
  netPay: number;
  paid: boolean;
  paidDate?: string;
  createdAt: string;
  updatedAt: string;
}

const EMPLOYEES_KEY = 'employees';
const PAYSLIPS_KEY = 'payslips';

const generateEmployeeNumber = (existingEmployees: Employee[]): string => {
  const count = existingEmployees.length + 1;
  return `EMP-${String(count).padStart(4, '0')}`;
};

const generatePayslipNumber = (existingPayslips: Payslip[]): string => {
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const count = existingPayslips.filter(p => 
    p.payslipNumber.startsWith(`PAY-${year}-${month}`)
  ).length + 1;
  return `PAY-${year}-${month}-${String(count).padStart(4, '0')}`;
};

export const employeesService = {
  getAll(): Employee[] {
    return storage.get<Employee[]>(EMPLOYEES_KEY) || [];
  },

  getById(id: string): Employee | null {
    const employees = this.getAll();
    return employees.find(e => e.id === id) || null;
  },

  getActive(): Employee[] {
    return this.getAll().filter(e => e.active);
  },

  create(employeeData: Omit<Employee, 'id' | 'employeeNumber' | 'createdAt' | 'updatedAt'>): Employee {
    const employees = this.getAll();
    const now = new Date().toISOString();
    
    const newEmployee: Employee = {
      ...employeeData,
      id: Date.now().toString(),
      employeeNumber: generateEmployeeNumber(employees),
      createdAt: now,
      updatedAt: now,
    };

    employees.push(newEmployee);
    storage.set(EMPLOYEES_KEY, employees);
    return newEmployee;
  },

  update(id: string, employeeData: Partial<Employee>): Employee | null {
    const employees = this.getAll();
    const index = employees.findIndex(e => e.id === id);
    
    if (index === -1) return null;

    const updatedEmployee: Employee = {
      ...employees[index],
      ...employeeData,
      id: employees[index].id,
      employeeNumber: employees[index].employeeNumber,
      createdAt: employees[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    employees[index] = updatedEmployee;
    storage.set(EMPLOYEES_KEY, employees);
    return updatedEmployee;
  },

  delete(id: string): boolean {
    const employees = this.getAll();
    const filtered = employees.filter(e => e.id !== id);
    
    if (filtered.length === employees.length) return false;
    
    storage.set(EMPLOYEES_KEY, filtered);
    return true;
  }
};

export const payslipsService = {
  getAll(): Payslip[] {
    return storage.get<Payslip[]>(PAYSLIPS_KEY) || [];
  },

  getById(id: string): Payslip | null {
    const payslips = this.getAll();
    return payslips.find(p => p.id === id) || null;
  },

  getByEmployee(employeeId: string): Payslip[] {
    return this.getAll().filter(p => p.employeeId === employeeId);
  },

  getByPeriod(period: string): Payslip[] {
    return this.getAll().filter(p => p.period === period);
  },

  create(payslipData: Omit<Payslip, 'id' | 'payslipNumber' | 'netPay' | 'createdAt' | 'updatedAt'>): Payslip {
    const payslips = this.getAll();
    const now = new Date().toISOString();
    
    const netPay = payslipData.basicSalary - payslipData.deductions;
    
    const newPayslip: Payslip = {
      ...payslipData,
      id: Date.now().toString(),
      payslipNumber: generatePayslipNumber(payslips),
      netPay,
      createdAt: now,
      updatedAt: now,
    };

    payslips.push(newPayslip);
    storage.set(PAYSLIPS_KEY, payslips);

    // Create journal entry for salary expense
    if (newPayslip.paid) {
      this.createSalaryEntry(newPayslip);
    }

    return newPayslip;
  },

  update(id: string, payslipData: Partial<Payslip>): Payslip | null {
    const payslips = this.getAll();
    const index = payslips.findIndex(p => p.id === id);
    
    if (index === -1) return null;

    const updatedPayslip: Payslip = {
      ...payslips[index],
      ...payslipData,
      id: payslips[index].id,
      payslipNumber: payslips[index].payslipNumber,
      createdAt: payslips[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    // Recalculate net pay if basic salary or deductions changed
    if (payslipData.basicSalary !== undefined || payslipData.deductions !== undefined) {
      updatedPayslip.netPay = updatedPayslip.basicSalary - updatedPayslip.deductions;
    }

    payslips[index] = updatedPayslip;
    storage.set(PAYSLIPS_KEY, payslips);

    // Create journal entry if marked as paid
    if (payslipData.paid && !payslips[index].paid) {
      this.createSalaryEntry(updatedPayslip);
    }

    return updatedPayslip;
  },

  delete(id: string): boolean {
    const payslips = this.getAll();
    const filtered = payslips.filter(p => p.id !== id);
    
    if (filtered.length === payslips.length) return false;
    
    storage.set(PAYSLIPS_KEY, filtered);
    return true;
  },

  createSalaryEntry(payslip: Payslip): void {
    const salaryExpenseAccount = chartOfAccountsService.getByCode('6000');
    const salaryPayableAccount = chartOfAccountsService.getByCode('2100');

    if (!salaryExpenseAccount || !salaryPayableAccount) return;

    journalEntriesService.create({
      date: payslip.payDate,
      type: 'payroll',
      description: `Salary - ${payslip.employeeName} (${payslip.period})`,
      lines: [
        {
          id: '1',
          accountId: salaryExpenseAccount.id,
          accountCode: salaryExpenseAccount.code,
          accountName: salaryExpenseAccount.name,
          debit: payslip.basicSalary,
          credit: 0,
          description: `Gross salary for ${payslip.employeeName}`,
        },
        {
          id: '2',
          accountId: salaryPayableAccount.id,
          accountCode: salaryPayableAccount.code,
          accountName: salaryPayableAccount.name,
          debit: 0,
          credit: payslip.netPay,
          description: `Net pay for ${payslip.employeeName}`,
        },
      ],
      referenceId: payslip.id,
      referenceType: 'payroll',
      posted: true,
    });
  },

  getStatistics() {
    const payslips = this.getAll();
    const currentMonth = new Date().toISOString().substring(0, 7);
    const currentMonthPayslips = payslips.filter(p => p.period === currentMonth);
    
    return {
      totalEmployees: employeesService.getActive().length,
      monthlyPayroll: currentMonthPayslips.reduce((sum, p) => sum + p.netPay, 0),
      paidPayslips: currentMonthPayslips.filter(p => p.paid).length,
      pendingPayslips: currentMonthPayslips.filter(p => !p.paid).length,
    };
  }
};
