'use strict';

// Navigation enhancement. The default HTML navigation remains available without JS.
(function initNavigation() {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  if (!menu || !nav) return;

  const compact = window.matchMedia('(max-width: 800px)');
  function setExpanded(expanded) {
    nav.hidden = !expanded;
    menu.setAttribute('aria-expanded', String(expanded));
  }
  function syncViewport() {
    menu.hidden = !compact.matches;
    setExpanded(!compact.matches);
  }
  menu.addEventListener('click', () => {
    setExpanded(menu.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', (event) => {
    if (compact.matches && event.target.closest('a')) {
      setExpanded(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && compact.matches && !nav.hidden) {
      setExpanded(false);
      menu.focus();
    }
  });
  if (compact.addEventListener) {
    compact.addEventListener('change', syncViewport);
  } else {
    compact.addListener(syncViewport);
  }
  syncViewport();
}());

// FAQ: native details works even when scripting is disabled.
(function initFAQ() {
  const toggle = document.querySelector('#faq-toggle');
  const items = Array.from(document.querySelectorAll('#faq-list details'));
  if (!toggle || !items.length) return;

  function sync() {
    const allOpen = items.every((item) => item.open);
    toggle.textContent = allOpen ? 'Tutup semua jawaban' : 'Buka semua jawaban';
    toggle.setAttribute('aria-expanded', String(allOpen));
  }
  toggle.addEventListener('click', () => {
    const next = !items.every((item) => item.open);
    items.forEach((item) => { item.open = next; });
    sync();
  });
  items.forEach((item) => item.addEventListener('toggle', sync));
  toggle.hidden = false;
  sync();
}());

// Checklist: no storage, trackers or server calls.
(function initChecklist() {
  const checks = Array.from(document.querySelectorAll('input[name="review"]'));
  const progress = document.querySelector('#check-progress');
  const count = document.querySelector('#check-count');
  const reset = document.querySelector('#reset-checks');
  if (!checks.length || !progress || !count || !reset) return;

  function sync() {
    const checked = checks.filter((input) => input.checked).length;
    progress.max = checks.length;
    progress.value = checked;
    count.textContent = `${checked} dari ${checks.length}`;
    reset.disabled = checked === 0;
  }
  checks.forEach((input) => input.addEventListener('change', sync));
  reset.addEventListener('click', () => {
    checks.forEach((input) => { input.checked = false; });
    sync();
    checks[0].focus();
  });
  reset.hidden = false;
  sync();
}());

// Mark the current reading section in the table of contents.
(function initContents() {
  if (!('IntersectionObserver' in window)) return;
  const links = Array.from(document.querySelectorAll('.toc a'));
  const sections = links.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);
  function mark(id) {
    links.forEach((link) => {
      if (link.hash === `#${id}`) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting);
    if (visible.length) {
      visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      mark(visible[0].target.id);
    }
  }, { rootMargin: '0px 0px -65% 0px', threshold: 0 });
  sections.forEach((section) => observer.observe(section));
}());
