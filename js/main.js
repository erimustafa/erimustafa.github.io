/* ==========================================================================
   main.js — content and interaction logic
   Language switching · navigation · availability badge · code card ·
   skill filters · copy email · project modal (overview, screenshots,
   live demo, video) · footer year · back to top.
   ========================================================================== */
(function () {
  'use strict';

  const T = window.TRANSLATIONS;
  const CONFIG = window.SITE_CONFIG;
  const PROJECTS = window.PROJECTS;
  const root = document.documentElement;
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const STORAGE_KEY = 'em-portfolio-lang';

  let lang = 'en';
  const t = (key) => (T[lang] && T[lang][key]) ?? T.en[key] ?? key;

  /* =========================================================
     1. Translations
     ========================================================= */
  function translate(scope = document) {
    $$('[data-i18n]', scope).forEach((el) => {
      el.textContent = t(el.dataset.i18n);
      if (el.hasAttribute('data-split') && window.Anim) window.Anim.splitWords(el);
    });
    $$('[data-i18n-html]', scope).forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-attr]', scope).forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s && s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
  }

  function setLanguage(next, animate) {
    if (!T[next]) next = 'en';
    const apply = () => {
      lang = next;
      root.lang = next;
      document.title = t('meta.title');
      $('meta[name="description"]')?.setAttribute('content', t('meta.description'));
      translate();
      updateAvailability();
      renderCode();
      renderSources();
      updateNavToggleLabel();
      $$('.lang__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === next)));
      requestAnimationFrame(moveGlider);
    };
    try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* private mode */ }
    if (!animate || (window.Anim && window.Anim.isReduced())) return apply();
    root.classList.add('is-switching');
    setTimeout(() => {
      apply();
      requestAnimationFrame(() => root.classList.remove('is-switching'));
    }, 220);
  }

  $$('.lang__btn').forEach((btn) => btn.addEventListener('click', () => {
    if (btn.dataset.lang !== lang) setLanguage(btn.dataset.lang, true);
  }));

  /* =========================================================
     2. Availability badge (configured in js/config.js)
     ========================================================= */
  function updateAvailability() {
    const badge = $('#availability');
    const status = CONFIG.availability;
    if (!badge || !status || status === 'hidden' || !T.en['hero.status.' + status]) { if (badge) badge.hidden = true; return; }
    badge.hidden = false;
    $('#availability-text').textContent = t('hero.status.' + status);
  }

  /* =========================================================
     3. Code card with typing effect
     ========================================================= */
  const codeEl = $('#code-typing');
  let typed = false;
  function codeTokens() {
    const s = (v) => ['s', `"${v}"`];
    const list = (arr) => {
      const out = [['p', '[']];
      arr.forEach((v, i) => { out.push(s(v)); if (i < arr.length - 1) out.push(['p', ', ']); });
      out.push(['p', ']']);
      return out;
    };
    const prop = (k, valueTokens) => [['p', '  '], ['v', k], ['p', ': '], ...valueTokens, ['p', ',\n']];
    return [
      ['c', t('hero.code.comment') + '\n'],
      ['k', 'const '], ['v', 'eris'], ['o', ' = '], ['p', '{\n'],
      ...prop('location', [s('Kosovo')]),
      ...prop('born', [['n', '2006']]),
      ...prop('studying', [s('Computer Science & Engineering')]),
      ...prop('university', [s('UBT')]),
      ...prop('certified', list(['Front-End', 'Back-End', 'Full Stack'])),
      ...prop('stack', list(['HTML', 'CSS', 'JavaScript', 'PHP', 'Python', 'Java', 'MySQL'])),
      ['p', '};\n\n'],
      ['v', 'eris'], ['p', '.'], ['k', 'keepBuilding'], ['p', '();'],
    ];
  }
  const tokenHtml = (cls, text) => `<span class="tok-${cls}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`;

  let typingStarted = false;
  const reduced = () => window.Anim && window.Anim.isReduced();

  // Renders the whole snippet at once (language switch, reduced motion).
  // Before the typing effect has started it does nothing, so the effect can play.
  function renderCode() {
    if (!codeEl || (!typingStarted && !reduced())) return;
    typed = true;
    codeEl.innerHTML = codeTokens().map(([c, x]) => tokenHtml(c, x)).join('');
  }

  function typeCode() {
    if (!codeEl || typed) return;
    typingStarted = true;
    if (reduced()) { renderCode(); return; }
    const tokens = codeTokens();
    let ti = 0, ci = 0, done = '';
    const tick = () => {
      if (typed) return; // a language switch rendered it in full
      const [cls, text] = tokens[ti];
      ci += 2;
      const partial = tokenHtml(cls, text.slice(0, ci));
      codeEl.innerHTML = done + partial;
      if (ci >= text.length) { done += tokenHtml(cls, text); ti++; ci = 0; }
      if (ti < tokens.length) setTimeout(tick, text[ci] === '\n' ? 60 : 16);
      else typed = true;
    };
    tick();
  }

  /* =========================================================
     4. Navigation: scrolled state, hide on scroll, mobile menu,
        active section
     ========================================================= */
  const nav = $('#nav');
  const toggle = $('.nav__toggle');
  const menu = $('#nav-menu');
  const toTop = $('.to-top');
  let lastY = scrollY;

  function onScrollNav() {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (!nav.classList.contains('is-open')) {
      if (goingDown && y > 700) nav.classList.add('is-hidden');
      else if (goingUp || y < 700) nav.classList.remove('is-hidden');
    }
    toTop.classList.toggle('is-visible', y > 700);
    lastY = y;
  }
  let navTick = false;
  window.addEventListener('scroll', () => {
    if (navTick) return;
    navTick = true;
    requestAnimationFrame(() => { onScrollNav(); navTick = false; });
  }, { passive: true });
  onScrollNav();

  function updateNavToggleLabel() {
    const open = nav.classList.contains('is-open');
    toggle.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.open'));
  }
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-locked', open);
    updateNavToggleLabel();
    if (open) { nav.classList.remove('is-hidden'); setTimeout(() => $('.nav__link', menu)?.focus(), 250); }
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  // Keep focus inside the open mobile menu
  document.addEventListener('focusin', (e) => {
    if (!nav.classList.contains('is-open')) return;
    if (!nav.contains(e.target)) $('.nav__link', menu)?.focus();
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  // Active section indicator
  const links = $$('.nav__link');
  const sections = links.map((l) => $(l.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        links.forEach((l) => {
          const active = l.getAttribute('href') === id;
          l.classList.toggle('is-active', active);
          if (active) l.setAttribute('aria-current', 'location'); else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  /* =========================================================
     5. Skill filters
     ========================================================= */
  const filters = $$('.filter');
  const glider = $('.filters__glider');
  function moveGlider() {
    const active = $('.filter.is-active');
    if (!active || !glider) return;
    glider.style.setProperty('--gx', active.offsetLeft + 'px');
    glider.style.setProperty('--gw', active.offsetWidth + 'px');
    glider.style.top = active.offsetTop + 'px';
  }
  filters.forEach((btn) => btn.addEventListener('click', () => {
    filters.forEach((b) => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', String(b === btn)); });
    const cat = btn.dataset.filter;
    $$('.skill').forEach((s) => s.classList.toggle('is-dimmed', cat !== 'all' && s.dataset.cat !== cat));
    moveGlider();
  }));
  window.addEventListener('resize', moveGlider);
  document.fonts && document.fonts.ready.then(moveGlider);

  /* =========================================================
     6. Copy email + toast
     ========================================================= */
  const toast = $('#toast');
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  }
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const ok = await copyText(btn.dataset.copy);
    showToast(t(ok ? 'contact.copied' : 'contact.copyFail'));
    if (ok) {
      btn.classList.add('is-copied');
      setTimeout(() => btn.classList.remove('is-copied'), 2200);
    }
  }));

  /* =========================================================
     7. Source code links (from js/config.js)
     ========================================================= */
  function renderSources() {
    $$('[data-source]').forEach((el) => {
      const id = el.dataset.source;
      const p = PROJECTS[id];
      if (!p) return;
      if (p.source) {
        el.innerHTML = `<a href="${p.source}" target="_blank" rel="noopener">${t('projects.source')} ↗</a>`;
      } else {
        const subject = encodeURIComponent(`${t('projects.source')} — ${T.en['p.' + id + '.title']}`);
        el.innerHTML = `<a href="mailto:${CONFIG.email}?subject=${subject}">${t('projects.sourceRequest')}</a>`;
      }
    });
  }

  /* =========================================================
     8. Project modal
     ========================================================= */
  const modal = $('#project-modal');
  const modalTabs = $('#modal-tabs');
  const modalBody = $('#modal-body');
  let current = null;
  let lastTrigger = null;
  let galleryIndex = 0;

  const ICONS = {
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    live: '<span class="pulse" aria-hidden="true"></span>',
  };

  function buildModal(id) {
    const p = PROJECTS[id];
    const tabs = [['overview', 'modal.overview'], ['gallery', 'modal.gallery']];
    if (p.demo) tabs.push(['demo', 'modal.demo']);
    if (p.video) tabs.push(['video', 'modal.video']);

    $('#modal-type').setAttribute('data-i18n', `p.${id}.type`);
    $('#modal-title').setAttribute('data-i18n', `p.${id}.title`);

    modalTabs.innerHTML = tabs.map(([key, label]) =>
      `<button class="tab" type="button" role="tab" id="tab-${key}" aria-controls="panel-${key}" aria-selected="false" tabindex="-1" data-tab="${key}" data-i18n="${label}"></button>`
    ).join('');

    const features = Array.from({ length: p.features }, (_, i) => `<li data-i18n="p.${id}.f${i + 1}"></li>`).join('');
    const run = p.run.map((line) => line.startsWith('#')
      ? `<span class="tok-c">${line}</span>`
      : `<span class="tok-o">$</span> ${line}`).join('\n') + (p.tests ? `\n<span class="tok-o">$</span> ${p.tests}  <span class="tok-c"># tests</span>` : '');
    const subject = encodeURIComponent(`Source code — ${T.en['p.' + id + '.title']}`);
    const sourceBox = p.source
      ? `<a class="btn btn--ghost btn--sm" href="${p.source}" target="_blank" rel="noopener"><span data-i18n="projects.source"></span>${ICONS.ext}</a>`
      : `<a class="btn btn--ghost btn--sm" href="mailto:${CONFIG.email}?subject=${subject}"><span data-i18n="projects.sourceRequest"></span>${ICONS.ext}</a>`;

    let html = `
      <section class="panel" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" hidden>
        <div class="overview">
          <div>
            <figure class="overview__thumb"><img src="${p.screenshots[0]}" alt="" width="1440" height="900" loading="lazy"></figure>
            <p class="overview__summary" data-i18n="p.${id}.summary"></p>
            <h3 data-i18n="projects.features"></h3>
            <ul class="features">${features}</ul>
          </div>
          <aside class="overview__aside">
            <div class="overview__box">
              <h3 data-i18n="projects.tech"></h3>
              <ul class="tags" role="list">${p.tech.map((x) => `<li>${x}</li>`).join('')}</ul>
            </div>
            <div class="overview__box">
              <h3 data-i18n="projects.notes"></h3>
              <p data-i18n="p.${id}.note"></p>
            </div>
            <div class="overview__box">
              <h3 data-i18n="projects.run"></h3>
              <pre class="code-block"><code>${run}</code></pre>
            </div>
            <div>${sourceBox}</div>
          </aside>
        </div>
      </section>
      <section class="panel" role="tabpanel" id="panel-gallery" aria-labelledby="tab-gallery" hidden>
        <div class="gallery">
          <div class="gallery__stage">
            <img id="gallery-main" src="${p.screenshots[0]}" alt="">
            <button class="icon-btn gallery__nav gallery__nav--prev" type="button" data-gallery="-1" data-i18n-attr="aria-label:modal.prev">${ICONS.prev}</button>
            <button class="icon-btn gallery__nav gallery__nav--next" type="button" data-gallery="1" data-i18n-attr="aria-label:modal.next">${ICONS.next}</button>
          </div>
          <div class="gallery__thumbs">
            ${p.screenshots.map((src, i) => `<button class="gallery__thumb" type="button" data-index="${i}" aria-current="${i === 0}"><img src="${src}" alt="" loading="lazy"></button>`).join('')}
          </div>
        </div>
      </section>`;

    if (p.demo) {
      html += `
      <section class="panel panel--demo" role="tabpanel" id="panel-demo" aria-labelledby="tab-demo" hidden>
        <div class="demo__bar">
          <span class="demo__label">${ICONS.live}<span data-i18n="p.${id}.demoLabel"></span></span>
          <a class="btn btn--ghost btn--sm" href="${p.demo}" target="_blank" rel="noopener"><span data-i18n="modal.newTab"></span>${ICONS.ext}</a>
        </div>
        <div class="demo__frame" id="demo-frame">
          <div class="demo__loading"><span class="spinner" aria-hidden="true"></span><span data-i18n="modal.loading"></span></div>
        </div>
      </section>`;
    }
    if (p.video) {
      html += `
      <section class="panel" role="tabpanel" id="panel-video" aria-labelledby="tab-video" hidden>
        <div class="video">
          <video controls playsinline preload="none" poster="${p.poster || ''}">
            <source src="${p.video}" type="video/mp4">
          </video>
        </div>
      </section>`;
    }
    modalBody.innerHTML = html;
    translate(modal);
    setGalleryAlts();
  }

  function setGalleryAlts() {
    if (!current) return;
    const name = t(`p.${current}.title`);
    const main = $('#gallery-main', modal);
    if (main) main.alt = `${t('projects.preview')} ${name} (${galleryIndex + 1}/${PROJECTS[current].screenshots.length})`;
    $$('.gallery__thumb img', modal).forEach((img, i) => { img.alt = `${t('projects.preview')} ${name} ${i + 1}`; });
    const thumb = $('.overview__thumb img', modal);
    if (thumb) thumb.alt = `${t('projects.preview')} ${name}`;
  }

  function showGallery(index) {
    const shots = PROJECTS[current].screenshots;
    galleryIndex = (index + shots.length) % shots.length;
    const main = $('#gallery-main', modal);
    main.src = shots[galleryIndex];
    main.style.animation = 'none'; void main.offsetWidth; main.style.animation = '';
    $$('.gallery__thumb', modal).forEach((b, i) => b.setAttribute('aria-current', String(i === galleryIndex)));
    setGalleryAlts();
  }

  function selectTab(key, focus) {
    $$('.tab', modalTabs).forEach((tab) => {
      const on = tab.dataset.tab === key;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    $$('.panel', modalBody).forEach((panel) => { panel.hidden = panel.id !== 'panel-' + key; });

    // Load the demo only when its tab is opened
    if (key === 'demo') {
      const frame = $('#demo-frame', modal);
      if (frame && !$('iframe', frame)) {
        const iframe = document.createElement('iframe');
        iframe.src = PROJECTS[current].demo;
        iframe.title = `${t('modal.demo')} — ${t('p.' + current + '.title')}`;
        iframe.setAttribute('allow', 'fullscreen');
        iframe.addEventListener('load', () => $('.demo__loading', frame)?.classList.add('is-hidden'));
        frame.appendChild(iframe);
      }
    }
    // Pause the video when leaving its tab
    if (key !== 'video') $('video', modal)?.pause();
  }

  function openProject(id, tab, trigger) {
    if (!PROJECTS[id]) return;
    current = id;
    galleryIndex = 0;
    lastTrigger = trigger || document.activeElement;
    buildModal(id);
    const available = $$('.tab', modalTabs).map((x) => x.dataset.tab);
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    document.body.classList.add('is-locked');
    selectTab(available.includes(tab) ? tab : 'overview', true);
  }

  function cleanupModal() {
    $('video', modal)?.pause();
    modalBody.innerHTML = ''; // removes the iframe, stopping any WebGL demo
    document.body.classList.remove('is-locked');
    current = null;
    lastTrigger && lastTrigger.focus && lastTrigger.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open]');
    if (trigger) openProject(trigger.dataset.open, trigger.dataset.tab, trigger);
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close]')) modal.close();
    const tab = e.target.closest('.tab');
    if (tab) selectTab(tab.dataset.tab);
    const nav = e.target.closest('[data-gallery]');
    if (nav) showGallery(galleryIndex + Number(nav.dataset.gallery));
    const thumb = e.target.closest('.gallery__thumb');
    if (thumb) showGallery(Number(thumb.dataset.index));
  });
  modal.addEventListener('close', cleanupModal);
  modal.addEventListener('keydown', (e) => {
    // Arrow keys move between tabs (WAI-ARIA tabs pattern) and through screenshots
    if (e.target.classList.contains('tab') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End')) {
      const tabs = $$('.tab', modalTabs);
      let i = tabs.indexOf(e.target);
      if (e.key === 'ArrowRight') i = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') i = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') i = 0;
      if (e.key === 'End') i = tabs.length - 1;
      selectTab(tabs[i].dataset.tab, true);
      e.preventDefault();
    } else if (!$('#panel-gallery', modal)?.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      showGallery(galleryIndex + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });

  /* =========================================================
     9. Misc
     ========================================================= */
  $('#year').textContent = new Date().getFullYear();

  /* =========================================================
     Init
     ========================================================= */
  let saved = 'en';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'en'; } catch (e) { /* ignore */ }
  setLanguage(saved, false);
  moveGlider();

  // Start typing once the hero entrance has begun
  const startTyping = () => setTimeout(typeCode, 900);
  if (root.classList.contains('is-loaded')) startTyping();
  else new MutationObserver((_, obs) => {
    if (root.classList.contains('is-loaded')) { obs.disconnect(); startTyping(); }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  // Re-translate gallery alts on language change while the modal is open
  $$('.lang__btn').forEach((b) => b.addEventListener('click', () => setTimeout(setGalleryAlts, 300)));
})();
