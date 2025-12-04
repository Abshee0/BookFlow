import { Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Asset, assetsService } from '@/lib/assets';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AssetForm } from './AssetForm';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useState } from 'react';

interface AssetCardProps {
  asset: Asset;
  onUpdate: () => void;
  onDelete: () => void;
}

export const AssetCard = ({ asset, onUpdate, onDelete }: AssetCardProps) => {
  const { toast } = useToast();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleDelete = () => {
    if (assetsService.delete(asset.id)) {
      toast({
        title: 'Asset deleted',
        description: 'Asset has been deleted successfully',
      });
      onDelete();
    }
  };

  const monthlyDepreciation = assetsService.calculateMonthlyDepreciation(asset);
  const depreciationPercentage = asset.purchaseCost > 0 
    ? (asset.accumulatedDepreciation / asset.purchaseCost * 100).toFixed(1)
    : 0;

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline">{asset.assetNumber}</Badge>
            {asset.active ? (
              <Badge className="bg-green-500/10 text-green-500">Active</Badge>
            ) : (
              <Badge className="bg-gray-500/10 text-gray-500">Inactive</Badge>
            )}
          </div>
          <h3 className="font-semibold text-lg mb-1">{asset.name}</h3>
          {asset.description && (
            <p className="text-sm text-muted-foreground mb-3">{asset.description}</p>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Category</p>
              <p className="font-medium">{asset.category}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Purchase Date</p>
              <p className="font-medium">{new Date(asset.purchaseDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Purchase Cost</p>
              <p className="font-medium">${asset.purchaseCost.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Useful Life</p>
              <p className="font-medium">{asset.usefulLifeYears} years</p>
            </div>
            <div>
              <p className="text-muted-foreground">Accumulated Depreciation</p>
              <p className="font-medium text-orange-600">
                ${asset.accumulatedDepreciation.toLocaleString()} ({depreciationPercentage}%)
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Book Value</p>
              <p className="font-medium text-green-600">${asset.bookValue.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Monthly Depreciation</p>
              <p className="font-medium">${monthlyDepreciation.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Salvage Value</p>
              <p className="font-medium">${asset.salvageValue.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2 ml-4">
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Asset</DialogTitle>
              </DialogHeader>
              <AssetForm
                asset={asset}
                onSuccess={() => {
                  onUpdate();
                  setIsEditOpen(false);
                }}
              />
            </DialogContent>
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Asset</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this asset? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
};
