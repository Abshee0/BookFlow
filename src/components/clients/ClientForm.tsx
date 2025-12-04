import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Client, ClientType } from '@/lib/clients';
import { Building2, User } from 'lucide-react';

const clientSchema = z.object({
  type: z.enum(['business', 'personal']),
  name: z.string().min(1, 'Name is required').max(100),
  contactPerson: z.string().max(100).optional(),
  email: z.string().email('Invalid email address').max(255),
  phone: z.string().min(1, 'Phone number is required').max(20),
  billingAddress: z.string().min(1, 'Billing address is required').max(500),
  siteAddress: z.string().max(500).optional(),
  paymentTerms: z.coerce.number().min(0).max(365),
  creditLimit: z.coerce.number().min(0).optional(),
}).refine((data) => {
  // For business clients, contactPerson is required
  if (data.type === 'business' && !data.contactPerson?.trim()) {
    return false;
  }
  return true;
}, {
  message: 'Contact person is required for business clients',
  path: ['contactPerson'],
});

type ClientFormData = z.infer<typeof clientSchema>;

interface ClientFormProps {
  client?: Client;
  onSubmit: (data: ClientFormData) => void;
  onCancel: () => void;
}

const ClientForm = ({ client, onSubmit, onCancel }: ClientFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: client ? {
      type: client.type,
      name: client.name,
      contactPerson: client.contactPerson || '',
      email: client.email,
      phone: client.phone,
      billingAddress: client.billingAddress,
      siteAddress: client.siteAddress || '',
      paymentTerms: client.paymentTerms,
      creditLimit: client.creditLimit || 0,
    } : {
      type: 'business',
      paymentTerms: 30,
      creditLimit: 0,
    },
  });

  const clientType = useWatch({ control, name: 'type' });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-3">
        <Label>Client Type *</Label>
        <RadioGroup defaultValue={clientType} onValueChange={(value) => {
          // This is handled by register
        }}>
          <div className="grid grid-cols-2 gap-4">
            <label
              htmlFor="type-business"
              className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                clientType === 'business' 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value="business" id="type-business" {...register('type')} />
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                <div>
                  <div className="font-medium">Business</div>
                  <div className="text-xs text-muted-foreground">Company or organization</div>
                </div>
              </div>
            </label>

            <label
              htmlFor="type-personal"
              className={`flex items-center space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                clientType === 'personal' 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value="personal" id="type-personal" {...register('type')} />
              <div className="flex items-center gap-2">
                <User className="h-5 w-5" />
                <div>
                  <div className="font-medium">Personal</div>
                  <div className="text-xs text-muted-foreground">Individual client</div>
                </div>
              </div>
            </label>
          </div>
        </RadioGroup>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">
            {clientType === 'business' ? 'Company Name *' : 'Full Name *'}
          </Label>
          <Input
            id="name"
            {...register('name')}
            placeholder={clientType === 'business' ? 'ABC Construction Ltd' : 'John Smith'}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        {clientType === 'business' && (
          <div className="space-y-2">
            <Label htmlFor="contactPerson">Contact Person *</Label>
            <Input
              id="contactPerson"
              {...register('contactPerson')}
              placeholder="John Smith"
            />
            {errors.contactPerson && (
              <p className="text-sm text-destructive">{errors.contactPerson.message}</p>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            {...register('email')}
            placeholder="john@company.com"
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone *</Label>
          <Input
            id="phone"
            {...register('phone')}
            placeholder="+1 (555) 123-4567"
          />
          {errors.phone && (
            <p className="text-sm text-destructive">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="billingAddress">Billing Address *</Label>
        <Textarea
          id="billingAddress"
          {...register('billingAddress')}
          placeholder="123 Main St, Suite 100, City, State 12345"
          rows={2}
        />
        {errors.billingAddress && (
          <p className="text-sm text-destructive">{errors.billingAddress.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="siteAddress">Site Address (Optional)</Label>
        <Textarea
          id="siteAddress"
          {...register('siteAddress')}
          placeholder="456 Project Ave, City, State 12345"
          rows={2}
        />
        {errors.siteAddress && (
          <p className="text-sm text-destructive">{errors.siteAddress.message}</p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="paymentTerms">Payment Terms (Days) *</Label>
          <Input
            id="paymentTerms"
            type="number"
            {...register('paymentTerms')}
            placeholder="30"
          />
          {errors.paymentTerms && (
            <p className="text-sm text-destructive">{errors.paymentTerms.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="creditLimit">Credit Limit ($)</Label>
          <Input
            id="creditLimit"
            type="number"
            {...register('creditLimit')}
            placeholder="100000"
          />
          {errors.creditLimit && (
            <p className="text-sm text-destructive">{errors.creditLimit.message}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2 justify-end pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {client ? 'Update Client' : 'Create Client'}
        </Button>
      </div>
    </form>
  );
};

export default ClientForm;
