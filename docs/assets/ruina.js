/* Entrada de Nalanda: la ruina que se reconstruye.
   Escena fijada al scroll: oscuro, brasas y piedras sueltas → las piedras vuelven a su lugar → amanece →
   tres puertas (Japón, China, Corea) con una lámpara por cuaderno. Con movimiento reducido queda terminada y estática. */
(function(){
  var S = document.getElementById('ruina');
  if(!S || !window.gsap || !window.ScrollTrigger) return;
  var NS = 'http://www.w3.org/2000/svg';
  var stage = S.querySelector('.ru-stage'), svg = S.querySelector('.ru-svg'), copy = S.querySelector('.ru-copy'),
      phs = [].slice.call(S.querySelectorAll('.ru-ph')), hint = S.querySelector('.ru-hint'), cv = S.querySelector('.ru-embers');
  var cs = getComputedStyle(document.documentElement);
  function cvar(n, d){ var v = cs.getPropertyValue(n).trim(); return v || d; }
  var WINGS = [
    { key: 'japon', name: 'Japón',  c: cvar('--japan-indigo', '#3E4E72') },
    { key: 'china', name: 'China',  c: cvar('--china-imperial', '#9E2B25') },
    { key: 'corea', name: 'Corea',  c: cvar('--korea-celadon-deep', '#4F6E60') }
  ];
  /* cuántos cuadernos tiene cada ala: sale del contador de la propia página ("15 de 15 temas") */
  var total = 0;
  WINGS.forEach(function(w){
    var b = document.querySelector('.region-block.' + w.key), n = 0;
    if(b){
      var c = b.querySelector('.count'), m = c && c.textContent.match(/\d+/);
      n = m ? parseInt(m[0], 10) : b.querySelectorAll('.card.ready:not(.card-special)').length;
      w.id = 'ala-' + w.key; /* la sala del museo (o el bloque, sin movimiento) lleva este id */
    }
    w.n = n; total += n;
  });
  /* lo leído: las primeras lámparas de cada ala quedan encendidas, el resto es solo un aro */
  var leidos = []; try{ leidos = JSON.parse(localStorage.getItem('nalanda.leidos') || '[]'); if(!Array.isArray(leidos)) leidos = []; }catch(e){}
  WINGS.forEach(function(w){ w.read = Math.min(w.n, leidos.filter(function(s){ return String(s).indexOf(w.key + '/') === 0; }).length); });
  var p3 = phs[2]; if(p3 && total){ var em = p3.querySelector('em'); if(em) em.textContent = total + ' cuadernos.'; }

  function el(name, attrs, parent){
    var e = document.createElementNS(NS, name);
    for(var k in attrs) e.setAttribute(k, attrs[k]);
    if(parent) parent.appendChild(e);
    return e;
  }
  function f(n){ return +n.toFixed(1); }

  var mm = gsap.matchMedia();
  mm.add({ port: '(max-aspect-ratio: 9/10)', land: '(min-aspect-ratio: 9/10)', reduce: '(prefers-reduced-motion: reduce)' }, function(ctx){
    var port = ctx.conditions.port, reduce = ctx.conditions.reduce;
    S.classList.add('ru-on');
    S.classList.toggle('ru-static', reduce);

    /* ---------- geometría ---------- */
    var G = port
      ? { W: 780, H: 820, base: 700, w: 112, t: 26, hpS: 290, hpC: 370, cx: [130, 390, 650], lr: 3, lsp: 20, lrow: 22, nameY: 44, countY: 82, outer: false }
      : { W: 1600, H: 700, base: 590, w: 175, t: 36, hpS: 200, hpC: 250, cx: [390, 800, 1210], lr: 4.2, lsp: 30, lrow: 30, nameY: 44, countY: 76, outer: true };
    svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
    svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Tres puertas: Japón, China y Corea');
    svg.textContent = '';

    var defs = el('defs', {}, svg);
    var rg = el('radialGradient', { id: 'ruSunG' }, defs);
    el('stop', { offset: '0', 'stop-color': '#F2C57A', 'stop-opacity': '.8' }, rg);
    el('stop', { offset: '.45', 'stop-color': '#E2A654', 'stop-opacity': '.28' }, rg);
    el('stop', { offset: '1', 'stop-color': '#E2A654', 'stop-opacity': '0' }, rg);

    var gSun = el('g', { 'aria-hidden': 'true' }, svg);
    var sunX = G.W / 2, sunYend = G.base - G.hpC - G.w - 34, sunR = port ? 44 : 54;
    var glow = el('circle', { cx: sunX, cy: sunYend, r: sunR * 3.6, fill: 'url(#ruSunG)' }, gSun);
    var ring1 = el('circle', { cx: sunX, cy: sunYend, r: sunR, 'class': 'ru-sun-ring' }, gSun);
    var ring2 = el('circle', { cx: sunX, cy: sunYend, r: sunR * 1.55, 'class': 'ru-sun-ring' }, gSun); ring2.style.opacity = '.3';
    var sunEls = [glow, ring1, ring2];

    var gGround = el('g', { 'aria-hidden': 'true' }, svg);
    el('path', { 'class': 'ru-ground', d: 'M0 ' + G.base + 'H' + G.W }, gGround);

    var gBlocks = el('g', { 'aria-hidden': 'true' }, svg);
    var arches = [];
    function blockPath(d, parent){ return el('path', { 'class': 'ru-b', d: d }, parent); }
    function rect(x, y, w, h){ var i = 1.2; return 'M' + f(x + i) + ' ' + f(y + i) + 'h' + f(w - 2 * i) + 'v' + f(h - 2 * i) + 'h' + f(-(w - 2 * i)) + 'Z'; }
    function wedge(cx, cy, R, r, a0, a1){
      var i = .012, A0 = a0 + i, A1 = a1 - i;
      function P(rr, a){ return f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a)); }
      return 'M' + P(R, A0) + 'A' + R + ' ' + R + ' 0 0 1 ' + P(R, A1) + 'L' + P(r, A1) + 'A' + r + ' ' + r + ' 0 0 0 ' + P(r, A0) + 'Z';
    }
    var NCOL = 6, NARC = 9;
    G.cx.forEach(function(cx, ai){
      var hp = ai === 1 ? G.hpC : G.hpS, w = G.w, t = G.t, base = G.base, cy = base - hp, bh = hp / NCOL, list = [];
      list.push(blockPath(rect(cx - w - 12, base - 2, 2 * w + 24, 14), gBlocks));
      for(var j = 0; j < NCOL; j++){
        list.push(blockPath(rect(cx - w, base - (j + 1) * bh, t, bh), gBlocks));
        list.push(blockPath(rect(cx + w - t, base - (j + 1) * bh, t, bh), gBlocks));
      }
      var order = [];
      for(var k = 0; k < Math.ceil(NARC / 2); k++){ order.push(k); if(NARC - 1 - k !== k) order.push(NARC - 1 - k); }
      order.forEach(function(k){
        list.push(blockPath(wedge(cx, cy, w, w - t, Math.PI + k * Math.PI / NARC, Math.PI + (k + 1) * Math.PI / NARC), gBlocks));
      });
      arches.push(list);
    });
    /* columnas rotas a los lados: se quedan como ruina */
    var ruins = [];
    if(G.outer){
      [[70, 5], [1530, 3]].forEach(function(o){
        var x = o[0], n = o[1], bh = 40, bw = 44;
        for(var j = 0; j < n; j++) ruins.push(blockPath(rect(x - bw / 2, G.base - (j + 1) * bh, bw, bh), gBlocks));
        var L = o[1] === 5; /* piedras sueltas entre la columna y la primera puerta */
        ruins.push(blockPath(rect(L ? 100 : 1420, G.base - 26, L ? 40 : 38, 26), gBlocks));
        ruins.push(blockPath(rect(L ? 148 : 1466, G.base - 17, L ? 34 : 32, 17), gBlocks));
      });
      ruins.forEach(function(r, i){
        if(i % 4 !== 3) return;
        r.style.transformBox = 'fill-box'; r.style.transformOrigin = 'center'; r.style.transform = 'rotate(' + (i % 2 ? 6 : -9) + 'deg)';
      });
    }

    /* lámparas: una por cuaderno, dentro de cada puerta */
    var gLamps = el('g', { 'aria-hidden': 'true' }, svg), lamps = [];
    WINGS.forEach(function(w, i){
      var n = w.n || 0, perRow = Math.max(1, Math.ceil(n / 3)), rows = Math.ceil(n / perRow), list = [], idx = 0;
      for(var r = 0; r < rows; r++){
        var inRow = Math.min(perRow, n - r * perRow);
        for(var c = 0; c < inRow; c++){
          var x = G.cx[i] + (c - (inRow - 1) / 2) * G.lsp, y = G.base - 34 - r * G.lrow;
          var g = el('g', { 'class': 'ru-lg ' + (idx < w.read ? 'on' : 'off'), style: '--c:' + w.c + ';--d:' + (-(idx * .37) % 3.4).toFixed(2) + 's' }, gLamps);
          el('circle', { 'class': 'halo', cx: f(x), cy: f(y), r: f(G.lr * 3.2) }, g);
          el('circle', { 'class': 'core', cx: f(x), cy: f(y), r: G.lr }, g);
          list.push(g); idx++;
        }
      }
      lamps.push(list);
    });

    /* puertas: enlaces a cada ala */
    var gDoors = el('g', {}, svg), doors = [];
    WINGS.forEach(function(w, i){
      var hp = i === 1 ? G.hpC : G.hpS, cx = G.cx[i], top = G.base - hp - G.w;
      var a = el('a', { 'class': 'ru-door', href: '#' + (w.id || 'ala-' + w.key), 'aria-label': w.name + ', ' + w.n + ' cuadernos', style: '--c:' + w.c }, gDoors);
      el('rect', { 'class': 'hit', x: cx - G.w - 12, y: top, width: 2 * G.w + 24, height: G.H - top }, a);
      el('path', { 'class': 'arc-hl', d: 'M' + (cx - G.w + G.t) + ' ' + G.base + 'V' + (G.base - hp) + 'A' + (G.w - G.t) + ' ' + (G.w - G.t) + ' 0 0 1 ' + (cx + G.w - G.t) + ' ' + (G.base - hp) + 'V' + G.base }, a);
      var tn = el('text', { 'class': 'ru-name', x: cx, y: G.base + G.nameY }, a); tn.textContent = w.name;
      var tc = el('text', { 'class': 'ru-count', x: cx, y: G.base + G.countY }, a); tc.textContent = w.n + ' cuadernos' + (w.read ? ' · ' + w.read + ' leídos' : '');
      a.addEventListener('click', function(e){
        var t = document.getElementById(w.id) || document.querySelector('.region-block.' + w.key); if(!t) return;
        e.preventDefault();
        if(window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(t, { offset: -12, duration: 1.8 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        try { history.replaceState(null, '', '#' + w.id); } catch(err){}
      });
      doors.push({ a: a, texts: [tn, tc] });
    });

    /* ---------- colores: de la noche al amanecer ---------- */
    var I = gsap.utils.interpolate;
    var DARK = { bg: '#161310', fg: '#EADFC6', em: '#E2A654', stroke: '#C9B07A', fill: 'rgba(201,176,122,0.07)', soft: 'rgba(234,223,198,0.55)' };
    var DAWN = { bg: '#F6F1E6', fg: '#242019', em: '#9E2B25', stroke: '#6E5E3C', fill: 'rgba(110,94,60,0.06)', soft: 'rgba(36,32,25,0.55)' };
    function paint(p){
      stage.style.setProperty('--ru-bg', I(DARK.bg, DAWN.bg, p));
      stage.style.setProperty('--ru-fg', I(DARK.fg, DAWN.fg, p));
      stage.style.setProperty('--ru-em', I(DARK.em, DAWN.em, p));
      stage.style.setProperty('--ru-stroke', I(DARK.stroke, DAWN.stroke, p));
      stage.style.setProperty('--ru-fill', I(DARK.fill, DAWN.fill, p));
      stage.style.setProperty('--ru-soft', I(DARK.soft, DAWN.soft, p));
    }
    var burnV = { v: 1 };
    function setBurn(){ stage.style.setProperty('--burn', burnV.v.toFixed(3)); }

    /* ---------- brasas ---------- */
    var stopEmbers = function(){};
    if(!reduce && cv){
      var c = cv.getContext('2d'), P = [], W = 0, H = 0, raf = 0, vis = false, last = 0, d = 1;
      var size = function(){ var r = cv.getBoundingClientRect(); d = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.max(2, r.width * d); H = cv.height = Math.max(2, r.height * d); };
      var tick = function(ts){
        raf = vis ? requestAnimationFrame(tick) : 0;
        var dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
        c.clearRect(0, 0, W, H);
        var b = burnV.v;
        if(b > .02 && P.length < 90 && Math.random() < b * .7){
          var k = H / 800;
          P.push({ x: Math.random() * W, y: H * (.9 + Math.random() * .12), vy: (30 + Math.random() * 90) * k, r: (.9 + Math.random() * 2.2) * k * d, l: 0, L: 2.4 + Math.random() * 3.4, s: Math.random() * 6.28, a: 16 + Math.random() * 40 });
        }
        for(var i = P.length - 1; i >= 0; i--){
          var q = P[i]; q.l += dt; q.y -= q.vy * dt; q.x += Math.sin(q.l * 2 + q.s) * q.a * dt;
          var u = q.l / q.L; if(u >= 1 || q.y < -10){ P.splice(i, 1); continue; }
          c.fillStyle = 'rgba(240,138,56,' + (Math.sin(u * 3.1416) * .85 * Math.min(1, b * 1.6 + .1)).toFixed(3) + ')';
          c.beginPath(); c.arc(q.x, q.y, q.r * (1 - u * .5), 0, 6.2832); c.fill();
        }
      };
      size(); addEventListener('resize', size);
      var io = new IntersectionObserver(function(e){ vis = e[0].isIntersecting; if(vis && !raf) raf = requestAnimationFrame(tick); });
      io.observe(cv);
      stopEmbers = function(){ io.disconnect(); removeEventListener('resize', size); cancelAnimationFrame(raf); raf = 0; vis = false; c.clearRect(0, 0, W, H); };
    }

    /* ---------- estado final (sin movimiento) ---------- */
    if(reduce){
      paint(1); burnV.v = 0; setBurn();
      phs.forEach(function(p, i){ gsap.set(p, { autoAlpha: i === phs.length - 1 ? 1 : 0 }); if(i !== phs.length - 1) p.style.display = 'none'; });
      stage.style.setProperty('--ru-bg', 'rgba(246,241,230,0)');
      return function(){ stopEmbers(); svg.textContent = ''; phs.forEach(function(p){ p.style.display = ''; }); };
    }

    /* ---------- escena fijada al scroll ---------- */
    var rnd = gsap.utils.random;
    arches.forEach(function(list){ list.forEach(function(b){ gsap.set(b, { opacity: 0 }); }); });
    gsap.set(sunEls, { opacity: 0 });
    gsap.set(lamps.reduce(function(a, b){ return a.concat(b); }, []), { autoAlpha: 0 });
    gsap.set(doors.reduce(function(a, d2){ return a.concat(d2.texts); }, []), { autoAlpha: 0 });
    gsap.set(phs, { autoAlpha: 0 }); gsap.set(phs[0], { autoAlpha: 1 });
    paint(0); burnV.v = 1; setBurn();

    var tl = gsap.timeline({ scrollTrigger: { trigger: S, start: 'top top', end: '+=720%', pin: stage, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 1 } });
    var OUT = { autoAlpha: 0, y: -18, filter: 'blur(10px)', duration: .7, ease: 'power1.in' };
    function phIn(p, at){ tl.fromTo(p, { autoAlpha: 0, y: 24, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .9, ease: 'power2.out', immediateRender: false }, at); }

    if(hint) tl.to(hint, { autoAlpha: 0, duration: .3 }, .25);
    tl.to(phs[0], OUT, 1.5);
    phIn(phs[1], 2.1);

    /* las piedras vuelven, arco por arco */
    var A0 = 2.0;
    arches.forEach(function(list, i){
      list.forEach(function(b){ gsap.set(b, { x: rnd(-420, 420), y: rnd(-460, -80), rotation: rnd(-80, 80), opacity: 0 }); });
      tl.to(list, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.15, ease: 'power3.out', stagger: .075 }, A0 + i * 1.3);
    });
    tl.to(burnV, { v: .18, duration: 5.6, ease: 'none', onUpdate: setBurn }, A0);

    /* amanece */
    var DAWN_AT = 7.8;
    tl.to(phs[1], OUT, DAWN_AT - .6);
    var kp = { p: 0 }; tl.to(kp, { p: 1, duration: 1.7, ease: 'none', onUpdate: function(){ paint(kp.p); } }, DAWN_AT);
    tl.to(burnV, { v: 0, duration: 1.5, ease: 'none', onUpdate: setBurn }, DAWN_AT);
    tl.fromTo(sunEls, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power1.out', stagger: .12 }, DAWN_AT);
    tl.fromTo(sunEls, { y: 150 }, { y: 0, duration: 1.8, ease: 'power2.out' }, DAWN_AT);
    phIn(phs[2], DAWN_AT + 1.1);

    /* una lámpara por cuaderno */
    lamps.forEach(function(list, i){
      tl.fromTo(list, { autoAlpha: 0, scale: .2 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'back.out(2)', stagger: .06, transformOrigin: '50% 50%' }, DAWN_AT + 1.5 + i * .9);
    });
    tl.fromTo(doors.reduce(function(a, d2){ return a.concat(d2.texts); }, []), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .8, stagger: .12 }, DAWN_AT + 1.7);

    /* el fondo se disuelve en el papel de la página */
    var ks = { p: 0 };
    tl.to(ks, { p: 1, duration: .7, ease: 'none', onUpdate: function(){ stage.style.setProperty('--ru-bg', I('rgb(246,241,230)', 'rgba(246,241,230,0)', ks.p)); } }, DAWN_AT + 3.9);
    tl.to({}, { duration: .9 });

    return function(){ stopEmbers(); svg.textContent = ''; stage.removeAttribute('style'); gsap.set(phs, { clearProps: 'all' }); if(hint) gsap.set(hint, { clearProps: 'all' }); };
  });
})();
