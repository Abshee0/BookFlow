import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { assetsService, Asset } from '@/lib/assets';

const formSchema = z.object({
  name: z.string().min(1, 'Asset name is required'),
  description: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  purchaseDate: z.string().min(1, 'Purchase date is required'),
  purchaseCost: z.string().min(1, 'Purchase cost is required'),
  usefulLifeYears: z.string().min(1, 'Useful life is required'),
  salvageValue: z.string().min(0, 'Salvage value must be positive'),
  active: z.boolean(),
});

interface AssetFormProps {
  asset?: Asset;
  onSuccess: () => void;
}

export const AssetForm = ({ asset, onSuccess }: AssetFormProps) => {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: asset?.name || '',
      description: asset?.description || '',
      category: asset?.category || '',
      purchaseDate: asset?.purchaseDate || new Date().toISOString().split('T')[0],
      purchaseCost: asset?.purchaseCost.toString() || '',
      usefulLifeYears: asset?.usefulLifeYears.toString() || '5',
      salvageValue: asset?.salvageValue.toString() || '0',
      active: asset?.active ?? true,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    try {
      const assetData = {
        name: values.name,
        description: values.description,
        category: values.category,
        purchaseDate: values.purchaseDate,
        purchaseCost: parseFloat(values.purchaseCost),
        usefulLifeYears: parseInt(values.usefulLifeYears),
        salvageValue: parseFloat(values.salvageValue),
        depreciationMethod: 'straight_line' as const,
        active: values.active,
      };

      if (asset) {
        assetsService.update(asset.id, assetData);
        toast({
          title: 'Asset updated',
          description: 'Asset has been updated successfully',
        });
      } else {
        assetsService.create(assetData);
        toast({
          title: 'Asset created',
          description: 'Asset has been created successfully',
        });
      }
      onSuccess();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save asset',
        variant: 'destructive',
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Asset Name</FormLabel>
              <FormControl>
                <Input placeholder="Office Equipment" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Asset description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                  <Input placeholder="Equipment" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="purchaseDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Purchase Date</FormLabel>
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
            name="purchaseCost"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Purchase Cost ($)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="10000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="salvageValue"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Salvage Value ($)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="1000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="usefulLifeYears"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Useful Life (Years)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="5" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="active"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <FormLabel>Active</FormLabel>
                <p className="text-sm text-muted-foreground">
                  Whether this asset is currently in use
                </p>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="submit">{asset ? 'Update' : 'Create'} Asset</Button>
        </div>
      </form>
    </Form>
  );
};
