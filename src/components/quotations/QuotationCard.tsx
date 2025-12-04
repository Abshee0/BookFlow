import { Edit, Trash2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Quotation, quotationsService, quotationStatusLabels } from '@/lib/quotations';
import { clientsService } from '@/lib/clients';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { QuotationForm } from './QuotationForm';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useState } from 'react';
import { invoicesService } from '@/lib/invoices';
import { useNavigate } from 'react-router-dom';
import { generateQuotationPDF } from '@/lib/pdf';
import { Download } from 'lucide-react';

interface QuotationCardProps {
  quotation: Quotation;
  onUpdate: () => void;
  onDelete: () => void;
}

export const QuotationCard = ({ quotation, onUpdate, onDelete }: QuotationCardProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const client = clientsService.getById(quotation.clientId);

  const handleDownloadPDF = () => {
    generateQuotationPDF(quotation);
    toast({
      title: 'PDF generated',
      description: 'Quotation PDF has been downloaded',
    });
  };

  const handleDelete = () => {
    if (quotationsService.delete(quotation.id)) {
      toast({
        title: 'Quotation deleted',
        description: 'Quotation has been deleted successfully',
      });
      onDelete();
    }
  };

  const handleConvertToInvoice = () => {
    try {
      const invoice = invoicesService.create({
        invoiceNumber: '',
        clientId: quotation.clientId,
        projectId: quotation.projectId,
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        lineItems: quotation.lineItems,
        subtotal: quotation.subtotal,
        taxRate: quotation.taxRate,
        taxAmount: quotation.taxAmount,
        total: quotation.total,
        status: 'draft',
        notes: quotation.notes,
      });

      quotationsService.update(quotation.id, {
        status: 'converted',
        convertedToInvoiceId: invoice.id,
      });

      toast({
        title: 'Invoice created',
        description: 'Quotation has been converted to an invoice',
      });
      
      navigate('/invoices');
      onUpdate();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to convert quotation to invoice',
        variant: 'destructive',
      });
    }
  };

  const statusColor = {
    draft: 'bg-gray-500/10 text-gray-500',
    sent: 'bg-blue-500/10 text-blue-500',
    accepted: 'bg-green-500/10 text-green-500',
    rejected: 'bg-red-500/10 text-red-500',
    converted: 'bg-purple-500/10 text-purple-500',
    expired: 'bg-orange-500/10 text-orange-500',
  }[quotation.status];

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline">{quotation.quotationNumber}</Badge>
            <Badge className={statusColor}>{quotationStatusLabels[quotation.status]}</Badge>
          </div>
          <h3 className="font-semibold text-lg mb-2">{client?.name || 'Unknown Client'}</h3>
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            <div>
              <p className="text-muted-foreground">Issue Date:</p>
              <p>{new Date(quotation.issueDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Valid Until:</p>
              <p>{new Date(quotation.validUntil).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Items:</p>
              <p>{quotation.lineItems.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total:</p>
              <p className="font-bold text-lg">${quotation.total.toLocaleString()}</p>
            </div>
          </div>
          {quotation.notes && (
            <p className="text-sm text-muted-foreground">{quotation.notes}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={handleDownloadPDF} title="Download PDF">
            <Download className="h-4 w-4" />
          </Button>
          {quotation.status === 'sent' && (
            <Button variant="outline" size="sm" onClick={handleConvertToInvoice}>
              <FileText className="h-4 w-4 mr-2" />
              Convert to Invoice
            </Button>
          )}
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Quotation</DialogTitle>
              </DialogHeader>
              <QuotationForm
                quotation={quotation}
                onSuccess={() => {
                  onUpdate();
                  setIsEditOpen(false);
                }}
              />
            </DialogContent>
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Quotation</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this quotation? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
};
