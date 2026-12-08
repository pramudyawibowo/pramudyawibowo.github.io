/* Shared Tailwind Theme, Dark Mode, Toast, Copy, Reveal & Live Clock */

(function () {
  'use strict';

  const THEME_KEY = 'pw-theme-v2';

  function setTheme(theme) {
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

  // Toast helper
  let toastTimer = null;
  function showToast(message, type) {
    let toast = document.getElementById('pw-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'pw-toast';
      toast.className =
        'fixed bottom-6 right-6 z-[999] flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl transition-all duration-300 translate-y-6 opacity-0 pointer-events-none bg-white/90 dark:bg-slate-900/95 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 text-sm font-semibold';
      toast.innerHTML =
        '<span id="pw-toast-dot" class="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span><span id="pw-toast-text"></span>';
      document.body.appendChild(toast);
    }

    const dot = document.getElementById('pw-toast-dot');
    const text = document.getElementById('pw-toast-text');
    if (dot) {
      dot.className =
        'w-2.5 h-2.5 rounded-full shrink-0 ' +
        (type === 'error' ? 'bg-rose-500' : 'bg-emerald-500');
    }
    if (text) text.textContent = message;

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-6', 'opacity-0', 'pointer-events-none');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('translate-y-6', 'opacity-0', 'pointer-events-none');
      toast.classList.remove('translate-y-0', 'opacity-100');
    }, 2800);
  }
  window.showToast = showToast;

  document.addEventListener('DOMContentLoaded', () => {
    // 1. Hydrate Lucide icons
    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    setTheme(savedTheme);

    // 2. Theme toggle buttons
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.contains('dark');
        const next = isDark ? 'light' : 'dark';
        setTheme(next);
        showToast(next === 'dark' ? 'Mode Gelap aktif' : 'Mode Terang aktif');
      });
    });

    // 3. Mobile menu toggle
    const mobileBtn = document.querySelector('[data-mobile-toggle]');
    const mobilePanel = document.getElementById('mobile-nav');
    if (mobileBtn && mobilePanel) {
      mobileBtn.addEventListener('click', () => {
        const isHidden = mobilePanel.classList.contains('hidden');
        mobilePanel.classList.toggle('hidden', !isHidden);
        mobileBtn.setAttribute('aria-expanded', String(isHidden));
      });
      mobilePanel.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => mobilePanel.classList.add('hidden'));
      });
    }

    // 4. Copy buttons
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
        showToast(label + ' berhasil disalin!');
      });
    });

    // 5. Scroll reveal
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }

    // 6. Live Indonesia WIB Clock (Asia/Jakarta)
    const clockEls = document.querySelectorAll('[data-wib-clock]');
    if (clockEls.length) {
      const updateClock = () => {
        try {
          const now = new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }).format(new Date());
          clockEls.forEach((el) => (el.textContent = now + ' WIB'));
        } catch {
          // ignore
        }
      };
      updateClock();
      setInterval(updateClock, 1000);
    }
  });
})();
