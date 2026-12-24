/* AnabTech · app do aluno · painel do PC e do tablet (2.28)
   Em telas largas, a aba Treino ganha ao lado a dieta de hoje, a carga do primeiro exercício e a semana.
   Só mostra o que o aluno já registrou: usa as mesmas contas das abas Dieta e Evolução e não grava nada por conta própria.
   No celular nada muda. Se algo falhar, o app segue como era. */
(function () {
'use strict';
var D = document, larga = window.matchMedia ? matchMedia('(min-width:760px)') : { matches: false };
function mais(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
function mil(n) { return Math.round(n).toLocaleString('pt-BR'); }
function el(c, h) { return '<section class="pn-c ' + c + '">' + h + '</section>'; }
function barra(n, v, m, u) { return '<div><div class="pn-l"><span>' + n + '</span><span>' + (u === 'L' ? fmtN(v, 1) + ' de ' + fmtN(m, 1) : mil(v) + ' de ' + mil(m)) + ' ' + u + '</span></div><i style="--w:' + Math.max(0, Math.min(100, m ? v / m * 100 : 0)).toFixed(1) + '%"></i></div>'; }
function dieta() {
  var P = SNAP.dieta || {}; if (P.off || !P.refs) return '';
  var d = dataReg(), t = tipoDoDia(d), al = (P.alvo || {})[t], nomes = P.refs[t] || []; if (!al || !nomes.length) return '';
  var e = LS.get('dieta.' + d, { feitas: {} }); e.feitas = e.feitas || {}; var S = [0, 0, 0, 0];
  detDia(t, e).forEach(function (r) { (r.m || []).forEach(function (v, i) { S[i] += v; }); }); var fo = foraDia(e); if (fo) fo.m.forEach(function (v, i) { S[i] += v; });
  var f = (e.feitas[t] || []).length, C = 2 * Math.PI * 56, pr = al[0] ? Math.min(1, S[0] / al[0]) : 0, falta = Math.max(0, Math.round(al[0] - S[0])), fp = Math.max(0, Math.round(al[1] - S[1])), ag = +P.agua || 0;
  var prox = -1; for (var j = 0; j < nomes.length; j++) if ((e.feitas[t] || []).indexOf(j) < 0) { prox = j; break; }
  var h = '<div class="pn-h"><h3>Dieta de hoje</h3><span>meta ' + mil(al[0]) + ' kcal</span></div>'
    + '<div class="pn-an"><svg viewBox="0 0 128 128" role="img" aria-label="' + mil(S[0]) + ' de ' + mil(al[0]) + ' quilocalorias"><circle class="t" cx="64" cy="64" r="56"/><circle class="p" cx="64" cy="64" r="56" stroke-dasharray="' + (C * pr).toFixed(1) + ' ' + C.toFixed(1) + '"' + (pr ? '' : ' style="opacity:0"') + '/></svg><div><b class="pn-n">' + mil(S[0]) + '</b><span>kcal até agora</span><span>' + f + ' de ' + nomes.length + ' refeições</span></div></div>'
    + '<div class="pn-b">' + barra('Proteína', S[1], al[1], 'g') + barra('Carboidrato', S[2], al[2], 'g') + barra('Gordura', S[3], al[3], 'g') + (ag ? barra('Água', (+e.agua || 0) / 1000, ag / 1000, 'L') : '') + '</div>'
    + '<p class="pn-s">' + (prox < 0 ? 'Todas as refeições do dia estão marcadas.' : 'Faltam ' + mil(falta) + ' kcal e ' + mil(fp) + ' g de proteína.') + '</p>'
    + '<div class="pn-q">' + (prox < 0 ? '' : '<button type="button" class="pn-m" data-pn="ref" data-j="' + prox + '" data-t="' + esc(t) + '">Marcar ' + esc(String(nomes[prox]).toLowerCase()) + '</button>') + (ag ? '<button type="button" data-pn="250">+ 250 ml</button><button type="button" data-pn="500">+ 500 ml</button>' : '') + '</div>';
  return el('pn-d', h);
}
function carga() {
  var k = DIAS_JS[dowISO(dataReg())], dia = (SNAP.treino || {})[k], E = dadosEvo().ex, L = (dia && dia.ex || []).map(function (x) { return x.exId; }), id = null;
  L.concat(Object.keys(E).sort(function (a, b) { return E[b].p.length - E[a].p.length; })).some(function (x) { if (E[x] && E[x].p.filter(function (q) { return q[2] > 0; }).length >= 3) { id = x; return true; } return false; });
  if (!id) return '';
  var P = E[id].p.filter(function (q) { return q[2] > 0; }).slice(-10), v = P.map(function (q) { return q[2]; }), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), r = mx - mn || 1;
  var pts = v.map(function (x, i) { return (i / (v.length - 1) * 260).toFixed(1) + ' ' + (60 - (x - mn) / r * 54).toFixed(1); }).join(' L');
  return el('pn-g', '<button type="button" class="pn-ex" data-pn="ex" data-id="' + esc(id) + '"><div class="pn-h"><h3>' + esc(curtoN(E[id].n)) + '</h3><span>' + v.length + ' treinos</span></div><svg class="pn-ln" viewBox="0 0 260 66" preserveAspectRatio="none" aria-hidden="true"><path d="M' + pts + '"/></svg><b class="pn-n">' + fmtN(v[v.length - 1], 1) + '<small>kg</small></b><span class="pn-s">' + (v[v.length - 1] !== v[0] ? 'Era ' + fmtN(v[0], 1) + ' kg em ' + dataBR(P[0][0]) : 'Mesma carga desde ' + dataBR(P[0][0])) + '</span></button>');
}
function semana() {
  var hoje = hojeISO(), w0 = semanaISO(hoje), dias = {}, E = dadosEvo(), n = 0, prev = diasDeTreino().length;
  Object.keys(E.ex).forEach(function (k) { E.ex[k].p.forEach(function (q) { dias[q[0]] = 1; }); }); (E.cardio || []).forEach(function (c) { dias[c[0]] = 1; });
  var h = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(function (l, i) { var d = mais(w0, i), ok = !!dias[d]; if (ok) n++; return '<span class="' + (ok ? 'f' : '') + (d === hoje ? ' h' : '') + '"><i></i>' + l + '</span>'; }).join('');
  return el('pn-w', '<div class="pn-h"><h3>Semana</h3><span>' + (prev ? n + ' de ' + prev + ' treinos' : n + (n === 1 ? ' treino' : ' treinos')) + '</span></div><div class="pn-se">' + h + '</div>');
}
var ult = '';
function pinta() {
  try {
    var pg = D.querySelector('#app .pg-t'), a = D.getElementById('glpn');
    if (!pg || !larga.matches || !D.documentElement.classList.contains('gl') || typeof SNAP === 'undefined' || !SNAP) { if (a) a.remove(); ult = ''; D.documentElement.classList.remove('pn-on'); return; }
    var h = dieta() + '<div class="pn-r">' + carga() + semana() + '</div>';
    if (!a) { a = D.createElement('aside'); a.id = 'glpn'; a.setAttribute('aria-label', 'Resumo do dia'); a.addEventListener('click', clica); pg.appendChild(a); ult = ''; }
    D.documentElement.classList.add('pn-on'); if (h !== ult) { a.innerHTML = h; ult = h; }
  } catch (e) { var b = D.getElementById('glpn'); if (b) b.remove(); D.documentElement.classList.remove('pn-on'); }
}
function clica(ev) {
  var b = ev.target.closest('[data-pn]'); if (!b) return; var k = b.dataset.pn;
  if (k === 'ref') { var c = D.querySelector('#app .plano-' + b.dataset.t + ' button.ck[data-j="' + b.dataset.j + '"]'); if (c) { c.click(); aviso(b.textContent.replace(/^Marcar /, '').replace(/^./, function (x) { return x.toUpperCase(); }) + ': refeição marcada'); } }
  else if (k === '250' || k === '500') { var g = D.querySelector('#app .agua [data-ml="' + k + '"]'); if (g) { g.click(); aviso(k + ' ml de água somados'); } }
  else if (k === 'ex') abrirExercicio(b.dataset.id);
  setTimeout(pinta, 40);
}
/* a aba Dieta fica com as refeições numa coluna e os registros do dia na outra */
function refeicoes() {
  D.querySelectorAll('#app .pg-d > div').forEach(function (pl) { if (pl.querySelector(':scope > .gl-refs')) return; var as = pl.querySelectorAll(':scope > article.ref'); if (!as.length) return; var w = D.createElement('div'); w.className = 'gl-refs'; pl.insertBefore(w, as[0]); as.forEach(function (x) { w.appendChild(x); }); });
  colunas();
}
/* duas colunas só no plano e no treino que estão à mostra (quem mostra e esconde é o próprio app) */
function colunas() { D.querySelectorAll('#app .pg-d > div, #app .sess').forEach(function (x) { x.classList.remove('pn-2'); if (larga.matches && (x.classList.contains('sess') || x.querySelector(':scope > .gl-refs')) && getComputedStyle(x).display !== 'none') x.classList.add('pn-2'); }); }
var tm = 0; function ja() { clearTimeout(tm); tm = setTimeout(function () { refeicoes(); pinta(); }, 90); }
function inicia() {
  ja(); D.addEventListener('change', function () { colunas(); ja(); }, true); if (larga.addEventListener) larga.addEventListener('change', ja);
  try { new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) { var t = L[i].target; if (t.nodeType === 3) t = t.parentNode; if (t && t.closest && (t.closest('#glpn') || t.closest('#glrs'))) continue; return ja(); } }).observe(D.getElementById('app'), { childList: true, subtree: true, characterData: true }); } catch (e) {}
}
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', inicia); else inicia();
window.PAINEL = { pinta: pinta };
})();
