/* =========================================================
   孔隙水壓參數與 CU 試驗（u07）
   記號：MIT／Lambe（p = (σ1 + σ3)/2、q = (σ1 − σ3)/2、p′ = p − u）
   假設：飽和 B = 1、剪切中 A 為常數（ESP 為直線，考題的理想化）、K_f 線 c′ = 0
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 2 : d) : '—';
  const rad = d => d * Math.PI / 180;

  // 剪前狀態（σ′1c 軸向、σ′3c = Kc σ′1c）＋ 剪切（loading：σ3 固定；unloading：σ1 固定）
  function model(P) {
    const t = Math.sin(rad(P.phi));               // tan α = sin φ′
    const p0e = P.sc * (1 + P.Kc) / 2, q0 = P.sc * (1 - P.Kc) / 2;
    const p0 = p0e + P.u0;                        // 總應力（含剪前孔隙水壓）
    const A = P.Af;
    const num = p0e * t - q0, den = 1 - t + 2 * A * t;
    const r = { t, p0e, q0, p0, A, slope: Math.abs(1 - 2 * A) < 1e-9 ? Infinity : 1 / (1 - 2 * A) };
    // 排水對照：ESP = TSP，斜率 ±1
    r.cd = P.path === 'L'
      ? (() => { const y = num / (1 - t); return { p: p0e + y, q: q0 + y }; })()
      : (() => { const y = num / (1 + t); return { p: p0e - y, q: q0 + y }; })();
    if (num <= 0) { r.fail = 'start'; return r; }
    if (den <= 1e-6) { r.fail = 'never'; return r; }
    const x = 2 * num / den;                      // 破壞時施加的 Δσ（loading：Δσ1；unloading：−Δσ3）
    r.x = x;
    r.qf = q0 + x / 2;
    r.pfe = p0e + x * (0.5 - A);
    r.du = P.path === 'L' ? A * x : (A - 1) * x;  // Δu = Δσ3 + A(Δσ1 − Δσ3)
    r.pf = P.path === 'L' ? p0 + x / 2 : p0 - x / 2;
    r.uf = P.u0 + r.du;
    r.s1 = r.pfe + r.qf; r.s3 = r.pfe - r.qf;
    return r;
  }

  const presets = { nc1: 1, ncw: 0.9, loc: 0.3, oc4: 0, hoc: -0.3 };
  const body = SD.widget('w-u07-cu');
  if (!body) return;
  const ctl = SD.controls(body, [
    { k: 'type', label: '應力歷史（A_f）', type: 'select', value: 'nc1', options: [
      ['nc1', 'NC，A_f = 1（考題常用）'], ['ncw', 'NC Weald clay，A_f ≈ 0.9'], ['loc', '輕度 OC，A_f ≈ 0.3'],
      ['oc4', 'OCR ≈ 4，A_f ≈ 0'], ['hoc', '重度 OC，A_f ≈ −0.3'], ['custom', '自訂']] },
    { k: 'Af', label: 'A_f', min: -0.5, max: 1.5, step: 0.01, value: 1, fmt: v => v.toFixed(2) },
    { k: 'sc', label: 'σ′_c（軸向，kPa）', min: 20, max: 800, step: 5, value: 100, fmt: v => v.toFixed(1) },
    { k: 'Kc', label: 'K_c = σ′_3c/σ′_1c', min: 0.4, max: 1, step: 0.05, value: 1, fmt: v => v.toFixed(2) + (v === 1 ? '（等向）' : '') },
    { k: 'phi', label: 'φ′ (°)', min: 15, max: 40, step: 0.01, value: 30, fmt: v => v.toFixed(2) },
    { k: 'path', label: '總應力路徑', type: 'select', value: 'L', options: [['L', '壓縮加載：σ_3 固定、σ_1 增加'], ['U', '壓縮卸載：σ_1 固定、σ_3 減少']] },
    { k: 'u0', label: '剪前孔隙水壓 u_0 (kPa)', type: 'number', value: 0, step: 0.1 }
  ], onChange);
  function onChange(k) {
    if (k === 'type' && presets[ctl.type] !== undefined) { ctl.set({ Af: presets[ctl.type] }); return; }
    if (k === 'Af' && ctl.type !== 'custom' && Math.abs(presets[ctl.type] - ctl.Af) > 1e-9) { ctl.set({ type: 'custom' }); return; }
    draw();
  }
  const base = { Kc: 1, path: 'L', u0: 0 };
  const preset = (o) => {
    const type = Object.keys(presets).find(k => Math.abs(presets[k] - o.Af) < 1e-9) || 'custom';
    ctl.set(Object.assign({}, base, o, { type }));
  };
  SD.buttons(body, '考古', [
    { label: 'B-8 2025：σ′_3 = 100、φ′ = 30°', on: () => preset({ sc: 100, phi: 30, Af: 1 }) },
    { label: 'B-8 2019–24：φ′ = 24.32°', on: () => preset({ sc: 100, phi: 24.32, Af: 1 }) },
    { label: 'F-7：CK_0UC，K_0 = 0.5', on: () => preset({ sc: 100, phi: 30, Af: 1, Kc: 0.5 }) },
    { label: '115 期中 Q16：UU 剪切段', on: () => preset({ sc: 101.3, phi: 30, Af: 1, u0: -11.3 }) }
  ]);
  SD.buttons(body, '課本', [
    { label: 'Ex 28.1：NC Weald 206.8', on: () => preset({ sc: 206.8, phi: 21.94, Af: 0.89 }) },
    { label: 'Ex 28.2：OCR ≈ 12，p′_0 = 69', on: () => preset({ sc: 69, phi: 23.08, Af: -0.28 }) },
    { label: '同 Ex 28.1 改成卸載', on: () => preset({ sc: 206.8, phi: 21.94, Af: 0.89, path: 'U' }) }
  ]);
  const row = SD.div(body, 'plot-row');
  const pq = new Plot(row, { w: 420, h: 330, xlim: [0, 150], ylim: [0, 80], xlabel: 'p, p′ (kPa)', ylabel: 'q (kPa)' });
  const pm = new Plot(row, { w: 420, h: 330, xlim: [0, 200], ylim: [0, 100], xlabel: 'σ, σ′ (kPa)', ylabel: 'τ (kPa)' });
  pq.legend([{ label: 'K_f：q = p′ tan α', c: 'red' }, { label: 'ESP', c: 'blue', w: 2 }, { label: 'TSP', c: 'gray', dash: true },
    { label: 'CD 對照', c: 'ink', line: false, marker: 'square' }]);
  pm.legend([{ label: 'τ = σ′ tan φ′', c: 'red' }, { label: '有效應力圓', c: 'blue', w: 2 }, { label: '總應力圓', c: 'gray', dash: true }]);
  const st = SD.stats(body, [
    { k: 'start', label: '剪前 (p′_0, q_0)' }, { k: 'slope', label: 'ESP 斜率 1/(1 − 2A_f)' }, { k: 'x', label: '破壞時施加的 Δσ' },
    { k: 'pfe', label: 'p′_f' }, { k: 'su', label: 's_u = q_f', hl: true }, { k: 'ratio', label: 's_u/σ′_c', hl: true },
    { k: 'pf', label: 'p_f（TSP）' }, { k: 'du', label: 'Δu_f（剪切產生）', hl: true }, { k: 'uf', label: 'u_f = u_0 + Δu_f' },
    { k: 'sig', label: 'σ′_1f、σ′_3f' }, { k: 'cd', label: 'CD 對照 q_f' }, { k: 'warn', label: '檢查' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function circle(plot, c, R, opt) {
    const xs = [], ys = [];
    for (let i = 0; i <= 90; i++) { const a = Math.PI * i / 90; xs.push(c + R * Math.cos(a)); ys.push(R * Math.sin(a)); }
    plot.line(xs, ys, opt);
  }

  function draw() {
    const P = Object.assign({}, ctl);
    const r = model(P);
    const tanphi = Math.tan(rad(P.phi));

    /* ---------- p–q ---------- */
    const ps = [0, r.p0e, r.p0, r.cd.p, r.pf || 0, r.pfe || 0];
    const qs = [r.q0, r.cd.q, r.qf || 0];
    const xmin = Math.min(0, ...ps) * 1.1, xmax = Math.max(...ps) * 1.12;
    const ymax = Math.max(...qs) * 1.3 || 10;
    pq.setLim([xmin, xmax], [0, ymax]);
    pq.clear();
    pq.fn(p => p * r.t, { c: 'red', range: [0, xmax] });
    // 排水對照（虛線細線）
    pq.line([r.p0e, r.cd.p], [r.q0, r.cd.q], { c: 'ink', w: 1, dash: '2 3', op: 0.6 });
    pq.markers([r.cd.p], [r.cd.q], { c: 'ink', shape: 'square', r: 3.6 });
    pq.text(r.cd.p, r.cd.q, 'CD', { dx: 7, dy: 4, cls: 'txt-muted' });
    pq.markers([r.p0e], [r.q0], { c: 'blue' });
    if (P.u0 !== 0) pq.markers([r.p0], [r.q0], { c: 'gray' });
    if (!r.fail) {
      pq.line([r.p0, r.pf], [r.q0, r.qf], { c: 'gray', w: 1.6, dash: true });
      pq.line([r.p0e, r.pfe], [r.q0, r.qf], { c: 'blue', w: 2.2 });
      pq.line([r.pfe, r.pf], [r.qf, r.qf], { c: 'ink', w: 1 });
      pq.text((r.pfe + r.pf) / 2, r.qf, P.u0 ? 'u_f' : 'Δu_f', { anchor: 'middle', dy: -7, cls: 'txt' });
      pq.markers([r.pf], [r.qf], { c: 'gray', fill: true });
      pq.markers([r.pfe], [r.qf], { c: 'blue', fill: true });
    } else {
      // 不會破壞：畫一段 ESP 示意
      const L = xmax * 0.6, dx = isFinite(r.slope) ? L / Math.sqrt(1 + r.slope * r.slope) * Math.sign(1 - 2 * r.A) : 0;
      const dy = isFinite(r.slope) ? Math.abs(dx * r.slope) : L;
      pq.line([r.p0e, r.p0e + dx], [r.q0, r.q0 + dy], { c: 'blue', w: 2.2 });
    }

    /* ---------- Mohr 圓 ---------- */
    pm.clear();
    if (!r.fail) {
      const lo = Math.min(0, r.pf - r.qf, r.pfe - r.qf), hi = Math.max(r.pf, r.pfe) + r.qf * 1.25;
      let xr = hi - lo, yr = xr * 268 / 338;
      if (yr < r.qf * 1.35) { yr = r.qf * 1.35; xr = yr * 338 / 268; }
      pm.setLim([lo, lo + xr], [0, yr]);
      pm.fn(s => s * tanphi, { c: 'red', range: [0, lo + xr] });
      pm.hline(r.qf, { c: 'gray', dash: '3 3' });
      pm.text(lo + xr, r.qf, 'τ = s_u（φ_u = 0）', { anchor: 'end', dx: -6, dy: -6, cls: 'txt-muted' });
      circle(pm, r.pfe, r.qf, { c: 'blue', w: 2 });
      circle(pm, r.pf, r.qf, { c: 'gray', w: 1.6, dash: true });
      pm.markers([r.pfe, r.pf], [0, 0], { c: 'ink', r: 2.6, fill: true });
    } else {
      pm.setLim([0, 200], [0, 100]);
    }

    /* ---------- 數值 ---------- */
    const warns = [];
    if (r.fail === 'start') warns.push('剪前已在 K_f 線上或外側');
    if (r.fail === 'never') warns.push('ESP 不比 K_f 陡，碰不到破壞線（A_f 太負）');
    if (!r.fail && r.uf < -101.3) warns.push('u_f &lt; −101.3 kPa：沒有背壓時會孔蝕');
    if (!r.fail && P.path === 'U' && r.pf - r.qf < 0) warns.push('σ_3f &lt; 0：總應力已為拉力');
    st({
      start: `(${f(r.p0e, 1)}, ${f(r.q0, 1)})`,
      slope: isFinite(r.slope) ? f(r.slope, 3) + (r.slope < 0 ? '（往左上）' : '（往右上）') : '∞（垂直）',
      x: r.fail ? '—' : (P.path === 'L' ? 'Δσ_1 = ' : 'Δσ_3 = −') + f(r.x, 2) + ' kPa',
      pfe: r.fail ? '—' : f(r.pfe, 2) + ' kPa',
      su: r.fail ? '—' : f(r.qf, 2) + ' kPa',
      ratio: r.fail ? '—' : f(r.qf / P.sc, 3),
      pf: r.fail ? '—' : f(r.pf, 2) + ' kPa',
      du: r.fail ? '—' : f(r.du, 2) + ' kPa',
      uf: r.fail ? '—' : f(r.uf, 2) + ' kPa',
      sig: r.fail ? '—' : `${f(r.s1, 2)}、${f(r.s3, 2)}`,
      cd: `${f(r.cd.q, 2)} kPa（p′_f = ${f(r.cd.p, 1)}）`,
      warn: warns.length ? warns.join('；') : '無'
    }, { warn: warns.length > 0 });
    note.innerHTML = '飽和 B = 1，Δu = Δσ_3 + A_f(Δσ_1 − Δσ_3)。A_f 固定時 ESP 是直線：Δp′ = (½ − A_f)Δσ、Δq = ½Δσ，所以斜率 = 1/(1 − 2A_f)，與加載或卸載無關；TSP 加載斜率 +1、卸載斜率 −1，兩者只差在 u_f。真實的 ESP 是曲線（A 隨應變改變），這裡用破壞時的 A_f 連直線，與考題的作法相同。σ′_c 指剪前的軸向有效應力；K_c &lt; 1 為異向壓密（F-7 的 CK_0UC），細節在單元 9。';
    SD.richify(note);
  }
  draw();
});
