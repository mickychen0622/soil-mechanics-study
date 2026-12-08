/* =========================================================
   u10：SHANSEP 迴歸 su/σ′v0 = S·OCR^m（L6 p22–25、考古 F-6、HW5 Q2）
   表格可編輯：σ′v0（= 室內 σ′vc）、σ′vm、su；OCR = σ′vm/σ′v0
   迴歸：log10(su/σ′v0) = log10 S + m·log10 OCR
   ========================================================= */
document.addEventListener('sd:ready', () => {
  const body = SD.widget('w-u10-shansep');
  if (!body) return;
  const f = (v, d) => isFinite(v) ? v.toFixed(d === undefined ? 3 : d) : '—';
  const L = Math.log10;

  const PRESETS = {
    F6: {
      unit: 'kN/m²', rows: [
        ['HS-1', 252, 252, 77.0], ['RS-3', 420, 420, 140.0], ['HF-2', 672, 672, 210.0],
        ['RF-4', 210, 420, 126.0], ['RF-4', 105, 420, 105.0], ['RF-4', 70, 420, 98.0]
      ]
    },
    L6: {
      unit: 'psi', rows: [
        ['HS-1', 36, 36, 11.43], ['RS-3', 60, 60, 19.57], ['HF-2', 96, 96, 30.24],
        ['RF-4', 30, 60, 17.87], ['RF-4', 15, 60, 14.84], ['RF-4', 10, 60, 13.98]
      ]
    }
  };
  let rows = [], unit = 'kN/m²';

  /* ---------- 可編輯表格 ---------- */
  const tw = SD.div(body, 'tablewrap');
  const table = document.createElement('table');
  table.className = 'data';
  tw.appendChild(table);
  const inpStyle = 'width:5.5em;padding:4px 8px;border:1px solid var(--line);border-radius:8px;background:var(--inset);color:var(--ink);font:inherit;font-variant-numeric:tabular-nums';

  function buildTable() {
    table.innerHTML = `<tr><th>Boring</th><th class="num">σ′<sub>v0</sub> (${unit})</th><th class="num">σ′<sub>vm</sub> (${unit})</th><th class="num">s<sub>u</sub> (${unit})</th><th class="num">OCR</th><th class="num">s<sub>u</sub>/σ′<sub>v0</sub></th><th></th></tr>`;
    rows.forEach((r, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><input data-c="0" style="${inpStyle};width:4.5em" value="${r[0]}"></td>`
        + [1, 2, 3].map(c => `<td class="num"><input type="number" step="any" data-c="${c}" style="${inpStyle}" value="${r[c]}"></td>`).join('')
        + `<td class="num" data-o="ocr"></td><td class="num" data-o="ratio"></td><td><button class="btn" title="刪除這一列">×</button></td>`;
      tr.querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => {
        const c = +inp.dataset.c;
        rows[i][c] = c === 0 ? inp.value : parseFloat(inp.value);
        draw();
      }));
      tr.querySelector('button').addEventListener('click', () => { rows.splice(i, 1); buildTable(); draw(); });
      table.appendChild(tr);
    });
  }

  const ctl = SD.controls(body, [
    { k: 'method', label: '求 S、m 的方法', type: 'select', value: 'ls', options: [['ls', '全部點最小平方'], ['nc', 'S 取 NC 平均，m 用 OC 點過截距']] },
    { k: 'sv', label: '現地 σ′_v0', type: 'number', value: 100, step: 10 },
    { k: 'ocr', label: '現地 OCR', type: 'number', value: 2, step: 0.5 }
  ], draw);
  SD.buttons(body, '資料', [
    { label: 'F-6 考古表（kN/m²）', on: () => load('F6') },
    { label: 'L6 p24／HW5 Q2 表（psi）', on: () => load('L6') },
    { label: '新增一列', on: () => { rows.push(['新', 100, 200, 60]); buildTable(); draw(); } }
  ]);
  SD.buttons(body, '考古', [
    { label: 'F-6(c) 2021：σ′_v0 = 100、OCR = 2', on: () => { if (unit !== 'kN/m²') load('F6', true); ctl.set({ method: 'ls', sv: 100, ocr: 2 }); } },
    { label: 'F-6(c) 2020：σ′_v0 = 100、OCR = 3', on: () => { if (unit !== 'kN/m²') load('F6', true); ctl.set({ method: 'ls', sv: 100, ocr: 3 }); } }
  ]);

  const pl = new Plot(body, { w: 640, h: 360, logx: true, logy: true, xlim: [0.8, 10], ylim: [0.1, 3], xlabel: 'OCR（對數）', ylabel: 's_u/σ′_v0（對數）' });
  pl.legend([
    { label: '試驗點', c: 'ink', line: false, marker: 'circle' },
    { label: '迴歸 s_u/σ′_v0 = S·OCR^m', c: 'blue', w: 2 },
    { label: '現地查詢點', c: 'red', line: false, marker: 'circle', fill: true }
  ]);
  const st = SD.stats(body, [
    { k: 'n', label: '資料點數 n' },
    { k: 'nc', label: 'NC 試體 s_u/σ′_vc（平均、COV）' },
    { k: 'judge', label: '正規化檢查（NC 點近乎常數？）' },
    { k: 'S', label: 'S', hl: true },
    { k: 'm', label: 'm', hl: true },
    { k: 'R2', label: 'R²（log–log）' },
    { k: 'ratio', label: '查詢點 s_u/σ′_v0' },
    { k: 'su', label: '查詢點 s_u', hl: true },
    { k: 'sp', label: 'σ′_p = OCR·σ′_v0' }
  ]);
  const note = SD.div(body, 'w-note', '');

  function load(key, silent) {
    const p = PRESETS[key];
    unit = p.unit;
    rows = p.rows.map(r => r.slice());
    buildTable();
    if (!silent) draw();
  }

  function fit(pts, method) {
    const n = pts.length;
    if (n < 2) return null;
    const xs = pts.map(p => L(p.ocr)), ys = pts.map(p => L(p.ratio));
    let m, b;
    if (method === 'nc') {
      const nc = pts.filter(p => Math.abs(p.ocr - 1) < 1e-6);
      const oc = pts.map((p, i) => i).filter(i => Math.abs(pts[i].ocr - 1) >= 1e-6);
      if (!nc.length || !oc.length) return null;
      b = L(nc.reduce((a, p) => a + p.ratio, 0) / nc.length);
      const sxx = oc.reduce((a, i) => a + xs[i] * xs[i], 0), sxy = oc.reduce((a, i) => a + xs[i] * (ys[i] - b), 0);
      m = sxy / sxx;
    } else {
      const Sx = xs.reduce((a, v) => a + v, 0), Sy = ys.reduce((a, v) => a + v, 0);
      const Sxx = xs.reduce((a, v) => a + v * v, 0), Sxy = xs.reduce((a, v, i) => a + v * ys[i], 0);
      const den = n * Sxx - Sx * Sx;
      if (Math.abs(den) < 1e-12) return null;
      m = (n * Sxy - Sx * Sy) / den;
      b = (Sy - m * Sx) / n;
    }
    const yb = ys.reduce((a, v) => a + v, 0) / n;
    const sst = ys.reduce((a, v) => a + (v - yb) ** 2, 0);
    const ssr = ys.reduce((a, v, i) => a + (v - (b + m * xs[i])) ** 2, 0);
    return { S: Math.pow(10, b), m, R2: sst > 0 ? 1 - ssr / sst : NaN };
  }

  function draw() {
    // 表格計算欄
    const pts = [];
    [...table.querySelectorAll('tr')].slice(1).forEach((tr, i) => {
      const r = rows[i];
      const ocr = r[2] / r[1], ratio = r[3] / r[1];
      const ok = r[1] > 0 && r[2] > 0 && r[3] > 0 && ocr >= 1 - 1e-9;
      tr.querySelector('[data-o="ocr"]').textContent = ok ? f(ocr, 2) : '—';
      tr.querySelector('[data-o="ratio"]').textContent = ok ? f(ratio, 4) : '—';
      if (ok) pts.push({ ocr, ratio });
    });
    const P = Object.assign({}, ctl);
    const res = fit(pts, P.method);
    const nc = pts.filter(p => Math.abs(p.ocr - 1) < 1e-6).map(p => p.ratio);
    const ncMean = nc.length ? nc.reduce((a, v) => a + v, 0) / nc.length : NaN;
    const ncSd = nc.length > 1 ? Math.sqrt(nc.reduce((a, v) => a + (v - ncMean) ** 2, 0) / (nc.length - 1)) : NaN;
    const cov = ncSd / ncMean;

    const xmax = Math.max(10, ...pts.map(p => p.ocr * 1.3), P.ocr * 1.3);
    const rmax = Math.max(3, ...pts.map(p => p.ratio * 1.4));
    const rmin = Math.min(0.1, ...pts.map(p => p.ratio / 1.4));
    pl.setLim([0.8, xmax], [rmin, rmax]);
    pl.clear();
    pl.vline(1, { c: 'gray', w: 0.8 });
    if (res) {
      pl.fn(x => res.S * Math.pow(x, res.m), { c: 'blue', w: 2, range: [0.8, xmax] });
      pl.markers([1], [res.S], { c: 'blue', fill: true, r: 3.2 });
      pl.text(1, res.S, `S = ${f(res.S, 3)}`, { dx: 8, dy: 16, cls: 'txt-blue' });
    }
    pl.markers(pts.map(p => p.ocr), pts.map(p => p.ratio), { c: 'ink' });
    let qr = NaN, qsu = NaN;
    if (res && P.ocr >= 1 && P.sv > 0) {
      qr = res.S * Math.pow(P.ocr, res.m);
      qsu = qr * P.sv;
      pl.markers([P.ocr], [qr], { c: 'red', fill: true });
      pl.text(P.ocr, qr, `OCR ${f(P.ocr, 2)} → ${f(qr, 3)}`, { dx: 8, dy: -8, cls: 'txt-red' });
    }
    const judge = !nc.length ? '沒有 NC 試體，無法檢查'
      : nc.length < 2 ? '只有一個 NC 試體，無法檢查'
        : cov < 0.05 ? '適用 Yes；高敏感 No'
          : cov < 0.1 ? '略有差異，看較高兩點'
            : '不適用；可能高敏感';
    st({
      n: String(pts.length),
      nc: nc.length ? `${f(ncMean, 4)}、${f(cov * 100, 1)}%` : '—',
      judge,
      S: res ? f(res.S, 4) : '—', m: res ? f(res.m, 4) : '—', R2: res ? f(res.R2, 4) : '—',
      ratio: f(qr, 4),
      su: isFinite(qsu) ? `${f(qsu, 2)} ${unit}` : '—',
      sp: `${f(P.ocr * P.sv, 1)} ${unit}`
    }, { S: !res, m: !res });
    note.innerHTML = '每列 OCR = σ′_vm/σ′_v0、s_u/σ′_v0 由表格即時計算，可直接改數字或刪列。'
      + '「全部點最小平方」把三個 NC 點與三個 OC 點一起迴歸（F-6 得 S ≈ 0.320、m ≈ 0.830）；'
      + '「S 取 NC 平均」先令 log S = log(NC 平均)，再讓直線通過 (log 1, log S) 迴歸 OC 點的斜率（S = 0.317、m = 0.836）。'
      + '兩種都是考古詳解接受的做法，OCR = 2 時 s_u 都在 56–57 kN/m²。NC 點 COV &lt; 5 % 視為有正規化行為（SHANSEP 適用、不是高敏感黏土）。';
    SD.richify(note);
  }

  load('F6', true);
  draw();
});
