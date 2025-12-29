import * as XLSX from 'xlsx';

export interface ParsedData {
  headers: string[];
  rows: Record<string, unknown>[];
}

export function parseExcelFile(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as unknown[][];

        if (jsonData.length === 0) {
          reject(new Error('Le fichier Excel est vide'));
          return;
        }

        const headers = jsonData[0] as string[];
        const rows = jsonData.slice(1).map((row) => {
          const rowObj: Record<string, unknown> = {};
          headers.forEach((header, index) => {
            rowObj[header] = (row as unknown[])[index];
          });
          return rowObj;
        });

        resolve({ headers, rows });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Erreur lors de la lecture du fichier'));
    reader.readAsBinaryString(file);
  });
}

export function createRowHash(row: Record<string, unknown>): string {
  const sortedKeys = Object.keys(row).sort();
  const normalized = sortedKeys.map(key => `${key}:${JSON.stringify(row[key])}`).join('|');

  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

export function exportToExcel(data: Record<string, unknown>[], filename: string) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
  XLSX.writeFile(workbook, filename);
}
