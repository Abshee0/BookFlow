import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvoiceCard } from "@/components/invoices/InvoiceCard";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { PaymentDialog } from "@/components/invoices/PaymentDialog";
import { Invoice, InvoiceStatus, invoicesService, calculateInvoiceTotals } from "@/lib/invoices";
import { paymentsService } from "@/lib/payments";
import { journalEntriesService } from "@/lib/journalEntries";
import { clientsService } from "@/lib/clients";
import { Plus, Search, FileText, DollarSign, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type FilterType = 'all' | InvoiceStatus;

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>(invoicesService.getAll());
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterType>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | undefined>();
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | undefined>();
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const { toast } = useToast();

  const statistics = invoicesService.getStatistics();

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         invoice.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || invoice.status === filterStatus;
    
    // Check if sent invoices are overdue
    if (invoice.status === 'sent' && new Date(invoice.dueDate) < new Date()) {
      // Don't modify the original invoice, just for display filtering
      return matchesSearch && (filterStatus === 'all' || filterStatus === 'overdue' || filterStatus === 'sent');
    }
    
    return matchesSearch && matchesFilter;
  });

  const handleCreateInvoice = (data: any) => {
    const { subtotal, taxAmount, total } = calculateInvoiceTotals(data.lineItems, data.taxRate);
    
    const invoiceData = {
      ...data,
      subtotal,
      taxAmount,
      total,
      invoiceNumber: "",
      projectId: data.projectId || undefined,
      paymentDate: data.paymentDate || undefined,
    };

    if (editingInvoice) {
      invoicesService.update(editingInvoice.id, invoiceData);
      toast({
        title: "Invoice updated",
        description: "The invoice has been successfully updated.",
      });
    } else {
      const invoice = invoicesService.create(invoiceData);
      
      // Create journal entry for new invoice
      try {
        const client = clientsService.getById(invoice.clientId);
        if (client) {
          journalEntriesService.createInvoiceEntry(
            invoice.id,
            client.name,
            invoice.total,
            invoice.issueDate
          );
        }
      } catch (error) {
        console.error('Failed to create journal entry:', error);
      }
      
      toast({
        title: "Invoice created",
        description: "The invoice has been successfully created.",
      });
    }

    setInvoices(invoicesService.getAll());
    setIsFormOpen(false);
    setEditingInvoice(undefined);
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setIsFormOpen(true);
  };

  const handleDeleteInvoice = (invoice: Invoice) => {
    setDeletingInvoice(invoice);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deletingInvoice) {
      invoicesService.delete(deletingInvoice.id);
      setInvoices(invoicesService.getAll());
      toast({
        title: "Invoice deleted",
        description: "The invoice has been successfully deleted.",
      });
    }
    setIsDeleteDialogOpen(false);
    setDeletingInvoice(undefined);
  };

  const handleRecordPayment = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setPaymentDialogOpen(true);
  };

  const handlePaymentSubmit = (data: any) => {
    if (!selectedInvoice) return;

    // Create payment record
    paymentsService.create({
      invoiceId: selectedInvoice.id,
      amount: data.amount,
      paymentDate: data.paymentDate,
      paymentMethod: data.paymentMethod,
      referenceNumber: data.referenceNumber,
      notes: data.notes,
    });

    // Create journal entry for payment
    try {
      const client = clientsService.getById(selectedInvoice.clientId);
      if (client) {
        journalEntriesService.createPaymentEntry(
          selectedInvoice.id,
          client.name,
          data.amount,
          data.paymentDate,
          data.paymentMethod
        );
      }
    } catch (error) {
      console.error('Failed to create payment journal entry:', error);
    }

    // Update invoice status based on total payments
    const totalPaid = paymentsService.getTotalPaidForInvoice(selectedInvoice.id);
    if (totalPaid >= selectedInvoice.total) {
      invoicesService.update(selectedInvoice.id, {
        status: 'paid',
        paymentDate: data.paymentDate,
      });
    }

    toast({
      title: "Payment recorded",
      description: "The payment has been successfully recorded.",
    });
    
    setInvoices(invoicesService.getAll());
    setPaymentDialogOpen(false);
    setSelectedInvoice(null);
  };

  const getStatusCount = (status: FilterType): number => {
    if (status === 'all') return invoices.length;
    if (status === 'overdue') {
      return invoices.filter(inv => 
        inv.status === 'sent' && new Date(inv.dueDate) < new Date()
      ).length;
    }
    return invoices.filter(inv => inv.status === status).length;
  };

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Invoices</h1>
            <p className="text-muted-foreground">Manage invoices, track payments, and monitor revenue</p>
          </div>
          <Button onClick={() => {
            setEditingInvoice(undefined);
            setIsFormOpen(true);
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Create Invoice
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${statistics.totalInvoiced.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{invoices.length} total invoices</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Paid</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${statistics.totalPaid.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{statistics.paidCount} paid invoices</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${statistics.totalOutstanding.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Awaiting payment</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${statistics.totalOverdue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{statistics.overdueCount} overdue invoices</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search invoices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Tabs value={filterStatus} onValueChange={(value) => setFilterStatus(value as FilterType)}>
            <TabsList>
              <TabsTrigger value="all">
                All ({getStatusCount('all')})
              </TabsTrigger>
              <TabsTrigger value="draft">
                Draft ({getStatusCount('draft')})
              </TabsTrigger>
              <TabsTrigger value="sent">
                Sent ({getStatusCount('sent')})
              </TabsTrigger>
              <TabsTrigger value="paid">
                Paid ({getStatusCount('paid')})
              </TabsTrigger>
              <TabsTrigger value="overdue">
                Overdue ({getStatusCount('overdue')})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredInvoices.map((invoice) => {
            const amountPaid = paymentsService.getTotalPaidForInvoice(invoice.id);
            return (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                amountPaid={amountPaid}
                onEdit={handleEditInvoice}
                onDelete={handleDeleteInvoice}
                onRecordPayment={() => handleRecordPayment(invoice)}
              />
            );
          })}
        </div>

        {filteredInvoices.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No invoices found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || filterStatus !== 'all'
                ? "Try adjusting your search or filter."
                : "Get started by creating your first invoice."}
            </p>
            {!searchQuery && filterStatus === 'all' && (
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Invoice
              </Button>
            )}
          </div>
        )}

        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingInvoice ? "Edit Invoice" : "Create New Invoice"}</DialogTitle>
            </DialogHeader>
            <InvoiceForm
              invoice={editingInvoice}
              onSubmit={handleCreateInvoice}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingInvoice(undefined);
              }}
            />
          </DialogContent>
        </Dialog>

        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the invoice "{deletingInvoice?.invoiceNumber}". This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {selectedInvoice && (
          <PaymentDialog
            open={paymentDialogOpen}
            onOpenChange={setPaymentDialogOpen}
            invoice={selectedInvoice}
            amountPaid={paymentsService.getTotalPaidForInvoice(selectedInvoice.id)}
            onSubmit={handlePaymentSubmit}
          />
        )}
      </div>
    );
  }
