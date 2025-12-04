import { useState, useRef } from 'react';
import { Download, Upload, HardDrive, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { settingsService } from '@/lib/settings';
import { auth } from '@/lib/auth';

const BackupExport = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const user = auth.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  const handleExportData = () => {
    const data = settingsService.exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bookflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: 'Export Complete',
      description: 'Your data has been exported successfully.',
    });
  };

  const handleExportCSV = () => {
    // Export main data tables as CSV
    const data = settingsService.exportAllData();
    const parsed = JSON.parse(data);
    
    // Create a simple CSV export for key data
    const csvContent = [
      'Data Export - BookFlow',
      `Export Date: ${new Date().toLocaleDateString()}`,
      '',
      'This file contains JSON data. For structured CSV exports,',
      'please use the export buttons on individual pages.',
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bookflow-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: 'CSV Export Complete',
      description: 'Summary exported. Use page-specific exports for detailed CSV data.',
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRestoreFile(file);
      setIsRestoreDialogOpen(true);
    }
  };

  const handleRestore = async () => {
    if (!restoreFile) return;

    try {
      const text = await restoreFile.text();
      const success = settingsService.importData(text);
      
      if (success) {
        toast({
          title: 'Restore Complete',
          description: 'Your data has been restored successfully. Please refresh the page.',
        });
        setIsRestoreDialogOpen(false);
        setRestoreFile(null);
      } else {
        throw new Error('Invalid backup file');
      }
    } catch (error) {
      toast({
        title: 'Restore Failed',
        description: 'Could not restore from backup. Please check the file format.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Backup & Export
          </CardTitle>
          <CardDescription>
            Export your data for backup or migrate to another system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Export Section */}
          <div className="space-y-4">
            <h4 className="font-medium">Export Data</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4">
                <div className="space-y-2">
                  <h5 className="font-medium">Full Backup (JSON)</h5>
                  <p className="text-sm text-muted-foreground">
                    Complete backup of all data including settings, clients, invoices, and more.
                  </p>
                  <Button onClick={handleExportData} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Export JSON Backup
                  </Button>
                </div>
              </Card>
              <Card className="p-4">
                <div className="space-y-2">
                  <h5 className="font-medium">Export Summary (CSV)</h5>
                  <p className="text-sm text-muted-foreground">
                    Basic export summary. Use page exports for detailed CSV data.
                  </p>
                  <Button variant="outline" onClick={handleExportCSV} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV Summary
                  </Button>
                </div>
              </Card>
            </div>
          </div>

          {/* Restore Section */}
          {isAdmin && (
            <div className="space-y-4">
              <h4 className="font-medium">Restore From Backup</h4>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Warning</AlertTitle>
                <AlertDescription>
                  Restoring from a backup will overwrite existing data. This action cannot be undone.
                </AlertDescription>
              </Alert>
              <div>
                <Input
                  type="file"
                  accept=".json"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Select Backup File
                </Button>
              </div>
            </div>
          )}

          {!isAdmin && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Admin Only</AlertTitle>
              <AlertDescription>
                Only administrators can restore from backups.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Restore Confirmation Dialog */}
      <Dialog open={isRestoreDialogOpen} onOpenChange={setIsRestoreDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Restore</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore from this backup? This will overwrite all current data.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm">
              <strong>File:</strong> {restoreFile?.name}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              This action cannot be undone. Make sure you have a current backup before proceeding.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRestoreDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRestore}>
              Restore Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BackupExport;
