const { DEFAULT_CONFIG } = require('./demoData');

function convertToXbrl(parsedCsv, config = {}) {
  const { rows } = parsedCsv;
  if (!rows || rows.length === 0) {
    throw new Error('Tidak ada data untuk dikonversi');
  }

  const entityId = (config.entityId || DEFAULT_CONFIG.entityId).trim();
  const scheme = (config.scheme || DEFAULT_CONFIG.scheme).trim();
  const prefix = (config.prefix || DEFAULT_CONFIG.prefix).trim();
  const periodDate = config.periodDate || DEFAULT_CONFIG.periodDate;
  const taxonomyUri = (config.taxonomyUri || DEFAULT_CONFIG.taxonomyUri).trim();

  const contexts = new Set();
  const units = new Set();

  rows.forEach((row) => {
    const ctx = row.Context || row.context;
    const unit = row.Unit || row.unit;
    if (ctx) contexts.add(ctx);
    if (unit) units.add(unit);
  });

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<!-- Dibuat Otomatis dengan Konverter CSV ke XBRL -->\n`;
  xml += `<xbrli:xbrl\n`;
  xml += `  xmlns:${prefix}="${taxonomyUri}"\n`;
  xml += `  xmlns:xbrli="http://www.xbrl.org/2003/instance"\n`;
  xml += `  xmlns:link="http://www.xbrl.org/2003/linkbase"\n`;
  xml += `  xmlns:xlink="http://www.w3.org/1999/xlink"\n`;
  xml += `  xmlns:iso4217="http://www.xbrl.org/2003/iso4217"\n`;
  xml += `  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n`;
  xml += `>\n\n`;

  xml += `  <link:schemaRef xlink:type="simple" xlink:href="${taxonomyUri}/taxonomy.xsd" />\n\n`;

  const finalContexts = contexts.size > 0 ? Array.from(contexts) : ['default_context'];
  finalContexts.forEach((ctx) => {
    xml += `  <xbrli:context id="${ctx}">\n`;
    xml += `    <xbrli:entity>\n`;
    xml += `      <xbrli:identifier scheme="${scheme}">${entityId}</xbrli:identifier>\n`;
    xml += `    </xbrli:entity>\n`;
    xml += `    <xbrli:period>\n`;
    xml += `      <xbrli:instant>${periodDate}</xbrli:instant>\n`;
    xml += `    </xbrli:period>\n`;
    xml += `  </xbrli:context>\n\n`;
  });

  const finalUnits = units.size > 0 ? Array.from(units) : ['IDR'];
  finalUnits.forEach((unit) => {
    xml += `  <xbrli:unit id="${unit}">\n`;
    xml += `    <xbrli:measure>iso4217:${unit}</xbrli:measure>\n`;
    xml += `  </xbrli:unit>\n\n`;
  });

  xml += `  <!-- Laporan Elemen Data (Financial Facts) -->\n`;
  rows.forEach((row) => {
    const element = row.Element || row.element || row.Item || row.item || 'UnnamedFact';
    const value = row.Value || row.value || '0';
    const contextRef = row.Context || row.context || 'default_context';
    const unitRef = row.Unit || row.unit || 'IDR';
    const decimals = row.Decimals || row.decimals || '-3';

    xml += `  <${prefix}:${element} contextRef="${contextRef}" unitRef="${unitRef}" decimals="${decimals}">${value}</${prefix}:${element}>\n`;
  });

  xml += `\n</xbrli:xbrl>`;
  return xml;
}

module.exports = { convertToXbrl };
