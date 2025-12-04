import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Project } from "@/lib/projects";
import { clientsService } from "@/lib/clients";
import { Pencil, Trash2, Calendar, DollarSign, User, Building2, TrendingUp, TrendingDown } from "lucide-react";
import { format } from "date-fns";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

const statusConfig = {
  planning: { label: "Planning", variant: "secondary" as const },
  "in-progress": { label: "In Progress", variant: "default" as const },
  "on-hold": { label: "On Hold", variant: "outline" as const },
  completed: { label: "Completed", variant: "default" as const },
  cancelled: { label: "Cancelled", variant: "destructive" as const },
};

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const client = clientsService.getById(project.clientId);
  const budgetUsed = (project.actualCosts / project.budget) * 100;
  const isOverBudget = project.actualCosts > project.budget;
  const remaining = project.budget - project.actualCosts;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">{project.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{project.code}</p>
          </div>
          <Badge variant={statusConfig[project.status].variant}>
            {statusConfig[project.status].label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {project.description && (
          <p className="text-sm text-muted-foreground">{project.description}</p>
        )}

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            {client?.type === 'business' ? (
              <Building2 className="h-4 w-4 text-muted-foreground" />
            ) : (
              <User className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="font-medium">Client:</span>
            <span className="text-muted-foreground">{client?.name || 'Unknown'}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Duration:</span>
            <span className="text-muted-foreground">
              {format(new Date(project.startDate), 'MMM d, yyyy')} - {format(new Date(project.endDate), 'MMM d, yyyy')}
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Budget Progress</span>
            </div>
            <span className={isOverBudget ? "text-destructive font-medium" : "text-muted-foreground"}>
              {budgetUsed.toFixed(1)}%
            </span>
          </div>
          <Progress value={Math.min(budgetUsed, 100)} className="h-2" />
          
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Budget</p>
              <p className="text-sm font-medium">${project.budget.toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Actual Costs</p>
              <p className="text-sm font-medium">${project.actualCosts.toLocaleString()}</p>
            </div>
          </div>

          <div className={`flex items-center gap-2 p-3 rounded-lg ${isOverBudget ? 'bg-destructive/10' : 'bg-success/10'}`}>
            {isOverBudget ? (
              <>
                <TrendingDown className="h-4 w-4 text-destructive" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Over Budget</p>
                  <p className="text-sm font-medium text-destructive">
                    ${Math.abs(remaining).toLocaleString()}
                  </p>
                </div>
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4 text-success" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Remaining</p>
                  <p className="text-sm font-medium text-success">
                    ${remaining.toLocaleString()}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter className="gap-2">
        <Button variant="outline" size="sm" onClick={() => onEdit(project)} className="flex-1">
          <Pencil className="h-4 w-4 mr-2" />
          Edit
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(project.id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
