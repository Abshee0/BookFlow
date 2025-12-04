import { Trash2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { JournalEntry, journalEntriesService, journalEntryTypeLabels } from '@/lib/journalEntries';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface JournalEntryCardProps {
  entry: JournalEntry;
  onUpdate: () => void;
  onDelete: () => void;
}

export const JournalEntryCard = ({ entry, onUpdate, onDelete }: JournalEntryCardProps) => {
  const { toast } = useToast();

  const handlePost = () => {
    try {
      journalEntriesService.post(entry.id);
      toast({
        title: 'Entry posted',
        description: 'Journal entry has been posted successfully',
      });
      onUpdate();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleDelete = () => {
    try {
      if (journalEntriesService.delete(entry.id)) {
        toast({
          title: 'Entry deleted',
          description: 'Journal entry has been deleted successfully',
        });
        onDelete();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const totalDebit = entry.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = entry.lines.reduce((sum, line) => sum + line.credit, 0);

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="font-mono">{entry.entryNumber}</Badge>
            <Badge>{journalEntryTypeLabels[entry.type]}</Badge>
            {entry.posted ? (
              <Badge className="bg-green-500/10 text-green-500">Posted</Badge>
            ) : (
              <Badge variant="secondary">Draft</Badge>
            )}
          </div>
          <h3 className="font-semibold text-lg">{entry.description}</h3>
          <p className="text-sm text-muted-foreground">{new Date(entry.date).toLocaleDateString()}</p>
        </div>
        <div className="flex gap-2">
          {!entry.posted && (
            <Button variant="outline" size="sm" onClick={handlePost}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Post
            </Button>
          )}
          {!entry.posted && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Journal Entry</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this journal entry? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Account Code</TableHead>
            <TableHead>Account Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="text-right">Debit</TableHead>
            <TableHead className="text-right">Credit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entry.lines.map((line) => (
            <TableRow key={line.id}>
              <TableCell className="font-mono">{line.accountCode}</TableCell>
              <TableCell>{line.accountName}</TableCell>
              <TableCell className="text-muted-foreground">{line.description}</TableCell>
              <TableCell className="text-right">
                {line.debit > 0 && `$${line.debit.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              </TableCell>
              <TableCell className="text-right">
                {line.credit > 0 && `$${line.credit.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              </TableCell>
            </TableRow>
          ))}
          <TableRow className="font-bold">
            <TableCell colSpan={3} className="text-right">Total:</TableCell>
            <TableCell className="text-right">${totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
            <TableCell className="text-right">${totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  );
};
