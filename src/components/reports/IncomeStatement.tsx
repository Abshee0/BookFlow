import { reportsService } from '@/lib/reports';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface IncomeStatementProps {
  startDate: string;
  endDate: string;
}

export const IncomeStatement = ({ startDate, endDate }: IncomeStatementProps) => {
  const data = reportsService.getIncomeStatement({ startDate, endDate });

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Income Statement (P&L)</h2>
        <p className="text-muted-foreground">
          {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3 text-green-600">Revenue</h3>
          <Table>
            <TableBody>
              {data.revenueAccounts.map((account) => (
                <TableRow key={account.name}>
                  <TableCell>{account.name}</TableCell>
                  <TableCell className="text-right font-medium">
                    ${account.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold bg-muted/50">
                <TableCell>Total Revenue</TableCell>
                <TableCell className="text-right">
                  ${data.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3 text-orange-600">Expenses</h3>
          <Table>
            <TableBody>
              {data.expenseAccounts.map((account) => (
                <TableRow key={account.name}>
                  <TableCell>{account.name}</TableCell>
                  <TableCell className="text-right font-medium">
                    ${account.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold bg-muted/50">
                <TableCell>Total Expenses</TableCell>
                <TableCell className="text-right">
                  ${data.expenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="pt-6 border-t">
          <Table>
            <TableBody>
              <TableRow className="text-xl font-bold">
                <TableCell>Net Income</TableCell>
                <TableCell className={`text-right ${data.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${data.netIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};
