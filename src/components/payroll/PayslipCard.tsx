import { Trash2, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Payslip, payslipsService } from '@/lib/payroll';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { generatePayslipPDF } from '@/lib/pdf';

interface PayslipCardProps {
  payslip: Payslip;
  onUpdate: () => void;
  onDelete: () => void;
}

export const PayslipCard = ({ payslip, onUpdate, onDelete }: PayslipCardProps) => {
  const { toast } = useToast();

  const handleDelete = () => {
    if (payslipsService.delete(payslip.id)) {
      toast({
        title: 'Payslip deleted',
        description: 'Payslip has been deleted successfully',
      });
      onDelete();
    }
  };

  const handleDownloadPDF = () => {
    generatePayslipPDF(payslip);
    toast({
      title: 'PDF generated',
      description: 'Payslip PDF has been downloaded',
    });
  };

  const handleMarkAsPaid = () => {
    payslipsService.update(payslip.id, {
      paid: true,
      paidDate: new Date().toISOString().split('T')[0],
    });
    toast({
      title: 'Payslip marked as paid',
      description: 'Payslip status updated successfully',
    });
    onUpdate();
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline">{payslip.payslipNumber}</Badge>
            {payslip.paid ? (
              <Badge className="bg-green-500/10 text-green-500">Paid</Badge>
            ) : (
              <Badge className="bg-orange-500/10 text-orange-500">Pending</Badge>
            )}
          </div>
          <h3 className="font-semibold text-lg mb-1">{payslip.employeeName}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-3">
            <div>
              <p className="text-muted-foreground">Period</p>
              <p className="font-medium">{payslip.period}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Pay Date</p>
              <p className="font-medium">{new Date(payslip.payDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Basic Salary</p>
              <p className="font-medium">${payslip.basicSalary.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Deductions</p>
              <p className="font-medium text-red-600">-${payslip.deductions.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Net Pay</p>
              <p className="font-medium text-green-600">${payslip.netPay.toLocaleString()}</p>
            </div>
            {payslip.paidDate && (
              <div>
                <p className="text-muted-foreground">Paid On</p>
                <p className="font-medium">{new Date(payslip.paidDate).toLocaleDateString()}</p>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2 ml-4">
          <Button variant="outline" size="icon" onClick={handleDownloadPDF}>
            <Download className="h-4 w-4" />
          </Button>
          {!payslip.paid && (
            <Button variant="outline" onClick={handleMarkAsPaid}>
              <FileText className="h-4 w-4 mr-2" />
              Mark as Paid
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Payslip</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this payslip? This action cannot be undone.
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
