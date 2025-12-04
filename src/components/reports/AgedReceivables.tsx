import { reportsService } from '@/lib/reports';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { clientsService } from '@/lib/clients';

export const AgedReceivables = () => {
  const data = reportsService.getAgedReceivables();

  const renderInvoiceGroup = (title: string, invoices: any[], total: number, badgeColor: string) => {
    if (invoices.length === 0) return null;

    return (
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            {title}
            <Badge className={badgeColor}>{invoices.length}</Badge>
          </h3>
          <p className="text-lg font-bold">${total.toLocaleString()}</p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => {
              const client = clientsService.getById(invoice.clientId);
              const balance = invoice.total - invoice.amountPaid;
              return (
                <TableRow key={invoice.id}>
                  <TableCell className="font-mono">{invoice.invoiceNumber}</TableCell>
                  <TableCell>{client?.name || 'Unknown'}</TableCell>
                  <TableCell>{new Date(invoice.issueDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">${invoice.total.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-medium">${balance.toLocaleString()}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Aged Receivables Report</h2>
        <p className="text-muted-foreground">Outstanding invoices by age</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-green-500/10 p-4 rounded-lg border border-green-500/20">
          <p className="text-sm text-muted-foreground">Current (0-30 days)</p>
          <p className="text-2xl font-bold text-green-600">${data.current.total.toLocaleString()}</p>
        </div>
        <div className="bg-yellow-500/10 p-4 rounded-lg border border-yellow-500/20">
          <p className="text-sm text-muted-foreground">31-60 days</p>
          <p className="text-2xl font-bold text-yellow-600">${data.days30.total.toLocaleString()}</p>
        </div>
        <div className="bg-orange-500/10 p-4 rounded-lg border border-orange-500/20">
          <p className="text-sm text-muted-foreground">61-90 days</p>
          <p className="text-2xl font-bold text-orange-600">${data.days60.total.toLocaleString()}</p>
        </div>
        <div className="bg-red-500/10 p-4 rounded-lg border border-red-500/20">
          <p className="text-sm text-muted-foreground">90+ days</p>
          <p className="text-2xl font-bold text-red-600">${data.days90.total.toLocaleString()}</p>
        </div>
      </div>

      {renderInvoiceGroup('Current (0-30 days)', data.current.invoices, data.current.total, 'bg-green-500/10 text-green-600')}
      {renderInvoiceGroup('31-60 Days Overdue', data.days30.invoices, data.days30.total, 'bg-yellow-500/10 text-yellow-600')}
      {renderInvoiceGroup('61-90 Days Overdue', data.days60.invoices, data.days60.total, 'bg-orange-500/10 text-orange-600')}
      {renderInvoiceGroup('90+ Days Overdue', data.days90.invoices, data.days90.total, 'bg-red-500/10 text-red-600')}

      {data.total === 0 && (
        <div className="text-center py-12 bg-muted/50 rounded-lg">
          <p className="text-muted-foreground">No outstanding receivables</p>
        </div>
      )}

      <div className="pt-6 border-t">
        <div className="flex justify-between text-xl font-bold">
          <span>Total Receivables:</span>
          <span>${data.total.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
