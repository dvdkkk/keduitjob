/**
 * Parses CSV text (including quoted multi-line cells) into a 2D string array.
 */
export function parseCsv(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Extracts Google Spreadsheet ID from a Google Sheets URL or raw ID.
 */
export function extractSpreadsheetId(sheetUrlOrId: string): string | null {
  const trimmed = sheetUrlOrId.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }

  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export const GOOGLE_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/1qGjGea8cKHfza8-TKSY7KCivIjKYZiRngCgSWeMZ2OA/export?format=csv&gid=0';

/**
 * Fetches cell D8 (row index 7, col index 3) from '시트1' (gid=0) of the Google Spreadsheet.
 */
export async function fetchSheetD8Schedule(signal?: AbortSignal): Promise<string | null> {
  const separator = GOOGLE_SHEET_CSV_URL.includes('?') ? '&' : '?';
  const endpoint = `${GOOGLE_SHEET_CSV_URL}${separator}_t=${Date.now()}`;

  const response = await fetch(endpoint, {
    method: 'GET',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch Google Sheet: ${response.status}`);
  }

  const csvText = await response.text();
  const rows = parseCsv(csvText);

  // D8 => 8th row (index 7), 4th column (index 3)
  const cellD8 = rows[7]?.[3]?.trim();
  return cellD8 || null;
}
