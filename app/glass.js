/* AnabTech · visual de vidro (cenários, aparência e conversão de cores)
   Usado pelos dois apps. Não muda nenhuma função: só a aparência.
   - Aparência guardada no aparelho: modo (vidro, papel, classico) e cenário.
   - No modo vidro (escuro), as cores fixas de tema claro são convertidas na hora, lendo as próprias regras de estilo da página.
     Assim vale também para páginas de aluno publicadas antes desta versão. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, KEY = 'anab.gl';
  var CENAS = [['montanhas', 'Montanhas'], ['por-do-sol', 'Pôr do sol'], ['noite', 'Noite'], ['neve', 'Neve'], ['praia', 'Praia'], ['aurora', 'Aurora'], ['cidade', 'Cidade à noite'], ['deserto', 'Deserto'], ['floresta', 'Floresta'], ['oceano', 'Oceano']];
  /* 2.22: luz em 3D (WebGL) atrás do vidro. 2.23: fundo e cor separados.
     O fundo é a luz ou uma paisagem; a cor vale para qualquer fundo ("Do fundo" usa a cor do próprio fundo).
     [id, nome, cor da luz, cor da névoa, metálico] */
  var CORES = [
    ['branco', 'Branco', [0.93, 0.94, 0.96], [0.09, 0.09, 0.1]],
    ['verde', 'Verde', [0.78, 1, 0.24], [0.08, 0.2, 0.22]],
    ['indigo', 'Índigo', [0.56, 0.64, 1], [0.26, 0.14, 0.5]],
    ['ambar', 'Âmbar', [1, 0.66, 0.36], [0.52, 0.14, 0.28]],
    ['gelo', 'Gelo', [0.8, 0.9, 1], [0.2, 0.3, 0.44]],
    ['turquesa', 'Turquesa', [0.36, 0.9, 0.84], [0.06, 0.22, 0.48]],
    ['grafite', 'Grafite', [0.72, 0.74, 0.78], [0.16, 0.17, 0.19]],
    ['rose', 'Rosé', [1, 0.7, 0.76], [0.4, 0.18, 0.26]],
    ['rubi', 'Rubi', [0.95, 0.22, 0.22], [0.36, 0.04, 0.08]],
    ['ouro', 'Ouro', [1, 0.8, 0.42], [0.3, 0.2, 0.07], 1],
    ['prata', 'Prata', [0.8, 0.88, 1], [0.17, 0.24, 0.36], 1],
    ['onix', 'Ônix', [0.6, 0.6, 0.64], [0.012, 0.012, 0.016], 1]
  ];
  function corDe(k) { for (var i = 0; i < CORES.length; i++) if (CORES[i][0] === k) return CORES[i]; return null; }
  function corLuz() { return corDe(ST.k) || CORES[0]; }
  var ANTIGAS = { luz: 'auto', noite: 'indigo', sol: 'ambar', neve: 'gelo', praia: 'turquesa', marfim: 'ouro' };
  var OPC = [['tx', 'Texto maior', 'Aumenta as letras do app'], ['rm', 'Reduzir movimento', 'A luz fica parada e os efeitos somem'], ['lv', 'Modo leve', 'Sem 3D e com menos desfoque: mais rápido e gasta menos bateria'], ['ct', 'Mais contraste', 'Vidro mais escuro atrás do texto'], ['inc', 'Mover a luz ao inclinar', 'A luz acompanha o celular quando você o inclina']];
  var MODOS = [['vidro', 'Vidro escuro'], ['papel', 'Vidro claro'], ['classico', 'Clássico']];
  var base = (function () { var s = D.currentScript && D.currentScript.src || ''; return s ? s.replace(/[^/]*$/, '') : './'; })();
  /* 2.28: fundos vivos (fundos.js). [id, nome, claro] · 'v-' na frente do id guardado. O Feixe ocupa o lugar da antiga Luz em 3D */
  var VIVOS = [['v-feixe', 'Feixe', 0], ['v-seda', 'Seda', 0], ['v-aurora', 'Aurora', 0], ['v-oceano', 'Oceano', 0], ['v-dunas', 'Dunas', 0], ['v-orbita', 'Órbita', 0], ['v-magma', 'Magma', 0], ['v-floresta', 'Neblina', 0], ['v-cidade', 'Cidade', 0], ['v-velocidade', 'Velocidade', 0], ['v-cromo', 'Cromo', 0], ['v-nuvens', 'Nuvens', 1], ['v-porcelana', 'Porcelana', 1]];
  function vivoDe(id) { for (var i = 0; i < VIVOS.length; i++) if (VIVOS[i][0] === id) return VIVOS[i]; return null; }
  var FIXO = D.documentElement.getAttribute('data-gl-fixo');
  function ler() { if (FIXO) { var fp = FIXO.split(' '); return { m: fp[0] || 'vidro', c: fp[1] === 'luz' ? 'v-feixe' : fp[1] || 'montanhas', k: fp[2] || 'auto' }; } var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} if (!MODOS.some(function (m) { return m[0] === o.m; })) o.m = 'vidro'; if (o.v !== 3) { if (o.v !== 2) { if (o.m !== 'classico') o.c = 'l-luz'; } if (/^l-/.test(o.c || '')) { var id = o.c.slice(2); o.k = ANTIGAS[id] || id; if (id === 'marfim' && o.m === 'vidro') o.m = 'papel'; o.c = 'luz'; } if (o.a === 'marca' && (!o.k || o.k === 'auto')) o.k = 'verde'; o.v = 3; o.mig = 1; } if (o.v === 3 && !o.vv) { if (!o.c || o.c === 'luz') o.c = o.m === 'papel' ? 'v-porcelana' : 'v-feixe'; o.vv = 1; o.mig = 1; } if (!vivoDe(o.c) && !CENAS.some(function (c) { return c[0] === o.c; })) o.c = o.m === 'papel' ? 'v-porcelana' : 'v-feixe'; if (o.k !== 'auto' && !corDe(o.k)) o.k = 'auto'; delete o.a; OPC.forEach(function (p) { o[p[0]] = !!o[p[0]]; }); return o; }
  function gravar() { if (FIXO) return; try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  var ST = ler();
  if (ST.mig) { delete ST.mig; gravar(); }
  var reduz = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- classes no <html> ---------- */
  function aplicar() {
    var on = ST.m !== 'classico';
    H.classList.toggle('gl', on); H.classList.toggle('gl-vidro', ST.m === 'vidro'); H.classList.toggle('gl-papel', ST.m === 'papel');
    CENAS.forEach(function (c) { H.classList.toggle('cn-' + c[0], on && c[0] === ST.c); });
    var eLuz = !!vivoDe(ST.c), kEf = (ST.k === 'auto' && eLuz) ? 'branco' : ST.k, CK = corDe(kEf); H.classList.toggle('gl-vivo', on && eLuz); H.classList.toggle('gl-luz', on && eLuz); VIVOS.forEach(function (c) { H.classList.toggle('cn-' + c[0], on && c[0] === ST.c); });
    CORES.forEach(function (c) { H.classList.toggle('ck-' + c[0], on && c[0] === kEf); }); H.classList.toggle('gl-metal', on && !!(CK && CK[4]));
    H.classList.toggle('gl-tx', !!ST.tx); H.classList.toggle('gl-ct', on && !!ST.ct); H.classList.toggle('gl-rm', !!ST.rm);
    var fraco = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
    H.classList.toggle('gl-leve', !!fraco || !!ST.lv);
    inclinacao();
    var tc = D.querySelector('meta[name=theme-color]'); if (tc) { if (!tc.dataset.gl0) tc.dataset.gl0 = tc.content; tc.content = ST.m === 'vidro' ? '#0b0c0e' : ST.m === 'papel' ? '#eef0ec' : tc.dataset.gl0; }
    fundo(); converter();
  }

  /* ---------- fundo com o cenário ---------- */
  var bg = null;
  function fundo() {
    if (!D.body) return;
    if (ST.m === 'classico') { LZ.desligar(); if (bg) { bg.remove(); bg = null; } return; }
    if (!bg) { bg = D.createElement('div'); bg.id = 'glbg'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = '<div class="glbg-fx"></div><div class="glbg-s"></div>'; D.body.insertBefore(bg, D.body.firstChild); }
    if (vivoDe(ST.c)) { [].forEach.call(bg.querySelectorAll('.glbg-i'), function (x) { x.remove(); }); var fx0 = bg.querySelector('.glbg-fx'); fx0.className = 'glbg-fx'; fx0.innerHTML = ''; LZ.ligar(bg, ST.c); return; }
    LZ.desligar();
    var at = bg.querySelector('.glbg-i.on'); if (at && at.dataset.c === ST.c) return;
    var el = D.createElement('div'); el.className = 'glbg-i'; el.dataset.c = ST.c; bg.insertBefore(el, bg.firstChild);
    var url = base + 'cenas/' + ST.c + '.jpg', im = new Image();
    var mostrar = function () { el.style.backgroundImage = 'url("' + url + '")'; requestAnimationFrame(function () { el.classList.add('on'); [].forEach.call(bg.querySelectorAll('.glbg-i'), function (x) { if (x !== el) { x.classList.remove('on'); setTimeout(function () { x.remove(); }, 1800); } }); }); };
    im.onload = mostrar; im.onerror = function () { el.classList.add('on', 'sem'); }; im.src = url;
    var fx = bg.querySelector('.glbg-fx'); fx.className = 'glbg-fx'; fx.innerHTML = '';
    if (reduz.matches) return;
    if (ST.c === 'neve') { var s = '', r = 7, rnd = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (var i = 0; i < 36; i++) { var z = 2 + rnd() * 4; s += '<i style="left:' + (rnd() * 100).toFixed(1) + '%;width:' + z.toFixed(1) + 'px;height:' + z.toFixed(1) + 'px;opacity:' + (0.35 + rnd() * 0.5).toFixed(2) + ';animation-duration:' + (9 + rnd() * 10).toFixed(1) + 's;animation-delay:-' + (rnd() * 18).toFixed(1) + 's;--dx:' + Math.round(-40 + rnd() * 80) + 'px"></i>'; } fx.classList.add('neve'); fx.innerHTML = s; }
    else if (ST.c === 'aurora') fx.classList.add('aurora');
  }

  /* ---------- luz em 3D (WebGL) ----------
     Desenhada em resolução baixa (fica atrás do vidro desfocado) e só quando há motivo: ao abrir, ao tocar, num recorde,
     ao trocar de tema. No celular ela para no resto do tempo, para o vidro não ser redesenhado à toa; no computador
     respira devagar, a 30 quadros por segundo. Com Reduzir movimento ou Modo leve, fica parada. */
  var LZ = (function () {
    /* 2.28: desenha a cena de fundos.js. No computador ela se move o tempo todo, a 30 quadros por segundo; no celular e no tablet
       se move ao abrir, ao tocar, num recorde e ao trocar de tema, e vai parando devagar (o vidro não é redesenhado à toa). */
    var cv = null, ve = null, F = null, at = null, raf = 0, vivo = 0, ult = 0, tp = 14, esc = 1, soma = 0, nq = 0, c1 = null, en = 0.55, enAlvo = 0.55, burst = 0, toq = null, anel = null, inc = 0, mx = 0, my = 0, ax = 0, ay = 0, pend = null;
    var pc = window.matchMedia ? matchMedia('(hover:hover) and (pointer:fine)') : { matches: false };
    function parado() { return reduz.matches || ST.rm || H.classList.contains('gl-leve'); }
    function carrega(fim) { if (window.AnabFundos) return fim(); if (pend) return pend.push(fim); pend = [fim]; var e = D.createElement('script'); e.src = base + 'fundos.js?v=1'; e.onload = function () { var L = pend; pend = null; L.forEach(function (f) { f(); }); }; e.onerror = function () { pend = null; var b2 = D.getElementById('glbg'); if (b2) b2.classList.add('sem-gl'); }; D.head.appendChild(e); }
    function preparar(bg) {
      if (!cv) { cv = D.createElement('canvas'); cv.className = 'glbg-gl'; cv.setAttribute('aria-hidden', 'true'); F = window.AnabFundos.motor(cv); if (!F.ok) { cv = null; F = null; return false; } ve = D.createElement('canvas'); ve.className = 'glbg-ve'; ve.setAttribute('aria-hidden', 'true'); }
      if (cv.parentNode !== bg) { bg.insertBefore(ve, bg.firstChild); bg.insertBefore(cv, bg.firstChild); }
      return true;
    }
    function pinta(seg) {
      var agora = performance.now(), st = parado(), dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, A = innerHeight;
      var k = Math.min(dpr * (pc.matches ? 0.8 : 0.9), Math.sqrt((pc.matches ? 9e5 : 5.2e5) * esc / Math.max(1, W * A)));
      var L = corLuz(), tm = window.AnabFundos.tema(at) || {}, qr = ST.k !== 'auto' && ST.k !== 'branco' && tm.neutro ? 1 : 0;
      var alvo = qr ? L[2] : [1, 1, 1], f = st || !c1 ? 1 : 0.1; if (!c1) c1 = [1, 1, 1, 0];
      for (var i = 0; i < 3; i++) c1[i] += (alvo[i] - c1[i]) * f; c1[3] += (qr * 0.86 - c1[3]) * f; en += (enAlvo - en) * (st ? 1 : 0.05);
      mx += (ax - mx) * 0.05; my += (ay - my) * 0.05;
      var pa = !st && toq ? Math.max(0, 1 - (agora - toq.at) / 900) : 0, rw = !st && anel ? (agora - anel.at) / 1300 : -1; if (rw > 1) rw = -1;
      var b = !st && burst ? Math.max(0, 1 - (agora - burst) / 1600) : 0;
      return F.pinta(Math.max(2, Math.round(W * k)), Math.max(2, Math.round(A * k)), st ? 14 : tp, { mx: mx + inc * 1.4, my: my, cor: c1.slice(0, 3), ck: c1[3], px: toq ? toq.x : 0.5, py: toq ? toq.y : 0.2, pa: pa * pa, rx: anel ? anel.x : 0.5, ry: anel ? anel.y : 0.2, rw: rw, en: en + b * 1.2 });
    }
    function quadro() {
      raf = 0; if (!F || !cv || !cv.parentNode) return;
      var agora = performance.now(), st = parado(), seg = pc.matches && !st, bgm = D.getElementById('glbg'), mov = bgm && bgm.classList.contains('mov');
      if (!D.hidden && !mov && (agora - ult >= 31 || st)) {
        var d = Math.min(80, agora - ult); ult = agora; tp += d / 1000 * (seg ? 1 : Math.max(0, Math.min(1, (vivo - agora) / 1400)));
        if (d < 79) { soma += d; if (++nq === 24) { if (soma / nq > 46 && esc > 0.3) esc *= 0.75; soma = nq = 0; } }
        if (!pinta()) { if (bgm) bgm.classList.add('sem-gl'); return; }
      }
      if (!st && !D.hidden && (seg || agora < vivo)) raf = requestAnimationFrame(quadro);
    }
    function acordar(ms) { vivo = Math.max(vivo, performance.now() + (ms || 1500)); if (!raf && cv && cv.parentNode) raf = requestAnimationFrame(quadro); }
    function desligar() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv && cv.parentNode) { cv.remove(); ve.remove(); } }
    function vidro(id) { var x = window.AnabFundos.tema(id); if (!x) return; var y = H.style; y.setProperty('--v-f', x.fundo); y.setProperty('--v-s', x.sup); y.setProperty('--v-a', x.alta); y.setProperty('--v-veu', String(x.veu)); y.setProperty('--v-vid', String(x.vid)); }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) acordar(600); });
    window.addEventListener('resize', function () { acordar(300); });
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { ax = e.clientX / Math.max(1, innerWidth) * 2 - 1; ay = 1 - e.clientY / Math.max(1, innerHeight) * 2; } }, { passive: true });
    if (pc.addEventListener) pc.addEventListener('change', function () { acordar(300); });
    return {
      ligar: function (bg, id) { id = id.replace(/^v-/, ''); bg.style.setProperty('--v-mini', 'url("' + base + 'cenas/vivos/' + id + '.webp")'); carrega(function () {
        if (!vivoDe(ST.c)) return; vidro(id); var ok = preparar(bg); bg.classList.toggle('sem-gl', !ok); if (!ok) return; if (at === id) return acordar(2600);
        if (at && !parado()) { pinta(); try { ve.width = cv.width; ve.height = cv.height; ve.getContext('2d').drawImage(cv, 0, 0); ve.getAnimations().forEach(function (a) { a.cancel(); }); ve.animate([{ opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' }, { opacity: 0, transform: 'scale(1.05)', filter: 'blur(16px)' }], { duration: 1000, easing: 'cubic-bezier(.3,0,.2,1)' }); } catch (e) {} }
        at = F.cena(id); acordar(5200); }); },
      desligar: desligar, acordar: acordar,
      toque: function (x, y) { toq = { x: x, y: y, at: performance.now() }; acordar(1600); },
      recorde: function (x, y) { var a = performance.now(); burst = a; anel = { x: x, y: y, at: a }; acordar(2600); },
      energia: function (p) { p = Math.max(0, Math.min(1, p)); if (Math.abs(p - enAlvo) < 0.02) return; enAlvo = p; acordar(1800); },
      inclinar: function (x) { if (Math.abs(x - inc) < 0.01) return; inc = x; acordar(260); }
    };
  })();
  /* toque: a luz acende por baixo do vidro onde o dedo encosta */
  D.addEventListener('pointerdown', function (e) { if (!H.classList.contains('gl-luz')) return; LZ.toque(e.clientX / Math.max(1, innerWidth), 1 - e.clientY / Math.max(1, innerHeight)); }, { passive: true, capture: true });
  /* recorde: quando o aviso de recorde aparece, sai uma onda de luz dele e o celular vibra de leve */
  function vigiarRecorde() {
    try { new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) for (var j = 0; j < L[i].addedNodes.length; j++) { var n = L[i].addedNodes[j]; if (n.nodeType === 1 && n.classList && n.classList.contains('prt')) { setTimeout(function () { var r = n.getBoundingClientRect(); LZ.recorde((r.left + r.width / 2) / Math.max(1, innerWidth), 1 - (r.top + r.height / 2) / Math.max(1, innerHeight)); }, 60); if (navigator.vibrate && !ST.rm) { try { navigator.vibrate([18, 40, 28]); } catch (x) {} } return; } } }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  }
  /* inclinar o celular: a luz acompanha (opção na Aparência) */
  var incLig = false;
  function aoInclinar(e) { if (e.gamma == null) return; LZ.inclinar(Math.max(-1, Math.min(1, e.gamma / 35))); }
  function inclinacao() { var q = !!ST.inc && ST.m !== 'classico' && !ST.rm; if (q && !incLig) { window.addEventListener('deviceorientation', aoInclinar, { passive: true }); incLig = true; } else if (!q && incLig) { window.removeEventListener('deviceorientation', aoInclinar); incLig = false; LZ.inclinar(0); } }
  /* barra de abas líquida: o destaque escorrega de uma aba para a outra */
  function abaLiquida() {
    var bar = D.querySelector('#app .tabbar') || D.querySelector('nav.tabbar .tabbar-in'); if (!bar) return;
    var at = null;
    if (bar.classList.contains('tabbar')) { var rr = D.querySelector('#app input[name=tab]:checked'); if (rr) at = bar.querySelector('label[for="' + rr.id + '"]'); }
    else at = bar.querySelector('.tab.on');
    var ind = null; for (var i = 0; i < bar.children.length; i++) if (bar.children[i].classList.contains('gl-tbi')) { ind = bar.children[i]; break; }
    if (!ind) { ind = D.createElement('i'); ind.className = 'gl-tbi'; ind.setAttribute('aria-hidden', 'true'); bar.insertBefore(ind, bar.firstChild); }
    H.classList.add('gl-tbi-on');
    if (!at || at.offsetParent === null) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1'; ind.style.width = at.offsetWidth + 'px'; ind.style.height = at.offsetHeight + 'px'; ind.style.transform = 'translate(' + at.offsetLeft + 'px,' + at.offsetTop + 'px)';
    if (!ind.classList.contains('pr')) requestAnimationFrame(function () { ind.classList.add('pr'); });
  }
  var tAba = 0; function abaJa() { clearTimeout(tAba); tAba = setTimeout(abaLiquida, 30); }
  D.addEventListener('change', abaJa, true); D.addEventListener('click', abaJa, true); window.addEventListener('resize', abaJa); window.addEventListener('hashchange', abaJa);

  /* ---------- conversão das cores fixas (só no vidro escuro) ---------- */
  var RX = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)|#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;
  function cor(m) {
    var r, g, b, a = 1;
    if (m[5]) { var h = m[5]; if (h.length < 6) h = h.split('').map(function (c) { return c + c; }).join(''); r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); if (h.length === 8) a = parseInt(h.slice(6, 8), 16) / 255; }
    else { r = +m[1]; g = +m[2]; b = +m[3]; if (m[4] != null) a = /%$/.test(m[4]) ? parseFloat(m[4]) / 100 : +m[4]; }
    var mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2, d = mx - mn, s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), hh = 0;
    if (d) { var R = r / 255, G = g / 255, B = b / 255; hh = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; hh = (hh * 60 + 360) % 360; }
    return { r: r, g: g, b: b, a: a, h: hh, s: s, l: l };
  }
  function hsl(h, s, l, a) { return 'hsla(' + Math.round(h) + ',' + Math.round(Math.min(1, s) * 100) + '%,' + Math.round(l * 100) + '%,' + a + ')'; }
  var ehLima = function (c) { return c.r > 180 && c.g > 235 && c.b < 110; };
  /* 2.23: cores fixas viram só três famílias, para cada fundo ficar com uma paleta enxuta:
     verdes e limas viram a cor de destaque, laranjas, amarelos e vermelhos viram um único tom de alerta e
     azuis, roxos e cianos viram neutros (branco translúcido). */
  function fam(c) { var h = c.h; if (h >= 62 && h < 170) return 'ac'; if (h < 58 || h >= 328) return 'al'; return 'ne'; }
  var FB = { ac: 'rgba(var(--acr),.14)', al: 'rgba(255,159,138,.14)', ne: 'rgba(255,255,255,.07)' }, FT = { ac: 'rgb(var(--acr))', al: '#ffb3a1', ne: 'var(--ink-2)' }, FD = { ac: 'rgba(var(--acr),.4)', al: 'rgba(255,159,138,.42)', ne: 'var(--rule)' };
  function mapBg(c, o) {
    if (ehLima(c)) return null;
    if (c.a < 0.35) { return c.l > 0.8 && c.s < 0.3 ? null : null; }
    if (c.l >= 0.8) { if (c.s < 0.25 || c.l > 0.985) return c.l > 0.965 ? 'var(--card)' : 'var(--paper)'; return FB[fam(c)]; }
    if (c.l <= 0.14 && c.s < 0.4) return c.a < 0.9 ? null : 'var(--ink-bg)';
    return null;
  }
  function mapTx(c) {
    if (c.a < 0.5) return null;
    if (c.l <= 0.18 && c.s < 0.35) return 'var(--ink)';
    if (c.l < 0.5 && c.s >= 0.3) return FT[fam(c)];
    if (c.l < 0.5) return 'var(--ink-2)';
    return null;
  }
  function mapBd(c) {
    if (c.a < 0.3) return null;
    if (c.l >= 0.8) { if (c.s < 0.25) return 'var(--rule)'; return FD[fam(c)]; }
    if (c.l <= 0.18 && c.s < 0.35) return 'var(--ink)';
    if (c.l < 0.45 && c.s >= 0.3) return FT[fam(c)];
    return null;
  }
  function troca(v, fn) { var g = []; v = v.replace(/var\([^()]*(?:\([^()]*\)[^()]*)*\)/g, function (x) { g.push(x); return '\u0001' + (g.length - 1) + '\u0002'; }); RX.lastIndex = 0; v = v.replace(RX, function () { var m = arguments, c = cor(m); return fn(c) || m[0]; }); return v.replace(/\u0001(\d+)\u0002/g, function (_, i) { return g[+i]; }); }
  var ESTADO = /\.on\b|:checked|aria-pressed|aria-checked|aria-selected|\.sel\b|\.ativo\b|\.at\b|\.atual\b|\[data-on/;
  var PULA = /\.rl(?![\w-])|\.rl-(?!per\b|cta\b|f\b)|\.pg-qr|\.ov3d|#vxPv|\.exn\b|#glsh|#glbg|\.gl-|^html\.gl|\bhtml\.gl|\.vov-v|\.cmp-v|\.rs-pr|qrcode|\.sw-kn/;
  var BD = ['border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'outline-color'];
  function regra(sel, st) {
    var out = [], g = function (p) { return st.getPropertyValue(p); }, imp = function (p) { return st.getPropertyPriority(p) ? ' !important' : ''; };
    var bgc = g('background-color'), bgi = g('background-image'), bgr = !bgc && !bgi ? g('background') : '';
    var bgTxt = (bgc + ' ' + bgi + ' ' + bgr).toLowerCase(), col = g('color');
    var accBg = /var\(--accent\)|rgb\(200,\s*255,\s*61\)|#c8ff3d/.test(bgTxt);
    var inkVar = /var\(--ink(-hover)?\)/.test(bgTxt), escuro = false;
    if (!inkVar && bgTxt.trim()) { RX.lastIndex = 0; var mm; while ((mm = RX.exec(bgTxt))) { var c0 = cor(mm); if (c0.l <= 0.14 && c0.a >= 0.9 && c0.s < 0.4) escuro = true; } }
    var pxs = function (p) { var v = g(p); return /^[\d.]+px$/.test(v) ? parseFloat(v) : 99; }, miudo = Math.min(pxs('height'), pxs('width')) <= 14 || /(^|[\s>+~])(i|u)(\.[\w-]+)*(:[\w-]+(\([^)]*\))?)*$|::?(before|after)$/.test(sel.split(',')[0].trim());
    var bloco = !!col || !miudo;
    var estado = ESTADO.test(sel), brancoTx = false;
    if (col) { RX.lastIndex = 0; var mc = RX.exec(col); if (mc) { var cc = cor(mc); brancoTx = cc.l > 0.93; } if (/var\(--on-ink\)/.test(col)) brancoTx = true; }
    var botaoLike = /pointer/.test(g('cursor')) || /(^|[\s>.])(button|bt|btn)\b[^,]*$/.test(sel);
    var solido = (inkVar || escuro) && brancoTx && (estado || botaoLike) && !/\.tmr|\.rs\b|\.rs-|\.cmp|\.relc|\.mes\b|\.vov|\.hj-pr/.test(sel);
    /* fundo */
    var fbg = function (v) {
      if (inkVar) v = v.replace(/var\(--ink(-hover)?\)/g, solido || !bloco ? 'var(--ink)' : 'var(--ink-bg)');
      return troca(v, function (c) { if (solido && c.l <= 0.14) return 'var(--ink)'; return mapBg(c); });
    };
    var nv, cardLike = false, mud = 0;
    if (bgc) { nv = fbg(bgc); if (nv !== bgc) mud++; out.push('background-color:' + nv + imp('background-color')); cardLike = /var\(--card\)/.test(nv) || /var\(--card\)/.test(bgc); }
    if (bgi) { nv = bgi === 'none' ? bgi : fbg(bgi); if (nv !== bgi) mud++; out.push('background-image:' + nv + imp('background-image')); }
    if (bgr) { nv = fbg(bgr); if (nv !== bgr) mud++; out.push((/url\(|gradient\(|\s\S+\s/.test(bgr.replace(/var\([^)]*\)/g, 'v').replace(/rgba?\([^)]*\)/g, 'c')) ? 'background:' : 'background-color:') + nv + imp('background')); cardLike = /var\(--card\)/.test(nv) || /var\(--card\)/.test(bgr); }
    /* metálicos: botões na cor de destaque ganham metal escovado (Ouro, Prata, Ônix) */
    var metal = (solido && botaoLike && !estado && !cardLike) || accBg && !bgi && !/url\(|gradient\(/.test(bgr) && (botaoLike || /(^|[\s>.-])(button|btn|bt|go|cta|prim|save|salvar)\b[^,]*$/.test(sel));
    /* vidro fosco nos cartões */
    if (cardLike) { var rad = g('border-top-left-radius') || g('border-radius') || ''; var px = parseFloat(rad); if (/var\(--r-card\)/.test(rad) || px >= 14) out.push('-webkit-backdrop-filter:var(--gl-bf);backdrop-filter:var(--gl-bf)'); }
    /* texto */
    if (col) {
      if (solido) nv = 'var(--on-solid)';
      else if (accBg && (/var\(--ink\)/.test(col) || troca(col, function (c) { return c.l < 0.2 ? 'X' : null; }) !== col)) nv = 'var(--on-accent)';
      else if (!(inkVar || escuro)) nv = troca(col, mapTx); else nv = col;
      if (nv !== col) mud++; out.push('color:' + nv + imp('color'));
    }
    ['fill', 'stroke'].forEach(function (p) { var v = g(p); if (v && v !== 'none' && !/var\(|currentcolor/i.test(v)) { var n2 = troca(v, mapTx); if (n2 !== v) { mud++; out.push(p + ':' + n2 + imp(p)); } } });
    /* bordas */
    var lados = {};
    ['border', 'border-top', 'border-right', 'border-bottom', 'border-left'].forEach(function (p) { var v = g(p); if (!v) return; lados[p] = 1; var n2 = /#|rgb|var\(/.test(v) && !(solido && /var\(--ink\)/.test(v)) ? troca(v, mapBd) : v; if (n2 !== v) mud++; out.push(p + ':' + n2 + imp(p)); });
    ['top', 'right', 'bottom', 'left'].forEach(function (d) { if (lados.border || lados['border-' + d]) return; var st = g('border-' + d + '-style'), w = g('border-' + d + '-width'); if (st === 'none' || w === '0px' || w === '0') { lados['border-' + d] = 1; out.push('border-' + d + ':' + (st === 'none' ? 'none' : '0') + imp('border-' + d + '-style')); } });
    BD.forEach(function (p) { var v = g(p); if (!v) return; if (lados.border && /^border-(color|top-color|right-color|bottom-color|left-color)$/.test(p)) return; var m = /^border-(top|right|bottom|left)-color$/.exec(p); if (m && lados['border-' + m[1]]) return; var n2 = solido && /var\(--ink\)/.test(v) ? v : troca(v, mapBd); if (n2 !== v) mud++; out.push(p + ':' + n2 + imp(p)); });
    var sh = g('box-shadow'); if (sh && sh !== 'none' && /rgb|#/.test(sh)) { nv = troca(sh, function (c) { return c.l > 0.8 && c.a > 0.5 ? (c.s < 0.25 ? 'rgba(255,255,255,.14)' : hsl(c.h, c.s, 0.6, 0.4)) : null; }); if (nv !== sh) { mud++; out.push('box-shadow:' + nv + imp('box-shadow')); } }
    var pref = function (px) { return sel.split(',').map(function (s) { s = s.trim(); if (!s || PULA.test(s) || /^(:root|html|body)$/.test(s) || /^:root/.test(s)) return ''; if (/^html\b/.test(s)) s = s.replace(/^html/, ''); else s = ' ' + s; return px + s; }).filter(Boolean); };
    var txt = '';
    if (out.length) { var sels = pref('html.gl-vidro'); if (sels.length) txt = sels.join(',') + '{' + out.join(';') + '}'; }
    /* metálicos (Ouro, Prata, Ônix): botões na cor de destaque em metal escovado, no vidro escuro e no claro */
    if (metal) { var ms = pref('html.gl-metal'); if (ms.length) txt += (txt ? '\n' : '') + ms.join(',') + '{background-image:var(--gl-mf,none);background-size:240% 100%;animation:var(--gl-ma,none);color:var(--gl-mc,var(--on-accent))}'; }
    return txt;
  }
  function varrer(rules, acc) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.type === 1) { var t = regra(r.selectorText || '', r.style); if (t) acc.push(t); }
      else if (r.type === 4 || r.type === 12) { if (/print/.test(r.conditionText || (r.media && r.media.mediaText) || '')) continue; var in2 = []; varrer(r.cssRules, in2); if (in2.length) acc.push((r.type === 4 ? '@media ' : '@supports ') + r.conditionText + '{' + in2.join('\n') + '}'); }
    }
  }
  var autoEl = null, assin = '';
  function converter() {
    if (ST.m === 'classico') { if (autoEl) { autoEl.textContent = ''; assin = ''; } return; }
    var folhas = [].filter.call(D.styleSheets, function (s) { var n = s.ownerNode; return n && n.id !== 'gl-auto' && !(n.dataset && n.dataset.gl) && !(n.tagName === 'LINK' && /glass\.css|fonts\.googleapis/.test(n.href || '')); });
    var a = folhas.map(function (s) { try { return (s.ownerNode.id || '') + ':' + s.cssRules.length + ':' + ((s.ownerNode.textContent || '').length); } catch (e) { return 'x'; } }).join('|');
    if (a === assin) return; assin = a;
    var acc = []; folhas.forEach(function (s) { try { varrer(s.cssRules, acc); } catch (e) {} });
    if (!autoEl) { autoEl = D.createElement('style'); autoEl.id = 'gl-auto'; }
    autoEl.textContent = acc.join('\n');
    /* a conversão fica antes do acabamento do vidro (glass.css), que tem a palavra final */
    if (!autoEl.parentNode) { var link = D.querySelector('link[data-gl]'); if (link && link.parentNode) link.parentNode.insertBefore(autoEl, link); else D.head.appendChild(autoEl); }
  }
  var tmo = 0; function agendar() { clearTimeout(tmo); tmo = setTimeout(function () { converter(); botao(); }, 60); }

  /* ---------- painel Aparência ---------- */
  var IC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/></svg>';
  function botao() {
    if (D.getElementById('glbt') || !D.body) return;
    var alvo = D.querySelector('.bar .bar-in, .bar-in'); if (!alvo) return;
    var b = D.createElement('button'); b.type = 'button'; b.id = 'glbt'; b.className = 'gl-bt'; b.setAttribute('aria-label', 'Aparência e cenário'); b.innerHTML = IC; b.addEventListener('click', abrir); b.addEventListener('change', abrir);
    var ref = alvo.querySelector('.sino, .bar-r'); if (ref) ref.parentNode.insertBefore(b, ref); else alvo.appendChild(b);
  }
  var sh = null, antes = null;
  function abrir() {
    if (sh) return; antes = D.activeElement;
    sh = D.createElement('div'); sh.id = 'glsh'; sh.innerHTML = '<button type="button" class="glsh-f" aria-label="Fechar"></button><div class="glsh-c" role="dialog" aria-modal="true" aria-label="Aparência"><div class="glsh-h"><b>Aparência</b><button type="button" class="glsh-x" aria-label="Fechar"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="glsh-b"></div></div>';
    D.body.appendChild(sh); pintar();
    sh.querySelector('.glsh-f').addEventListener('click', fechar); sh.querySelector('.glsh-x').addEventListener('click', fechar);
    sh.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
    sh.querySelector('.glsh-x').focus();
  }
  function fechar() { if (!sh) return; sh.remove(); sh = null; if (antes && antes.focus) try { antes.focus(); } catch (e) {} }
  function pintar() {
    if (!sh) return; var b = sh.querySelector('.glsh-b'), cl = ST.m === 'classico';
    b.innerHTML = '<div class="glsh-col"><span class="glsh-l">Estilo</span><div class="glsh-m" role="radiogroup" aria-label="Estilo">' + MODOS.map(function (m) { return '<button type="button" role="radio" aria-checked="' + (ST.m === m[0]) + '" data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<span class="glsh-l">Fundos vivos</span><div class="glsh-g gv' + (cl ? ' off' : '') + '" role="radiogroup" aria-label="Fundos vivos">' + VIVOS.map(function (c) { return '<button type="button" role="radio" aria-checked="' + (ST.c === c[0]) + '" data-c="' + c[0] + '"' + (cl ? ' disabled' : '') + '><i style="background-image:url(' + base + 'cenas/vivos/' + c[0].slice(2) + '.webp)"></i>' + c[1] + '</button>'; }).join('') + '</div>' +
      '<span class="glsh-l">Paisagens</span><div class="glsh-g' + (cl ? ' off' : '') + '" role="radiogroup" aria-label="Paisagens">' + CENAS.map(function (c) { return '<button type="button" role="radio" aria-checked="' + (ST.c === c[0]) + '" data-c="' + c[0] + '"' + (cl ? ' disabled' : '') + '><i style="background-image:url(' + base + 'cenas/' + c[0] + '-p.jpg)"></i>' + c[1] + '</button>'; }).join('') + '</div>' +
      '</div><div class="glsh-col"><span class="glsh-l">Cor</span><div class="glsh-lz' + (cl ? ' off' : '') + '" role="radiogroup" aria-label="Cor"><button type="button" role="radio" aria-checked="' + (ST.k === 'auto') + '" data-k="auto"' + (cl ? ' disabled' : '') + '><i class="lz-auto"></i>Do fundo</button>' + CORES.map(function (c) { return '<button type="button" role="radio" aria-checked="' + (ST.k === c[0]) + '" data-k="' + c[0] + '"' + (cl ? ' disabled' : '') + '><i class="lz-' + c[0] + '"></i>' + c[1] + '</button>'; }).join('') + '</div>' +
      (cl ? '' : '<p class="glsh-n glsh-dica">A cor vale para os botões e os dados. Nos fundos em preto e branco ela também pinta a cena. Ouro, Prata e Ônix deixam os botões em metal.</p>') +
      '<span class="glsh-l">Acessibilidade</span><div class="glsh-o">' + OPC.filter(function (p) { return p[0] !== 'inc' || ('DeviceOrientationEvent' in window && (navigator.maxTouchPoints || 0) > 0); }).map(function (p) { return '<button type="button" role="switch" aria-checked="' + !!ST[p[0]] + '" data-o="' + p[0] + '"><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span><i aria-hidden="true"></i></button>'; }).join('') + '</div>' +
      '<p class="glsh-n">' + (cl ? 'No estilo clássico o app fica como era antes, sem cenário.' : 'A escolha fica guardada neste aparelho. Troque quando quiser.') + '</p></div>';
    [].forEach.call(b.querySelectorAll('[data-k]'), function (x) { x.addEventListener('click', function () { ST.k = x.dataset.k; gravar(); aplicar(); pintar(); LZ.acordar(1600); var f = sh.querySelector('[data-k="' + ST.k + '"]'); if (f) f.focus(); }); });
    [].forEach.call(b.querySelectorAll('[data-m]'), function (x) { x.addEventListener('click', function () { ST.m = x.dataset.m; var va = vivoDe(ST.c); if (va && ST.m === 'papel' && !va[2]) ST.c = 'v-porcelana'; else if (va && ST.m === 'vidro' && va[2]) ST.c = 'v-feixe'; gravar(); aplicar(); pintar(); var f = sh.querySelector('[data-m="' + ST.m + '"]'); if (f) f.focus(); }); });
    [].forEach.call(b.querySelectorAll('[data-c]'), function (x) { x.addEventListener('click', function () { ST.c = x.dataset.c; var vc = vivoDe(ST.c); if (vc) ST.m = vc[2] ? 'papel' : 'vidro'; gravar(); aplicar(); pintar(); LZ.acordar(1600); var f = sh.querySelector('[data-c="' + ST.c + '"]'); if (f) f.focus(); }); });
    [].forEach.call(b.querySelectorAll('[data-o]'), function (x) { x.addEventListener('click', function () { var k = x.dataset.o, liga = !ST[k];
      var fim = function () { ST[k] = liga; gravar(); aplicar(); pintar(); LZ.acordar(800); var f = sh && sh.querySelector('[data-o="' + k + '"]'); if (f) f.focus(); };
      if (k === 'inc' && liga && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') fim(); }).catch(function () {}); return; }
      fim(); }); });
  }

  /* ---------- entrada suave ao trocar de tela ---------- */
  var tEnt = 0;
  /* enquanto a tela troca ou rola, o cenário animado (neve, aurora, movimento) fica pausado: o vidro por cima não precisa ser redesenhado a cada quadro */
  var tMov = 0;
  function emMovimento(ms) { var bg = D.getElementById('glbg'); if (!bg) return; if (!bg.classList.contains('mov')) bg.classList.add('mov'); clearTimeout(tMov); tMov = setTimeout(function () { bg.classList.remove('mov'); LZ.acordar(40); }, ms || 320); }
  window.addEventListener('scroll', function () { emMovimento(320); }, { passive: true, capture: true });
  function entrada() { if (reduz.matches || ST.rm || ST.m === 'classico') return; emMovimento(520); H.classList.remove('gl-ent'); void H.offsetWidth; H.classList.add('gl-ent'); clearTimeout(tEnt); tEnt = setTimeout(function () { H.classList.remove('gl-ent'); }, 460); }
  D.addEventListener('change', function (e) { var t = e.target; if (t && t.name === 'tab' && t.type === 'radio') entrada(); }, true);
  D.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('[data-act="tab"], .tabbar label'); if (t) setTimeout(entrada, 0); }, true);

  /* ---------- início ---------- */
  H.classList.add('gl-ini'); aplicarCedo();
  function aplicarCedo() { var on = ST.m !== 'classico'; H.classList.toggle('gl', on); H.classList.toggle('gl-vidro', ST.m === 'vidro'); H.classList.toggle('gl-papel', ST.m === 'papel'); if (!on) return; H.classList.add('cn-' + ST.c); if (vivoDe(ST.c)) H.classList.add('gl-luz', 'gl-vivo'); if (corDe(ST.k)) { H.classList.add('ck-' + ST.k); if (corDe(ST.k)[4]) H.classList.add('gl-metal'); } if (ST.tx) H.classList.add('gl-tx'); }
  function pronto() {
    aplicar(); botao(); entrada(); vigiarRecorde(); abaLiquida(); setTimeout(abaLiquida, 400);
    try { new MutationObserver(function () { if (!D.getElementById('glbt')) botao(); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
    setTimeout(function () { H.classList.remove('gl-ini'); }, 900);
    try { new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) { var m = L[i]; if (m.target && (m.target.id === 'gl-auto' || (m.target.parentNode && m.target.parentNode.id === 'gl-auto'))) continue; if (m.target.nodeName === 'STYLE' || m.target.nodeName === 'HEAD' || (m.target.parentNode && m.target.parentNode.nodeName === 'STYLE')) return agendar(); for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 1 && (n.nodeName === 'STYLE' || (n.querySelector && (n.querySelector('style') || n.querySelector('.bar-in'))))) return agendar(); } } }).observe(H, { childList: true, subtree: true, characterData: true }); } catch (e) {}
    window.addEventListener('storage', function (e) { if (e.key === KEY) { ST = ler(); aplicar(); pintar(); } });
  }
  /* ===== resumo do dia (app do aluno, aba Treino) ===== */
  var DS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'], DK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  var MS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function rsEsc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rsAnel(p, v, l, ir, cl) {
    var C = 2 * Math.PI * 26, f = Math.max(0, Math.min(1, p || 0));
    return '<button type="button" class="gl-rs-a ' + cl + '" data-ir="' + ir + '"><span class="gl-rs-r"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="t" cx="32" cy="32" r="26"/><circle class="p" cx="32" cy="32" r="26" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 32 32)"/></svg><b>' + rsEsc(v) + '</b></span><span class="gl-rs-l">' + l + '</span></button>';
  }
  function rsNum(t) { var m = /([\d.,]+)/.exec(t || ''); return m ? parseFloat(m[1].replace(',', '.')) : 0; }
  function resumo() {
    var pg = D.querySelector('#app .pg-t'); var el = D.getElementById('glrs');
    if (!pg || ST.m === 'classico') { if (el) el.remove(); return; }
    var rd = pg.querySelector(':scope>input.rd:checked'), dk = rd ? rd.id.replace('d-', '') : '', hoje = new Date(), ehHoje = dk === DK[hoje.getDay()];
    var ss = [].slice.call(pg.querySelectorAll('.sess')), se = null;
    for (var i = 0; i < ss.length; i++) if (ss[i].offsetParent !== null) { se = ss[i]; break; }
    var h1 = se && se.querySelector('.head h1'), go = se && se.querySelector('.go-n'), nome = h1 ? h1.textContent.trim() : '';
    var mt = go ? /(\d+)\s+de\s+(\d+)/.exec(go.textContent) : null;
    var dh = D.querySelector('#app .dhoje b'), md = dh ? /(\d+)\s+de\s+(\d+)/.exec(dh.textContent) : null;
    var av = D.querySelector('#app .ag-v'), am = D.querySelector('#app .ag-m'), ag = av ? rsNum(av.textContent) * (/ml/i.test(av.textContent) ? 0.001 : 1) : null, meta = am ? rsNum(am.textContent) : 0;
    var ol = pg.querySelector('.ola b'), quem = ol ? ol.textContent.trim().split(' ')[0] : '';
    var dia = DS[hoje.getDay()] + ', ' + hoje.getDate() + ' de ' + MS[hoje.getMonth()];
    var olp = pg.querySelector('.ola'), pr = olp ? /protocolo de ([\d\/]+)/i.exec(olp.textContent) : null; if (pr) dia += ' · protocolo de ' + pr[1];
    var t1 = quem ? 'Olá, ' + rsEsc(quem) + '.' : 'Seu dia.';
    var t2 = !nome ? (ehHoje ? 'Hoje é descanso.' : 'Dia de descanso.') : ehHoje ? 'Hoje é ' + rsEsc(nome) + '.' : (DS[DK.indexOf(dk)] || 'Treino') + ': ' + rsEsc(nome) + '.';
    var an = '';
    an += mt ? rsAnel(+mt[2] ? mt[1] / mt[2] : 0, mt[1] + '/' + mt[2], 'séries', 't', 'tr') : rsAnel(0, '–', 'treino', 't', 'tr');
    if (md) an += rsAnel(+md[2] ? md[1] / md[2] : 0, md[1] + '/' + md[2], 'refeições', 'd', 'rf');
    if (ag != null) an += rsAnel(meta ? ag / meta : 0, String(Math.round(ag * 10) / 10).replace('.', ',') + ' L', 'água', 'a', 'ag');
    /* atalhos de um toque: próxima refeição, água e peso, sem sair do Treino */
    var pl = null, dhs = D.querySelectorAll('#app .dhoje'); for (var j = 0; j < dhs.length; j++) { var pc = dhs[j].parentNode; try { if (getComputedStyle(pc).display !== 'none') { pl = pc; break; } } catch (e) {} } if (!pl && dhs.length) pl = dhs[0].parentNode;
    var qs = '', prox = null; if (pl) { var rf = pl.querySelectorAll('article.ref'); for (var q = 0; q < rf.length; q++) { var ckb = rf[q].querySelector('button.ck'); if (ckb && /Marcar como feita/.test(ckb.textContent)) { prox = rf[q]; break; } } }
    if (prox) { var rn = prox.querySelector('.ref-nome') || prox.querySelector('.ref-top'), nm = rn ? rn.textContent.trim().slice(0, 22) : 'refeição'; qs += '<button type="button" class="gl-rs-c rf" data-q="ref">Marcar ' + rsEsc(nm) + '</button>'; }
    if (av) qs += '<button type="button" class="gl-rs-c ag" data-q="a250">+ 250 ml</button><button type="button" class="gl-rs-c ag" data-q="a500">+ 500 ml</button>';
    if (D.querySelector('#app input[data-pp="peso"]')) qs += '<button type="button" class="gl-rs-c" data-q="peso">Peso de hoje</button>';
    var frs = []; if (mt && +mt[2]) frs.push(mt[1] / mt[2]); if (md && +md[2]) frs.push(md[1] / md[2]); if (ag != null && meta) frs.push(Math.min(1, ag / meta));
    if (frs.length && ehHoje) LZ.energia(frs.reduce(function (x, y) { return x + y; }, 0) / frs.length);
    var html = '<p class="gl-rs-d">' + dia + '</p><h2 class="gl-rs-t">' + t1 + ' <span>' + t2 + '</span></h2><div class="gl-rs-g"><div class="gl-rs-an">' + an + '</div>' + (qs ? '<div class="gl-rs-q">' + qs + '</div>' : '') + '</div>';
    if (!el) { el = D.createElement('div'); el.id = 'glrs'; el.className = 'gl-rs'; el.addEventListener('click', function (e) { var qb = e.target.closest ? e.target.closest('[data-q]') : null;
      if (qb) { var k = qb.getAttribute('data-q'), diz = function (t) { try { if (typeof window.aviso === 'function') window.aviso(t); } catch (x) {} };
        if (k === 'ref') { var P = null, hs = D.querySelectorAll('#app .dhoje'); for (var i2 = 0; i2 < hs.length; i2++) { try { if (getComputedStyle(hs[i2].parentNode).display !== 'none') { P = hs[i2].parentNode; break; } } catch (x) {} } if (!P && hs.length) P = hs[0].parentNode;
          var as = P ? P.querySelectorAll('article.ref') : []; for (var i3 = 0; i3 < as.length; i3++) { var cb = as[i3].querySelector('button.ck'); if (cb && /Marcar como feita/.test(cb.textContent)) { cb.click(); diz(qb.textContent.replace(/^Marcar /, '') + ': refeição marcada como feita'); break; } } }
        else if (k === 'a250' || k === 'a500') { var bs = D.querySelectorAll('#app .ag-bt button'), re = k === 'a250' ? /250/ : /500/; for (var i4 = 0; i4 < bs.length; i4++) if (re.test(bs[i4].textContent)) { bs[i4].click(); diz((k === 'a250' ? '250' : '500') + ' ml de água somados'); break; } }
        else if (k === 'peso') { var td = D.getElementById('tb-d'); if (td) { td.click(); setTimeout(function () { var ip = D.querySelector('#app input[data-pp="peso"]'); if (ip) { if (ip.scrollIntoView) ip.scrollIntoView({ block: 'center' }); try { ip.focus(); } catch (x) {} } }, 80); } }
        resumoJa(); return; }
      var b = e.target.closest ? e.target.closest('[data-ir]') : null; if (!b) return; var ir = b.getAttribute('data-ir'); if (ir === 't') { var hd = D.querySelector('#app .pg-t .week'); if (hd && hd.scrollIntoView) hd.scrollIntoView({ behavior: reduz.matches ? 'auto' : 'smooth', block: 'start' }); return; } var tb = D.getElementById('tb-d'); if (tb) { tb.click(); setTimeout(function () { var al = D.querySelector(ir === 'a' ? '#app .ag-t' : '#app .dhoje'); if (al && al.scrollIntoView) al.scrollIntoView({ block: 'center' }); }, 60); } }); }
    if (el.parentNode !== pg || pg.firstElementChild !== el) pg.insertBefore(el, pg.firstChild);
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
  }
  var tRs = 0;
  function resumoJa() { clearTimeout(tRs); tRs = setTimeout(resumo, 80); }
  function resumoLiga() {
    if (!D.getElementById('app') || D.getElementById('view')) return; /* só na página do aluno; antes do código de 4 números a tela ainda não tem as abas */
    resumo();
    try { new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) { var t = L[i].target; if (t && t.nodeType === 3) t = t.parentNode; if (t && t.closest && t.closest('#glrs')) continue; resumoJa(); return; } }).observe(D.getElementById('app'), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
    D.addEventListener('change', resumoJa, true);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', resumoLiga); else resumoLiga();
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pronto); else pronto();
  window.addEventListener('beforeprint', function () { H.classList.remove('gl', 'gl-vidro', 'gl-papel'); });
  window.addEventListener('afterprint', function () { aplicar(); });
  window.GL = { abrir: abrir, estado: function () { return { m: ST.m, c: ST.c, k: ST.k, tx: ST.tx, rm: ST.rm, lv: ST.lv, ct: ST.ct, inc: ST.inc }; }, luz: LZ, definir: function (o) { if (o && o.m) ST.m = o.m; if (o && o.c) ST.c = o.c; if (o && o.k) ST.k = o.k; OPC.forEach(function (p) { if (o && p[0] in o) ST[p[0]] = !!o[p[0]]; }); ST = (function (x) { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {} return ler(); })(ST); aplicar(); resumoJa(); }, converter: function () { assin = ''; converter(); } };
})();
