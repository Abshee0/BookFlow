import { useState, useRef } from 'react';
import { Upload, Download, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { importClients, importChartOfAccounts, downloadTemplate, ImportResult } from '@/lib/csvImport';

interface ImportDialogProps {
  onImportComplete?: () => void;
}

export const ImportDialog = ({ onImportComplete }: ImportDialogProps) => {
  const [open, setOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'clients' | 'accounts'>('clients');
  const { toast } = useToast();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setResult(null);

    try {
      const text = await file.text();
      let importResult: ImportResult;

      if (activeTab === 'clients') {
        importResult = importClients(text);
      } else {
        importResult = importChartOfAccounts(text);
      }

      setResult(importResult);
      
      if (importResult.success > 0) {
        toast({
          title: 'Import completed',
          description: `Successfully imported ${importResult.success} records`,
        });
        onImportComplete?.();
      }
    } catch (error) {
      toast({
        title: 'Import failed',
        description: 'Failed to process CSV file',
        variant: 'destructive',
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />
          Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Import Data from CSV</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as 'clients' | 'accounts'); setResult(null); }}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="clients">Clients</TabsTrigger>
            <TabsTrigger value="accounts">Chart of Accounts</TabsTrigger>
          </TabsList>

          <TabsContent value="clients" className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Import clients from a CSV file. Download the template to see the required format.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => downloadTemplate('clients')}>
                <Download className="mr-2 h-4 w-4" />
                Download Template
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="accounts" className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Import chart of accounts from a CSV file. Valid types: asset, liability, equity, income, expense.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => downloadTemplate('accounts')}>
                <Download className="mr-2 h-4 w-4" />
                Download Template
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        <div className="border-2 border-dashed border-muted rounded-lg p-6 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
            id="csv-upload"
          />
          <label
            htmlFor="csv-upload"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <FileText className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm font-medium">
              {importing ? 'Processing...' : 'Click to select CSV file'}
            </p>
            <p className="text-xs text-muted-foreground">
              or drag and drop
            </p>
          </label>
        </div>

        {result && (
          <div className="space-y-2">
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1 text-green-600">
                <CheckCircle className="h-4 w-4" />
                {result.success} imported
              </span>
              {result.failed > 0 && (
                <span className="flex items-center gap-1 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  {result.failed} failed
                </span>
              )}
            </div>
            {result.errors.length > 0 && (
              <div className="bg-destructive/10 p-3 rounded text-xs space-y-1 max-h-32 overflow-y-auto">
                {result.errors.slice(0, 5).map((error, i) => (
                  <p key={i} className="text-destructive">{error}</p>
                ))}
                {result.errors.length > 5 && (
                  <p className="text-muted-foreground">...and {result.errors.length - 5} more errors</p>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
