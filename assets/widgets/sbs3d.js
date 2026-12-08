/* =========================================================
   State Boundary Surface in p′–q–v space（三維狀態邊界面，u11、u12、u14、final）
   自製正交投影 + SVG，畫家演算法（由遠到近排序）。
   host：<div id="w-u11-sbs3d" class="sbs3d" data-preset="nc" data-title="…"></div>
   preset：nc（F-9／u11）、oc（F-10／u12）、wall（F-14）、cam（u14 Cam-clay SBS）、k0（F-15）
   座標：p′ 向右、q 向上、v 朝觀看者增加（往後 v 變小，同 Atkinson & Bransby）。
   參數：N = 3.25、Γ = 3.1、λ = 0.2、κ = 0.05、h = 0.6、M = 1（或 0.9）；N − Γ = λ − κ（原始 Cam-clay）。
   除錯：window.SBS3D._setView(yaw°, pitch°, i)、SBS3D.model(...)
   ========================================================= */
(function (root) {
  'use strict';
  const ln = Math.log, exp = Math.exp, PI = Math.PI;
  const SOIL = { N: 3.25, G: 3.1, lam: 0.2, kap: 0.05, h: 0.6 };

  const PRESETS = {
    nc: { name: 'F-9 · NC p′0 = 200: CIUC + CIDC', mode: 'hv', pm: 200, p0: 200, tests: ['U', 'D'], vlo: 1.95, vhi: 2.45, wall: false },
    oc: { name: 'F-10 · OC 200 → 10: CIUC', mode: 'hv', pm: 200, p0: 10, tests: ['U'], section: true, vlo: 2.19, vhi: 2.42, wall: true },
    wall: { name: 'F-14 · elastic wall → yield', mode: 'cc', pm: 200, p0: 10, tests: ['Y'], vertex: true, vlo: 2.19, vhi: 2.42, wall: true },
    cam: { name: 'Cam-clay SBS · NC 200 CIUC', mode: 'cc', pm: 200, p0: 200, tests: ['U'], vertex: true, vlo: 2.1, vhi: 2.45, wall: true },
    k0: { name: 'F-15 · K0-NCL (K0 = 0.5)', mode: 'cc', pm: 200, p0: 200, tests: [], k0: 0.5, vlo: 1.95, vhi: 2.45, wall: false }
  };

  /* ---------- 幾何與考題數字（純函式，可在 JXA 測試） ---------- */
  function model(P) {
    const { N, G, lam, kap, M, h, mode, pm, p0 } = P;
    const lk = lam - kap;
    const pe = v => exp((N - v) / lam);                                  // NCL 上同 v 的 p′
    const pcs = v => exp((G - v) / lam);                                 // CSL 上同 v 的 p′
    const camP = (v, eta) => exp((G + lk - v - lk * eta / M) / lam);     // Cam-clay 截面（以 η 為參數）
    const camQ = (p, v) => M * p / lk * (G + lk - v - lam * ln(p));
    const camV = (p, q) => G + lk - lam * ln(p) - lk * q / (M * p);
    const pT = v => (M - h) * pcs(v) / (3 - h);                          // Hvorslev ∩ 無拉力
    const hvQ = (p, v) => (M - h) * pcs(v) + h * p;
    const p3 = v => camP(v, 3);                                          // Cam-clay ∩ 無拉力（η = 3）
    const sbsQ = (p, v) => {
      const q = (mode === 'cc' || p >= pcs(v)) ? camQ(p, v) : hvQ(p, v);
      return Math.max(0, Math.min(q, 3 * p));
    };
    const vm = N - lam * ln(pm), vk = vm + kap * ln(pm), v0 = vk - kap * ln(p0);
    const vw = p => vk - kap * ln(p);                                    // 膨脹線（彈性牆底）
    const pX = exp((G - vk) / lk);
    const R = { lk, pe, pcs, camP, camQ, camV, pT, hvQ, p3, sbsQ, vm, vk, v0, vw, pX, vX: vw(pX), pe0: pe(v0), Rp: pm / p0, paths: [] };
    (P.tests || []).forEach(t => {
      const pts = [[p0, 0, v0]];
      const o = { type: t, pts };
      if (t === 'U' || t === 'Y') {
        const qy = sbsQ(p0, v0);
        o.qy = qy; o.uy = qy / 3; o.etay = qy / p0;
        if (qy > 1e-6) pts.push([p0, qy, v0]);
        if (t === 'U') {
          const pf = pcs(v0), n = 60;
          for (let i = 1; i < n; i++) { const p = p0 + (pf - p0) * i / n; pts.push([p, sbsQ(p, v0), v0]); }
          pts.push([pf, M * pf, v0]);
          Object.assign(o, { pf, qf: M * pf, vf: v0, su: M * pf / 2, uf: p0 + M * pf / 3 - pf });
        }
      } else if (t === 'D') {                                            // NC CIDC：q = 3(p′ − p′0)，沿 Roscoe 面
        const pf = 3 * p0 / (3 - M), n = 60;
        for (let i = 1; i <= n; i++) { const p = p0 + (pf - p0) * i / n, q = 3 * (p - p0); pts.push([p, q, camV(p, q)]); }
        Object.assign(o, { pf, qf: M * pf, vf: G - lam * ln(pf) });
        o.vEnd = pts[pts.length - 1][2];
        o.pef = pe(o.vf);
      }
      R.paths.push(o);
    });
    if (P.k0) { R.eta0 = 3 * (1 - P.k0) / (1 + 2 * P.k0); R.NK0 = N - lk * R.eta0 / M; }
    return R;
  }

  /* 曲面網格、線、方框範圍 */
  function geometry(P, R) {
    const { vlo, vhi, M } = P, nv = 14;
    const vs = i => vlo + (vhi - vlo) * i / nv;
    const grid = (rows, cols, f) => {
      const g = [];
      for (let i = 0; i <= rows; i++) { const r = []; for (let j = 0; j <= cols; j++) r.push(f(i, j)); g.push(r); }
      return g;
    };
    const surf = {}, lines = {};
    if (P.mode === 'hv') {
      surf.sbs = grid(nv, 10, (i, j) => { const v = vs(i), e = M * j / 10, p = R.camP(v, e); return [p, e * p, v]; });
      surf.hv = grid(nv, 5, (i, j) => { const v = vs(i), a = R.pT(v), b = R.pcs(v), p = a + (b - a) * j / 5; return [p, R.hvQ(p, v), v]; });
      surf.nt = grid(nv, 2, (i, j) => { const v = vs(i), p = R.pT(v) * j / 2; return [p, 3 * p, v]; });
    } else {
      const etas = [];
      for (let j = 0; j <= 10; j++) etas.push(M * j / 10);
      for (let j = 1; j <= 6; j++) etas.push(M + (3 - M) * j / 6);
      surf.sbs = grid(nv, etas.length - 1, (i, j) => { const v = vs(i), p = R.camP(v, etas[j]); return [p, etas[j] * p, v]; });
      surf.nt = grid(nv, 2, (i, j) => { const v = vs(i), p = R.p3(v) * j / 2; return [p, 3 * p, v]; });
    }
    // 彈性牆：膨脹線上方，頂邊 = 降伏曲線
    const pmin = Math.max(0.5, exp((R.vk - vhi) / P.kap)), pm = P.pm;
    const pw = u => pmin + (pm - pmin) * Math.pow(u, 1.7);
    surf.wall = grid(20, 5, (i, j) => { const p = pw(i / 20), v = R.vw(p); return [p, R.sbsQ(p, v) * j / 5, v]; });
    const curve = (n, f) => { const a = []; for (let i = 0; i <= n; i++) a.push(f(i / n)); return a; };
    lines.ncl = curve(40, u => { const v = vlo + (vhi - vlo) * u; return [R.pe(v), 0, v]; });
    lines.csl = curve(40, u => { const v = vlo + (vhi - vlo) * u; const p = R.pcs(v); return [p, M * p, v]; });
    lines.yc = curve(60, u => { const p = pw(u), v = R.vw(p); return [p, R.sbsQ(p, v), v]; });
    lines.sw = curve(40, u => { const p = pw(u); return [p, 0, R.vw(p)]; });
    if (R.NK0) lines.k0 = curve(40, u => { const v = vlo + (vhi - vlo) * u, p = exp((R.NK0 - v) / P.lam); return [p, R.eta0 * p, v]; });
    if (P.section) {                                                     // 等 v0 截面 O–A–B–C
      const v = R.v0, s = [[0, 0, v]], pts = {};
      pts.O = [0, 0, v];
      if (P.mode === 'hv') {
        const a = R.pT(v), b = R.pcs(v);
        pts.A = [a, 3 * a, v];
        for (let i = 0; i <= 12; i++) { const p = a + (b - a) * i / 12; s.push([p, R.hvQ(p, v), v]); }
      } else {
        const a = R.p3(v); pts.A = [a, 3 * a, v];
        for (let i = 0; i <= 12; i++) { const e = 3 - (3 - M) * i / 12, p = R.camP(v, e); s.push([p, e * p, v]); }
      }
      for (let i = 1; i <= 24; i++) { const e = M * (1 - i / 24), p = R.camP(v, e); s.push([p, e * p, v]); }
      pts.B = [R.pcs(v), M * R.pcs(v), v];
      pts.C = [R.pe(v), 0, v];
      lines.sec = s; lines.secPts = pts;
    }
    // 方框範圍
    let pmax = 0, qmax = 0;
    const scan = a => a.forEach(x => { pmax = Math.max(pmax, x[0]); qmax = Math.max(qmax, x[1]); });
    Object.keys(surf).forEach(k => surf[k].forEach(scan));
    ['ncl', 'csl', 'k0'].forEach(k => lines[k] && scan(lines[k]));
    R.paths.forEach(o => scan(o.pts));
    const sp = niceStep(pmax, 5), sq = niceStep(qmax, 5);
    const box = { pmax: Math.ceil(pmax / sp - 0.03) * sp, qmax: Math.ceil(qmax / sq - 0.03) * sq, vlo, vhi };
    // 取景用的點：底面四角、q 軸頂、所有曲面與路徑
    const fit = [[0, 0, vlo], [0, 0, vhi], [box.pmax, 0, vlo], [box.pmax, 0, vhi], [0, box.qmax, vhi]];
    Object.keys(surf).forEach(k => surf[k].forEach(r => r.forEach(x => fit.push(x))));
    ['csl', 'k0'].forEach(k => lines[k] && lines[k].forEach(x => fit.push(x)));
    R.paths.forEach(o => o.pts.forEach(x => fit.push(x)));
    return { surf, lines, box, fit };
  }

  function niceStep(range, n) {
    const raw = range / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
  }

  const api = root.SBS3D = root.SBS3D || {};
  api.model = model; api.geometry = geometry; api.PRESETS = PRESETS; api.SOIL = SOIL;
  api.viewers = api.viewers || [];
  api._setView = (yaw, pitch, i) => { const w = api.viewers[i || 0]; if (w) w.setView(yaw * PI / 180, pitch * PI / 180, false); };
  api._animView = (yaw, pitch, i) => { const w = api.viewers[i || 0]; if (w) w.setView(yaw * PI / 180, pitch * PI / 180, true); };
  if (typeof document === 'undefined') return;

  /* ---------- 繪圖 ---------- */
  const W = 760, H = 520, LP = 1.7, LQ = 1.0, LV = 1.1;
  const COL = { ink: '#000000', blue: '#1F5FA8', red: '#C0392B', gray: '#8C8C8C', band: '#D9D9D9' };
  const SURF = {
    sbs: { lo: '#EDF2F8', hi: '#93ACCD', op: 1, edge: '#8C8C8C' },
    hv: { lo: '#F3F3F3', hi: '#AFAFAF', op: 1, edge: '#8C8C8C' },
    nt: { lo: '#F6F6F6', hi: '#CDCDCD', op: 0.8, edge: '#B5B5B5' },
    wall: { lo: '#D3E0F0', hi: '#6F93C4', op: 0.5, edge: '#7F9FCB' }
  };
  const VIEWS = {
    d3: { yaw: 32, pitch: 24, label: '3D' },
    front: { yaw: 0, pitch: 0, label: 'q–p′ (front)' },
    side: { yaw: 0, pitch: -90, label: 'v–p′ (side)' },
    top: { yaw: 0, pitch: 90, label: 'top' }
  };
  const LIGHT = (() => { const l = [-0.45, 0.65, 0.62], n = Math.hypot(...l); return l.map(x => x / n); })();
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((x, i) => Math.round(x + (B[i] - x) * t)).join(',') + ')'; };
  const F1 = x => x.toFixed(1);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const FONT = '"Times New Roman", Times, serif';

  function injectCSS() {
    if (document.getElementById('sbs3d-css')) return;
    const s = document.createElement('style');
    s.id = 'sbs3d-css';
    s.textContent = `
.sbs3d .s3-layers{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:14px;margin:2px 0 10px}
.sbs3d .s3-layers label{display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--muted);white-space:nowrap}
.sbs3d .s3-layers label.off{display:none}
.sbs3d .s3-layers input{width:16px;height:16px;accent-color:var(--accent);margin:0}
.sbs3d .s3-panel{background:#fff;color:#000;border-radius:14px;padding:12px 10px 8px;margin:6px 0 4px;font-family:${FONT};font-weight:400}
.sbs3d .s3-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 18px;font-size:15px;line-height:1.5;color:#000;margin:0 auto 2px;max-width:860px}
.sbs3d .s3-legend .it{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.sbs3d .s3-legend svg{flex:none;display:block}
.sbs3d svg.s3-svg{display:block;width:100%;max-width:860px;height:auto;margin:0 auto;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;font-family:${FONT}}
.sbs3d svg.s3-svg.drag{cursor:grabbing}
.sbs3d svg.s3-svg text{font-family:${FONT};font-weight:400;fill:#000}
.sbs3d .s3-hint{text-align:center;font-size:14px;color:#000;margin:2px 0 0}
`;
    document.head.appendChild(s);
  }

  let uid = 0;
  function Viewer(host) {
    if (!host.id) host.id = 'w-sbs3d-' + (++uid);
    const body = SD.widget(host.id);
    if (!body) return null;
    host.classList.add('sbs3d');
    const pkey = PRESETS[host.dataset.preset] ? host.dataset.preset : 'nc';

    const ctl = SD.controls(body, [
      { k: 'preset', label: 'Preset 考題', type: 'select', value: pkey, options: Object.keys(PRESETS).map(k => [k, PRESETS[k].name]) },
      { k: 'mode', label: 'Surface 邊界面', type: 'select', value: PRESETS[pkey].mode, options: [['hv', 'Roscoe + Hvorslev (L7)'], ['cc', 'Original Cam-clay (L9)']] },
      { k: 'M', label: 'M', type: 'select', value: '1', options: [['1', 'M = 1 (2021)'], ['0.9', 'M = 0.9 (2020)']] }
    ], k => {
      if (k === 'preset') { ctl.set({ mode: PRESETS[ctl.preset].mode }); setLayerDefaults(); return; }
      update();
    });

    // 圖層開關
    const LAYERS = [['sbs', 'Roscoe'], ['hv', 'Hvorslev'], ['nt', 'No-tension 無拉力'], ['ncl', 'NCL'], ['csl', 'CSL'], ['wall', 'Elastic wall 彈性牆'], ['paths', 'Paths 路徑']];
    const lay = {};
    const lrow = SD.div(body, 's3-layers');
    const lbox = {};
    LAYERS.forEach(([k, t]) => {
      const lab = document.createElement('label');
      lab.innerHTML = `<input type="checkbox" checked><span>${t}</span>`;
      const inp = lab.querySelector('input');
      inp.addEventListener('change', () => { lay[k] = inp.checked; update(true); });
      lrow.appendChild(lab);
      lbox[k] = { lab, inp, span: lab.querySelector('span') };
      lay[k] = true;
    });
    function setLayerDefaults() {
      const pr = PRESETS[ctl.preset];
      LAYERS.forEach(([k]) => { lay[k] = k === 'wall' ? !!pr.wall : true; lbox[k].inp.checked = lay[k]; });
      update();
    }

    // 視角按鈕
    let viewBtns;
    const vkeys = Object.keys(VIEWS);
    viewBtns = SD.buttons(body, 'View 視角', vkeys.map(k => ({ label: VIEWS[k].label, on: () => goView(k) }))
      .concat([{ label: 'Reset 重設', on: () => goView('d3') }]));

    const panel = SD.div(body, 's3-panel');
    const legend = SD.div(panel, 's3-legend');
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('class', 's3-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'State boundary surface in p′–q–v space（可拖曳旋轉）');
    panel.appendChild(svg);
    SD.div(panel, 's3-hint', '拖曳旋轉 · 滾輪縮放（先點一下圖）· 雙擊重設 (drag to rotate, wheel to zoom)');
    const statBox = SD.div(body, '');
    const note = SD.div(body, 'w-note', '');

    /* ---------- 狀態 ---------- */
    let P, R, G;
    const view = { yaw: 0, pitch: 0, S: 200, ox: W / 2, oy: H / 2, anim: null, cur: 'd3' };
    let raf = 0;
    const dirty = () => { if (!raf) raf = requestAnimationFrame(frame); };

    // 取景：把底面、q 軸與內容的投影放進繪圖區（左、下留刻度字的空間）
    const FX0 = 84, FX1 = W - 64, FY0 = 30, FY1 = H - 60;
    function fit(yaw, pitch) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), B = G.box;
      let x0 = 1e9, x1m = -1e9, y0 = 1e9, y1m = -1e9;
      G.fit.forEach(([p, q, v]) => {
        const X = (p / B.pmax - 0.5) * LP, Y = (q / B.qmax - 0.5) * LQ, Z = ((v - B.vlo) / (B.vhi - B.vlo) - 0.5) * LV;
        const x1 = X * cy - Z * sy, z1 = X * sy + Z * cy, y2 = Y * cp - z1 * sp;
        x0 = Math.min(x0, x1); x1m = Math.max(x1m, x1); y0 = Math.min(y0, y2); y1m = Math.max(y1m, y2);
      });
      const S = Math.min((FX1 - FX0) / Math.max(1e-6, x1m - x0), (FY1 - FY0) / Math.max(1e-6, y1m - y0));
      return { S, ox: (FX0 + FX1) / 2 - S * (x0 + x1m) / 2, oy: (FY0 + FY1) / 2 + S * (y0 + y1m) / 2 };
    }
    function setView(yaw, pitch, animate) {
      pitch = Math.max(-PI / 2, Math.min(PI / 2, pitch));
      const f = fit(yaw, pitch);
      if (!animate) { view.anim = null; Object.assign(view, { yaw, pitch }, f); dirty(); return; }
      let dy = (yaw - view.yaw) % (2 * PI);
      if (dy > PI) dy -= 2 * PI; if (dy < -PI) dy += 2 * PI;
      view.anim = { a: { yaw: view.yaw, pitch: view.pitch, S: view.S, ox: view.ox, oy: view.oy }, d: { yaw: dy, pitch: pitch - view.pitch, S: f.S - view.S, ox: f.ox - view.ox, oy: f.oy - view.oy }, t0: performance.now(), dur: 550 };
      dirty();
    }
    function goView(k) {
      view.cur = k;
      viewBtns.btns.forEach((b, i) => b.classList.toggle('on', vkeys[i] === k));
      setView(VIEWS[k].yaw * PI / 180, VIEWS[k].pitch * PI / 180, true);
    }
    function markCustom() { view.cur = null; viewBtns.btns.forEach(b => b.classList.remove('on')); }

    function update(layersOnly) {
      if (!layersOnly) {
        const pr = PRESETS[ctl.preset];
        P = Object.assign({}, SOIL, pr, { mode: ctl.mode, M: +ctl.M });
        R = model(P);
        G = geometry(P, R);
        view.anim = null;
        Object.assign(view, fit(view.yaw, view.pitch));
        stats();
      }
      const cc = P.mode === 'cc';
      lbox.sbs.span.textContent = cc ? 'SBS (Cam-clay)' : 'Roscoe';
      lbox.hv.lab.classList.toggle('off', cc);
      buildLegend();
      dirty();
    }

    /* ---------- 圖例（在圖上方，不壓圖） ---------- */
    function sw(kind, o) {
      if (kind === 'fill') return `<svg width="20" height="13" viewBox="0 0 20 13"><rect x="1" y="1" width="18" height="11" fill="${o.fill}" fill-opacity="${o.op || 1}" stroke="#8C8C8C" stroke-width=".7"/></svg>`;
      if (kind === 'dot') return `<svg width="14" height="13" viewBox="0 0 14 13"><circle cx="7" cy="6.5" r="4" fill="${o.fill}" stroke="${o.c}" stroke-width="1.4"/></svg>`;
      return `<svg width="28" height="13" viewBox="0 0 28 13"><line x1="1" y1="6.5" x2="27" y2="6.5" stroke="${o.c}" stroke-width="${o.w}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/></svg>`;
    }
    function buildLegend() {
      const cc = P.mode === 'cc', it = [];
      if (lay.sbs) it.push([sw('fill', { fill: SURF.sbs.hi }), cc ? 'State boundary surface (Cam-clay)' : 'Roscoe surface']);
      if (lay.hv && !cc) it.push([sw('fill', { fill: SURF.hv.hi }), 'Hvorslev surface']);
      if (lay.nt) it.push([sw('fill', { fill: SURF.nt.hi, op: 0.8 }), 'No-tension q = 3p′']);
      if (lay.ncl) it.push([sw('line', { c: COL.ink, w: 2 }), 'NCL']);
      if (lay.csl) it.push([sw('line', { c: COL.red, w: 2.2 }), 'CSL']);
      if (lay.wall) {
        it.push([sw('fill', { fill: SURF.wall.hi, op: 0.5 }), 'Elastic wall 彈性牆']);
        it.push([sw('line', { c: COL.ink, w: 2.6 }), 'Yield curve 降伏曲線']);
      }
      if (lay.wall || (lay.paths && P.p0 < P.pm)) it.push([sw('line', { c: COL.gray, w: 1.6, dash: '5 4' }), 'Swelling line 膨脹線']);
      if (lay.paths) {
        if (R.paths.length) it.push([sw('line', { c: COL.blue, w: 2.6 }), 'Test path 試驗路徑']);
        if (R.paths.length) it.push([sw('dot', { c: COL.blue, fill: '#fff' }) + sw('dot', { c: COL.blue, fill: COL.blue }), 'start / end']);
        if (lines().k0) it.push([sw('line', { c: COL.blue, w: 2.4, dash: '8 4' }), 'K0-NCL']);
        if (lines().sec) it.push([sw('line', { c: COL.ink, w: 1.3, dash: '6 3' }), 'Section at v0: O–A–B–C']);
      }
      legend.innerHTML = it.map(x => `<span class="it">${x[0]}<span>${x[1]}</span></span>`).join('');
    }
    const lines = () => G.lines;

    /* ---------- 數字（與考題詳解一致） ---------- */
    function stats() {
      const f = (x, d) => isFinite(x) ? x.toFixed(d === undefined ? 2 : d).replace('-', '−') : '—';
      const k = ctl.preset, cc = P.mode === 'cc', defs = [];
      const add = (label, v, hl) => defs.push({ k: 'k' + defs.length, label, v, hl });
      let txt = '';
      if (k === 'nc') {
        const U = R.paths[0], D = R.paths[1];
        add('v_0（NCL，p′_0 = 200）', f(R.v0, 4));
        add('CIUC p′_f', f(U.pf) + ' kPa', true); add('CIUC q_f', f(U.qf) + ' kPa', true);
        add('CIUC s_u = q_f/2', f(U.su) + ' kPa');
        add('CIDC (p′_f, q_f)', `(${f(D.pf, 1)}, ${f(D.qf, 1)})`, true);
        add('CIDC v_f', f(D.vf, 4), true); add('CIDC p′_{e,f}', f(D.pef, 1) + ' kPa');
        txt = `不排水：v = ${f(R.v0, 4)} 的水平截線沿 Roscoe 面從 NCL 走到 CSL，p′ 由 200 降到 ${f(U.pf)}。排水：q = 3(p′ − 200) 的垂直面與 Roscoe 面的交線，v 由 ${f(R.v0, 4)} 降到 ${f(D.vf, 4)}，在 CSL 上 (${f(D.pf, 1)}, ${f(D.qf, 1)}) 破壞。兩條路徑都在同一個曲面上。`;
      } else if (k === 'oc') {
        const U = R.paths[0];
        add('v_0（p′_m = 200 → p′_0 = 10）', f(R.v0, 4)); add('R_p', f(R.Rp, 0));
        add(cc ? '碰到 SBS（降伏）q' : '碰到 Hvorslev 面 q', f(U.qy) + ' kPa', true);
        add('p′_f', f(U.pf) + ' kPa', true); add('q_f', f(U.qf) + ' kPa', true);
        add('s_u = q_f/2', f(U.su) + ' kPa'); add('u_f', f(U.uf) + ' kPa');
        txt = cc
          ? `改用 Cam-clay 邊界面時，同一個試體在 q = ${f(U.qy)} 降伏（F-14），再沿 v = ${f(R.v0, 4)} 的截線到 CSL。`
          : `彈性段在彈性牆上：p′ = 10、v = ${f(R.v0, 4)} 都不變，垂直上升到 Hvorslev 面 q = ${f(U.qy)}；之後沿 v = ${f(R.v0, 4)} 的截線（斜率 h = 0.6）走到 CSL (${f(U.pf)}, ${f(U.qf)})。黑色虛線是同一個 v 的完整截面 O–A–B–C。`;
      } else if (k === 'wall') {
        const Y = R.paths[0];
        add('v_{κ}（彈性牆）', f(R.vk, 4)); add('v_0（p′_0 = 10）', f(R.v0, 4));
        add('p′_X = p′_m/e', f(R.pX) + ' kPa');
        add('降伏 q_y = Δσ_v', f(Y.qy) + ' kPa', true); add('u_y = q_y/3', f(Y.uy) + ' kPa', true);
        add('η_y = q_y/p′_0', f(Y.etay, 3));
        txt = `彈性牆 v = ${f(R.vk, 3)} − 0.05 ln p′；牆頂就是降伏曲線，頂點 X 在 CSL 上。不排水彈性段 p′ 與 v 都不變，沿牆面垂直升到 q = ${f(Y.qy)} 才降伏${cc ? '' : '（此處用 Hvorslev 面當乾側邊界）'}。`;
      } else if (k === 'cam') {
        const U = R.paths[0];
        add('v_m（NCL，p′_m = 200）', f(R.vm, 4)); add('v_{κ}', f(R.vk, 4));
        add('X：p′_X = q_X/M', f(R.pX) + ' kPa', true); add('X：v_X', f(R.vX, 4));
        add('CIUC p′_f', f(U.pf) + ' kPa', true); add('CIUC q_f', f(U.qf) + ' kPa');
        txt = `Cam-clay 狀態邊界面：v = Γ + λ − κ − λ ln p′ − (λ − κ)q/(Mp′)，越過 CSL 延伸到乾側直到 q = 3p′。p′_m = 200 的彈性牆頂是降伏曲線，與 p′ 軸交於 e·p′_X = 200。`;
      } else {
        add('η_0 = 3(1 − K_0)/(1 + 2K_0)', f(R.eta0, 2)); add('N_{K0} = N − (λ − κ)η_0/M', f(R.NK0, 4), true);
        add('N − N_{K0}', f(P.N - R.NK0, 4)); add('Γ', f(P.G, 2));
        txt = `K0 正常壓密的試體一直在降伏，所以 K0-NCL（q = ${f(R.eta0)}p′）躺在狀態邊界面上，位於等向 NCL（η = 0）與 CSL（η = M）之間：N > N_K0 > Γ。`;
      }
      statBox.innerHTML = '';
      const put = SD.stats(statBox, defs.map(d => ({ k: d.k, label: d.label, hl: d.hl })));
      const o = {}; defs.forEach(d => { o[d.k] = d.v; });
      put(o);
      note.innerHTML = SD.rich(txt);
    }

    /* ---------- 一幀 ---------- */
    function frame(now) {
      raf = 0;
      if (view.anim) {
        const a = view.anim;
        let t = Math.min(1, ((now || performance.now()) - a.t0) / a.dur);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        for (const k in a.a) view[k] = a.a[k] + a.d[k] * e;
        if (t >= 1) view.anim = null; else dirty();
      }
      draw();
    }

    function draw() {
      const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
      const S = view.S, CX = view.ox, CY = view.oy, B = G.box;
      const prj = (p, q, v) => {
        const X = (p / B.pmax - 0.5) * LP, Y = (q / B.qmax - 0.5) * LQ, Z = ((v - B.vlo) / (B.vhi - B.vlo) - 0.5) * LV;
        const x1 = X * cy - Z * sy, z1 = X * sy + Z * cy, y2 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp;
        return [CX + S * x1, CY - S * y2, z2, x1, y2];
      };
      const prims = [];
      const pt = a => F1(a[0]) + ' ' + F1(a[1]);

      // 曲面
      const surfKeys = ['nt', 'hv', 'sbs', 'wall'].filter(k => G.surf[k] && lay[k] && !(k === 'hv' && P.mode === 'cc'));
      surfKeys.forEach(k => {
        const g = G.surf[k].map(r => r.map(x => prj(x[0], x[1], x[2])));
        const st = (lay.wall && k !== 'wall') ? Object.assign({}, SURF[k], { op: k === 'nt' ? 0.45 : 0.6 }) : SURF[k];
        const every = k === 'wall' ? 4 : 2, rows = g.length - 1;
        const opa = st.op < 1 ? ` fill-opacity="${st.op}"` : '';
        for (let i = 0; i < rows; i++) for (let j = 0; j < g[i].length - 1; j++) {
          const a = g[i][j], b = g[i][j + 1], c = g[i + 1][j + 1], d = g[i + 1][j];
          const u = [c[3] - a[3], c[4] - a[4], c[2] - a[2]], w = [d[3] - b[3], d[4] - b[4], d[2] - b[2]];
          const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          const len = Math.hypot(n[0], n[1], n[2]);
          const I = len > 1e-12 ? Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / len : 0.5;
          const fill = mix(st.lo, st.hi, Math.min(1, (1 - I) * 1.15));
          let s = `<path d="M${pt(a)}L${pt(b)}L${pt(c)}L${pt(d)}Z" fill="${fill}"${opa}${st.op < 1 ? '' : ` stroke="${fill}" stroke-width=".6"`}/>`;
          if (i % every === 0) s += `<path d="M${pt(a)}L${pt(b)}" stroke="${st.edge}" stroke-width=".7" fill="none"/>`;
          if (i + 1 === rows) s += `<path d="M${pt(d)}L${pt(c)}" stroke="${st.edge}" stroke-width=".7" fill="none"/>`;
          prims.push({ z: (a[2] + b[2] + c[2] + d[2]) / 4, s });
        }
      });

      // 線（切成小段一起排序）
      const poly = (arr, c, w, dash, bias) => {
        const q = arr.map(x => prj(x[0], x[1], x[2]));
        const da = dash ? ` stroke-dasharray="${dash}"` : '';
        for (let i = 0; i < q.length - 1; i++)
          prims.push({ z: (q[i][2] + q[i + 1][2]) / 2 + (bias || 0.06), s: `<path d="M${pt(q[i])}L${pt(q[i + 1])}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"${da}/>` });
      };
      const dot = (x, c, fill, r) => {
        const q = prj(x[0], x[1], x[2]);
        prims.push({ z: q[2] + 0.06, s: `<circle cx="${F1(q[0])}" cy="${F1(q[1])}" r="${r || 4.5}" fill="${fill}" stroke="${c}" stroke-width="1.5"/>` });
        return q;
      };
      const L = G.lines, labels = [], topPrims = [];
      // 正上／正下方看時，NCL、CSL 直接畫在曲面上（等同 v–p′ 圖）
      const plan = Math.abs(sp) > 0.98 ? 50 : 0;
      if (lay.ncl) poly(L.ncl, COL.ink, 2, null, plan);
      if (lay.csl) poly(L.csl, COL.red, 2.2, null, plan);
      if (lay.wall || (lay.paths && P.p0 < P.pm)) poly(L.sw, COL.gray, 1.6, '5 4');
      if (lay.wall) {
        poly(L.yc, COL.ink, 2.6, null, 0.07);
        if (PRESETS[ctl.preset].vertex) { const q = dot([R.pX, P.M * R.pX, R.vX], COL.red, COL.red, 4); labels.push({ q, t: 'X', dx: 0, dy: -12 }); }
      }
      if (lay.paths) {
        if (L.sec) {
          poly(L.sec, COL.ink, 1.3, '6 3', 0.065);
          const sp2 = L.secPts, off = { O: [-12, 14], A: [-14, -8], B: [-14, -6], C: [8, 16] };
          Object.keys(sp2).forEach(n => { const q = dot(sp2[n], COL.ink, n === 'B' ? COL.red : COL.ink, 3); labels.push({ q, t: n, dx: off[n][0], dy: off[n][1] }); });
        }
        if (L.k0) {
          poly(L.k0, COL.blue, 2.4, '8 4');
          const e = L.k0[0]; labels.push({ q: prj(e[0], e[1], e[2]), t: 'K0-NCL', dx: 10, dy: -6, anchor: 'start' });
        }
        const names = { U: P.p0 < P.pm ? 'CIUC (OC)' : 'CIUC', D: 'CIDC', Y: 'yield q = ' + (R.paths[0] ? R.paths[0].qy.toFixed(2) : '') };
        // 試驗路徑一律畫在最上層（路徑在邊界面上或面內，否則常被半透明曲面蓋住）
        R.paths.forEach(o => {
          const n0 = prims.length;
          poly(o.pts, COL.blue, 2.6, null, 0.05);
          dot(o.pts[0], COL.blue, '#fff', 4.5);
          const q = dot(o.pts[o.pts.length - 1], COL.blue, COL.blue, 4.5);
          topPrims.push(...prims.splice(n0));
          labels.push({ q, t: names[o.type], dx: 10, dy: -8, anchor: 'start' });
        });
      }
      prims.sort((a, b) => a.z - b.z);

      // 座標軸與刻度（最上層）
      const boxes = [];
      const free = (x, y, wdt, anchor, dy) => {
        const x0 = anchor === 'end' ? x - wdt : anchor === 'middle' ? x - wdt / 2 : x;
        const b = [x0 - 2, y + dy - 12, x0 + wdt + 2, y + dy + 3];
        if (boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false;
        boxes.push(b); return true;
      };
      const tw = t => 7.2 * String(t).length + 2;
      let ax = '';
      const axis = (a, b, ticks, fmt, title, titleAt) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], Ls = Math.hypot(dx, dy);
        if (Ls < 40) return;
        ax += `<path d="M${pt(a)}L${pt(b)}" stroke="#000" stroke-width="1.2" fill="none"/>`;
        const d = [dx / Ls, dy / Ls];
        let n = [-d[1], d[0]];
        const c0 = prj(B.pmax / 2, B.qmax / 2, (B.vlo + B.vhi) / 2);
        const mx = (a[0] + b[0]) / 2 - c0[0], my = (a[1] + b[1]) / 2 - c0[1];
        if (n[0] * mx + n[1] * my < 0) n = [-n[0], -n[1]];
        const anc = n[0] > 0.45 ? 'start' : n[0] < -0.45 ? 'end' : 'middle';
        const vdy = n[1] > 0.45 ? 13 : n[1] < -0.45 ? -3 : 5;
        ticks.forEach(t => {
          const x = a[0] + dx * t.u, y = a[1] + dy * t.u;
          ax += `<path d="M${F1(x)} ${F1(y)}L${F1(x + n[0] * 6)} ${F1(y + n[1] * 6)}" stroke="#000" stroke-width="1.1"/>`;
          const lx = x + n[0] * 10, ly = y + n[1] * 10, s = fmt(t.val);
          if (free(lx, ly, tw(s), anc, vdy)) ax += `<text x="${F1(lx)}" y="${F1(ly + vdy)}" font-size="14" text-anchor="${anc}">${s}</text>`;
        });
        if (titleAt === 'mid') {
          const lx = (a[0] + b[0]) / 2 + n[0] * 36, ly = (a[1] + b[1]) / 2 + n[1] * 36;
          boxes.push([lx - 30, ly + vdy - 13, lx + 30, ly + vdy + 3]);
          ax += `<text x="${F1(lx)}" y="${F1(ly + vdy + 1)}" font-size="16" text-anchor="${anc}">${title}</text>`;
        } else {
          const lx = b[0] + d[0] * 14, ly = b[1] + d[1] * 14;
          const an = d[0] > 0.4 ? 'start' : d[0] < -0.4 ? 'end' : 'middle';
          const vd = d[1] > 0.4 ? 14 : d[1] < -0.4 ? -2 : 5;
          boxes.push([lx - 30, ly + vd - 13, lx + 30, ly + vd + 3]);
          ax += `<text x="${F1(lx)}" y="${F1(ly + vd)}" font-size="16" text-anchor="${an}">${title}</text>`;
        }
      };
      const ticks = (lo, hi, n, from) => {
        const st = niceStep(hi - lo, n), out = [];
        for (let t = Math.ceil((lo - 1e-9) / st) * st; t <= hi + 1e-9; t += st) out.push({ val: t, u: (t - from) / (hi - from) });
        return { out, st };
      };
      const pick = (cands, score) => cands.reduce((m, c) => (score(c) > score(m) + 1.5 || (Math.abs(score(c) - score(m)) <= 1.5 && c.z > m.z)) ? c : m);
      // p′ 軸：q = 0 底面上、螢幕位置較低的那條邊
      const pE = pick([B.vhi, B.vlo].map(v => { const a = prj(0, 0, v), b = prj(B.pmax, 0, v); return { a, b, z: (a[2] + b[2]) / 2, v }; }), c => (c.a[1] + c.b[1]) / 2);
      // v 軸：底面上螢幕較右的那條邊（由前往後）
      const vE = pick([0, B.pmax].map(p => { const a = prj(p, 0, B.vhi), b = prj(p, 0, B.vlo); return { a, b, z: (a[2] + b[2]) / 2, p }; }), c => (c.a[0] + c.b[0]) / 2);
      // q 軸：最左的鉛直邊
      const qE = pick([[0, B.vhi], [0, B.vlo], [B.pmax, B.vhi], [B.pmax, B.vlo]].map(([p, v]) => { const a = prj(p, 0, v), b = prj(p, B.qmax, v); return { a, b, z: (a[2] + b[2]) / 2 }; }), c => -(c.a[0] + c.b[0]) / 2);
      const tp = ticks(0, B.pmax, 5, 0), tq = ticks(0, B.qmax, 5, 0);
      const tv = ticks(B.vlo, B.vhi, 4, B.vlo);
      const vdec = tv.st < 0.1 - 1e-9 ? 2 : 1;
      const fi = x => String(Math.round(x));
      axis(pE.a, pE.b, tp.out, fi, 'p′ (kPa)', 'mid');
      axis(qE.a, qE.b, tq.out.filter(t => t.val > 0), fi, 'q (kPa)', 'end');
      axis(vE.a, vE.b, tv.out.map(t => ({ val: t.val, u: (B.vhi - t.val) / (B.vhi - B.vlo) })), x => x.toFixed(vdec), 'v', 'end');

      // 點與路徑標籤（避開刻度字）
      let lab = '';
      labels.forEach(o => {
        const anc = o.anchor || 'middle', w = tw(o.t);
        const tries = [[o.dx, o.dy], [o.dx, -o.dy], [-o.dx - (anc === 'start' ? w + 20 : 0), o.dy], [o.dx, o.dy - 16], [o.dx, o.dy + 18]];
        for (const [ddx, ddy] of tries) {
          const x = o.q[0] + ddx, y = o.q[1] + ddy;
          if (free(x, y, w, anc, 0)) {
            lab += `<text x="${F1(x)}" y="${F1(y)}" font-size="15" text-anchor="${anc}" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${esc(o.t)}</text>`;
            break;
          }
        }
      });

      svg.innerHTML = `<rect width="${W}" height="${H}" fill="#fff"/>` + prims.map(p => p.s).join('') + topPrims.map(p => p.s).join('') + ax + lab;
    }

    /* ---------- 滑鼠／觸控 ---------- */
    const ptrs = new Map();
    let pinch0 = 0, active = false;
    const k = () => { const r = svg.getBoundingClientRect(); return W / Math.max(1, r.width); };
    svg.addEventListener('pointerdown', e => {
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* 合成事件沒有真的指標 */ }
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      active = true; view.anim = null;
      svg.classList.add('drag');
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    });
    svg.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const old = ptrs.get(e.pointerId);
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 1) {
        const s = k() * 0.0085;
        view.yaw -= (e.clientX - old[0]) * s;
        view.pitch = Math.max(-PI / 2, Math.min(PI / 2, view.pitch + (e.clientY - old[1]) * s));
        markCustom(); dirty();
      } else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch0 > 0) { zoomBy(d / pinch0); pinch0 = d; }
      }
    });
    const up = e => { ptrs.delete(e.pointerId); if (!ptrs.size) svg.classList.remove('drag'); pinch0 = 0; };
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    svg.addEventListener('pointerleave', () => { if (!ptrs.size) active = false; });
    svg.addEventListener('dblclick', e => { e.preventDefault(); goView('d3'); });
    // 滾輪：先點一下圖（或觸控板捏合 ctrl+wheel）才縮放，避免捲動頁面時被攔下
    svg.addEventListener('wheel', e => {
      if (!active && !e.ctrlKey) return;
      e.preventDefault();
      view.anim = null;
      zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)));
    }, { passive: false });
    // 以繪圖區中心為定點縮放
    function zoomBy(r) {
      const S1 = clampS(view.S * r), k2 = S1 / view.S, cx = (FX0 + FX1) / 2, cy = (FY0 + FY1) / 2;
      view.ox = cx + (view.ox - cx) * k2; view.oy = cy + (view.oy - cy) * k2; view.S = S1; dirty();
    }
    const clampS = s => { const f = fit(view.yaw, view.pitch).S; return Math.max(f * 0.4, Math.min(f * 4, s)); };

    setLayerDefaults();
    view.cur = 'd3';
    viewBtns.btns.forEach((b, i) => b.classList.toggle('on', vkeys[i] === 'd3'));
    setView(VIEWS.d3.yaw * PI / 180, VIEWS.d3.pitch * PI / 180, false);
    draw();
    return { setView, host, getView: () => ({ yaw: view.yaw * 180 / PI, pitch: view.pitch * 180 / PI, S: view.S }), redraw: draw };
  }

  document.addEventListener('sd:ready', () => {
    const hosts = document.querySelectorAll('.sbs3d');
    if (!hosts.length) return;
    injectCSS();
    hosts.forEach(h => { const v = Viewer(h); if (v) api.viewers.push(v); });
  });
})(typeof window !== 'undefined' ? window : this);
