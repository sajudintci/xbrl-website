lucide.createIcons();

let parsedCSVData = null;
let currentCsvText = null;

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('csv-file-input');

dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('border-indigo-500', 'bg-indigo-50/50');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('border-indigo-500', 'bg-indigo-50/50');
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('border-indigo-500', 'bg-indigo-50/50');
  if (e.dataTransfer.files.length > 0) {
    handleFile(e.dataTransfer.files[0]);
  }
});

fileInput.addEventListener('change', (event) => {
  if (event.target.files.length > 0) {
    handleFile(event.target.files[0]);
  }
});

document.getElementById('btn-demo').addEventListener('click', loadDemoData);
document.getElementById('btn-copy').addEventListener('click', copyToClipboard);
document.getElementById('btn-download').addEventListener('click', downloadXBRL);

const configInputs = ['config-entity-id', 'config-scheme', 'config-prefix', 'config-period', 'config-taxonomy-uri'];
configInputs.forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    if (currentCsvText) convertCurrent();
  });
});

async function loadDefaultConfig() {
  const res = await fetch('/api/config');
  const config = await res.json();
  document.getElementById('config-entity-id').value = config.entityId;
  document.getElementById('config-scheme').value = config.scheme;
  document.getElementById('config-prefix').value = config.prefix;
  document.getElementById('config-period').value = config.periodDate;
  document.getElementById('config-taxonomy-uri').value = config.taxonomyUri;
}

function getConfig() {
  return {
    entityId: document.getElementById('config-entity-id').value.trim(),
    scheme: document.getElementById('config-scheme').value.trim(),
    prefix: document.getElementById('config-prefix').value.trim(),
    periodDate: document.getElementById('config-period').value,
    taxonomyUri: document.getElementById('config-taxonomy-uri').value.trim(),
  };
}

function buildFormData(csvText, file) {
  const formData = new FormData();
  const config = getConfig();
  Object.entries(config).forEach(([key, value]) => formData.append(key, value));
  if (file) {
    formData.append('csv', file);
  } else {
    formData.append('csv', csvText);
  }
  return formData;
}

async function handleFile(file) {
  if (!file.name.endsWith('.csv')) {
    showToast('Format file tidak valid. Unggah file .csv saja.', 'alert-triangle');
    return;
  }

  currentCsvText = await file.text();
  await convertCurrent();
  showToast('File CSV berhasil dimuat!', 'check-circle');
}

async function loadDemoData() {
  try {
    const res = await fetch('/api/demo');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    currentCsvText = data.csv;
    parsedCSVData = data.parsed;
    document.getElementById('xml-output').value = data.xml;
    renderPreviewTable();
    showToast('Data demo finansial berhasil dimuat!', 'sparkles');
  } catch (err) {
    showToast(err.message, 'alert-triangle');
  }
}

async function convertCurrent() {
  if (!currentCsvText) return;

  try {
    const res = await fetch('/api/convert', {
      method: 'POST',
      body: buildFormData(currentCsvText),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    parsedCSVData = data.parsed;
    document.getElementById('xml-output').value = data.xml;
    renderPreviewTable();
  } catch (err) {
    showToast(err.message, 'alert-triangle');
  }
}

function renderPreviewTable() {
  const section = document.getElementById('section-preview');
  const headerRow = document.getElementById('preview-table-header');
  const body = document.getElementById('preview-table-body');
  const countBadge = document.getElementById('csv-rows-count');

  if (!parsedCSVData || parsedCSVData.rows.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  countBadge.innerText = `${parsedCSVData.rows.length} Baris Terdeteksi`;
  headerRow.innerHTML = '';
  body.innerHTML = '';

  parsedCSVData.headers.forEach((header) => {
    const th = document.createElement('th');
    th.className = 'px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50';
    th.innerText = header;
    headerRow.appendChild(th);
  });

  parsedCSVData.rows.forEach((row) => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition-colors';
    parsedCSVData.headers.forEach((header) => {
      const td = document.createElement('td');
      td.className = 'px-4 py-2.5 text-xs text-slate-600 whitespace-nowrap font-medium';
      td.innerText = row[header] || '-';
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

async function copyToClipboard() {
  const xmlText = document.getElementById('xml-output').value;
  if (!xmlText) {
    showToast('Tidak ada data XML untuk disalin. Silakan unggah CSV dahulu.', 'alert-circle');
    return;
  }

  try {
    await navigator.clipboard.writeText(xmlText);
    showToast('XML berhasil disalin ke papan klip!', 'check-circle');
  } catch {
    const textSelection = document.getElementById('xml-output');
    textSelection.select();
    document.execCommand('copy');
    showToast('XML berhasil disalin ke papan klip!', 'check-circle');
  }
}

async function downloadXBRL() {
  if (!currentCsvText) {
    showToast('Tidak ada data XML untuk diunduh.', 'alert-circle');
    return;
  }

  try {
    const res = await fetch('/api/convert/download', {
      method: 'POST',
      body: buildFormData(currentCsvText),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error);
    }

    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="(.+)"/);
    const filename = match ? match[1] : 'report.xml';

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Unduhan file ${filename} dimulai!`, 'download');
  } catch (err) {
    showToast(err.message, 'alert-triangle');
  }
}

function showToast(message, iconName = 'check-circle') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  const toastIcon = document.getElementById('toast-icon');

  toastMsg.innerText = message;
  toastIcon.innerHTML = `<i data-lucide="${iconName}" class="w-5 h-5"></i>`;
  lucide.createIcons();

  toast.classList.remove('translate-y-10', 'opacity-0', 'pointer-events-none');
  toast.classList.add('translate-y-0', 'opacity-100');

  setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-10', 'opacity-0', 'pointer-events-none');
  }, 3500);
}

loadDefaultConfig();
