/* Lightweight shared interactions: theme toggle, mobile menu, copy & toast */

(function () {
  'use strict';

  const THEME_KEY = 'pw-theme-v3';

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, theme);

    document.querySelectorAll('[data-theme-icon]').forEach((el) => {
      el.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
    });
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  let toastTimer = null;
  function showToast(message, type) {
    let toast = document.getElementById('pw-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'pw-toast';
      toast.className =
        'fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-md border text-sm font-medium shadow-md transition-all duration-200 translate-y-3 opacity-0 pointer-events-none bg-stone-900 text-stone-50 border-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:border-stone-200';
      toast.innerHTML =
        '<span id="pw-toast-dot" class="w-2 h-2 rounded-full bg-teal-400 shrink-0"></span><span id="pw-toast-text"></span>';
      document.body.appendChild(toast);
    }

    const dot = document.getElementById('pw-toast-dot');
    const text = document.getElementById('pw-toast-text');
    if (dot) {
      dot.className =
        'w-2 h-2 rounded-full shrink-0 ' +
        (type === 'error' ? 'bg-red-500' : 'bg-teal-500');
    }
    if (text) text.textContent = message;

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-3', 'opacity-0', 'pointer-events-none');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('translate-y-3', 'opacity-0', 'pointer-events-none');
      toast.classList.remove('translate-y-0', 'opacity-100');
    }, 2600);
  }
  window.showToast = showToast;

  document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(saved);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.contains('dark');
        const next = isDark ? 'light' : 'dark';
        applyTheme(next);
      });
    });

    const mobileBtn = document.querySelector('[data-mobile-toggle]');
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileBtn && mobileNav) {
      mobileBtn.addEventListener('click', () => {
        const willOpen = mobileNav.classList.contains('hidden');
        mobileNav.classList.toggle('hidden', !willOpen);
        mobileBtn.setAttribute('aria-expanded', String(willOpen));
      });
      mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => mobileNav.classList.add('hidden'));
      });
    }

    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const val = btn.getAttribute('data-copy');
        const label = btn.getAttribute('data-copy-label') || 'Teks';
        if (!val) return;
        try {
          await navigator.clipboard.writeText(val);
        } catch {
          const ta = document.createElement('textarea');
          ta.value = val;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast(label + ' disalin');
      });
    });
  });
})();
