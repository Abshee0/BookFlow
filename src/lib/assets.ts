import { storage } from './storage';
import { journalEntriesService } from './journalEntries';
import { chartOfAccountsService } from './chartOfAccounts';

export type DepreciationMethod = 'straight_line';

export interface Asset {
  id: string;
  assetNumber: string;
  name: string;
  description?: string;
  category: string;
  purchaseDate: string;
  purchaseCost: number;
  usefulLifeYears: number;
  salvageValue: number;
  depreciationMethod: DepreciationMethod;
  accumulatedDepreciation: number;
  bookValue: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'assets';

const generateAssetNumber = (existingAssets: Asset[]): string => {
  const year = new Date().getFullYear();
  const count = existingAssets.filter(asset => 
    asset.assetNumber.startsWith(`AST-${year}`)
  ).length + 1;
  return `AST-${year}-${String(count).padStart(4, '0')}`;
};

const calculateAnnualDepreciation = (cost: number, salvageValue: number, usefulLifeYears: number): number => {
  return (cost - salvageValue) / usefulLifeYears;
};

export const assetsService = {
  getAll(): Asset[] {
    return storage.get<Asset[]>(STORAGE_KEY) || [];
  },

  getById(id: string): Asset | null {
    const assets = this.getAll();
    return assets.find(a => a.id === id) || null;
  },

  getActive(): Asset[] {
    return this.getAll().filter(a => a.active);
  },

  create(assetData: Omit<Asset, 'id' | 'assetNumber' | 'accumulatedDepreciation' | 'bookValue' | 'createdAt' | 'updatedAt'>): Asset {
    const assets = this.getAll();
    const now = new Date().toISOString();
    
    const newAsset: Asset = {
      ...assetData,
      id: Date.now().toString(),
      assetNumber: generateAssetNumber(assets),
      accumulatedDepreciation: 0,
      bookValue: assetData.purchaseCost,
      createdAt: now,
      updatedAt: now,
    };

    assets.push(newAsset);
    storage.set(STORAGE_KEY, assets);

    // Create journal entry for asset purchase
    this.createPurchaseEntry(newAsset);

    return newAsset;
  },

  update(id: string, assetData: Partial<Asset>): Asset | null {
    const assets = this.getAll();
    const index = assets.findIndex(a => a.id === id);
    
    if (index === -1) return null;

    const updatedAsset: Asset = {
      ...assets[index],
      ...assetData,
      id: assets[index].id,
      assetNumber: assets[index].assetNumber,
      createdAt: assets[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    assets[index] = updatedAsset;
    storage.set(STORAGE_KEY, assets);
    return updatedAsset;
  },

  delete(id: string): boolean {
    const assets = this.getAll();
    const filtered = assets.filter(a => a.id !== id);
    
    if (filtered.length === assets.length) return false;
    
    storage.set(STORAGE_KEY, filtered);
    return true;
  },

  recordDepreciation(assetId: string, amount: number, date: string): Asset | null {
    const asset = this.getById(assetId);
    if (!asset) return null;

    const newAccumulatedDepreciation = asset.accumulatedDepreciation + amount;
    const newBookValue = asset.purchaseCost - newAccumulatedDepreciation;

    const updatedAsset = this.update(assetId, {
      accumulatedDepreciation: newAccumulatedDepreciation,
      bookValue: newBookValue,
    });

    if (updatedAsset) {
      this.createDepreciationEntry(updatedAsset, amount, date);
    }

    return updatedAsset;
  },

  calculateMonthlyDepreciation(asset: Asset): number {
    const annualDepreciation = calculateAnnualDepreciation(
      asset.purchaseCost,
      asset.salvageValue,
      asset.usefulLifeYears
    );
    return annualDepreciation / 12;
  },

  createPurchaseEntry(asset: Asset): void {
    const fixedAssetAccount = chartOfAccountsService.getByCode('1500');
    const cashAccount = chartOfAccountsService.getByCode('1100');

    if (!fixedAssetAccount || !cashAccount) return;

    journalEntriesService.create({
      date: asset.purchaseDate,
      type: 'manual',
      description: `Asset Purchase - ${asset.name}`,
      lines: [
        {
          id: '1',
          accountId: fixedAssetAccount.id,
          accountCode: fixedAssetAccount.code,
          accountName: fixedAssetAccount.name,
          debit: asset.purchaseCost,
          credit: 0,
          description: `Purchase of ${asset.name}`,
        },
        {
          id: '2',
          accountId: cashAccount.id,
          accountCode: cashAccount.code,
          accountName: cashAccount.name,
          debit: 0,
          credit: asset.purchaseCost,
          description: 'Payment for asset',
        },
      ],
      referenceId: asset.id,
      referenceType: 'asset_purchase',
      posted: true,
    });
  },

  createDepreciationEntry(asset: Asset, amount: number, date: string): void {
    const depreciationExpenseAccount = chartOfAccountsService.getByCode('6500');
    const accumulatedDepreciationAccount = chartOfAccountsService.getByCode('1510');

    if (!depreciationExpenseAccount || !accumulatedDepreciationAccount) return;

    journalEntriesService.create({
      date,
      type: 'depreciation',
      description: `Depreciation - ${asset.name}`,
      lines: [
        {
          id: '1',
          accountId: depreciationExpenseAccount.id,
          accountCode: depreciationExpenseAccount.code,
          accountName: depreciationExpenseAccount.name,
          debit: amount,
          credit: 0,
          description: `Depreciation expense for ${asset.name}`,
        },
        {
          id: '2',
          accountId: accumulatedDepreciationAccount.id,
          accountCode: accumulatedDepreciationAccount.code,
          accountName: accumulatedDepreciationAccount.name,
          debit: 0,
          credit: amount,
          description: 'Accumulated depreciation',
        },
      ],
      referenceId: asset.id,
      referenceType: 'depreciation',
      posted: true,
    });
  },

  getStatistics() {
    const assets = this.getAll();
    const activeAssets = assets.filter(a => a.active);
    
    return {
      totalAssets: activeAssets.length,
      totalCost: activeAssets.reduce((sum, a) => sum + a.purchaseCost, 0),
      totalDepreciation: activeAssets.reduce((sum, a) => sum + a.accumulatedDepreciation, 0),
      totalBookValue: activeAssets.reduce((sum, a) => sum + a.bookValue, 0),
    };
  }
};
