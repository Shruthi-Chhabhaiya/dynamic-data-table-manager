import Papa from 'papaparse';
import { saveAs } from 'file-saver';
import { TableRow, ColumnConfig } from '@/types';

export const parseCSV = (file: File): Promise<TableRow[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data.map((row: any, index: number) => ({
            id: row.id || `imported-${Date.now()}-${index}`,
            name: row.name || '',
            email: row.email || '',
            age: parseInt(row.age) || 0,
            role: row.role || '',
            department: row.department,
            location: row.location,
          }));
          resolve(rows);
        } catch (error) {
          reject(new Error('Invalid CSV format. Please check your file.'));
        }
      },
      error: (error) => {
        reject(new Error(`CSV parsing error: ${error.message}`));
      },
    });
  });
};

export const exportToCSV = (rows: TableRow[], columns: ColumnConfig[], filename: string = 'table-data.csv') => {
  const visibleColumns = columns.filter(col => col.visible);
  
  const headers = visibleColumns.map(col => col.label);
  const data = rows.map(row => 
    visibleColumns.map(col => row[col.id] !== undefined ? String(row[col.id]) : '')
  );
  
  const csvContent = [
    headers.join(','),
    ...data.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, filename);
};
