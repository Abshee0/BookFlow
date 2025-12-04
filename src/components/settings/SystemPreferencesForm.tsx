import { useState } from 'react';
import { Settings, Moon, Sun, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { settingsService, SystemPreferences } from '@/lib/settings';

const timezones = [
  { value: 'Indian/Maldives', label: 'Maldives (GMT+5)' },
  { value: 'Asia/Dubai', label: 'Dubai (GMT+4)' },
  { value: 'Asia/Kolkata', label: 'India (GMT+5:30)' },
  { value: 'Asia/Singapore', label: 'Singapore (GMT+8)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'America/New_York', label: 'New York (GMT-5)' },
];

const dateFormats = [
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (31/12/2024)' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (12/31/2024)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2024-12-31)' },
  { value: 'DD-MMM-YYYY', label: 'DD-MMM-YYYY (31-Dec-2024)' },
];

const SystemPreferencesForm = () => {
  const { toast } = useToast();
  const [preferences, setPreferences] = useState<SystemPreferences>(
    settingsService.getSystemPreferences()
  );

  const handleSave = () => {
    settingsService.saveSystemPreferences(preferences);
    
    // Apply dark mode
    if (preferences.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    toast({
      title: 'Preferences Saved',
      description: 'Your preferences have been updated successfully.',
    });
  };

  const handleDarkModeToggle = (checked: boolean) => {
    setPreferences({ ...preferences, darkMode: checked });
    // Immediately apply for preview
    if (checked) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          System Preferences
        </CardTitle>
        <CardDescription>
          Configure display and notification settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Select
              value={preferences.timezone}
              onValueChange={(value) => setPreferences({ ...preferences, timezone: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                {timezones.map((tz) => (
                  <SelectItem key={tz.value} value={tz.value}>
                    {tz.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateFormat">Date Format</Label>
            <Select
              value={preferences.dateFormat}
              onValueChange={(value) => setPreferences({ ...preferences, dateFormat: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                {dateFormats.map((format) => (
                  <SelectItem key={format.value} value={format.value}>
                    {format.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <div className="flex items-center gap-3">
            {preferences.darkMode ? (
              <Moon className="h-5 w-5 text-primary" />
            ) : (
              <Sun className="h-5 w-5 text-warning" />
            )}
            <div>
              <Label>Dark Mode</Label>
              <p className="text-sm text-muted-foreground">
                Switch between light and dark themes
              </p>
            </div>
          </div>
          <Switch
            checked={preferences.darkMode}
            onCheckedChange={handleDarkModeToggle}
          />
        </div>

        {/* Notification Preferences */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            <Label className="text-base font-medium">Email Notifications</Label>
          </div>
          
          <div className="space-y-3 pl-7">
            <div className="flex items-center justify-between">
              <div>
                <Label>Invoice Overdue Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Receive notifications when invoices become overdue
                </p>
              </div>
              <Switch
                checked={preferences.emailNotifications.invoiceOverdue}
                onCheckedChange={(checked) =>
                  setPreferences({
                    ...preferences,
                    emailNotifications: {
                      ...preferences.emailNotifications,
                      invoiceOverdue: checked,
                    },
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Payroll Ready Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Get notified when payroll processing is complete
                </p>
              </div>
              <Switch
                checked={preferences.emailNotifications.payrollReady}
                onCheckedChange={(checked) =>
                  setPreferences({
                    ...preferences,
                    emailNotifications: {
                      ...preferences.emailNotifications,
                      payrollReady: checked,
                    },
                  })
                }
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Preferences</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default SystemPreferencesForm;
