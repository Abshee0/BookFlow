import { useState } from 'react';
import { Plus, Search, Building2, User, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import ClientCard from '@/components/clients/ClientCard';
import ClientForm from '@/components/clients/ClientForm';
import { ImportDialog } from '@/components/ImportDialog';
import { clientsService, Client, ClientType } from '@/lib/clients';
import { exportToCSV } from '@/lib/csvImport';
import { auth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

const Clients = () => {
  const [clients, setClients] = useState<Client[]>(clientsService.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | ClientType>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);
  const { toast } = useToast();
  const currentUser = auth.getCurrentUser();

  const filteredClients = (searchQuery
    ? clientsService.search(searchQuery)
    : clients
  ).filter(client => filterType === 'all' || client.type === filterType);

  const businessCount = clients.filter(c => c.type === 'business').length;
  const personalCount = clients.filter(c => c.type === 'personal').length;

  const handleCreateClient = (data: any) => {
    const newClient = clientsService.create({
      ...data,
      companyId: currentUser?.companyId || '1',
      active: true,
    });
    
    setClients(clientsService.getAll());
    setIsFormOpen(false);
    
    toast({
      title: 'Client created',
      description: `${newClient.name} has been added successfully.`,
    });
  };

  const handleUpdateClient = (data: any) => {
    if (!editingClient) return;
    
    const updated = clientsService.update(editingClient.id, data);
    
    if (updated) {
      setClients(clientsService.getAll());
      setEditingClient(null);
      setIsFormOpen(false);
      
      toast({
        title: 'Client updated',
        description: `${updated.name} has been updated successfully.`,
      });
    }
  };

  const handleDeleteClient = () => {
    if (!deletingClient) return;
    
    const success = clientsService.delete(deletingClient.id);
    
    if (success) {
      setClients(clientsService.getAll());
      toast({
        title: 'Client deleted',
        description: `${deletingClient.name} has been removed.`,
      });
    }
    
    setDeletingClient(null);
  };

  const handleEditClick = (client: Client) => {
    setEditingClient(client);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingClient(null);
  };

  const handleExport = () => {
    const exportData = clients.map(c => ({
      type: c.type,
      name: c.name,
      contact_person: c.contactPerson || '',
      email: c.email,
      phone: c.phone,
      billing_address: c.billingAddress,
      site_address: c.siteAddress || '',
      payment_terms: c.paymentTerms,
      credit_limit: c.creditLimit || '',
    }));
    exportToCSV(exportData, 'clients-export');
    toast({ title: 'Export complete', description: 'Clients exported to CSV' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Clients</h1>
          <p className="text-muted-foreground">Manage business and personal clients</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <ImportDialog onImportComplete={() => setClients(clientsService.getAll())} />
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Client
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Tabs value={filterType} onValueChange={(v) => setFilterType(v as typeof filterType)} className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger value="all" className="gap-2">
              All ({clients.length})
            </TabsTrigger>
            <TabsTrigger value="business" className="gap-2">
              <Building2 className="h-4 w-4" />
              Business ({businessCount})
            </TabsTrigger>
            <TabsTrigger value="personal" className="gap-2">
              <User className="h-4 w-4" />
              Personal ({personalCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="text-sm text-muted-foreground whitespace-nowrap">
          {filteredClients.length} result{filteredClients.length !== 1 ? 's' : ''}
        </div>
      </div>

      {filteredClients.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            {searchQuery ? 'No clients found matching your search.' : 'No clients yet. Add your first client to get started.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client) => (
            <ClientCard
              key={client.id}
              client={client}
              onEdit={handleEditClick}
              onDelete={setDeletingClient}
            />
          ))}
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={handleFormClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingClient ? 'Edit Client' : 'Add New Client'}
            </DialogTitle>
            <DialogDescription>
              {editingClient
                ? 'Update client information and contact details.'
                : 'Choose between business or personal client and enter their details. Fields marked with * are required.'}
            </DialogDescription>
          </DialogHeader>
          <ClientForm
            client={editingClient || undefined}
            onSubmit={editingClient ? handleUpdateClient : handleCreateClient}
            onCancel={handleFormClose}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingClient} onOpenChange={() => setDeletingClient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Client</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deletingClient?.name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteClient}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Clients;
