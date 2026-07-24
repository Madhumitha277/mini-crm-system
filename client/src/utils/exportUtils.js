import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'company', label: 'Company' },
  { key: 'source', label: 'Source' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'assignedTo', label: 'Assigned To' },
  { key: 'createdAt', label: 'Created' },
];

const toRows = (leads) =>
  leads.map((lead) => ({
    Name: lead.name,
    Email: lead.email,
    Phone: lead.phone || '',
    Company: lead.company || '',
    Source: lead.source,
    Status: lead.status,
    Priority: lead.priority || '',
    'Assigned To': lead.assignedTo || '',
    Created: lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : '',
  }));

export const exportToCSV = (leads, filename = 'leads.csv') => {
  const rows = toRows(leads);
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportToExcel = (leads, filename = 'leads.xlsx') => {
  const rows = toRows(leads);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');
  XLSX.writeFile(workbook, filename);
};

export const exportToPDF = (leads, filename = 'leads.pdf') => {
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text('Mini CRM - Leads Export', 14, 16);
  doc.setFontSize(9);
  doc.text(`Generated ${new Date().toLocaleString('en-IN')}`, 14, 22);

  autoTable(doc, {
    startY: 28,
    head: [COLUMNS.map((c) => c.label)],
    body: leads.map((lead) =>
      COLUMNS.map((c) => {
        if (c.key === 'createdAt') {
          return lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : '';
        }
        return lead[c.key] || '';
      })
    ),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [45, 212, 191] },
  });

  doc.save(filename);
};
