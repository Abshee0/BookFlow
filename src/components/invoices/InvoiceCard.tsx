import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Invoice, InvoiceStatus } from "@/lib/invoices";
import { clientsService } from "@/lib/clients";
import { projectsService } from "@/lib/projects";
import { Edit, Trash2, FileText, Calendar, DollarSign, User, Briefcase, Download } from "lucide-react";
import { format } from "date-fns";
import { generateInvoicePDF } from "@/lib/pdf";
import { useToast } from "@/hooks/use-toast";

interface InvoiceCardProps {
  invoice: Invoice;
  amountPaid: number;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
  onRecordPayment: () => void;
}

const statusConfig: Record<InvoiceStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  draft: { label: "Draft", variant: "secondary" },
  sent: { label: "Sent", variant: "default" },
  paid: { label: "Paid", variant: "outline" },
  overdue: { label: "Overdue", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "outline" },
};

export function InvoiceCard({ invoice, amountPaid, onEdit, onDelete, onRecordPayment }: InvoiceCardProps) {
  const { toast } = useToast();
  const client = clientsService.getById(invoice.clientId);
  const project = invoice.projectId ? projectsService.getById(invoice.projectId) : null;
  const status = statusConfig[invoice.status];

  const isOverdue = invoice.status === 'sent' && new Date(invoice.dueDate) < new Date();
  const remainingAmount = invoice.total - amountPaid;
  const isPartiallyPaid = amountPaid > 0 && amountPaid < invoice.total;

  const handleDownloadPDF = () => {
    generateInvoicePDF(invoice);
    toast({ title: 'PDF generated', description: 'Invoice PDF downloaded' });
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-xl">{invoice.invoiceNumber}</CardTitle>
            </div>
            {client && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{client.name}</span>
              </div>
            )}
            {project && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Briefcase className="h-4 w-4" />
                <span>{project.name} ({project.code})</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isOverdue ? "destructive" : status.variant}>
              {isOverdue ? "Overdue" : status.label}
            </Badge>
            {isPartiallyPaid && (
              <Badge variant="outline">
                Partially Paid
              </Badge>
            )}
            {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
              <Button variant="default" size="sm" onClick={onRecordPayment}>
                <DollarSign className="h-4 w-4 mr-1" />
                Payment
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={handleDownloadPDF} title="Download PDF">
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onEdit(invoice)}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(invoice)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Issue Date</span>
            </div>
            <p className="font-medium">{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Due Date</span>
            </div>
            <p className="font-medium">{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</p>
          </div>

          {invoice.paymentDate && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Payment Date</span>
              </div>
              <p className="font-medium">{format(new Date(invoice.paymentDate), 'MMM dd, yyyy')}</p>
            </div>
          )}
        </div>

        <div className="border-t pt-4">
          <h4 className="text-sm font-semibold mb-2">Line Items</h4>
          <div className="space-y-2">
            {invoice.lineItems.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {item.description} ({item.quantity} × ${item.rate.toFixed(2)})
                </span>
                <span className="font-medium">${item.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">${invoice.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax ({invoice.taxRate}%)</span>
            <span className="font-medium">${invoice.taxAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t">
            <span className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Total
            </span>
            <span>${invoice.total.toFixed(2)}</span>
          </div>
        </div>

        {amountPaid > 0 && (
          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Amount Paid</span>
              <span className="text-green-600 font-medium">${amountPaid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span>Balance Due</span>
              <span className={remainingAmount > 0 ? "text-orange-600" : "text-green-600"}>
                ${remainingAmount.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {invoice.notes && (
          <div className="border-t pt-4">
            <p className="text-sm text-muted-foreground">{invoice.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
