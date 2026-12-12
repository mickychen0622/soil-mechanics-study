"""Figures for the HW5 and HW6 blocks of final.html.

Usage: python3 plot_hw56_figs.py [png_dir]
Writes figs/final/hw5_q1.svg, hw5_q2.svg, hw6_paths.svg, hw6_normalized.svg
(same helpers and style as plot_final_figs.py). check() prints the numbers on the page.
HW5 Q2 data (peak su, sigma'p and sigma'v0 versus depth) were read from the problem figures.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import plot_final_figs as P
from plot_final_figs import K, B, R, G, LW, MS, new, title, panel, top_legend, h_line, save, plain_log
from matplotlib.ticker import FixedLocator

# ================================================================ HW5
SPHI = np.sin(np.radians(30.0))
SV, SH = 100.0, 50.0
P0M, Q0M = (SV + SH) / 2, (SV - SH) / 2

# Q1 (MIT p' = (σ'v+σ'h)/2, q = (σ'v-σ'h)/2), A_f = 1
DS_UC = (SPHI * P0M - Q0M) / (0.5 + 0.5 * SPHI)
DS_UE = (SPHI * P0M + Q0M) / (0.5 + 0.5 * SPHI)
a_, b_, c_ = 1 - SPHI ** 2, 2 * SPHI ** 2 * P0M, Q0M ** 2 - SPHI ** 2 * P0M ** 2
TAU = (-b_ + np.sqrt(b_ ** 2 - 4 * a_ * c_)) / (2 * a_)
SU = {"UC": Q0M + 0.5 * DS_UC, "UE": 0.5 * DS_UE - Q0M, "DSS": TAU}
AVE = (SU["UC"] + SU["UE"] + SU["DSS"]) / 3 / SV
CR = 1 + 0.1 * np.log10(1 / 72)

# Q2 SHANSEP (psi, ft)
LAB = [("HS-1", 36, 1, 11.436), ("RS-3", 60, 1, 19.633), ("HF-2", 96, 1, 30.115),
       ("RF-4", 30, 2, 17.892), ("RF-4", 15, 4, 14.834), ("RF-4", 10, 6, 13.928)]
SV0 = np.array([[0.0, 0.0], [7.5, 10.0], [9.9, 13.0], [11.0, 15.0], [11.7, 18.0], [12.5, 20.0],
                [13.5, 23.0], [14.5, 25.0], [15.6, 28.0]])
SP = {"HS-1": [(64.1, 10), (33.0, 13), (49.0, 15), (15.9, 18), (25.2, 23), (22.0, 25), (36.1, 28)],
      "HF-2": [(53.1, 7.5), (30.1, 10), (20.2, 12), (35.1, 11)],
      "RS-3": [(37.2, 13), (42.9, 15), (22.0, 18)],
      "RF-4": [(44.9, 13), (55.2, 15), (28.2, 18), (20.9, 23), (35.2, 25)]}


def sv0(z):
    return np.interp(z, SV0[:, 1], SV0[:, 0])


x = np.log([r[2] for r in LAB])
y = np.log([r[3] / r[1] for r in LAB])
M_SH, LNS = np.polyfit(x, y, 1)
S_SH = np.exp(LNS)
R2 = 1 - np.sum((y - (LNS + M_SH * x)) ** 2) / np.sum((y - y.mean()) ** 2)
pts = [(sp, z) for v in SP.values() for sp, z in v]
X = np.log([z for _, z in pts])
Y = np.log([sp / sv0(z) - 1 for sp, z in pts])
BETA, ALPHA = np.polyfit(X, Y, 1)
A_OCR, B_OCR = np.exp(ALPHA), -BETA


def ocr(z):
    return 1 + A_OCR / z ** B_OCR


def su_z(z):
    return S_SH * sv0(z) * ocr(z) ** M_SH


# ================================================================ HW6
N6, L6, G6, M6, H6 = 3.25, 0.2, 3.16, 0.94, 0.6
K6 = 0.2 * L6
XB = np.exp((G6 - N6) / L6)               # p'/p'e on the CSL
GH = (M6 - H6) * XB                       # Hvorslev intercept in the normalized plane
# Q2 NC CIUC
V2 = N6 - L6 * np.log(400)
PF2 = np.exp((G6 - V2) / L6); QF2 = M6 * PF2; UF2 = 400 + QF2 / 3 - PF2
# Q3 OC CIUC
V3 = V2 + K6 * np.log(10)
PE3 = np.exp((N6 - V3) / L6)
PF3 = np.exp((G6 - V3) / L6); QF3 = M6 * PF3; UF3 = 40 + QF3 / 3 - PF3
QY3 = GH * PE3 + H6 * 40; UY3 = QY3 / 3
# Q4 OC CIDC
PF4 = 3 * 40 / (3 - M6); QF4 = M6 * PF4; VF4 = G6 - L6 * np.log(PF4)
PP4 = (120 + GH * PE3) / (3 - H6); QP4 = 3 * (PP4 - 40)
LAMBDA_N = np.log(1 / XB) / np.log(2)      # exponent that ends the MCC-like ESP at B


def check():
    print(f"HW5 Q1 dsUC {DS_UC:.2f} su {SU['UC']:.2f} | dsUE {DS_UE:.2f} su {SU['UE']:.2f} | "
          f"DSS {TAU:.2f} | ave {AVE:.4f} CR {CR:.4f} field {AVE * CR:.4f} dss_field {SU['DSS'] / SV * CR:.4f}")
    print(f"HW5 Q2 S {S_SH:.4f} m {M_SH:.4f} R2 {R2:.4f} | a {A_OCR:.1f} b {B_OCR:.3f} | "
          + " ".join(f"{z}:{su_z(z):.1f}" for z in (7.5, 10, 15, 20, 25, 28)))
    print(f"HW6 B ({XB:.4f}, {M6 * XB:.4f}) A x {GH / (3 - H6):.4f} | Q2 v0 {V2:.4f} pf {PF2:.2f} qf {QF2:.2f} "
          f"uf {UF2:.2f} | Q3 v0 {V3:.4f} pe {PE3:.2f} pf {PF3:.2f} qf {QF3:.2f} uf {UF3:.2f} qY {QY3:.2f} "
          f"uY {UY3:.2f} | Q4 pf {PF4:.2f} qf {QF4:.2f} vf {VF4:.4f} peak {PP4:.2f} {QP4:.2f}")


# ---------------------------------------------------------------- HW5 figures
def hw5_q1():
    fig, (a1, a2) = new(2, h=8.9, lrows=2)
    title(fig, "HW5 Q1  NC clay, φ′ = 30°, Af = 1; K0 start σ′vc = 100, σ′hc = 50 → (p′, q) = (75, 25)")
    p = np.linspace(0, 110, 10)
    a1.plot(p, SPHI * p, color=G, lw=LW)
    a1.plot(p, -SPHI * p, color=G, lw=LW)
    a1.axhline(0, color=K, lw=0.5)
    puc, quc = P0M - 0.5 * DS_UC, Q0M + 0.5 * DS_UC
    pue, que = P0M - 0.5 * DS_UE, Q0M - 0.5 * DS_UE
    a1.plot([P0M, puc], [Q0M, quc], color=B, lw=LW)
    a1.plot([P0M, P0M + 0.5 * DS_UC], [Q0M, quc], color=B, lw=LW, ls="--")
    a1.plot([P0M, pue], [Q0M, que], color=R, lw=LW)
    a1.plot([P0M, P0M + 0.5 * DS_UE], [Q0M, que], color=R, lw=LW, ls="--")
    a1.plot([0, P0M], [0, Q0M], color=K, lw=LW, ls=":")
    for xx, yy, c, f in [(P0M, Q0M, K, "white"), (puc, quc, B, B), (pue, que, R, R)]:
        a1.plot(xx, yy, "o", color=c, mfc=f, ms=MS, zorder=5)
    a1.text(puc - 3, quc + 2, f"UC: su = {SU['UC']:.2f}", fontsize=9, ha="right", va="bottom", color=B)
    a1.text(3, -38, f"UE: su = {SU['UE']:.2f}", fontsize=9, ha="left", va="center", color=R)
    a1.text(122, -36, "Kf: q = ±p′ sin φ′", fontsize=9, ha="right", va="bottom")
    a1.set_xlim(0, 125); a1.set_ylim(-50, 60)
    a1.set_xlabel("p′, p (kPa)   [MIT: (σv + σh)/2]"); a1.set_ylabel("q = (σv − σh)/2 (kPa)")
    panel(a1, "(a) CK0UC and CK0UE paths")
    sv, sh = SV - TAU, SH - TAU
    cen, rad = (sv + sh) / 2, np.hypot((sv - sh) / 2, TAU)
    t = np.linspace(0, np.pi, 200)
    c0, r0 = (SV + SH) / 2, (SV - SH) / 2
    a2.plot(c0 + r0 * np.cos(t), r0 * np.sin(t), color=G, lw=LW, ls="--")
    a2.plot(cen + rad * np.cos(t), rad * np.sin(t), color=B, lw=LW)
    s = np.linspace(0, 120, 10)
    a2.plot(s, s * np.tan(np.radians(30)), color=K, lw=LW)
    a2.plot([sv, cen], [TAU, 0], color=B, lw=0.6, ls=":")
    a2.plot(sv, TAU, "o", color=B, ms=MS, zorder=5)
    a2.text(119, -2, f"failure circle: centre {cen:.2f}, r = {rad:.2f}\n(σ′v, τh) = ({sv:.2f}, {TAU:.2f})", fontsize=9,
            ha="right", va="top")
    a2.text(118, 46, "τ = σ′ tan 30°", fontsize=9, ha="right", va="top")
    a2.text(4, 52, f"su(DSS) = τh,f = {TAU:.2f}\n(not the radius {rad:.2f})", fontsize=9, ha="left", va="top")
    a2.set_xlim(0, 120); a2.set_ylim(-20, 60)
    a2.axhline(0, color=K, lw=0.5)
    a2.set_xlabel("σ′ (kPa)"); a2.set_ylabel("τ (kPa)")
    panel(a2, "(b) CK0UDSS at failure")
    top_legend(fig, [h_line(B, "-", "UC ESP; DSS failure circle"), h_line(B, "--", "UC TSP"), h_line(R, "-", "UE ESP"),
                     h_line(R, "--", "UE TSP"), h_line(G, "-", "Kf line"), h_line(G, "--", "initial circle (100, 50)")], 3)
    save(fig, "hw5_q1")


def hw5_q2():
    fig, (a1, a2) = new(2, h=9.2)
    title(fig, f"HW5 Q2  SHANSEP: su/σ′vc = {S_SH:.3f} OCR^{M_SH:.2f}, OCR(z) = 1 + {A_OCR:.0f}/z^{B_OCR:.2f}")
    oc = np.logspace(0, np.log10(7), 40)
    a1.plot(oc, S_SH * oc ** M_SH, color=B, lw=LW)
    for i, (nm, svc, o, su) in enumerate(LAB):
        nc = o == 1
        a1.plot(o, su / svc, "o" if nc else "s", color=K, mfc="white", ms=MS, ls="none")
    a1.text(1.1, 1.3, f"S = {S_SH:.3f}\nm = {M_SH:.3f}\nR² = {R2:.3f}", fontsize=9, va="top")
    a1.text(1.25, 0.30, "3 NC tests: 0.318, 0.327, 0.314", fontsize=9, va="center")
    a1.set_xscale("log"); a1.set_yscale("log")
    a1.xaxis.set_major_locator(FixedLocator([1, 2, 4, 6]))
    a1.yaxis.set_major_locator(FixedLocator([0.2, 0.5, 1, 1.5]))
    plain_log(a1, "both")
    a1.set_xlim(0.9, 7.5); a1.set_ylim(0.2, 1.8)
    a1.set_xlabel("OCR"); a1.set_ylabel("su / σ′vc")
    panel(a1, "(a) CK0UC fit (6 tests)")
    z = np.linspace(7.5, 28, 80)
    a2.plot(sv0(z), z, color=K, lw=LW)
    a2.plot(sv0(z) * ocr(z), z, color=G, lw=LW, ls="--")
    a2.plot(su_z(z), z, color=B, lw=1.6)
    for v in SP.values():
        a2.plot([s for s, _ in v], [zz for _, zz in v], "o", color=G, mfc="white", ms=3.5, ls="none")
    zt = np.array([7.5, 10, 15, 20, 25, 28])
    a2.plot(su_z(zt), zt, "o", color=B, ms=MS, ls="none")
    a2.text(su_z(10) + 1.5, 10, f"su = {su_z(10):.1f} psi", fontsize=9, va="center", color=B)
    a2.text(su_z(25) - 1.5, 25, f"{su_z(25):.1f}", fontsize=9, ha="right", va="center", color=B)
    a2.set_xlim(0, 70); a2.set_ylim(30, 5)
    a2.set_xlabel("stress (psi)"); a2.set_ylabel("depth z (ft)")
    panel(a2, "(b) su versus depth")
    top_legend(fig, [h_line(K, "none", "test (○ NC, □ OC)", "o", "white"), h_line(B, "-", "SHANSEP fit, su"),
                     h_line(K, "-", "σ′v0"), h_line(G, "none", "σ′p data", "o", "white"), h_line(G, "--", "σ′p trend")], 5)
    save(fig, "hw5_q2")


# ---------------------------------------------------------------- HW6 figures
def esp_nc(p0, n=200):
    """MCC-shaped undrained path from the NCL (p0, 0) to the CSL point; ends exactly at B."""
    eta = np.linspace(0, M6, n)
    p = p0 * (M6 ** 2 / (M6 ** 2 + eta ** 2)) ** LAMBDA_N
    return p, eta * p


def hw6_paths():
    fig, (a1, a2) = new(2, h=8.6, lrows=2)
    title(fig, "HW6  N = 3.25, λ = 0.2, Γ = 3.16, M = 0.94, h = 0.6, κ = 0.04")
    # (a) Q2
    xx = np.linspace(0, 520, 10)
    a1.plot(xx, M6 * xx, color=K, lw=LW)
    p, q = esp_nc(400)
    a1.plot(p, q, color=B, lw=LW)
    a1.plot([400, 400 + QF2 / 3], [0, QF2], color=R, lw=LW, ls="--")
    for xx_, yy, c, f in [(400, 0, K, "white"), (PF2, QF2, B, B), (400 + QF2 / 3, QF2, R, R)]:
        a1.plot(xx_, yy, "o", color=c, mfc=f, ms=MS, zorder=5, clip_on=False)
    a1.annotate("", xy=(PF2 + 4, QF2 + 14), xytext=(400 + QF2 / 3 - 4, QF2 + 14),
                arrowprops=dict(arrowstyle="<|-|>", color=K, lw=0.8, mutation_scale=7))
    a1.text((PF2 + 400 + QF2 / 3) / 2, QF2 + 18, f"uf = {UF2:.1f}", fontsize=9, ha="center", va="bottom")
    a1.text(PF2 - 8, QF2, f"CS ({PF2:.1f}, {QF2:.1f})", fontsize=9, ha="right", va="center")
    a1.text(395, 8, "NC start 400", fontsize=9, ha="right", va="bottom")
    a1.set_xlim(0, 520); a1.set_ylim(0, 300)
    a1.set_xlabel("p′, p (kPa)"); a1.set_ylabel("q (kPa)")
    panel(a1, "(a) Q2: NC CIUC (u > 0)")
    # (b) Q3 + Q4
    xx = np.linspace(0, 200, 10)
    a2.plot(xx, M6 * xx, color=K, lw=LW)
    ph = np.linspace(GH * PE3 / (3 - H6), PF3, 20)
    a2.plot(ph, GH * PE3 + H6 * ph, color=G, lw=LW)
    a2.plot([0, ph[0]], [0, 3 * ph[0]], color=G, lw=LW, ls=":")
    a2.plot([40, 40, PF3], [0, QY3, QF3], color=B, lw=LW)
    a2.plot([40, 40 + QF3 / 3], [0, QF3], color=R, lw=LW, ls="--")
    a2.plot([40, PP4], [0, QP4], color=K, lw=1.6)
    for xx_, yy, c, f in [(40, 0, K, "white"), (40, QY3, B, "white"), (PF3, QF3, B, B),
                          (40 + QF3 / 3, QF3, R, R), (PP4, QP4, K, "white"), (PF4, QF4, K, K)]:
        a2.plot(xx_, yy, "o", color=c, mfc=f, ms=MS, zorder=5, clip_on=False)
    a2.text(37, QY3 + 5, f"Y (40, {QY3:.1f})", fontsize=9, ha="right", va="bottom")
    a2.text(PF3 - 4, QF3 + 4, f"Q3 CS ({PF3:.1f}, {QF3:.1f})", fontsize=9, ha="right", va="bottom", color=B)
    a2.text(PP4 - 4, QP4 + 3, f"peak ({PP4:.1f}, {QP4:.1f})", fontsize=9, ha="right", va="bottom")
    a2.text(PF4 + 4, QF4 - 4, f"Q4 CS ({PF4:.1f}, {QF4:.1f})", fontsize=9, ha="left", va="top")
    a2.text(196, 8, f"Hvorslev at v0: q = {GH * PE3:.1f} + 0.6p′\nQ3: uY = +{UY3:.1f}, uf = −{-UF3:.1f} kPa",
            fontsize=9, ha="right", va="bottom")
    a2.set_xlim(0, 200); a2.set_ylim(0, 180)
    a2.set_xlabel("p′, p (kPa)"); a2.set_ylabel("q (kPa)")
    panel(a2, "(b) Q3 CIUC and Q4 CIDC: 400 → 40")
    top_legend(fig, [h_line(K, "-", "CSL q = Mp′"), h_line(B, "-", "ESP (CIUC)"), h_line(R, "--", "TSP (CIUC)"),
                     h_line(K, "-", "ESP = TSP (Q4 CIDC)", "o", "white"), h_line(G, "-", "Hvorslev at v0")], 3)
    save(fig, "hw6_paths")


def hw6_normalized():
    fig, (a1, a2) = new(2, h=8.6)
    title(fig, "HW6  v–ln p′ and the normalized plane (all tests end at B)")
    pp = np.logspace(np.log10(20), np.log10(600), 50)
    a1.plot(pp, N6 - L6 * np.log(pp), color=K, lw=LW)
    a1.plot(pp, G6 - L6 * np.log(pp), color=K, lw=LW, ls="--")
    ps = np.logspace(np.log10(40), np.log10(400), 30)
    a1.plot(ps, V2 + K6 * np.log(400 / ps), color=G, lw=LW)
    a1.plot([400, PF2], [V2, V2], color=B, lw=LW)
    a1.plot([40, PF3], [V3, V3], color=B, lw=LW)
    a1.plot([40, PP4, PF4], [V3, V3, VF4], color=K, lw=1.6)
    for xx_, yy, c, f in [(400, V2, K, "white"), (PF2, V2, B, B), (40, V3, K, "white"), (PF3, V3, B, B),
                          (PP4, V3, K, "white"), (PF4, VF4, K, K)]:
        a1.plot(xx_, yy, "o", color=c, mfc=f, ms=MS, zorder=5)
    a1.text(PF2, V2 - 0.025, "Q2 CS", fontsize=9, ha="center", va="top")
    a1.annotate(f"Q3 CS ({PF3:.0f}, {V3:.3f})", xy=(PF3, V3), xytext=(480, 2.36), fontsize=9, ha="right", va="center",
                arrowprops=dict(arrowstyle="-", color=G, lw=0.6, shrinkA=2, shrinkB=4))
    a1.text(PF4 - 4, VF4, "Q4 CS", fontsize=9, ha="right", va="center")
    a1.annotate("Q4 peak", xy=(PP4, V3), xytext=(22, 2.25), fontsize=9, ha="left", va="center",
                arrowprops=dict(arrowstyle="-", color=G, lw=0.6, shrinkA=2, shrinkB=4))
    a1.text(60, 2.47, "NCL", fontsize=9, ha="left", va="bottom")
    a1.text(30, 2.42, "CSL", fontsize=9, ha="right", va="top")
    a1.set_xscale("log")
    plain_log(a1)
    a1.xaxis.set_major_locator(FixedLocator([20, 50, 100, 200, 400]))
    a1.set_xlim(20, 600); a1.set_ylim(1.9, 2.7)
    a1.set_xlabel("p′ (kPa, log scale)"); a1.set_ylabel("Specific volume v")
    panel(a1, "(a) v–ln p′")
    xa = GH / (3 - H6)
    xs = np.linspace(xa, XB, 20)
    a2.plot([0, xa], [0, 3 * xa], color=G, lw=LW, ls=":")
    a2.plot(xs, GH + H6 * xs, color=G, lw=LW)
    a2.plot([0, 1], [0, M6], color=K, lw=0.6, ls="--")
    p, q = esp_nc(1.0)
    a2.plot(p, q, color=B, lw=LW)
    x3 = 40 / PE3
    a2.plot([x3, x3], [0, QY3 / PE3], color=B, lw=LW)
    a2.plot([x3, XB], [QY3 / PE3, M6 * XB], color=B, lw=LW)
    a2.plot([x3, PP4 / PE3], [0, QP4 / PE3], color=K, lw=1.6)
    a2.plot([PP4 / PE3, XB], [QP4 / PE3, M6 * XB], color=K, lw=1.6, ls="--")
    for xx_, yy, lab, dx, dy, ha in [(1, 0, "C", -0.02, 0.02, "right"), (XB, M6 * XB, "B", 0.02, 0.02, "left"),
                                     (xa, 3 * xa, "A", -0.02, 0.0, "right"), (PP4 / PE3, QP4 / PE3, "P", 0.02, -0.02, "left")]:
        a2.plot(xx_, yy, "o", color=K, mfc="white" if lab != "B" else K, ms=MS, zorder=5, clip_on=False)
        a2.text(xx_ + dx, yy + dy, lab, fontsize=9, ha=ha, va="center")
    a2.text(x3 - 0.01, 0.02, "start", fontsize=9, ha="right", va="bottom")
    a2.text(0.33, 0.27, f"C (1, 0): NCL\nB ({XB:.3f}, {M6 * XB:.3f}): CSL\nA ({xa:.3f}, {3 * xa:.3f}): q/p′ = 3\n"
            f"P = Q4 peak ({PP4 / PE3:.3f}, {QP4 / PE3:.3f})\nQ3, Q4 start p′/p′e = {x3:.3f}", fontsize=9,
            ha="left", va="top", linespacing=1.3)
    a2.set_xlim(0, 1.05); a2.set_ylim(0, 0.75)
    a2.set_xlabel("p′ / p′e"); a2.set_ylabel("q / p′e")
    panel(a2, "(b) normalized plane")
    top_legend(fig, [h_line(K, "-", "NCL; Q4 drained path"), h_line(K, "--", "CSL"), h_line(B, "-", "undrained (Q2, Q3)"),
                     h_line(G, "-", "swelling; Hvorslev")], 4)
    save(fig, "hw6_normalized")


if __name__ == "__main__":
    check()
    hw5_q1()
    hw5_q2()
    hw6_paths()
    hw6_normalized()
    print("wrote hw5_q1, hw5_q2, hw6_paths, hw6_normalized")
