import { Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Account, accountTypeLabels, accountSubTypeLabels, chartOfAccountsService } from '@/lib/chartOfAccounts';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AccountForm } from './AccountForm';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';

const TYPE_COLORS: Record<Account['type'], string> = {
  asset: 'bg-blue-500/10 text-blue-500',
  liability: 'bg-red-500/10 text-red-500',
  equity: 'bg-purple-500/10 text-purple-500',
  income: 'bg-green-500/10 text-green-500',
  expense: 'bg-orange-500/10 text-orange-500',
};

const formatMoney = (value: number) =>
  value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

interface AccountCardProps {
  account: Account;
  onUpdate: () => void;
  onDelete: () => void;
}

export const AccountCard = ({ account, onUpdate, onDelete }: AccountCardProps) => {
  const { toast } = useToast();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleDelete = async () => {
    if (account.isSystem) {
      toast({
        title: 'Cannot delete',
        description: 'System accounts cannot be deleted',
        variant: 'destructive',
      });
      return;
    }

    const success = await chartOfAccountsService.delete(account.id);
    if (success) {
      toast({
        title: 'Account deleted',
        description: 'Account has been deleted successfully',
      });
      onDelete();
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="font-mono">{account.code}</Badge>
            <h3 className="font-semibold text-lg">{account.name}</h3>
            <Badge className={TYPE_COLORS[account.type]}>{accountTypeLabels[account.type]}</Badge>
            {account.isSystem && <Badge variant="secondary">System</Badge>}
          </div>

          <p className="text-sm text-muted-foreground mb-2">
            {accountSubTypeLabels[account.subType]}
          </p>

          {account.description && (
            <p className="text-sm text-muted-foreground mb-3">{account.description}</p>
          )}

          <p className="text-2xl font-bold">
            ${formatMoney(account.balance)}
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" aria-label="Edit account">
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Account</DialogTitle>
              </DialogHeader>

              <AccountForm
                account={account}
                onSuccess={() => {
                  onUpdate();
                  setIsEditOpen(false);
                }}
              />
            </DialogContent>
          </Dialog>

          {!account.isSystem && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" aria-label="Delete account">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Account</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this account? This action cannot be undone.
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
    </Card>
  );
};
