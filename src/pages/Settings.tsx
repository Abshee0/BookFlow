import { useState } from 'react';
import { 
  Building2, 
  FileText, 
  Calculator, 
  Percent, 
  UserCircle, 
  Users, 
  Shield, 
  Download, 
  Settings as SettingsIcon 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { auth } from '@/lib/auth';
import CompanySettingsForm from '@/components/settings/CompanySettingsForm';
import InvoiceSettingsForm from '@/components/settings/InvoiceSettingsForm';
import TaxSettingsForm from '@/components/settings/TaxSettingsForm';
import PayrollSettingsForm from '@/components/settings/PayrollSettingsForm';
import UserManagement from '@/components/settings/UserManagement';
import RoleManagement from '@/components/settings/RoleManagement';
import BackupExport from '@/components/settings/BackupExport';
import SystemPreferencesForm from '@/components/settings/SystemPreferencesForm';

const settingsSections = [
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'invoice', label: 'Invoice & Quotation', icon: FileText },
  { id: 'taxes', label: 'Taxes', icon: Percent },
  { id: 'payroll', label: 'Payroll', icon: UserCircle },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'roles', label: 'Role Management', icon: Shield },
  { id: 'backup', label: 'Backup & Export', icon: Download },
  { id: 'preferences', label: 'Preferences', icon: SettingsIcon },
];

const Settings = () => {
  const [activeSection, setActiveSection] = useState('company');
  const user = auth.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  // Filter sections based on user role
  const visibleSections = settingsSections.filter(section => {
    if (section.id === 'users' || section.id === 'roles') {
      return isAdmin;
    }
    return true;
  });

  const renderContent = () => {
    switch (activeSection) {
      case 'company':
        return <CompanySettingsForm />;
      case 'invoice':
        return <InvoiceSettingsForm />;
      case 'taxes':
        return <TaxSettingsForm />;
      case 'payroll':
        return <PayrollSettingsForm />;
      case 'users':
        return isAdmin ? <UserManagement /> : null;
      case 'roles':
        return isAdmin ? <RoleManagement /> : null;
      case 'backup':
        return <BackupExport />;
      case 'preferences':
        return <SystemPreferencesForm />;
      default:
        return <CompanySettingsForm />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your application settings and preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:w-64 flex-shrink-0">
          <nav className="space-y-1 bg-card rounded-lg border border-border p-2">
            {visibleSections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  activeSection === section.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <section.icon className="h-4 w-4" />
                {section.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;
