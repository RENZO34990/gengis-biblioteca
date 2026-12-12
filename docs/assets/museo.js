/* Nalanda · Museo
   Una sala fijada al scroll por cada ala (Japón, China, Corea). Cada sala talla en piedra una escena por acto,
   con una sola frase en pantalla a la vez. Los datos salen de los actos del propio portal. */
(function(){
  'use strict';
  var main = document.getElementById('contenido');
  if(!main || !window.gsap || !window.ScrollTrigger || !window.Tallado) return;
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WINGS = [
    { key: 'japon', n: 'I',   name: 'Japón', scenes: ['j1', 'j2', 'j3', 'j4', 'j5'], gx: 520, gy: 130, gk: .46 },
    { key: 'china', n: 'II',  name: 'China', scenes: ['c1', 'c2', 'c3', 'c4', 'c5'], gx: 520, gy: 130, gk: .46 },
    { key: 'corea', n: 'III', name: 'Corea del Sur', scenes: ['k1', 'k2', 'k3', 'k4', 'k5'], gx: 520, gy: 130, gk: .46 }
  ];
  function h(tag, cls, html, p){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; if(p) p.appendChild(e); return e; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(e, sel){ var n = e.querySelector(sel); return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
  var ZOOM = 1.14;

  WINGS.forEach(function(w){
    var block = main.querySelector('.region-block.' + w.key);
    if(!block) return;
    if(reduce){ block.id = 'lista-' + w.key; return; }
    block.id = 'lista-' + w.key;

    /* datos del portal */
    var actos = [].slice.call(block.querySelectorAll('.acto')).slice(0, w.scenes.length).map(function(a){
      return { num: txt(a, '.acto-num'), title: txt(a, '.acto-title'), years: txt(a, '.acto-years'), count: txt(a, '.acto-count') };
    });
    var count = txt(block, '.count'), coord = txt(block, '.region-coord');
    var glyph = block.querySelector('.region-glyph path');

    /* estructura */
    var sala = h('section', 'sala sala-' + w.key); sala.id = 'ala-' + w.key; sala.setAttribute('aria-label', 'Sala de ' + w.name);
    var stage = h('div', 'sala-stage', null, sala);
    h('div', 'sala-stone', null, stage).setAttribute('aria-hidden', 'true');
    var scenesBox = h('div', 'sala-scenes', null, stage); scenesBox.setAttribute('aria-hidden', 'true');
    h('div', 'sala-grain', null, stage).setAttribute('aria-hidden', 'true');
    h('div', 'sala-sweep', null, stage).setAttribute('aria-hidden', 'true');
    h('div', 'sala-veil', null, stage).setAttribute('aria-hidden', 'true');
    var copy = h('div', 'sala-copy', null, stage); copy.setAttribute('aria-live', 'off');

    /* escena de apertura: el glifo del ala tallado como inscripción */
    var intro = window.Tallado.Scene(1030);
    if(glyph){ intro.g(520, 190, .5, function(){ intro.M(glyph.getAttribute('d')); }); }
    window.Tallado.prims.waves(intro, 560, 800, 1040, 3, 8, 100, 26);
    intro.L(window.Tallado.prims.Pl([[560, 780], [1600, 780]]), { o: .5 });
    var beats = [{ scene: intro, lab: 'Sala ' + w.n, title: w.name, sub: coord || count }];
    actos.forEach(function(a, i){
      beats.push({ scene: w.scenes[i], lab: 'Acto ' + (a.num || (i + 1)) + ' · ' + a.years, title: a.title, sub: a.count });
    });

    var apis = [], beatEls = [];
    beats.forEach(function(b, i){
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); scenesBox.appendChild(svg);
      var api = window.Tallado.mount(svg, b.scene); api.svg = svg; apis.push(api);
      var be = h('div', 'sala-beat', null, copy);
      h('span', 'sala-lab', esc(b.lab), be);
      h('h3', 'sala-h', esc(b.title), be);
      if(b.sub) h('span', 'sala-sub', esc(b.sub), be);
      beatEls.push(be);
    });
    var go = h('div', 'sala-go', '<span>Sala ' + w.n + ' · ' + esc(w.name) + '</span><span class="sala-bar"><i></i></span>', stage); go.setAttribute('aria-hidden', 'true');
    var skip = h('a', 'sala-skip', 'Saltar sala', stage); skip.href = '#lista-' + w.key;
    skip.addEventListener('click', function(e){
      var t = document.getElementById('lista-' + w.key); if(!t) return; e.preventDefault();
      if(window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(t, { offset: -10, duration: 1.4 }); else t.scrollIntoView();
    });
    block.parentNode.insertBefore(sala, block);

    function fitAll(){ apis.forEach(function(a){ window.Tallado.fit(a.svg, a.fx, ZOOM); }); }
    fitAll(); addEventListener('resize', fitAll);

    /* la luz sigue al cursor */
    if(matchMedia('(hover:hover)').matches){
      stage.addEventListener('pointermove', function(e){
        var r = stage.getBoundingClientRect();
        window.Tallado.light(stage, (e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
      });
    }

    /* escena fijada al scroll */
    var N = beats.length, STEP = 2.4;
    gsap.set(beatEls, { autoAlpha: 0 });
    gsap.set(apis.map(function(a){ return a.svg; }), { autoAlpha: 0 });
    var sweep = stage.querySelector('.sala-sweep'), bar = stage.querySelector('.sala-bar i');
    var tl = gsap.timeline({ scrollTrigger: {
      trigger: sala, start: 'top top', end: '+=' + (N * 90) + '%', pin: stage, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 1,
      onToggle: function(self){ root.classList.toggle('in-sala', self.isActive); }
    } });
    beats.forEach(function(b, i){
      var t = i * STEP, a = apis[i], k = { p: 0 };
      if(i === 0){ /* la primera pieza ya está tallada al entrar a la sala */
        a.set(1); gsap.set(a.svg, { autoAlpha: 1 }); gsap.set(beatEls[0], { autoAlpha: 1 });
      } else {
        tl.set(a.svg, { autoAlpha: 1 }, t);
        tl.fromTo(a.svg, { scale: 1.05, transformOrigin: '60% 55%' }, { scale: 1, duration: STEP + .6, ease: 'none' }, t);
        tl.to(k, { p: 1, duration: 1.5, ease: 'power2.inOut', onUpdate: function(){ a.set(k.p); } }, t);
        tl.fromTo(sweep, { x: '-60%' }, { x: '60%', duration: 1.8, ease: 'power1.inOut', immediateRender: false }, t + .1);
        tl.fromTo(beatEls[i], { autoAlpha: 0, y: 26, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .9, ease: 'power2.out', immediateRender: false }, t + .55);
      }
      if(i < N - 1){
        tl.to(beatEls[i], { autoAlpha: 0, y: -18, filter: 'blur(10px)', duration: .6, ease: 'power1.in' }, t + STEP - .65);
        tl.to(a.svg, { autoAlpha: 0, duration: .8, ease: 'power1.in' }, t + STEP - .3);
      }
    });
    tl.to(bar, { scaleX: 1, duration: tl.duration(), ease: 'none' }, 0);
    tl.to({}, { duration: .8 });
  });
  /* venir desde un cuaderno: #lista-<país> cae en la lista, con los anclajes ya medidos */
  function toHash(){
    var mm = location.hash.match(/^#(lista-[a-z]+)$/); if(!mm) return; var t = document.getElementById(mm[1]); if(!t) return;
    if(window.ScrollTrigger) ScrollTrigger.refresh();
    if(window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(t, { offset: -70, immediate: true }); else t.scrollIntoView();
  }
  if(document.readyState === 'complete') setTimeout(toHash, 300); else addEventListener('load', function(){ setTimeout(toHash, 350); });
})();
