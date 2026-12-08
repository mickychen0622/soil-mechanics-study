/* =========================================================
   Bolton (1986) 疊代（u04）
   φ′ → K_p = tan²(45° + φ′/2) → σ′1f = K_p σ′3 → p′f = (σ′1 + σ′2 + σ′3)/3
   → I_R = D_r[10 − ln(100 p′f / P_a)] − 1 → φ′_d = max(0, 3I_R 或 5I_R) → φ′ = φ′cv + φ′_d
   TC：σ′2 = σ′3；PS：σ′2 = σ′3 + b(σ′1 − σ′3)
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const body = SD.widget('w-u04-bolton');
  if (!body) return;
  const rad = Math.PI / 180;
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 2 : d) : '—';

  let syncing = false;
  const ctl = SD.controls(body, [
    { k: 'mode', label: '試驗', type: 'select', value: 'TC', options: [['TC', '三軸壓縮 TC：φ′_d = 3I_R'], ['PS', '平面應變 PS：φ′_d = 5I_R']] },
    { k: 'useE', label: 'D_r 由孔隙比計算', type: 'check', value: true },
    { k: 'emin', label: 'e_min', type: 'number', value: 0.40, step: 0.01 },
    { k: 'emax', label: 'e_max', type: 'number', value: 0.90, step: 0.01 },
    { k: 'e0', label: 'e_0', type: 'number', value: 0.58, step: 0.01 },
    { k: 'Dr', label: 'D_r', min: 0, max: 1, step: 0.01, value: 0.64, fmt: v => v.toFixed(3) },
    { k: 's3', label: 'σ′_3 (kPa)', min: 1, max: 10000, log: true, snap: 3, value: 200, fmt: v => (+v.toPrecision(3)).toString() },
    { k: 'pcv', label: 'φ′_cv (°)', type: 'number', value: 33, step: 0.5 },
    { k: 'Pa', label: 'P_a (kPa)', type: 'number', value: 101.3, step: 0.1 },
    { k: 'b', label: 'PS 的 b 值', min: 0, max: 1, step: 0.05, value: 0.3, fmt: v => v.toFixed(2) },
    { k: 'n', label: '列出幾輪', min: 1, max: 8, step: 1, value: 3, fmt: v => v.toFixed(0) },
    { k: 'round', label: '每輪代入的 φ′ 取到 0.01°（與手算一致）', type: 'check', value: true },
    { k: 'cap', label: 'I_R 上限 4（Bolton 建議）', type: 'check', value: false }
  ], draw);
  SD.buttons(body, '考古', [
    { label: '115 Q13：e_0 = 0.58、σ′_3 = 200', on: () => ctl.set({ mode: 'TC', useE: true, emin: 0.4, emax: 0.9, e0: 0.58, s3: 200, pcv: 33, Pa: 101.3, n: 3, round: true, cap: false }) },
    { label: 'B-6：D_r = 0.7、σ′_3 = 100', on: () => ctl.set({ mode: 'TC', useE: false, Dr: 0.7, s3: 100, pcv: 33, Pa: 101.3, n: 4, round: true, cap: false }) },
    { label: 'C-5：D_r = 0.6、σ′_3 = 1000', on: () => ctl.set({ mode: 'TC', useE: true, emin: 0.3, emax: 0.8, e0: 0.5, s3: 1000, pcv: 33, Pa: 101.3, n: 4, round: false, cap: false }) },
    { label: 'C-5：σ′_3 = 10000（I_R < 0）', on: () => ctl.set({ mode: 'TC', useE: true, emin: 0.3, emax: 0.8, e0: 0.5, s3: 10000, pcv: 33, Pa: 101.3, n: 2, round: false, cap: false }) }
  ]);

  const tw = SD.div(body, 'tablewrap');
  const plot = new Plot(body, { w: 640, h: 300, logx: true, xlim: [1, 10000], ylim: [30, 52], xlabel: 'σ′_3 (kPa，對數)', ylabel: 'φ′ (°)' });
  plot.legend([{ label: 'TC 收斂值 φ′_cv + 3I_R', c: 'blue', w: 2 }, { label: 'PS 收斂值 φ′_cv + 5I_R', c: 'red' }, { label: 'φ′_cv', c: 'gray', dash: true }, { label: '目前 σ′_3', c: 'ink', line: false, marker: 'circle', fill: true }]);
  const st = SD.stats(body, [
    { k: 'Dr', label: 'D_r' }, { k: 'phi', label: '收斂 φ′', hl: true }, { k: 'pd', label: '收斂 φ′_d', hl: true },
    { k: 'pf', label: '收斂 p′_f' }, { k: 's1', label: '收斂 σ′_1f' }, { k: 'IR', label: '收斂 I_R' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function step(phi, P) {
    const Kp = Math.pow(Math.tan((45 + phi / 2) * rad), 2);
    const s1 = Kp * P.s3;
    const s2 = P.mode === 'PS' ? P.s3 + P.b * (s1 - P.s3) : P.s3;
    const pf = (s1 + s2 + P.s3) / 3;
    let IR = P.Dr * (10 - Math.log(100 * pf / P.Pa)) - 1;
    const IRu = P.cap ? Math.min(IR, 4) : IR;
    const pd = Math.max(0, (P.mode === 'PS' ? 5 : 3) * IRu);
    return { phi, Kp, s1, pf, IR, pd, out: P.pcv + pd };
  }
  function converge(P) {
    let phi = P.pcv, r;
    for (let i = 0; i < 60; i++) { r = step(phi, P); if (Math.abs(r.out - phi) < 1e-7) break; phi = r.out; }
    return r;
  }

  function draw(key) {
    if (syncing) return;
    const P = Object.assign({}, ctl);
    if (P.useE) {
      if (key === 'Dr') { syncing = true; ctl.set({ useE: false }); syncing = false; P.useE = false; }
      else {
        const D = (P.emax - P.e0) / (P.emax - P.emin);
        if (isFinite(D) && Math.abs(D - P.Dr) > 1e-9) { syncing = true; ctl.set({ Dr: D }); syncing = false; P.Dr = D; }
      }
    }
    const n = Math.round(P.n);
    const rows = [];
    let phi = P.pcv;
    for (let i = 0; i < n; i++) {
      const r = step(phi, P);
      rows.push(r);
      phi = P.round ? Math.round(r.out * 100) / 100 : r.out;
    }
    const sub = s => SD.rich(s);
    const coef = P.mode === 'PS' ? 5 : 3;
    tw.innerHTML = `<table class="data"><tr><th>輪</th><th class="num">代入 ${sub('φ′')}</th><th class="num">${sub('K_p')}</th><th class="num">${sub('σ′_1f')} (kPa)</th><th class="num">${sub('p′_f')} (kPa)</th><th class="num">${sub('I_R')}</th><th class="num">${sub('φ′_d')} = max(0, ${coef}${sub('I_R')})</th><th class="num">更新 ${sub('φ′')}</th></tr>`
      + rows.map((r, i) => `<tr${i === n - 1 ? ' class="hl"' : ''}><td>${i + 1}</td><td class="num">${f(r.phi, P.round ? 2 : 3)}°</td><td class="num">${f(r.Kp, 4)}</td><td class="num">${f(r.s1, 2)}</td><td class="num">${f(r.pf, 2)}</td><td class="num">${f(r.IR, 4)}${P.cap && r.IR > 4 ? '→4' : ''}</td><td class="num">${f(r.pd, 2)}°</td><td class="num"><b>${f(r.out, 2)}°</b></td></tr>`).join('')
      + '</table>';

    const c = converge(P);
    /* ---------- φ′–σ′3 曲線 ---------- */
    plot.clear();
    const xs = [], tc = [], ps = [];
    for (let i = 0; i <= 120; i++) {
      const s = Math.pow(10, 4 * i / 120);
      xs.push(s);
      tc.push(converge(Object.assign({}, P, { s3: s, mode: 'TC' })).out);
      ps.push(converge(Object.assign({}, P, { s3: s, mode: 'PS' })).out);
    }
    const top = Math.max(P.pcv + 4, ...ps.filter(isFinite)) + 2;
    plot.setLim([1, 10000], [Math.floor(P.pcv - 3), Math.ceil(top)]);
    plot.clear();
    plot.hline(P.pcv, { c: 'gray', dash: '6 4' });
    plot.line(xs, ps, { c: 'red', w: 1.5 });
    plot.line(xs, tc, { c: 'blue', w: 2 });
    plot.markers([P.s3], [c.out], { c: P.mode === 'PS' ? 'red' : 'blue', fill: true, r: 4.5 });
    plot.text(P.s3, c.out, `${f(c.out, 2)}°`, { dx: -8, dy: 20, anchor: 'end' });

    st({
      Dr: f(P.Dr, 3),
      phi: f(c.out, 2) + '°', pd: f(c.pd, 2) + '°',
      pf: f(c.pf, 1) + ' kPa', s1: f(c.s1, 1) + ' kPa',
      IR: f(c.IR, 3) + (c.IR < 0 ? '（< 0 → φ′_d = 0）' : c.IR > 4 ? '（> 4）' : '')
    });
    const pcrit = P.Pa / 100 * Math.exp(10 - 1 / P.Dr);
    note.innerHTML = `I_R = 0 的 p′_f = (P_a/100)·e^{10 − 1/D_r} = ${P.Dr > 0 ? f(pcrit, 0) : '—'} kPa：平均有效應力超過這個值，剪脹完全被抑制，φ′ = φ′_cv。`
      + (P.mode === 'PS' ? ` 平面應變的 σ′_2 不是 σ′_3，這裡假設 σ′_2 = σ′_3 + b(σ′_1 − σ′_3)，講義的 b ≈ 0.25–0.4。` : ' 三軸壓縮 σ′_2 = σ′_3，所以 p′_f = (σ′_1f + 2σ′_3)/3。PS 的 b = (σ′_2 − σ′_3)/(σ′_1 − σ′_3)。')
      + ' 考題要求「兩輪」時，表中前兩列就是答案。';
    SD.richify(note);
  }
  draw();
});
