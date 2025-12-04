import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Account, AccountType, AccountSubType, chartOfAccountsService, accountTypeLabels, accountSubTypeLabels } from '@/lib/chartOfAccounts';

const formSchema = z.object({
  code: z.string().min(1, 'Account code is required'),
  name: z.string().min(1, 'Account name is required'),
  type: z.enum(['asset', 'liability', 'equity', 'income', 'expense']),
  subType: z.string().min(1, 'Sub-type is required'),
  description: z.string().optional(),
});

interface AccountFormProps {
  account?: Account;
  onSuccess: () => void;
}

const subTypesByType: Record<AccountType, AccountSubType[]> = {
  asset: ['current_asset', 'fixed_asset', 'other_asset'],
  liability: ['current_liability', 'long_term_liability'],
  equity: ['equity'],
  income: ['revenue', 'other_income'],
  expense: ['cost_of_goods_sold', 'operating_expense', 'other_expense'],
};

export const AccountForm = ({ account, onSuccess }: AccountFormProps) => {
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: account?.code || '',
      name: account?.name || '',
      type: account?.type || 'asset',
      subType: account?.subType || 'current_asset',
      description: account?.description || '',
    },
  });

  const selectedType = form.watch('type');

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    try {
      if (account) {
        chartOfAccountsService.update(account.id, {
          ...values,
          subType: values.subType as AccountSubType,
        });
        toast({
          title: 'Account updated',
          description: 'Account has been updated successfully',
        });
      } else {
        chartOfAccountsService.create({
          code: values.code,
          name: values.name,
          type: values.type as AccountType,
          subType: values.subType as AccountSubType,
          description: values.description,
          balance: 0,
          isSystem: false,
          active: true,
        });
        toast({
          title: 'Account created',
          description: 'New account has been created successfully',
        });
      }
      onSuccess();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save account',
        variant: 'destructive',
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Code</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="1000" disabled={account?.isSystem} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Name</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Cash" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Type</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    // Reset subType when type changes
                    const firstSubType = subTypesByType[value as AccountType][0];
                    form.setValue('subType', firstSubType);
                  }}
                  disabled={account?.isSystem}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(accountTypeLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="subType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sub-Type</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {subTypesByType[selectedType].map((subType) => (
                      <SelectItem key={subType} value={subType}>
                        {accountSubTypeLabels[subType]}
                      </SelectItem>
                    ))}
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
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Account description" rows={3} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="submit">
            {account ? 'Update Account' : 'Create Account'}
          </Button>
        </div>
      </form>
    </Form>
  );
};
