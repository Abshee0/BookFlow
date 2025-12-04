import { useState } from 'react';
import { Plus, Search, Users, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { employeesService, payslipsService } from '@/lib/payroll';
import { EmployeeCard } from '@/components/payroll/EmployeeCard';
import { EmployeeForm } from '@/components/payroll/EmployeeForm';
import { PayslipCard } from '@/components/payroll/PayslipCard';
import { PayslipForm } from '@/components/payroll/PayslipForm';

const Payroll = () => {
  const [employees, setEmployees] = useState(employeesService.getAll());
  const [payslips, setPayslips] = useState(payslipsService.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [isEmployeeFormOpen, setIsEmployeeFormOpen] = useState(false);
  const [isPayslipFormOpen, setIsPayslipFormOpen] = useState(false);

  const refreshData = () => {
    setEmployees(employeesService.getAll());
    setPayslips(payslipsService.getAll());
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.employeeNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPayslips = payslips.filter(payslip =>
    payslip.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    payslip.payslipNumber.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => new Date(b.payDate).getTime() - new Date(a.payDate).getTime());

  const stats = payslipsService.getStatistics();

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Payroll Management</h1>
          <p className="text-muted-foreground">Manage employees and payroll</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card p-4 rounded-lg border">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Total Employees</p>
          </div>
          <p className="text-2xl font-bold">{stats.totalEmployees}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Monthly Payroll</p>
          </div>
          <p className="text-2xl font-bold">${stats.monthlyPayroll.toLocaleString()}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">Paid This Month</p>
          <p className="text-2xl font-bold text-green-600">{stats.paidPayslips}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">Pending Payslips</p>
          <p className="text-2xl font-bold text-orange-600">{stats.pendingPayslips}</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs defaultValue="employees">
        <TabsList>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="payslips">Payslips</TabsTrigger>
        </TabsList>

        <TabsContent value="employees" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isEmployeeFormOpen} onOpenChange={setIsEmployeeFormOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  New Employee
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Employee</DialogTitle>
                </DialogHeader>
                <EmployeeForm
                  onSuccess={() => {
                    refreshData();
                    setIsEmployeeFormOpen(false);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>

          {filteredEmployees.length === 0 ? (
            <div className="text-center py-12 bg-muted/50 rounded-lg">
              <p className="text-muted-foreground">No employees found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredEmployees.map((employee) => (
                <EmployeeCard
                  key={employee.id}
                  employee={employee}
                  onUpdate={refreshData}
                  onDelete={refreshData}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="payslips" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isPayslipFormOpen} onOpenChange={setIsPayslipFormOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Generate Payslip
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Generate Payslip</DialogTitle>
                </DialogHeader>
                <PayslipForm
                  onSuccess={() => {
                    refreshData();
                    setIsPayslipFormOpen(false);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>

          {filteredPayslips.length === 0 ? (
            <div className="text-center py-12 bg-muted/50 rounded-lg">
              <p className="text-muted-foreground">No payslips found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredPayslips.map((payslip) => (
                <PayslipCard
                  key={payslip.id}
                  payslip={payslip}
                  onUpdate={refreshData}
                  onDelete={refreshData}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Payroll;
