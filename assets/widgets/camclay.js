/* =========================================================
   單元 14：Cam-clay 彈性牆、降伏與降伏後的應變增量
   記號：Atkinson & Bransby（p′ = 平均有效應力、q′ = σ′1 − σ′3、v = 1 + e）
   流程：等向壓密到 p′m → 回脹到 p′0（彈性牆）→ CIUC 或 CIDC 加 Δσv 到降伏 → 再加 δσv
   狀態邊界面：v = Γ + λ − κ − λ ln p′ − (λ − κ)q′/(Mp′)
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const ln = Math.log, exp = Math.exp, E = Math.E;
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 2 : d) : '—';
  const fe = v => {                     // 應變：三位有效數字
    if (!isFinite(v)) return '—';
    if (Math.abs(v) < 1e-12) return '0';
    return v.toPrecision(3).replace('-', '−');
  };

  function bisect(g, a, b) {
    let ga = g(a);
    for (let i = 0; i < 200; i++) {
      const m = (a + b) / 2, gm = g(m);
      if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m;
    }
    return (a + b) / 2;
  }

  function model(P) {
    const { N, G, lam, kap, M, nu, pm, p0, test, ds } = P;
    const lk = lam - kap;
    const vm = N - lam * ln(pm);                 // NCL 上的 v
    const vk = vm + kap * ln(pm);                // 彈性牆（膨脹線）v = vκ − κ ln p′
    const v0 = vk - kap * ln(p0);
    const pX = exp((G - vk) / lk);               // 牆頂降伏曲線頂點（在 CSL 上）
    const yc = p => M * p * (1 - ln(p / pX));    // 降伏曲線
    const sbs = (p, v) => M * p / lk * (G + lam - kap - v - lam * ln(p)); // 狀態邊界面
    const gs = (2 * kap * (1 + nu)) / (9 * (1 - 2 * nu)); // δεs^e = gs·δq/(vp′)
    const r = { vm, vk, v0, pX, yc, sbs, lk };

    if (test === 'U') {
      /* 彈性段：v 不變 → p′ 不變，ESP 垂直 */
      r.py = p0; r.qy = Math.max(0, yc(p0)); r.vy = v0;
      r.uy = r.qy / 3;
      r.eveY = 0; r.eseY = gs * r.qy / (v0 * p0);
      /* 降伏後：沿狀態邊界面 ∩ 不排水平面 */
      const pcs = exp((G - v0) / lam);           // 臨界狀態
      const pmx = exp((G - v0 - kap) / lam);     // 這條不排水截線上 q 最大處
      const wet = p0 >= pcs;
      const lo = wet ? pcs : p0, hi = wet ? p0 : Math.min(pmx, pcs);
      const qcap = sbs(wet ? pcs : hi, v0);
      r.pcs = pcs; r.wet = wet; r.qcap = qcap;
      r.q1 = r.qy + ds;
      if (r.q1 > qcap + 1e-9) { r.fail = true; return r; }
      r.p1 = ds > 0 ? bisect(p => sbs(p, v0) - r.q1, lo, hi) : r.py;
      r.u1 = p0 + r.q1 / 3 - r.p1;
      r.v1 = v0;
      r.dev = 0;
      r.deve = kap * ln(r.p1 / r.py) / v0;        // 彈性體積應變（積分）
      r.devp = -r.deve;
      // δεs^p = −κ δp′ / [v p′ (M − η)]，沿路徑積分；另給一階近似（考卷作法）
      let s = 0; const n = 2000;
      for (let i = 0; i < n; i++) {
        const a = r.py + (r.p1 - r.py) * i / n, b = r.py + (r.p1 - r.py) * (i + 1) / n, m = (a + b) / 2;
        const eta = sbs(m, v0) / m;
        s += -kap * (b - a) / (v0 * m * (M - eta));
      }
      r.desp = s;
      r.despFO = -kap * (r.p1 - r.py) / (v0 * r.py * (M - r.qy / r.py));
      r.path = [];
      for (let i = 0; i <= 60; i++) { const p = r.py + (r.p1 - r.py) * i / 60; r.path.push([p, i === 60 ? r.q1 : sbs(p, v0)]); }
    } else {
      /* 彈性段：q′ = 3(p′ − p′0)，v 沿膨脹線 */
      const g = p => yc(p) - 3 * (p - p0);
      r.py = g(p0) <= 1e-9 ? p0 : bisect(g, p0, E * pX);
      r.qy = 3 * (r.py - p0); r.vy = vk - kap * ln(r.py); r.uy = 0;
      r.eveY = kap * ln(r.py / p0) / v0;
      r.eseY = 3 * gs * ln(r.py / p0) / v0;
      const eta = r.qy / r.py;
      r.wet = eta <= M;
      if (!r.wet) { r.dry = true; return r; }  // 乾側降伏 = 尖峰，無法再加載
      const dp = ds / 3, dq = ds;
      r.dv = -lam * dp / r.py - lk * dq / (M * r.py) + lk * r.qy * dp / (M * r.py * r.py);
      r.dev = -r.dv / r.vy;
      r.deve = kap * dp / (r.vy * r.py);
      r.devp = r.dev - r.deve;
      r.desp = r.devp / (M - eta);
      r.dese = gs * dq / (r.vy * r.py);
      r.p1 = r.py + dp; r.q1 = r.qy + dq; r.u1 = 0;
      r.v1 = r.vy + r.dv;
      r.v1x = G + lam - kap - lam * ln(r.p1) - lk * r.q1 / (M * r.p1);
      if (r.q1 > M * r.p1) r.over = true;
      r.path = [[r.py, r.qy], [r.p1, r.q1]];
    }
    if (r.p1 !== undefined) r.pX1 = exp(ln(r.p1) - 1 + r.q1 / (M * r.p1)); // 硬化後的降伏曲線
    return r;
  }

  const body = SD.widget('w-u14-cam');
  if (!body) return;
  const ctl = SD.controls(body, [
    { k: 'test', label: '加載方式', type: 'select', value: 'U', options: [['U', 'CIUC 不排水加 Δσv'], ['D', 'CIDC 排水加 Δσv']] },
    { k: 'pm', label: '壓密到 p′_m (kPa)', min: 20, max: 600, step: 10, value: 200, fmt: v => v.toFixed(0) },
    { k: 'p0', label: '回脹到 p′_0 (kPa)', min: 5, max: 600, step: 5, value: 10, fmt: v => v.toFixed(0) },
    { k: 'ds', label: '降伏後再加 δσ_v (kPa)', min: 0, max: 40, step: 0.5, value: 5, fmt: v => v.toFixed(1) },
    { k: 'N', label: 'N', type: 'number', value: 3.25, step: 0.01 },
    { k: 'G', label: 'Γ', type: 'number', value: 3.1, step: 0.01 },
    { k: 'lam', label: 'λ', type: 'number', value: 0.2, step: 0.01 },
    { k: 'kap', label: 'κ', type: 'number', value: 0.05, step: 0.01 },
    { k: 'M', label: 'M', type: 'number', value: 0.9, step: 0.01 },
    { k: 'nu', label: 'ν′', type: 'number', value: 0.3, step: 0.01 }
  ], draw);
  const base = { N: 3.25, G: 3.1, lam: 0.2, kap: 0.05, nu: 0.3 };
  const hw7 = { N: 3.32, G: 3.17, lam: 0.2, kap: 0.05, nu: 0.25, M: 1.02, pm: 300, p0: 250, ds: 10 };
  SD.buttons(body, '考古', [
    { label: 'F-14 2020（M = 0.9，再加 5）', on: () => ctl.set(Object.assign({}, base, { test: 'U', pm: 200, p0: 10, ds: 5, M: 0.9 })) },
    { label: 'F-14 2021（M = 1）', on: () => ctl.set(Object.assign({}, base, { test: 'U', pm: 200, p0: 10, ds: 5, M: 1 })) },
    { label: 'F-13a CIDC（M = 1）', on: () => ctl.set(Object.assign({}, base, { test: 'D', pm: 200, p0: 200, ds: 10, M: 1 })) },
    { label: 'F-13a CIDC（M = 0.9）', on: () => ctl.set(Object.assign({}, base, { test: 'D', pm: 200, p0: 200, ds: 10, M: 0.9 })) },
    { label: 'F-13c CIUC（M = 1）', on: () => ctl.set(Object.assign({}, base, { test: 'U', pm: 200, p0: 200, ds: 10, M: 1 })) },
    { label: 'F-13c CIUC（M = 0.9）', on: () => ctl.set(Object.assign({}, base, { test: 'U', pm: 200, p0: 200, ds: 10, M: 0.9 })) },
    { label: '彙編 Q24 CIDC 版（M = 1）', on: () => ctl.set(Object.assign({}, base, { test: 'D', pm: 200, p0: 10, ds: 0, M: 1 })) },
    { label: 'HW7 Q1 CIUC（期末重點）', on: () => ctl.set(Object.assign({}, hw7, { test: 'U' })) },
    { label: 'HW7 Q2 CIDC（期末重點）', on: () => ctl.set(Object.assign({}, hw7, { test: 'D' })) }
  ]);
  const row = SD.div(body, 'plot-row');
  const pq = new Plot(row, { w: 440, h: 340, xlim: [0, 220], ylim: [0, 120], xlabel: 'p′ (kPa)', ylabel: 'q′ (kPa)' });
  const pv = new Plot(row, { w: 440, h: 340, logx: true, xlim: [5, 500], ylim: [2.0, 2.6], xlabel: 'p′ (kPa，對數)', ylabel: 'v' });
  pq.legend([{ label: 'CSL q′ = Mp′', c: 'red' }, { label: '降伏曲線（牆頂）', c: 'ink' }, { label: '加載後的降伏曲線', c: 'ink', dash: true }, { label: 'ESP', c: 'blue', w: 2 }, { label: 'TSP', c: 'gray', dash: true }]);
  pv.legend([{ label: 'NCL', c: 'ink' }, { label: 'CSL', c: 'red' }, { label: '彈性牆（膨脹線）', c: 'gray', dash: true }, { label: '路徑', c: 'blue', w: 2 }]);
  const st = SD.stats(body, [
    { k: 'wall', label: '彈性牆 v = v_{κ} − κ ln p′ 的 v_{κ}', hl: true }, { k: 'v0', label: 'v_0（剪前）' }, { k: 'px', label: 'p′_X／e·p′_X (kPa)' },
    { k: 'dsy', label: '降伏所需 Δσ_v = q′_y', hl: true }, { k: 'py', label: '降伏點 p′_y' }, { k: 'uy', label: '降伏時 u', hl: true },
    { k: 'pre', label: '降伏前彈性 ε_v^{e}／ε_s^{e}' },
    { k: 'p1', label: '再加載後 p′' }, { k: 'q1', label: '再加載後 q′' }, { k: 'u1', label: '再加載後 u', hl: true },
    { k: 'dev', label: 'δε_v（彈性＋塑性）', hl: true }, { k: 'deve', label: 'δε_v^{e}' }, { k: 'devp', label: 'δε_v^{p}' },
    { k: 'des', label: 'δε_s = δε_s^{p}', hl: true }, { k: 'v1', label: '再加載後 v' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function draw(k) {
    const P = Object.assign({}, ctl);
    if (P.p0 > P.pm) { ctl.set({ p0: P.pm }); return; }
    if (!(P.lam > P.kap && P.kap > 0 && P.M > 0 && P.nu < 0.5)) { note.innerHTML = '<b>參數不合理：</b>需要 λ &gt; κ &gt; 0、M &gt; 0、ν′ &lt; 0.5。'; return; }
    const r = model(P);
    const { N, G, lam, kap, M, pm, p0 } = P;

    /* ---------- q′–p′ ---------- */
    const pR = Math.max(E * r.pX, pm, r.p1 || 0) * 1.12;
    const qT = Math.max(M * r.pX * 1.25, (r.q1 || 0) * 1.2, r.qy * 1.2, (r.pX1 ? M * r.pX1 * 1.1 : 0), 10);
    pq.setLim([0, pR], [0, qT]);
    pq.clear();
    // 彈性牆在 q′–p′ 的投影：降伏曲線以下的區域
    const xs = [], ys = [];
    for (let i = 0; i <= 200; i++) { const p = 1e-3 + (E * r.pX - 1e-3) * i / 200; xs.push(p); ys.push(Math.max(0, r.yc(p))); }
    svgEl('path', { d: pq.path(xs.concat([E * r.pX, 0]), ys.concat([0, 0])) + 'Z', class: 'f-band' }, pq.bandG);
    pq.line(xs, ys, { c: 'ink', w: 1.8 });
    pq.fn(p => M * p, { c: 'red', range: [0, pR] });
    pq.markers([r.pX], [M * r.pX], { c: 'ink', fill: true, r: 3 });
    pq.text(r.pX, M * r.pX, 'X', { dx: -4, dy: -8, anchor: 'end' });
    pq.text(E * r.pX, 0, 'e·p′_X', { dx: 4, dy: -6 });
    if (r.pX1 && Math.abs(r.pX1 - r.pX) > 1e-6 * r.pX) {
      pq.fn(p => Math.max(0, M * p * (1 - ln(p / r.pX1))), { c: 'ink', dash: true, range: [1e-3, E * r.pX1] });
    }
    // 路徑
    if (P.test === 'U') {
      pq.line([p0, p0], [0, r.qy], { c: 'blue', w: 2.2 });
      pq.line([p0, p0 + (r.fail ? r.qy : r.q1) / 3], [0, r.fail ? r.qy : r.q1], { c: 'gray', dash: true });
    } else {
      pq.line([p0, r.py], [0, r.qy], { c: 'blue', w: 2.2 });
    }
    if (r.path) pq.line(r.path.map(a => a[0]), r.path.map(a => a[1]), { c: 'blue', w: 2.2, dash: '2 3' });
    pq.markers([p0], [0], { c: 'ink' });
    pq.markers([r.py], [r.qy], { c: 'red', fill: true });
    pq.text(r.py, r.qy, 'Y 降伏', { dx: 7, dy: r.qy > 0 ? 4 : -8, cls: 'txt-red' });
    if (r.p1 !== undefined && P.ds > 0) pq.markers([r.p1], [r.q1], { c: 'blue', fill: true });

    /* ---------- v–ln p′ ---------- */
    const pl = Math.min(p0, r.pX, r.p1 || p0) / 2, ph = Math.max(pm, r.p1 || 0) * 2.5;
    const vt = Math.max(N - lam * ln(pl), r.v0) + 0.03, vb = Math.min(G - lam * ln(ph), r.v1 || r.v0) - 0.03;
    pv.setLim([pl, ph], [vb, vt]);
    pv.clear();
    pv.fn(p => N - lam * ln(p), { c: 'ink' });
    pv.fn(p => G - lam * ln(p), { c: 'red' });
    pv.fn(p => r.vk - kap * ln(p), { c: 'gray', dash: true, range: [pl, pm] });
    pv.markers([pm], [r.vm], { c: 'ink', fill: true, r: 3 });
    pv.markers([p0], [r.v0], { c: 'ink' });
    if (P.test === 'U') pv.line([p0, r.p1 || p0], [r.v0, r.v0], { c: 'blue', w: 2.2 });
    else {
      pv.fn(p => r.vk - kap * ln(p), { c: 'blue', w: 2.2, range: [p0, r.py] });
      if (r.v1 !== undefined) pv.line([r.py, r.p1], [r.vy, r.v1], { c: 'blue', w: 2.2 });
    }
    pv.markers([r.py], [r.vy], { c: 'red', fill: true });
    pv.markers([r.pX], [G - lam * ln(r.pX)], { c: 'ink', fill: true, r: 3 });
    pv.text(r.pX, G - lam * ln(r.pX), 'X', { dx: -6, dy: 14, anchor: 'end' });

    /* ---------- 數字 ---------- */
    const cons = Math.abs((N - G) - (lam - kap)) < 5e-4;
    const out = {
      wall: f(r.vk, 4),
      v0: f(r.v0, 4),
      px: `${f(r.pX, 2)}／${f(E * r.pX, 1)}`,
      dsy: f(r.qy, 2) + ' kPa',
      py: f(r.py, 2) + ' kPa',
      uy: P.test === 'U' ? f(r.uy, 2) + ' kPa' : '0（排水）',
      pre: (r.qy > 0 ? `${fe(r.eveY)}／${fe(r.eseY)}` : '0／0（NC：立刻降伏）')
    };
    let msg = '';
    if (r.fail) {
      Object.assign(out, { p1: '—', q1: '—', u1: '—', dev: '—', deve: '—', devp: '—', des: '—', v1: '—' });
      msg = `<b>超過強度：</b>這條不排水截線上 q′ 最大約 ${f(r.qcap, 2)} kPa（${r.wet ? '臨界狀態' : '乾側尖峰'}），再加 ${f(P.ds, 1)} kPa 無法平衡。`;
    } else if (r.dry) {
      Object.assign(out, { p1: '—', q1: '—', u1: '0', dev: '—', deve: '—', devp: '—', des: '—', v1: '—' });
      msg = `<b>乾側降伏（η = ${f(r.qy / r.py, 2)} &gt; M）：</b>原始 Cam-clay 在乾側是軟化，排水試驗降伏點就是尖峰，應力控制下無法再加載（q′ 之後沿路徑下降到 CSL）。上面的降伏點數字仍然有效。`;
    } else {
      out.p1 = f(r.p1, 2) + ' kPa'; out.q1 = f(r.q1, 2) + ' kPa';
      out.u1 = P.test === 'U' ? f(r.u1, 2) + ' kPa' : '0（排水）';
      out.dev = P.test === 'U' ? '0' : fe(r.dev);
      out.deve = fe(r.deve); out.devp = fe(r.devp);
      out.des = fe(r.desp);
      out.v1 = f(r.v1, 4);
      if (P.test === 'D') msg = `排水用增量式（考卷作法）；v 直接代狀態邊界面為 ${f(r.v1x, 4)}。δv = −λδp′/p′ − (λ−κ)δq′/(Mp′) + (λ−κ)q′δp′/(Mp′²)。Cam-clay 假設降伏時 δε_s^{e} = 0；若要加彈性剪應變，δε_s^{e} = ${fe(r.dese)}。`
        + (r.over ? '<br><b>注意：</b>增量後 q′/p′ &gt; M，已越過 CSL，增量太大。' : '');
      else msg = `不排水：δε_v = 0，所以 δε_v^{p} = −δε_v^{e}；δε_s^{p} = −κδp′/[vp′(M − η)]。δε_s 為沿路徑積分值；用降伏點 (p′_y, η_y) 的一階近似是 ${fe(r.despFO)}；δε_v^{e} 為積分值 (κ/v) ln(p′/p′_y)。降伏前的彈性 ε_s^{e} 只有題目問「總應變」才加。` + (P.ds > 0 && r.p1 !== undefined ? `取靠近降伏點的根 p′ = ${f(r.p1, 2)}（${r.wet ? '濕側：p′ 減小，降伏曲線擴大（硬化）' : '乾側：p′ 增加，降伏曲線縮小（軟化），虛線比實線小'}）。` : '');
    }
    st(out);
    note.innerHTML = msg + (cons ? '' : `<br><b>注意：</b>N − Γ = ${f(N - G, 3)} ≠ λ − κ = ${f(lam - kap, 3)}，不滿足 Cam-clay，NCL 上的點不在降伏曲線上（e·p′_X ≠ p′_m）。Cam-clay 題目通常只給 N、Γ、λ，κ 要用 κ = λ − (N − Γ) 推。`);
    SD.richify(note);
  }
  draw();
});
