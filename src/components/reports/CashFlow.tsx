import { reportsService } from '@/lib/reports';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface CashFlowProps {
  startDate: string;
  endDate: string;
}

export const CashFlow = ({ startDate, endDate }: CashFlowProps) => {
  const data = reportsService.getCashFlow({ startDate, endDate });

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Cash Flow Statement</h2>
        <p className="text-muted-foreground">
          {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">Operating Activities</h3>
          <Table>
            <TableBody>
              {data.details.operating.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell className="text-right font-medium">
                    ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold bg-muted/50">
                <TableCell>Net Cash from Operating</TableCell>
                <TableCell className={`text-right ${data.operatingActivities >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${data.operatingActivities.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        {data.details.investing.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3">Investing Activities</h3>
            <Table>
              <TableBody>
                {data.details.investing.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell className="text-right font-medium">
                      ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Net Cash from Investing</TableCell>
                  <TableCell className={`text-right ${data.investingActivities >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${data.investingActivities.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}

        {data.details.financing.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3">Financing Activities</h3>
            <Table>
              <TableBody>
                {data.details.financing.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell className="text-right font-medium">
                      ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Net Cash from Financing</TableCell>
                  <TableCell className={`text-right ${data.financingActivities >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${data.financingActivities.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}

        <div className="pt-6 border-t">
          <Table>
            <TableBody>
              <TableRow className="text-xl font-bold">
                <TableCell>Net Change in Cash</TableCell>
                <TableCell className={`text-right ${data.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${data.netCashFlow.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};
