import { reportsService } from '@/lib/reports';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';

interface BalanceSheetProps {
  asOfDate: string;
}

export const BalanceSheet = ({ asOfDate }: BalanceSheetProps) => {
  const data = reportsService.getBalanceSheet(asOfDate);

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Balance Sheet</h2>
        <p className="text-muted-foreground">As of {new Date(asOfDate).toLocaleDateString()}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-3 text-blue-600">Assets</h3>
          <Table>
            <TableBody>
              {data.assetAccounts.map((account) => (
                <TableRow key={account.name}>
                  <TableCell>{account.name}</TableCell>
                  <TableCell className="text-right font-medium">
                    ${account.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold bg-muted/50">
                <TableCell>Total Assets</TableCell>
                <TableCell className="text-right">
                  ${data.assets.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3 text-red-600">Liabilities</h3>
            <Table>
              <TableBody>
                {data.liabilityAccounts.map((account) => (
                  <TableRow key={account.name}>
                    <TableCell>{account.name}</TableCell>
                    <TableCell className="text-right font-medium">
                      ${account.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Total Liabilities</TableCell>
                  <TableCell className="text-right">
                    ${data.liabilities.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3 text-purple-600">Equity</h3>
            <Table>
              <TableBody>
                {data.equityAccounts.map((account) => (
                  <TableRow key={account.name}>
                    <TableCell>{account.name}</TableCell>
                    <TableCell className="text-right font-medium">
                      ${account.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Total Equity</TableCell>
                  <TableCell className="text-right">
                    ${data.equity.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="pt-4 border-t">
            <Table>
              <TableBody>
                <TableRow className="text-xl font-bold">
                  <TableCell>Total Liabilities + Equity</TableCell>
                  <TableCell className="text-right">
                    ${(data.liabilities + data.equity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
};
