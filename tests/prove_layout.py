"""Check the layout arithmetic over real CSS pixels, without modeling font shaping or painting."""
import re
import sys
from pathlib import Path

from z3 import And, AtMost, Bool, If, Not, Or, RealVal, Reals, Solver, sat, unknown

src = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parents[1] / "src/styles.css"
css = re.sub(r"/\*.*?\*/", "", src.read_text(), flags=re.S)
W, H, C, L, R, seam, inset = Reals("width height contentWidth left right seam bottomInset")
book, stand = Bool("horizontalSegments"), Bool("verticalSegments")
# Classic scrollbars may subtract space from the container but not from media queries.
domain = [W >= 320, H >= 320, W-24 <= C, C <= W, Not(And(book, stand))]
failures = 0


def prove(name, assumptions, conclusion):
    global failures
    solver = Solver()
    solver.add(*domain, *assumptions)
    if solver.check() != sat:
        raise ValueError(f"empty domain: {name}")
    solver.add(Not(conclusion))
    result = solver.check()
    if result == unknown:
        raise ValueError(solver.reason_unknown())
    if result == sat:
        failures += 1
        print("COUNTEREXAMPLE", name, str(solver.model()).replace("\n", " "))
    else:
        print("PROVED", name)


def feature(query):
    query = query.strip().removeprefix("(").removesuffix(")").strip()
    if match := re.fullmatch(r"(min|max)-(width|height):\s*(\d+)px", query):
        op, side, n = match.groups()
        value = W if side == "width" else H
        return value >= int(n) if op == "min" else value <= int(n)
    if match := re.fullmatch(r"width\s*<\s*(\d+)px", query):
        return W < int(match[1])
    return {"orientation: portrait": H >= W, "orientation: landscape": W > H,
            "horizontal-viewport-segments: 2": book, "vertical-viewport-segments: 2": stand}[query]


# Read the actual media expressions. Fail on unsupported syntax, rather than silently ignoring it.
def media(marker):
    matches = [query for query, block in re.findall(r"@media\s+([^{]+){([^@]+)", css) if marker in block]
    if len(matches) != 1:
        raise ValueError(f"ambiguous layout: {marker}")
    return expression(matches[0])


def expression(query):
    return Or(*[And(*[feature(part) for part in clause.split(" and ")]) for clause in query.split(",")])


compact = re.search(r"@container \(width < (\d+)px\)\s*{[^@]*13\.5vw", css)
portrait = C < int(compact[1]) if compact else media("13.5vw")
if "@container" in css:
    # The last matching declaration wins. Segment queries are false when unsupported.
    axis = 0
    rules = re.findall(r"@media\s+([^{]+){\s*main\s*{\s*container:\s*(\w+) / inline-size", css)
    declarations = re.findall(r"[{;]\s*container(?:-name|-type)?\s*:", css)
    if len(rules) != 4 or len(declarations) != len(rules):
        raise ValueError("review main container cascade")
    for query, name in rules:
        axis = If(expression(query), {"book": 1, "stand": 2}[name], axis)
    minimum, maximum = map(int, re.search(r"@container book \((\d+)px <= width < (\d+)px\)", css).groups())
    side_bound = int(re.search(r"@container book \(width >= (\d+)px\)", css)[1])
    stack_bound = int(re.search(r"@container stand \(width >= (\d+)px\)", css)[1])
    narrow = And(axis == 1, C >= minimum, C < maximum)
    side = And(axis == 1, C >= side_bound)
    stack = And(axis == 2, C >= stack_bound)
else:
    narrow = media("1.1fr")
    side = media("var(--left-edge")
    stack = media("--upper:")
prove("no gap in compact layouts", [W <= 960, W == C],
      Or(portrait, narrow, side, stack))
prove("no gap with a scrollbar in compact layouts", [W <= 960, W > C],
      Or(portrait, narrow, side, stack))
prove("at most one main grid for supported segment sizes", [], AtMost(portrait, narrow, side, stack, 1))
prove("physical panes take priority over fallback orientation",
      [C >= 641, Or(book, stand)], And(side == book, stack == stand))
prove("no grid on an ordinary desktop", [W > 960, Not(book), Not(stand)],
      Not(Or(portrait, narrow, side, stack)))


def value(selector, prop, unit="px"):
    block = re.search(r"(?m)^ *" + re.escape(selector) + r"\s*{([^}]*)}", css)[1]
    match = re.search(r"(?:^|;)\s*" + prop + r":\s*([.\d]+)" + unit + r"(?=\s*[;}]|\s*$)", block)
    if not match:
        raise ValueError(f"expected {selector} {prop} in {unit}")
    return RealVal(match[1])


# All lengths are unrounded. The browser test separately permits subpixel rounding.
frame = Reals("frameWidth")[0]
height = frame * 2247 / 3093
def duo(prop):
    return value(".device-duo .device-screen", prop, "%") / 100


for name, size, origin, extent in [("x", frame, "left", "width"), ("y", height, "top", "height")]:
    target = frame * 120 / 3093
    errors = [(f * size) - target for f in (duo(origin), 1 - duo(origin) - duo(extent))]
    prove("Duo 120px insets on " + name, [frame > 0, frame <= 600],
          And(*[And(e > -RealVal(".001"), e < RealVal(".001")) for e in errors]))

pair = value(".phone-pair", "width", "%") / 100
primary = pair * value(".device", "width", "%") / 100 * 2796 / 1419
secondary = pair * value(".device-secondary", "width", "%") / 100 * 2796 / 1419
bottom = value(".device-secondary", "bottom", "%") / 100
prove("both devices fit the same stage", [frame > 0],
      And(height <= frame*5/6, primary*frame <= frame*5/6, secondary <= primary*(1-bottom)))

# The following are component bounds. Fixed constants depend on the CSS geometry.
def require(*fragments):
    flat = re.sub(r"\s+", " ", css)
    for fragment in fragments:
        if fragment not in flat:
            raise ValueError("review proof after CSS change: " + fragment)


half = "50cqw" if "50cqw" in css else "50vw"
require("aspect-ratio: 6 / 5", "aspect-ratio: 3093 / 2247", "aspect-ratio: 1419 / 2796",
        f"var(--left-edge, {half}) - 48px", f"48px + var(--right-edge, {half}) - var(--left-edge, {half})",
        "50svh - 54px", "var(--lower) - 130px", "100svh - 148px", "100svh - 126px",
        "max(256px, var(--stage-height, 500px) * 1.2)")
leftWidth = L - 48
rightStart = 24 + leftWidth + (48 + R - L)
prove("book: 24px margins on either side of a nonnegative hinge",
      [C >= 641, L >= 320, C-R >= 320, L <= R],
      And(leftWidth >= 272, C-24-rightStart >= 272, 24+leftWidth == L-24, rightStart == R+24))
center = C/2 if half == "50cqw" else W/2
prove("equal fallback columns with a scrollbar", [C >= 641, W <= 960, W > C, Not(book), side],
      center - 48 == C - center - 48)

upper = H/2 - 54
lower = H - upper
prove("stand: content gap with the observed toolbar offsets",
      [H >= 760, seam >= upper-12, seam <= upper+12], And(upper-24 <= seam-12, upper+28 >= seam+12))


def stage(budget):
    return If(budget*6/5 < 256, 256, If(budget*6/5 > 600, 600, budget*6/5)) * 5/6


# One-line controls include two 3px edges, a 44px label and 12px above the row.
controls = value(".segmented span", "min-height") + 2*value(".segmented", "padding") + value(".device-area", "gap")
prove("stand: stage plus controls fits the lower track",
      [H >= 760, inset >= 0, inset <= 40],
      stage(lower - 130)+controls+28+If(inset > 36, inset, 36) <= lower)
prove("book: stage fits the available height", [H >= 362], stage(H-148)+controls+52+24 <= H)
prove("short landscape: stage fits the available height", [H >= 344], stage(H-126)+controls+48+16 <= H)
print(f"{failures} failed obligations")
sys.exit(1 if failures else 0)
