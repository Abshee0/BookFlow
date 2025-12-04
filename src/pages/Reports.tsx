import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { reportsService } from '@/lib/reports';
import { IncomeStatement } from '@/components/reports/IncomeStatement';
import { BalanceSheet } from '@/components/reports/BalanceSheet';
import { CashFlow } from '@/components/reports/CashFlow';
import { AgedReceivables } from '@/components/reports/AgedReceivables';

const Reports = () => {
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split('T')[0]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Financial Reports</h1>
        <p className="text-muted-foreground">View key financial statements and metrics</p>
      </div>

      <Tabs defaultValue="income-statement" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="income-statement">Income Statement</TabsTrigger>
          <TabsTrigger value="balance-sheet">Balance Sheet</TabsTrigger>
          <TabsTrigger value="cash-flow">Cash Flow</TabsTrigger>
          <TabsTrigger value="aged-receivables">Aged Receivables</TabsTrigger>
        </TabsList>

        <TabsContent value="income-statement">
          <Card className="p-6">
            <div className="flex gap-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-2 block">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <IncomeStatement startDate={startDate} endDate={endDate} />
          </Card>
        </TabsContent>

        <TabsContent value="balance-sheet">
          <Card className="p-6">
            <div className="flex gap-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-2 block">As of Date</label>
                <Input
                  type="date"
                  value={asOfDate}
                  onChange={(e) => setAsOfDate(e.target.value)}
                />
              </div>
            </div>
            <BalanceSheet asOfDate={asOfDate} />
          </Card>
        </TabsContent>

        <TabsContent value="cash-flow">
          <Card className="p-6">
            <div className="flex gap-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-2 block">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <CashFlow startDate={startDate} endDate={endDate} />
          </Card>
        </TabsContent>

        <TabsContent value="aged-receivables">
          <Card className="p-6">
            <AgedReceivables />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Reports;
