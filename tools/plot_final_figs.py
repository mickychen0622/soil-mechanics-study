"""Figures for final.html (exam problem types F-1 ... F-15).

Usage: python3 plot_final_figs.py [png_dir]
Writes figs/final/fNN_name.svg next to this tools folder. If png_dir is given,
a PNG copy of every figure is also written there (for checking only).
All numbers are recomputed here with numpy; check() prints them for comparison
with the answers on the page.
"""
import os
import sys

import numpy as np
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from matplotlib.patches import Polygon, Rectangle, FancyArrowPatch
from matplotlib.ticker import FuncFormatter, FixedLocator, NullFormatter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fig_style as S

S.apply()
plt.rcParams["svg.fonttype"] = "path"
plt.rcParams["svg.hashsalt"] = "final-figs"
plt.rcParams["figure.facecolor"] = "white"
plt.rcParams["axes.facecolor"] = "white"

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "figs", "final")
PNG = sys.argv[1] if len(sys.argv) > 1 else None
K, B, R, G, L = S.BLACK, S.BLUE, S.RED, S.GRAY, S.LIGHT
TFS = 12  # suptitle size
LW, MS = 1.0, 4.5

# common clay of the final exam (F-9, F-10, F-11, F-13, F-14)
N, GAM, LAM, KAP = 3.25, 3.1, 0.2, 0.05


# ---------------------------------------------------------------- helpers
def new(ncols=1, w=None, h=8.0, tlines=1, lrows=1):
    """Figure of w x h cm. Top band: tlines of title + lrows of shared legend."""
    if w is None:
        w = 16.0 if ncols == 2 else 9.0
    fig, axs = plt.subplots(1, ncols, figsize=(S.width_in(w), S.width_in(h)), layout="constrained")
    top_cm = 0.2 + 0.52 * tlines + 0.48 * lrows + 0.1
    fig.get_layout_engine().set(w_pad=0.04, h_pad=0.04, wspace=0.06, rect=(0, 0, 1, 1 - top_cm / h))
    fig._h_cm, fig._tlines = h, tlines
    for ax in np.atleast_1d(axs):
        S.frame(ax)
    return fig, axs


def title(fig, s):
    fig.text(0.5, 1 - 0.15 / fig._h_cm, s, ha="center", va="top", fontsize=TFS, linespacing=1.15)


def panel(ax, s):
    ax.set_title(s, loc="left", fontsize=10, pad=4)


def top_legend(fig, handles, ncol):
    y = 1 - (0.2 + 0.52 * fig._tlines) / fig._h_cm
    fig.legend(handles=handles, loc="upper center", bbox_to_anchor=(0.5, y), ncols=ncol, frameon=False,
               handlelength=2.2, columnspacing=1.4, borderaxespad=0.0, borderpad=0.0,
               labelspacing=0.25)


def h_line(color, ls="-", label="", marker=None, mfc=None):
    return Line2D([], [], color=color, ls=ls, lw=LW, marker=marker, ms=MS,
                  mfc=mfc if mfc is not None else color, mec=color, label=label)


def plain_log(ax, axis="x"):
    fmt = FuncFormatter(lambda v, _: f"{v:g}")
    if axis in ("x", "both"):
        ax.xaxis.set_major_formatter(fmt)
        ax.xaxis.set_minor_formatter(NullFormatter())
    if axis in ("y", "both"):
        ax.yaxis.set_major_formatter(fmt)
        ax.yaxis.set_minor_formatter(NullFormatter())


def no_ticks(ax):
    ax.set_xticks([])
    ax.set_yticks([])


def arrow(ax, p0, p1, color=K, lw=LW, style="-|>", ms=8):
    ax.add_patch(FancyArrowPatch(p0, p1, arrowstyle=style, mutation_scale=ms, color=color,
                                 lw=lw, shrinkA=0, shrinkB=0))


def save(fig, name):
    fig.savefig(os.path.join(OUT, name + ".svg"), facecolor="white", metadata={"Date": None})
    if PNG:
        fig.savefig(os.path.join(PNG, name + ".png"), facecolor="white", dpi=200)
    plt.close(fig)


def ln(x):
    return np.log(x)


# ---------------------------------------------------------------- numbers
def numbers():
    n = {}
    # F-2
    n["f2_rate"] = 7 / 72
    n["f2_fac"] = 1 + 0.1 * np.log10(7 / 72)
    # F-4
    n["f4_mu_formula"] = 1.7 - 0.54 * np.log10(40)
    # F-6
    sv0 = np.array([252, 420, 672, 210, 105, 70.0])
    svm = np.array([252, 420, 672, 420, 420, 420.0])
    su = np.array([77.0, 140, 210, 126, 105, 98])
    ocr = svm / sv0
    y = su / sv0
    m, logS = np.polyfit(np.log10(ocr), np.log10(y), 1)
    n["f6_ocr"], n["f6_ratio"] = ocr, y
    n["f6_S"], n["f6_m"] = 10 ** logS, m
    n["f6_su2"] = 100 * 10 ** logS * 2 ** m
    n["f6_su3"] = 100 * 10 ** logS * 3 ** m
    # F-7 (MIT p, q)
    sol = (0.5 * 75 - 25) / (0.5 + 0.25)  # 25 + x/2 = 0.5(75 - x/2)
    n["f7_x"] = sol
    n["f7_su"] = 25 + sol / 2
    # F-9
    pf = 200 * 3 / (3 - 1.0)
    n["f9_pf"] = pf
    n["f9_vf"] = GAM - LAM * ln(pf)
    n["f9_v0"] = N - LAM * ln(200)
    n["f9_pef"] = np.exp((N - n["f9_vf"]) / LAM)
    n["f9_ratio"] = np.exp((GAM - N) / LAM)
    # F-10
    v0 = N - LAM * ln(200) + KAP * ln(200 / 10)
    pf = np.exp((GAM - v0) / LAM)
    n["f10_v0"], n["f10_pf"] = v0, pf
    n["f10_su"] = pf / 2
    n["f10_uf"] = (10 + pf / 3) - pf
    n["f10_pe"] = np.exp((N - v0) / LAM)
    n["f10_hv_c"] = (1 - 0.6) * pf
    n["f10_qhv"] = 0.6 * 10 + n["f10_hv_c"]
    # F-11
    n["f11_S"] = 0.5 * np.exp((GAM - N) / LAM)
    n["f11_m"] = 1 - KAP / LAM
    # F-12
    vl = 1.5 + 0.05 * ln(10)
    eta = 0.6 + (1.2 - 0.6) * np.exp((1.65 - vl) / 0.05)
    pfs = 30 / (3 - eta)
    n["f12_vl"], n["f12_eta"], n["f12_pf"], n["f12_qf"] = vl, eta, pfs, 3 * (pfs - 10)
    n["f12_phi"] = np.degrees(np.arcsin(3 * eta / (6 + eta)))
    n["f12_phicv"] = np.degrees(np.arcsin(3 * 1.2 / 7.2))
    # F-13 (M = 1)
    v0 = N - LAM * ln(200)
    n["f13_v0"] = v0
    dv = -LAM * (10 / 3) / 200 - (LAM - KAP) * 10 / (1.0 * 200)
    n["f13_dev"] = -dv / v0
    n["f13_deve"] = KAP * (10 / 3) / (v0 * 200)
    pu = solve(lambda p: N - LAM * ln(p) - (LAM - KAP) * 10 / (1.0 * p) - v0, 150, 200)
    n["f13_pu"] = pu
    n["f13_du"] = 200 + 10 / 3 - pu
    # F-14
    v0 = N - LAM * ln(200) + KAP * ln(20)
    n["f14_v0"] = v0
    n["f14_qy1"] = 10 * 1.0 / (LAM - KAP) * (N - v0 - LAM * ln(10))
    n["f14_qy09"] = 10 * 0.9 / (LAM - KAP) * (N - v0 - LAM * ln(10))
    qn = n["f14_qy09"] + 5
    sbs = lambda p: 0.9 * p / (LAM - KAP) * (N - v0 - LAM * ln(p)) - qn
    n["f14_p1"] = solve(sbs, 10, 30)
    n["f14_p2"] = solve(sbs, 40, 100)
    n["f14_u"] = 10 + qn / 3 - n["f14_p1"]
    # F-15
    eta0 = 3 * (1 - 0.5) / (1 + 2 * 0.5)
    M20 = 6 * np.sin(np.radians(30)) / (3 - np.sin(np.radians(30)))
    n["f15_eta0"], n["f15_M20"] = eta0, M20
    n["f15_NK21"] = 3.25 - (LAM - KAP) * eta0 / 1.0
    n["f15_NK20"] = 3.32 - (LAM - KAP) * eta0 / M20
    p0 = (200 + 2 * 100) / 3
    v0 = n["f15_NK20"] - LAM * ln(p0)
    pf = np.exp((3.17 - v0) / LAM)
    n["f15_p0"], n["f15_v0"], n["f15_pf"], n["f15_qf"] = p0, v0, pf, M20 * pf
    n["f15_su"] = M20 * pf / 2
    n["f15_uf"] = p0 + (M20 * pf - 100) / 3 - pf
    return n


def solve(f, a, b, it=200):
    fa = f(a)
    for _ in range(it):
        c = 0.5 * (a + b)
        fc = f(c)
        if np.sign(fc) == np.sign(fa):
            a, fa = c, fc
        else:
            b = c
    return 0.5 * (a + b)


NUM = numbers()


def check():
    for k, v in NUM.items():
        if np.ndim(v):
            print(f"{k:12s}", np.round(v, 4))
        else:
            print(f"{k:12s} {v:.4f}")


# ---------------------------------------------------------------- F-1
def r4(x):
    """Round half up to 4 decimals (3.22625 -> 3.2263, as on the page)."""
    return f"{x + 1e-9:.4f}"


def f01_aniso():
    fig, (a1, a2) = new(2, h=8.4)
    title(fig, "F-1  Strength anisotropy: su(PSC) > su(TC) > su(DSS) > su(PSE) > su(TE)")
    # (a) typical NC values (Ladd 1991, L6 p.8); PSC, PSE from the b-effect (L6 p.4)
    tc, dss, te = 0.32, (0.22 + 0.27) / 2, (0.13 + 0.25) / 2
    psc, pse = tc / (1 - 0.08), te / (1 - 0.18)
    xs = np.arange(5)
    a1.axvspan(-0.5, 1.5, color=L, lw=0)
    a1.axvspan(2.5, 4.5, color=L, lw=0)
    a1.errorbar([1, 2, 4], [tc, dss, te], yerr=[[0, dss - 0.22, te - 0.13], [0, 0.27 - dss, 0.25 - te]],
                fmt="o", color=K, mfc="white", ms=MS, lw=LW, capsize=2.5)
    a1.plot([0, 3], [psc, pse], "o", color=B, ms=MS, ls="none")
    for xi, yi, txt in [(0, psc, f"{psc:.2f}"), (1, tc, "0.32"), (3, pse, f"{pse:.2f}")]:
        a1.text(xi + 0.13, yi + 0.004, txt, fontsize=9, va="bottom")
    a1.text(2.17, dss, "0.22–\n0.27", fontsize=9, va="center")
    a1.text(3.83, te, "0.13–\n0.25", fontsize=9, ha="right", va="center")
    for xc, s_ in [(0.5, "compression"), (2, "simple shear"), (3.5, "extension")]:
        a1.text(xc, 0.425, s_, ha="center", va="top", fontsize=9)
    a1.set_xticks(xs, ["PSC", "TC", "DSS", "PSE", "TE"])
    a1.set_xlim(-0.5, 4.5)
    a1.set_ylim(0.1, 0.44)
    a1.set_ylabel("su / σ′vc  (NC clay)")
    a1.set_xlabel("Shear mode (ranked, largest first)")
    panel(a1, "(a) Typical su / σ′vc")
    # (b) MIT p'-q plane from the K0 state of F-7: TC vs TE effective paths
    p = np.linspace(0, 110, 50)
    a2.plot(p, 0.5 * p, color=K, lw=LW)
    a2.plot(p, -0.5 * p, color=K, lw=LW)
    a2.plot([0, 110], [0, 0], color=G, lw=0.6, ls=":")
    a2.plot([75, 66.67], [25, 33.33], color=B, lw=LW)
    t = np.linspace(0, 1, 40)
    pe = 75 - 31 * t - 4 * t ** 2
    qe = 25 - 47.5 * t + 0.5 * t ** 2
    a2.plot(pe, qe, color=R, lw=LW)
    a2.plot([75], [25], "o", color=K, mfc="white", ms=MS)
    a2.plot([66.67], [33.33], "o", color=B, ms=MS)
    a2.plot([pe[-1]], [qe[-1]], "o", color=R, ms=MS)
    a2.text(79, 25, "K0 state\n(75, 25)", fontsize=9, va="center")
    a2.text(64, 36, "TC: su = 33.3", fontsize=9, ha="right", va="bottom")
    a2.text(pe[-1] - 3, qe[-1] - 1, "TE: |q| small\n(schematic)", fontsize=9, ha="right", va="top")
    a2.text(108, 45, "Kf (C)", fontsize=9, ha="right", va="top")
    a2.text(108, -45, "Kf (E)", fontsize=9, ha="right", va="bottom")
    a2.text(61, -6, "TE: q first drops\nthrough 0; larger\nΔu, smaller p′f", fontsize=9, va="top")
    a2.set_xlim(0, 110)
    a2.set_ylim(-60, 60)
    a2.set_xlabel("p′ = (σ′v + σ′h)/2  (kPa)")
    a2.set_ylabel("q = (σ′v − σ′h)/2  (kPa)")
    panel(a2, "(b) ESP of TC and TE (MIT p′–q)")
    top_legend(fig, [h_line(K, "none", "Ladd (1991) range", "o", "white"),
                     h_line(B, "none", "from b-effect (8 %, 18 %)", "o"),
                     h_line(B, "-", "TC effective path"), h_line(R, "-", "TE effective path")], 4)
    save(fig, "f01_aniso")


def f01_embankment():
    fig, ax = new(1, w=16, h=6.6, lrows=0)
    title(fig, "F-1  Embankment slip surface crosses three shear modes (C, D, E)")
    ax.set_aspect("equal")
    ax.add_patch(Polygon([(-15, 0), (-15, 3), (-1, 3), (4, 0)], closed=True, fc=L, ec=K, lw=LW))
    ax.plot([-15, 15], [0, 0], color=K, lw=LW)
    xc, yc = 1.0, 7.0
    Rr = np.hypot(8 - xc, 0 - yc)
    th0 = np.arctan2(3 - yc, -np.sqrt(Rr ** 2 - (3 - yc) ** 2))
    th1 = np.arctan2(0 - yc, 8 - xc)
    th = np.linspace(th0, th1 + 2 * np.pi if th1 < th0 else th1, 200)
    ax.plot(xc + Rr * np.cos(th), yc + Rr * np.sin(th), color=R, lw=1.4)

    def elem(xe, ang, lab, ha, dx, dy):
        ye = yc - np.sqrt(Rr ** 2 - (xe - xc) ** 2)
        s_ = 0.45
        sq = np.array([[-s_, -s_], [s_, -s_], [s_, s_], [-s_, s_]])
        ax.add_patch(Polygon(sq + [xe, ye], closed=True, fc="white", ec=K, lw=0.8, zorder=4))
        d = np.array([np.sin(np.radians(ang)), np.cos(np.radians(ang))])
        for sg in (1, -1):
            tip = np.array([xe, ye]) + sg * d * (s_ + 0.05)
            arrow(ax, tip + sg * d * 1.1, tip, color=B, lw=1.0)
        ax.text(xe + dx, ye + dy, lab, ha=ha, va="top", fontsize=9)

    elem(-5.5, 0, "C (active)\nσ1f vertical, δ = 0°\nPSC (lab: TC)", "right", -1.0, -0.2)
    elem(1.0, 45, "D (base)\nδ ≈ 45°, DSS", "left", 0.5, -0.8)
    elem(6.6, 90, "E (passive)\nσ1f horizontal, δ = 90°\nPSE (lab: TE)", "left", 1.9, -0.25)
    ax.text(-12, 3.4, "Embankment", fontsize=9, va="bottom")
    ax.text(-14.6, -5.3, "Soft clay (plane strain)", fontsize=9, va="bottom")
    ax.text(9.0, 0.4, "slip surface", fontsize=9, va="bottom")
    ax.set_xlim(-15, 15)
    ax.set_ylim(-5.6, 5.0)
    no_ticks(ax)
    save(fig, "f01_embankment")


# ---------------------------------------------------------------- F-2
def f02_rate():
    fig, ax = new(1, w=9, h=8.8, tlines=2, lrows=0)
    title(fig, "F-2  Strain-rate rule:\n" + r"su / su(1 %/hr) = 1 + 0.1 log $\dot{\varepsilon}$")
    x = np.logspace(-2, 6, 100)
    ax.plot(x, 1 + 0.1 * np.log10(x), color=B, lw=LW)
    tests = [("CPT", 1e5), ("FV", 1e3), ("UU, UC\n(1 %/min)", 60), ("CU", 1.0)]
    for name, r in tests:
        yv = 1 + 0.1 * np.log10(r)
        ax.plot(r, yv, "o", color=B, ms=MS)
        ax.text(r * 1.6, yv - 0.02, name, fontsize=9, va="top", ha="left")
    rf, ff = NUM["f2_rate"], NUM["f2_fac"]
    ax.plot(rf, ff, "o", color=K, mfc="white", ms=MS)
    ax.plot([rf, rf], [0.7, ff], color=G, lw=0.6, ls=":")
    ax.plot([1e-2, rf], [ff, ff], color=G, lw=0.6, ls=":")
    ax.text(rf * 1.6, ff - 0.02, "field: 7 % in 3 days\n" + r"$\dot{\varepsilon}$" + f" = {rf:.3f} %/hr\n"
            f"factor = {ff:.3f}", fontsize=9, va="top")
    ax.text(2e-2, 1.53, "×10 in rate → +10 % su", fontsize=9, va="top")
    ax.set_xscale("log")
    ax.xaxis.set_major_locator(FixedLocator([1e-2, 1, 1e2, 1e4, 1e6]))
    ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: {1e-2: "0.01", 1: "1", 1e2: "100",
                                                             1e4: r"$10^4$", 1e6: r"$10^6$"}.get(v, "")))
    ax.xaxis.set_minor_formatter(NullFormatter())
    ax.set_xlim(1e-2, 1e6)
    ax.set_ylim(0.7, 1.6)
    ax.set_xlabel(r"Strain rate $\dot{\varepsilon}$ (%/hr), typical order")
    ax.set_ylabel("su / su(1 %/hr)")
    save(fig, "f02_rate")


# ---------------------------------------------------------------- F-3
def f03_recompression():
    fig, ax = new(1, w=9, h=8.8, tlines=2, lrows=0)
    title(fig, "F-3  Why CIUC and Recompression\n" + r"overestimate su ($w_f < w_N$)")
    e0, cc = 1.20, 0.50
    x = np.logspace(np.log10(0.6), np.log10(2.4), 50)
    ax.plot(x, e0 - cc * np.log10(x), color=K, lw=LW)
    xs = np.logspace(np.log10(0.08), 0, 60)
    t = np.clip(np.log10(xs / 0.08) / np.log10(1 / 0.08), 0, 1)
    er = 1.215 - 0.085 * t ** 2.2
    ax.plot([1, 0.08], [e0, 1.215], color=G, lw=LW, ls="--")
    ax.plot(xs, er, color=B, lw=LW)
    xc = np.logspace(0, np.log10(1.5), 20)
    ax.plot(xc, er[-1] - 0.45 * np.log10(xc), color=R, lw=LW)
    ax.plot([0.06, 3], [e0, e0], color=G, lw=0.6, ls=":")
    ax.plot(1, e0, "o", color=K, mfc="white", ms=MS)
    ax.plot(1, er[-1], "o", color=B, ms=MS)
    ec = er[-1] - 0.45 * np.log10(1.5)
    ax.plot(1.5, ec, "o", color=R, ms=MS)
    ax.plot(0.08, 1.215, "o", color=G, mfc="white", ms=MS)
    ax.text(1.12, e0 + 0.008, r"in situ, $w_N$", fontsize=9, va="bottom")
    ax.text(0.085, 1.228, "sampled\n(disturbed)", fontsize=9, va="bottom")
    ax.text(0.95, er[-1] - 0.012, "Recompression\nto σ′v0: " + r"$w_f < w_N$", fontsize=9,
            ha="right", va="top")
    ax.text(1.42, ec - 0.012, "CIUC, isotropic\nσ′c = σ′v0: " + r"$w_f \ll w_N$", fontsize=9,
            ha="right", va="top")
    ax.text(0.6, 1.278, "field VCL", fontsize=9, ha="right", va="top")
    ax.set_xscale("log")
    plain_log(ax)
    ax.xaxis.set_major_locator(FixedLocator([0.1, 0.3, 1, 3]))
    ax.set_xlim(0.06, 3)
    ax.set_ylim(0.93, 1.29)
    ax.set_yticks([])
    ax.set_xlabel("Mean effective stress p′ / p′0 (in situ)")
    ax.set_ylabel("Void ratio e (or water content w)")
    save(fig, "f03_recompression")


# ---------------------------------------------------------------- F-4
def f04_bjerrum():
    fig, ax = new(1, w=9, h=8.4)
    title(fig, "F-4  Bjerrum (1972) vane correction μ")
    pi = np.linspace(10, 120, 200)
    ax.plot(pi, 1.7 - 0.54 * np.log10(pi), color=B, lw=LW)
    mu_f = NUM["f4_mu_formula"]
    ax.plot([40, 40], [0.4, 0.85], color=G, lw=0.6, ls=":")
    ax.plot([0, 40], [0.85, 0.85], color=G, lw=0.6, ls=":")
    ax.plot(40, 0.85, "o", color=K, mfc="white", ms=MS)
    ax.plot(40, mu_f, "o", color=B, ms=MS)
    ax.text(44, 0.87, "chart: μ ≈ 0.85", fontsize=9, va="bottom")
    ax.text(44, mu_f - 0.01, f"formula: {mu_f:.3f}", fontsize=9, va="top")
    ax.text(116, 1.17, "PI = LL − PL = 40\n2021: su = 0.85 × 50 = 42.5 kPa\n2020: su = 0.85 × 30 = 25.5 kPa",
            fontsize=9, ha="right", va="top")
    ax.text(62, 0.62, "μ = 1.7 − 0.54 log PI", fontsize=9, va="top")
    ax.set_xlim(0, 120)
    ax.set_ylim(0.4, 1.2)
    ax.set_xlabel("Plasticity index PI (%)")
    ax.set_ylabel("Correction factor μ")
    top_legend(fig, [h_line(B, "-", "Bjerrum curve (approx.)"),
                     h_line(K, "none", "exam reading", "o", "white")], 2)
    save(fig, "f04_bjerrum")


# ---------------------------------------------------------------- F-5
def f05_shansep_path():
    fig, ax = new(1, w=9, h=8.8, tlines=2, lrows=0)
    title(fig, "F-5  SHANSEP: consolidate past σ′p,\nthen unload to the target OCR")
    ep, cc, cr = 1.10, 0.50, 0.06
    xv = np.logspace(0, np.log10(5), 40)
    ax.plot(xv, ep - cc * np.log10(xv), color=K, lw=LW)
    xd = np.logspace(-1.3, 0.25, 60)
    ed = 1.14 - 0.045 * np.log10(xd / 0.05) - 0.18 * np.clip(np.log10(xd / 0.6), 0, None) ** 1.5
    ax.plot(xd, ed, color=G, lw=LW, ls="--")
    xm = np.array([1.5, 2.5, 4.0])
    em = ep - cc * np.log10(xm)
    ax.plot(xm, em, "o", color=B, ms=MS)
    for xi, ocr in [(4.0, 2), (4.0, 4)]:
        xu = np.logspace(np.log10(xi / ocr), np.log10(xi), 20)
        eu = ep - cc * np.log10(xi) + cr * np.log10(xi / xu)
        ax.plot(xu, eu, color=R, lw=LW)
        ax.plot(xu[0], eu[0], "o", color=R, ms=MS)
        ax.text(xu[0], eu[0] - 0.018, f"OCR = {ocr}", fontsize=9, ha="center", va="top")
    ax.plot(0.7, ep + cr * np.log10(1 / 0.7), "o", color=K, mfc="white", ms=MS)
    ax.text(0.62, ep + cr * np.log10(1 / 0.7) + 0.006, "in situ", fontsize=9, ha="right", va="bottom")
    ax.text(0.06, 1.035, "disturbed sample\n(lab curve)", fontsize=9, va="top")
    ax.text(1.25, 1.12, "σ′vm = 1.5, 2.5, 4 σ′p\n(NC, disturbance erased)", fontsize=9, va="bottom")
    ax.text(3.6, 0.73, "VCL", fontsize=9, ha="right", va="bottom")
    ax.plot([1, 1], [0.86, 1.2], color=G, lw=0.6, ls=":")
    ax.text(0.95, 1.2, "σ′p", fontsize=9, ha="right", va="top")
    ax.set_xscale("log")
    plain_log(ax)
    ax.xaxis.set_major_locator(FixedLocator([0.1, 0.3, 1, 3]))
    ax.set_xlim(0.05, 6)
    ax.set_ylim(0.70, 1.25)
    ax.set_yticks([])
    ax.set_xlabel("σ′v / σ′p (log scale)")
    ax.set_ylabel("Void ratio e")
    save(fig, "f05_shansep_path")


# ---------------------------------------------------------------- F-6
def f06_shansep_fit():
    fig, (a1, a2) = new(2, h=8.4)
    Sv, m = NUM["f6_S"], NUM["f6_m"]
    title(fig, f"F-6  SHANSEP fit of the CK0UC table: S = {Sv:.2f}, m = {m:.2f}")
    s_nc = np.array([252, 420, 672.0])
    su_nc = np.array([77.0, 140, 210])
    x = np.linspace(0, 750, 10)
    a1.plot(x, Sv * x, color=B, lw=LW)
    a1.plot(s_nc, su_nc, "o", color=K, mfc="white", ms=MS, ls="none")
    a1.text(270, 71, f"HS-1  {77 / 252:.3f}", fontsize=9, va="top")
    a1.text(438, 134, f"RS-3  {140 / 420:.3f}", fontsize=9, va="top")
    a1.text(650, 216, f"HF-2  {210 / 672:.3f}", fontsize=9, ha="right", va="bottom")
    a1.text(740, 12, f"OCR = 1: su / σ′vc ≈ constant\nfit: su = {Sv:.3f} σ′vc", fontsize=9,
            ha="right", va="bottom")
    a1.set_xlim(0, 750)
    a1.set_ylim(0, 250)
    a1.set_xlabel("σ′vc = σ′vm (kPa)")
    a1.set_ylabel("su (kPa)")
    panel(a1, "(a) NC tests: normalized behaviour")
    ocr, y = NUM["f6_ocr"], NUM["f6_ratio"]
    xo = np.logspace(0, np.log10(8), 40)
    a2.plot(xo, Sv * xo ** m, color=B, lw=LW)
    a2.plot(ocr, y, "o", color=K, mfc="white", ms=MS, ls="none")
    for o, nm in [(2, "OCR 2: su = %.1f kPa" % NUM["f6_su2"]), (3, "OCR 3: su = %.1f kPa" % NUM["f6_su3"])]:
        yv = Sv * o ** m
        a2.plot(o, yv, "s", color=B, ms=MS)
        a2.text(o * 1.08, yv * 0.93, nm, fontsize=9, va="top")
    a2.text(8.5, 0.215, "(σ′v0 = 100 kPa)", fontsize=9, ha="right", va="bottom")
    a2.set_xscale("log")
    a2.set_yscale("log")
    a2.xaxis.set_major_locator(FixedLocator([1, 2, 4, 6, 8]))
    a2.yaxis.set_major_locator(FixedLocator([0.2, 0.3, 0.5, 1, 2]))
    plain_log(a2, "both")
    a2.set_xlim(0.9, 9)
    a2.set_ylim(0.2, 2.2)
    a2.set_xlabel("OCR = σ′vm / σ′v0")
    a2.set_ylabel("su / σ′v0")
    panel(a2, "(b) log–log fit, all six tests")
    top_legend(fig, [h_line(K, "none", "exam table", "o", "white"),
                     h_line(B, "-", "least-squares fit"),
                     h_line(B, "none", "prediction", "s")], 3)
    save(fig, "f06_shansep_fit")


# ---------------------------------------------------------------- F-7
def f07_mit_path():
    fig, ax = new(1, w=9, h=9.4, tlines=2, lrows=2)
    title(fig, "F-7  CK0UC with Af = 1:\nsu = qf = 33.33 kPa")
    p = np.linspace(0, 110, 20)
    ax.plot(p, 0.5 * p, color=K, lw=LW)
    ax.plot(p, p / 3, color=G, lw=LW, ls="--")
    x = NUM["f7_x"]
    pf, qf = 75 - x / 2, 25 + x / 2
    ax.plot([75, 75 + x / 2], [25, qf], color=R, lw=LW, ls="--")
    ax.plot([75, pf], [25, qf], color=B, lw=LW)
    ax.plot(75, 25, "o", color=K, mfc="white", ms=MS)
    ax.plot(pf, qf, "o", color=B, ms=MS)
    ax.plot(75 + x / 2, qf, "o", color=R, ms=MS)
    arrow(ax, (pf + 1.5, qf), (75 + x / 2 - 1.5, qf), color=K, style="<|-|>", ms=7)
    ax.text(75 + x / 2 + 2.5, qf, f"Δuf = {x:.2f}", fontsize=9, va="center")
    ax.text(pf - 3, qf + 1, f"({pf:.2f}, {qf:.2f})", fontsize=9, ha="right", va="bottom")
    ax.text(79, 22, "K0 state (75, 25)", fontsize=9, va="top")
    ax.set_xlim(0, 110)
    ax.set_ylim(0, 60)
    ax.set_xlabel("p′ = (σ′v + σ′h)/2  (kPa)")
    ax.set_ylabel("q = (σ′v − σ′h)/2  (kPa)")
    top_legend(fig, [h_line(K, "-", "Kf: tan α = sin φ′ = 0.5"), h_line(G, "--", "K0 line"),
                     h_line(B, "-", "ESP (slope −1)"), h_line(R, "--", "TSP (45°)")], 2)
    save(fig, "f07_mit_path")


# ---------------------------------------------------------------- F-8
def f08_cam_params():
    fig, (a1, a2) = new(2, h=8.4)
    title(fig, "F-8  Reading Cam-clay parameters from TC test plots")
    M, lam, Nn, Gg = 0.9, 0.086, 2.096, 2.056
    kap = lam - (Nn - Gg)
    p = np.linspace(0, 600, 20)
    a1.plot(p, M * p, color=B, lw=LW)
    a1.plot([100, 100], [0, 90], color=G, lw=0.6, ls=":")
    a1.plot([0, 100], [90, 90], color=G, lw=0.6, ls=":")
    a1.plot(100, 90, "o", color=K, mfc="white", ms=MS)
    a1.text(108, 84, "read (100, 90)\nM = 90 / 100 = 0.9", fontsize=9, va="top")
    a1.text(430, 340, "CSL, slope M", fontsize=9, va="top")
    a1.set_xlim(0, 600)
    a1.set_ylim(0, 560)
    a1.set_xlabel("p′ (kPa)")
    a1.set_ylabel("q′ (kPa)")
    panel(a1, "(a) q′–p′: slope of CSL = M")
    pp = np.logspace(0, 3, 50)
    a2.plot(pp, Nn - lam * ln(pp), color=K, lw=LW)
    a2.plot(pp, Gg - lam * ln(pp), color=B, lw=LW)
    ps = np.logspace(np.log10(150), np.log10(400), 20)
    a2.plot(ps, Nn - lam * ln(400) + kap * ln(400 / ps), color=R, lw=LW)
    for pr, vr in [(100, Nn - lam * ln(100)), (400, Nn - lam * ln(400)), (100, Gg - lam * ln(100))]:
        a2.plot(pr, vr, "o", color=K, mfc="white", ms=MS)
    a2.plot([1, 1], [Nn, Gg], "o", color=K, ms=MS, ls="none", clip_on=False, zorder=5)
    a2.text(110, 1.715, "1.70", fontsize=9, va="bottom")
    a2.text(420, 1.592, "1.58", fontsize=9, va="bottom")
    a2.text(90, 1.645, "1.66", fontsize=9, ha="right", va="top")
    a2.text(1.3, 1.37, f"at p′ = 1: N = {Nn:.3f}, Γ = {Gg:.3f}\nλ = 0.12 / ln 4 = {lam:.3f}\n"
            f"κ = λ − (N − Γ) = {kap:.3f}", fontsize=9, va="bottom")
    a2.set_xscale("log")
    plain_log(a2)
    a2.set_xlim(1, 1000)
    a2.set_ylim(1.35, 2.15)
    a2.set_xlabel("p′ (kPa, log scale)")
    a2.set_ylabel("Specific volume v")
    panel(a2, "(b) v–ln p′: λ, N, Γ, κ")
    top_legend(fig, [h_line(K, "-", "NCL"), h_line(B, "-", "CSL"), h_line(R, "-", "swelling line (κ)"),
                     h_line(K, "none", "read point", "o", "white")], 4)
    save(fig, "f08_cam_params")


# ---------------------------------------------------------------- F-9
def f09_cidc():
    fig, (a1, a2) = new(2, h=8.4)
    title(fig, "F-9  CIDC on NC clay, p′0 = 200 kPa (N = 3.25, Γ = 3.1, λ = 0.2, M = 1)")
    M = 1.0
    pf = NUM["f9_pf"]
    p = np.linspace(0, 350, 20)
    a1.plot(p, M * p, color=K, lw=LW)
    py = np.linspace(1, 200, 200)
    a1.plot(py, M * py * ln(200 / py), color=G, lw=LW, ls="--")
    a1.plot([200, pf], [0, M * pf], color=B, lw=LW)
    a1.plot(200, 0, "o", color=K, mfc="white", ms=MS, clip_on=False, zorder=5)
    a1.plot(pf, M * pf, "o", color=B, ms=MS)
    a1.text(pf - 8, M * pf + 4, "(300, 300)", fontsize=9, ha="right", va="bottom")
    a1.text(262, 120, "slope 3", fontsize=9, va="center")
    a1.text(205, 232, "CSL q = Mp′", fontsize=9, ha="right", va="bottom")
    a1.set_xlim(0, 350)
    a1.set_ylim(0, 350)
    a1.set_xlabel("p′ (kPa)")
    a1.set_ylabel("q (kPa)")
    panel(a1, "(a) p′–q plane")
    pp = np.logspace(np.log10(100), np.log10(900), 50)
    a2.plot(pp, N - LAM * ln(pp), color=K, lw=LW)
    a2.plot(pp, GAM - LAM * ln(pp), color=K, lw=LW, ls="--")
    pd = np.linspace(200, pf, 60)
    qd = 3 * (pd - 200)
    vd = N - LAM * ln(pd) - (LAM - KAP) * qd / (M * pd)
    a2.plot(pd, vd, color=B, lw=LW)
    v0, vf, pef = NUM["f9_v0"], NUM["f9_vf"], NUM["f9_pef"]
    a2.plot(200, v0, "o", color=K, mfc="white", ms=MS)
    a2.plot(pf, vf, "o", color=B, ms=MS)
    a2.plot([pf, pef], [vf, vf], color=G, lw=0.6, ls=":")
    a2.plot(pef, vf, "o", color=G, mfc="white", ms=MS)
    a2.text(212, v0 + 0.012, f"v0 = {v0:.4f}", fontsize=9, va="bottom")
    a2.text(280, vf - 0.014, f"vf = {vf:.3f}", fontsize=9, ha="right", va="top")
    a2.text(620, vf - 0.01, f"p′e,f = {pef:.1f}", fontsize=9, ha="right", va="top")
    a2.text(880, 1.957, "NCL", fontsize=9, ha="right", va="bottom")
    a2.text(880, 1.812, "CSL", fontsize=9, ha="right", va="bottom")
    a2.set_xscale("log")
    plain_log(a2)
    a2.xaxis.set_major_locator(FixedLocator([100, 200, 300, 500, 900]))
    a2.set_xlim(100, 900)
    a2.set_ylim(1.75, 2.40)
    a2.set_xlabel("p′ (kPa, log scale)")
    a2.set_ylabel("Specific volume v")
    panel(a2, "(b) v–ln p′ plane")
    top_legend(fig, [h_line(K, "-", "NCL, CSL (dashed)"), h_line(G, "--", "yield curve, p′0 = 200"),
                     h_line(B, "-", "drained path (Cam-clay)")], 3)
    save(fig, "f09_cidc")


def f09_normalized():
    fig, ax = new(1, w=9, h=9.6, tlines=2, lrows=2)
    title(fig, "F-9, F-10  Normalized plane:\nNC drained vs OC undrained path")
    M, h = 1.0, 0.6
    r = NUM["f9_ratio"]
    x = np.linspace(r, 1, 100)
    y = M * LAM / (LAM - KAP) * x * ln(1 / x)
    ax.plot(x, y, color=B, lw=LW)
    xh = np.linspace(0, r, 20)
    xt = (M - h) * r / (3 - h)
    ax.plot([xt, r], [h * xt + (M - h) * r, M * r], color=G, lw=LW)
    ax.plot([0, xt], [0, 3 * xt], color=G, lw=LW, ls="--")
    x0 = 10 / NUM["f10_pe"]
    yh = h * x0 + (M - h) * r
    ax.plot([x0, x0, r], [0, yh, M * r], color=R, lw=LW)
    ax.plot(1, 0, "o", color=K, mfc="white", ms=MS, clip_on=False, zorder=5)
    ax.plot(r, M * r, "o", color=K, ms=MS)
    ax.plot(x0, 0, "o", color=R, mfc="white", ms=MS, clip_on=False, zorder=5)
    ax.plot(x0, yh, "o", color=R, ms=MS)
    ax.text(0.98, 0.02, "NCL (1, 0)", fontsize=9, ha="right", va="bottom")
    ax.text(r + 0.03, M * r + 0.005, f"CSL ({r:.3f}, {r:.3f})", fontsize=9, va="bottom")
    ax.text(x0 + 0.02, 0.03, f"F-10 start\n({x0:.3f}, 0)", fontsize=9, va="bottom")
    ax.text(x0 + 0.02, yh - 0.03, f"Hvorslev hit\n({x0:.3f}, {yh:.3f})", fontsize=9, va="top")
    ax.text(0.2, 0.42, "Hvorslev surface", fontsize=9, ha="center", va="bottom")
    ax.text(0.80, 0.33, "Roscoe surface", fontsize=9, va="bottom")
    ax.set_xlim(0, 1.05)
    ax.set_ylim(0, 0.6)
    ax.set_xlabel("p′ / p′e")
    ax.set_ylabel("q / p′e")
    top_legend(fig, [h_line(B, "-", "F-9 NC (drained = undrained)"),
                     h_line(R, "-", "F-10 OCR = 20, undrained"),
                     h_line(G, "-", "Hvorslev"), h_line(G, "--", "no-tension q = 3p′")], 2)
    save(fig, "f09_normalized")


# ---------------------------------------------------------------- F-10
def f10_cssm_oc():
    fig, (a1, a2) = new(2, h=8.4)
    title(fig, "F-10  CIUC on OC clay, p′m = 200 → p′0 = 10 kPa (h = 0.6, M = 1)")
    M, h = 1.0, 0.6
    pf, uf, v0, pe = NUM["f10_pf"], NUM["f10_uf"], NUM["f10_v0"], NUM["f10_pe"]
    c, qh = NUM["f10_hv_c"], NUM["f10_qhv"]
    p = np.linspace(0, 60, 10)
    a1.plot(p, M * p, color=K, lw=LW)
    pt = c / (3 - h)
    ph = np.linspace(pt, pf, 20)
    a1.plot(ph, h * ph + c, color=G, lw=LW)
    a1.plot([0, pt], [0, 3 * pt], color=G, lw=LW, ls="--")
    a1.plot([10, 10, pf], [0, qh, M * pf], color=B, lw=LW)
    a1.plot([10, 10 + pf / 3], [0, pf], color=R, lw=LW, ls="--")
    a1.plot(10, 0, "o", color=K, mfc="white", ms=MS, clip_on=False, zorder=5)
    a1.plot(10, qh, "o", color=B, ms=MS)
    a1.plot(pf, M * pf, "o", color=B, ms=MS)
    a1.plot(10 + pf / 3, pf, "o", color=R, ms=MS)
    arrow(a1, (10 + pf / 3 + 0.6, pf + 3), (pf - 0.6, pf + 3), color=K, style="<|-|>", ms=7)
    a1.text((10 + pf / 3 + pf) / 2, pf + 4, f"uf = {uf:.2f}".replace("-", "−"), fontsize=9, ha="center", va="bottom")
    a1.text(59, 1, f"Hvorslev hit: (10, {qh:.2f})\nfailure: ({pf:.2f}, {pf:.2f})\n"
            f"su = qf/2 = {pf / 2:.2f} kPa\nuf = p − p′ = −{-uf:.2f} kPa", fontsize=9, ha="right", va="bottom")
    a1.set_xlim(0, 60)
    a1.set_ylim(0, 60)
    a1.set_xlabel("p′, p (kPa)")
    a1.set_ylabel("q (kPa)")
    panel(a1, "(a) p′–q plane")
    pp = np.logspace(np.log10(5), np.log10(300), 50)
    a2.plot(pp, N - LAM * ln(pp), color=K, lw=LW)
    a2.plot(pp, GAM - LAM * ln(pp), color=K, lw=LW, ls="--")
    psw = np.logspace(1, np.log10(200), 30)
    a2.plot(psw, N - LAM * ln(200) + KAP * ln(200 / psw), color=G, lw=LW)
    a2.plot([10, pf], [v0, v0], color=B, lw=LW)
    a2.plot([pf, pe], [v0, v0], color=G, lw=0.6, ls=":")
    a2.plot(200, N - LAM * ln(200), "o", color=K, mfc="white", ms=MS)
    a2.plot(10, v0, "o", color=K, mfc="white", ms=MS)
    a2.plot(pf, v0, "o", color=B, ms=MS)
    a2.plot(pe, v0, "o", color=G, mfc="white", ms=MS)
    a2.text(290, 3.03, f"v0 = {v0:.4f} (200 → 10, κ = 0.05)\nundrained: p′f = {pf:.2f} on CSL\n"
            f"p′e = {pe:.2f} (NCL at v0)", fontsize=9, ha="right", va="top")
    a2.text(5.6, 2.95, "NCL", fontsize=9, va="bottom")
    a2.text(5.6, 2.62, "CSL", fontsize=9, va="top")
    a2.set_xscale("log")
    plain_log(a2)
    a2.xaxis.set_major_locator(FixedLocator([5, 10, 20, 50, 100, 200]))
    a2.set_xlim(5, 300)
    a2.set_ylim(1.95, 3.05)
    a2.set_xlabel("p′ (kPa, log scale)")
    a2.set_ylabel("Specific volume v")
    panel(a2, "(b) v–ln p′ plane")
    top_legend(fig, [h_line(K, "-", "CSL, NCL"), h_line(G, "-", "Hvorslev, swelling"),
                     h_line(B, "-", "ESP (undrained)"), h_line(R, "--", "TSP (slope 3)")], 4)
    save(fig, "f10_cssm_oc")


# ---------------------------------------------------------------- F-11
def f11_cssm_shansep():
    fig, ax = new(1, w=9, h=9.0, tlines=2, lrows=1)
    Sv, m = NUM["f11_S"], NUM["f11_m"]
    title(fig, f"F-11  SHANSEP from CSSM:\nS = {Sv:.3f}, m = {m:.2f}")
    xo = np.logspace(0, np.log10(20), 40)
    ax.plot(xo, Sv * xo ** m, color=B, lw=LW)
    ax.plot(xo, NUM["f6_S"] * xo ** NUM["f6_m"], color=G, lw=LW, ls="--")
    oc = np.array([1, 2, 4, 8, 16.0])
    v0 = N - LAM * ln(oc) + KAP * ln(oc)  # p'0 = 1, p'm = OCR
    pf = np.exp((GAM - v0) / LAM)
    ax.plot(oc, pf / 2, "o", color=K, mfc="white", ms=MS, ls="none")
    ax.text(1.08, Sv * 0.97, r"$S = 0.5\,e^{-0.75}$" + f" = {Sv:.3f}", fontsize=9, va="top")
    ax.text(5, Sv * 5 ** m * 0.85, f"slope m = 1 − κ/λ = {m:.2f}", fontsize=9, va="top")
    ax.set_xscale("log")
    ax.set_yscale("log")
    ax.xaxis.set_major_locator(FixedLocator([1, 2, 5, 10, 20]))
    ax.yaxis.set_major_locator(FixedLocator([0.2, 0.5, 1, 2, 3]))
    plain_log(ax, "both")
    ax.set_xlim(0.9, 22)
    ax.set_ylim(0.18, 3.5)
    ax.set_xlabel("OCR = p′m / p′0")
    ax.set_ylabel("su / p′0")
    top_legend(fig, [h_line(B, "-", r"$S\cdot\mathrm{OCR}^m$"),
                     h_line(K, "none", "CSSM check", "o", "white"),
                     h_line(G, "--", "F-6 lab fit")], 3)
    save(fig, "f11_cssm_shansep")


# ---------------------------------------------------------------- F-12
def f12_sand():
    fig, (a1, a2) = new(2, h=8.4, lrows=2)
    title(fig, "F-12  Dense sand, CIDC from p′0 = 10 kPa (Γ = 1.65, λ = 0.05, h = 0.6, M = 1.2)")
    M = 1.2
    vl, eta, pf, qf = NUM["f12_vl"], NUM["f12_eta"], NUM["f12_pf"], NUM["f12_qf"]
    p = np.linspace(0, 40, 10)
    a1.plot(p, M * p, color=K, lw=LW)
    a1.plot(p, eta * p, color=R, lw=LW)
    pc = 10 / (1 - M / 3)
    a1.plot([10, pf], [0, qf], color=B, lw=LW)
    a1.plot(10, 0, "o", color=K, mfc="white", ms=MS, clip_on=False, zorder=5)
    a1.plot(pf, qf, "o", color=B, ms=MS)
    a1.plot(pc, M * pc, "o", color=G, mfc="white", ms=MS)
    a1.text(24, 47, f"peak ({pf:.1f}, {qf:.1f})", fontsize=9, ha="right", va="bottom")
    a1.text(pc + 1.2, M * pc - 1.5, f"ultimate CS\n({pc:.1f}, {M * pc:.0f})", fontsize=9, va="top")
    a1.text(24, 2, "drained path\np′ = 10 + q/3", fontsize=9, va="bottom")
    a1.set_xlim(0, 40)
    a1.set_ylim(0, 60)
    a1.set_xlabel("p′ (kPa)")
    a1.set_ylabel("q (kPa)")
    panel(a1, "(a) p′–q plane")
    pp = np.logspace(0, np.log10(300), 50)
    a2.plot(pp, 1.65 - 0.05 * ln(pp), color=K, lw=LW)
    pl = np.logspace(0, 1, 20)
    a2.plot(pl, 1.5 + 0.05 * ln(10 / pl), color=R, lw=LW, ls="--")
    a2.plot(10, 1.5, "o", color=B, ms=MS)
    a2.plot(1, vl, "o", color=R, ms=MS, clip_on=False, zorder=5)
    a2.plot(1, 1.65, "o", color=K, ms=MS, clip_on=False, zorder=5)
    a2.text(9, 1.49, "after swell\n(10, 1.50)", fontsize=9, ha="right", va="top")
    a2.text(290, 1.69, f"at p′ = 1:  Γ = 1.65 (CSL)\nvλ = {vl:.4f} (state)\nvλ < Γ → dry side, dilatant",
            fontsize=9, ha="right", va="top")
    a2.set_xscale("log")
    plain_log(a2)
    a2.set_xlim(1, 300)
    a2.set_ylim(1.35, 1.70)
    a2.set_xlabel("p′ (kPa, log scale)")
    a2.set_ylabel("Specific volume v")
    panel(a2, "(b) v–ln p′: vλ vs Γ")
    top_legend(fig, [h_line(K, "-", "CSL, q/p′ = M = 1.2"), h_line(R, "-", f"Hvorslev peak, q/p′ = {eta:.3f}"),
                     h_line(B, "-", "drained path, state"),
                     h_line(R, "--", "slope −λ through the state"),
                     h_line(G, "none", "ultimate critical state", "o", "white")], 3)
    save(fig, "f12_sand")


# ---------------------------------------------------------------- F-13
def f13_flow_rule():
    fig, (a1, a2) = new(2, h=8.6, lrows=2)
    title(fig, "F-13  Cam-clay flow rule: plastic strain increment normal to the yield curve")
    M = 1.0
    p = np.linspace(0, 230, 10)
    a1.plot(p, M * p, color=K, lw=LW)
    py = np.linspace(1, 200, 300)
    a1.plot(py, M * py * ln(200 / py), color=B, lw=LW)
    a1.set_aspect("equal")
    labs = {30.0: (r"$\eta > M$" + "\n" + r"$\delta\varepsilon_v^p < 0$", "left"),
            200 / np.e: (r"$\eta = M$" + "\n" + r"$\delta\varepsilon_v^p = 0$", "center"),
            150.0: (r"$\eta < M$" + "\n" + r"$\delta\varepsilon_v^p > 0$", "left")}
    for pp, (lab, ha) in labs.items():
        qq = M * pp * ln(200 / pp)
        eta = qq / pp
        d = np.array([M - eta, 1.0])
        d = d / np.hypot(*d) * 32
        arrow(a1, (pp, qq), (pp + d[0], qq + d[1]), color=R, lw=1.0)
        a1.plot(pp, qq, "o", color=B, ms=MS)
        tx = pp + d[0] + (0 if ha == "center" else (-5 if pp < 50 else 3))
        a1.text(max(tx, 2), qq + d[1] + 4, lab, fontsize=9, ha=ha, va="bottom")
    a1.text(205, 6, "200", fontsize=9, va="bottom")
    a1.text(185, 172, "CSL", fontsize=9, ha="right", va="bottom")
    a1.set_xlim(0, 230)
    a1.set_ylim(0, 190)
    a1.set_xlabel("p′ (kPa)  and  " + r"$\delta\varepsilon_v^p$")
    a1.set_ylabel("q (kPa)  and  " + r"$\delta\varepsilon_s^p$")
    panel(a1, "(a) yield curve, p′0 = 200, M = 1")
    # (b) zoom on F-13 a, b, c
    v0 = NUM["f13_v0"]
    pu = NUM["f13_pu"]
    pyz = np.linspace(180, 200, 200)
    a2.plot(pyz, M * pyz * ln(200 / pyz), color=G, lw=LW, ls="--")
    p1, q1 = 200 + 10 / 3, 10.0
    p0n = p1 * np.exp(q1 / (M * p1))
    pyz2 = np.linspace(180, p0n, 200)
    a2.plot(pyz2, M * pyz2 * ln(p0n / pyz2), color=B, lw=LW, ls="--")
    a2.plot([200, p1], [0, q1], color=B, lw=LW)
    pc = np.linspace(pu, 200, 60)
    qc = M * pc / (LAM - KAP) * (N - v0 - LAM * ln(pc))
    a2.plot(pc, qc, color=R, lw=LW)
    a2.plot(200, 0, "o", color=K, mfc="white", ms=MS, clip_on=False, zorder=5)
    a2.plot(p1, q1, "o", color=B, ms=MS)
    a2.plot(pu, 10, "o", color=R, ms=MS)
    eta = q1 / p1
    d = np.array([M - eta, 1.0])
    d = d / np.hypot(*d) * 3.0
    arrow(a2, (p1, q1), (p1 + d[0], q1 + d[1]), color=R, lw=1.0)
    a2.text(217.5, 14.6, f"a: ({p1:.2f}, 10)\n" + r"$\Delta\varepsilon_v$" + f" = {NUM['f13_dev']:.5f}",
            fontsize=9, ha="right", va="top")
    a2.text(184.6, 9.5, f"c: undrained\n({pu:.2f}, 10)", fontsize=9, va="top")
    arrow(a2, (pu + 0.3, 11.6), (p1 - 0.3, 11.6), color=K, style="<|-|>", ms=7)
    a2.text((pu + p1) / 2, 12.0, f"Δu = {NUM['f13_du']:.2f}", fontsize=9, ha="center", va="bottom")
    a2.text(203, 2.5, "b: unload\n(elastic)", fontsize=9, va="center")
    a2.set_xlim(184, 218)
    a2.set_ylim(0, 15)
    a2.set_xlabel("p′ (kPa)")
    a2.set_ylabel("q (kPa)")
    panel(a2, "(b) F-13 a, b, c near p′ = 200")
    top_legend(fig, [h_line(B, "-", "yield curve, drained path"),
                     h_line(B, "--", "yield curve after a"), h_line(G, "--", "initial yield curve"),
                     h_line(R, "-", "plastic strain increment, undrained ESP"), h_line(K, "-", "CSL")], 3)
    save(fig, "f13_flow_rule")


# ---------------------------------------------------------------- F-14
def f14_elastic_wall():
    fig, (a1, a2) = new(2, h=8.6, lrows=2)
    title(fig, "F-14  Elastic wall after swelling to p′ = 10 kPa (v = 2.3401): undrained yield")
    v0 = NUM["f14_v0"]
    py = np.linspace(0.5, 200, 400)
    for M, col in [(1.0, B), (0.9, R)]:
        for ax in (a1, a2):
            ax.plot(py, M * py * ln(200 / py), color=col, lw=LW)
            ax.plot([0, 210], [0, 210 * M], color=col, lw=0.8, ls=":")
    a1.add_patch(Rectangle((0, 0), 50, 50, fill=False, ec=G, lw=0.8, ls="--"))
    a1.text(52, 3, "zoom (b)", fontsize=9, va="bottom")
    a1.text(120, 70, "q = Mp′ ln(200/p′)", fontsize=9, va="bottom")
    a1.set_xlim(0, 210)
    a1.set_ylim(0, 160)
    a1.set_xlabel("p′ (kPa)")
    a1.set_ylabel("q (kPa)")
    panel(a1, "(a) yield curves, M = 1 and 0.9")
    q1, q09 = NUM["f14_qy1"], NUM["f14_qy09"]
    a2.plot([10, 10], [0, q1], color=K, lw=LW)
    a2.plot([10, 10 + q1 / 3], [0, q1], color=G, lw=LW, ls="--")
    pc = np.linspace(10, NUM["f14_p1"], 40)
    qc = 0.9 * pc / (LAM - KAP) * (N - v0 - LAM * ln(pc))
    a2.plot(pc, qc, color=R, lw=1.8)
    a2.plot(10, 0, "o", color=K, mfc="white", ms=MS, clip_on=False, zorder=5)
    a2.plot(10, q1, "o", color=B, ms=MS)
    a2.plot(10, q09, "o", color=R, ms=MS)
    a2.plot(NUM["f14_p1"], q09 + 5, "s", color=R, ms=MS)
    a2.text(49, 1, f"M = 1: qy = {q1:.2f}, uy = {q1 / 3:.2f}\nM = 0.9: qy = {q09:.2f}, uy = {q09 / 3:.2f}\n"
            f"M = 0.9, +5 kPa: p′ = {NUM['f14_p1']:.2f},\nu = {NUM['f14_u']:.2f} (other root "
            f"{NUM['f14_p2']:.1f})", fontsize=9, ha="right", va="bottom")
    a2.set_xlim(0, 50)
    a2.set_ylim(0, 50)
    a2.set_xlabel("p′ (kPa)")
    a2.set_ylabel("q (kPa)")
    panel(a2, "(b) yield at p′ = 10")
    top_legend(fig, [h_line(B, "-", "M = 1 (2021)"), h_line(R, "-", "M = 0.9 (2020)"),
                     h_line(G, ":", "CSL (dotted, same colours)"), h_line(K, "-", "ESP, elastic"),
                     h_line(G, "--", "TSP (slope 3)"), h_line(R, "none", "after +5 kPa", "s")], 3)
    save(fig, "f14_elastic_wall")


# ---------------------------------------------------------------- F-15
def f15_k0_ncl():
    fig, (a1, a2) = new(2, h=8.6, lrows=2)
    title(fig, "F-15  K0-NCL and undrained strength (2020: N = 3.32, Γ = 3.17, M = 1.2)")
    M, Nn, Gg = NUM["f15_M20"], 3.32, 3.17
    NK = NUM["f15_NK20"]
    eta0 = NUM["f15_eta0"]
    p0, v0, pf, qf = NUM["f15_p0"], NUM["f15_v0"], NUM["f15_pf"], NUM["f15_qf"]
    p = np.linspace(0, 180, 10)
    a1.plot(p, M * p, color=K, lw=LW)
    a1.plot(p, eta0 * p, color=G, lw=LW, ls="--")
    lpx = ln(p0) + eta0 / M - 1
    pt = np.e * np.exp(lpx)
    py = np.linspace(1, pt, 300)
    a1.plot(py, M * py * ln(pt / py), color=G, lw=LW)
    pc = np.linspace(pf, p0, 60)
    qc = M * pc / (LAM - KAP) * (Nn - v0 - LAM * ln(pc))
    a1.plot(pc, qc, color=B, lw=LW)
    pT = p0 + (qf - 100) / 3
    a1.plot([p0, pT], [100, qf], color=R, lw=LW, ls="--")
    a1.plot(p0, 100, "o", color=K, mfc="white", ms=MS)
    a1.plot(pf, qf, "o", color=B, ms=MS)
    a1.plot(pT, qf, "o", color=R, ms=MS)
    arrow(a1, (pf + 0.8, qf + 8), (pT - 0.8, qf + 8), color=K, style="<|-|>", ms=7)
    a1.text((pf + pT) / 2, qf + 10, "uf", fontsize=9, ha="center", va="bottom")
    a1.text(5, 196, f"K0 state: ({p0:.2f}, 100)\nfailure: ({pf:.1f}, {qf:.1f})\nsu = {qf / 2:.1f} kPa\n"
            f"uf = {NUM['f15_uf']:.1f} kPa", fontsize=9, va="top")
    a1.set_xlim(0, 260)
    a1.set_ylim(0, 200)
    a1.set_xlabel("p′, p (kPa)")
    a1.set_ylabel("q (kPa)")
    panel(a1, "(a) p′–q plane")
    pp = np.logspace(np.log10(50), np.log10(400), 50)
    a2.plot(pp, Nn - LAM * ln(pp), color=K, lw=LW)
    a2.plot(pp, NK - LAM * ln(pp), color=B, lw=LW)
    a2.plot(pp, Gg - LAM * ln(pp), color=K, lw=LW, ls="--")
    a2.plot([pf, p0], [v0, v0], color=R, lw=LW)
    a2.plot(p0, v0, "o", color=K, mfc="white", ms=MS)
    a2.plot(pf, v0, "o", color=B, ms=MS)
    a2.text(52, 1.86, f"N = 3.32, NK0 = {r4(NK)}, Γ = 3.17\nN − NK0 = (λ − κ)η0/M = {r4(Nn - NK)}\n"
            f"v0 = {v0:.4f} at p′0 = {p0:.2f}\nundrained → p′f = {pf:.1f}", fontsize=9, va="bottom")
    a2.set_xscale("log")
    plain_log(a2)
    a2.xaxis.set_major_locator(FixedLocator([50, 100, 200, 400]))
    a2.set_xlim(50, 400)
    a2.set_ylim(1.85, 2.55)
    a2.set_xlabel("p′ (kPa, log scale)")
    a2.set_ylabel("Specific volume v")
    panel(a2, "(b) v–ln p′ plane")
    top_legend(fig, [h_line(K, "-", "iso NCL, CSL (dashed)"), h_line(B, "-", "K0-NCL, undrained ESP"),
                     h_line(R, "-", "undrained path, TSP (dashed)"),
                     h_line(G, "-", "yield curve, K0 line η0 = 0.75 (dashed)"),
                     h_line(K, "none", "K0 state", "o", "white"), h_line(B, "none", "failure", "o")], 3)
    save(fig, "f15_k0_ncl")


FIGS = [f01_aniso, f01_embankment, f02_rate, f03_recompression, f04_bjerrum, f05_shansep_path,
        f06_shansep_fit, f07_mit_path, f08_cam_params, f09_cidc, f09_normalized, f10_cssm_oc,
        f11_cssm_shansep, f12_sand, f13_flow_rule, f14_elastic_wall, f15_k0_ncl]

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    check()
    only = os.environ.get("ONLY")
    for f in FIGS:
        if only and only not in f.__name__:
            continue
        f()
        print("wrote", f.__name__)
