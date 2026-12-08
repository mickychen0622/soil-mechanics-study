/* =========================================================
   砂土 CSSM（u13）：v_{λ}、乾側／濕側、Hvorslev 峰值、φ′、φ_cv、φ_d
   記號：Atkinson & Bransby（p′ = 平均有效應力、q = σ′1 − σ′3、v = 1 + e）
   v_{λ} = v + λ ln p′；Hvorslev 面（定 p′ 截面）q/p′ = h + (M − h) exp[(Γ − v_{λ})/λ]
   CIDC 路徑 q = 3(p′ − p′_0)；題目假設：碰到 Hvorslev 面之前 v_{λ} 不變（F-12）
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 2 : d) : '—';
  const ln = Math.log, exp = Math.exp;
  const deg = r => r * 180 / Math.PI;
  const phiOf = eta => deg(Math.asin(3 * eta / (6 + eta)));   // 三軸壓縮 q/p′ = 6 sin φ′/(3 − sin φ′)

  function model(P) {
    const { mode, G, lam, h, M, p0, N, kap, pm } = P;
    const v0 = mode === 'c' ? N - lam * ln(pm) + kap * ln(pm / p0) : P.v;
    const vl = v0 + lam * ln(p0);
    const dry = vl < G;
    const ex = exp((G - vl) / lam);
    const etaH = h + (M - h) * ex;                   // Hvorslev 面在 v_{λ0} 的 q/p′
    const out = { v0, vl, dry, ex, etaH };
    // 臨界狀態（排水路徑與 q = Mp′ 交點）
    out.pcs = 3 * p0 / (3 - M); out.qcs = M * out.pcs;
    out.vcs = G - lam * ln(out.pcs);
    out.phicv = phiOf(M);
    if (dry) {
      out.tension = etaH >= 3;
      if (!out.tension) {
        out.eta = etaH;
        out.pf = 3 * p0 / (3 - etaH); out.qf = etaH * out.pf;
      } else { out.eta = 3; out.pf = NaN; out.qf = NaN; }
    } else {
      out.eta = M; out.pf = out.pcs; out.qf = out.qcs;   // 濕側：無尖峰，破壞即臨界狀態
    }
    out.phi = isFinite(out.pf) ? phiOf(out.eta) : NaN;
    out.phid = out.phi - out.phicv;
    out.phiMIT = isFinite(out.qf) ? deg(Math.asin(out.qf / (out.qf + 2 * p0))) : NaN;
    return out;
  }

  const body = SD.widget('w-u13-sand');
  if (!body) return;
  const ctl = SD.controls(body, [
    { k: 'mode', label: '剪前 v 的來源', type: 'select', value: 'v', options: [['v', '直接輸入（F-12 給 v = 1.5）'], ['c', '由 NCL 壓密再回脹算出']] },
    { k: 'v', label: '剪前 v', type: 'number', value: 1.5, step: 0.005 },
    { k: 'p0', label: '剪前 p′_0 (kPa)', min: 2, max: 2000, step: 1, value: 10, log: true, snap: 3, fmt: v => v < 100 ? v.toFixed(1) : v.toFixed(0) },
    { k: 'G', label: 'Γ', type: 'number', value: 1.65, step: 0.01 },
    { k: 'lam', label: 'λ', type: 'number', value: 0.05, step: 0.005 },
    { k: 'h', label: 'h（Hvorslev 斜率）', type: 'number', value: 0.6, step: 0.05 },
    { k: 'M', label: 'M', type: 'number', value: 1.2, step: 0.05 },
    { k: 'N', label: 'N（算 v 用）', type: 'number', value: 1.7072, step: 0.01 },
    { k: 'kap', label: 'κ（算 v 用）', type: 'number', value: 0.01, step: 0.005 },
    { k: 'pm', label: '壓密到 p′_m (kPa)', type: 'number', value: 100, step: 10 }
  ], draw);
  const rows = [...body.querySelector('.controls').children];
  SD.buttons(body, '考古', [
    { label: 'F-12：v = 1.5、p′_0 = 10', on: () => ctl.set({ mode: 'v', v: 1.5, p0: 10, G: 1.65, lam: 0.05, h: 0.6, M: 1.2 }) },
    { label: 'F-12 用壓密 100 → 回脹 10 算 v', on: () => ctl.set({ mode: 'c', N: 1.7072, kap: 0.01, pm: 100, p0: 10, G: 1.65, lam: 0.05, h: 0.6, M: 1.2 }) }
  ]);
  SD.buttons(body, '比較', [
    { label: '同一個 v，p′_0 = 15', on: () => ctl.set({ mode: 'v', v: 1.5, p0: 15 }) },
    { label: '同一個 v，p′_0 = 50（濕側）', on: () => ctl.set({ mode: 'v', v: 1.5, p0: 50 }) },
    { label: '更密：v = 1.48、p′_0 = 10', on: () => ctl.set({ mode: 'v', v: 1.48, p0: 10 }) }
  ]);
  const row = SD.div(body, 'plot-row');
  const ps = new Plot(row, { w: 420, h: 330, xlim: [1.5, 1.8], ylim: [0, 3.2], xlabel: 'v_{λ} = v + λ ln p′', ylabel: 'q/p′' });
  const pq = new Plot(row, { w: 420, h: 330, xlim: [0, 40], ylim: [0, 60], xlabel: 'p′ (kPa)', ylabel: 'q (kPa)' });
  const pv = new Plot(body, { w: 640, h: 300, logx: true, xlim: [1, 1000], ylim: [1.3, 1.8], xlabel: 'p′ (kPa，對數)', ylabel: 'v' });
  ps.legend([{ label: 'Hvorslev 面', c: 'ink', dash: '6 4' }, { label: '無拉力 q/p′ = 3', c: 'gray', dash: true }, { label: 'CSL 點 (Γ, M)', c: 'red', line: false, marker: 'circle', fill: true }, { label: '本試體', c: 'blue', w: 2 }]);
  pq.legend([{ label: 'CSL q = Mp′', c: 'red' }, { label: '排水路徑（斜率 3）', c: 'blue', w: 2 }, { label: '峰值應力比 q = ηp′', c: 'ink', dash: '6 4' }]);
  pv.legend([{ label: 'CSL v = Γ − λ ln p′', c: 'red' }, { label: '沿斜率 λ 投影到 p′ = 1', c: 'blue', dash: true }, { label: 'NCL、膨脹線（模式二）', c: 'gray' }]);
  const st = SD.stats(body, [
    { k: 'vl', label: 'v_{λ0} = v_0 + λ ln p′_0', hl: true }, { k: 'side', label: '乾側／濕側', hl: true }, { k: 'ex', label: 'exp[(Γ − v_{λ})/λ]' },
    { k: 'eta', label: '峰值 q/p′' }, { k: 'pf', label: '峰值 p′_f' }, { k: 'qf', label: '峰值 q_f', hl: true },
    { k: 'phi', label: 'φ′（峰值）', hl: true }, { k: 'phicv', label: 'φ′_cv（由 M）' }, { k: 'phid', label: 'φ′_d = φ′ − φ′_cv', hl: true },
    { k: 'cs', label: '臨界狀態 p′、q' }, { k: 'vcs', label: '臨界狀態 v_f' }, { k: 'v0', label: '剪前 v_0' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function draw() {
    const P = Object.assign({}, ctl);
    const show = P.mode === 'c';
    rows[1].style.display = show ? 'none' : '';
    [7, 8, 9].forEach(i => { rows[i].style.display = show ? '' : 'none'; });
    if (show && P.p0 > P.pm) { ctl.set({ p0: P.pm }); return; }
    const r = model(P);
    const { G, lam, h, M, p0 } = P;
    const hv = x => Math.min(3, h + (M - h) * exp((G - x) / lam));

    /* ---------- 定 p′ 截面：q/p′ – v_{λ} ---------- */
    const lo = Math.min(G - 2.4 * lam, r.vl - 0.6 * lam), hi = Math.max(G + 2.4 * lam, r.vl + 0.6 * lam);
    ps.setLim([lo, hi], [0, 3.3]);
    ps.clear();
    ps.band(G, hi);
    ps.text(hi, 0.18, '濕側 v_{λ} > Γ', { anchor: 'end', dx: -6, cls: 'txt-muted' });
    ps.text(lo, 0.18, '乾側 v_{λ} < Γ', { dx: 6, cls: 'txt-muted' });
    const xT = G - lam * ln((3 - h) / (M - h));         // Hvorslev 面碰到 q/p′ = 3 的 v_λ
    if (xT > lo) ps.line([lo, xT], [3, 3], { c: 'gray', dash: true });
    ps.fn(hv, { c: 'ink', dash: '6 4', w: 1.6, range: [Math.max(lo, xT), G] });
    ps.hline(M, { c: 'red', w: 1, dash: '2 4' });
    ps.markers([G], [M], { c: 'red', fill: true });
    ps.text(G, M, '(Γ, M)', { dx: 8, dy: 16, cls: 'txt-red' });
    ps.markers([r.vl], [0], { c: 'ink' });
    if (r.dry && !r.tension) {
      ps.line([r.vl, r.vl], [0, r.eta], { c: 'blue', w: 2 });
      const xs = [], ys = [];
      for (let i = 0; i <= 60; i++) { const x = r.vl + (G - r.vl) * i / 60; xs.push(x); ys.push(hv(x)); }
      ps.line(xs, ys, { c: 'blue', w: 2, dash: '5 4' });
      ps.markers([r.vl], [r.eta], { c: 'blue', fill: true });
      ps.text(r.vl, r.eta, '峰值', { dx: 8, dy: -6, cls: 'txt-blue' });
    } else if (!r.dry) {
      const xs = [], ys = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40; xs.push(r.vl + (G - r.vl) * t * t); ys.push(M * t); }
      ps.line(xs, ys, { c: 'blue', w: 2 });
    } else {
      ps.line([r.vl, r.vl], [0, 3], { c: 'blue', w: 2, dash: '3 3' });
    }

    /* ---------- q–p′ ---------- */
    const pmax = Math.max(r.pcs, isFinite(r.pf) ? r.pf : 0, p0) * 1.3;
    const qmax = Math.max(r.qcs, isFinite(r.qf) ? r.qf : 0) * 1.3;
    pq.setLim([0, pmax], [0, qmax]);
    pq.clear();
    pq.fn(p => M * p, { c: 'red', range: [0, pmax] });
    pq.markers([p0], [0], { c: 'ink' });
    if (r.dry && !r.tension) {
      pq.fn(p => r.eta * p, { c: 'ink', dash: '6 4', w: 1, range: [0, pmax] });
      pq.line([p0, r.pf], [0, r.qf], { c: 'blue', w: 2 });
      pq.line([r.pf, r.pcs], [r.qf, r.qcs], { c: 'blue', w: 2, dash: '5 4' });
      pq.markers([r.pf], [r.qf], { c: 'blue', fill: true });
      pq.text(r.pf, r.qf, `峰值 (${f(r.pf, 1)}, ${f(r.qf, 1)})`, { anchor: 'end', dx: -8, dy: -4, cls: 'txt-blue' });
    } else {
      pq.line([p0, r.pcs], [0, r.qcs], { c: 'blue', w: 2 });
    }
    pq.markers([r.pcs], [r.qcs], { c: 'red', fill: true });
    pq.text(r.pcs, r.qcs, `臨界 (${f(r.pcs, 1)}, ${f(r.qcs, 1)})`, { dx: 8, dy: 14, cls: 'txt-red' });

    /* ---------- v–ln p′ ---------- */
    const pl = 1, ph = Math.max(1000, (show ? P.pm : p0) * 20, r.pcs * 20);
    const vtop = Math.max(r.vl, show ? P.N : 0, G) + 0.07;
    const vbot = Math.min(G - lam * ln(ph), r.v0) - 0.03;
    pv.setLim([pl, ph], [vbot, vtop]);
    pv.clear();
    pv.fn(p => G - lam * ln(p), { c: 'red' });
    if (show) {
      pv.fn(p => P.N - lam * ln(p), { c: 'gray' });
      const vm = P.N - lam * ln(P.pm);
      pv.fn(p => vm + P.kap * ln(P.pm / p), { c: 'gray', dash: true, range: [pl, P.pm] });
      pv.markers([P.pm], [vm], { c: 'gray', fill: true, r: 3 });
    }
    pv.fn(p => r.vl - lam * ln(p), { c: 'blue', dash: true, range: [1, p0] });
    pv.markers([p0], [r.v0], { c: 'ink', fill: true });
    pv.markers([1], [r.vl], { c: 'blue', fill: true, r: 3.5 });
    const up = r.vl >= G;   // 兩個標籤一上一下，避免重疊
    pv.text(1, r.vl, `v_{λ} = ${f(r.vl, 4)}`, { dx: 8, dy: up ? -6 : 14, cls: 'txt-blue' });
    pv.markers([1], [G], { c: 'red', fill: true, r: 3.5 });
    pv.text(1, G, `Γ = ${f(G, 3)}`, { dx: 8, dy: up ? 14 : -6, cls: 'txt-red' });
    pv.text(p0, r.v0, '剪前', { dx: 8, dy: 14 });

    const side = r.dry ? '乾側（剪脹、有峰值）' : '濕側（剪縮、無峰值）';
    st({
      vl: f(r.vl, 4) + (r.dry ? ' &lt; Γ' : ' ≥ Γ'),
      side,
      ex: `exp(${f((G - r.vl) / lam, 3)}) = ${f(r.ex, 3)}`,
      eta: r.dry ? (r.tension ? '≥ 3（超出無拉力限制）' : f(r.eta, 3)) : `= M = ${f(M, 3)}`,
      pf: f(r.pf, 2) + ' kPa', qf: f(r.qf, 2) + ' kPa',
      phi: f(r.phi, 1) + '°', phicv: f(r.phicv, 1) + '°',
      phid: r.dry ? f(r.phid, 1) + '°' : '0°（無剪脹）',
      cs: `${f(r.pcs, 2)}、${f(r.qcs, 2)} kPa`,
      vcs: f(r.vcs, 4) + `（Δv = ${r.vcs - r.v0 >= 0 ? '+' : ''}${f(r.vcs - r.v0, 4)}）`,
      v0: f(r.v0, 4)
    });
    let msg = '步驟：v_{λ0} = v_0 + λ ln p′_0，和 Γ 比較判斷乾濕側；乾側代入 q/p′ = h + (M − h)exp[(Γ − v_{λ})/λ] 得峰值應力比 η，再和排水路徑 p′ = p′_0 + q/3 聯立：p′_f = 3p′_0/(3 − η)、q_f = ηp′_f。φ′ 由 sin φ′ = 3η/(6 + η)，φ′_cv 由 M，φ′_d = φ′ − φ′_cv。';
    if (isFinite(r.phiMIT)) msg += ` 驗算：σ′_3 = ${f(p0, 1)}、σ′_1 = ${f(p0 + r.qf, 2)}，sin φ′ = (σ′_1 − σ′_3)/(σ′_1 + σ′_3) → φ′ = ${f(r.phiMIT, 1)}°。`;
    if (r.dry && !r.tension) msg += ' 假設（題目給的）：碰到 Hvorslev 面之前 v_{λ} 不變；峰值後試體剪脹，沿 Hvorslev 面往右下滑到 (Γ, M)，q 沿同一條斜率 3 的線退回臨界狀態。';
    if (r.tension) msg += ' <b>注意：</b>這個 v_{λ} 下 Hvorslev 面的 q/p′ 已超過 3（σ′_3 = 0 的無拉力限制），斜率 3 的排水路徑永遠碰不到，代表參數組合不合理。';
    if (show) msg += ' 模式二的 N、κ 是示意值（F-12 沒給），預設值選成讓 100 → 10 回脹後 v ≈ 1.5。';
    note.innerHTML = msg;
    SD.richify(note);
  }
  draw();
});
