/* Nalanda · Estratos: línea de tiempo del portal. Los datos salen de las tarjetas (año del título) y de 'nalanda.leidos'. */
(function(){
  'use strict';
  var main = document.getElementById('contenido');
  if(!main) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T0 = 1590, T1 = 2036;
  var NAMES = { japon: 'Japón', china: 'China', corea: 'Corea del Sur' };
  function pos(y){ return ((y - T0) / (T1 - T0) * 100); }
  var leidos = []; try{ leidos = JSON.parse(localStorage.getItem('nalanda.leidos') || '[]'); if(!Array.isArray(leidos)) leidos = []; }catch(e){}

  /* datos */
  var rows = { japon: [], china: [], corea: [] }, total = 0, read = 0;
  [].forEach.call(document.querySelectorAll('.region-block'), function(b){
    var key = ['japon', 'china', 'corea'].filter(function(k){ return b.classList.contains(k); })[0]; if(!key) return;
    [].forEach.call(b.querySelectorAll('.card.ready[href]:not([href*="bts-hallyu"])'), function(c){
      var t = c.querySelector('h3'); if(!t) return;
      var title = t.textContent.replace(/\s+/g, ' ').trim(), m = title.match(/^(\d{4})s?(?:\s*[-–]\s*(\d{4})(s?))?\s*:\s*(.*)$/);
      if(!m) return;
      var s = +m[1], e = m[2] ? +m[2] + (m[3] ? 9 : 0) : s;
      var hm = (c.getAttribute('href') || '').match(/([a-z]+)\/([a-z0-9-]+)\/index\.html/); if(!hm) return;
      var id = hm[1] + '/' + hm[2], isRead = leidos.indexOf(id) > -1;
      rows[key].push({ s: s, e: Math.max(s, e), href: c.getAttribute('href'), name: m[4].trim(), yrs: m[2] ? m[1] + '–' + m[2] : m[1], read: isRead });
      total++; if(isRead) read++;
    });
  });
  if(!total) return;

  /* estructura */
  var sec = document.createElement('section'); sec.className = 'estratos'; sec.id = 'estratos'; sec.setAttribute('aria-label', 'Línea de tiempo de los cuadernos');
  sec.innerHTML = '<p class="es-eyebrow">Estratos</p><h2 class="es-h">Cuatro siglos, tres países, <em>un mismo suelo.</em></h2>' +
    '<p class="es-sub"><span><b>' + read + '</b> de ' + total + ' leídos</span><span class="es-key"><i class="on"></i>leído</span><span class="es-key"><i></i>por leer</span></p>';
  var sc = document.createElement('div'); sc.className = 'es-scroll'; sec.appendChild(sc);
  var board = document.createElement('div'); board.className = 'es-board'; sc.appendChild(board);
  var axis = document.createElement('div'); axis.className = 'es-axis'; axis.setAttribute('aria-hidden', 'true'); board.appendChild(axis);
  for(var y = 1600; y <= 2000; y += 100){ var sp = document.createElement('span'); sp.style.left = pos(y) + '%'; sp.textContent = y; axis.appendChild(sp); }
  var rowEls = [];
  ['japon', 'china', 'corea'].forEach(function(k){
    var list = rows[k].sort(function(a, b){ return a.s - b.s || a.e - b.e; });
    /* carriles: los que se solapan se apilan */
    var lanes = []; list.forEach(function(it){
      var l = 0; while(lanes[l] != null && lanes[l] > it.s - 14) l++;
      lanes[l] = it.e; it.lane = l;
    });
    var nl = Math.max(1, lanes.length), LH = 30;
    var row = document.createElement('div'); row.className = 'es-row ' + k; row.style.height = (34 + nl * LH) + 'px'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', NAMES[k]);
    var nm = document.createElement('span'); nm.className = 'es-name'; nm.textContent = NAMES[k]; row.appendChild(nm);
    var grid = document.createElement('div'); grid.className = 'es-grid'; grid.setAttribute('aria-hidden', 'true');
    for(var g = 1600; g <= 2000; g += 100){ var gi = document.createElement('i'); gi.style.left = pos(g) + '%'; grid.appendChild(gi); }
    row.appendChild(grid);
    list.forEach(function(it){
      var top = 34 + it.lane * LH + 4;
      if(it.e > it.s){ var span = document.createElement('i'); span.className = 'es-span'; span.setAttribute('aria-hidden', 'true'); span.style.cssText = 'left:' + pos(it.s) + '%;width:' + (pos(it.e) - pos(it.s)) + '%;top:' + top + 'px'; row.appendChild(span); }
      var a = document.createElement('a'); a.className = 'es-pt' + (it.read ? ' is-read' : ''); a.href = it.href; a.setAttribute('data-tv', 'rollo');
      a.style.cssText = 'left:' + pos(it.s) + '%;top:' + top + 'px';
      var pc = pos(it.s); if(pc > 72) a.classList.add('tip-l'); else if(pc < 12) a.classList.add('tip-r');
      a.setAttribute('aria-label', it.yrs + ': ' + it.name + (it.read ? ' (leído)' : ''));
      a.innerHTML = '<span class="es-tip"><h3></h3><small></small></span>';
      a.querySelector('h3').textContent = it.yrs + ': ' + it.name; a.querySelector('small').textContent = it.read ? 'leído' : 'por leer';
      row.appendChild(a);
    });
    board.appendChild(row); rowEls.push(row);
  });
  var hint = document.createElement('p'); hint.className = 'es-hint'; hint.textContent = 'Desliza · toca una lámpara para ver el título, otra vez para abrir'; sec.appendChild(hint);
  var anchor = main.lastElementChild; main.insertBefore(sec, anchor);

  /* táctil: primer toque muestra el título, el segundo abre */
  if(matchMedia('(hover:none)').matches){
    board.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('.es-pt'); if(!a) return;
      if(!a.classList.contains('on')){
        e.preventDefault(); e.stopPropagation();
        [].forEach.call(board.querySelectorAll('.es-pt.on'), function(o){ o.classList.remove('on'); }); a.classList.add('on');
      }
    });
  }

  /* entrada: se tallan de izquierda a derecha al llegar */
  if(reduce || !('IntersectionObserver' in window)) return;
  rowEls.forEach(function(r){ r.classList.add('pre'); });
  var io = new IntersectionObserver(function(en){
    if(!en[0].isIntersecting) return; io.disconnect();
    rowEls.forEach(function(r, i){
      r.style.transition = 'clip-path 1.1s cubic-bezier(.65,.05,.2,1) ' + (i * .14) + 's'; r.classList.remove('pre');
      [].forEach.call(r.querySelectorAll('.es-pt'), function(p, j){ p.style.transition = 'opacity .4s ease ' + (i * .14 + .15 + j * .05) + 's, transform .2s cubic-bezier(.23,1,.32,1)'; p.style.opacity = 1; });
    });
  }, { threshold: .15 });
  io.observe(board);
})();
