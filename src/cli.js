#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { parseCsv } = require('./lib/parseCsv');
const { convertToXbrl } = require('./lib/convertToXbrl');
const { DEFAULT_CONFIG } = require('./lib/demoData');

function printUsage() {
  console.log(`Penggunaan: node src/cli.js <input.csv> [opsi]

Opsi:
  -o, --output <file>     File output XML (default: stdout)
  --entity-id <id>        Entity ID (default: ${DEFAULT_CONFIG.entityId})
  --scheme <url>          Scheme identifikasi
  --prefix <prefix>       Prefiks taksonomi
  --period <date>         Tanggal pelaporan (YYYY-MM-DD)
  --taxonomy-uri <url>    URI taksonomi
`);
}

function parseArgs(argv) {
  const args = { config: { ...DEFAULT_CONFIG } };
  let i = 2;

  while (i < argv.length) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      args.help = true;
      return args;
    }
    if (arg === '-o' || arg === '--output') {
      args.output = argv[++i];
      i++;
      continue;
    }
    if (arg === '--entity-id') {
      args.config.entityId = argv[++i];
      i++;
      continue;
    }
    if (arg === '--scheme') {
      args.config.scheme = argv[++i];
      i++;
      continue;
    }
    if (arg === '--prefix') {
      args.config.prefix = argv[++i];
      i++;
      continue;
    }
    if (arg === '--period') {
      args.config.periodDate = argv[++i];
      i++;
      continue;
    }
    if (arg === '--taxonomy-uri') {
      args.config.taxonomyUri = argv[++i];
      i++;
      continue;
    }
    if (!arg.startsWith('-') && !args.input) {
      args.input = arg;
      i++;
      continue;
    }
    console.error(`Opsi tidak dikenal: ${arg}`);
    args.help = true;
    return args;
  }

  return args;
}

const args = parseArgs(process.argv);

if (args.help || !args.input) {
  printUsage();
  process.exit(args.help ? 0 : 1);
}

const inputPath = path.resolve(args.input);
if (!fs.existsSync(inputPath)) {
  console.error(`File tidak ditemukan: ${inputPath}`);
  process.exit(1);
}

try {
  const csvText = fs.readFileSync(inputPath, 'utf-8');
  const parsed = parseCsv(csvText);
  const xml = convertToXbrl(parsed, args.config);

  if (args.output) {
    fs.writeFileSync(path.resolve(args.output), xml, 'utf-8');
    console.log(`XBRL disimpan ke ${path.resolve(args.output)}`);
  } else {
    process.stdout.write(xml);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
