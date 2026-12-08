/* =========================================================
   應力路徑（u03）：MIT 記號 p = (σ′v + σ′h)/2、q = (σ′v − σ′h)/2
   從 K0 狀態出發，依試驗型態改變 σ′v、σ′h，求與 Kf 線（c′ = 0）的交點
   壓縮側破壞：σ′v = Kp σ′h；伸張側破壞：σ′h = Kp σ′v；Kp = tan²(45° + φ′/2)
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const body = SD.widget('w-u03-path');
  if (!body) return;
  const rad = Math.PI / 180;
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 1 : d) : '—';

  const TESTS = {
    TCL: { name: 'VCL', dv: 1, dh: 0 },
    TCU: { name: 'VCU', dv: 0, dh: -1 },
    TEL: { name: 'VEL', dv: 0, dh: 1 },
    TEU: { name: 'VEU', dv: -1, dh: 0 }
  };

  let syncing = false;
  const ctl = SD.controls(body, [
    { k: 'test', label: '試驗', type: 'select', value: 'TCL', options: [
      ['TCL', 'TC 加載：σ′v 增加、σ′h 不變'], ['TCU', 'TC 卸載：σ′h 減少、σ′v 不變'],
      ['TEL', 'TE 加載：σ′h 增加、σ′v 不變'], ['TEU', 'TE 卸載：σ′v 減少、σ′h 不變'],
      ['K', '自訂：Δσ′v = k·Δσ′h']] },
    { k: 'phi', label: 'φ′', min: 20, max: 45, step: 0.5, value: 30, fmt: v => v.toFixed(1) + '°' },
    { k: 'sv0', label: 'σ′_v0 (kPa)', min: 20, max: 500, step: 1, value: 100, fmt: v => v.toFixed(0) },
    { k: 'K0', label: 'K_0', min: 0.25, max: 2.5, step: 0.01, value: 0.5, fmt: v => v.toFixed(3) },
    { k: 'jaky', label: 'K_0 由 (1 − sin φ′)·OCR^{sin φ′} 計算', type: 'check', value: true },
    { k: 'ocr', label: 'OCR', min: 1, max: 20, step: 0.1, value: 1, fmt: v => v.toFixed(1) },
    { k: 'k', label: '自訂 k = Δσ′v/Δσ′h', min: -3, max: 10, step: 0.1, value: 4, fmt: v => v.toFixed(1) },
    { k: 'dir', label: '自訂時 Δσ′h', type: 'select', value: '+', options: [['+', '增加（Δσ′h > 0）'], ['-', '減少（Δσ′h < 0）']] }
  ], draw);
  SD.buttons(body, '考古', [
    { label: 'B-4：φ′ = 30° NC，TC 加載', on: () => ctl.set({ test: 'TCL', phi: 30, sv0: 100, jaky: true, ocr: 1 }) },
    { label: 'C-4：等向 138、k = 4', on: () => ctl.set({ test: 'K', phi: 30, sv0: 138, jaky: false, K0: 1, k: 4, dir: '+' }) },
    { label: 'A-16 ① VCL', on: () => ctl.set({ test: 'TCL', phi: 30, sv0: 100, jaky: false, K0: 1 }) },
    { label: 'A-16 ② VEU', on: () => ctl.set({ test: 'TEU', phi: 30, sv0: 100, jaky: false, K0: 1 }) },
    { label: 'A-16 ③ VCU', on: () => ctl.set({ test: 'TCU', phi: 30, sv0: 100, jaky: false, K0: 1 }) },
    { label: '115 Q8：OCR = 9', on: () => ctl.set({ test: 'TCL', phi: 30, sv0: 100, jaky: true, ocr: 9 }) }
  ]);
  const row = SD.div(body, 'plot-row');
  const W = 440, H = 360;
  const pq = new Plot(row, { w: W, h: H, xlim: [0, 300], ylim: [-100, 200], xlabel: 'p = (σ′_v + σ′_h)/2 (kPa)', ylabel: 'q = (σ′_v − σ′_h)/2 (kPa)' });
  const mc = new Plot(row, { w: W, h: H, xlim: [0, 300], ylim: [-150, 150], xlabel: 'σ′ (kPa)', ylabel: 'τ (kPa)' });
  pq.legend([{ label: 'K_f 線 tan α = sin φ′', c: 'red' }, { label: 'K_0 線', c: 'gray', dash: true }, { label: '應力路徑', c: 'blue', w: 2 }, { label: '起點 ○／破壞 ●', c: 'ink', line: false, marker: 'circle' }]);
  mc.legend([{ label: 'τ = σ′ tan φ′', c: 'red' }, { label: '起始圓', c: 'gray', dash: true }, { label: '破壞圓', c: 'blue', w: 2 }, { label: '極點', c: 'ink', line: false, marker: 'square', fill: true }]);
  const st = SD.stats(body, [
    { k: 'K0', label: 'K_0' }, { k: 'start', label: '起點 (p_0, q_0)' }, { k: 'ab', label: 'α／β' },
    { k: 'slope', label: '路徑斜率 Δq/Δp' }, { k: 'fail', label: '破壞點 (p_f, q_f)', hl: true }, { k: 'type', label: '型態；破壞側' },
    { k: 's1', label: 'σ′_1f', hl: true }, { k: 's3', label: 'σ′_3f', hl: true }, { k: 'chk', label: 'σ′_1f/σ′_3f（= K_p）' }
  ]);
  const note = SD.div(body, 'w-note', '');

  // 等比例座標：讓 α、β 在圖上就是真的角度
  function equalLim(plot, xs, ys, padFrac) {
    const ix = W - plot.o.m.l - plot.o.m.r, iy = H - plot.o.m.t - plot.o.m.b;
    let x0 = 0, x1 = Math.max(...xs) * (1 + padFrac);
    let y0 = Math.min(0, ...ys), y1 = Math.max(0, ...ys);
    const py = (y1 - y0) * padFrac + 1e-9; y0 -= py; y1 += py;
    let sx = x1 - x0, sy = y1 - y0;
    if (sy / sx > iy / ix) { sx = sy * ix / iy; x1 = x0 + sx; }
    else { const need = sx * iy / ix, c = (y0 + y1) / 2; y0 = c - need / 2; y1 = c + need / 2; }
    plot.setLim([x0, x1], [y0, y1]);
  }

  function draw(key) {
    if (syncing) return;
    const P = Object.assign({}, ctl);
    const sphi = Math.sin(P.phi * rad);
    if (P.jaky) {
      if (key === 'K0') { syncing = true; ctl.set({ jaky: false }); syncing = false; P.jaky = false; }
      else {
        const K = (1 - sphi) * Math.pow(P.ocr, sphi);
        if (Math.abs(K - P.K0) > 1e-9) { syncing = true; ctl.set({ K0: K }); syncing = false; P.K0 = K; }
      }
    }
    const Kp = Math.pow(Math.tan((45 + P.phi / 2) * rad), 2);
    const tanA = sphi, tanB = (1 - P.K0) / (1 + P.K0);
    const sv0 = P.sv0, sh0 = P.K0 * sv0;
    let dv, dh, name;
    if (P.test === 'K') {
      const s = P.dir === '+' ? 1 : -1;
      dv = P.k * s; dh = s; name = '自訂';
    } else ({ dv, dh, name } = TESTS[P.test]);

    // 起始狀態是否在破壞線之內
    const inside = sv0 <= Kp * sh0 + 1e-9 && sh0 <= Kp * sv0 + 1e-9;
    // 與兩條破壞線的交點（沿參數 t > 0）
    const cand = [];
    const den1 = dv - Kp * dh;               // σ′v − Kp σ′h = 0（壓縮側）
    if (Math.abs(den1) > 1e-12) { const t = -(sv0 - Kp * sh0) / den1; if (t > 1e-9) cand.push({ t, side: 'C' }); }
    const den2 = dh - Kp * dv;               // σ′h − Kp σ′v = 0（伸張側）
    if (Math.abs(den2) > 1e-12) { const t = -(sh0 - Kp * sv0) / den2; if (t > 1e-9) cand.push({ t, side: 'E' }); }
    cand.sort((a, b) => a.t - b.t);
    const hit = inside ? cand[0] : null;
    const p0 = (sv0 + sh0) / 2, q0 = (sv0 - sh0) / 2;
    let svf, shf, tEnd;
    if (hit) { tEnd = hit.t; }
    else { tEnd = 1.5 * sv0 / Math.max(Math.abs(dv), Math.abs(dh), 1e-9); }
    svf = sv0 + dv * tEnd; shf = sh0 + dh * tEnd;
    const pf = (svf + shf) / 2, qf = (svf - shf) / 2;
    const s1 = Math.max(svf, shf), s3 = Math.min(svf, shf);
    const dp = (dv + dh) / 2, dq = (dv - dh) / 2;

    /* ---------- p–q ---------- */
    equalLim(pq, [p0, pf, 30], [q0, qf, pf * tanA * 0.2, -pf * tanA * 0.2], 0.25);
    pq.clear();
    const X1 = pq.o.xlim[1];
    pq.fn(p => p * tanA, { c: 'red', range: [0, X1], n: 2 });
    pq.fn(p => -p * tanA, { c: 'red', range: [0, X1], n: 2 });
    pq.fn(p => p * tanB, { c: 'gray', dash: true, range: [0, X1], n: 2 });
    pq.hline(0, { c: 'gray', w: 0.8, dash: null });
    const xl = X1 * 0.97;
    const inY = y => y > pq.o.ylim[0] && y < pq.o.ylim[1];
    if (inY(xl * tanA)) pq.text(xl, xl * tanA, 'K_f（壓縮）', { anchor: 'end', dy: -7, cls: 'txt-red' });
    if (inY(-xl * tanA)) pq.text(xl, -xl * tanA, 'K_f（伸張）', { anchor: 'end', dy: 16, cls: 'txt-red' });
    const xb = X1 * 0.9;
    if (inY(xb * tanB)) pq.text(xb, xb * tanB, 'K_0 線', { anchor: 'middle', dy: tanB >= 0 ? 16 : -8, cls: 'txt-muted' });
    pq.line([p0, pf], [q0, qf], { c: 'blue', w: 2.2 });
    pq.markers([p0], [q0], { c: 'ink' });
    if (hit) {
      pq.markers([pf], [qf], { c: 'red', fill: true });
      const right = pf > 0.6 * X1;
      pq.text(pf, qf, `(${f(pf)}, ${f(qf)})`, { anchor: right ? 'end' : 'start', dx: right ? -10 : 10, dy: qf >= 0 ? -10 : 20 });
    }

    /* ---------- Mohr 圓 ---------- */
    const R0 = Math.abs(q0), Rf = Math.abs(qf);
    equalLim(mc, [p0 + R0, pf + Rf], [Rf, -Rf, R0, -R0], 0.15);
    mc.clear();
    const M1 = mc.o.xlim[1];
    mc.fn(s => s * Math.tan(P.phi * rad), { c: 'red', range: [0, M1], n: 2 });
    mc.fn(s => -s * Math.tan(P.phi * rad), { c: 'red', range: [0, M1], n: 2 });
    mc.hline(0, { c: 'gray', w: 0.8, dash: null });
    const circ = (c, r, opt) => {
      const xs = [], ys = [];
      for (let i = 0; i <= 120; i++) { const a = 2 * Math.PI * i / 120; xs.push(c + r * Math.cos(a)); ys.push(r * Math.sin(a)); }
      mc.line(xs, ys, opt);
    };
    if (R0 > 1e-6) circ(p0, R0, { c: 'gray', dash: true });
    else mc.markers([p0], [0], { c: 'gray', r: 3 });
    circ(pf, Rf, { c: 'blue', w: 2 });
    if (hit) {
      // 切點：σ = p cos²φ… 以圓心 p、半徑 R 與包絡線相切
      const st_ = pf - Rf * sphi, tt = Rf * Math.cos(P.phi * rad);
      mc.markers([st_, st_], [tt, -tt], { c: 'red', fill: true, r: 3.5 });
      // 極點：σ′v 作用在水平面，從 (σ′v, 0) 畫水平線交圓於 (σ′h, 0)
      mc.markers([shf], [0], { c: 'ink', shape: 'square', fill: true, r: 3.6, over: true });
      mc.text(shf, 0, '極點', { anchor: 'end', dx: -6, dy: 16 });
    }

    /* ---------- 數值 ---------- */
    const lu = dp > 1e-12 ? 'loading' : dp < -1e-12 ? 'unloading' : '定 p';
    const ce = hit ? (hit.side === 'C' ? '壓縮側' : '伸張側') : '不會破壞';
    const slope = Math.abs(dp) < 1e-12 ? '∞（垂直）' : f(dq / dp, 3) + `（${f(Math.atan2(dq, dp) / rad, 1)}°）`;
    st({
      K0: f(P.K0, 3), start: `(${f(p0)}, ${f(q0)})`,
      ab: `${f(Math.atan(tanA) / rad, 2)}°／${f(Math.atan(tanB) / rad, 2)}°`,
      slope,
      fail: hit ? `(${f(pf)}, ${f(qf)})` : '—',
      s1: hit ? f(s1, 1) + ' kPa' : '—', s3: hit ? f(s3, 1) + ' kPa' : '—',
      type: (P.test === 'K' ? '自訂 ' + lu : name) + '；' + ce,
      chk: hit ? f(s1 / s3, 3) : '—'
    });
    let msg = '';
    if (!inside) msg = '<b>起始狀態已超出破壞線</b>：K_0 必須介於 K_a = 1/K_p = ' + f(1 / Kp, 3) + ' 與 K_p = ' + f(Kp, 3) + ' 之間（c′ = 0）。';
    else if (!hit) msg = '<b>沿這個方向不會碰到破壞線</b>：路徑斜率落在 −tan α 與 tan α 之間且往 p 增加的方向走（例如等向加壓 k = 1、K_0 壓縮）。';
    else msg = 'TC 與 TE 只改一個應力：路徑在 p–q 圖上是 ±45°。σ′_v 是大主應力時在 p 軸上方（compression），σ′_h 較大時在下方（extension）；p 增加叫 loading、p 減少叫 unloading。右圖的極點在 (σ′_h, 0)：σ′_v 作用在水平面上，從 (σ′_v, 0) 畫水平線與圓交於 σ′_h。';
    note.innerHTML = msg;
    SD.richify(note);
  }
  draw();
});
