import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Expense, categoryLabels } from "@/lib/expenses";
import { Pencil, Trash2, Receipt, Building2, FolderKanban } from "lucide-react";
import { clientsService } from "@/lib/clients";
import { projectsService } from "@/lib/projects";

interface ExpenseCardProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

export function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
  const client = expense.clientId ? clientsService.getById(expense.clientId) : null;
  const project = expense.projectId ? projectsService.getById(expense.projectId) : null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">
                {categoryLabels[expense.category]}
              </Badge>
              {expense.receiptUrl && (
                <Badge variant="secondary" className="gap-1">
                  <Receipt className="h-3 w-3" />
                  Receipt
                </Badge>
              )}
            </div>
            <h3 className="font-semibold text-lg truncate">
              {expense.description}
            </h3>
            {expense.vendor && (
              <p className="text-sm text-muted-foreground">
                {expense.vendor}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">
              {formatCurrency(expense.amount)}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatDate(expense.date)}
            </p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          {(client || project) && (
            <div className="flex flex-wrap gap-2 text-sm">
              {client && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                  <span>{client.name}</span>
                </div>
              )}
              {project && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <FolderKanban className="h-4 w-4" />
                  <span>{project.name}</span>
                </div>
              )}
            </div>
          )}

          {expense.notes && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {expense.notes}
            </p>
          )}

          <div className="flex justify-between items-center pt-2 border-t">
            <div className="flex gap-2">
              {expense.receiptUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(expense.receiptUrl, '_blank')}
                >
                  <Receipt className="h-4 w-4 mr-1" />
                  View Receipt
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(expense)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(expense)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
