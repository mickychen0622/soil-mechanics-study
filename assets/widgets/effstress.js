/* =========================================================
   有效應力土柱（u05）：水位以上毛細區 + 水位以下飽和區
   講義式：u_w = −γ_w h（靜水），u* = u_a a_a + u_w a_w ≈ S·u_w（u_a = 0、a_w ≈ S）
   σ_v = γ(H − h)（水位以上用濕單位重），σ′_v = σ_v − u*
   飽和度剖面：h ≤ h_cs 為 100%，h_cs → h_P 線性降到 S_P，h_P 以上維持 S_P（像 Fig. 16.4 的 Line A）
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const body = SD.widget('w-u05-col');
  if (!body) return;
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 2 : d).replace('-', '−') : '—';

  const ctl = SD.controls(body, [
    { k: 'H', label: '水位以上土柱高 H (m)', min: 0.5, max: 4, step: 0.1, value: 2.4, fmt: v => v.toFixed(1) },
    { k: 'hP', label: 'P 點距水位高度 h (m)', min: 0.05, max: 4, step: 0.05, value: 1.2, fmt: v => v.toFixed(2) },
    { k: 'SP', label: 'P 點飽和度 S (%)', min: 5, max: 100, step: 1, value: 60, fmt: v => v.toFixed(0) },
    { k: 'hcs', label: '毛細飽和高度 h_cs (m)', min: 0, max: 4, step: 0.05, value: 0.5, fmt: v => v.toFixed(2) },
    { k: 'D', label: '畫到水位以下 (m)', min: 0, max: 3, step: 0.1, value: 0, fmt: v => v.toFixed(1) },
    { k: 'g', label: '濕單位重 γ (kN/m³)', type: 'number', value: 19, step: 0.1 },
    { k: 'gsat', label: 'γ_sat（水位以下）', type: 'number', value: 20, step: 0.1 },
    { k: 'gw', label: 'γ_w', type: 'select', value: '10', options: [['10', '10（115 考卷）'], ['9.81', '9.81（歷屆詳解）']] }
  ], draw);
  SD.buttons(body, '考古', [
    { label: '115 Q15：h = 1.2、S = 60%', primary: true, on: () => ctl.set({ H: 2.4, hP: 1.2, SP: 60, hcs: 0.5, D: 0, g: 19, gw: '10' }) },
    { label: '2025 Q20：Point a h = 1.4', on: () => ctl.set({ H: 2, hP: 1.4, SP: 40, hcs: 0.4, D: 0, g: 20, gw: '9.81' }) },
    { label: '2024 Q20：h = 1.3', on: () => ctl.set({ H: 2, hP: 1.3, SP: 40, hcs: 0.4, D: 0, g: 20, gw: '9.81' }) },
    { label: '2021／2023：h = 1.35', on: () => ctl.set({ H: 2, hP: 1.35, SP: 40, hcs: 0.4, D: 0, g: 20, gw: '9.81' }) },
    { label: '2020 Q19：Point d', on: () => ctl.set({ H: 2, hP: 0.2, SP: 75, hcs: 0.1, D: 0, g: 20, gw: '9.81' }) },
    { label: '延伸到水位下 2 m', on: () => ctl.set({ D: 2 }) }
  ]);
  const row = SD.div(body, 'plot-row');
  const ps = new Plot(row, { w: 560, h: 380, xlim: [-30, 60], ylim: [0, 2.4], xlabel: '應力 (kPa)', ylabel: '距水位高度 h (m)' });
  const pS = new Plot(row, { w: 280, h: 380, xlim: [0, 100], ylim: [0, 2.4], xlabel: '飽和度 S (%)', ylabel: 'h (m)', nx: 4 });
  pS.wrap.style.maxWidth = '300px';
  pS.wrap.style.justifySelf = 'center';
  pS.wrap.style.width = '100%';
  ps.legend([
    { label: 'σ_v（總應力）', c: 'ink', w: 1.6 },
    { label: 'u_w = −γ_w h', c: 'blue', dash: true },
    { label: 'u* = S·u_w', c: 'blue', w: 2 },
    { label: 'σ′_v = σ_v − u*', c: 'red', w: 2.4 },
    { label: 'σ_v − u_w（當作全飽和）', c: 'gray', dash: '2 3' }
  ]);
  pS.legend([{ label: 'S(h)', c: 'blue', w: 2 }]);
  const st = SD.stats(body, [
    { k: 'S', label: 'P 點 S（a_w ≈ S）' }, { k: 'uw', label: 'u_w = −hγ_w' }, { k: 'us', label: 'u* = S·u_w', hl: true },
    { k: 'sv', label: 'σ_v = γ(H − h)，只算 P 以上' }, { k: 'se', label: 'σ′_v = σ_v − u*', hl: true }, { k: 'cmp', label: '比較：σ_v − u_w／σ_v' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function draw() {
    const P = Object.assign({}, ctl);
    const gw = +P.gw;
    if (P.hP > P.H) { ctl.set({ hP: P.H }); return; }
    if (P.hcs > P.hP) { ctl.set({ hcs: P.hP }); return; }
    const { H, hP, hcs, D, g, gsat } = P;
    const SP = P.SP / 100;
    const S = h => h <= hcs ? 1 : (h >= hP ? SP : 1 + (SP - 1) * (h - hcs) / (hP - hcs));
    const sig = h => h >= 0 ? g * (H - h) : g * H + gsat * (-h);
    const uw = h => -gw * h;
    const us = h => h > 0 ? S(h) * uw(h) : uw(h);

    const n = 240, hs = [];
    for (let i = 0; i <= n; i++) hs.push(H - (H + D) * i / n);
    hs.push(0); hs.push(hP); hs.push(hcs);
    hs.sort((a, b) => b - a);
    const sv = hs.map(sig), uu = hs.map(uw), ust = hs.map(us), se = hs.map(h => sig(h) - us(h));
    const above = hs.filter(h => h >= 0);
    const full = above.map(h => sig(h) - uw(h));

    const xmin = Math.min(-gw * H, 0) * 1.12 - 2;
    const xmax = Math.max(...sv, ...full, ...se) * 1.08 + 2;
    ps.setLim([xmin, xmax], [-D, H]);
    pS.setLim([0, 100], [-D, H]);
    ps.clear(); pS.clear();

    ps.vline(0, { c: 'gray', dash: null, w: 0.8 });
    ps.hline(0, { c: 'blue', dash: '6 3', w: 1 });
    ps.text(xmin, 0, '水位（u = 0）', { anchor: 'start', dx: 4, dy: -6, cls: 'txt-blue' });
    if (hcs > 0) ps.hline(hcs, { c: 'gray', dash: '2 4', w: 0.8 });
    ps.line(above.map(h => sig(h) - uw(h)), above, { c: 'gray', dash: '2 3', w: 1.4 });
    ps.line(sv, hs, { c: 'ink', w: 1.6 });
    ps.line(uu, hs, { c: 'blue', dash: true, w: 1.3 });
    ps.line(ust, hs, { c: 'blue', w: 2 });
    ps.line(se, hs, { c: 'red', w: 2.4 });

    // P 點
    const rP = { S: SP, uw: uw(hP), us: us(hP), sv: sig(hP) };
    rP.se = rP.sv - rP.us;
    ps.hline(hP, { c: 'gray', dash: '4 3', w: 0.8 });
    ps.markers([rP.uw, rP.us], [hP, hP], { c: 'blue', fill: true, r: 3.6 });
    ps.markers([rP.sv], [hP], { c: 'ink', fill: true, r: 3.6 });
    ps.markers([rP.se], [hP], { c: 'red', fill: true, r: 4.2 });
    ps.text(rP.se, hP, `P：σ′_v = ${f(rP.se, 2)}`, { dx: 8, dy: -8, cls: 'txt-red' });

    // 飽和度剖面
    const Sh = hs.map(h => h > 0 ? 100 * S(h) : 100);
    pS.hline(0, { c: 'blue', dash: '6 3', w: 1 });
    if (hcs > 0) { pS.hline(hcs, { c: 'gray', dash: '2 4', w: 0.8 }); pS.text(2, hcs, 'h_{cs}', { dx: 2, dy: -4, cls: 'txt-muted' }); }
    pS.line(Sh, hs, { c: 'blue', w: 2 });
    pS.hline(hP, { c: 'gray', dash: '4 3', w: 0.8 });
    pS.markers([100 * SP], [hP], { c: 'red', fill: true, r: 4 });
    pS.text(100 * SP, hP, `P：S = ${f(100 * SP, 0)}%`, { anchor: 'end', dx: -6, dy: -8, cls: 'txt-red' });

    st({
      S: f(100 * SP, 0) + ' %',
      uw: f(rP.uw, 2) + ' kPa',
      us: f(rP.us, 2) + ' kPa',
      sv: f(rP.sv, 2) + ' kPa',
      se: f(rP.se, 2) + ' kPa',
      cmp: f(rP.sv - rP.uw, 2) + '／' + f(rP.sv, 2) + ' kPa'
    });
    note.innerHTML = '水位以上的土用濕單位重 γ 累加，<b>不要扣 γ_w</b>；負水壓已經放在 u* 裡。u* 只用 P 點本身的 S，所以 h_cs 只影響曲線形狀，不影響 P 點的數字。'
      + '三條線的大小關係就是 Lambe E16.3：σ_v（忽略吸力，保守）&lt; σ_v − S·u_w（講義做法）&lt; σ_v − u_w（當作全飽和，高估）。'
      + (D > 0 ? '水位以下 u = γ_w × 深度，飽和土 u* = u_w，σ′ 的斜率變成 γ_sat − γ_w。' : '');
    SD.richify(note);
  }
  draw();
});
