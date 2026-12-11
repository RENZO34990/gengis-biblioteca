/* Nalanda · Sonido (opcional, apagado por defecto). Ambiente sintetizado en el navegador, sin archivos:
   una nota sostenida y notas sueltas según el ala que se ve, y un roce de papel al abrir un rollo.
   Se activa con el botón y se recuerda en localStorage 'nalanda.sonido'. */
(function(){
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
  var root = document.documentElement, KEY = 'nalanda.sonido';
  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  var MOODS = {
    japon: { root: 110, scale: [0, 3, 5, 7, 10, 12, 15], wave: 'triangle', gap: [2.2, 4.8], cut: 900 },   /* menor pentatónica, notas sueltas */
    china: { root: 82.4, scale: [0, 7, 12, 14, 19], wave: 'sine', gap: [3.4, 6.2], cut: 700 },             /* bordón con quinta */
    corea: { root: 98, scale: [0, 2, 4, 7, 9, 12], wave: 'sine', gap: [2.8, 5.4], cut: 1100 },             /* mayor pentatónica, suave */
    base:  { root: 87.3, scale: [0, 7, 12], wave: 'sine', gap: [4, 7], cut: 600 }
  };
  var ctx = null, master = null, drone = null, mood = 'base', on = false, timer = 0, noiseBuf = null;

  function init(){
    if(ctx) return; ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(master); master._lp = lp;
    drone = [0, 7].map(function(iv, i){
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = MOODS.base.root * Math.pow(2, iv / 12) * (i ? 1.003 : 1); g.gain.value = i ? .05 : .09; o.connect(g); g.connect(lp); o.start(); return { o: o, g: g, iv: iv };
    });
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .07; lg.gain.value = 140; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    var n = ctx.sampleRate * 1.2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for(var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noiseBuf = b;
  }
  function setMood(k){
    mood = MOODS[k] ? k : 'base'; if(!ctx) return; var m = MOODS[mood], t = ctx.currentTime;
    drone.forEach(function(d){ d.o.frequency.setTargetAtTime(m.root * Math.pow(2, d.iv / 12) * (d.iv ? 1.003 : 1), t, 1.8); });
    master._lp.frequency.setTargetAtTime(m.cut, t, 1.5);
  }
  function note(){
    if(!on || !ctx) return; var m = MOODS[mood], t = ctx.currentTime, f = m.root * 2 * Math.pow(2, m.scale[(Math.random() * m.scale.length) | 0] / 12);
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = m.wave; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + 2.6);
    o.connect(g); g.connect(master._lp); o.start(t); o.stop(t + 2.8);
    timer = setTimeout(note, (m.gap[0] + Math.random() * (m.gap[1] - m.gap[0])) * 1000);
  }
  function rustle(){
    if(!on || !ctx) return; var t = ctx.currentTime, s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; bp.type = 'bandpass'; bp.frequency.setValueAtTime(1400, t); bp.frequency.linearRampToValueAtTime(3200, t + .9); bp.Q.value = .7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .12); g.gain.linearRampToValueAtTime(0, t + .95);
    s.connect(bp); bp.connect(g); g.connect(master); s.start(t); s.stop(t + 1);
  }
  function start(){
    init(); if(ctx.state === 'suspended') ctx.resume(); on = true;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(.9, ctx.currentTime, .8);
    clearTimeout(timer); timer = setTimeout(note, 900); setMood(mood);
  }
  function stop(){ on = false; clearTimeout(timer); if(ctx) master.gain.setTargetAtTime(0, ctx.currentTime, .4); }

  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'so-btn'; btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span>Sonido</span>';
  btn.title = 'Ambiente sonoro sintetizado (apagado por defecto)';
  btn.addEventListener('click', function(){
    if(on){ stop(); btn.setAttribute('aria-pressed', 'false'); lsSet(KEY, '0'); }
    else { start(); btn.setAttribute('aria-pressed', 'true'); lsSet(KEY, '1'); }
  });
  document.body.appendChild(btn);

  /* el ala visible decide la música */
  if('IntersectionObserver' in window){
    var vis = {};
    var io = new IntersectionObserver(function(en){
      en.forEach(function(x){ vis[x.target.getAttribute('data-ala')] = x.isIntersecting ? x.intersectionRatio : 0; });
      var best = 'base', bv = .2; for(var k in vis){ if(vis[k] > bv){ bv = vis[k]; best = k; } }
      if(best !== mood) setMood(best);
    }, { threshold: [0, .2, .4, .6, .8, 1] });
    ['japon', 'china', 'corea'].forEach(function(k){
      var e = document.getElementById('ala-' + k) || document.getElementById('lista-' + k); var b = document.querySelector('.region-block.' + k);
      [e, b].forEach(function(x){ if(x && x.getAttribute){ x.setAttribute('data-ala', k); io.observe(x); } });
    });
  }
  /* roce de papel al abrir un rollo */
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[data-tv="rollo"]'); if(a) rustle(); }, true);
  /* si lo dejó encendido, se reanuda con el primer gesto (los navegadores no permiten sonar sin él) */
  if(lsGet(KEY) === '1'){
    btn.setAttribute('aria-pressed', 'true');
    var kick = function(){ removeEventListener('pointerdown', kick, true); removeEventListener('keydown', kick, true); if(!on && lsGet(KEY) === '1') start(); };
    addEventListener('pointerdown', kick, true); addEventListener('keydown', kick, true);
  }
})();
