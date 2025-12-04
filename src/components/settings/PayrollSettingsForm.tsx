import { useState } from 'react';
import { UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { settingsService, PayrollSettings } from '@/lib/settings';

const payCycles = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'weekly', label: 'Weekly' },
];

const overtimeRates = [
  { value: 1.25, label: '1.25x (25% extra)' },
  { value: 1.5, label: '1.50x (50% extra)' },
  { value: 2.0, label: '2.00x (100% extra)' },
];

const PayrollSettingsForm = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<PayrollSettings>(settingsService.getPayrollSettings());

  const handleSave = () => {
    settingsService.savePayrollSettings(settings);
    toast({
      title: 'Settings Saved',
      description: 'Payroll settings have been updated successfully.',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCircle className="h-5 w-5" />
          Payroll Settings
        </CardTitle>
        <CardDescription>
          Configure salary processing and overtime rules
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="payCycle">Default Pay Cycle</Label>
            <Select
              value={settings.payCycle}
              onValueChange={(value: 'monthly' | 'biweekly' | 'weekly') =>
                setSettings({ ...settings, payCycle: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select pay cycle" />
              </SelectTrigger>
              <SelectContent>
                {payCycles.map((cycle) => (
                  <SelectItem key={cycle.value} value={cycle.value}>
                    {cycle.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="leaveEntitlement">Default Leave Entitlement (days/year)</Label>
            <Input
              id="leaveEntitlement"
              type="number"
              value={settings.defaultLeaveEntitlement}
              onChange={(e) =>
                setSettings({ ...settings, defaultLeaveEntitlement: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        {/* Overtime Settings */}
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <Label>Allow Overtime</Label>
              <p className="text-sm text-muted-foreground">
                Enable overtime tracking and pay calculation
              </p>
            </div>
            <Switch
              checked={settings.allowOvertime}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, allowOvertime: checked })
              }
            />
          </div>

          {settings.allowOvertime && (
            <div className="space-y-2">
              <Label htmlFor="overtimeRate">Overtime Pay Rate</Label>
              <Select
                value={settings.overtimeRate.toString()}
                onValueChange={(value) =>
                  setSettings({ ...settings, overtimeRate: parseFloat(value) })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select overtime rate" />
                </SelectTrigger>
                <SelectContent>
                  {overtimeRates.map((rate) => (
                    <SelectItem key={rate.value} value={rate.value.toString()}>
                      {rate.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PayrollSettingsForm;
