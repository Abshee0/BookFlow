import { useState } from 'react';
import { Percent, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { settingsService, TaxSettings, TaxRate } from '@/lib/settings';

const TaxSettingsForm = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<TaxSettings>(settingsService.getTaxSettings());
  const [newTaxName, setNewTaxName] = useState('');
  const [newTaxRate, setNewTaxRate] = useState('');

  const handleSave = () => {
    settingsService.saveTaxSettings(settings);
    toast({
      title: 'Settings Saved',
      description: 'Tax settings have been updated successfully.',
    });
  };

  const handleAddTax = () => {
    if (!newTaxName || !newTaxRate) return;
    
    const newTax: TaxRate = {
      id: Date.now().toString(),
      name: newTaxName,
      rate: parseFloat(newTaxRate),
      isDefault: settings.taxRates.length === 0,
    };
    
    setSettings({
      ...settings,
      taxRates: [...settings.taxRates, newTax],
    });
    setNewTaxName('');
    setNewTaxRate('');
  };

  const handleDeleteTax = (id: string) => {
    setSettings({
      ...settings,
      taxRates: settings.taxRates.filter((t) => t.id !== id),
    });
  };

  const handleSetDefault = (id: string) => {
    setSettings({
      ...settings,
      taxRates: settings.taxRates.map((t) => ({
        ...t,
        isDefault: t.id === id,
      })),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Percent className="h-5 w-5" />
          Tax Settings
        </CardTitle>
        <CardDescription>
          Manage tax rates for construction projects and invoices
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tax Rates Table */}
        <div className="space-y-4">
          <Label>Tax Rates</Label>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Rate (%)</TableHead>
                  <TableHead>Default</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings.taxRates.map((tax) => (
                  <TableRow key={tax.id}>
                    <TableCell className="font-medium">{tax.name}</TableCell>
                    <TableCell>{tax.rate}%</TableCell>
                    <TableCell>
                      {tax.isDefault ? (
                        <Badge variant="default">Default</Badge>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSetDefault(tax.id)}
                        >
                          Set Default
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteTax(tax.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {settings.taxRates.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No tax rates configured
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Add New Tax */}
        <div className="flex gap-4 items-end">
          <div className="flex-1 space-y-2">
            <Label>Tax Name</Label>
            <Input
              value={newTaxName}
              onChange={(e) => setNewTaxName(e.target.value)}
              placeholder="e.g., GST, VAT"
            />
          </div>
          <div className="w-32 space-y-2">
            <Label>Rate (%)</Label>
            <Input
              type="number"
              value={newTaxRate}
              onChange={(e) => setNewTaxRate(e.target.value)}
              placeholder="8"
            />
          </div>
          <Button onClick={handleAddTax} disabled={!newTaxName || !newTaxRate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Tax
          </Button>
        </div>

        {/* Tax Included Toggle */}
        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <div>
            <Label>Tax Included in Price</Label>
            <p className="text-sm text-muted-foreground">
              When enabled, prices are assumed to include tax
            </p>
          </div>
          <Switch
            checked={settings.taxIncludedInPrice}
            onCheckedChange={(checked) =>
              setSettings({ ...settings, taxIncludedInPrice: checked })
            }
          />
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaxSettingsForm;
