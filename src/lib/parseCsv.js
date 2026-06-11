function stripQuotes(value) {
  return value.trim().replace(/^["']|["']$/g, '');
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/);
  if (lines.length === 0 || !lines[0]) {
    throw new Error('Data CSV kosong');
  }

  const headers = lines[0].split(',').map(stripQuotes);
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = line.split(',').map(stripQuotes);
    const rowObj = {};
    headers.forEach((header, index) => {
      rowObj[header] = values[index] || '';
    });
    rows.push(rowObj);
  }

  if (rows.length === 0) {
    throw new Error('CSV tidak memiliki baris data');
  }

  return { headers, rows };
}

module.exports = { parseCsv };
