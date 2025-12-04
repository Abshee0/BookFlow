import { Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Employee, employeesService } from '@/lib/payroll';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EmployeeForm } from './EmployeeForm';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useState } from 'react';

interface EmployeeCardProps {
  employee: Employee;
  onUpdate: () => void;
  onDelete: () => void;
}

export const EmployeeCard = ({ employee, onUpdate, onDelete }: EmployeeCardProps) => {
  const { toast } = useToast();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleDelete = () => {
    if (employeesService.delete(employee.id)) {
      toast({
        title: 'Employee deleted',
        description: 'Employee has been deleted successfully',
      });
      onDelete();
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline">{employee.employeeNumber}</Badge>
            {employee.active ? (
              <Badge className="bg-green-500/10 text-green-500">Active</Badge>
            ) : (
              <Badge className="bg-gray-500/10 text-gray-500">Inactive</Badge>
            )}
          </div>
          <h3 className="font-semibold text-lg mb-1">{employee.name}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-3">
            <div>
              <p className="text-muted-foreground">Position</p>
              <p className="font-medium">{employee.position}</p>
            </div>
            {employee.department && (
              <div>
                <p className="text-muted-foreground">Department</p>
                <p className="font-medium">{employee.department}</p>
              </div>
            )}
            {employee.email && (
              <div>
                <p className="text-muted-foreground">Email</p>
                <p className="font-medium">{employee.email}</p>
              </div>
            )}
            {employee.phone && (
              <div>
                <p className="text-muted-foreground">Phone</p>
                <p className="font-medium">{employee.phone}</p>
              </div>
            )}
            <div>
              <p className="text-muted-foreground">Basic Salary</p>
              <p className="font-medium">${employee.basicSalary.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Hire Date</p>
              <p className="font-medium">{new Date(employee.hireDate).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2 ml-4">
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Employee</DialogTitle>
              </DialogHeader>
              <EmployeeForm
                employee={employee}
                onSuccess={() => {
                  onUpdate();
                  setIsEditOpen(false);
                }}
              />
            </DialogContent>
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this employee? This action cannot be undone.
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
