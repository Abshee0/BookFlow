import { useState } from 'react';
import { Plus, Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { chartOfAccountsService, AccountType } from '@/lib/chartOfAccounts';
import { AccountCard } from '@/components/accounting/AccountCard';
import { AccountForm } from '@/components/accounting/AccountForm';
import { ImportDialog } from '@/components/ImportDialog';
import { exportToCSV } from '@/lib/csvImport';
import { useToast } from '@/hooks/use-toast';

const Accounting = () => {
  const [accounts, setAccounts] = useState(chartOfAccountsService.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<AccountType | 'all'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { toast } = useToast();

  const refreshAccounts = () => {
    setAccounts(chartOfAccountsService.getAll());
  };

  const handleExport = () => {
    const exportData = accounts.map(a => ({
      code: a.code,
      name: a.name,
      type: a.type,
      description: a.description || '',
      balance: a.balance,
    }));
    exportToCSV(exportData, 'chart-of-accounts-export');
    toast({ title: 'Export complete', description: 'Accounts exported to CSV' });
  };

  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         account.code.includes(searchQuery);
    const matchesType = selectedType === 'all' || account.type === selectedType;
    return matchesSearch && matchesType && account.active;
  });

  const totals = chartOfAccountsService.getTotalsByType();

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Chart of Accounts</h1>
          <p className="text-muted-foreground">Manage your accounting structure</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <ImportDialog onImportComplete={refreshAccounts} />
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Account
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Account</DialogTitle>
              </DialogHeader>
              <AccountForm
                onSuccess={() => {
                  refreshAccounts();
                  setIsFormOpen(false);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-card p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">Assets</p>
          <p className="text-2xl font-bold">${totals.asset.toLocaleString()}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">Liabilities</p>
          <p className="text-2xl font-bold">${totals.liability.toLocaleString()}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">Equity</p>
          <p className="text-2xl font-bold">${totals.equity.toLocaleString()}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">Income</p>
          <p className="text-2xl font-bold">${totals.income.toLocaleString()}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">Expenses</p>
          <p className="text-2xl font-bold">${totals.expense.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search accounts by name or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs value={selectedType} onValueChange={(v) => setSelectedType(v as AccountType | 'all')}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="asset">Assets</TabsTrigger>
          <TabsTrigger value="liability">Liabilities</TabsTrigger>
          <TabsTrigger value="equity">Equity</TabsTrigger>
          <TabsTrigger value="income">Income</TabsTrigger>
          <TabsTrigger value="expense">Expenses</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedType} className="space-y-4">
          {filteredAccounts.length === 0 ? (
            <div className="text-center py-12 bg-muted/50 rounded-lg">
              <p className="text-muted-foreground">No accounts found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredAccounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onUpdate={refreshAccounts}
                  onDelete={refreshAccounts}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Accounting;
