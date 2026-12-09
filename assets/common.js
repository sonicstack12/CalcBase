/* ==========================================================================
   CalcBase Shared Utilities — Zero-Dependency, Instant-INP Helpers
   ========================================================================== */

(function () {
  'use strict';

  // Apply saved theme if user explicitly toggled it; default is always light
  const savedTheme = localStorage.getItem('cl-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  window.CalcUI = {
    fmtCurrency(val, decimals = 0) {
      if (!isFinite(val)) return '$0';
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(val);
    },

    fmtNum(val, decimals = 0) {
      if (!isFinite(val)) return '0';
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(val);
    },

    fmtPct(val, decimals = 1) {
      if (!isFinite(val)) return '0%';
      return `${val.toFixed(decimals)}%`;
    },

    toast(msg) {
      let el = document.getElementById('cl-toast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'cl-toast';
        el.className = 'toast';
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('show'), 2400);
    },

    bindThemeToggle() {
      const btn = document.getElementById('theme-toggle');
      if (!btn) return;
      const sunSvg = '<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg> Light';
      const moonSvg = '<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg> Dark';
      const updateLabel = () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        btn.innerHTML = isDark ? sunSvg : moonSvg;
      };
      updateLabel();
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('cl-theme', next);
        updateLabel();
      });
    },

    bindMobileMenu() {
      const btn = document.getElementById('mobile-menu-btn');
      const nav = document.getElementById('primary-nav');
      if (!btn || !nav) return;
      const menuSvg = '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
      const closeSvg = '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

      if (!nav.querySelector('.nav-drop-menu')) {
        const allLinks = [
          ['Home', '/'],
          ['PDF Suite', '/pdf-tools/'],
          ['Merge & Split PDF', '/pdf-tools/merge-split-organize/'],
          ['eSign & Redact PDF', '/pdf-tools/esign-redact-security/'],
          ['Images & Scan to PDF', '/pdf-tools/images-scan-pdf/'],
          ['Word & Excel to PDF', '/pdf-tools/office-data-pdf/'],
          ['Compress & Compare PDF', '/pdf-tools/optimize-compare-pdf/'],
          ['Mortgage Calculator', '/mortgage-loan-calculator/'],
          ['Salary & Hourly', '/salary-hourly-converter/'],
          ['Debt Payoff', '/debt-payoff-calculator/'],
          ['Calorie & Macros', '/calorie-macro-calculator/'],
          ['Freelance 1099 Tax', '/freelance-tax-calculator/'],
          ['Compound & FIRE', '/compound-interest-fire-calculator/'],
          ['Solar ROI', '/solar-roi-calculator/'],
          ['AI Token Cost', '/ai-token-cost-calculator/'],
          ['SaaS Metrics', '/saas-unit-economics-calculator/'],
          ['AdSense & Mediavine RPM', '/adsense-mediavine-rpm-calculator/']
        ];
        const existing = new Set(Array.from(nav.querySelectorAll('a')).map((a) => a.getAttribute('href')));
        const extra = document.createElement('div');
        extra.className = 'nav-drop-menu';
        extra.innerHTML = allLinks
          .filter(([, href]) => !existing.has(href))
          .map(([label, href]) => `<a href="${href}">${label}</a>`)
          .join('');
        nav.appendChild(extra);
      }

      const setOpen = (open) => {
        nav.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.innerHTML = open ? closeSvg : menuSvg;
      };
      btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
      nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) setOpen(false);
      });
    },

    loadStateFromUrl(defaults) {
      const params = new URLSearchParams(window.location.search);
      const state = { ...defaults };
      for (const key of Object.keys(defaults)) {
        if (params.has(key)) {
          const raw = params.get(key);
          if (typeof defaults[key] === 'number') {
            const n = parseFloat(raw);
            if (!isNaN(n)) state[key] = n;
          } else if (typeof defaults[key] === 'boolean') {
            state[key] = raw === '1' || raw === 'true';
          } else {
            state[key] = raw;
          }
        }
      }
      return state;
    },

    syncStateToUrl(state) {
      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(state)) {
        params.set(k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
      }
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', newUrl);
    },

    copyShareUrl() {
      const url = window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
          this.toast('Shareable calculation link copied!');
        });
      } else {
        this.toast('Copy URL from your address bar.');
      }
    },

    downloadCSV(filename, rows) {
      const csv = rows
        .map((r) =>
          r
            .map((cell) => {
              const s = String(cell ?? '');
              return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
            })
            .join(',')
        )
        .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this.toast(`Downloaded ${filename}`);
    },

    saveScenario(toolName, summary) {
      try {
        const key = 'cl-saved-scenarios';
        const list = JSON.parse(localStorage.getItem(key) || '[]');
        const entry = {
          tool: toolName,
          summary,
          url: window.location.pathname + window.location.search,
          savedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        };
        const filtered = list.filter((item) => item.url !== entry.url).slice(0, 5);
        filtered.unshift(entry);
        localStorage.setItem(key, JSON.stringify(filtered));
        this.toast(`Saved "${summary}" to your browser`);
      } catch (e) {
        this.toast('Unable to save in private browsing.');
      }
    },

    bindSpotlightCards() {
      document.querySelectorAll('.hub-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
      });
    },

    getSavedScenarios() {
      try {
        return JSON.parse(localStorage.getItem('cl-saved-scenarios') || '[]');
      } catch (e) {
        return [];
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.CalcUI.bindThemeToggle();
    window.CalcUI.bindMobileMenu();
    window.CalcUI.bindSpotlightCards();
  });
})();
