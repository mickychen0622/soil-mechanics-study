"""共用圖格式. 用法: import fig_style as S; S.apply(); S.frame(ax)"""
import matplotlib as mpl

BLACK, BLUE, RED, GRAY, LIGHT = "#000000", "#1F5FA8", "#C0392B", "#8C8C8C", "#D9D9D9"
COLORS = [BLACK, BLUE, RED, GRAY]
CASE_COLOR = {"RPI_A": BLACK, "RPI_B": BLUE, "UCD_6": RED}
SRC_COLOR = {"meas": BLACK, "ops": BLUE, "plx": RED}
FS, FS_LEGEND = 10, 9


def width_in(cm):
    return cm / 2.54


def apply():
    mpl.rcParams.update({
        "font.family": ["Times New Roman", "DFKai-SB"], "mathtext.fontset": "stix",
        "axes.unicode_minus": False, "font.size": FS, "axes.labelsize": FS, "axes.titlesize": FS,
        "xtick.labelsize": FS, "ytick.labelsize": FS, "legend.fontsize": FS_LEGEND,
        "axes.linewidth": 0.8, "axes.edgecolor": BLACK, "text.color": BLACK, "axes.labelcolor": BLACK,
        "xtick.color": BLACK, "ytick.color": BLACK, "xtick.direction": "in", "ytick.direction": "in",
        "xtick.top": True, "ytick.right": True, "axes.grid": False,
        "axes.prop_cycle": mpl.cycler(color=COLORS),
        "lines.linewidth": 1.0, "lines.markersize": 4.5,
        "legend.frameon": False, "savefig.dpi": 300, "savefig.facecolor": "white",
        "image.cmap": "Blues",
    })


def frame(ax):
    for s in ax.spines.values():
        s.set_color(BLACK)
        s.set_linewidth(0.8)
    ax.grid(False)
    ax.tick_params(top=True, right=True, direction="in")
