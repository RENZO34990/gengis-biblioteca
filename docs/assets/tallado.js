/* Nalanda · Tallado
   Biblioteca de escenas históricas y económicas "talladas en piedra" (SVG, sin imágenes).
   Cada escena es un conjunto de masas (relleno) y líneas (trazo). Se dibuja en tres capas, sombra, brillo y cara,
   desplazadas según la luz, de modo que parece un relieve hundido en la losa. La luz sigue al cursor.
   API: Tallado.mount(svg, claveEscena | {m,l,fx}) · Tallado.scenes · Tallado.light(x,y) · Tallado.fit(svg, fx)
   Escenas: j1..j5 (Japón), c1..c5 (China), k1..k5 (Corea). */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function f(n){ return Math.round(n * 10) / 10; }
  function R(x, y, w, h){ return 'M' + f(x) + ' ' + f(y) + 'h' + f(w) + 'v' + f(h) + 'h' + f(-w) + 'Z'; }
  function Pg(a){ return 'M' + a.map(function(p){ return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z'; }
  function Pl(a){ return 'M' + a.map(function(p){ return f(p[0]) + ' ' + f(p[1]); }).join('L'); }
  function C(cx, cy, r){ return 'M' + f(cx - r) + ' ' + f(cy) + 'a' + r + ' ' + r + ' 0 1 0 ' + f(2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + f(-2 * r) + ' 0Z'; }
  function E(cx, cy, rx, ry){ return 'M' + f(cx - rx) + ' ' + f(cy) + 'a' + rx + ' ' + ry + ' 0 1 0 ' + f(2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + f(-2 * rx) + ' 0Z'; }

  function Scene(fx){
    var s = { m: [], l: [], fx: fx || 1150, t: '' };
    s.g = function(x, y, k, fn){ var o = s.t; s.t = 'translate(' + f(x) + ' ' + f(y) + ') scale(' + k + ')'; fn(); s.t = o; return s; };
    s.M = function(d, a){ s.m.push({ d: d, t: s.t, a: a || {} }); return s; };
    s.L = function(d, a){ s.l.push({ d: d, t: s.t, a: a || {} }); return s; };
    return s;
  }

  /* ---------- piezas ---------- */
  function waves(S, x, y, w, rows, amp, wl, gap){
    for(var r = 0; r < rows; r++){
      var d = 'M' + x + ' ' + (y + r * (gap || 26)), n = Math.ceil(w / wl), i;
      for(i = 0; i < n; i++) d += (i ? 't' : 'q') + (i ? '' : (wl / 4) + ' ' + (-amp) + ' ') + (wl / 2) + ' 0' + (i ? '' : 't' + (wl / 2) + ' 0');
      S.L(d, { o: 1 - r * .12 });
    }
  }
  function sun(S, x, y, r, rays){
    S.M(C(x, y, r)); S.L(C(x, y, r * 1.18), { o: .6 });
    if(rays) for(var i = 0; i < 28; i++){ var a = i * Math.PI * 2 / 28; S.L(Pl([[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * r * (i % 2 ? 1.6 : 1.85), y + Math.sin(a) * r * (i % 2 ? 1.6 : 1.85)]]), { o: .7 }); }
  }
  function mountain(S, x, y, w, h){
    S.M(Pg([[x - w / 2, y], [x - w * .09, y - h], [x + w * .09, y - h], [x + w / 2, y]]));
    S.L(Pl([[x - w * .2, y - h * .72], [x - w * .1, y - h * .6], [x, y - h * .72], [x + w * .1, y - h * .58], [x + w * .2, y - h * .72]]));
    for(var i = 1; i < 6; i++) S.L(Pl([[x - w * .2 - i * w * .045, y - h * .72 + i * h * .12], [x - w * .05, y - h * .6 + i * h * .12]]), { o: .45 });
  }
  function castle(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(Pg([[-150, 0], [150, 0], [124, -64], [-124, -64]]));
      var lv = [[150, 50], [104, 42], [62, 32]], yy = -64, i;
      for(i = 0; i < lv.length; i++){
        S.M(R(-lv[i][0] / 2, yy - lv[i][1], lv[i][0], lv[i][1]));
        yy -= lv[i][1];
        S.M(Pg([[-lv[i][0] / 2 - 46, yy], [lv[i][0] / 2 + 46, yy], [lv[i][0] / 2 + 14, yy - 26], [-lv[i][0] / 2 - 14, yy - 26]]));
        S.L(Pl([[-lv[i][0] / 2 - 46, yy], [-lv[i][0] / 2 - 58, yy - 8]]), { o: .8 }); S.L(Pl([[lv[i][0] / 2 + 46, yy], [lv[i][0] / 2 + 58, yy - 8]]), { o: .8 });
        yy -= 26;
        S.L(Pl([[-lv[i][0] / 2 + 14, yy + 70], [lv[i][0] / 2 - 14, yy + 70]]), { o: .0 });
      }
      S.L(Pl([[-12, yy], [0, yy - 26], [12, yy]]));
      for(i = -2; i <= 2; i++) S.L(Pl([[i * 22, -64], [i * 22, -64 - 50]]), { o: .45 });
    });
  }
  function kurofune(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(Pg([[-190, 0], [175, 0], [140, 38], [-150, 38]]));
      S.L(Pl([[-186, 12], [172, 12]]), { o: .8 });
      [-90, 10, 100].forEach(function(mx, i){
        var top = [-190, -230, -180][i];
        S.L(Pl([[mx, 0], [mx, top]]));
        S.M(Pg([[mx - 52, -26], [mx + 52, -26], [mx + 44, -(Math.abs(top) * .46)], [mx - 44, -(Math.abs(top) * .46)]]));
        S.M(Pg([[mx - 42, -(Math.abs(top) * .5)], [mx + 42, -(Math.abs(top) * .5)], [mx + 34, top + 12], [mx - 34, top + 12]]));
      });
      S.M(R(-170, -64, 20, 64)); S.M(R(138, -86, 26, 86));
      S.L(Pl([[-190, 0], [-262, -46]]));
      S.L('M151 -86q40 -40 14 -74t30 -62t-8 -56', { o: .7 }); S.L('M164 -86q60 -20 70 -62t60 -34', { o: .45 });
    });
  }
  function junk(S, x, y, k){
    S.g(x, y, k, function(){
      S.M('M-190 -10Q-120 44 20 36Q150 30 196 -34L150 -34L-150 -34Z');
      S.L(Pl([[-60, -34], [-60, -250]])); S.L(Pl([[80, -34], [80, -190]]));
      S.M(Pg([[-52, -50], [-44, -240], [70, -230], [140, -60]]).replace(/-?\d+(\.\d+)? -?\d+(\.\d+)?Z$/, '$&'));
      for(var i = 1; i < 8; i++) S.L(Pl([[-52 + i * 1.5, -50 - i * 24], [128 - i * 8, -62 - i * 24]]), { o: .5 });
      S.M(Pg([[88, -50], [92, -176], [150, -166], [176, -58]]));
      S.L(Pl([[-190, -10], [-232, -46], [-198, -44]]));
    });
  }
  function factory(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(R(-170, -92, 340, 92));
      for(var i = 0; i < 4; i++) S.M(Pg([[-170 + i * 85, -92], [-170 + i * 85, -134], [-170 + (i + 1) * 85, -92]]));
      S.M(R(-200, -250, 30, 250)); S.M(R(150, -290, 32, 290));
      S.L(Pl([[-204, -250], [-166, -250]])); S.L(Pl([[146, -290], [186, -290]]));
      for(i = 0; i < 6; i++) S.L(R(-150 + i * 52, -62, 28, 36), { o: .8 });
      S.L('M-185 -256q-30 -50 18 -78t-6 -66', { o: .7 }); S.L('M166 -296q50 -40 6 -80t34 -70t-24 -60', { o: .7 });
    });
  }
  function train(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(R(-130, -70, 140, 54)); S.M(R(10, -104, 84, 88)); S.M(Pg([[0, -104], [104, -104], [94, -120], [10, -120]]));
      S.M(R(-118, -100, 18, 32)); S.M(Pg([[-126, -100], [-92, -100], [-108, -122]]));
      [-94, -40, 36, 70].forEach(function(wx, i){ var r = i < 2 ? 22 : 18; S.M(C(wx, -r + 2, r)); S.L(Pl([[wx - r, -r + 2], [wx + r, -r + 2]]), { o: .6 }); });
      S.L(Pl([[-200, 4], [200, 4]]));
      S.L('M-110 -126q-20 -34 12 -54t-8 -48', { o: .6 });
    });
  }
  function shinkansen(S, x, y, k){
    S.g(x, y, k, function(){
      S.M('M-330 0L190 0Q270 0 330 -22Q270 -54 190 -58L-330 -58Z');
      for(var i = 0; i < 13; i++) S.L(R(-300 + i * 36, -44, 22, 12), { o: .85 });
      S.L(Pl([[-330, -24], [290, -24]]), { o: .7 });
      S.L(Pl([[-360, 6], [360, 6]])); S.L(Pl([[-360, 14], [360, 14]]), { o: .5 });
      for(i = -5; i <= 5; i++) S.L(Pl([[i * 70, 14], [i * 70, 22]]), { o: .5 });
    });
  }
  function skyline(S, x, y, k, seed, n){
    S.g(x, y, k, function(){
      var s = seed || 7, rnd = function(){ s = (s * 16807) % 2147483647; return s / 2147483647; }, xx = 0, i, j;
      n = n || 12;
      for(i = 0; i < n; i++){
        var w = 34 + rnd() * 46, h = 60 + rnd() * 200;
        S.M(R(xx, -h, w, h));
        for(j = 1; j < Math.floor(w / 14); j++) S.L(Pl([[xx + j * 14, -h + 10], [xx + j * 14, -8]]), { o: .55, dash: '3 9' });
        xx += w + 4 + rnd() * 6;
      }
    });
  }
  function tower(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(Pg([[-46, 0], [46, 0], [10, -250], [-10, -250]]));
      S.L(Pl([[-30, -70], [30, -70]])); S.L(Pl([[-20, -150], [20, -150]]));
      S.M(R(-26, -270, 52, 24)); S.L(Pl([[0, -270], [0, -340]]));
      S.L(Pl([[-46, 0], [14, -150], [-14, -150], [46, 0]]), { o: .6 });
    });
  }
  function gate(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(R(-210, -64, 420, 64));
      [-120, 0, 120].forEach(function(ax){ S.L('M' + (ax - 34) + ' 0V-34a34 34 0 0 1 68 0V0', { o: .9 }); });
      S.M(R(-176, -140, 352, 76));
      for(var i = -4; i <= 4; i++) S.L(Pl([[i * 40, -138], [i * 40, -66]]), { o: .5 });
      S.M(Pg([[-226, -140], [226, -140], [176, -176], [-176, -176]]));
      S.L(Pl([[-226, -140], [-244, -152]])); S.L(Pl([[226, -140], [244, -152]]));
      S.M(R(-112, -206, 224, 30));
      S.M(Pg([[-152, -206], [152, -206], [112, -240], [-112, -240]]));
      S.L(Pl([[-152, -206], [-170, -218]])); S.L(Pl([[152, -206], [170, -218]]));
      S.L(Pl([[0, -240], [0, -262]]));
    });
  }
  function bridge(S, x, y, k, broken){
    S.g(x, y, k, function(){
      var i;
      if(!broken){ S.M(R(-320, -18, 640, 18)); } else {
        S.M(R(-320, -18, 250, 18)); S.M(R(150, -18, 170, 18));
        S.M(Pg([[-70, -18], [-20, 16], [-20, 34], [-70, 0]])); S.M(Pg([[150, -18], [100, 30], [100, 46], [150, 0]]));
        S.M(Pg([[-10, 70], [50, 52], [56, 68], [-4, 86]]));
      }
      for(i = -4; i <= 4; i++){ if(broken && i > -1 && i < 3) continue; S.M(R(i * 70 - 8, 0, 16, 90)); }
      for(i = 0; i < 9; i++){ var bx = -320 + i * 71; if(broken && bx > -70 && bx < 150) continue; S.L('M' + bx + ' -18L' + (bx + 35) + ' -80L' + (bx + 71) + ' -18', { o: .7 }); }
      if(!broken) S.L(Pl([[-320, -80], [320, -80]]), { o: .5 });
      waves(S, -380, 96, 760, 3, 5, 52, 20);
    });
  }
  function chip(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(R(-90, -90, 180, 180));
      S.L(R(-56, -56, 112, 112)); S.L(R(-30, -30, 60, 60), { o: .8 });
      for(var i = 0; i < 9; i++){ var p = -72 + i * 18; S.L(Pl([[p, -90], [p, -112]])); S.L(Pl([[p, 90], [p, 112]])); S.L(Pl([[-90, p], [-112, p]])); S.L(Pl([[90, p], [112, p]])); }
      S.L('M-56 -20H-30M56 20H30M-20 -56V-30M20 56V30M-56 20H-72M56 -20H72', { o: .7 });
    });
  }
  function wafer(S, x, y, r){
    S.M(C(x, y, r)); S.L(C(x, y, r * .94), { o: .6 });
    var step = r / 6, i, j;
    for(i = -5; i <= 5; i++) for(j = -5; j <= 5; j++){ if(Math.hypot(i, j) > 5.1) continue; S.L(R(x + i * step - step * .45, y + j * step - step * .45, step * .9, step * .9), { o: .6 }); }
  }
  function gear(S, x, y, r, n){
    n = n || 12; var a = [], i;
    for(i = 0; i < n; i++){ var t = i * Math.PI * 2 / n, w = Math.PI / n * .42; [[-w, r], [-w * .6, r * 1.2], [w * .6, r * 1.2], [w, r]].forEach(function(p){ a.push([x + Math.cos(t + p[0]) * p[1], y + Math.sin(t + p[0]) * p[1]]); }); }
    S.M(Pg(a)); S.L(C(x, y, r * .35)); S.L(C(x, y, r * .72), { o: .5 });
  }
  function chartAxes(S, x, y, w, h){ S.L(Pl([[x, y - h], [x, y], [x + w, y]])); for(var i = 1; i < 5; i++){ S.L(Pl([[x, y - h * i / 5], [x + w, y - h * i / 5]]), { o: .22, dash: '2 10' }); } }
  function line(S, x, y, w, h, pts, area){
    var a = pts.map(function(p, i){ return [x + w * i / (pts.length - 1), y - h * p]; });
    S.L(Pl(a), { w: 2 }); if(area) S.M(Pg([[x, y]].concat(a).concat([[x + w, y]])), { o: .5 });
    a.forEach(function(p, i){ if(i % 2 === 0) S.L(C(p[0], p[1], 4)); });
  }
  function bars(S, x, y, w, vals, hmax){
    var bw = w / vals.length;
    vals.forEach(function(v, i){ S.M(R(x + i * bw + bw * .12, y - hmax * v, bw * .76, hmax * v)); });
    S.L(Pl([[x, y], [x + w, y]]));
  }
  function coins(S, x, y, k, n){
    S.g(x, y, k, function(){ for(var i = 0; i < n; i++){ S.M(E(0, -i * 14, 54, 15)); S.L(Pl([[-54, -i * 14], [-54, -i * 14 + 14]]), { o: .0 }); S.L(E(0, -i * 14, 34, 8), { o: .55 }); } S.L(Pl([[-54, 0], [-54, -(n - 1) * 14]]), { o: 0 }); });
  }
  function ingot(S, x, y, k){ S.g(x, y, k, function(){ S.M('M-52 0Q-70 -26 -42 -40L42 -40Q70 -26 52 0Z'); S.L('M-30 -40Q0 -62 30 -40', { o: .8 }); S.L(Pl([[-36, -20], [36, -20]]), { o: .5 }); }); }
  function chest(S, x, y, k){ S.g(x, y, k, function(){ S.M(R(-60, -70, 120, 70)); S.M(R(-60, -86, 120, 18)); S.L(Pl([[-60, -34], [60, -34]]), { o: .6 }); S.L(Pl([[-20, -86], [-20, 0]]), { o: .6 }); S.L(Pl([[20, -86], [20, 0]]), { o: .6 }); S.L(R(-12, -50, 24, 20), { o: .9 }); }); }
  function furnace(S, x, y, k){
    S.g(x, y, k, function(){
      S.M('M-70 0Q-70 -110 0 -124Q70 -110 70 0Z'); S.L('M-24 0V-40a24 24 0 0 1 48 0V0', { o: .9 });
      S.M(R(-16, -190, 32, 76)); S.L('M-6 -196q-34 -40 12 -66t-10 -60', { o: .7 });
      S.L('M-12 -50q-10 -26 4 -40q4 18 14 8q6 12 -2 32', { o: .9 });
    });
  }
  function wheat(S, x, y, k, n){
    S.g(x, y, k, function(){ for(var i = 0; i < n; i++){ var xx = i * 26, h = 110 + (i % 3) * 22; S.L('M' + xx + ' 0Q' + (xx + 6) + ' ' + (-h / 2) + ' ' + (xx + 2) + ' ' + (-h)); for(var j = 0; j < 5; j++) S.L('M' + (xx + 2) + ' ' + (-h + j * 12) + 'l10 -10M' + (xx + 2) + ' ' + (-h + j * 12) + 'l-10 -10', { o: .8 }); } });
  }
  function crane(S, x, y, k){
    S.g(x, y, k, function(){
      S.L(Pl([[-40, 0], [-30, -300], [30, -300], [40, 0]])); S.L(Pl([[-36, -80], [34, -150], [-32, -220], [28, -290]]), { o: .6 });
      S.L(Pl([[-260, -300], [200, -300]])); S.M(R(-30, -318, 60, 18));
      S.L(Pl([[-210, -300], [-210, -230]]), { o: .8 }); S.M(R(-232, -230, 44, 28));
      S.L(Pl([[0, -300], [-260, -300]]));
    });
  }
  function gantry(S, x, y, k){
    S.g(x, y, k, function(){
      S.L(Pl([[-120, 0], [-120, -250], [120, -250], [120, 0]])); S.L(Pl([[-120, -250], [-260, -190]])); S.L(Pl([[-120, -250], [-90, -270], [260, -270], [260, -250], [120, -250]]));
      S.L(Pl([[-120, -170], [120, -170]]), { o: .6 }); S.L(Pl([[-120, -90], [120, -90]]), { o: .5 });
      S.M(R(150, -250, 54, 34)); S.L(Pl([[177, -250], [177, -270]]));
    });
  }
  function containerShip(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(Pg([[-300, 0], [310, 0], [350, -54], [-300, -54]]));
      S.M(R(210, -170, 64, 116)); S.L(R(218, -156, 48, 12), { o: .8 }); S.L(R(218, -132, 48, 12), { o: .8 });
      var cols = ['', ''], i, j; cols = null;
      for(i = 0; i < 8; i++) for(j = 0; j < (i % 3) + 2; j++){ S.M(R(-280 + i * 62, -54 - (j + 1) * 30, 58, 28)); S.L(Pl([[-280 + i * 62 + 14, -54 - (j + 1) * 30 + 4], [-280 + i * 62 + 14, -54 - j * 30 - 4]]), { o: .55 }); S.L(Pl([[-280 + i * 62 + 29, -54 - (j + 1) * 30 + 4], [-280 + i * 62 + 29, -54 - j * 30 - 4]]), { o: .55 }); }
      waves(S, -360, 22, 760, 3, 6, 56, 22);
    });
  }
  function route(S, pts){
    S.L('M' + pts[0][0] + ' ' + pts[0][1] + pts.slice(1).map(function(p, i){ return 'Q' + p[2] + ' ' + p[3] + ' ' + p[0] + ' ' + p[1]; }).join(''), { dash: '5 11', o: .8 });
    pts.forEach(function(p){ S.M(C(p[0], p[1], 9)); S.L(C(p[0], p[1], 18), { o: .5 }); });
  }
  function ballot(S, x, y, k){
    S.g(x, y, k, function(){ S.M(R(-80, -110, 160, 110)); S.L(Pl([[-40, -110], [40, -110]]), { o: .0 }); S.M(R(-84, -122, 168, 14)); S.L(Pl([[-36, -114], [36, -114]]), { w: 3 }); S.M(Pg([[-26, -150], [26, -150], [30, -118], [-22, -118]])); S.L(Pl([[-14, -140], [14, -140]]), { o: .6 }); S.L(R(-50, -80, 100, 50), { o: .6 }); });
  }
  function arrows(S, x, y, k){
    S.g(x, y, k, function(){
      [-34, 0, 34].forEach(function(o, i){
        S.L(Pl([[-330, 80 + o * .35], [250, -90 + o * .1 - i * 6]]), { w: 2 });
        S.M(Pg([[250, -90 + o * .1 - i * 6], [214, -70 + o * .1 - i * 6], [218, -110 + o * .1 - i * 6]]));
        S.L(Pl([[-330, 80 + o * .35], [-300, 62 + o * .35], [-292, 80 + o * .35], [-322, 98 + o * .35]]), { o: .8 });
      });
      S.L(Pl([[-200, 60], [-200, 20]]), { o: 0 });
    });
  }
  function pyramid(S, x, y, rows, w0, h, inverted){
    for(var i = 0; i < rows; i++){
      var t = inverted ? 1 - i / (rows - 1) * .72 : .28 + i / (rows - 1) * .72, w = w0 * t, yy = y - (i + 1) * h;
      S.M(R(x - w / 2, yy, w - 3, h - 3));
    }
    S.L(Pl([[x, y], [x, y - rows * h - 14]]), { o: .5 });
  }
  function stones(S, x1, y1, x2, y2, n){
    for(var i = 0; i < n; i++){ var t = i / (n - 1), px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t + Math.sin(t * 6) * 10; S.M(E(px, py, 34 + (i % 3) * 8, 14 + (i % 2) * 4)); S.L(E(px, py, 18, 6), { o: .45 }); }
  }
  function hull(S, x, y, k){
    S.g(x, y, k, function(){
      S.M('M-340 0Q-330 70 -250 80L250 80Q330 70 360 -20L-340 -20Z');
      for(var i = -6; i <= 6; i++) S.L(Pl([[i * 50, -20], [i * 50 + (i > 0 ? 6 : -6), 76]]), { o: .45 });
      S.L(Pl([[-340, 30], [350, 30]]), { o: .5 });
    });
  }
  function gunboat(S, x, y, k){
    S.g(x, y, k, function(){
      S.M(Pg([[-150, 0], [140, 0], [110, 34], [-120, 34]])); S.M(R(-20, -50, 90, 50)); S.M(R(40, -94, 22, 44));
      S.L(Pl([[-100, 0], [-100, -120]])); S.L(Pl([[-100, -120], [-40, -34]]), { o: .6 }); S.L(Pl([[-100, -120], [-150, -30]]), { o: .6 });
      S.L('M50 -100q30 -34 6 -60t28 -50', { o: .6 });
    });
  }
  function silverNodes(S, x, y){ S.L(C(x, y, 5)); }

  /* ---------- escenas ---------- */
  var SC = {};
  SC.j1 = function(){ var S = Scene(1200);
    sun(S, 1290, 300, 92, true); mountain(S, 1020, 724, 600, 320); castle(S, 700, 724, 1.05);
    waves(S, 540, 738, 1060, 5, 10, 90, 26); kurofune(S, 1260, 724, 1.12);
    return S; };
  SC.j2 = function(){ var S = Scene(1150);
    factory(S, 940, 724, 1.25); train(S, 1370, 724, 1.2); gear(S, 1480, 330, 78); gear(S, 1368, 270, 46, 10);
    S.L(Pl([[560, 728], [1580, 728]]), { o: .7 });
    return S; };
  SC.j3 = function(){ var S = Scene(1150);
    mountain(S, 1370, 640, 480, 230); skyline(S, 700, 640, 1.2, 11, 12); shinkansen(S, 1110, 688, 1.05);
    chartAxes(S, 1090, 400, 440, 250); line(S, 1090, 400, 440, 250, [.05, .12, .25, .38, .55, .7, .86, .98], true);
    return S; };
  SC.j4 = function(){ var S = Scene(1150);
    chartAxes(S, 700, 690, 820, 440); line(S, 700, 690, 820, 440, [.08, .2, .4, .66, .98, .5, .2, .16, .15, .14, .15, .13], true);
    coins(S, 1420, 690, 1, 4); coins(S, 1330, 690, .8, 2);
    skyline(S, 940, 690, .8, 5, 6);
    return S; };
  SC.j5 = function(){ var S = Scene(1150);
    arrows(S, 1130, 440, 1.2); chip(S, 1410, 640, 1.15); S.g(760, 260, 1, function(){ S.M(C(0, 0, 84)); S.L(C(0, 0, 66), { o: .7 }); S.L(Pl([[-28, -30], [0, 0], [28, -30]])); S.L(Pl([[0, 0], [0, 34]])); S.L(Pl([[-24, 8], [24, 8]])); S.L(Pl([[-24, 22], [24, 22]])); });
    waves(S, 560, 760, 1040, 3, 8, 100, 28);
    return S; };
  SC.c1 = function(){ var S = Scene(1200);
    waves(S, 540, 738, 1060, 5, 10, 92, 26); junk(S, 1050, 724, 1.3); gunboat(S, 1480, 586, .7);
    chest(S, 760, 724, 1); chest(S, 836, 724, .9); chest(S, 798, 650, .9); ingot(S, 1190, 826, .9); ingot(S, 1290, 836, .9);
    sun(S, 1380, 230, 70, true);
    return S; };
  SC.c2 = function(){ var S = Scene(1150);
    sun(S, 1100, 300, 70, true); gate(S, 1100, 724, 1.4);
    S.L(Pl([[540, 724], [1580, 724]]), { o: .7 });
    S.L(Pl([[1380, 724], [1380, 330]])); S.M(Pg([[1380, 330], [1470, 352], [1380, 380]]));
    S.L(Pl([[780, 724], [780, 360]])); S.M(Pg([[780, 360], [690, 382], [780, 410]]));
    S.L('M560 600L700 560L820 610L960 520', { o: .0 });
    return S; };
  SC.c3 = function(){ var S = Scene(1150);
    furnace(S, 880, 724, 1.15); furnace(S, 1100, 724, 1.15); furnace(S, 1320, 724, 1.15);
    wheat(S, 620, 724, 1, 6); gear(S, 1510, 360, 70);
    S.L(Pl([[560, 726], [1580, 726]]), { o: .7 });
    return S; };
  SC.c4 = function(){ var S = Scene(1150);
    skyline(S, 940, 640, 1.25, 23, 11); crane(S, 1380, 640, .8);
    waves(S, 540, 690, 1060, 5, 9, 86, 24); stones(S, 700, 790, 1260, 700, 8);
    return S; };
  SC.c5 = function(){ var S = Scene(1150);
    containerShip(S, 1000, 700, 1.3); gantry(S, 1480, 700, 1.1); chip(S, 1260, 260, .75);
    route(S, [[640, 420], [900, 300, 760, 270], [1160, 360, 1030, 260]]);
    return S; };
  SC.k1 = function(){ var S = Scene(1150);
    gate(S, 1020, 724, 1.4); waves(S, 540, 744, 1060, 4, 9, 90, 24); gunboat(S, 1480, 710, .85);
    S.L(Pl([[540, 360], [1580, 360]]), { dash: '10 12', w: 2 }); S.M(C(540, 360, 8)); S.M(C(1580, 360, 8));
    return S; };
  SC.k2 = function(){ var S = Scene(1150);
    bridge(S, 1000, 700, 1.15, true); factory(S, 1500, 724, .62);
    S.M(Pg([[640, 724], [700, 690], [740, 724]])); S.M(Pg([[720, 724], [790, 700], [830, 724]]));
    return S; };
  SC.k3 = function(){ var S = Scene(1150);
    hull(S, 1020, 640, .9); crane(S, 700, 700, 1.1); crane(S, 1380, 700, 1.0); bars(S, 1450, 800, 120, [.2, .35, .5, .7, .9], 240);
    S.L(Pl([[540, 724], [1580, 724]]), { o: .7 });
    return S; };
  SC.k4 = function(){ var S = Scene(1150);
    ballot(S, 920, 724, 1.6); chartAxes(S, 1180, 700, 380, 300); line(S, 1180, 700, 380, 300, [.7, .8, .9, .95, .3, .12, .2, .45, .6], true); coins(S, 1060, 724, .8, 5);
    return S; };
  SC.k5 = function(){ var S = Scene(1150);
    wafer(S, 960, 420, 170); skyline(S, 1180, 724, 1, 31, 8); tower(S, 1010, 724, 1);
    pyramid(S, 1500, 780, 9, 220, 26, true);
    return S; };

  /* ---------- dibujo ---------- */
  var uid = 0;
  function el(n, a, p){ var e = document.createElementNS(NS, n); for(var k in a) e.setAttribute(k, a[k]); if(p) p.appendChild(e); return e; }
  function fill(g, items){
    items.forEach(function(it){
      var p = el('path', { d: it.d }, g);
      if(it.t) p.setAttribute('transform', it.t);
      if(it.a.o != null) p.setAttribute('opacity', it.a.o);
      if(it.a.dash) p.setAttribute('stroke-dasharray', it.a.dash);
      if(it.a.w) p.setAttribute('stroke-width', it.a.w);
    });
  }

  /* monta una escena en un <svg>; devuelve {svg, set(p), light(x,y), el} */
  function mount(svg, key, opt){
    opt = opt || {};
    var S = typeof key === 'string' ? SC[key]() : key, id = 'tl' + (++uid);
    svg.textContent = '';
    svg.setAttribute('viewBox', '0 0 1600 900'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.classList.add('tl-svg'); svg.setAttribute('aria-hidden', 'true');
    var defs = el('defs', {}, svg);
    var pat = el('pattern', { id: id + 'h', width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(38)' }, defs);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 9, 'class': 'tl-hatch' }, pat);
    var gm = el('g', { id: id + 'm' }, defs); fill(gm, S.m);
    var gl = el('g', { id: id + 'l', fill: 'none' }, defs); fill(gl, S.l);
    var gg = el('g', { id: id + 'g' }, defs); fill(gg, S.m);
    if(opt.extra) opt.extra(S, defs, id);
    /* máscara del tallado: se talla de izquierda a derecha */
    var mk = el('mask', { id: id + 'k', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1600, height: 900 }, defs);
    var lg = el('linearGradient', { id: id + 'w', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    var s1 = el('stop', { offset: 0, 'stop-color': '#fff' }, lg), s2 = el('stop', { offset: 0, 'stop-color': '#fff' }, lg), s3 = el('stop', { offset: 0, 'stop-color': '#000' }, lg);
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#' + id + 'w)' }, mk);
    var wrap = el('g', { 'class': 'tl-wrap', mask: 'url(#' + id + 'k)' }, svg);
    var sh = el('g', { 'class': 'tl-sh' }, wrap), hl = el('g', { 'class': 'tl-hl' }, wrap), fc = el('g', { 'class': 'tl-fc' }, wrap);
    [sh, hl].forEach(function(g, i){ var c = el('g', { 'class': i ? 'tl-hlc' : 'tl-shc' }, g); el('use', { href: '#' + id + 'm' }, c); el('use', { href: '#' + id + 'l' }, c); });
    el('use', { href: '#' + id + 'm', 'class': 'tl-face' }, fc);
    el('use', { href: '#' + id + 'g', 'class': 'tl-hatchfill', fill: 'url(#' + id + 'h)' }, fc);
    el('use', { href: '#' + id + 'l', 'class': 'tl-line' }, fc);
    var chisel = el('rect', { 'class': 'tl-chisel', x: 0, y: 0, width: 3, height: 900, opacity: 0 }, svg);
    var api = {
      svg: svg, fx: S.fx, scene: S,
      /* p de 0 a 1: cuánto está tallado (0 = piedra lisa) */
      set: function(p){
        var a = -0.14 + p * 1.28, b = a + .14;
        s1.setAttribute('offset', Math.max(0, Math.min(1, a))); s2.setAttribute('offset', Math.max(0, Math.min(1, a))); s3.setAttribute('offset', Math.max(0, Math.min(1, b)));
        chisel.setAttribute('x', Math.max(0, Math.min(1600, b * 1600 - 6)));
        chisel.setAttribute('opacity', p <= .02 || p >= .995 ? 0 : .3);
      }
    };
    api.set(opt.done ? 1 : 0);
    return api;
  }

  /* encuadre: en pantallas altas se recorta alrededor del punto de interés de la escena */
  function fit(svg, fx, z){
    var r = svg.getBoundingClientRect(); if(!r.width || !r.height) return;
    z = z || 1;
    if(r.width / r.height < .8){ /* pantalla alta: la escena entera arriba, la frase abajo */
      var vw0 = 1060, vh0 = vw0 * r.height / r.width, x0 = Math.max(0, Math.min(1600 - vw0, (fx || 1150) - vw0 / 2));
      svg.setAttribute('viewBox', f(x0) + ' ' + f(500 - .4 * vh0) + ' ' + vw0 + ' ' + f(vh0)); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); return;
    }
    var asp = r.width / r.height, vh = 900 / z, vw = vh * asp;
    if(vw > 1600){ vw = 1600; vh = vw / asp; }
    var x = Math.max(0, Math.min(1600 - vw, (fx || 1150) - vw / 2)), y = Math.max(0, Math.min(900 - vh, 470 - vh / 2));
    svg.setAttribute('viewBox', f(x) + ' ' + f(y) + ' ' + f(vw) + ' ' + f(vh)); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  }

  /* la luz sigue al cursor: x, y de -1 a 1 */
  function light(root, x, y){ root.style.setProperty('--lx', x.toFixed(3)); root.style.setProperty('--ly', y.toFixed(3)); }

  window.Tallado = { scenes: SC, mount: mount, fit: fit, light: light, Scene: Scene, prims: { R: R, Pg: Pg, Pl: Pl, C: C, E: E, waves: waves, sun: sun } };
})();
