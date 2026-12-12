"""Figures for the HW7 block of final.html (Cam-clay CIUC / CIDC from the same elastic wall).

Usage: python3 plot_hw7_figs.py [png_dir]
Writes figs/final/hw7_paths.svg and figs/final/hw7_strain.svg (same helpers and style as plot_final_figs.py).
All numbers are recomputed here; check() prints them for comparison with the page.
"""
import os
import sys

import numpy as np
from scipy.optimize import brentq
from scipy.integrate import quad

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import plot_final_figs as P
from plot_final_figs import K, B, R, G, LW, MS, new, title, panel, top_legend, h_line, save

KAP, N, LAM, M, NU = 0.05, 3.32, 0.2, 1.02, 0.25
GAM = N - LAM + KAP
PM, P0, DS = 300.0, 250.0, 10.0
LK = LAM - KAP
CSE = 2 * KAP * (1 + NU) / (9 * (1 - 2 * NU))
V0 = N - LAM * np.log(PM) + KAP * np.log(PM / P0)
VK = V0 + KAP * np.log(P0)


def q_sbs(p, v):
    return M * p / LK * (N - v - LAM * np.log(p))


def v_sbs(p, q):
    return N - LAM * np.log(p) - LK * q / (M * p)


def yc(px, n=200):
    p = np.linspace(px / np.e, px, n)
    return p, M * p * np.log(px / p)


# ---------------------------------------------------------------- numbers
QY1 = M * P0 * np.log(PM / P0)
Q1 = QY1 + DS
P1 = brentq(lambda p: q_sbs(p, V0) - Q1, 0.8 * P0, P0)
U1 = P0 + Q1 / 3 - P1
PF1 = np.exp((GAM - V0) / LAM)
QF1 = M * PF1
PY2 = brentq(lambda p: 3 * (p - P0) - M * p * np.log(PM / p), P0 + 1e-6, PM)
QY2 = 3 * (PY2 - P0)
VY2 = VK - KAP * np.log(PY2)
Q2 = QY2 + DS
P2 = P0 + Q2 / 3
V2 = v_sbs(P2, Q2)
PF2 = 3 * P0 / (3 - M)
QF2 = M * PF2
VF2 = GAM - LAM * np.log(PF2)


def check():
    eta = QY1 / P0
    d = P1 - P0
    eve = KAP * d / (V0 * P0)
    eta2 = QY2 / PY2
    evp2 = LK / (M * VY2 * PY2) * ((M - eta2) * DS / 3 + DS)
    print(f"v0 {V0:.4f} vk {VK:.4f} | CIUC qy {QY1:.2f} ese {CSE * QY1 / (V0 * P0):.5f} p1 {P1:.2f} u1 {U1:.2f} "
          f"eve {eve:.6f} esp {-eve / (M - eta):.6f} | CS {PF1:.1f} {QF1:.1f}")
    print(f"CIDC py {PY2:.2f} qy {QY2:.2f} vy {VY2:.4f} eve_pre {KAP * (PY2 - P0) / (V0 * P0):.5f} "
          f"ese_pre {CSE * QY2 / (V0 * P0):.5f} eve {KAP * DS / 3 / (VY2 * PY2):.6f} evp {evp2:.5f} "
          f"esp {evp2 / (M - eta2):.5f} v1 {V2:.4f} | CS {PF2:.1f} {QF2:.1f} {VF2:.3f}")


# ---------------------------------------------------------------- curves (model, δεs^e = 0 after yield)
def curve_undrained(eta_stop=0.985):
    qs = np.linspace(0, QY1, 30)
    es, q, u = list(CSE * qs / (V0 * P0)), list(qs), list(qs / 3)
    p_end = brentq(lambda p: q_sbs(p, V0) / p - eta_stop * M, PF1 * 1.0001, P0)
    acc, prev = es[-1], P0
    for p in np.linspace(P0, p_end, 300)[1:]:
        acc += quad(lambda x: -KAP / (V0 * x * (M - q_sbs(x, V0) / x)), prev, p)[0]
        prev = p
        qq = q_sbs(p, V0)
        es.append(acc); q.append(qq); u.append(P0 + qq / 3 - p)
    return np.array(es), np.array(q), np.array(u)


def curve_drained(eta_stop=0.985):
    ps = np.linspace(P0, PY2, 30)
    es = [quad(lambda p: CSE * 3 / ((VK - KAP * np.log(p)) * p), P0, x)[0] for x in ps]
    ev = list(np.log(V0 / (VK - KAP * np.log(ps))))
    q = list(3 * (ps - P0))
    v_of = lambda p: v_sbs(p, 3 * (p - P0))

    def dv(p):
        h = 1e-6 * p
        return (v_of(p + h) - v_of(p - h)) / (2 * h)

    def desp(p):
        evp = -dv(p) / v_of(p) - KAP / (v_of(p) * p)
        return evp / (M - 3 * (p - P0) / p)

    p_end = brentq(lambda p: 3 * (p - P0) / p - eta_stop * M, PY2, PF2)
    acc, prev = es[-1], PY2
    for p in np.linspace(PY2, p_end, 300)[1:]:
        acc += quad(desp, prev, p)[0]
        prev = p
        es.append(acc); q.append(3 * (p - P0)); ev.append(np.log(V0 / v_of(p)))
    return np.array(es), np.array(q), np.array(ev)


# ---------------------------------------------------------------- figures
def hw7_paths():
    fig, (a1, a2) = new(2, h=8.6, lrows=2)
    title(fig, "HW7  Same elastic wall (NC 300 → 250 kPa), CIUC vs CIDC")
    # (a) CIUC
    xx = np.linspace(0, 340, 10)
    a1.plot(xx, M * xx, color=R, lw=LW, ls="--")
    p, q = yc(PM)
    a1.plot(p, q, color=G, lw=LW)
    a1.plot([P0, P0], [0, QY1], color=B, lw=1.8)
    pp = np.linspace(P0, PF1, 200)
    qq = q_sbs(pp, V0)
    k = pp >= P1
    a1.plot(pp[k], qq[k], color=B, lw=1.8)
    a1.plot(pp[~k], qq[~k], color=B, lw=LW, ls=":")
    a1.plot([P0, P0 + Q1 / 3], [0, Q1], color=K, lw=LW, ls="--")
    for x, y, c, f in [(P0, 0, K, "white"), (P0, QY1, B, B), (P1, Q1, K, K), (PF1, QF1, R, R)]:
        a1.plot(x, y, "o", color=c, mfc=f, ms=MS, zorder=5, clip_on=False)
    a1.text(P0 - 5, QY1 - 4, f"Y (250, {QY1:.2f})", fontsize=9, ha="right", va="top")
    a1.text(P1 - 6, Q1 + 2, f"1 ({P1:.2f}, {Q1:.2f})", fontsize=9, ha="right", va="bottom")
    a1.text(PF1 - 6, QF1, f"CS ({PF1:.1f}, {QF1:.1f})", fontsize=9, ha="right", va="center", color=R)
    a1.text(P0 + Q1 / 3 + 4, Q1, f"u = {U1:.2f}", fontsize=9, ha="left", va="center")
    a1.set_xlim(0, 340); a1.set_ylim(0, 160)
    a1.set_xlabel("p′, p (kPa)"); a1.set_ylabel("q (kPa)")
    panel(a1, "(a) CIUC: vertical to Y, then along the SBS")
    # (b) CIDC zoom
    p, q = yc(PM)
    a2.plot(p, q, color=G, lw=LW)
    px_new = P2 * np.exp(Q2 / (M * P2))
    p, q = yc(px_new)
    a2.plot(p, q, color=G, lw=LW, ls=":")
    a2.plot([P0, P2], [0, Q2], color=K, lw=1.8)
    a2.plot([P2, P2 + 10 / 3 * 3], [Q2, Q2 + 30], color=K, lw=LW, ls=":")
    for x, y, c, f in [(P0, 0, K, "white"), (PY2, QY2, B, B), (P2, Q2, K, K)]:
        a2.plot(x, y, "o", color=c, mfc=f, ms=MS, zorder=5, clip_on=False)
    a2.text(PY2 - 2, QY2 + 1, f"Y ({PY2:.2f}, {QY2:.2f})", fontsize=9, ha="right", va="bottom")
    a2.text(P2 + 2, Q2 - 2, f"1 ({P2:.2f}, {Q2:.2f})", fontsize=9, ha="left", va="top")
    a2.text(238, 62, f"CS (not shown): p′ = {PF2:.1f}, q = {QF2:.1f}, v = {VF2:.3f}", fontsize=8.5, ha="left", va="top")
    a2.set_xlim(235, 300); a2.set_ylim(0, 70)
    a2.set_xlabel("p′ = p (kPa)"); a2.set_ylabel("q (kPa)")
    panel(a2, "(b) CIDC (zoom near yield)")
    top_legend(fig, [h_line(R, "--", "CSL q = Mp′"), h_line(G, "-", "initial yield curve q = Mp′ ln(300/p′)"),
                     h_line(B, "-", "ESP (CIUC)"), h_line(K, "--", "TSP (CIUC, slope 3)"),
                     h_line(K, "-", "ESP = TSP (CIDC)"), h_line(G, ":", "expanded yield curve")], 3)
    save(fig, "hw7_paths")


def hw7_strain():
    fig, (a1, a2, a3) = P.plt.subplots(1, 3, figsize=(P.S.width_in(16), P.S.width_in(6.4)), layout="constrained")
    fig._h_cm, fig._tlines = 6.4, 1
    fig.get_layout_engine().set(w_pad=0.04, h_pad=0.04, wspace=0.06, rect=(0, 0, 1, 1 - 0.9 / 6.4))
    title(fig, "HW7  Model stress–strain curves (dots: Y and point 1; no elastic shear strain after yield)")
    for ax in (a1, a2, a3):
        P.S.frame(ax)
    esu, qu, uu = curve_undrained()
    esd, qd, evd = curve_drained()
    a1.plot(esu * 100, qu, color=B, lw=1.4, label="CIUC")
    a1.plot(esd * 100, qd, color=K, lw=1.4, label="CIDC")
    a1.legend(loc="upper left", frameon=False)
    a1.set_xlim(0, 1); a1.set_ylim(0, 200)
    a1.set_xlabel("εs (%)"); a1.set_ylabel("q (kPa)")
    panel(a1, "(a) q–εs (first 1 %)")
    a2.plot(esu * 100, uu, color=B, lw=1.4)
    a2.axhline(P0 + QF1 / 3 - PF1, color=G, lw=0.8, ls=":")
    a2.set_xlim(0, 7); a2.set_ylim(0, 180)
    a2.set_xlabel("εs (%)"); a2.set_ylabel("u (kPa)")
    panel(a2, "(b) CIUC: u–εs")
    a3.plot(esd * 100, evd * 100, color=K, lw=1.4)
    a3.axhline(np.log(V0 / VF2) * 100, color=G, lw=0.8, ls=":")
    a3.set_xlim(0, 40); a3.set_ylim(0, 11)
    a3.set_xlabel("εs (%)"); a3.set_ylabel("εv (%)")
    panel(a3, "(c) CIDC: εv–εs")
    iy = 29
    for ax, x, y, c in [(a1, esu, qu, B), (a1, esd, qd, K), (a2, esu, uu, B)]:
        k1 = np.argmin(abs(y - (Q1 if c == B and ax is a1 else (Q2 if ax is a1 else U1))))
        ax.plot([x[iy] * 100, x[k1] * 100], [y[iy], y[k1]], "o", color=c, ms=3.5, ls="none")
    save(fig, "hw7_strain")


if __name__ == "__main__":
    check()
    hw7_paths()
    hw7_strain()
    print("wrote hw7_paths, hw7_strain")
