import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { journalEntriesService } from '@/lib/journalEntries';
import { chartOfAccountsService } from '@/lib/chartOfAccounts';
import { Plus, Trash2 } from 'lucide-react';

const lineSchema = z.object({
  accountId: z.string().min(1, 'Account is required'),
  debit: z.string(),
  credit: z.string(),
  description: z.string().optional(),
});

const formSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  description: z.string().min(1, 'Description is required'),
  lines: z.array(lineSchema).min(2, 'At least 2 lines are required'),
  posted: z.boolean().default(false),
});

interface JournalEntryFormProps {
  onSuccess: () => void;
}

export const JournalEntryForm = ({ onSuccess }: JournalEntryFormProps) => {
  const { toast } = useToast();
  const accounts = chartOfAccountsService.getAll().filter(a => a.active);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      description: '',
      lines: [
        { accountId: '', debit: '0', credit: '0', description: '' },
        { accountId: '', debit: '0', credit: '0', description: '' },
      ],
      posted: false,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lines',
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    try {
      const lines = values.lines.map((line, index) => {
        const account = accounts.find(a => a.id === line.accountId);
        if (!account) throw new Error('Invalid account');
        
        return {
          id: (index + 1).toString(),
          accountId: line.accountId,
          accountCode: account.code,
          accountName: account.name,
          debit: parseFloat(line.debit) || 0,
          credit: parseFloat(line.credit) || 0,
          description: line.description,
        };
      });

      const totalDebit = lines.reduce((sum, line) => sum + line.debit, 0);
      const totalCredit = lines.reduce((sum, line) => sum + line.credit, 0);

      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        toast({
          title: 'Invalid entry',
          description: 'Total debits must equal total credits',
          variant: 'destructive',
        });
        return;
      }

      journalEntriesService.create({
        date: values.date,
        type: 'manual',
        description: values.description,
        lines,
        posted: values.posted,
      });

      toast({
        title: 'Entry created',
        description: 'Journal entry has been created successfully',
      });
      onSuccess();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create journal entry',
        variant: 'destructive',
      });
    }
  };

  const calculateTotals = () => {
    const lines = form.watch('lines');
    const totalDebit = lines.reduce((sum, line) => sum + (parseFloat(line.debit) || 0), 0);
    const totalCredit = lines.reduce((sum, line) => sum + (parseFloat(line.credit) || 0), 0);
    return { totalDebit, totalCredit, balanced: Math.abs(totalDebit - totalCredit) < 0.01 };
  };

  const totals = calculateTotals();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="posted"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select
                  value={field.value ? 'posted' : 'draft'}
                  onValueChange={(v) => field.onChange(v === 'posted')}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="draft">Save as Draft</SelectItem>
                    <SelectItem value="posted">Post Immediately</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Journal entry description" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <FormLabel>Journal Lines</FormLabel>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ accountId: '', debit: '0', credit: '0', description: '' })}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Line
            </Button>
          </div>

          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 gap-2 items-start p-4 border rounded-lg">
              <div className="col-span-5">
                <FormField
                  control={form.control}
                  name={`lines.${index}.accountId`}
                  render={({ field }) => (
                    <FormItem>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select account" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {accounts.map((account) => (
                            <SelectItem key={account.id} value={account.id}>
                              {account.code} - {account.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name={`lines.${index}.debit`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input {...field} type="number" step="0.01" placeholder="Debit" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name={`lines.${index}.credit`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input {...field} type="number" step="0.01" placeholder="Credit" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name={`lines.${index}.description`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input {...field} placeholder="Note" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-1 flex items-center">
                {fields.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            </div>
          ))}

          <div className="bg-muted p-4 rounded-lg">
            <div className="flex justify-between text-sm font-medium">
              <span>Total Debit:</span>
              <span>${totals.totalDebit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-medium">
              <span>Total Credit:</span>
              <span>${totals.totalCredit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold mt-2 pt-2 border-t">
              <span>Difference:</span>
              <span className={totals.balanced ? 'text-green-600' : 'text-destructive'}>
                ${Math.abs(totals.totalDebit - totals.totalCredit).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={!totals.balanced}>
            Create Entry
          </Button>
        </div>
      </form>
    </Form>
  );
};
