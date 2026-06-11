const express = require('express');
const multer = require('multer');
const path = require('path');
const { parseCsv } = require('./lib/parseCsv');
const { convertToXbrl } = require('./lib/convertToXbrl');
const { DEMO_CSV, DEFAULT_CONFIG } = require('./lib/demoData');

const app = express();
const PORT = process.env.PORT || 3000;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

function extractConfig(body) {
  return {
    entityId: body.entityId,
    scheme: body.scheme,
    prefix: body.prefix,
    periodDate: body.periodDate,
    taxonomyUri: body.taxonomyUri,
  };
}

function handleConversion(csvText, config) {
  const parsed = parseCsv(csvText);
  const xml = convertToXbrl(parsed, config);
  return { parsed, xml };
}

app.get('/api/config', (_req, res) => {
  res.json(DEFAULT_CONFIG);
});

app.get('/api/demo', (_req, res) => {
  try {
    const result = handleConversion(DEMO_CSV, DEFAULT_CONFIG);
    res.json({ csv: DEMO_CSV, ...result, config: DEFAULT_CONFIG });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/convert', upload.single('csv'), (req, res) => {
  try {
    const csvText = req.file ? req.file.buffer.toString('utf-8') : req.body.csv;
    if (!csvText) {
      return res.status(400).json({ error: 'File CSV atau teks CSV diperlukan' });
    }

    const config = extractConfig(req.body);
    const result = handleConversion(csvText, config);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/convert/download', upload.single('csv'), (req, res) => {
  try {
    const csvText = req.file ? req.file.buffer.toString('utf-8') : req.body.csv;
    if (!csvText) {
      return res.status(400).json({ error: 'File CSV atau teks CSV diperlukan' });
    }

    const config = extractConfig(req.body);
    const { xml } = handleConversion(csvText, config);
    const prefix = (config.prefix || DEFAULT_CONFIG.prefix).trim();
    const filename = `${prefix}-report-${new Date().toISOString().slice(0, 10)}.xml`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(xml);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Konverter CSV ke XBRL berjalan di http://localhost:${PORT}`);
});
