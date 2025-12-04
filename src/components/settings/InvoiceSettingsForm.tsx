import { useState } from 'react';
import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { settingsService, InvoiceSettings } from '@/lib/settings';

const colorThemes = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'blue', label: 'Blue' },
  { value: 'grey', label: 'Grey' },
];

const InvoiceSettingsForm = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<InvoiceSettings>(settingsService.getInvoiceSettings());

  const handleSave = () => {
    settingsService.saveInvoiceSettings(settings);
    toast({
      title: 'Settings Saved',
      description: 'Invoice & quotation settings have been updated successfully.',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Invoice & Quotation Settings
        </CardTitle>
        <CardDescription>
          Customize invoice behavior, numbering, and appearance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="invoicePrefix">Invoice Prefix</Label>
            <Input
              id="invoicePrefix"
              value={settings.invoicePrefix}
              onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
              placeholder="INV-"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="quotationPrefix">Quotation Prefix</Label>
            <Input
              id="quotationPrefix"
              value={settings.quotationPrefix}
              onChange={(e) => setSettings({ ...settings, quotationPrefix: e.target.value })}
              placeholder="QT-"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nextInvoiceNumber">Next Invoice Number</Label>
            <Input
              id="nextInvoiceNumber"
              type="number"
              value={settings.nextInvoiceNumber}
              onChange={(e) => setSettings({ ...settings, nextInvoiceNumber: parseInt(e.target.value) || 1 })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nextQuotationNumber">Next Quotation Number</Label>
            <Input
              id="nextQuotationNumber"
              type="number"
              value={settings.nextQuotationNumber}
              onChange={(e) => setSettings({ ...settings, nextQuotationNumber: parseInt(e.target.value) || 1 })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentTerms">Default Payment Terms (days)</Label>
            <Input
              id="paymentTerms"
              type="number"
              value={settings.defaultPaymentTerms}
              onChange={(e) => setSettings({ ...settings, defaultPaymentTerms: parseInt(e.target.value) || 30 })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="colorTheme">Default Color Theme</Label>
            <Select
              value={settings.colorTheme}
              onValueChange={(value: 'light' | 'dark' | 'blue' | 'grey') => 
                setSettings({ ...settings, colorTheme: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select theme" />
              </SelectTrigger>
              <SelectContent>
                {colorThemes.map((theme) => (
                  <SelectItem key={theme.value} value={theme.value}>
                    {theme.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="footerNotes">Footer Notes / Terms</Label>
          <Textarea
            id="footerNotes"
            value={settings.footerNotes}
            onChange={(e) => setSettings({ ...settings, footerNotes: e.target.value })}
            placeholder="Terms and conditions, payment instructions, etc."
            rows={4}
          />
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default InvoiceSettingsForm;
