/* Nalanda · Rollos: varillas en cada tarjeta publicada, apertura con la transición de rollo,
   sello de "leído" y atajo para continuar donde se dejó. Lee 'nalanda.leidos' y 'nalanda.ultimo'. */
(function(){
  'use strict';
  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  var leidos = []; try{ leidos = JSON.parse(lsGet('nalanda.leidos') || '[]'); if(!Array.isArray(leidos)) leidos = []; }catch(e){}
  function idOf(a){ var m = (a.getAttribute('href') || '').match(/([a-z]+)\/([a-z0-9-]+)\/index\.html/); return m ? m[1] + '/' + m[2] : ''; }
  var cards = [].slice.call(document.querySelectorAll('.card.ready[href]'));
  cards.forEach(function(c){
    if(!c.querySelector('.rod')){
      ['t', 'b'].forEach(function(s){ var r = document.createElement('i'); r.className = 'rod ' + s; r.setAttribute('aria-hidden', 'true'); c.appendChild(r); });
    }
    c.setAttribute('data-tv', 'rollo');
    if(leidos.indexOf(idOf(c)) > -1) c.classList.add('is-read');
  });

  /* continuar donde lo dejaste */
  var u = null; try{ u = JSON.parse(lsGet('nalanda.ultimo') || 'null'); }catch(e){}
  var main = document.getElementById('contenido');
  if(u && u.id && u.p > .03 && u.p < .95 && main){
    var card = cards.filter(function(c){ return idOf(c) === u.id; })[0];
    var t = card && card.querySelector('h3');
    if(card && t){
      var a = document.createElement('a'); a.className = 'ro-cont'; a.href = card.getAttribute('href'); a.setAttribute('data-tv', 'rollo');
      a.innerHTML = '<span class="ro-cont-k">Continuar</span><h3></h3><span class="ro-cont-p"></span>';
      a.querySelector('h3').textContent = t.textContent.trim();
      a.querySelector('.ro-cont-p').textContent = Math.round(u.p * 100) + ' %';
      main.insertBefore(a, main.firstChild);
    }
  }
})();
