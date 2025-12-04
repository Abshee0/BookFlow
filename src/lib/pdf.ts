import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice } from './invoices';
import { Quotation } from './quotations';
import { Payslip } from './payroll';
import { clientsService } from './clients';
import { projectsService } from './projects';

export const generateInvoicePDF = (invoice: Invoice) => {
  const doc = new jsPDF();
  const client = clientsService.getById(invoice.clientId);
  const project = invoice.projectId ? projectsService.getById(invoice.projectId) : null;
  
  // Header
  doc.setFontSize(24);
  doc.text('INVOICE', 20, 20);
  
  doc.setFontSize(10);
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, 20, 35);
  doc.text(`Date: ${new Date(invoice.issueDate).toLocaleDateString()}`, 20, 42);
  doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 20, 49);
  
  // Client info
  doc.setFontSize(12);
  doc.text('Bill To:', 20, 65);
  doc.setFontSize(10);
  doc.text(client?.name || 'Unknown Client', 20, 72);
  if (client?.email) doc.text(client.email, 20, 79);
  if (project) doc.text(`Project: ${project.name}`, 20, 86);
  
  // Line items table
  autoTable(doc, {
    startY: 100,
    head: [['Description', 'Qty', 'Rate', 'Amount']],
    body: invoice.lineItems.map(item => [
      item.description,
      item.quantity.toString(),
      `$${item.rate.toFixed(2)}`,
      `$${item.amount.toFixed(2)}`
    ]),
    foot: [
      ['', '', 'Subtotal:', `$${invoice.subtotal.toFixed(2)}`],
      ['', '', `Tax (${invoice.taxRate}%):`, `$${invoice.taxAmount.toFixed(2)}`],
      ['', '', 'Total:', `$${invoice.total.toFixed(2)}`]
    ],
    theme: 'striped'
  });
  
  if (invoice.notes) {
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.text('Notes:', 20, finalY);
    doc.text(invoice.notes, 20, finalY + 7);
  }
  
  doc.save(`invoice-${invoice.invoiceNumber}.pdf`);
};

export const generateQuotationPDF = (quotation: Quotation) => {
  const doc = new jsPDF();
  const client = clientsService.getById(quotation.clientId);
  
  doc.setFontSize(24);
  doc.text('QUOTATION', 20, 20);
  
  doc.setFontSize(10);
  doc.text(`Quotation #: ${quotation.quotationNumber}`, 20, 35);
  doc.text(`Date: ${new Date(quotation.issueDate).toLocaleDateString()}`, 20, 42);
  doc.text(`Valid Until: ${new Date(quotation.validUntil).toLocaleDateString()}`, 20, 49);
  
  doc.setFontSize(12);
  doc.text('Prepared For:', 20, 65);
  doc.setFontSize(10);
  doc.text(client?.name || 'Unknown Client', 20, 72);
  
  autoTable(doc, {
    startY: 90,
    head: [['Description', 'Qty', 'Rate', 'Amount']],
    body: quotation.lineItems.map(item => [
      item.description,
      item.quantity.toString(),
      `$${item.rate.toFixed(2)}`,
      `$${item.amount.toFixed(2)}`
    ]),
    foot: [
      ['', '', 'Subtotal:', `$${quotation.subtotal.toFixed(2)}`],
      ['', '', `Tax (${quotation.taxRate}%):`, `$${quotation.taxAmount.toFixed(2)}`],
      ['', '', 'Total:', `$${quotation.total.toFixed(2)}`]
    ],
    theme: 'striped'
  });
  
  if (quotation.terms) {
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.text('Terms & Conditions:', 20, finalY);
    doc.text(quotation.terms, 20, finalY + 7, { maxWidth: 170 });
  }
  
  doc.save(`quotation-${quotation.quotationNumber}.pdf`);
};

export const generatePayslipPDF = (payslip: Payslip) => {
  const doc = new jsPDF();
  
  doc.setFontSize(24);
  doc.text('PAYSLIP', 20, 20);
  
  doc.setFontSize(10);
  doc.text(`Payslip #: ${payslip.payslipNumber}`, 20, 35);
  doc.text(`Period: ${payslip.period}`, 20, 42);
  doc.text(`Pay Date: ${new Date(payslip.payDate).toLocaleDateString()}`, 20, 49);
  
  doc.setFontSize(12);
  doc.text('Employee Details:', 20, 65);
  doc.setFontSize(10);
  doc.text(`Name: ${payslip.employeeName}`, 20, 72);
  
  autoTable(doc, {
    startY: 90,
    head: [['Description', 'Amount']],
    body: [
      ['Basic Salary', `$${payslip.basicSalary.toFixed(2)}`],
      ['Deductions', `-$${payslip.deductions.toFixed(2)}`],
    ],
    foot: [
      ['Net Pay', `$${payslip.netPay.toFixed(2)}`]
    ],
    theme: 'striped'
  });
  
  doc.save(`payslip-${payslip.payslipNumber}.pdf`);
};

export const generateFinancialReportPDF = (
  reportName: string,
  data: any[],
  columns: string[],
  totals?: { label: string; value: string }[]
) => {
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.text(reportName, 20, 20);
  
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
  
  const tableData = data.map(row => columns.map(col => row[col]?.toString() || ''));
  
  autoTable(doc, {
    startY: 40,
    head: [columns],
    body: tableData,
    foot: totals ? [totals.map(t => t.label).concat(totals.map(t => t.value))] : undefined,
    theme: 'grid'
  });
  
  doc.save(`${reportName.toLowerCase().replace(/\s+/g, '-')}.pdf`);
};
