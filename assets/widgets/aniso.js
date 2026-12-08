/* =========================================================
   u09：K0 壓密 NC 黏土的 CK0UC、CK0UE、CK0UDSS 強度（L6 p5–7、HW5 Q1、考古 F-7）
   記號：MIT p′ = (σ′1 + σ′3)/2、q = (σ′v − σ′h)/2（壓縮 q > 0、伸張 q < 0）
   假設：c′ = 0、B = 1、剪動期間 A 為定值 → ESP 為直線
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const body = SD.widget('w-u09-aniso');
  if (!body) return;
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 3 : d) : '—';
  const log10 = Math.log10;

  function model(P) {
    const s = Math.sin(P.phi * Math.PI / 180);
    const K0 = P.K0, q0 = (1 - K0) / 2, p0 = (1 + K0) / 2;   // 以 σ′vc 正規化
    const out = { s, q0, p0 };
    out.kaOK = q0 <= s * p0 + 1e-12;                           // 起點在 Kf 線內
    // 壓縮：σh 固定、σv 增加
    const dC = 1 + (2 * P.AfC - 1) * s;
    out.C = dC > 0 ? (K0 + P.AfC * (1 - K0)) * s / dC : NaN;
    out.dqC = out.C - q0;
    out.dsvC = 2 * out.dqC;                  // Δσv/σ′vc
    out.duC = P.AfC * out.dsvC;
    out.pfC = out.C / s;
    // 伸張：σv 固定、σh 增加
    const dE = 1 + (2 * P.AfE - 1) * s;
    const numE = 1 - P.AfE * (1 - K0);
    out.E = dE > 0 && numE > 0 ? numE * s / dE : NaN;
    out.dqE = out.E + q0;
    out.dshE = 2 * out.dqE;                  // Δσh/σ′vc
    out.duE = P.AfE * out.dshE;
    out.pfE = out.E / s;
    // DSS：σv、σh 固定，水平面加 τ；Δu = A·τ；破壞圓半徑 = sinφ′ × 圓心
    const A = P.AfD, c0 = p0, dd = q0;
    const a = 1 - s * s * A * A, b = 2 * s * s * c0 * A, cc = dd * dd - s * s * c0 * c0;
    const disc = b * b - 4 * a * cc;
    out.D = (a > 0 && disc >= 0) ? (-b + Math.sqrt(disc)) / (2 * a) : NaN;
    out.ratio = out.E / out.C;
    out.ave3 = (out.C + out.E + out.D) / 3;
    out.ave2 = (out.C + out.E) / 2;
    out.CR = 1 + 0.1 * log10(P.tlab / P.tfield);
    return out;
  }

  const ctl = SD.controls(body, [
    { k: 'K0', label: 'K_0', min: 0.3, max: 1.0, step: 0.01, value: 0.5, fmt: v => v.toFixed(2) },
    { k: 'phi', label: 'φ′ (°)', min: 15, max: 40, step: 0.5, value: 30, fmt: v => v.toFixed(1) },
    { k: 'AfC', label: 'A_f（壓縮）', min: 0, max: 1.5, step: 0.05, value: 1, fmt: v => v.toFixed(2) },
    { k: 'AfE', label: 'A_f（伸張）', min: 0, max: 1.5, step: 0.05, value: 1, fmt: v => v.toFixed(2) },
    { k: 'AfD', label: 'A_f（DSS，Δu/Δτ）', min: 0, max: 1.5, step: 0.05, value: 1, fmt: v => v.toFixed(2) },
    { k: 'svc', label: 'σ′_vc (kPa)', type: 'number', value: 100, step: 10 },
    { k: 'tlab', label: '室內破壞時間 (hr)', type: 'number', value: 1, step: 0.5 },
    { k: 'tfield', label: '現地破壞時間 (hr)', type: 'number', value: 72, step: 1 }
  ], draw);
  SD.buttons(body, '考古', [
    { label: 'F-7／HW5 Q1（A_f = 1，3 天）', on: () => ctl.set({ K0: 0.5, phi: 30, AfC: 1, AfE: 1, AfD: 1, svc: 100, tlab: 1, tfield: 72 }) },
    { label: 'HW5 2025 版（A_f(E) = 1.2，5 天）', on: () => ctl.set({ K0: 0.5, phi: 30, AfC: 1, AfE: 1.2, AfD: 1, svc: 100, tlab: 1, tfield: 120 }) },
    { label: 'φ′ = 25°（Cheat Sheet 2024）', on: () => ctl.set({ K0: 0.5, phi: 25, AfC: 1, AfE: 1, AfD: 1, svc: 100, tlab: 1, tfield: 72 }) },
    { label: '等向壓密 K_0 = 1', on: () => ctl.set({ K0: 1, phi: 30, AfC: 1, AfE: 1, AfD: 1, svc: 100, tlab: 1, tfield: 72 }) }
  ]);

  const pl = new Plot(body, { w: 680, h: 380, xlim: [0, 1.3], ylim: [-0.4, 0.5], xlabel: 'p′/σ′_vc', ylabel: 'q/σ′_vc' });
  pl.legend([
    { label: 'K_f(C)、K_f(E)：|q| = p′ sin φ′', c: 'ink' },
    { label: 'K_0 線', c: 'gray', dash: '2 3' },
    { label: 'ESP 壓縮', c: 'blue', w: 2 },
    { label: 'ESP 伸張', c: 'red', w: 2 },
    { label: 'TSP − u_0', c: 'gray', dash: true }
  ]);
  const st = SD.stats(body, [
    { k: 'C', label: 'q_f(C)/σ′_vc', hl: true },
    { k: 'E', label: 'q_f(E)/σ′_vc', hl: true },
    { k: 'D', label: 's_u(DSS)/σ′_vc = τ_hf/σ′_vc', hl: true },
    { k: 'ratio', label: 'q_f(E)/q_f(C)' },
    { k: 'su', label: 's_u(C)、s_u(E)、s_u(DSS) (kPa)' },
    { k: 'dC', label: '壓縮：Δσ_v = Δu_f (kPa)' },
    { k: 'dE', label: '伸張：Δσ_h、Δu_f (kPa)' },
    { k: 'ave', label: '三者平均；½[C + E]' },
    { k: 'field', label: 'C_R；現地三者平均' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function draw() {
    const P = Object.assign({}, ctl);
    if (!(P.tlab > 0) || !(P.tfield > 0)) return;
    const r = model(P);
    const s = r.s;
    const pEndE = r.p0 + r.dqE, pEndC = r.p0 + r.dqC;
    const xmax = Math.max(1.3, (isFinite(pEndE) ? pEndE : 0) + 0.1);
    const ymax = Math.max(0.5, (isFinite(r.C) ? r.C : 0) + 0.12);
    const ymin = Math.min(-0.3, (isFinite(r.E) ? -r.E : 0) - 0.1);
    pl.setLim([0, xmax], [ymin, ymax]);
    pl.clear();
    pl.hline(0, { c: 'gray', w: 0.8, dash: null });
    pl.fn(p => s * p, { c: 'ink', w: 1.4 });
    pl.fn(p => -s * p, { c: 'ink', w: 1.4 });
    pl.line([0, r.p0], [0, r.q0], { c: 'gray', dash: '2 3' });
    if (isFinite(r.C) && r.dqC >= 0) {
      pl.line([r.p0, pEndC], [r.q0, r.C], { c: 'gray', dash: true });
      pl.line([r.p0, r.pfC], [r.q0, r.C], { c: 'blue', w: 2 });
      pl.markers([r.pfC], [r.C], { c: 'blue', fill: true });
      pl.text(r.pfC, r.C, `C (${f(r.pfC, 3)}, ${f(r.C, 3)})`, { anchor: 'end', dx: -8, dy: -6, cls: 'txt-blue' });
    }
    if (isFinite(r.E)) {
      pl.line([r.p0, pEndE], [r.q0, -r.E], { c: 'gray', dash: true });
      pl.line([r.p0, r.pfE], [r.q0, -r.E], { c: 'red', w: 2 });
      pl.markers([r.pfE], [-r.E], { c: 'red', fill: true });
      pl.text(r.pfE, -r.E, `E (${f(r.pfE, 3)}, −${f(r.E, 3)})`, { anchor: 'end', dx: -8, dy: 16, cls: 'txt-red' });
    }
    pl.markers([r.p0], [r.q0], { c: 'ink' });
    pl.text(r.p0, r.q0, `起點 (${f(r.p0, 3)}, ${f(r.q0, 3)})`, { dx: 10, dy: 4 });
    const pC = Math.min(xmax * 0.95, ymax * 0.88 / s), pE = Math.min(xmax * 0.95, -ymin * 0.8 / s);
    pl.text(pC, s * pC, 'K_f(C)', { anchor: 'end', dx: -6, dy: -6 });
    pl.text(pE, -s * pE, 'K_f(E)', { anchor: 'start', dx: 8, dy: 4 });

    const S = P.svc;
    const warn = { C: !isFinite(r.C) || r.dqC < 0, E: !isFinite(r.E), D: !isFinite(r.D) };
    st({
      C: f(r.C), E: f(r.E), D: f(r.D),
      ratio: f(r.ratio, 3),
      su: `${f(r.C * S, 2)}、${f(r.E * S, 2)}、${f(r.D * S, 2)}`,
      dC: `${f(r.dsvC * S, 2)}；${f(r.duC * S, 2)}`,
      dE: `${f(r.dshE * S, 2)}；${f(r.duE * S, 2)}`,
      ave: `${f(r.ave3)}；${f(r.ave2)}`,
      field: `${f(r.CR)}；${f(r.ave3 * r.CR)}`
    }, warn);
    let msg = '公式：q_f(C)/σ′_vc = [K_0 + A_f(1 − K_0)] sin φ′ / [1 + (2A_f − 1) sin φ′]；q_f(E)/σ′_vc = [1 − A_f(1 − K_0)] sin φ′ / [1 + (2A_f − 1) sin φ′]（L6 p6–7）。'
      + 'DSS 由「破壞圓半徑 = sin φ′ × 圓心」解二次式，s_u(DSS) 取水平面剪應力 τ_hf，不是圓半徑（HW5 Q1c）。'
      + '速率修正 C_R = 1 + 0.1 log(t_{f,lab} / t_{f,field})。ESP 畫成直線是因為假設 A 在剪動期間不變。';
    if (!r.kaOK) msg += '<br><b>注意：</b>K_0 太小，起點已在 K_f(C) 線外，這組參數不合理。';
    if (!isFinite(r.E)) msg += '<br><b>注意：</b>1 − A_f(1 − K_0) ≤ 0，伸張強度公式失效。';
    note.innerHTML = msg;
    SD.richify(note);
  }
  draw();
});
