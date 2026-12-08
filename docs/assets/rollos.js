/* Nalanda · Rollos: varillas en cada tarjeta publicada y apertura con la transición de rollo */
(function(){
  'use strict';
  function init(){
    [].forEach.call(document.querySelectorAll('.card.ready[href]'), function(c){
      if(c.querySelector('.rod')) return;
      ['t', 'b'].forEach(function(s){ var r = document.createElement('i'); r.className = 'rod ' + s; r.setAttribute('aria-hidden', 'true'); c.appendChild(r); });
      c.setAttribute('data-tv', 'rollo');
    });
  }
  init();
})();
