(function () {
  'use strict';
  window.BusinessDreams = window.BusinessDreams || {};
  window.BusinessDreams.init = function () {
    if (window.BusinessDreams.cleanup) window.BusinessDreams.cleanup();
    const controller = new AbortController(), cleanups = [];
    const on = (el, event, fn, opts = {}) => el && el.addEventListener(event, fn, { ...opts, signal: controller.signal });
    const root = document.documentElement, body = document.body;
    root.classList.add('js');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let selectedMotion = false;
    try { selectedMotion = localStorage.getItem('bd-motion') === 'off'; } catch (_) {}
    const motion = document.querySelector('[data-motion]');
    const isPaused = () => reduced.matches || body.classList.contains('motion-off');
    function setMotion() {
      const off = reduced.matches || selectedMotion;
      body.classList.toggle('motion-off', off);
      if (!motion) return;
      const label = reduced.matches ? 'Reduced motion is enabled on your device' : off ? 'Enable motion' : 'Reduce motion';
      motion.disabled = reduced.matches; motion.title = label;
      motion.setAttribute('aria-label', label); motion.setAttribute('aria-pressed', String(off));
      motion.querySelector('path').setAttribute('d', off ? 'm8 4 12 8-12 8V4Z' : 'M8 5v14m8-14v14');
    }
    setMotion();
    on(motion, 'click', () => { selectedMotion = !selectedMotion; setMotion(); try { localStorage.setItem('bd-motion', selectedMotion ? 'off' : 'on'); } catch (_) {} });
    on(reduced, 'change', setMotion);
    const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('.main-nav');
    function closeMenu(restore = false) {
      if (!menu || !nav) return;
      nav.classList.remove('open'); body.classList.remove('nav-open');
      menu.setAttribute('aria-expanded', 'false'); menu.querySelector('.sr-only').textContent = 'Open menu';
      if (restore) menu.focus();
    }
    on(menu, 'click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      nav.classList.toggle('open', open); body.classList.toggle('nav-open', open);
      menu.setAttribute('aria-expanded', String(open)); menu.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    });
    on(nav, 'click', e => { if (e.target.closest('a')) closeMenu(); });
    on(document, 'keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) closeMenu(true); });
    on(document, 'click', e => { if (!e.target.closest('.header') && nav?.classList.contains('open')) closeMenu(); });
    on(window, 'resize', () => { if (innerWidth > 960) closeMenu(); }, { passive: true });
    if ('IntersectionObserver' in window) {
      const reveal = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); reveal.unobserve(entry.target); } }), { threshold: 0.06 });
      document.querySelectorAll('.service-card,.problem-grid article,.insight-card,.values-grid article').forEach(el => { el.classList.add('reveal-pending'); reveal.observe(el); });
      cleanups.push(() => reveal.disconnect());
    }
    const originals = [...document.querySelectorAll('.ticker-group:not(.ticker-clone) img')];
    const uniqueBrands = new Set(originals.map(img => img.getAttribute('src'))).size;
    document.querySelectorAll('.ticker-track').forEach(track => {
      const original = track.querySelector('.ticker-group');
      if (!original || track.querySelector('.ticker-clone')) return;
      const clone = original.cloneNode(true); clone.classList.add('ticker-clone'); clone.setAttribute('aria-hidden', 'true'); clone.setAttribute('inert', '');
      clone.querySelectorAll('img').forEach(img => { img.alt = ''; img.loading = 'lazy'; });
      clone.querySelectorAll('[title]').forEach(el => el.removeAttribute('title'));
      track.append(clone); track.classList.add('ready');
    });
    const counter = document.querySelector('[data-brand-counter]'); let counterFrame = 0;
    function countBrands() {
      if (!counter || counter.dataset.counted) return;
      counter.dataset.counted = 'true';
      if (isPaused()) { counter.textContent = String(uniqueBrands); return; }
      const start = performance.now();
      function tick(now) { const t = Math.min(1, (now - start) / 1100); counter.textContent = String(Math.round(uniqueBrands * (1 - Math.pow(1 - t, 3)))); if (t < 1 && !isPaused()) counterFrame = requestAnimationFrame(tick); else counter.textContent = String(uniqueBrands); }
      counterFrame = requestAnimationFrame(tick);
    }
    if (counter && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { countBrands(); observer.disconnect(); } }, { threshold: 0.5 });
      observer.observe(counter); cleanups.push(() => observer.disconnect());
    } else countBrands();
    cleanups.push(() => cancelAnimationFrame(counterFrame));
    const projectCards = [...document.querySelectorAll('.project-card[data-category]')], search = document.querySelector('#project-search'), filters = [...document.querySelectorAll('[data-filter]')];
    let activeFilter = 'all';
    function filterProjects() {
      let count = 0; const query = (search?.value || '').toLowerCase().trim();
      projectCards.forEach(card => { const show = (activeFilter === 'all' || card.dataset.category === activeFilter) && card.dataset.search.includes(query); card.hidden = !show; if (show) count++; });
      const status = document.querySelector('#project-count'); if (status) status.textContent = count + (count === 1 ? ' project shown' : ' projects shown');
      const empty = document.querySelector('#no-results'); if (empty) empty.hidden = count !== 0;
    }
    filters.forEach(button => on(button, 'click', () => { activeFilter = button.dataset.filter; filters.forEach(b => b.setAttribute('aria-pressed', String(b === button))); filterProjects(); }));
    on(search, 'input', filterProjects);
    on(document.querySelector('[data-reset-projects]'), 'click', () => { activeFilter = 'all'; if (search) search.value = ''; filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === 'all'))); filterProjects(); search?.focus(); });
    document.querySelectorAll('[data-build]').forEach(button => on(button, 'click', () => {
      const dynamic = button.dataset.build === 'dynamic';
      document.querySelectorAll('[data-build]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      document.querySelectorAll('[data-format-description]').forEach(p => { p.textContent = dynamic ? p.dataset.dynamic : p.dataset.static; });
      const note = document.querySelector('[data-format-explanation]');
      if (note) note.textContent = dynamic ? 'Dynamic websites support managed content and connected workflows. Payments, live availability and customer accounts are planned around suitable tools, security and ongoing support.' : 'Static websites suit prebuilt pages and direct enquiries. Payments, accounts, live stock and confirmed availability need suitable connected or dynamic functionality.';
    }));
    const form = document.querySelector('#enquiry-form');
    if (form) {
      const service = form.querySelector('[name=service]'), requested = new URLSearchParams(location.search).get('service') || '', lower = requested.toLowerCase();
      const target = lower.includes('website') ? 'Business website' : lower.includes('google') ? 'Google Business Profile' : lower.includes('local') ? 'Local SEO' : lower.includes('aeo') ? 'AEO / GEO & AI search' : lower.includes('social') ? 'Social media & ads' : lower.includes('brand') ? 'Branding & design' : '';
      if (target) service.value = target;
      const phone = form.querySelector('[name=phone]');
      on(form, 'input', e => { if (typeof e.target.setCustomValidity === 'function') e.target.setCustomValidity(''); });
      on(form, 'submit', e => {
        e.preventDefault();
        for (const name of ['name', 'business', 'city', 'message']) { const field = form.elements.namedItem(name); if (!field.value.trim()) { field.setCustomValidity('Please complete this field.'); field.reportValidity(); return; } }
        const digits = phone.value.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) { phone.setCustomValidity('Please enter a valid contact number.'); phone.reportValidity(); return; }
        phone.setCustomValidity(''); if (!form.reportValidity()) return;
        const data = new FormData(form), value = key => String(data.get(key) || '').trim();
        const message = 'Hello Business Dreams! I would like a free online presence audit.\n\nName: ' + value('name') + '\nWhatsApp / phone: ' + value('phone') + '\nBusiness: ' + value('business') + '\nCity / area: ' + value('city') + '\nInterested in: ' + value('service') + '\nGoal: ' + value('message') + '\n\nPlease share the next steps.';
        const url = 'https://wa.me/919044794479?text=' + encodeURIComponent(message), fallback = document.querySelector('#message-fallback');
        fallback.href = url; fallback.hidden = false;
        document.querySelector('#form-status').textContent = 'Your message is prepared. Review it in WhatsApp and send it when you are ready.';
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
    const progress = document.querySelector('.reading-progress'), hero = document.querySelector('.hero'), art = document.querySelector('[data-hero-art]'); let scrollFrame = 0;
    function paintScroll() {
      scrollFrame = 0; const max = root.scrollHeight - innerHeight;
      if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0) + ')';
      if (art && hero && !isPaused()) { const r = hero.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / r.height)); art.style.setProperty('--scroll-scale', String(1 - p * 0.055)); art.style.setProperty('--scroll-y', p * 28 + 'px'); }
    }
    on(window, 'scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll); }, { passive: true }); paintScroll();
    cleanups.push(() => cancelAnimationFrame(scrollFrame));
    const canvas = document.querySelector('.network'), pointer = { x: -1000, y: -1000 };
    if (hero && matchMedia('(pointer:fine)').matches) {
      on(hero, 'pointermove', e => { if (isPaused()) return; const r = hero.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; if (art) { art.style.setProperty('--mx', ((pointer.x / r.width - 0.5) * 10) + 'px'); art.style.setProperty('--my', ((pointer.y / r.height - 0.5) * 10) + 'px'); } }, { passive: true });
      on(hero, 'pointerleave', () => { pointer.x = pointer.y = -1000; art?.style.setProperty('--mx', '0px'); art?.style.setProperty('--my', '0px'); });
    }
    let canvasFrame = 0;
    if (canvas && hero) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        let width = 0, height = 0, points = [], last = 0, visible = true;
        function resize() { const r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5); width = r.width; height = r.height; canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); points = Array.from({ length: innerWidth < 700 ? 20 : 40 }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 0.15, vy: (Math.random() - 0.5) * 0.15 })); }
        resize(); on(window, 'resize', resize, { passive: true });
        if ('IntersectionObserver' in window) { const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }); observer.observe(hero); cleanups.push(() => observer.disconnect()); }
        function draw(time) {
          canvasFrame = requestAnimationFrame(draw); if (time - last < 45 || !visible || document.hidden) return;
          last = time; ctx.clearRect(0, 0, width, height); if (isPaused()) return;
          points.forEach((p, i) => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > width) p.vx *= -1; if (p.y < 0 || p.y > height) p.vy *= -1; ctx.fillStyle = '#a0def2'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2); ctx.fill(); for (let j = i + 1; j < points.length; j++) { const q = points[j], distance = Math.hypot(p.x - q.x, p.y - q.y); if (distance < 130) { ctx.strokeStyle = 'rgba(121,210,240,' + (1 - distance / 130) * 0.24 + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } } const near = Math.hypot(p.x - pointer.x, p.y - pointer.y); if (near < 180) { ctx.strokeStyle = 'rgba(147,229,255,' + (1 - near / 180) * 0.6 + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); } });
        }
        canvasFrame = requestAnimationFrame(draw);
      }
    }
    cleanups.push(() => cancelAnimationFrame(canvasFrame));
    window.BusinessDreams.cleanup = () => { controller.abort(); cleanups.forEach(fn => fn()); };
  };
  window.BusinessDreams.init();
})();
