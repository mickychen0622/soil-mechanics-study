#!/usr/bin/env python3
"""產生 StudyWeb/final-formulas.html（期末考觀念公式整理）。改內容就改這個檔，再執行一次。"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'final-formulas.html'

# 每列：(名稱, 中文, 公式 TeX（可多條，用 list）, 說明（list of html）, 連結 [(文字, href)], 是否考過 ★)
G = []  # (id, 短名, 標題, 記號說明, rows)

G.append(('g-pore', '孔隙水壓參數', '孔隙水壓參數 A、B（L5）', 'MIT 記號 p = (σ1 + σ3)/2、q = (σ1 − σ3)/2', [
    ('Skempton pore pressure equation', 'Skempton 孔隙水壓式', [r"\Delta u = B\left[\Delta\sigma_3 + A(\Delta\sigma_1 - \Delta\sigma_3)\right]"],
     ['飽和土 B ≈ 1；A 隨剪動改變，破壞時記為 A<sub>f</sub>。', '典型 A<sub>f</sub>：NC 黏土 0.5–1；高敏感黏土 0.75–1.5；輕度 OC 0–0.5；重度 OC −0.5–0（OCR ≈ 4 時約 0）。'],
     [('單元 7', 'units/u07.html')], False),
    ('B parameter', '參數 B', [r"B = \frac{\Delta u}{\Delta\sigma_3} = \frac{1}{1 + n\,C_w/C_{c3}}"],
     ['C<sub>w</sub> 孔隙流體壓縮性、C<sub>c3</sub> 土骨架壓縮性、n 孔隙率。飽和土 C<sub>w</sub> ≪ C<sub>c</sub>，所以 B ≈ 1。'],
     [('單元 7', 'units/u07.html')], False),
    ('Af in CK0U compression / extension', '壓縮與伸張的 A<sub>f</sub> 定義', [r"A_f(C) = \frac{\Delta u - \Delta\sigma_h}{\Delta\sigma_v - \Delta\sigma_h},\qquad A_f(E) = \frac{\Delta u - \Delta\sigma_v}{\Delta\sigma_h - \Delta\sigma_v}"],
     ['分母都是 Δσ<sub>1</sub> − Δσ<sub>3</sub>；F-7 題目直接給 Δu<sub>f</sub> = A<sub>f</sub>Δσ<sub>v</sub>。'],
     [('單元 9', 'units/u09.html'), ('F-7', 'final.html#f7')], True),
]))

G.append(('g-principles', '三原則', 'Ladd 黏土三原則與 φ = 0（L5）', '', [
    ('Principle I', '原則 I', [],
     ['同一黏土、同一應力歷史：破壞時 q<sub>f</sub>–p′<sub>f</sub> 關係唯一，與排水條件、加載方式無關。CSSM 中對應 \\(q\' = Mp\'\\)。'],
     [('單元 8', 'units/u08.html'), ('11.1', 'units/u11.html#s11-1')], False),
    ('Principle II', '原則 II', [],
     ['不排水強度與不排水有效應力路徑只由剪前狀態（w、σ′<sub>c</sub>、OCR）決定，與怎麼加剪力無關。這是 F-3「w<sub>f</sub> &lt; w<sub>N</sub> → su 偏高」的理論依據；CSSM 中對應不排水平面 v<sub>f</sub> = v<sub>0</sub>。'],
     [('單元 8', 'units/u08.html'), ('F-3', 'final.html#f3')], True),
    ('Principle III', '原則 III', [],
     ['破壞時 p′<sub>f</sub>–w<sub>f</sub>、q<sub>f</sub>–w<sub>f</sub> 關係唯一。飽和土 v = 1 + wG<sub>s</sub>，所以對應 CSL：\\(v = \\Gamma - \\lambda\\ln p\'\\)。'],
     [('單元 8', 'units/u08.html')], False),
    ('φ = 0 concept', 'φ = 0 概念', [r"s_u = \frac{\sigma_1 - \sigma_3}{2}\ \text{(UU: Mohr circles of equal size)}"],
     ['飽和黏土 UU 試驗加圍壓只會增加等量孔隙水壓，有效應力不變，Mohr 圓等大。不適用於部分飽和土與孔蝕（cavitation）。'],
     [('單元 8', 'units/u08.html')], False),
]))

G.append(('g-aniso', '異向性', '強度異向性（L6 p.4–9）', 'MIT 記號；破壞準則 q<sub>f</sub> = p′<sub>f</sub> sin φ′', [
    ('Intermediate principal stress b', '中間主應力參數 b', [r"b = \frac{\sigma_2 - \sigma_3}{\sigma_1 - \sigma_3}"],
     ['TC：b = 0；TE：b = 1；平面應變 b ≈ 0.3–0.4。δ 是 σ<sub>1f</sub> 與鉛直的夾角：TC 0°、DSS ≈ 45°、TE 90°。'],
     [('單元 9', 'units/u09.html')], False),
    ('K0-consolidated compression strength', 'CK0UC 不排水強度', [r"\frac{q_f(C)}{\sigma'_{vc}} = \frac{[K_0 + A_f(1-K_0)]\sin\phi'}{1 + (2A_f - 1)\sin\phi'}"],
     ['初始 \\(q_0 = \\tfrac12\\sigma\'_{vc}(1-K_0)\\)、\\(p\'_0 = \\tfrac12\\sigma\'_{vc}(1+K_0)\\)。F-7：K<sub>0</sub> = 0.5、A<sub>f</sub> = 1、φ′ = 30° → 1/3，su = 33.33 kPa（MIT 記號 su = q<sub>f</sub>）。'],
     [('單元 9', 'units/u09.html'), ('F-7', 'final.html#f7')], True),
    ('K0-consolidated extension strength', 'CK0UE 不排水強度', [r"\frac{q_f(E)}{\sigma'_{vc}} = \frac{[1 - A_f(1-K_0)]\sin\phi'}{1 + (2A_f - 1)\sin\phi'}"],
     ['伸張時 q 要先從 +q<sub>0</sub> 降到 0 再反向，路徑長、正 Δu 大，所以 \\(q_f(E)/q_f(C) = [1 - A_f(1-K_0)]/[K_0 + A_f(1-K_0)]\\)；K<sub>0</sub> = 0.5、A<sub>f</sub> = 1 時只有一半。K<sub>0</sub> = 1 時沒有異向性。'],
     [('單元 9', 'units/u09.html'), ('F-1', 'final.html#f1')], True),
    ('Ranking of su', 'su 排序', [r"s_u(\text{PSC}) > s_u(\text{TC}) > s_u(\text{DSS}) > s_u(\text{PSE}) > s_u(\text{TE})"],
     ['TC 低於 PSC 約 8 ± 5%（b = 0），TE 低於 PSE 約 18 ± 2%（b = 1）。NC 黏土 su/σ′<sub>vc</sub> 約 TC 0.32、DSS 0.22–0.27、TE 0.13–0.25。'],
     [('單元 9', 'units/u09.html'), ('F-1', 'final.html#f1')], True),
    ('Design su (embankment)', '路堤設計 su', [r"s_{u,\text{design}} = \frac{s_u(\text{PSC}) + s_u(\text{DSS}) + s_u(\text{PSE})}{3}\left[1 + 0.1\log\frac{\dot\varepsilon_\text{field}}{\dot\varepsilon_\text{lab}}\right]"],
     ['實務近似：\\(s_u(\\text{ave}) \\approx \\tfrac12[s_u(C) + s_u(E)] \\approx s_u(\\text{DSS})\\)。擋土牆同理（主動 PSC、底部 DSS、被動 PSE）；樁身用 DSS。'],
     [('單元 9', 'units/u09.html'), ('F-1', 'final.html#f1')], True),
]))

G.append(('g-rate', '應變速率', '應變速率（L6 p.10–12）', '', [
    ('Strain rate correction', '速率修正', [r"\frac{s_u}{s_u(1\%/\text{hr})} = 1 + 0.1\log\dot\varepsilon\quad(\dot\varepsilon\ \text{in}\ \%/\text{hr})"],
     ['應變速率每增加 10 倍，su 增加約 10%；100 倍約 20%。現地破壞慢，修正係數 &lt; 1。例：7% 應變、3 天破壞 → 0.097 %/hr → 0.899。'],
     [('單元 9', 'units/u09.html'), ('F-2', 'final.html#f2')], True),
    ('Rate parameter λ', '速率參數', [r"\lambda = \frac{\Delta s_u / s_{u0}}{\Delta\log t_f}"],
     ['t<sub>f</sub> 破壞時間。CPT 以秒計；FV、UU、UC 以分鐘計；CU 以小時計；現地以天到週計。'],
     [('單元 9', 'units/u09.html')], False),
    ('Rate ranking', '試驗速率排序', [r"\text{CPT} > \text{FV} > \text{UU} > \text{UC} > \text{CU} > \text{field failure}"],
     ['CU 要等孔隙水壓均勻，0.5–1 %/hr，比 UU／UC 的 1 %/min 慢約 60 倍。'],
     [('F-2', 'final.html#f2')], True),
]))

G.append(('g-fv', 'Bjerrum μ', 'Field vane 與 Bjerrum 修正（L6 p.18–19）', '', [
    ('Bjerrum correction', 'Bjerrum 修正', [r"s_{u,\text{design}} = \mu\,s_u(\text{FV}),\qquad PI = LL - PL"],
     ['μ 由 Bjerrum (1972) 曲線讀：PI 20 ≈ 1.0、PI 40 ≈ 0.85、PI 100 ≈ 0.6；近似式 μ ≈ 1.7 − 0.54 log PI。μ 同時修正速率與異向性，不要再乘速率修正。F-4：PI = 40 → 0.85 × 50 = 42.5、0.85 × 30 = 25.5 kPa。'],
     [('單元 10', 'units/u10.html'), ('F-4', 'final.html#f4')], True),
]))

G.append(('g-shansep', 'SHANSEP', 'SHANSEP（L6 p.22–28）', '', [
    ('SHANSEP equation', 'SHANSEP 式', [r"\frac{s_u}{\sigma'_{v0}} = S\cdot\text{OCR}^m,\qquad \log\frac{s_u}{\sigma'_{v0}} = \log S + m\log\text{OCR}"],
     ['OCR = σ′<sub>vm</sub>/σ′<sub>v0</sub>。S = OCR = 1 的截距，m = log–log 斜率。F-6 表：S ≈ 0.32、m ≈ 0.83；σ′<sub>v0</sub> = 100 時 OCR 2 → 56.9、OCR 3 → 79.7 kPa。'],
     [('單元 10', 'units/u10.html'), ('F-6', 'final.html#f6')], True),
    ('Applicability check', '適用性判斷', [],
     ['壓到 1.5、2.5、4 倍 σ′<sub>p</sub> 的 NC 試驗，su/σ′<sub>vm</sub> 要是常數（至少較高的兩個）；否則不適用（高敏感黏土）。F-6 三個 NC 值 0.306、0.333、0.313 → 適用、不是高敏感。'],
     [('F-6', 'final.html#f6'), ('F-5', 'final.html#f5')], True),
]))

G.append(('g-cssm', 'CSSM 基本線', '臨界狀態：基本線（L7）', 'Cambridge 記號：p′ = (σ′1 + σ′2 + σ′3)/3、q = σ′1 − σ′3、v = 1 + e、su = q<sub>f</sub>/2', [
    ('NCL', '正常壓密線', [r"v = N - \lambda\ln p'"], ['N：p′ = 1 kPa 時的 v。考古 N = 3.25、λ = 0.2。'], [('11.2', 'units/u11.html#s11-2')], True),
    ('CSL', '臨界狀態線', [r"q' = Mp',\qquad v = \Gamma - \lambda\ln p'"], ['與 NCL 平行。考古 Γ = 3.1、M = 1 或 0.9。'], [('11.2', 'units/u11.html#s11-2')], True),
    ('M from φ′', 'M 與摩擦角', [r"M = \frac{6\sin\phi'_{cs}}{3 - \sin\phi'_{cs}}\ \text{(TC)},\qquad \sin\phi' = \frac{3\eta}{6 + \eta}"],
     ['φ′ = 30° → M = 1.2；M = 1 → 25.4°。分母寫成 3 + sin φ′ 是三軸伸張（F-15 常錯）。'], [('F-15', 'final.html#f15'), ('F-12', 'final.html#f12')], True),
    ('Swelling line', '膨脹線', [r"v = v_\kappa - \kappa\ln p',\qquad v_0 = N - \lambda\ln p'_m + \kappa\ln\frac{p'_m}{p'_0}"],
     ['先壓密到 p′<sub>m</sub> 再回脹到 p′<sub>0</sub>。F-10：v<sub>0</sub> = 2.1903 + 0.05 ln 20 = 2.3401。'], [('單元 12', 'units/u12.html'), ('F-10', 'final.html#f10')], True),
    ('Original Cam-clay relation', '由 N、Γ、λ 推 κ', [r"N - \Gamma = \lambda - \kappa"], ['題目沒給 κ 時用這條：3.25 − 3.1 = 0.2 − κ → κ = 0.05。'], [('F-10', 'final.html#f10'), ('F-8', 'final.html#f8')], True),
    ('Undrained failure (EX 10-1)', '不排水破壞', [r"v_f = v_0,\quad p'_f = \exp\!\left[\frac{\Gamma - v_0}{\lambda}\right],\quad q_f = Mp'_f,\quad s_u = \frac{q_f}{2}"],
     ['F-10：p′<sub>f</sub> = q<sub>f</sub> = 44.67、su = 22.34 kPa。'], [('11.3', 'units/u11.html#s11-3'), ('F-10', 'final.html#f10')], True),
    ('Pore pressure at failure', '破壞時孔隙水壓', [r"p_f = p_0 + \frac{q_f}{3},\qquad u_f = p_f - p'_f"],
     ['CIUC 總應力路徑斜率 3；起始 u = 0 時 p<sub>0</sub> = p′<sub>0</sub>。F-10：u<sub>f</sub> = 24.89 − 44.67 = −19.78 kPa。'], [('11.3', 'units/u11.html#s11-3'), ('F-10', 'final.html#f10')], True),
    ('Drained failure (EX 10-2)', '排水破壞', [r"q = 3(p' - p'_0) \Rightarrow p'_f = \frac{3p'_0}{3 - M},\quad q_f = Mp'_f,\quad v_f = \Gamma - \lambda\ln p'_f"],
     ['F-9：p′<sub>0</sub> = 200 → (300, 300)、v<sub>f</sub> = 1.959。'], [('11.4', 'units/u11.html#s11-4'), ('F-9', 'final.html#f9')], True),
]))

G.append(('g-norm', '正規化平面', '等效壓力與正規化平面（L7）', '', [
    ('Equivalent pressure', '等效壓力', [r"p'_e = \exp\!\left[\frac{N - v}{\lambda}\right]"],
     ['同一 v 在 NCL 上的 p′。不排水時不變；排水時隨 v 改變，F-9 從 200 增加到 635.1。'], [('11.5', 'units/u11.html#s11-5'), ('F-9', 'final.html#f9')], True),
    ('NCL and CSL points', 'NCL、CSL 正規化座標', [r"\text{NCL}: (1,\ 0),\qquad \text{CSL}: \left(e^{(\Gamma-N)/\lambda},\ Me^{(\Gamma-N)/\lambda}\right)"],
     ['考古參數 CSL = (0.472, 0.472)，與應力歷史無關。OC 試體只有起點不同：F-10 起點 (0.106, 0)。'], [('11.6', 'units/u11.html#s11-6'), ('F-9', 'final.html#f9'), ('F-10', 'final.html#f10')], True),
    ('OC start point', '回脹試體的正規化起點', [r"\frac{p'_0}{p'_e} = R_p^{-(1-\kappa/\lambda)}"], ['R<sub>p</sub> = p′<sub>m</sub>/p′<sub>0</sub>。F-10：20<sup>−0.75</sup> = 0.106。'], [('單元 12', 'units/u12.html')], True),
]))

G.append(('g-hvorslev', 'Hvorslev 面', 'Hvorslev 面（L7、L8）', '', [
    ('Hvorslev surface', 'Hvorslev 面', [r"q' = (M - h)\exp\!\left(\frac{\Gamma - v}{\lambda}\right) + hp'", r"\frac{q'}{p'_e} = g + h\frac{p'}{p'_e},\qquad g = (M-h)e^{(\Gamma-N)/\lambda}"],
     ['固定 v 時是斜率 h 的直線，在 p′ = p′<sub>cs</sub>(v) 接上 CSL。F-10（2021）：q = 0.6p′ + 17.87，彈性段在 p′ = 10 碰到它於 q = 23.87。'], [('單元 12', 'units/u12.html'), ('F-10', 'final.html#f10')], True),
    ('Wet side and dry side', '濕側與乾側', [r"p'_0 > p'_{cs}(v_0)\ \text{wet};\qquad p'_0 < p'_{cs}(v_0)\ \text{dry}"],
     ['濕側：壓縮、正 Δu、無尖峰（Roscoe 面）。乾側：剪脹、負 Δu、排水有尖峰（Hvorslev 面）。無拉力邊界 q = 3p′。'], [('單元 12', 'units/u12.html')], False),
    ('Drained peak on Hvorslev surface', '乾側排水尖峰', [r"3(p' - p'_0) = (M-h)\,p'_{cs}(v_0) + hp' \Rightarrow p'_{peak} = \frac{3p'_0 + (M-h)p'_{cs}}{3 - h}"],
     ['假設尖峰前 v ≈ v<sub>0</sub>（考古題的假設）。'], [('單元 12', 'units/u12.html')], False),
]))

G.append(('g-cssm-shansep', 'CSSM 推 SHANSEP', 'CSSM 推 SHANSEP（L7 p.29）', '', [
    ('CSSM form of SHANSEP', 'S 與 m', [r"\frac{s_u}{p'_0} = \frac{M}{2}\exp\!\left(\frac{\Gamma - N}{\lambda}\right)\text{OCR}^{\,1-\kappa/\lambda}", r"S = \frac{M}{2}e^{(\Gamma-N)/\lambda},\qquad m = \Lambda = 1 - \frac{\kappa}{\lambda}"],
     ['F-11：S = 0.5e<sup>−0.75</sup> = 0.236、m = 1 − 0.05/0.2 = 0.75；σ′ = 1 kPa 時 su = 0.236 kPa。m 不是 κ/λ。'], [('單元 12', 'units/u12.html'), ('F-11', 'final.html#f11')], True),
]))

G.append(('g-sand', '砂土', '砂土的臨界狀態（L8）', '', [
    ('vλ', '投影比體積', [r"v_\lambda = v + \lambda\ln p'"],
     ['沿 CSL 斜率投影到 p′ = 1 的 v。v<sub>λ</sub> &lt; Γ → 乾側（剪脹）；&gt; Γ → 濕側。F-12：1.5 + 0.05 ln 10 = 1.615 &lt; 1.65。小數至少留三位。'], [('單元 13', 'units/u13.html'), ('F-12', 'final.html#f12')], True),
    ('Hvorslev surface in vλ form', 'vλ 形式的 Hvorslev 面', [r"\frac{q}{p'} = h + (M - h)\exp\!\left(\frac{\Gamma - v_\lambda}{\lambda}\right)"],
     ['不需要 N。F-12：0.6 + 0.6e<sup>0.698</sup> = 1.805；與 p′ = 10 + q/3 聯立 → p′<sub>f</sub> = 25.1、q<sub>f</sub> = 45.3 kPa。'], [('單元 13', 'units/u13.html'), ('F-12', 'final.html#f12')], True),
    ('Friction angles', '峰值、臨界與剪脹角', [r"\sin\phi' = \frac{3\eta_f}{6+\eta_f},\qquad \phi'_d = \phi' - \phi'_{cv}"],
     ['F-12：η = 1.805 → φ′ = 43.9°；η = M = 1.2 → φ′<sub>cv</sub> = 30°；φ′<sub>d</sub> ≈ 14°。'], [('單元 13', 'units/u13.html'), ('F-12', 'final.html#f12')], True),
]))

G.append(('g-elastic', '彈性牆', '彈性牆與彈性應變（L9）', '', [
    ('Elastic wall', '彈性牆', [r"v = v_\kappa - \kappa\ln p',\qquad v_\kappa = v_{NCL}(p'_m) + \kappa\ln p'_m"],
     ['膨脹線正上方的垂直面，牆內只有彈性變形。F-14：v = 2.455 − 0.05 ln p′。'], [('單元 14', 'units/u14.html'), ('F-14', 'final.html#f14')], True),
    ('Elastic strains', '彈性應變', [r"\delta\varepsilon_v^e = \frac{\kappa\,\delta p'}{vp'},\qquad K' = \frac{vp'}{\kappa}", r"\delta\varepsilon_s^e = \frac{\delta q}{3G'} = \frac{2\kappa(1+\nu')}{9vp'(1-2\nu')}\delta q"],
     ['F-13 b 卸載：Δε<sub>v</sub> = −0.000376、Δε<sub>s</sub> = −0.000815。不排水彈性段 δε<sub>v</sub> = 0 → p′ 不變，ESP 垂直上升。'], [('單元 14', 'units/u14.html'), ('F-13', 'final.html#f13')], True),
]))

G.append(('g-camclay', 'Cam-clay', 'Cam-clay（L9）', '', [
    ('Flow rule', '流動法則', [r"\frac{\delta\varepsilon_s^p}{\delta\varepsilon_v^p} = \frac{1}{M - \eta},\qquad \eta = \frac{q'}{p'}"],
     ['由正交條件與塑性功 p′δε<sub>v</sub><sup>p</sup> + qδε<sub>s</sub><sup>p</sup> = Mp′δε<sub>s</sub><sup>p</sup> 推得。η &gt; M（乾側）時 δε<sub>v</sub><sup>p</sup> &lt; 0。'], [('單元 14', 'units/u14.html')], True),
    ('Hardening law', '硬化律', [r"\delta\varepsilon_v^p = \frac{\lambda - \kappa}{v}\ln\frac{p'_C}{p'_B}"], ['塑性體積應變是硬化參數。'], [('單元 14', 'units/u14.html')], False),
    ('Yield curve', '降伏曲線', [r"\frac{q'}{Mp'} + \ln\frac{p'}{p'_X} = 1"], ['頂點 X 在 CSL 上；與 p′ 軸交於 e·p′<sub>X</sub>。'], [('單元 14', 'units/u14.html')], False),
    ('State boundary surface', '狀態邊界面', [r"v = \Gamma + \lambda - \kappa - \lambda\ln p' - \frac{(\lambda-\kappa)\,q'}{Mp'}", r"q_y = \frac{Mp'}{\lambda-\kappa}\left(\Gamma + \lambda - \kappa - v - \lambda\ln p'\right)"],
     ['F-14：v = 2.3401、p′ = 10 → q<sub>y</sub> = 29.96M（M = 1：29.96；M = 0.9：26.96）；u<sub>y</sub> = q<sub>y</sub>/3。2020 b 兩根取靠近的 p′ = 13.88。'], [('單元 14', 'units/u14.html'), ('F-14', 'final.html#f14')], True),
    ('Strain increment on the boundary', '邊界上的應變增量', [r"\delta v = -\lambda\frac{\delta p'}{p'} - \frac{(\lambda-\kappa)\,\delta q}{Mp'} + \frac{(\lambda-\kappa)\,q\,\delta p'}{Mp'^2},\qquad \delta\varepsilon_v = -\frac{\delta v}{v}", r"\delta\varepsilon_v^p = \delta\varepsilon_v - \delta\varepsilon_v^e,\qquad \delta\varepsilon_s = \delta\varepsilon_s^p = \frac{\delta\varepsilon_v^p}{M - \eta}"],
     ['Cam-clay 假設降伏時 δε<sub>s</sub><sup>e</sup> = 0。F-13 a（M = 1）：Δε<sub>v</sub> = 0.00495（彈性 0.00038）、Δε<sub>s</sub> = 0.00457；M = 0.9：0.00533、0.00550。'], [('單元 14', 'units/u14.html'), ('F-13', 'final.html#f13')], True),
    ('Reading Cam-clay parameters', '參數讀圖', [r"\lambda = \frac{\Delta v}{\Delta\ln p'},\quad N = v + \lambda\ln p'\big|_{NCL},\quad \Gamma = v + \lambda\ln p'\big|_{CSL},\quad \kappa = \lambda - (N - \Gamma)"],
     ['F-8：M ≈ 0.9、λ ≈ 0.09、N ≈ 2.11、Γ ≈ 2.07、κ ≈ 0.05（讀圖誤差可接受）。'], [('單元 14', 'units/u14.html'), ('F-8', 'final.html#f8')], True),
]))

G.append(('g-k0', 'K0 NCL', 'K0 壓密 NCL（L9）', '', [
    ('K0 stress ratio', 'K0 狀態的應力比', [r"\eta_0 = \frac{3(1 - K_0)}{1 + 2K_0}"], ['K<sub>0</sub> = 0.5 → 0.75。'], [('F-15', 'final.html#f15')], True),
    ('K0 NCL', 'K0 正常壓密線', [r"v = N_{K0} - \lambda\ln p',\qquad N_{K0} = N - \frac{(\lambda - \kappa)\eta_0}{M}"],
     ['K<sub>0</sub>-NCL 在狀態邊界面上（hint）。2021：3.25 − 0.15(0.75)/1 = 3.1375；2020（M = 1.2）：3.2263。3.189 是錯的。'], [('單元 14', 'units/u14.html'), ('F-15', 'final.html#f15')], True),
    ('Undrained strength after K0 consolidation', 'K0 壓密後不排水強度', [r"v_0 = N_{K0} - \lambda\ln p'_0,\quad p'_f = \exp\!\left[\frac{\Gamma - v_0}{\lambda}\right],\quad u_f = p'_0 + \frac{q_f - q_0}{3} - p'_f"],
     ['F-15（2020）：p′<sub>0</sub> = 133.33、q<sub>0</sub> = 100 → v<sub>f</sub> = 2.248、su = 60.4、u<sub>f</sub> = 39.6 kPa；Γ = 3.32 − 0.15 = 3.17。'], [('F-15', 'final.html#f15')], True),
]))

# 觀念題標準答案
CONCEPTS = [
    ('su 排序（同一有效應力）', 'PSC &gt; TC &gt; DSS &gt; PSE &gt; TE', 'f1'),
    ('路堤設計 su', '[su(PSC) + su(DSS) + su(PSE)]/3 × [1 + 0.1 log(ε̇<sub>field</sub>/ε̇<sub>lab</sub>)]；實務近似 TC、DSS、TE 平均或 DSS', 'f1'),
    ('擋土牆設計 su', '平面應變：主動側 PSC、底部 DSS、被動側 PSE，取平均 × 速率修正', 'f1'),
    ('樁身摩擦設計 su', 'su(DSS) × 速率修正（垂直面上的剪動）', 'f1'),
    ('為何 su(TE) ≪ su(TC)', '主應力方向旋轉 90°、b = 1；K<sub>0</sub> 壓密的 q<sub>0</sub> 與伸張方向相反，TE 的 ESP 往左下且較長，破壞時正 Δu 大、p′<sub>f</sub> 小', 'f1'),
    ('試驗速率排序', 'CPT &gt; FV &gt; UU &gt; UC &gt; CU &gt; field failure', 'f2'),
    ('10% 法則', 'su increases by 10% when the strain rate increases by 10 times', 'f2'),
    ('CIUC（σ′<sub>c</sub> = σ′<sub>v0</sub>）不保守三理由', '① 等向再壓密體積大減，w<sub>f</sub> ≪ w<sub>N</sub>；② 異向性 su(C) &gt; su(ave)；③ 室內剪得比現地快', 'f3'),
    ('Recompression 對 NC 黏土不保守', 'σ′<sub>v0</sub> = σ′<sub>p</sub>，擾動試體再壓密體積大減，w<sub>f</sub> &lt; w<sub>N</sub>，su 太高', 'f3'),
    ('Bjerrum 修正', 'su = μ·su(FV)，PI = 40 → μ ≈ 0.85', 'f4'),
    ('SHANSEP 如何消除擾動', 'K<sub>0</sub> 壓密到 1.5–4 倍 σ′<sub>p</sub> 成為 NC，再解壓到已知 OCR；量的是只與 OCR 有關的 su/σ′<sub>vc</sub>', 'f5'),
    ('SHANSEP 三步驟', '① 單向壓密求 σ′<sub>p</sub>、OCR 剖面；② 不同 OCR、不同模式的 CK<sub>0</sub>U 試驗求 S、m；③ su = σ′<sub>v0</sub>·S·OCR<sup>m</sup> 得 su 隨深度', 'f5'),
    ('SHANSEP 適用／是否高敏感', 'NC 試驗的 su/σ′<sub>vc</sub> 近乎常數 → 適用、不是高敏感；高敏感黏土改用 Recompression', 'f6'),
]

def esc_attr(s):
    return s.replace('"', '&quot;')

def build():
    secs = []
    n = 0
    for gid, short, title, note, rows in G:
        trs = []
        for (en, zh, tex, desc, links, star) in rows:
            n += 1
            fx = ''.join(f'<div class="fx">\\[ {t} \\]</div>' for t in tex)
            ps = ''.join(f'<span class="pt">{d}</span>' for d in desc)
            go = ''.join(f'<a href="{h}">{l}</a>' for l, h in links)
            st = '<span class="star">★</span>' if star else ''
            trs.append(f'    <tr{" data-star" if star else ""}><td class="no">{n}</td><td class="term"><b>{en}{st}</b><span class="zh">{zh}</span></td><td class="desc">{fx}<p class="en">{ps}</p></td><td class="go">{go}</td></tr>')
        num = len(secs) + 1
        secs.append(f'''<section class="sec" id="{gid}" data-num="{num}" data-short="{short}" data-title="{esc_attr(title)}">
  <div class="sec-head"><span class="sec-num">{num}</span><h2>{title}</h2></div>
  {f'<p class="src">{note}</p>' if note else ''}
  <div class="tablewrap"><table class="data gl">
    <tr><th>#</th><th>名稱</th><th>公式與說明</th><th class="go">單元／考古</th></tr>
{chr(10).join(trs)}
  </table></div>
</section>''')
    crow = '\n'.join(f'    <tr data-star><td class="term"><b>{q}</b></td><td class="desc"><p class="en">{a}</p></td><td class="go"><a href="final.html#{f}">{f.upper().replace("F", "F-")}</a></td></tr>' for q, a, f in CONCEPTS)
    num = len(secs) + 1
    concepts = f'''<section class="sec" id="g-concepts" data-num="{num}" data-short="觀念題答案" data-title="觀念題標準答案">
  <div class="sec-head"><span class="sec-num">{num}</span><h2>觀念題標準答案</h2></div>
  <p class="src">2020、2021 問答題幾乎逐題重複，以下是可以直接寫上考卷的答案。</p>
  <div class="tablewrap"><table class="data gl concepts">
    <tr><th>題目</th><th>答案</th><th class="go">考古</th></tr>
{crow}
  </table></div>
</section>'''
    total = n
    html = f'''<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>期末考觀念公式整理 · Intermediate Soil Mechanics</title>
<link rel="stylesheet" href="assets/katex/katex.min.css">
<link rel="stylesheet" href="assets/style.css">
<style>
  .gl-ctrl {{ display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-items: center; margin: 34px auto 0; }}
  .gl-ctrl input[type=search] {{ font: inherit; font-size: 16px; padding: 10px 18px; border-radius: 980px; border: 1px solid var(--line); background: var(--inset); color: var(--ink); width: min(420px, 100%); }}
  .gl-ctrl input[type=search]:focus {{ outline: 2px solid var(--accent); outline-offset: 1px; }}
  .gl-count {{ font-size: 14px; color: var(--muted); margin-top: 12px; text-align: center; }}
  table.gl {{ table-layout: fixed; width: 100%; }}
  table.gl th:nth-child(1) {{ width: 2.6em; }}
  table.gl th:nth-child(2) {{ width: 15em; }}
  table.gl th.go {{ width: 7.5em; }}
  table.gl.concepts th:nth-child(1) {{ width: 16em; }}
  table.gl td.no {{ color: var(--muted); font-variant-numeric: tabular-nums; }}
  table.gl td.term b {{ display: block; font-size: 15.5px; }}
  table.gl td.term .zh {{ color: var(--muted); font-size: 14px; }}
  table.gl td.desc {{ line-height: 1.65; }}
  table.gl td.desc p {{ max-width: none; }}
  table.gl td.desc .fx .katex-display {{ margin: 0 0 8px; text-align: left; overflow-x: auto; overflow-y: hidden; padding: 2px 0; }}
  table.gl td.desc .fx .katex-display > .katex {{ text-align: left; }}
  table.gl td.desc .en {{ margin: 0; font-size: 14.5px; }}
  td.desc .en .pt {{ display: block; }}
  td.desc .en .pt + .pt {{ margin-top: 6px; }}
  table.gl td.go, table.gl th.go {{ text-align: right; white-space: nowrap; }}
  table.gl td.go a {{ display: block; font-size: 14px; }}
  @media (max-width: 760px) {{
    table.gl, table.gl tbody, table.gl tr, table.gl td {{ display: block; width: auto; }}
    table.gl tr:first-child {{ display: none; }}
    table.gl tr {{ padding: 14px 0; border-bottom: 1px solid var(--line); }}
    table.gl td {{ border: 0; padding: 2px 0; text-align: left !important; }}
    table.gl td.no {{ display: none; }}
    table.gl td.go a {{ display: inline; margin-right: 14px; }}
  }}
</style>
</head>
<body data-page="final-formulas" data-root="" data-title="期末考觀念公式整理">

<main>

<header class="hero" id="top">
  <div class="eyebrow">Final Exam Formula Sheet · 期末考觀念公式整理</div>
  <h1>期末考觀念公式整理</h1>
  <p class="lede"><b>考前一晚看這一頁。</b>期末範圍是 L5–L9：孔隙水壓參數、三原則、su 的異向性與速率、SHANSEP，以及臨界狀態與 Cam-clay。每條公式附考古數字，最右欄連回單元與 <a href="final.html">期末考整理</a> 的題型。<span class="star">★</span> 是 2019–2021 期末考用到的公式；最後一節是可以直接寫上考卷的觀念題答案。</p>
  <div class="gl-ctrl">
    <input type="search" id="glq" placeholder="搜尋，例如 SHANSEP、Hvorslev、N_K0、彈性牆" aria-label="搜尋公式">
    <button class="btn" id="glStar">只看 ★</button>
  </div>
  <div class="gl-count" id="glCount"></div>
  <div class="callout pitfall"><div class="ct">記號切換</div>
    <p>第 1–6 組（L5、L6）用 MIT 記號 p = (σ1 + σ3)/2、q = (σ1 − σ3)/2，su = q<sub>f</sub>。第 7 組以後（L7–L9）用 Cambridge 記號 p′ = (σ′1 + σ′2 + σ′3)/3、q = σ′1 − σ′3，su = q<sub>f</sub>/2。考古參數：N = 3.25、Γ = 3.1、λ = 0.2、κ = 0.05、M = 1（或 0.9）、h = 0.6。</p>
  </div>
</header>

{chr(10).join(secs)}

{concepts}

</main>
<footer class="site">Intermediate Soil Mechanics · Personal Study Notes · From Prof. Jianye Ching 2026 Slides、Homework and Past Exams</footer>

<script src="assets/katex/katex.min.js"></script>
<script src="assets/katex/auto-render.min.js"></script>
<script src="assets/common.js"></script>
<script>
document.addEventListener('sd:ready', () => {{
  const q = document.getElementById('glq'), starBtn = document.getElementById('glStar'), cnt = document.getElementById('glCount');
  const secs = [...document.querySelectorAll('main section.sec')];
  const rows = [...document.querySelectorAll('table.gl tr')].filter(r => r.querySelector('td'));
  let starOnly = false;
  function apply() {{
    const term = q.value.trim().toLowerCase();
    let n = 0;
    rows.forEach(r => {{
      const ok = (!starOnly || r.hasAttribute('data-star')) && (!term || r.textContent.toLowerCase().includes(term));
      r.style.display = ok ? '' : 'none';
      if (ok) n++;
    }});
    secs.forEach(s => {{
      const any = [...s.querySelectorAll('table.gl tr')].some(r => r.querySelector('td') && r.style.display !== 'none');
      s.style.display = any ? '' : 'none';
    }});
    cnt.textContent = n === rows.length ? `共 ${{n}} 列（{total} 條公式＋{len(CONCEPTS)} 題觀念題）` : `顯示 ${{n}} / ${{rows.length}} 列`;
  }}
  q.addEventListener('input', apply);
  starBtn.addEventListener('click', () => {{ starOnly = !starOnly; starBtn.classList.toggle('on', starOnly); apply(); }});
  apply();
}});
</script>
</body>
</html>
'''
    OUT.write_text(html, encoding='utf-8')
    print('wrote', OUT, total, 'formulas')

if __name__ == '__main__':
    build()
