/* ==========================================================================
   CalcBase Shared Client-Side PDF Utilities
   ========================================================================== */
window.PdfTools = {
  initPdfJs() {
    if (window.pdfjsLib && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
  },

  fmtBytes(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(i > 0 ? 1 : 0)} ${sizes[i]}`;
  },

  downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    window.CalcUI?.toast(`Downloaded ${filename}`);
  },

  downloadBytes(uint8, filename, mime = 'application/pdf') {
    this.downloadBlob(new Blob([uint8], { type: mime }), filename);
  },

  bindTabs(containerSelector = document) {
    const btns = containerSelector.querySelectorAll('.tab-btn[data-tab]');
    const panels = containerSelector.querySelectorAll('.tab-panel[data-panel]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        btns.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });
  },

  bindDropzone(zoneEl, inputEl, onFiles) {
    zoneEl.addEventListener('click', () => inputEl.click());
    zoneEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      zoneEl.classList.add('dragover');
    });
    zoneEl.addEventListener('dragleave', () => zoneEl.classList.remove('dragover'));
    zoneEl.addEventListener('drop', (e) => {
      e.preventDefault();
      zoneEl.classList.remove('dragover');
      if (e.dataTransfer?.files?.length) onFiles(Array.from(e.dataTransfer.files));
    });
    inputEl.addEventListener('change', () => {
      if (inputEl.files?.length) onFiles(Array.from(inputEl.files));
      inputEl.value = '';
    });
  },

  parsePageRanges(str, maxPages) {
    if (!str || !str.trim()) return Array.from({ length: maxPages }, (_, i) => i);
    const set = new Set();
    str.split(',').forEach((part) => {
      const m = part.trim().match(/^(\d+)(?:-(\d+))?$/);
      if (!m) return;
      const start = Math.max(1, parseInt(m[1], 10));
      const end = m[2] ? Math.min(maxPages, parseInt(m[2], 10)) : start;
      for (let i = start; i <= end; i++) {
        if (i >= 1 && i <= maxPages) set.add(i - 1);
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  }
};
