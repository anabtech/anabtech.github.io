/* Análise de execução por vídeo: BlazePose Heavy (Google, Apache 2.0), 33 pontos do corpo, rodando no navegador.
   Execucao.processar(video) -> quadros com os pontos; Execucao.medir(quadros, familia, vista) -> repetições, medidas e achados. */
(function () {
  const BASE = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || 'postura/';
  let modelo = null, carr = null;
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('script')); document.head.appendChild(s); });
  async function carregar() {
    if (modelo) return modelo;
    if (!carr) carr = (async () => { if (!window.tf) await script(BASE + 'tf.min.js'); try { await tf.setBackend('webgl'); } catch (e) { await tf.setBackend('cpu'); } await tf.ready();
      modelo = await tf.loadGraphModel(BASE + 'blazepose-heavy.json'); return modelo; })().catch(e => { carr = null; throw e; });
    return carr;
  }
  const sig = v => 1 / (1 + Math.exp(-v));
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cg = cv.getContext('2d', { willReadFrequently: true });
  function inferir(src, W, H, r) {
    const k = 256 / r.l; cg.fillStyle = '#000'; cg.fillRect(0, 0, 256, 256); cg.drawImage(src, 0, 0, W, H, -(r.cx - r.l / 2) * k, -(r.cy - r.l / 2) * k, W * k, H * k);
    const [ld, fl, wd] = tf.tidy(() => modelo.execute(tf.browser.fromPixels(cv).toFloat().div(255).expandDims(0), ['Identity_2', 'Identity_3', 'Identity_4']));
    const v = ld.dataSync(), flag = fl.dataSync()[0], w3 = wd.dataSync(); ld.dispose(); fl.dispose(); wd.dispose();
    const kp = []; for (let i = 0; i < 33; i++) kp.push({ x: r.cx - r.l / 2 + v[i * 5] / k, y: r.cy - r.l / 2 + v[i * 5 + 1] / k, s: Math.min(sig(v[i * 5 + 3]), sig(v[i * 5 + 4])) });
    /* pontos em 3D (metros, origem no quadril): dão o ângulo real da articulação, mesmo com a câmera um pouco fora de posição */
    const w = []; for (let i = 0; i < 33; i++) w.push([Math.round(w3[i * 3] * 1000), Math.round(w3[i * 3 + 1] * 1000), Math.round(w3[i * 3 + 2] * 1000)]);
    return { kp, flag, w };
  }
  function roiDe(kp, W, H) { const P = kp.filter(p => p.s > .3); if (P.length < 6) return null; const xs = P.map(p => p.x), ys = P.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, l: Math.max(Math.max(x1 - x0, y1 - y0) * 1.35, Math.max(W, H) * .25) }; }
  function quadro(src, W, H, st) {
    let r = inferir(src, W, H, st.roi || { cx: W / 2, cy: H / 2, l: Math.max(W, H) });
    if (!st.roi && r.flag > .3) { const n = roiDe(r.kp, W, H); if (n) r = inferir(src, W, H, n); }
    st.roi = r.flag > .3 ? roiDe(r.kp, W, H) : null;
    return r;
  }
  const ir = (v, t) => new Promise(ok => { let f = false; const fim = () => { if (f) return; f = true; v.removeEventListener('seeked', fim); ok(); }; v.addEventListener('seeked', fim); setTimeout(fim, 4000); v.currentTime = t; });
  async function duracao(v) { if (v.readyState < 1) await new Promise((ok, no) => { v.addEventListener('loadedmetadata', ok, { once: true }); v.addEventListener('error', () => no(new Error('video')), { once: true }); });
    if (!isFinite(v.duration)) { await ir(v, 1e7); await ir(v, 0); } return isFinite(v.duration) ? v.duration : 0; }
  async function processar(v, o) {
    o = o || {}; await carregar(); const dur = Math.min(await duracao(v), o.max || 30), fps = o.fps || 10, W = v.videoWidth, H = v.videoHeight, st = {}, Q = [];
    if (!dur || !W) throw new Error('video');
    const n = Math.floor(dur * fps);
    for (let i = 0; i < n; i++) { await ir(v, i / fps); const r = quadro(v, W, H, st);
      Q.push({ t: Math.round(i / fps * 100) / 100, f: Math.round(r.flag * 100) / 100, k: r.kp.map(p => [Math.round(p.x), Math.round(p.y), Math.round(p.s * 100)]), w: r.w });
      if (o.onProg) o.onProg((i + 1) / n); if (o.parar && o.parar()) break; }
    return { W, H, fps, q: Q };
  }

  /* ---------- geometria ---------- */
  const I = { nariz: 0, orelha: [7, 8], ombro: [11, 12], cotovelo: [13, 14], punho: [15, 16], quadril: [23, 24], joelho: [25, 26], tornozelo: [27, 28], calcanhar: [29, 30], ponta: [31, 32] };
  const P = (q, i) => ({ x: q.k[i][0], y: q.k[i][1], s: q.k[i][2] / 100 });
  const ang = (a, b, c) => { const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y], d = Math.hypot(...v1) * Math.hypot(...v2); return d ? Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / d))) * 180 / Math.PI : 180; };
  const vert = (a, b) => Math.abs(Math.atan2(b.x - a.x, -(b.y - a.y)) * 180 / Math.PI); // inclinação de a→b em relação à vertical (0 = em pé)
  const P3 = (q, i) => q.w[i];
  const ang3 = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]], d = Math.hypot(...u) * Math.hypot(...v); return d ? Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / d))) * 180 / Math.PI : 180; };
  const vert3 = (a, b) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = Math.hypot(...u); return d ? Math.acos(Math.max(-1, Math.min(1, -u[1] / d))) * 180 / Math.PI : 0; }; // 0 = em pé (y aponta para baixo)
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
  const pct = (a, p) => { const s = a.filter(isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))] : NaN; };
  function suave(a) { const m = a.map((v, i) => med(a.slice(Math.max(0, i - 1), i + 2))); return m.map((v, i) => { const w = m.slice(Math.max(0, i - 1), i + 2); return w.reduce((s, x) => s + x, 0) / w.length; }); }
  const r1 = v => Math.round(v * 10) / 10, r0 = v => Math.round(v);

  /* frente ou lado: largura dos ombros comparada ao comprimento do tronco */
  function vistaAuto(Q) { const r = med(Q.map(q => { const a = P(q, 11), b = P(q, 12), c = P(q, 23), d = P(q, 24); return Math.abs(a.x - b.x) / (dist({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, { x: (c.x + d.x) / 2, y: (c.y + d.y) / 2 }) || 1); })); return r > .45 ? 'frente' : 'lado'; }
  /* lado do corpo virado para a câmera: o de pontos mais visíveis */
  function ladoVisivel(Q) { const s = l => Q.reduce((t, q) => t + [11, 13, 15, 23, 25, 27].reduce((u, i) => u + q.k[i + l][2], 0), 0); return s(0) >= s(1) ? 0 : 1; }
  function sinais(q, l) {
    const om = P(q, 11 + l), co = P(q, 13 + l), pu = P(q, 15 + l), qd = P(q, 23 + l), jo = P(q, 25 + l), to = P(q, 27 + l), ca = P(q, 29 + l), po = P(q, 31 + l);
    const O = P3(q, 11 + l), C = P3(q, 13 + l), U = P3(q, 15 + l), Qd = P3(q, 23 + l), J = P3(q, 25 + l), T = P3(q, 27 + l);
    return { joelho: ang3(Qd, J, T), quadril: ang3(O, Qd, J), cotovelo: ang3(O, C, U), tronco: vert3(Qd, O), braco: ang3(Qd, O, C), ubraco: vert3(O, C), linha: ang3(O, Qd, T),
      j2: ang(qd, jo, to), t2: vert(qd, om),
      om, co, pu, qd, jo, to, ca, po, perna: dist(qd, jo) + dist(jo, to), torso: dist(om, qd) };
  }
  /* joelho para dentro, visto de frente: ângulo do joelho fora da linha quadril–tornozelo, positivo quando vai para o meio do corpo */
  function valgo(q) { let m = 0; const cx = (P(q, 27).x + P(q, 28).x) / 2; [0, 1].forEach(l => { const a = P(q, 23 + l), j = P(q, 25 + l), t = P(q, 27 + l), lin = a.x + (t.x - a.x) * ((j.y - a.y) / ((t.y - a.y) || 1)), d = 180 - ang(a, j, t); if (Math.sign(cx - j.x) === Math.sign(j.x - lin) && Math.abs(j.x - lin) > 2) m = Math.max(m, d); }); return m; }

  function repeticoes(x, t, minAmp) {
    const lo = pct(x, .04), hi = pct(x, .96), amp = hi - lo; if (!(amp >= minAmp)) return { reps: [], lo, hi, amp };
    const ini = med(x.slice(0, 3)), repHi = Math.abs(ini - hi) < Math.abs(ini - lo), u = x.map(v => repHi ? (hi - v) / amp : (v - lo) / amp), R = [];
    let i0 = -1, im = -1;
    for (let i = 0; i < u.length; i++) {
      if (i0 < 0) { if (u[i] > .3) { let j = i; while (j > 0 && u[j - 1] > .12 && u[j - 1] < u[j] + .02) j--; i0 = j; im = i; } }
      else { if (u[i] > u[im]) im = i; if (u[i] < .2 || i === u.length - 1) { if (u[im] > .6 && i - i0 >= 3) R.push({ i0, im, i1: i, parcial: u[i] >= .2 }); i0 = -1; } }
    }
    return { reps: R.filter(r => !r.parcial || R.length === 1), lo, hi, amp, repHi };
  }

  function medir(dados, fam, vista, nomeEx) {
    const F = (window.Familias || {}).FAM || {}, cfg = F[fam] || F.agach, Q = dados.q.filter(q => q.f > .3);
    if (Q.length < 8) return { erro: 'pessoa', reps: [], achados: [{ nivel: 'atencao', txt: 'Não encontrei uma pessoa de corpo inteiro no vídeo.' }] };
    vista = vista || vistaAuto(Q); let l = ladoVisivel(Q);
    const nx = String(nomeEx || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const S = [Q.map(q => sinais(q, 0)), Q.map(q => sinais(q, 1))], t = Q.map(q => q.t), nome = cfg.sinal;
    const serieDe = k => vista === 'frente' ? suave(S[0].map((s, i) => (s[nome] + S[1][i][nome]) / 2)) : suave(S[k].map(s => s[nome]));
    if (fam === 'gluteo' && vista === 'lado') { const a0 = serieDe(0), a1 = serieDe(1); l = (pct(a0, .96) - pct(a0, .04)) >= (pct(a1, .96) - pct(a1, .04)) ? 0 : 1; }
    const x = serieDe(l), A = S[l], B = S[1 - l], D = repeticoes(x, t, fam === 'core' ? 12 : 18);
    const visib = r0(med(Q.map(q => (vista === 'frente' ? [11, 12, 23, 24, 25, 26, 27, 28] : [11, 13, 23, 25, 27].map(i => i + l)).reduce((u, i) => u + q.k[i][2], 0) / (vista === 'frente' ? 8 : 5))));
    /* em que sentido do ângulo está a fase concêntrica (a de fazer força): subindo = estendendo */
    const conSobe = { agach: true, joelho: !/flexora/.test(nx), quadril: true, empurrar: true, puxar: false, braco: /triceps|frances|testa/.test(nx), ombro: true, gluteo: !/aducao|adutora/.test(nx), core: false }[fam] !== false;
    const out = { fam, vista, mao: vista === 'frente' ? -1 : 15 + l, lado: l ? 'direito' : 'esquerdo', visib, serie: { t, v: x.map(r1), nome }, reps: [], cols: [], achados: [] };
    const ach = (nivel, txt) => out.achados.push({ nivel, txt });
    if (visib < 70) ach('atencao', 'Pontos do corpo pouco visíveis neste vídeo (' + visib + '%). As medidas abaixo podem estar erradas: peça um vídeo com o corpo inteiro, de perto e com mais luz.');
    const tr = suave(A.map(s => s.tronco)), ub = suave(A.map(s => s.ubraco)), jo = suave(A.map(s => s.joelho)), qd = suave(A.map(s => s.quadril)), ct = vista === 'frente' ? suave(A.map((s, i) => (s.cotovelo + B[i].cotovelo) / 2)) : suave(A.map(s => s.cotovelo)), br = suave(A.map((s, i) => vista === 'frente' ? (s.braco + B[i].braco) / 2 : s.braco));
    const perna = med(A.map(s => s.perna)) || 1, torso = med(A.map(s => s.torso)) || 1;
    const faixa = (a, i0, i1, f) => f(...a.slice(i0, i1 + 1));
    const C = (k, tt, un) => out.cols.push({ k, t: tt, un });
    const peVis = med(Q.map(q => Math.min(q.k[29 + l][2], q.k[31 + l][2])));
    /* corpo cortado: ombro ou tornozelo fora da imagem em boa parte do vídeo (o modelo "inventa" o que não vê) */
    const fora = Q.filter(q => [11 + l, 27 + l].some(i => q.k[i][0] < 0 || q.k[i][1] < dados.H * .02 || q.k[i][0] > dados.W || q.k[i][1] > dados.H * .985)).length / Q.length;
    if (fora > .3) ach('atencao', 'O corpo não aparece inteiro no vídeo (ombros ou pés ficam fora). As medidas não são confiáveis: peça um vídeo de corpo inteiro.');
    /* escala (metros por pixel) pelo tronco: comprimento em 3D dividido pelo comprimento na imagem */
    const mpp = med(Q.map(q => { const a = P3(q, 11 + l), b = P3(q, 23 + l), d2 = dist(P(q, 11 + l), P(q, 23 + l)); return d2 > 5 ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 1000 / d2 : NaN; }).filter(isFinite)) || 0;
    /* carga: o punho do lado visível (de frente, o meio dos dois punhos) acompanha a barra ou o halter */
    const mao = Q.map((q, i) => vista === 'frente' ? { x: (A[i].pu.x + B[i].pu.x) / 2, y: (A[i].pu.y + B[i].pu.y) / 2 } : A[i].pu), maoY = suave(mao.map(p => p.y)), maoX = suave(mao.map(p => p.x));
    const comCarga = ['agach', 'quadril', 'empurrar', 'puxar'].includes(fam) && /barra|smith|terra|stiff|supino|desenvolvimento|remada|halter|kettlebell|rack|frontal|sumo|goblet|puxada|push|bom dia|hip thrust/.test(nx), coxa = pct(A.map(s => dist(s.qd, s.jo)), .9) || 1;
    const baseCalc = med(A.slice(0, 4).map(s => s.po.y - s.ca.y));
    const DEF = {
      agach: () => { C('prof', 'Flexão do joelho', '°'); if (vista === 'lado') { C('paral', 'Quadril abaixo do joelho', '%'); C('tronco', 'Inclinação do tronco', '°'); C('calc', 'Calcanhar sobe', '%'); } else C('valgo', 'Joelho para dentro', '°'); },
      joelho: () => { C('prof', 'Amplitude do joelho', '°'); },
      quadril: () => { C('flex', 'Flexão do quadril', '°'); C('joelhoF', 'Flexão do joelho', '°'); C('lock', 'Extensão no topo', '°'); C('barra', 'Mãos à frente do pé', '%'); },
      empurrar: () => { C('cotMin', 'Cotovelo embaixo', '°'); C('cotMax', 'Cotovelo em cima', '°'); if (vista === 'frente') C('assim', 'Diferença entre os lados', '%'); },
      puxar: () => { C('cotMin', 'Cotovelo no fim', '°'); C('cotMax', 'Cotovelo estendido', '°'); C('balanco', 'Balanço do tronco', '°'); },
      braco: () => { C('ampl', 'Amplitude do cotovelo', '°'); C('deriva', 'Movimento do braço', '°'); C('balanco', 'Balanço do tronco', '°'); },
      ombro: () => { C('elev', 'Elevação do braço', '°'); C('cotP', 'Cotovelo no alto', '°'); C('balanco', 'Balanço do tronco', '°'); },
      gluteo: () => { C('ampl', 'Amplitude do quadril', '°'); C('joelhoA', 'Joelho varia', '°'); C('balanco', 'Balanço do tronco', '°'); },
      core: () => { C('ampl', 'Amplitude do quadril', '°'); }
    };
    (DEF[fam] || DEF.agach)();
    if (comCarga && mpp) { C('vel', 'Velocidade concêntrica', ' m/s'); if (vista === 'lado') C('desv', 'Desvio horizontal da carga', ' cm'); }
    D.reps.forEach(r => {
      const { i0, im, i1 } = r, m = {}, mx = (a) => faixa(a, i0, i1, Math.max), mn = (a) => faixa(a, i0, i1, Math.min);
      const f1 = r1(t[im] - t[i0]), f2 = r1(t[i1] - t[im]);
      m.prof = r0(180 - mn(jo)); m.tronco = r0(mx(tr)); m.balanco = r0(mx(tr) - mn(tr));
      /* calcanhar: só quando calcanhar e ponta do pé estão bem visíveis no vídeo */
      m.calc = peVis >= 65 ? r1(Math.max(0, faixa(A.map(s => s.po.y - s.ca.y), i0, i1, Math.max) - baseCalc) / perna * 100) : null;
      m.valgo = r0(Math.max(...Q.slice(i0, i1 + 1).map(valgo)));
      const ib = qd.indexOf(mn(qd), i0); /* ponto mais baixo do quadril na repetição */
      m.flex = r0(180 - mn(qd)); m.joelhoF = r0(180 - jo[ib]); m.lock = r0(mx(qd));
      const frente = Math.sign(A[i0].po.x - A[i0].ca.x) || 1; m.barra = r0(Math.max(...A.slice(i0, i1 + 1).map(s => frente * (s.pu.x - (s.ca.x + s.po.x) / 2))) / perna * 100);
      m.cotMin = r0(mn(ct)); m.cotMax = r0(mx(ct)); m.ampl = fam === 'braco' ? r0(mx(ct) - mn(ct)) : r0(mx(qd) - mn(qd)); m.deriva = r0(mx(ub) - mn(ub));
      m.assim = r1(Math.max(...A.slice(i0, i1 + 1).map((s, k) => Math.abs(s.pu.y - B[i0 + k].pu.y))) / torso * 100);
      m.elev = r0(mx(br)); m.cotP = r0(ct[im]); m.joelhoA = r0(mx(jo) - mn(jo));
      /* quadril sobe antes do tronco (terra): na subida, quando o joelho já estendeu metade, o quadril abriu menos de um quarto */
      const [sa, sb] = D.repHi ? [im, i1] : [i0, im]; /* trecho da subida */
      if (fam === 'quadril' && m.joelhoF > 40) { const j0 = jo[sa], j1 = jo[sb], q0 = qd[sa], q1 = qd[sb]; for (let k = sa; k <= sb; k++) if ((jo[k] - j0) / ((j1 - j0) || 1) >= .5) { m.sobe = (qd[k] - q0) / ((q1 - q0) || 1) < .25; break; } }
      const f1con = (!D.repHi) === conSobe; /* a primeira metade da repetição sobe o ângulo quando o vídeo começa na posição fechada */
      /* paralela: quanto o quadril desce em relação ao joelho, em % do comprimento da coxa (positivo = abaixo do joelho) */
      m.paral = r0(Math.max(...A.slice(i0, i1 + 1).map(s => s.qd.y - s.jo.y)) / coxa * 100);
      { const [ca, cb] = f1con ? [i0, im] : [im, i1], dt = t[cb] - t[ca]; m.vel = mpp && dt > 0 ? Math.round(Math.abs(maoY[cb] - maoY[ca]) * mpp / dt * 100) / 100 : null;
        m.desv = mpp ? r0((faixa(maoX, i0, i1, Math.max) - faixa(maoX, i0, i1, Math.min)) * mpp * 100) : null; }
      out.reps.push({ t0: t[i0], tm: t[im], t1: t[i1], exc: f1con ? f2 : f1, con: f1con ? f1 : f2, m });
    });
    const R = out.reps, n = R.length, md = k => n ? R.reduce((s, r) => s + r.m[k], 0) / n : NaN, var_ = k => n > 1 ? Math.max(...R.map(r => r.m[k])) - Math.min(...R.map(r => r.m[k])) : 0, alg = k => R.some(r => r.m[k]);
    if (!n) {
      if (fam === 'core') { const li = r0(med(A.map(s => s.linha))); out.cols = [{ k: 'linha', t: 'Linha ombro–quadril–pé', un: '°' }]; out.iso = { linha: li, seg: r1(t[t.length - 1] - t[0]) };
        ach(li < 165 ? 'atencao' : 'ok', li < 165 ? `Corpo fora de linha (${li}°): quadril caído ou alto demais.` : `Corpo alinhado (${li}°) durante ${out.iso.seg} s.`); }
      else ach('atencao', 'Não identifiquei repetições completas. O vídeo precisa mostrar o movimento inteiro, do começo ao fim.');
      return out;
    }
    const regra = {
      agach: () => { if (vista === 'lado') { const pp = md('paral'); /* de lado, a profundidade vem da altura do quadril em relação ao joelho: é mais firme que o ângulo, que o modelo subestima no agachamento fundo */
          if (pp >= -8) ach('ok', 'Boa profundidade: o quadril desce até a altura do joelho ou abaixo.'); else if (pp >= -30) ach('info', 'Fica um pouco acima da paralela: o quadril para antes da altura do joelho.'); else ach('atencao', 'Amplitude curta: o quadril fica bem acima do joelho.'); }
        else if (md('prof') < 80) ach('atencao', `Amplitude curta: o joelho flexiona ${r0(md('prof'))}° (menos de 90°).`); else ach('ok', `Boa amplitude: joelho flexiona ${r0(md('prof'))}°.`);
        if (vista === 'lado') { if (md('tronco') > 60) ach('atencao', `Tronco muito inclinado à frente (${r0(md('tronco'))}°).`); if (peVis >= 65 && md('calc') > 6) ach('atencao', 'O calcanhar sai do chão na descida.'); }
        else if (Math.max(...R.map(r => r.m.valgo)) > 12) ach('atencao', `Joelho entra para dentro (até ${Math.max(...R.map(r => r.m.valgo))}°).`); else ach('ok', 'Joelhos alinhados com os pés.');
        if (var_('prof') > 15) ach('info', `A profundidade varia ${r0(var_('prof'))}° entre as repetições.`); },
      joelho: () => { if (md('prof') < 60) ach('atencao', `Amplitude curta no joelho (${r0(md('prof'))}°).`); else ach('ok', `Amplitude do joelho: ${r0(md('prof'))}°.`); },
      quadril: () => { if (md('lock') < (vista === 'lado' ? 162 : 150)) ach('atencao', `Não finaliza a extensão do quadril no topo (${r0(md('lock'))}°).`); else ach('ok', 'Finaliza a extensão do quadril no topo.');
        if (vista === 'lado' && md('barra') > 25) ach('atencao', 'A carga se afasta do corpo: as mãos passam bem à frente do meio do pé.'); if (alg('sobe')) ach('atencao', 'O quadril sobe antes do tronco na saída do chão.');
        if (var_('flex') > 15) ach('info', `A flexão do quadril varia ${r0(var_('flex'))}° entre as repetições.`); },
      empurrar: () => { if (md('cotMin') > 100) ach('atencao', `Amplitude curta: o cotovelo só fecha até ${r0(md('cotMin'))}°.`); else ach('ok', `Boa amplitude: cotovelo fecha até ${r0(md('cotMin'))}°.`);
        if (md('cotMax') < 150) ach('info', `Não estende os cotovelos por completo no final (${r0(md('cotMax'))}°).`); if (vista === 'frente' && md('assim') > 8) ach('atencao', 'Um lado sobe antes do outro.'); },
      puxar: () => { if (md('balanco') > 20) ach('atencao', `Balanço do tronco para puxar (${r0(md('balanco'))}°).`); else ach('ok', 'Tronco estável durante a puxada.'); if (md('cotMax') < 150) ach('info', `Não alonga por completo na volta (cotovelo a ${r0(md('cotMax'))}°).`); },
      braco: () => { if (md('ampl') < 90) ach('atencao', `Amplitude curta no cotovelo (${r0(md('ampl'))}°).`); else ach('ok', `Boa amplitude no cotovelo (${r0(md('ampl'))}°).`); if (md('deriva') > 25) ach('atencao', `O braço se move junto (${r0(md('deriva'))}°): o cotovelo deveria ficar parado.`); if (md('balanco') > 12) ach('atencao', `Balanço do tronco para ajudar (${r0(md('balanco'))}°).`); },
      ombro: () => { if (md('elev') < 70) ach('atencao', `Amplitude curta: o braço sobe ${r0(md('elev'))}°.`); else if (md('elev') > 110) ach('info', `O braço sobe acima da linha do ombro (${r0(md('elev'))}°).`); else ach('ok', `Elevação até ${r0(md('elev'))}°.`); if (md('balanco') > 12) ach('atencao', `Balanço do tronco para ajudar (${r0(md('balanco'))}°).`); },
      gluteo: () => { ach('ok', `Amplitude do quadril: ${r0(md('ampl'))}°.`); if (md('balanco') > 12) ach('atencao', `O tronco se move junto (${r0(md('balanco'))}°): o movimento deveria vir só do quadril.`); },
      core: () => { ach('ok', `Amplitude: ${r0(md('ampl'))}°.`); }
    };
    (regra[fam] || regra.agach)();
    if (comCarga && mpp && n >= 3) { const vs = R.map(r => r.m.vel).filter(x => x > 0), best = Math.max(...vs), ult = vs[vs.length - 1]; if (vs.length >= 3 && best > 0 && (best - ult) / best > .2) ach('info', `Perda de velocidade de ${r0((best - ult) / best * 100)}% entre a repetição mais rápida e a última (sinal de fadiga).`); }
    if (comCarga && mpp && vista === 'lado' && (fam === 'agach' || fam === 'quadril') && md('desv') > 12) ach('info', `A carga se desloca ${r0(md('desv'))} cm para frente e para trás; o ideal é subir e descer quase em linha reta.`);
    const exc = R.reduce((s, r) => s + r.exc, 0) / n;
    if (exc < 1 && fam !== 'core') ach('info', `Fase excêntrica rápida (${r1(exc).toString().replace('.', ',')} s em média): dá para controlar mais.`);
    if (n > 1 && R[n - 1].con > R[0].con * 1.5 && R[n - 1].con - R[0].con > .4) ach('info', 'A última repetição foi bem mais lenta que a primeira (perto da falha).');
    return out;
  }
  /* pontos de um instante qualquer, interpolados entre dois quadros (para desenhar o esqueleto sobre o vídeo) */
  function pontosEm(dados, t) { const Q = dados.q; if (!Q.length) return null; let i = Math.min(Q.length - 1, Math.max(0, Math.floor(t * dados.fps))); const a = Q[i], b = Q[Math.min(Q.length - 1, i + 1)], f = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
    if (!a) return null; return a.k.map((p, j) => [p[0] + (b.k[j][0] - p[0]) * f, p[1] + (b.k[j][1] - p[1]) * f, Math.min(p[2], b.k[j][2])]); }
  const OSSOS = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [27, 31], [28, 30], [30, 32], [28, 32], [7, 8]];
  window.Execucao = { carregar, processar, medir, pontosEm, vistaAuto, OSSOS };
})();
