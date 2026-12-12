/* Nalanda · Profundidad: escena tallada de fondo por acto, paralaje, modo linterna y registro de lectura.
   Lee <html data-escena="j1" data-cuaderno="japon/slug">. Guarda en localStorage 'nalanda.leidos' (lista de ids). */
(function(){
  'use strict';
  var root = document.documentElement, key = root.getAttribute('data-escena'), id = root.getAttribute('data-cuaderno');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS = { leidos: 'nalanda.leidos', ultimo: 'nalanda.ultimo', lin: 'nalanda.linterna' };
  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function readList(){ try{ var a = JSON.parse(lsGet(LS.leidos) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }

  /* --- registro de lectura (no depende de la escena) --- */
  var marked = id && readList().indexOf(id) > -1;
  function progress(){ var d = root.scrollHeight - innerHeight; return d > 0 ? Math.min(1, Math.max(0, scrollY / d)) : 0; }
  function check(p){
    if(!id) return;
    if(p > .02 && p < .985) lsSet(LS.ultimo, JSON.stringify({ id: id, p: Math.round(p * 1000) / 1000, t: Date.now() }));
    if(marked) return;
    var lg = document.getElementById('legado');
    if(p >= .9 || (lg && lg.getBoundingClientRect().top < innerHeight * .75)){
      marked = true; var a = readList(); if(a.indexOf(id) < 0){ a.push(id); lsSet(LS.leidos, JSON.stringify(a)); }
    }
  }

  var api = null, last = -1, lastP = 0, ticking = false, inner = null;
  var frame = function(){
    ticking = false;
    var p = progress(); check(p);
    if(!api) return;
    if(inner && !reduce) inner.style.transform = 'translate3d(0,' + (-p * 6).toFixed(2) + 'vh,0)';
    var c = reduce ? 1 : Math.min(1, .22 + p * 1.5);
    if(Math.abs(c - last) > .008){ api.set(c); last = c; }
  };
  function req(){ if(!ticking){ ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);

  if(!key || !window.Tallado || !window.Tallado.scenes[key]){ req(); return; }

  /* --- volver a la lista del país y umbral de salida --- */
  var paisDir = id ? id.split('/')[0] : '', NOMBRE = { japon: 'Japón', china: 'China', corea: 'Corea del Sur' };
  var tr = document.querySelector('.top-return');
  if(tr && paisDir) tr.setAttribute('href', tr.getAttribute('href').split('#')[0] + '#lista-' + paisDir);
  var exit = null, api2 = null, svg2 = null;
  function buildExit(){
    if(!key || !window.Tallado || !window.Tallado.scenes[key] || !paisDir) return;
    var nextA = [].slice.call(document.querySelectorAll('a')).filter(function(a){ var d = a.querySelector('.dir'); return d && /siguiente/i.test(d.textContent); })[0];
    var ttl = nextA && nextA.querySelector('.ttl');
    exit = document.createElement('section'); exit.className = 'pf-exit'; exit.setAttribute('data-pais', root.getAttribute('data-pais') || '');
    exit.setAttribute('aria-label', 'Salida del cuaderno');
    try{ exit.style.setProperty('--pf-paper', getComputedStyle(document.body).backgroundColor); }catch(e){}
    var sc = document.createElement('div'); sc.className = 'pf-exit-scene'; sc.setAttribute('aria-hidden', 'true'); exit.appendChild(sc);
    svg2 = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sc.appendChild(svg2);
    var inn = document.createElement('div'); inn.className = 'pf-exit-in'; exit.appendChild(inn);
    inn.innerHTML = '<p class="pf-k"></p><h2 class="pf-h">Vuelve a la <em>sala</em>.</h2><div class="pf-btns"></div>';
    inn.querySelector('.pf-k').textContent = 'Fin del cuaderno · ' + (NOMBRE[paisDir] || '');
    var b1 = document.createElement('a'); b1.className = 'pf-b main'; b1.href = '../../index.html#lista-' + paisDir; b1.textContent = 'Sala de ' + (NOMBRE[paisDir] || 'la biblioteca');
    inn.querySelector('.pf-btns').appendChild(b1);
    if(nextA){ var b2 = document.createElement('a'); b2.className = 'pf-b'; b2.href = nextA.getAttribute('href'); b2.textContent = 'Siguiente' + (ttl ? ': ' + ttl.textContent.replace(/\s*→\s*$/, '').trim() : '') + ' →'; inn.querySelector('.pf-btns').appendChild(b2); }
    document.body.appendChild(exit);
    api2 = window.Tallado.mount(svg2, key); api2.set(reduce ? 1 : 0);
    function fit2(){ window.Tallado.fit(svg2, api2.fx, 1.1); } fit2(); addEventListener('resize', fit2);
  }
  var lastE = -1;
  function frameExit(){
    if(!exit || !api2) return;
    var r = exit.getBoundingClientRect(), v = reduce ? 1 : Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .8)));
    if(Math.abs(v - lastE) > .008){ api2.set(v); lastE = v; }
  }
  var _frame = frame; frame = function(){ _frame(); frameExit(); };

  /* --- escena de fondo --- */
  var bg = document.createElement('div'); bg.className = 'pf-bg'; bg.setAttribute('aria-hidden', 'true');
  inner = document.createElement('div'); inner.className = 'pf-in'; bg.appendChild(inner);
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); inner.appendChild(svg);
  document.body.appendChild(bg);
  api = window.Tallado.mount(svg, key);
  function fitIt(){ window.Tallado.fit(svg, api.fx, 1.02); }
  fitIt(); addEventListener('resize', fitIt);
  api.set(reduce ? 1 : .22); last = reduce ? 1 : .22;

  /* luz del cursor y linterna */
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(fine){
    var pend = null;
    addEventListener('pointermove', function(e){
      pend = e; if(pend._q) return; pend._q = 1;
      requestAnimationFrame(function(){
        var ev = pend; if(!ev) return;
        window.Tallado.light(bg, ev.clientX / innerWidth * 2 - 1, ev.clientY / innerHeight * 2 - 1);
        if(root.classList.contains('pf-lit')){ bg.style.setProperty('--mx', ev.clientX + 'px'); bg.style.setProperty('--my', ev.clientY + 'px'); root.style.setProperty('--mx', ev.clientX + 'px'); root.style.setProperty('--my', ev.clientY + 'px'); }
      });
    }, { passive: true });
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pf-lamp'; btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '<i aria-hidden="true"></i><span>Linterna</span>'; btn.title = 'Alumbra la escena tallada detrás del texto';
    function setLit(on){ root.classList.toggle('pf-lit', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); lsSet(LS.lin, on ? '1' : '0'); }
    btn.addEventListener('click', function(){ setLit(!root.classList.contains('pf-lit')); });
    document.body.appendChild(btn);
    if(lsGet(LS.lin) === '1'){ root.classList.add('pf-lit'); btn.setAttribute('aria-pressed', 'true'); }
    bg.style.setProperty('--mx', '50%'); bg.style.setProperty('--my', '50%');
  }
  buildExit();
  req();
})();
