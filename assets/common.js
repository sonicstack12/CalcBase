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
      const updateLabel = () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        btn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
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
      btn.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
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
