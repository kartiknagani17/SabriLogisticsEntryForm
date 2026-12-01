/* Sabri Logistics — "The GC Journey" motion layer
   Industrial monochrome · Lenis smooth scroll + GSAP ScrollTrigger / SplitText. Everything is progressive:
   without JS or with reduced motion the page is a normal readable document. */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = hasGsap && !reduce;
  let lenis = null;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------------- always-on (no GSAP needed) ---------------- */
  clock(); setInterval(clock, 30000);
  setupMenu();
  setupPayTabs();
  const hw = highway($('.hero__canvas'), motion);

  if (!motion) {
    root.classList.add('no-motion');
    const l = $('.loader'); if (l) l.classList.add('is-done');
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const fontsReady = Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(r => setTimeout(r, 1500))
  ]);
  fontsReady.then(init);

  /* ================================================================ */
  function init() {
    window.scrollTo(0, 0);

    // --- smooth scroll
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
    }
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else if (target === 0) scrollTo(0, 0); else target.scrollIntoView();
    }));

    // order matters: create pinned scenes top-to-bottom
    heroScene();
    manifesto();
    headings();
    receiptScene();
    servicesStack();
    journeyScene();
    reveals();
    tapes();
    footerWord();
    header();
    progress();
    if (finePointer) { cursor(); magnetic(); }

    intro();
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------------- loader + intro ---------------- */
  function intro() {
    const L = $('.loader'), num = $('.loader__num'), c = { v: 0 };
    L.style.animation = 'none';
    const tl = gsap.timeline({ onComplete: () => { L.classList.add('is-done'); if (lenis) lenis.start(); } });
    tl.to(c, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { num.textContent = String(Math.round(c.v)).padStart(3, '0'); } })
      .to('.loader__bar i', { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
      .to('.loader__inner', { opacity: 0, y: -30, duration: .4, ease: 'power2.in' }, '+=.1')
      .to('.loader__panel--top', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<.1')
      .to('.loader__panel--bot', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<')
      .from('.hero__title .line > span', { yPercent: 115, duration: 1.2, stagger: .09, ease: 'expo.out' }, '-=.55')
      .from('.hero__eyebrow, .hero__lede, .hero__ctas > *, .hero__status, .hero__marquee', { opacity: 0, y: 24, duration: .9, stagger: .06, ease: 'power3.out' }, '-=.9')
      .from('.hdr', { yPercent: -180, duration: 1, ease: 'expo.out', clearProps: 'transform' }, '-=1');
  }

  /* ---------------- 1. hero: night road lifts to grey, then dissolves into concrete ---------------- */
  function heroScene() {
    hw.start();
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=115%', pin: true, scrub: true }
    })
      .to(hw.S, { dawn: 1, speed: 3.5, duration: 1 }, 0)
      .fromTo('.hero__content', { y: 0, opacity: 1 }, { y: -140, opacity: 0, duration: .5, ease: 'power1.in' }, 0)
      .fromTo('.hero__status, .hero__marquee, .hero__scroll', { opacity: 1 }, { opacity: 0, duration: .25 }, 0)
      .fromTo(hw.S, { fade: 0 }, { fade: 1, duration: .28 }, .72);
    // only animate the canvas while any part of the hero is on screen
    ScrollTrigger.create({ start: 0, endTrigger: '.manifesto', end: 'top top',
      onToggle: s => (s.isActive ? hw.start() : hw.stop()) });
    if (finePointer) addEventListener('pointermove', e => { hw.S.tmx = e.clientX / innerWidth - .5; });
  }

  /* ---------------- 2. manifesto: words light up as you read ---------------- */
  function manifesto() {
    const s = new SplitText('[data-words]', { type: 'words', wordsClass: 'word' });
    gsap.to(s.words, { opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: '.manifesto__text', start: 'top 78%', end: 'bottom 42%', scrub: true } });
  }

  /* ---------------- section headings: masked word rise ---------------- */
  function headings() {
    $$('[data-split]').forEach(el => {
      const s = new SplitText(el, { type: 'lines,words', mask: 'lines' });
      gsap.from(s.words, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: .04,
        scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
  }

  /* ---------------- 3. receipt: print → stamp → 3 copies → WhatsApp ---------------- */
  function receiptScene() {
    const steps = $$('.rcpt__steps li');
    let cur = 0;
    const setStep = i => { if (i === cur) return; cur = i; steps.forEach((li, j) => li.classList.toggle('is-active', j === i)); };

    gsap.set(['.printer', '.paper-wrap', '.copy-tag'], { x: 0, xPercent: -50 });
    gsap.set('.paper--1 .copy-tag', { opacity: 0 });

    const rt = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.rcpt', start: 'top top', end: '+=360%', pin: true, scrub: 1,
        onUpdate: s => { const t = s.progress * rt.duration(); setStep(t < 3.1 ? 0 : t < 4.6 ? 1 : t < 6.5 ? 2 : 3); } }
    });
    rt.fromTo('.paper--1', { yPercent: -101 }, { yPercent: 0, duration: 3 }, 0)
      .fromTo('.paper--1 .rl', { opacity: 0, x: -10 }, { opacity: 1, x: 0, stagger: .24, duration: .25 }, .3)
      .fromTo('.pay-circle path', { strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: .5 }, 2.6)
      .fromTo('.stamp', { scale: 2.6, opacity: 0, rotation: -34 }, { scale: 1, opacity: 1, rotation: -12, duration: .35, ease: 'power4.in' }, 3.2)
      .to('.paper--1', { x: 6, duration: .05, repeat: 5, yoyo: true }, 3.55)
      .to('.printer', { yPercent: -180, opacity: 0, duration: .8, ease: 'power2.in' }, 4.2)
      .to('.paper-wrap', { clipPath: 'inset(-60% -60% -60% -60%)', duration: .05 }, 4.2)
      .to('.paper-wrap', { y: -70, duration: .8, ease: 'power2.inOut' }, 4.2)
      .set('.paper--2, .paper--3', { opacity: 1 }, 4.7)
      .fromTo('.paper--2', { xPercent: 0, rotation: 0 }, { xPercent: -40, rotation: -9, duration: 1, ease: 'power2.out' }, 4.7)
      .fromTo('.paper--3', { xPercent: 0, rotation: 0 }, { xPercent: 40, rotation: 9, duration: 1, ease: 'power2.out' }, 4.7)
      .fromTo('.copy-tag', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: .12, duration: .4 }, 5.4)
      .to('.paper-wrap', { xPercent: -84, scale: .78, duration: 1, ease: 'power2.inOut' }, 6.6)
      .fromTo('.phone', { xPercent: 115, opacity: 0, rotation: 10 }, { xPercent: 0, opacity: 1, rotation: 0, duration: 1, ease: 'power3.out' }, 6.6)
      .fromTo('.bubble', { opacity: 0, y: 24, scale: .85 }, { opacity: 1, y: 0, scale: 1, stagger: .35, duration: .45, ease: 'back.out(2)' }, 7.6)
      .to({}, { duration: .9 });
  }

  /* ---------------- 4. services: sticky stacked cards ---------------- */
  function servicesStack() {
    const cards = $$('.svc-card');
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(c, { scale: .9, '--dim': .55, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 15%', scrub: true } });
    });
  }

  /* ---------------- 5. journey: pinned side-scrolling road ---------------- */
  function journeyScene() {
    // roadside scenery (palms near the coast, then trees and poles)
    const mid = $('.road__mid');
    const greens = ['#2a2a28', '#3d3d3a', '#55554f', '#1c1c1c'];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let x = 3; x < 445; x += 6 + rnd() * 10) {
      const el = document.createElement('span');
      if (x < 75) el.className = 'palm';
      else if (rnd() < .28) el.className = 'pole';
      else { el.className = 'tree'; el.style.setProperty('--w', (48 + rnd() * 52) + 'px'); el.style.setProperty('--c', greens[Math.floor(rnd() * 4)]); }
      el.style.left = x + 'vw';
      mid.appendChild(el);
    }

    const DIST = 420; // vw travelled by the near layer
    const stones = $$('.stone').map(el => ({ el, x: parseFloat(el.style.getPropertyValue('--x')) }));
    const house = $('.house'), stepEl = $('[data-step]'), mini = $('.road__mini i'), truck = $('.truck');

    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.road', start: 'top top', end: '+=420%', pin: true, scrub: 1,
        onUpdate: s => {
          const shift = DIST * s.progress;
          const tr = truck.getBoundingClientRect();
          const truckEnd = (tr.right / innerWidth) * 100 - 2;
          let step = 1;
          stones.forEach((st, i) => {
            const sx = st.x - shift;
            // card shows while the stone is ahead of the truck, hides as the truck reaches it
            st.el.classList.toggle('is-on', sx < 92 && sx > truckEnd);
            if (sx < 92) step = i + 1;
          });
          stepEl.textContent = String(step).padStart(2, '0');
          mini.style.transform = `scaleX(${s.progress})`;
          house.classList.toggle('is-open', s.progress > .965);
        }
      }
    })
      .to('.road__near', { xPercent: -(DIST / 520) * 100 }, 0)
      .to('.road__mid', { xPercent: -(DIST * .7 / 450) * 100 }, 0)
      .to('.road__far', { xPercent: -(DIST * .3 / 260) * 100 }, 0)
      .to('.truck .spin', { rotation: 360 * 16, transformOrigin: '50% 50%' }, 0);
  }

  /* ---------------- generic reveals + counters ---------------- */
  function reveals() {
    gsap.set('[data-reveal]', { opacity: 0, y: 40 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%', once: true,
      onEnter: els => {
        els.forEach(e => e.classList.add('is-in'));
        gsap.to(els, { opacity: 1, y: 0, stagger: .1, duration: 1.1, ease: 'expo.out' });
      }
    });
    $$('[data-count]').forEach(el => {
      const to = +el.dataset.count, o = { v: 0 };
      el.textContent = '0';
      gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out',
        onUpdate: () => { el.textContent = Math.round(o.v); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  }

  /* ---------------- CTA hazard tapes, speed reacts to scroll ---------------- */
  function tapes() {
    const loops = $$('.tape__track').map((tr, i) => {
      tr.innerHTML += tr.innerHTML;
      return i === 0
        ? gsap.to(tr, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 })
        : gsap.fromTo(tr, { xPercent: -50 }, { xPercent: 0, duration: 30, ease: 'none', repeat: -1 });
    });
    let vel = 0, ts = 1;
    if (lenis) lenis.on('scroll', e => { vel = e.velocity; });
    gsap.ticker.add(() => {
      vel *= .92;
      ts += (1 + Math.min(7, Math.abs(vel) * .1) - ts) * .08;
      loops.forEach(t => t.timeScale(ts));
      hw.S.boost = Math.min(5, Math.abs(vel) * .05);
    });
  }

  /* ---------------- footer: letters rise, then follow the pointer ---------------- */
  function footerWord() {
    const letters = $$('.ftr__word span');
    gsap.from(letters, { yPercent: 100, opacity: 0, stagger: .06, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: '.ftr__word', start: 'top 92%' } });
    if (!finePointer) return;
    const ys = letters.map(l => gsap.quickTo(l, 'y', { duration: .9, ease: 'elastic.out(1,.35)' }));
    const ftr = $('.ftr');
    ftr.addEventListener('pointermove', e => {
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        ys[i](-Math.max(0, 1 - d / (r.width * 1.3)) * 70);
      });
    });
    ftr.addEventListener('pointerleave', () => ys.forEach(f => f(0)));
  }

  /* ---------------- header: solid pill after hero, hide on scroll down ---------------- */
  function header() {
    const hdr = $('.hdr'), menu = $('#menu');
    let last = 0;
    const onScroll = y => {
      hdr.classList.toggle('is-solid', y > 40);
      if (Math.abs(y - last) > 6) {
        hdr.classList.toggle('is-hidden', y > last && y > innerHeight * .7 && menu.hidden);
        last = y;
      }
    };
    if (lenis) lenis.on('scroll', e => onScroll(e.scroll));
    else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  }

  /* ---------------- right-edge road progress ---------------- */
  function progress() {
    const truck = $('.progress__truck'), bar = $('.progress');
    ScrollTrigger.create({ start: 0, end: 'max',
      onUpdate: s => { truck.style.transform = `translateY(${s.progress * (bar.offsetHeight - 18)}px)`; } });
  }

  /* ---------------- cursor ---------------- */
  function cursor() {
    root.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__ring em');
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('a, button, [data-cursor]');
      const lbl = t && t.dataset.cursor;
      cur.classList.toggle('is-link', !!t && !lbl);
      cur.classList.toggle('is-label', !!lbl);
      label.textContent = lbl || '';
    });
    document.addEventListener('pointerleave', () => gsap.to(cur, { opacity: 0, duration: .2 }));
    document.addEventListener('pointerenter', () => gsap.to(cur, { opacity: 1, duration: .2 }));
  }

  function magnetic() {
    $$('[data-magnetic]').forEach(el => {
      const xTo = gsap.quickTo(el, 'x', { duration: .7, ease: 'elastic.out(1,.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .7, ease: 'elastic.out(1,.4)' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .35);
        yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ================================================================
     Highway canvas: perspective road, night sky → sunrise
     ================================================================ */
  function highway(canvas, animate) {
    const ctx = canvas.getContext('2d');
    const S = { dawn: 0, speed: 1, boost: 0, fade: 0, mx: 0, tmx: 0 };
    let W = 0, H = 0, off = 0, offP = 0, last = 0, raf = 0, running = false;
    const cars = Array.from({ length: 4 }, (_, i) => ({ z: 4 + i * 11 }));
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) draw();
    }

    function draw() {
      // flat, monochrome night road; d (0→1) lifts the scene toward concrete grey
      const d = S.dawn, hy = H * .6, vx = W * (W < 760 ? .5 : .66) + S.mx * W * .06, bw = W * 1.05;
      const yAt = z => hy + (H - hy) / z;

      ctx.fillStyle = mix('#0b0b0b', '#3d3d3a', d); ctx.fillRect(0, 0, W, hy + 1);           // sky
      ctx.fillStyle = mix('#161616', '#5c5c58', d);                                          // ridge line
      ctx.beginPath(); ctx.moveTo(0, hy);
      for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, hy - (Math.sin(x * .004 + 1.3) * 14 + Math.sin(x * .013) * 7 + 20) * (H / 900));
      ctx.lineTo(W, hy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mix('#111111', '#2a2a28', d); ctx.fillRect(0, hy, W, H - hy);            // ground

      ctx.fillStyle = mix('#1c1c1c', '#161616', d);                                          // asphalt
      ctx.beginPath(); ctx.moveTo(vx - 2, hy); ctx.lineTo(vx + 2, hy); ctx.lineTo(vx + bw, H); ctx.lineTo(vx - bw, H); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#ffd400'; ctx.lineWidth = 3;                                         // edge lines
      ctx.beginPath(); ctx.moveTo(vx, hy); ctx.lineTo(vx - bw * .9, H); ctx.moveTo(vx, hy); ctx.lineTo(vx + bw * .9, H); ctx.stroke();

      const L = 4;                                                                            // centre dashes
      ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 22; k++) {
        const z0 = k * L - (off % L), z1 = Math.max(z0, .3), z2 = z0 + L * .5;
        if (z2 <= .3) continue;
        const y1 = yAt(z1), y2 = yAt(z2), w1 = bw * .014 / z1, w2 = bw * .014 / z2;
        ctx.beginPath(); ctx.moveTo(vx - w1, y1); ctx.lineTo(vx + w1, y1); ctx.lineTo(vx + w2, y2); ctx.lineTo(vx - w2, y2); ctx.closePath(); ctx.fill();
      }

      const P = 6;                                                                            // reflector posts
      for (let k = 0; k < 14; k++) {
        const z = k * P + 1 - (offP % P);
        if (z < .5) continue;
        const y = yAt(z), h = H * .16 / z, w = Math.max(1, 9 / z);
        ctx.globalAlpha = Math.min(1, 7 / z);
        for (const side of [-1, 1]) {
          const x = vx + side * bw * 1.02 / z;
          ctx.fillStyle = '#d9d9d6'; ctx.fillRect(x - w / 2, y - h, w, h);
          ctx.fillStyle = '#ffd400'; ctx.fillRect(x - w / 2, y - h, w, h * .22);
        }
      }
      ctx.globalAlpha = 1;

      for (const c of cars) {                                                                 // oncoming headlights
        const z = c.z; if (z < .45) continue;
        const y = yAt(z), x = vx - bw * .42 / z, r = Math.max(1.5, 16 / z);
        ctx.globalAlpha = Math.min(1, 10 / z);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - r * 1.6, y - r * .4, r * 1.1, r * .8);
        ctx.fillRect(x + r * .5, y - r * .4, r * 1.1, r * .8);
      }
      ctx.globalAlpha = 1;

      if (W < 760) { ctx.fillStyle = 'rgba(11,11,11,.55)'; ctx.fillRect(0, hy, W, H - hy); } // readability on phones

      if (S.fade > 0) { ctx.fillStyle = `rgba(217,217,214,${S.fade})`; ctx.fillRect(0, 0, W, H); } // dissolve into concrete
    }

    function frame(t) {
      const dt = Math.min(50, t - (last || t)); last = t;
      S.mx += (S.tmx - S.mx) * .05;
      const v = (S.speed + S.boost) * dt;
      off += v * .008; offP += v * .008;
      for (const c of cars) { c.z -= v * .02; if (c.z < .45) c.z = 40 + Math.random() * 10; }
      draw();
      if (running) raf = requestAnimationFrame(frame);
    }

    addEventListener('resize', resize);
    resize();
    if (!animate) { S.dawn = .2; draw(); }

    return {
      S,
      start() { if (running || !animate) return; running = true; last = 0; raf = requestAnimationFrame(frame); },
      stop() { running = false; cancelAnimationFrame(raf); }
    };
  }

  /* ---------------- small helpers that work without GSAP ---------------- */
  function clock() {
    const el = $('[data-clock]'), st = $('[data-open]');
    if (!el) return;
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const h = +get('hour');
    el.textContent = `${get('hour')}:${get('minute')}`;
    const open = get('weekday') !== 'Sun' && h >= 9 && h < 20;
    st.textContent = open ? 'Booking counter open' : 'Counter closed · opens 9 am, Mon–Sat';
    st.classList.toggle('is-open', open);
  }

  function setupMenu() {
    const btn = $('.hdr__burger'), menu = $('#menu');
    const set = open => {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open && window.gsap && !reduce) gsap.from('#menu nav a', { yPercent: 60, opacity: 0, stagger: .05, duration: .7, ease: 'expo.out' });
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    $$('#menu a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) set(false); });
  }

  function setupPayTabs() {
    const texts = [
      'Pay the freight when you book. Your receipt shows it as paid.',
      'The consignee pays the freight when the goods are delivered.',
      'For regular senders: book all month and settle one bill.'
    ];
    const tabs = $$('[data-pay]'), hl = $('.pay__hl'), panel = $('#pay-panel');
    let cur = 0;
    const place = () => { const t = tabs[cur]; hl.style.width = t.offsetWidth + 'px'; hl.style.top = t.offsetTop + 'px'; hl.style.transform = `translateX(${t.offsetLeft}px)`; };
    const sel = (i, anim) => {
      cur = i;
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
      place();
      panel.textContent = texts[i];
      if (anim && window.gsap && !reduce) gsap.fromTo(panel, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(i, true));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[n].focus(); sel(n, true);
      });
    });
    sel(0, false);
    addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
  }
})();
