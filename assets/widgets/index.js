/* =========================================================
   單元 1–2：指數性質與現地試驗
   w-u01-phase：三相關係與相對密度
   w-u02-spt：SPT 修正 N → N60 → (N1)60 → Dr、φ′
   w-u02-cpt：CPTu 判釋 qc → qt → Fr、Qtn–Ic 迭代 → φ′ 或 su
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 2 : d) : '—';
  const log10 = Math.log10;

  /* ---------------- u01：三相關係 ---------------- */
  (function phase() {
    const body = SD.widget('w-u01-phase');
    if (!body) return;
    const ctl = SD.controls(body, [
      { k: 'e', label: '孔隙比 e', min: 0.2, max: 1.6, step: 0.01, value: 0.58, fmt: v => v.toFixed(2) },
      { k: 'S', label: '飽和度 S (%)', min: 0, max: 100, step: 1, value: 0, fmt: v => v.toFixed(0) },
      { k: 'Gs', label: 'G_s', type: 'number', value: 2.65, step: 0.01 },
      { k: 'emax', label: 'e_max', type: 'number', value: 0.90, step: 0.01 },
      { k: 'emin', label: 'e_min', type: 'number', value: 0.40, step: 0.01 },
      { k: 'gw', label: 'γ_w (kN/m³)', type: 'select', value: '9.81', options: [['9.81', '9.81'], ['10', '10（115 期中考卷）']] }
    ], draw);
    SD.buttons(body, '考古', [
      { label: '115 期中 Q13：e_0 = 0.58', on: () => ctl.set({ e: 0.58, S: 0, Gs: 2.65, emax: 0.90, emin: 0.40 }) },
      { label: 'HW2 Q3：e = 0.50', on: () => ctl.set({ e: 0.50, S: 0, Gs: 2.65, emax: 0.80, emin: 0.30 }) },
      { label: '例：飽和黏土 G_s 2.70、e 0.80', on: () => ctl.set({ e: 0.80, S: 100, Gs: 2.70, gw: '9.81' }) }
    ]);
    const fig = SD.div(body, 'phase-fig');
    const st = SD.stats(body, [
      { k: 'n', label: '孔隙率 n' }, { k: 'w', label: '含水量 w', hl: true }, { k: 'v', label: '比體積 v = 1 + e' },
      { k: 'g', label: '總單位重 γ' }, { k: 'gd', label: '乾單位重 γ_d' }, { k: 'gb', label: '浮單位重 γ′（S = 100 %）' },
      { k: 'Dr', label: '相對密度 D_r', hl: true }, { k: 'state', label: 'Sowers 分級' }, { k: 'gsat', label: 'γ_sat' }
    ]);
    const note = SD.div(body, 'w-note', '');

    function draw() {
      const e = ctl.e, S = ctl.S / 100, Gs = ctl.Gs, gw = parseFloat(ctl.gw);
      const n = e / (1 + e), w = S * e / Gs;
      const g = (Gs + S * e) * gw / (1 + e), gd = Gs * gw / (1 + e), gsat = (Gs + e) * gw / (1 + e);
      const Dr = (ctl.emax - e) / (ctl.emax - ctl.emin);
      const state = !isFinite(Dr) ? '—' : Dr < 0 ? '比 e_max 還鬆（檢查輸入）' : Dr > 1 ? '比 e_min 還密（檢查輸入）'
        : Dr < 0.5 ? '疏鬆 loose' : Dr < 0.7 ? '中密 firm' : Dr < 0.9 ? '緊密 dense' : '極密 very dense';

      // 三相圖：土粒高度固定，e 改變時孔隙高度跟著變
      const u = 72, base = 214, x0 = 46, wd = 110;
      const hs = u, hw = S * e * u, ha = (1 - S) * e * u;
      const ys = base - hs, yw = ys - hw, ya = yw - ha;
      const txt = (x, y, s, cls) => `<text x="${x}" y="${y}" class="${cls || 'txt'}">${s}</text>`;
      const sub = s => `<tspan baseline-shift="sub" font-size="72%">${s}</tspan>`;
      fig.innerHTML = `<svg viewBox="0 0 440 226" class="plot-svg" role="img" aria-label="三相圖">
        ${ha > 0.3 ? `<rect x="${x0}" y="${ya}" width="${wd}" height="${ha}" class="s-ink f-surface" stroke-width="1.2"/>` : ''}
        ${hw > 0.3 ? `<rect x="${x0}" y="${yw}" width="${wd}" height="${hw}" class="s-ink f-band" stroke-width="1.2"/>` : ''}
        <rect x="${x0}" y="${ys}" width="${wd}" height="${hs}" class="s-ink f-gray" fill-opacity="0.35" stroke-width="1.2"/>
        <line x1="${x0 - 12}" y1="${ya}" x2="${x0 - 12}" y2="${base}" class="s-blue" stroke-width="1.2"/>
        <line x1="${x0 - 17}" y1="${ya}" x2="${x0 - 7}" y2="${ya}" class="s-blue" stroke-width="1.2"/>
        <line x1="${x0 - 17}" y1="${base}" x2="${x0 - 7}" y2="${base}" class="s-blue" stroke-width="1.2"/>
        ${txt(186, 40, '體積（令 V' + sub('s') + ' = 1）', 'txt-muted')}
        ${txt(186, 64, '空氣 V' + sub('a') + ' = (1 − S)e = ' + f((1 - S) * e, 3))}
        ${txt(186, 88, '水 V' + sub('w') + ' = Se = ' + f(S * e, 3), 'txt-blue')}
        ${txt(186, 112, '土粒 V' + sub('s') + ' = 1')}
        ${txt(186, 136, '總體積 V = 1 + e = ' + f(1 + e, 3))}
        ${txt(186, 168, '重量（以 γ' + sub('w') + ' 為單位）', 'txt-muted')}
        ${txt(186, 192, 'W' + sub('w') + ' = Se = ' + f(S * e, 3) + '，W' + sub('s') + ' = G' + sub('s') + ' = ' + f(Gs, 2))}
        ${txt(186, 216, 'w = W' + sub('w') + '/W' + sub('s') + ' = ' + f(100 * w, 1) + ' %', 'txt-red')}
      </svg>`;

      st({
        n: f(n, 3), w: f(100 * w, 1) + ' %', v: f(1 + e, 3),
        g: f(g, 2) + ' kN/m³', gd: f(gd, 2) + ' kN/m³', gb: f(gsat - gw, 2) + ' kN/m³',
        Dr: isFinite(Dr) ? f(Dr, 3) : '—', state, gsat: f(gsat, 2) + ' kN/m³'
      }, { Dr: !(Dr >= 0 && Dr <= 1), state: !(Dr >= 0 && Dr <= 1) });
      note.innerHTML = 'Se = wG<sub>s</sub>；γ = (G_s + Se)γ_w/(1 + e)；γ_d = G_sγ_w/(1 + e)；γ′ = γ_sat − γ_w；D_r = (e_max − e)/(e_max − e_min)。'
        + '115 期中 Q13 只給 e 求 D_r，答案 0.64 與 G_s 無關；G_s 只影響含水量和單位重。';
      SD.richify(note);
    }
    draw();
  })();

  /* ---------------- u02：SPT 修正 ---------------- */
  (function spt() {
    const body = SD.widget('w-u02-spt');
    if (!body) return;
    const ctl = SD.controls(body, [
      { k: 'N', label: '量測 N（blows/0.3 m）', min: 1, max: 60, step: 1, value: 16, fmt: v => v.toFixed(0) },
      { k: 'ER', label: '能量效率 ER (%)', min: 40, max: 100, step: 1, value: 75, fmt: v => v.toFixed(0) },
      { k: 'z', label: '深度 z (m)', min: 1, max: 30, step: 0.5, value: 12, fmt: v => v.toFixed(1) },
      { k: 'gs', label: 'γ_sat (kN/m³)', type: 'number', value: 20, step: 0.1 },
      { k: 'gw', label: 'γ_w (kN/m³)', type: 'select', value: '10', options: [['9.81', '9.81（歷屆）'], ['10', '10（115 期中）']] },
      { k: 'C', label: 'C_B·C_S·C_R', type: 'number', value: 1, step: 0.05 },
      { k: 'Pa', label: 'p_a (kPa)', type: 'number', value: 101.3, step: 0.1 }
    ], draw);
    const set = (z, ER, N, gw) => () => ctl.set({ z, ER, N, gw, gs: 20, C: 1, Pa: 101.3 });
    SD.buttons(body, '考古 B-1', [
      { label: '2019–21：10 m、78 %、N 20', on: set(10, 78, 20, '9.81') },
      { label: '2022：20 m、78 %、N 30', on: set(20, 78, 30, '9.81') },
      { label: '2023：10 m、75 %、N 20', on: set(10, 75, 20, '9.81') },
      { label: '2024：20 m、78 %、N 20', on: set(20, 78, 20, '9.81') },
      { label: '2025：15 m、75 %、N 15', on: set(15, 75, 15, '9.81') },
      { label: '115 Q5：12 m、75 %、N 16', on: set(12, 75, 16, '10'), primary: true }
    ]);
    const row = SD.div(body, 'plot-row');
    const pf = new Plot(row, { w: 420, h: 300, xlim: [0, 60], ylim: [20, 55], xlabel: '(N_1)_{60}', ylabel: 'φ′ (°)' });
    const pd = new Plot(row, { w: 420, h: 300, xlim: [0, 60], ylim: [0, 100], xlabel: '(N_1)_{60}', ylabel: 'D_r (%)' });
    pf.legend([{ label: 'φ′ = √(15.4(N_1)_{60}) + 20°', c: 'blue' }, { label: '本題', c: 'red', line: false, marker: 'circle', fill: true }]);
    pd.legend([{ label: 'D_r = 100√((N_1)_{60}/60)', c: 'blue' }, { label: '本題', c: 'red', line: false, marker: 'circle', fill: true }]);
    const st = SD.stats(body, [
      { k: 'N60', label: 'N_60 = C·N·ER/60' }, { k: 'sv', label: 'σ′_v0 = (γ_sat − γ_w)z' }, { k: 'CN', label: 'C_N = (p_a/σ′_v0)^{0.5}' },
      { k: 'N1', label: '(N_1)_60 = C_N N_60', hl: true }, { k: 'Dr', label: 'D_r' }, { k: 'phi', label: 'φ′', hl: true }
    ]);
    const note = SD.div(body, 'w-note', '');

    function draw() {
      const gw = parseFloat(ctl.gw);
      const N60 = ctl.C * ctl.N * ctl.ER / 60;
      const sv = (ctl.gs - gw) * ctl.z;
      const CN = Math.sqrt(ctl.Pa / sv);
      const N1 = CN * N60;
      const Dr = 100 * Math.sqrt(N1 / 60);
      const phi = Math.sqrt(15.4 * N1) + 20;
      const xm = Math.max(60, Math.ceil(N1 / 10) * 10);
      pf.setLim([0, xm], [20, Math.max(55, phi + 3)]); pd.setLim([0, xm], [0, Math.max(100, Dr + 5)]);
      pf.clear(); pd.clear();
      pf.fn(x => Math.sqrt(15.4 * x) + 20, { c: 'blue', w: 1.8 });
      pd.fn(x => 100 * Math.sqrt(x / 60), { c: 'blue', w: 1.8 });
      [[pf, phi, 20], [pd, Dr, 0]].forEach(([p, y, y0]) => {
        p.line([N1, N1], [y0, y], { c: 'gray', dash: '4 3', w: 1 });
        p.line([0, N1], [y, y], { c: 'gray', dash: '4 3', w: 1 });
        p.markers([N1], [y], { c: 'red', fill: true });
      });
      pf.text(N1, phi, `${f(phi, 2)}°`, { dx: 8, dy: 16, cls: 'txt-red' });
      pd.text(N1, Dr, `${f(Dr, 1)} %`, { dx: 8, dy: 16, cls: 'txt-red' });
      st({
        N60: f(N60, 2), sv: f(sv, 2) + ' kPa', CN: f(CN, 4) + (CN > 2 ? '（實務上限約 1.7–2）' : ''),
        N1: f(N1, 2), Dr: f(Dr, 1) + ' %', phi: f(phi, 2) + '°'
      }, { CN: CN > 2 });
      note.innerHTML = '兩步修正：能量 N_60 = N·ER/60（其他係數 C_B、C_S、C_R 一般取 1），覆土 C_N = (p_a/σ′_v0)^{0.5} 把 σ′_v0 正規化到 1 atm。'
        + 'φ′ 式為 Hatanaka &amp; Uchida（只適用砂），D_r 式為 Terzaghi &amp; Peck；兩者都必須代 (N_1)_60。'
        + '115 期中考卷指定 γ_w = 10；B-1 歷屆詳解用 9.81。';
      SD.richify(note);
    }
    draw();
  })();

  /* ---------------- u02：CPTu 判釋 ---------------- */
  (function cpt() {
    const body = SD.widget('w-u02-cpt');
    if (!body) return;
    const ctl = SD.controls(body, [
      { k: 'qc', label: 'q_c (kPa)', type: 'number', value: 1081.6, step: 1 },
      { k: 'fs', label: 'f_s (kPa)', type: 'number', value: 60.71, step: 0.1 },
      { k: 'u2', label: 'u_2 (kPa)', type: 'number', value: 550, step: 1 },
      { k: 'a', label: '淨面積比 a', type: 'number', value: 0.7, step: 0.01 },
      { k: 'z', label: '深度 z (m)', type: 'number', value: 2, step: 0.05 },
      { k: 'gs', label: 'γ_sat (kN/m³)', type: 'number', value: 20, step: 0.1 },
      { k: 'gw', label: 'γ_w (kN/m³)', type: 'select', value: '9.81', options: [['9.81', '9.81（HW1）'], ['10', '10']] },
      { k: 'Nkt', label: 'N_kt', type: 'number', value: 16, step: 0.5 }
    ], draw);
    SD.buttons(body, '考古', [
      { label: 'C-2：z = 2.00 m（clay-like）', on: () => ctl.set({ qc: 1081.6, fs: 60.71, u2: 550, a: 0.7, z: 2, gs: 20, gw: '9.81', Nkt: 16 }), primary: true },
      { label: 'C-2：z = 0.50 m（sand-like）', on: () => ctl.set({ qc: 2447.18, fs: 55.21, u2: 154.57, a: 0.7, z: 0.5, gs: 20, gw: '9.81', Nkt: 16 }) },
      { label: 'B-2：q_c 1500、u_2 200（只求 q_t）', on: () => ctl.set({ qc: 1500, fs: 0, u2: 200, a: 0.7, z: 10, gs: 20, gw: '9.81', Nkt: 16 }) }
    ]);
    const plot = new Plot(body, {
      w: 640, h: 360, logx: true, logy: true, xlim: [0.1, 10], ylim: [1, 1000],
      xlabel: 'F_r (%)', ylabel: 'Q_tn'
    });
    plot.legend([
      { label: 'I_c = 2.6（sand-like／clay-like）', c: 'red', w: 2 }, { label: 'I_c = 2.05、2.95、3.6', c: 'gray', dash: true },
      { label: '迭代過程', c: 'gray', line: false, marker: 'circle' }, { label: '收斂點', c: 'red', line: false, marker: 'circle', fill: true }
    ]);
    const st = SD.stats(body, [
      { k: 'qt', label: 'q_t = q_c + (1 − a)u_2', hl: true }, { k: 'sv', label: 'σ_v0 ／ σ′_v0' }, { k: 'Fr', label: 'F_r = f_s/(q_t − σ_v0)' },
      { k: 'n', label: 'n（收斂）' }, { k: 'Q', label: 'Q_tn' }, { k: 'Ic', label: 'I_c', hl: true },
      { k: 'type', label: '行為類型' }, { k: 'par', label: '參數（φ′ 或 s_u）', hl: true }, { k: 'ocr', label: '黏土 OCR ≈ 0.32Q_t' }
    ]);
    const note = SD.div(body, 'w-note', '');
    const icCurve = Ic => x => {
      const d = Ic * Ic - Math.pow(log10(x) + 1.22, 2);
      return d >= 0 ? Math.pow(10, 3.47 - Math.sqrt(d)) : NaN;
    };

    function draw() {
      const P = ctl, gw = parseFloat(P.gw), Pa = 101.3;
      const qt = P.qc + (1 - P.a) * P.u2;
      const sv = P.gs * P.z, sp = (P.gs - gw) * P.z, qn = qt - sv;
      const Fr = 100 * P.fs / qn;
      const ok = P.fs > 0 && qn > 0 && sp > 0;
      const rows = [];
      let n = 1, Q = NaN, Ic = NaN;
      if (ok) {
        for (let k = 0; k < 50; k++) {
          Q = qn / Pa * Math.pow(Pa / sp, n);
          Ic = Math.sqrt(Math.pow(3.47 - log10(Q), 2) + Math.pow(log10(Fr) + 1.22, 2));
          const nn = Math.min(1, 0.381 * Ic + 0.05 * sp / Pa - 0.15);
          rows.push([k, n, Q, Ic, nn]);
          if (Math.abs(nn - n) < 1e-5) break;
          n = nn;
        }
      }
      const clay = Ic > 2.6;
      const Qt1 = qn / sp;

      plot.clear();
      [2.05, 2.95, 3.6].forEach(c => plot.fn(icCurve(c), { c: 'gray', dash: true, w: 1, n: 600 }));
      plot.fn(icCurve(2.6), { c: 'red', w: 2, n: 600 });
      plot.text(0.12, 600, 'sand-like', { cls: 'txt-muted' });
      plot.text(8, 1.6, 'clay-like', { anchor: 'end', cls: 'txt-muted' });
      if (ok) {
        plot.line(rows.map(r => Fr), rows.map(r => r[2]), { c: 'gray', w: 1, dash: '3 3' });
        plot.markers(rows.map(r => Fr), rows.map(r => r[2]), { c: 'gray', r: 3 });
        plot.markers([Fr], [Q], { c: 'red', fill: true, r: 5 });
        plot.text(Fr, Q, `I_c = ${f(Ic, 3)}`, { dx: 9, dy: -8, cls: 'txt-red' });
      }

      let zone = '—';
      if (ok) zone = Ic < 2.05 ? '乾淨砂至礫質砂（區 6、7）' : Ic < 2.6 ? '砂質混合（區 5）' : Ic < 2.95 ? '粉土混合（區 4）' : Ic < 3.6 ? '黏土（區 3）' : '有機土、泥炭（區 2）';
      st({
        qt: f(qt, 1) + ' kPa', sv: `${f(sv, 1)} ／ ${f(sp, 2)} kPa`,
        Fr: ok ? f(Fr, 2) + ' %' : '—（需要 f_s）', n: ok ? `${f(n, 3)}（${rows.length} 輪）` : '—',
        Q: ok ? f(Q, 2) : '—', Ic: ok ? f(Ic, 3) : '—',
        type: ok ? (clay ? 'clay-like' : 'sand-like') + `<br><small>${zone}</small>` : '—',
        par: !ok ? `s_u = ${f(qn / P.Nkt, 1)} kPa（若為黏土）`
          : clay ? `s_u = ${f(qn / P.Nkt, 1)} kPa` : `φ′ = ${f(17.6 + 11 * log10(Q), 1)}°`,
        ocr: ok && clay ? `${f(0.32 * Qt1, 2)}（Q_t = ${f(Qt1, 1)}）` : '—（砂不適用）'
      }, { type: ok && Math.abs(Ic - 2.6) < 0.05 });

      const tbl = rows.length ? '<table class="data"><tr><th>輪</th><th>代入 n</th><th>Q_tn</th><th>I_c</th><th>新 n</th></tr>'
        + rows.slice(0, 8).map(r => `<tr><td>${r[0]}</td><td>${f(r[1], 3)}</td><td>${f(r[2], 2)}</td><td>${f(r[3], 3)}</td><td>${f(r[4], 3)}</td></tr>`).join('')
        + '</table>' : '';
      note.innerHTML = tbl + 's_u = (q_t − σ_v0)/N_kt；φ′ = 17.6° + 11.0 log Q_tn。Q_tn = [(q_t − σ_v0)/p_a](p_a/σ′_v0)^n，n = 0.381I_c + 0.05σ′_v0/p_a − 0.15 ≤ 1，從 n = 1 開始迭代；I_c &gt; 2.6 為 clay-like。'
        + (ok && rows.length > 1 && (rows[0][3] > 2.6) !== clay ? '<br><b>注意：</b>只算第一輪會得到相反的分類，一定要迭代到收斂。' : '')
        + (!ok ? '<br>B-2 只給 q_c、u_2：q_t = 1500 + 0.3 × 200 = 1560 kPa，沒有 f_s 無法分類。' : '');
      SD.richify(note);
    }
    draw();
  })();
});
