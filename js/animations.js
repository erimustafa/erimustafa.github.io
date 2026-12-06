/* ==========================================================================
   animations.js — visual effects only (no content logic)
   Loader · hero entrance · word split · particles · mouse spotlight ·
   custom cursor · scroll reveals · counters · tilt · magnetic buttons ·
   timeline and scroll progress.
   Everything respects prefers-reduced-motion and pauses when off screen.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const isReduced = () => reduceMotion.matches;

  /* ---------- Word split (used for the hero headline) ---------- */
  function splitWords(el) {
    if (!el) return;
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words
      .map((w, i) => `<span class="word" aria-hidden="true"><span style="--i:${i}">${escapeHtml(w)}</span></span>`)
      .join(' ');
  }
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  document.querySelectorAll('[data-split]').forEach(splitWords);

  /* ---------- Loader & entrance ---------- */
  const loader = document.getElementById('loader');
  const started = performance.now();
  let loaded = false;
  function finishLoading() {
    if (loaded) return;
    loaded = true;
    const wait = Math.max(0, (isReduced() ? 0 : 950) - (performance.now() - started));
    setTimeout(() => {
      loader && loader.classList.add('is-done');
      root.classList.add('is-loaded');
      startCounters();
    }, wait);
  }
  if (document.readyState === 'complete') finishLoading();
  else window.addEventListener('load', finishLoading);
  setTimeout(finishLoading, 2600); // never block the page on a slow asset

  /* ---------- rAF-throttled scroll handler ---------- */
  const scrollTasks = [];
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      scrollTasks.forEach((fn) => fn());
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* Scroll progress bar */
  const progress = document.querySelector('.scroll-progress');
  scrollTasks.push(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress && progress.style.setProperty('--progress', max > 0 ? (scrollY / max).toFixed(4) : 0);
  });

  /* Education timeline line fills as you scroll */
  const timeline = document.getElementById('timeline');
  scrollTasks.push(() => {
    if (!timeline) return;
    const r = timeline.getBoundingClientRect();
    const passed = innerHeight * 0.6 - r.top;
    const value = Math.min(1, Math.max(0, passed / r.height));
    timeline.style.setProperty('--tl', value.toFixed(4));
  });
  onScroll();

  /* ---------- Scroll reveal with stagger ---------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  revealEls.forEach((el) => {
    const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
    const index = siblings.indexOf(el);
    if (index > 0) el.style.setProperty('--d', Math.min(index * 0.08, 0.48) + 's');
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        // Timeline nodes light up with their card
        entry.target.closest('.timeline__item')?.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Animated counters ---------- */
  function startCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!('IntersectionObserver' in window) || isReduced()) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const end = Number(el.dataset.count);
        const duration = 1400;
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * eased);
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  }

  /* ---------- Pointer effects (desktop only) ---------- */
  function enablePointerEffects() {
    if (!finePointer.matches || isReduced()) return;

    /* Spotlight following the mouse in the hero */
    const hero = document.querySelector('.hero');
    hero && hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--sx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--sy', `${e.clientY - r.top}px`);
    });

    /* Card highlight follows the pointer */
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest('.card, .skill');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });

    /* 3D tilt for the code card */
    document.querySelectorAll('.tilt').forEach((el) => {
      const area = el.closest('.hero') || el;
      area.addEventListener('pointermove', (e) => {
        const x = e.clientX / innerWidth - 0.5;
        const y = e.clientY / innerHeight - 0.5;
        el.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
      });
      area.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    /* Project previews tilt toward the pointer */
    document.querySelectorAll('.project__preview').forEach((el) => {
      const browser = el.querySelector('.browser');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        browser.style.setProperty('--ry', `${x * 6}deg`);
        browser.style.setProperty('--rx', `${-y * 5}deg`);
      });
      el.addEventListener('pointerleave', () => {
        browser.style.setProperty('--ry', '0deg');
        browser.style.setProperty('--rx', '0deg');
      });
    });

    /* Magnetic buttons */
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    /* Custom cursor: a dot plus a trailing ring (the system cursor stays visible) */
    const cursor = document.querySelector('.cursor');
    if (!cursor) return;
    root.classList.add('has-cursor');
    const dot = cursor.querySelector('.cursor__dot');
    const ring = cursor.querySelector('.cursor__ring');
    let mx = -100, my = -100, rx = -100, ry = -100, running = false;
    const loop = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) requestAnimationFrame(loop);
      else running = false;
    };
    document.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      cursor.classList.remove('is-hidden');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      cursor.classList.toggle('is-hover', !!e.target.closest('a, button, [role="tab"], label, input'));
    });
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
    window.addEventListener('blur', () => cursor.classList.add('is-hidden'));
  }
  enablePointerEffects();

  /* ---------- Hero particle network ---------- */
  function particles() {
    const canvas = document.getElementById('particles');
    if (!canvas || isReduced()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const hero = canvas.closest('.hero');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, points = [], visible = true, raf = 0;
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130;

    function resize() {
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(80, Math.round((w * h) / (w < 700 ? 26000 : 17000)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.5,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        // gentle push away from the pointer
        const dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = dxm * dxm + dym * dym;
        if (dm < 14400) { p.x += dxm * 0.012; p.y += dym * 0.012; }

        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            ctx.strokeStyle = `rgba(140, 165, 255, ${0.16 * (1 - Math.sqrt(d) / LINK)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(190, 205, 255, .55)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    function start() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    resize();
    start();
    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 200); });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visible ? start() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }
  particles();

  /* Public helpers used by main.js */
  window.Anim = { splitWords, isReduced };
})();
