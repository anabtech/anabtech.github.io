/* AnabTech · visual de vidro (cenários, aparência e conversão de cores)
   Usado pelos dois apps. Não muda nenhuma função: só a aparência.
   - Aparência guardada no aparelho: modo (vidro, papel, classico) e cenário.
   - No modo vidro (escuro), as cores fixas de tema claro são convertidas na hora, lendo as próprias regras de estilo da página.
     Assim vale também para páginas de aluno publicadas antes desta versão. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, KEY = 'anab.gl';
  var CENAS = [['montanhas', 'Montanhas'], ['por-do-sol', 'Pôr do sol'], ['noite', 'Noite'], ['neve', 'Neve'], ['praia', 'Praia'], ['aurora', 'Aurora'], ['cidade', 'Cidade à noite'], ['deserto', 'Deserto'], ['floresta', 'Floresta'], ['oceano', 'Oceano']];
  var MODOS = [['vidro', 'Vidro escuro'], ['papel', 'Vidro claro'], ['classico', 'Clássico']];
  var base = (function () { var s = D.currentScript && D.currentScript.src || ''; return s ? s.replace(/[^/]*$/, '') : './'; })();
  function ler() { var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} if (!MODOS.some(function (m) { return m[0] === o.m; })) o.m = 'vidro'; if (!CENAS.some(function (c) { return c[0] === o.c; })) o.c = 'montanhas'; return o; }
  function gravar() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  var ST = ler();
  var reduz = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- classes no <html> ---------- */
  function aplicar() {
    var on = ST.m !== 'classico';
    H.classList.toggle('gl', on); H.classList.toggle('gl-vidro', ST.m === 'vidro'); H.classList.toggle('gl-papel', ST.m === 'papel');
    CENAS.forEach(function (c) { H.classList.toggle('cn-' + c[0], on && c[0] === ST.c); });
    var fraco = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
    H.classList.toggle('gl-leve', !!fraco);
    var tc = D.querySelector('meta[name=theme-color]'); if (tc) { if (!tc.dataset.gl0) tc.dataset.gl0 = tc.content; tc.content = ST.m === 'vidro' ? '#0b0c0e' : ST.m === 'papel' ? '#eef0ec' : tc.dataset.gl0; }
    fundo(); converter();
  }

  /* ---------- fundo com o cenário ---------- */
  var bg = null;
  function fundo() {
    if (!D.body) return;
    if (ST.m === 'classico') { if (bg) { bg.remove(); bg = null; } return; }
    if (!bg) { bg = D.createElement('div'); bg.id = 'glbg'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = '<div class="glbg-fx"></div><div class="glbg-s"></div>'; D.body.insertBefore(bg, D.body.firstChild); }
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
  function mapBg(c, o) {
    if (ehLima(c)) return null;
    if (c.a < 0.35) { return c.l > 0.8 && c.s < 0.3 ? null : null; }
    if (c.l >= 0.8) { if (c.s < 0.25 || c.l > 0.985) return c.l > 0.965 ? 'var(--card)' : 'var(--paper)'; return hsl(c.h, c.s + 0.1, 0.6, 0.17); }
    if (c.l <= 0.14 && c.s < 0.4) return c.a < 0.9 ? null : 'var(--ink-bg)';
    return null;
  }
  function mapTx(c) {
    if (c.a < 0.5) return null;
    if (c.l <= 0.18 && c.s < 0.35) return 'var(--ink)';
    if (c.l < 0.5 && c.s >= 0.3) return hsl(c.h, c.s + 0.15, 0.74, 1);
    if (c.l < 0.5) return 'var(--ink-2)';
    return null;
  }
  function mapBd(c) {
    if (c.a < 0.3) return null;
    if (c.l >= 0.8) { if (c.s < 0.25) return 'var(--rule)'; return hsl(c.h, c.s + 0.1, 0.62, 0.45); }
    if (c.l <= 0.18 && c.s < 0.35) return 'var(--ink)';
    if (c.l < 0.45 && c.s >= 0.3) return hsl(c.h, c.s + 0.1, 0.66, 1);
    return null;
  }
  function troca(v, fn) { var g = []; v = v.replace(/var\([^()]*(?:\([^()]*\)[^()]*)*\)/g, function (x) { g.push(x); return '\u0001' + (g.length - 1) + '\u0002'; }); RX.lastIndex = 0; v = v.replace(RX, function () { var m = arguments, c = cor(m); return fn(c) || m[0]; }); return v.replace(/\u0001(\d+)\u0002/g, function (_, i) { return g[+i]; }); }
  var ESTADO = /\.on\b|:checked|aria-pressed|aria-checked|aria-selected|\.sel\b|\.ativo\b|\.at\b|\.atual\b|\[data-on/;
  var PULA = /\.pg-qr|\.ov3d|#vxPv|\.exn\b|#glsh|#glbg|\.gl-|^html\.gl|\bhtml\.gl|\.vov-v|\.cmp-v|\.rs-pr|qrcode|\.sw-kn/;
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
    if (!out.length) return '';
    var sels = sel.split(',').map(function (s) { s = s.trim(); if (!s || PULA.test(s) || /^(:root|html|body)$/.test(s) || /^:root/.test(s)) return ''; if (/^html\b/.test(s)) s = s.replace(/^html/, ''); else s = ' ' + s; return 'html.gl-vidro' + s; }).filter(Boolean);
    return sels.length ? sels.join(',') + '{' + out.join(';') + '}' : '';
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
    if (ST.m !== 'vidro') { if (autoEl) { autoEl.textContent = ''; assin = ''; } return; }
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
    var b = D.createElement('button'); b.type = 'button'; b.id = 'glbt'; b.className = 'gl-bt'; b.setAttribute('aria-label', 'Aparência e cenário'); b.innerHTML = IC; b.addEventListener('click', abrir);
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
    b.innerHTML = '<span class="glsh-l">Estilo</span><div class="glsh-m" role="radiogroup" aria-label="Estilo">' + MODOS.map(function (m) { return '<button type="button" role="radio" aria-checked="' + (ST.m === m[0]) + '" data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<span class="glsh-l">Cenário</span><div class="glsh-g' + (cl ? ' off' : '') + '" role="radiogroup" aria-label="Cenário">' + CENAS.map(function (c) { return '<button type="button" role="radio" aria-checked="' + (ST.c === c[0]) + '" data-c="' + c[0] + '"' + (cl ? ' disabled' : '') + '><i style="background-image:url(' + base + 'cenas/' + c[0] + '-p.jpg)"></i>' + c[1] + '</button>'; }).join('') + '</div>' +
      '<p class="glsh-n">' + (cl ? 'No estilo clássico o app fica como era antes, sem cenário.' : 'A escolha fica guardada neste aparelho. Troque quando quiser.') + '</p>';
    [].forEach.call(b.querySelectorAll('[data-m]'), function (x) { x.addEventListener('click', function () { ST.m = x.dataset.m; gravar(); aplicar(); pintar(); var f = sh.querySelector('[data-m="' + ST.m + '"]'); if (f) f.focus(); }); });
    [].forEach.call(b.querySelectorAll('[data-c]'), function (x) { x.addEventListener('click', function () { ST.c = x.dataset.c; gravar(); aplicar(); pintar(); var f = sh.querySelector('[data-c="' + ST.c + '"]'); if (f) f.focus(); }); });
  }

  /* ---------- entrada suave ao trocar de tela ---------- */
  var tEnt = 0;
  function entrada() { if (reduz.matches || ST.m === 'classico') return; H.classList.remove('gl-ent'); void H.offsetWidth; H.classList.add('gl-ent'); clearTimeout(tEnt); tEnt = setTimeout(function () { H.classList.remove('gl-ent'); }, 1100); }
  D.addEventListener('change', function (e) { var t = e.target; if (t && t.name === 'tab' && t.type === 'radio') entrada(); }, true);
  D.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('[data-act="tab"], .tabbar label'); if (t) setTimeout(entrada, 0); }, true);

  /* ---------- início ---------- */
  H.classList.add('gl-ini'); aplicarCedo();
  function aplicarCedo() { var on = ST.m !== 'classico'; H.classList.toggle('gl', on); H.classList.toggle('gl-vidro', ST.m === 'vidro'); H.classList.toggle('gl-papel', ST.m === 'papel'); H.classList.add('cn-' + ST.c); }
  function pronto() {
    aplicar(); botao(); entrada();
    setTimeout(function () { H.classList.remove('gl-ini'); }, 900);
    try { new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) { var m = L[i]; if (m.target && (m.target.id === 'gl-auto' || (m.target.parentNode && m.target.parentNode.id === 'gl-auto'))) continue; if (m.target.nodeName === 'STYLE' || m.target.nodeName === 'HEAD' || (m.target.parentNode && m.target.parentNode.nodeName === 'STYLE')) return agendar(); for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 1 && (n.nodeName === 'STYLE' || (n.querySelector && (n.querySelector('style') || n.querySelector('.bar-in'))))) return agendar(); } } }).observe(H, { childList: true, subtree: true, characterData: true }); } catch (e) {}
    window.addEventListener('storage', function (e) { if (e.key === KEY) { ST = ler(); aplicar(); pintar(); } });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', pronto); else pronto();
  window.addEventListener('beforeprint', function () { H.classList.remove('gl', 'gl-vidro', 'gl-papel'); });
  window.addEventListener('afterprint', function () { aplicar(); });
  window.GL = { abrir: abrir, estado: function () { return { m: ST.m, c: ST.c }; }, definir: function (o) { if (o && o.m) ST.m = o.m; if (o && o.c) ST.c = o.c; ST = (function (x) { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {} return ler(); })(ST); aplicar(); }, converter: function () { assin = ''; converter(); } };
})();
