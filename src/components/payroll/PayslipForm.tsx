import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { payslipsService } from '@/lib/payroll';
import { employeesService } from '@/lib/payroll';

const formSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  period: z.string().min(1, 'Period is required'),
  payDate: z.string().min(1, 'Pay date is required'),
  basicSalary: z.string().min(1, 'Basic salary is required'),
  deductions: z.string(),
  paid: z.boolean(),
});

interface PayslipFormProps {
  onSuccess: () => void;
}

export const PayslipForm = ({ onSuccess }: PayslipFormProps) => {
  const { toast } = useToast();
  const employees = employeesService.getActive();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeId: '',
      period: new Date().toISOString().substring(0, 7),
      payDate: new Date().toISOString().split('T')[0],
      basicSalary: '',
      deductions: '0',
      paid: false,
    },
  });

  const selectedEmployeeId = form.watch('employeeId');
  const selectedEmployee = selectedEmployeeId 
    ? employeesService.getById(selectedEmployeeId)
    : null;

  // Auto-fill basic salary when employee is selected
  if (selectedEmployee && !form.getValues('basicSalary')) {
    form.setValue('basicSalary', selectedEmployee.basicSalary.toString());
  }

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    try {
      const employee = employeesService.getById(values.employeeId);
      if (!employee) {
        throw new Error('Employee not found');
      }

      payslipsService.create({
        employeeId: values.employeeId,
        employeeName: employee.name,
        period: values.period,
        payDate: values.payDate,
        basicSalary: parseFloat(values.basicSalary),
        deductions: parseFloat(values.deductions),
        paid: values.paid,
        paidDate: values.paid ? values.payDate : undefined,
      });

      toast({
        title: 'Payslip generated',
        description: 'Payslip has been created successfully',
      });
      onSuccess();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate payslip',
        variant: 'destructive',
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="employeeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Employee</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.name} - {employee.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="period"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Period (YYYY-MM)</FormLabel>
                <FormControl>
                  <Input type="month" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="payDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pay Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="basicSalary"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Basic Salary ($)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="5000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="deductions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Deductions ($)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="paid"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <FormLabel>Mark as Paid</FormLabel>
                <p className="text-sm text-muted-foreground">
                  Check if payment has been processed
                </p>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="submit">Generate Payslip</Button>
        </div>
      </form>
    </Form>
  );
};
