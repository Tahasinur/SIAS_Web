// Spreadsheets run cells that start with these as formulas, and applicants choose what they type.
const cell = (value) => {
  const text = String(value ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export const toCsv = (rows) => rows.map((row) => row.map(cell).join(',')).join('\r\n');

export function downloadCsv(name, rows) {
  // The leading mark tells Excel that the file is UTF-8, which Bangla names need.
  const url = URL.createObjectURL(new Blob(['\ufeff', toCsv(rows)], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}
