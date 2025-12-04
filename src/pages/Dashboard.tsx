import { useMemo } from 'react';
import { 
  DollarSign, 
  Users, 
  Briefcase, 
  FileText, 
  TrendingUp, 
  TrendingDown,
  AlertCircle,
  ArrowRight,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { invoicesService } from '@/lib/invoices';
import { expensesService, categoryLabels, ExpenseCategory } from '@/lib/expenses';
import { projectsService } from '@/lib/projects';
import { clientsService } from '@/lib/clients';
import { payslipsService, employeesService } from '@/lib/payroll';

const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

const Dashboard = () => {
  // Fetch real data
  const invoices = invoicesService.getAll();
  const invoiceStats = invoicesService.getStatistics();
  const expenses = expensesService.getAll();
  const projects = projectsService.getAll();
  const clients = clientsService.getAll();
  const payrollStats = payslipsService.getStatistics();
  const expensesByCategory = expensesService.getTotalByCategory();

  // Calculate metrics
  const totalRevenue = invoiceStats.totalPaid;
  const totalExpenses = expensesService.getTotalExpenses();
  const netIncome = totalRevenue - totalExpenses;
  const activeProjects = projects.filter(p => p.status === 'in-progress').length;
  const overdueInvoices = invoices.filter(
    inv => inv.status === 'sent' && new Date(inv.dueDate) < new Date()
  );

  // Prepare chart data
  const expensePieData = useMemo(() => {
    return Object.entries(expensesByCategory)
      .filter(([_, value]) => value > 0)
      .map(([category, value]) => ({
        name: categoryLabels[category as ExpenseCategory],
        value: value,
      }));
  }, [expensesByCategory]);

  const projectBudgetData = useMemo(() => {
    return projects
      .filter(p => p.status === 'in-progress')
      .slice(0, 5)
      .map(p => ({
        name: p.code,
        budget: p.budget,
        actual: p.actualCosts,
        remaining: Math.max(0, p.budget - p.actualCosts),
      }));
  }, [projects]);

  const monthlyRevenueData = useMemo(() => {
    const months: Record<string, { revenue: number; expenses: number }> = {};
    
    invoices.forEach(inv => {
      if (inv.status === 'paid') {
        const month = inv.issueDate.substring(0, 7);
        if (!months[month]) months[month] = { revenue: 0, expenses: 0 };
        months[month].revenue += inv.total;
      }
    });
    
    expenses.forEach(exp => {
      const month = exp.date.substring(0, 7);
      if (!months[month]) months[month] = { revenue: 0, expenses: 0 };
      months[month].expenses += exp.amount;
    });

    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, data]) => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' }),
        revenue: data.revenue,
        expenses: data.expenses,
      }));
  }, [invoices, expenses]);

  const recentInvoices = invoices
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
    .slice(0, 5);

  const stats = [
    {
      title: 'Total Revenue',
      value: `$${totalRevenue.toLocaleString()}`,
      change: `${invoiceStats.paidCount} paid`,
      icon: DollarSign,
      trend: 'up' as const,
      color: 'text-green-600',
    },
    {
      title: 'Outstanding',
      value: `$${invoiceStats.totalOutstanding.toLocaleString()}`,
      change: `${overdueInvoices.length} overdue`,
      icon: Clock,
      trend: overdueInvoices.length > 0 ? 'down' as const : 'up' as const,
      color: overdueInvoices.length > 0 ? 'text-orange-600' : 'text-blue-600',
    },
    {
      title: 'Active Projects',
      value: activeProjects.toString(),
      change: `${projects.length} total`,
      icon: Briefcase,
      trend: 'up' as const,
      color: 'text-blue-600',
    },
    {
      title: 'Total Clients',
      value: clients.filter(c => c.active).length.toString(),
      change: `${clients.length} registered`,
      icon: Users,
      trend: 'up' as const,
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Your business at a glance</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/invoices">
              <FileText className="mr-2 h-4 w-4" />
              New Invoice
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={`text-xs flex items-center gap-1 mt-1 ${
                stat.trend === 'up' ? 'text-green-600' : 'text-orange-600'
              }`}>
                {stat.trend === 'up' ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Net Income Card */}
      <Card className={netIncome >= 0 ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Net Income (Revenue - Expenses)</p>
              <p className={`text-3xl font-bold ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${netIncome.toLocaleString()}
              </p>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <p>Revenue: ${totalRevenue.toLocaleString()}</p>
              <p>Expenses: ${totalExpenses.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Revenue & Expenses Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Revenue & Expenses Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyRevenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={monthlyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" strokeWidth={2} name="Revenue" />
                  <Line type="monotone" dataKey="expenses" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Expenses" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expenses by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Expenses by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {expensePieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {expensePieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, '']} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No expenses recorded
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Project Budgets */}
      {projectBudgetData.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Active Project Budgets</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/projects">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={projectBudgetData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" tickFormatter={(v) => `$${v / 1000}k`} />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, '']} />
                <Legend />
                <Bar dataKey="actual" stackId="a" fill="hsl(var(--chart-1))" name="Spent" />
                <Bar dataKey="remaining" stackId="a" fill="hsl(var(--chart-3))" name="Remaining" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Bottom Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Recent Invoices */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Invoices</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/invoices">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentInvoices.map((invoice) => {
                const client = clientsService.getById(invoice.clientId);
                return (
                  <div key={invoice.id} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">{invoice.invoiceNumber}</p>
                      <p className="text-sm text-muted-foreground">{client?.name || 'Unknown'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${invoice.total.toLocaleString()}</p>
                      <Badge 
                        variant={invoice.status === 'paid' ? 'outline' : invoice.status === 'overdue' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
              {recentInvoices.length === 0 && (
                <p className="text-muted-foreground text-center py-4">No invoices yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alerts & Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Alerts & Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overdueInvoices.length > 0 && (
                <div className="flex gap-3 p-3 bg-orange-500/10 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-orange-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{overdueInvoices.length} invoice{overdueInvoices.length > 1 ? 's' : ''} overdue</p>
                    <p className="text-xs text-muted-foreground">
                      Total: ${overdueInvoices.reduce((sum, inv) => sum + inv.total, 0).toLocaleString()}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/invoices">View</Link>
                  </Button>
                </div>
              )}
              
              {payrollStats.pendingPayslips > 0 && (
                <div className="flex gap-3 p-3 bg-blue-500/10 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{payrollStats.pendingPayslips} pending payslip{payrollStats.pendingPayslips > 1 ? 's' : ''}</p>
                    <p className="text-xs text-muted-foreground">This month</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/payroll">Process</Link>
                  </Button>
                </div>
              )}

              {overdueInvoices.length === 0 && payrollStats.pendingPayslips === 0 && (
                <div className="flex gap-3 p-3 bg-green-500/10 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">All caught up!</p>
                    <p className="text-xs text-muted-foreground">No pending actions</p>
                  </div>
                </div>
              )}

              {/* Payroll Summary */}
              <div className="pt-3 border-t">
                <p className="text-sm font-medium mb-2">Payroll Summary</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-muted/50 p-2 rounded">
                    <p className="text-muted-foreground text-xs">Employees</p>
                    <p className="font-medium">{payrollStats.totalEmployees}</p>
                  </div>
                  <div className="bg-muted/50 p-2 rounded">
                    <p className="text-muted-foreground text-xs">Monthly Payroll</p>
                    <p className="font-medium">${payrollStats.monthlyPayroll.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
