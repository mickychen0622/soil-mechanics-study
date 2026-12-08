/* =========================================================
   臨界狀態（u11、u12）：等向壓密 → 回脹 → CIUC／CIDC
   記號：Atkinson & Bransby（p′ = 平均有效應力、q = σ′1 − σ′3、v = 1 + e）
   狀態邊界：濕側用原始 Cam-clay（u14），乾側用 Hvorslev 直線，上限 q = 3p′
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 2 : d) : '—';
  const ln = Math.log, exp = Math.exp;

  function model(P) {
    const { N, G, lam, kap, M, h, pm, p0, test } = P;
    const Rp = pm / p0;
    const v0 = N - lam * ln(pm) + kap * ln(Rp);
    const pe0 = exp((N - v0) / lam);
    const pcs0 = exp((G - v0) / lam);             // 同一 v 在 CSL 上的 p′
    const wet = p0 >= pcs0;
    // 某個 v 的 Roscoe（Cam-clay）與 Hvorslev 截面
    const roscoe = (p, v) => M * p / (lam - kap) * (G + lam - kap - v - lam * ln(p));
    const hvor = (p, v) => Math.min((M - h) * exp((G - v) / lam) + h * p, 3 * p);
    const out = { Rp, v0, pe0, pcs0, wet, roscoe, hvor };
    if (test === 'U') {
      out.pf = pcs0; out.qf = M * pcs0; out.vf = v0;
      out.su = out.qf / 2;
      out.ptot = p0 + out.qf / 3;
      out.uf = out.ptot - out.pf;
      out.Af = out.uf / out.qf;
      // 彈性段：p′ = p0 垂直上升到邊界
      out.qy = wet ? Math.max(0, roscoe(p0, v0)) : hvor(p0, v0);
    } else {
      out.pf = 3 * p0 / (3 - M); out.qf = M * out.pf;
      out.vf = G - lam * ln(out.pf);
      out.su = NaN; out.uf = 0;
      if (!wet && h < 3) {                         // 乾側尖峰：假設尖峰前 v ≈ v0
        const pp = (3 * p0 + (M - h) * pcs0) / (3 - h);
        out.peak = { p: pp, q: 3 * (pp - p0) };
      }
    }
    out.pef = exp((N - out.vf) / lam);
    return out;
  }

  const body = SD.widget('w-cssm');
  if (!body) return;
  const ctl = SD.controls(body, [
    { k: 'test', label: '試驗', type: 'select', value: 'U', options: [['U', 'CIUC 不排水'], ['D', 'CIDC 排水']] },
    { k: 'pm', label: '壓密到 p′_m (kPa)', min: 20, max: 800, step: 10, value: 200, fmt: v => v.toFixed(0) },
    { k: 'p0', label: '回脹到 p′_0 (kPa)', min: 5, max: 800, step: 5, value: 10, fmt: v => v.toFixed(0) },
    { k: 'N', label: 'N', type: 'number', value: 3.25, step: 0.01 },
    { k: 'G', label: 'Γ', type: 'number', value: 3.1, step: 0.01 },
    { k: 'lam', label: 'λ', type: 'number', value: 0.2, step: 0.01 },
    { k: 'kap', label: 'κ', type: 'number', value: 0.05, step: 0.01 },
    { k: 'M', label: 'M', type: 'number', value: 1, step: 0.01 },
    { k: 'h', label: 'h（Hvorslev 斜率）', type: 'number', value: 0.6, step: 0.05 }
  ], draw);
  SD.buttons(body, '考古', [
    { label: 'F-10：200 → 10 CIUC', on: () => ctl.set({ test: 'U', pm: 200, p0: 10, N: 3.25, G: 3.1, lam: 0.2, kap: 0.05, M: 1, h: 0.6 }) },
    { label: 'F-9：NC 200 CIDC', on: () => ctl.set({ test: 'D', pm: 200, p0: 200, N: 3.25, G: 3.1, lam: 0.2, kap: 0.05, M: 1, h: 0.6 }) },
    { label: 'HW6 Q3：400 → 40 CIUC', on: () => ctl.set({ test: 'U', pm: 400, p0: 40, N: 3.25, G: 3.16, lam: 0.2, kap: 0.04, M: 0.94, h: 0.6 }) },
    { label: 'HW6 Q4：400 → 40 CIDC', on: () => ctl.set({ test: 'D', pm: 400, p0: 40, N: 3.25, G: 3.16, lam: 0.2, kap: 0.04, M: 0.94, h: 0.6 }) }
  ]);
  const row = SD.div(body, 'plot-row');
  const pq = new Plot(row, { w: 420, h: 330, xlim: [0, 300], ylim: [0, 300], xlabel: 'p′ (kPa)', ylabel: 'q (kPa)' });
  const pv = new Plot(row, { w: 420, h: 330, logx: true, xlim: [1, 1000], ylim: [1.8, 3.0], xlabel: 'p′ (kPa，對數)', ylabel: 'v' });
  const pn = new Plot(body, { w: 640, h: 300, xlim: [0, 1.1], ylim: [0, 0.9], xlabel: 'p′/p′_e', ylabel: 'q/p′_e' });
  pq.legend([{ label: 'CSL q = Mp′', c: 'red' }, { label: '有效應力路徑 ESP', c: 'blue', w: 2 }, { label: '總應力路徑 TSP', c: 'gray', dash: true }, { label: '起點 ○／破壞 ●', c: 'ink', line: false, marker: 'circle' }]);
  pv.legend([{ label: 'NCL', c: 'ink' }, { label: 'CSL', c: 'red' }, { label: '膨脹線（κ）', c: 'gray', dash: true }, { label: '路徑', c: 'blue', w: 2 }]);
  pn.legend([{ label: 'Roscoe 面（Cam-clay 形狀）', c: 'ink' }, { label: 'Hvorslev 面', c: 'ink', dash: '6 4' }, { label: '無拉力 q = 3p′', c: 'gray', dash: true }, { label: '本試驗', c: 'blue', w: 2 }]);
  const st = SD.stats(body, [
    { k: 'v0', label: 'v_0（剪前）' }, { k: 'pe0', label: 'p′_e（剪前）' }, { k: 'side', label: '濕側／乾側', hl: true },
    { k: 'pf', label: 'p′_f' }, { k: 'qf', label: 'q_f' }, { k: 'su', label: 's_u = q_f/2', hl: true },
    { k: 'uf', label: 'Δu_f', hl: true }, { k: 'vf', label: 'v_f' }, { k: 'extra', label: '補充' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function draw() {
    const P = Object.assign({}, ctl);
    if (P.p0 > P.pm) { ctl.set({ p0: P.pm }); return; }
    const r = model(P);
    const { N, G, lam, kap, M, h, pm, p0 } = P;

    /* ---------- q–p′ ---------- */
    const pmax = Math.max(pm, r.pf, r.ptot || 0, r.peak ? r.peak.p : 0) * 1.15;
    const qmax = Math.max(r.qf, r.peak ? r.peak.q : 0, r.qy || 0) * 1.25;
    pq.setLim([0, pmax], [0, qmax]);
    pq.clear();
    pq.fn(p => M * p, { c: 'red', range: [0, pmax] });
    pq.markers([p0], [0], { c: 'ink' });
    if (P.test === 'U') {
      // ESP：垂直段 + 沿邊界到 CSL
      const xs = [p0, p0], ys = [0, r.qy];
      const n = 80;
      for (let i = 1; i <= n; i++) {
        const p = p0 + (r.pf - p0) * i / n;
        xs.push(p); ys.push(r.wet ? r.roscoe(p, r.v0) : r.hvor(p, r.v0));
      }
      pq.line(xs, ys, { c: 'blue', w: 2 });
      pq.line([p0, r.ptot], [0, r.qf], { c: 'gray', dash: true });
      pq.line([r.pf, r.ptot], [r.qf, r.qf], { c: 'gray', w: 1 });
      pq.text((r.pf + r.ptot) / 2, r.qf, 'Δu_f', { anchor: 'middle', dy: -6, cls: 'txt-muted' });
    } else {
      pq.line([p0, r.peak ? r.peak.p : r.pf], [0, r.peak ? r.peak.q : r.qf], { c: 'blue', w: 2 });
      if (r.peak) {
        pq.markers([r.peak.p], [r.peak.q], { c: 'blue', fill: true });
        pq.text(r.peak.p, r.peak.q, '尖峰（Hvorslev）', { dx: 6, dy: -4, cls: 'txt-blue' });
      }
    }
    pq.markers([r.pf], [r.qf], { c: 'red', fill: true });

    /* ---------- v–ln p′ ---------- */
    const pl = Math.min(p0, r.pf) / 3, ph = Math.max(pm, r.pf) * 3;
    const vs = [N - lam * ln(pl), G - lam * ln(ph), r.v0, r.vf];
    pv.setLim([pl, ph], [Math.min(...vs) - 0.05, Math.max(N - lam * ln(pl), r.v0) + 0.05]);
    pv.clear();
    pv.fn(p => N - lam * ln(p), { c: 'ink' });
    pv.fn(p => G - lam * ln(p), { c: 'red' });
    const vk = N - lam * ln(pm) + kap * ln(pm);
    pv.fn(p => vk - kap * ln(p), { c: 'gray', dash: true, range: [pl, pm] });
    pv.markers([pm], [N - lam * ln(pm)], { c: 'ink', fill: true, r: 3 });
    pv.markers([p0], [r.v0], { c: 'ink' });
    pv.line([p0, r.pf], [r.v0, r.vf], { c: 'blue', w: 2 });
    pv.markers([r.pf], [r.vf], { c: 'red', fill: true });

    /* ---------- 正規化 ---------- */
    const xcs = exp((G - N) / lam);
    pn.clear();
    pn.fn(x => 3 * x, { c: 'gray', dash: true, range: [0, 0.35] });
    const xs = [], ys = [];
    for (let i = 0; i <= 200; i++) {
      const x = xcs + (1.0 - xcs) * i / 200;
      xs.push(x); ys.push(Math.max(0, M * x / (lam - kap) * (G + lam - kap - N - lam * ln(x))));
    }
    pn.line(xs, ys, { c: 'ink', w: 1.6 });
    const g = (M - h) * xcs, xA = g / (3 - h);
    pn.line([xA, xcs], [3 * xA, g + h * xcs], { c: 'ink', w: 1.6, dash: '6 4' });
    pn.fn(x => M * x, { c: 'red', w: 1, range: [0, xcs * 1.15] });
    pn.markers([xcs, 1], [M * xcs, 0], { c: 'red', fill: true, r: 3.5 });
    pn.text(xcs, M * xcs, `CSL (${f(xcs, 3)}, ${f(M * xcs, 3)})`, { dx: 8, dy: -6, cls: 'txt-red' });
    pn.text(1, 0, 'NCL (1, 0)', { anchor: 'end', dx: -4, dy: -6 });
    if (P.test === 'U') {
      const pe = r.pe0;
      const nx = [p0 / pe, p0 / pe], ny = [0, r.qy / pe];
      for (let i = 1; i <= 80; i++) {
        const p = p0 + (r.pf - p0) * i / 80;
        nx.push(p / pe); ny.push((r.wet ? r.roscoe(p, r.v0) : r.hvor(p, r.v0)) / pe);
      }
      pn.line(nx, ny, { c: 'blue', w: 2 });
    } else {
      pn.markers([p0 / r.pe0], [0], { c: 'blue' });
      if (r.peak) pn.markers([r.peak.p / r.pe0], [r.peak.q / r.pe0], { c: 'blue', fill: true });
    }
    pn.markers([p0 / r.pe0], [0], { c: 'ink' });

    const consistent = Math.abs((N - G) - (lam - kap)) < 1e-6;
    st({
      v0: f(r.v0, 4), pe0: f(r.pe0, 1) + ' kPa',
      side: (r.wet ? '濕側（壓縮、正 Δu）' : '乾側（剪脹、負 Δu）') + `，R_p = ${f(r.Rp, 1)}`,
      pf: f(r.pf, 2) + ' kPa', qf: f(r.qf, 2) + ' kPa',
      su: P.test === 'U' ? f(r.su, 2) + ' kPa' : '（排水試驗不定義）',
      uf: P.test === 'U' ? f(r.uf, 2) + ' kPa' + `（A_f = ${f(r.Af, 2)}）` : '0（排水）',
      vf: f(r.vf, 4) + (P.test === 'D' ? `（Δv = ${f(r.vf - r.v0, 4)}）` : '（= v_0）'),
      extra: P.test === 'U' ? `彈性段碰到邊界於 q = ${f(r.qy, 2)}` : (r.peak ? `尖峰 p′ = ${f(r.peak.p, 2)}、q = ${f(r.peak.q, 2)}` : 'NC／濕側：無尖峰')
    });
    note.innerHTML = '不排水：v 固定 → p′_f = exp[(Γ − v_0)/λ]，q_f = Mp′_f，總應力 p = p′_0 + q/3（背壓 u_0 = 0）。排水：q = 3(p′ − p′_0) 與 q = Mp′ 交於 p′_f = 3p′_0/(3 − M)。濕側的邊界形狀用原始 Cam-clay（單元 14），乾側用 Hvorslev 直線；乾側排水尖峰假設尖峰前 v ≈ v_0（考古題的假設）。'
      + (consistent ? '' : '<br><b>注意：</b>N − Γ ≠ λ − κ，Cam-clay 的 Roscoe 面不會剛好通過 NCL (1, 0)，濕側曲線僅供示意。');
    SD.richify(note);
  }
  draw();
});
