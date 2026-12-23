# /// script
# requires-python = ">=3.12"
# dependencies = ["fonttools", "uharfbuzz"]
# ///
"""Draw the README banner and project cards into assets/. Run: uv run scripts/build_art.py

Text is converted to outlines (Overpass, OFL) because GitHub blocks web fonts inside SVG images.
"""

from __future__ import annotations

import random
import urllib.request
from io import BytesIO
from itertools import pairwise
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/overpass/Overpass%5Bwght%5D.ttf"
ASSETS = Path(__file__).parent.parent / "assets"

INK, NIGHT, PINE, TEAL = "#0A2626", "#123F43", "#1A4F50", "#2A6964"
SAGE, MOSS, SAND, SUN = "#5C917F", "#A9BE93", "#EBD9A0", "#FFF1CC"
CREAM, CORAL, AMBER, GREEN = "#F1F4EA", "#E8613C", "#FFC145", "#6BEB98"
RINGS = [(620, PINE), (480, TEAL), (365, SAGE), (265, MOSS), (175, SAND), (92, SUN)]
GATES = ["Plan", "Test", "Scan", "Approve", "Deploy"]

Point = tuple[float, float]


class Type:
    def __init__(self, data: bytes) -> None:
        self.data = data
        self.faces: dict[int, tuple[TTFont, hb.Font]] = {}

    def face(self, weight: int) -> tuple[TTFont, hb.Font]:
        if weight not in self.faces:
            font = instantiateVariableFont(TTFont(BytesIO(self.data)), {"wght": weight})
            out = BytesIO()
            font.save(out)
            self.faces[weight] = (font, hb.Font(hb.Face(out.getvalue())))
        return self.faces[weight]

    def draw(self, s: str, x: float, y: float, size: float, weight: int, fill: str = CREAM, anchor: str = "start") -> str:
        font, shaper = self.face(weight)
        glyphs, order = font.getGlyphSet(), font.getGlyphOrder()
        buf = hb.Buffer()
        buf.add_str(s)
        buf.guess_segment_properties()
        hb.shape(shaper, buf, {"kern": True})
        k = size / font["head"].unitsPerEm
        width = sum(p.x_advance for p in buf.glyph_positions) * k
        x -= {"start": 0, "middle": width / 2, "end": width}[anchor]
        pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.1f}".removesuffix(".0"))
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            glyphs[order[info.codepoint]].draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
            x += pos.x_advance * k
        return f'<path fill="{fill}" d="{pen.getCommands()}"/>'


def rect(x: float, y: float, w: float, h: float, fill: str, rx: float = 0, extra: str = "") -> str:
    return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{rx:g}" fill="{fill}" {extra}/>'


def circle(x: float, y: float, r: float, fill: str, extra: str = "") -> str:
    return f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{fill}" {extra}/>'


def poly(points: list[Point], fill: str, extra: str = "") -> str:
    return f'<path d="M{"L".join(f"{x:g} {y:g}" for x, y in points)}Z" fill="{fill}" {extra}/>'


def hill(points: list[Point], base: float, fill: str) -> str:
    """A rolling ridge: quadratic curves through the midpoints of points."""
    d = f"M{points[0][0]:g} {base:g}L{points[0][0]:g} {points[0][1]:g}"
    for (x, y), (nx, ny) in pairwise(points[1:]):
        d += f"Q{x:g} {y:g} {(x + nx) / 2:g} {(y + ny) / 2:g}"
    return f'<path d="{d}L{points[-1][0]:g} {points[-1][1]:g}V{base:g}Z" fill="{fill}"/>'


def document(w: int, h: int, title: str, body: list[str], css: str = "", rx: int = 12, gap: int = 0) -> str:
    style = f"<style>{css}</style>" if css else ""
    return "\n".join(
        [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h + gap}" role="img" aria-labelledby="t">',
            f'<title id="t">{title}</title>{style}',
            f'<clipPath id="c"><rect width="{w}" height="{h}" rx="{rx}"/></clipPath><g clip-path="url(#c)">',
            *body,
            "</g></svg>\n",
        ]
    )


def train(cars: int, car: float, h: float) -> str:
    """Drawn with its nose at x=0 and wheels at y=0."""
    out = []
    for i in range(cars):
        right = -i * (car + 4)
        left, top = right - car, -h - 5
        if i == 0:
            out.append(f'<path d="M{left:g} -5V{top + 5:g}Q{left:g} {top:g} {left + 5:g} {top:g}H{right - h * 0.75:g}Q{right - 4:g} {top + 4:g} {right:g} -12V-5Z" fill="{CREAM}"/>')
        else:
            out.append(rect(left, top, car, h, CREAM, 4))
        out.append(rect(left, -13, car - (1 if i == 0 else 0), 4, CORAL))
        usable = car - (h * 0.55 if i == 0 else 0)
        count = int((usable - 8) // 14)
        out += [rect(left + 7 + n * 14, top + 7, 9, 9, AMBER if (n + i) % 4 else TEAL, 1.5) for n in range(count)]
        out += [circle(left + car * f, -4, 4, INK) for f in (0.22, 0.78)]
    return "".join(out)


def banner(t: Type, w: int, h: int, deck: int, sun: Point, scale: float, xs: list[int], text: list[str], ridges: list[str], cars: int, car: float, car_h: float, label: float, post: int, stars: list[Point]) -> str:
    # Timeline: travel to each signal, wait for green, move on; finish just past Deploy.
    travel, wait, now = 0.85, 0.45, 0.4
    frames: list[tuple[float, float]] = [(0, -6), (now, -6)]
    greens = []
    for x in xs:
        now += travel
        greens.append(now + 0.2)
        frames.append((now, x - 14))
        now += wait
        frames.append((now, x - 14))
    now += travel
    end = w - 26
    frames.append((now, end))
    run = "".join(f"{at / now * 100:.2f}%{{transform:translateX({x:g}px)}}" for at, x in frames)
    css = (
        f".t{{transform:translateX({end}px)}}@media (prefers-reduced-motion:no-preference){{"
        f".t{{animation:run {now:.2f}s ease-in-out both}}.g{{animation:go .15s linear both}}"
        + "".join(f".g{i}{{animation-delay:{g:.2f}s}}" for i, g in enumerate(greens))
        + f"}}@keyframes run{{{run}}}@keyframes go{{from{{fill:{CORAL}}}}}"
    )
    sx, sy = sun
    body = [rect(0, 0, w, h, NIGHT)]
    body += [circle(x, y, 1.8, CREAM, 'opacity=".7"') for x, y in stars]
    body += [circle(sx, sy, r * scale, c) for r, c in RINGS]
    body += ridges
    # Water below the viaduct, with the sun reflected in it.
    water = deck + 64
    body.append(rect(0, water, w, h - water, TEAL))
    body += [rect(sx - s * scale, water + 9 + i * 13, 2 * s * scale, 5, SAND, 2.5) for i, s in enumerate([150, 105, 128, 70, 44]) if water + 14 + i * 13 < h]
    # Viaduct: deck plus piers joined by round arches.
    span = xs[1] - xs[0]
    bay = span / 2
    top = deck + 42
    start = xs[0] - span
    d = f"M0 {deck}H{w}V{h}H0Z"
    x = start
    while x < w:
        a, b = x + 9, x + bay - 9
        r = (b - a) / 2
        d += f"M{a:g} {h}V{top + r:g}A{r:g} {r:g} 0 0 1 {b:g} {top + r:g}V{h}Z"
        x += bay
    body.append(f'<path d="{d}" fill="{INK}" fill-rule="evenodd"/>')
    body.append(rect(0, deck - 2, w, 4, SAND))
    body.append(f'<g transform="translate(0 {deck - 2})"><g class="t">{train(cars, car, car_h)}</g></g>')
    for i, (name, x) in enumerate(zip(GATES, xs)):
        body.append(rect(x - 2.5, deck - post, 5, post, INK))
        body.append(rect(x - 13, deck - post - 26, 26, 34, INK, 9))
        body.append(circle(x, deck - post - 9, 17, GREEN, f'class="g g{i}" opacity=".28"'))
        body.append(circle(x, deck - post - 9, 8.5, GREEN, f'class="g g{i}"'))
        body.append(t.draw(name, x, deck + 30, label, 600, CREAM, "middle"))
    return document(w, h, "Suraj Patel. I like my deploys gated, backed up and boring.", body + text, css, 14)


def lighthouse() -> list[str]:
    return [
        rect(0, 0, 400, 130, NIGHT),
        *[circle(x, y, 1.5, CREAM, 'opacity=".7"') for x, y in [(40, 20), (96, 98), (150, 14), (212, 88), (352, 22), (380, 62)]],
        poly([(300, 38), (-10, -6), (-10, 92)], AMBER, 'opacity=".22"'),
        poly([(300, 38), (-10, 18), (-10, 62)], AMBER, 'opacity=".45"'),
        hill([(0, 112), (70, 98), (150, 116), (230, 104), (330, 112), (400, 106)], 130, PINE),
        poly([(289, 118), (294, 50), (314, 50), (319, 118)], CREAM),
        poly([(292.4, 72), (293.5, 58), (314.5, 58), (315.6, 72)], CORAL),
        poly([(290.2, 102), (291.3, 88), (316.7, 88), (317.8, 102)], CORAL),
        rect(289, 46, 30, 5, INK), rect(295, 30, 18, 16, AMBER), poly([(291, 30), (304, 18), (317, 30)], CORAL),
        hill([(210, 130), (250, 116), (304, 108), (360, 114), (400, 126)], 130, INK),
    ]


def envelopes() -> list[str]:
    def letter(x: float, y: float, s: float, angle: float) -> str:
        return (
            f'<g transform="translate({x} {y}) rotate({angle}) scale({s})">{rect(-30, -20, 60, 40, CREAM, 3)}'
            f'<path d="M-27 -17L0 5L27 -17" fill="none" stroke="{TEAL}" stroke-width="2.4" stroke-linejoin="round"/>{circle(0, 5, 5.5, CORAL)}</g>'
        )

    return [
        rect(0, 0, 400, 130, SAND), circle(92, 84, 74, "#F3E4B4"), circle(92, 84, 44, SUN),
        hill([(0, 92), (60, 74), (150, 98), (240, 70), (320, 90), (400, 72)], 130, MOSS),
        hill([(0, 112), (90, 98), (180, 114), (280, 94), (400, 108)], 130, SAGE),
        hill([(0, 124), (120, 112), (240, 126), (400, 116)], 130, TEAL),
        letter(172, 62, 0.62, -14), letter(246, 46, 0.85, -8), letter(334, 40, 1.12, -16),
    ]


def terraces() -> list[str]:
    out = [rect(0, 0, 400, 130, MOSS), circle(318, 44, 58, "#C9CF9A"), circle(318, 44, 30, SUN)]
    for i, (y, color) in enumerate([(56, "#7FA889"), (74, SAGE), (92, "#3F7C70"), (110, TEAL)]):
        left = 236 + i * 44
        out.append(f'<path d="M0 {y}H{left}q14 0 14 14V130H0Z" fill="{color}"/>')
        out.append(rect(0, y, left, 3, SAND, 0, 'opacity=".55"'))
    for x, y, color in [(40, 40, CORAL), (84, 40, CREAM), (62, 24, AMBER), (160, 40, CORAL), (204, 58, AMBER), (226, 76, CREAM), (270, 76, CORAL), (318, 94, AMBER)]:
        out.append(rect(x, y, 42, 16, color, 1.5))
        out += [rect(x + 7 + n * 9, y + 3, 1.8, 10, INK, 0, 'opacity=".35"') for n in range(4)]
    return out


def cable_car() -> list[str]:
    return [
        rect(0, 0, 400, 130, "#EFB287"), circle(200, 104, 92, "#F4C79C"), circle(200, 104, 54, SUN),
        hill([(90, 118), (150, 96), (210, 108), (270, 92), (320, 114)], 130, SAGE),
        poly([(-30, 130), (62, 30), (150, 130)], TEAL), poly([(62, 30), (40, 54), (54, 50), (64, 60), (74, 48), (84, 55)], CREAM),
        poly([(250, 130), (338, 22), (440, 130)], PINE), poly([(338, 22), (317, 48), (330, 44), (340, 55), (350, 42), (361, 47)], CREAM),
        f'<path d="M62 30Q200 74 338 22" fill="none" stroke="{INK}" stroke-width="2"/>',
        rect(192, 50, 2.5, 14, INK), rect(172, 63, 43, 26, CORAL, 6), rect(178, 68, 13, 10, SUN, 2), rect(196, 68, 13, 10, SUN, 2),
        hill([(0, 124), (120, 116), (260, 126), (400, 114)], 130, INK),
    ]


def hall() -> list[str]:
    return [
        rect(0, 0, 400, 130, SAGE), circle(200, 90, 118, "#7FA889"), circle(200, 90, 80, MOSS),
        hill([(0, 104), (70, 84), (160, 104), (260, 88), (340, 82), (400, 100)], 130, TEAL),
        poly([(112, 48), (200, 14), (288, 48)], CREAM), circle(200, 36, 6, CORAL), rect(118, 50, 164, 8, SAND),
        rect(126, 58, 148, 50, PINE), rect(188, 70, 24, 38, AMBER, 2),
        *[rect(x, 58, 11, 50, CREAM) for x in (128, 158, 231, 261)],
        rect(116, 108, 168, 7, CREAM), rect(104, 115, 192, 7, SAND), rect(0, 122, 400, 8, INK),
        *[circle(x, 108, 15, PINE) + rect(x - 1.5, 108, 3, 16, INK) for x in (40, 74, 326, 362)],
    ]


def society() -> list[str]:
    rng = random.Random(4)
    out = [rect(0, 0, 400, 130, "#17394F"), circle(338, 34, 17, SUN), circle(330, 29, 15, "#17394F")]
    out += [circle(x, y, 1.5, CREAM, 'opacity=".7"') for x, y in [(20, 24), (118, 12), (214, 22), (282, 14), (384, 70)]]
    for x, y, w, color in [(26, 44, 62, "#24566A"), (96, 24, 70, "#2F6B7A"), (174, 52, 58, "#24566A"), (240, 36, 54, "#2F6B7A")]:
        out.append(rect(x, y, w, 90, color))
        for wy in range(y + 8, 104, 14):
            out += [rect(wx, wy, 7, 8, AMBER if rng.random() < 0.55 else "#17394F", 1) for wx in range(x + 8, x + w - 10, 13)]
    out += [rect(0, 118, 400, 12, INK), rect(312, 84, 14, 36, CREAM, 2), circle(319, 92, 3.5, GREEN)]
    out += ['<g transform="rotate(24 319 100)">', rect(196, 96, 126, 7, CREAM, 3)]
    out += [rect(204 + n * 24, 96, 12, 7, CORAL) for n in range(5)]
    return out + ["</g>"]


def card(t: Type, name: str, lines: list[str], art: list[str], private: bool) -> str:
    body = [*art, rect(0, 129, 400, 107, INK), t.draw(name, 20, 166, 23, 800)]
    if private:
        body.append(t.draw("Private repo", 380, 165, 14, 400, MOSS, "end"))
    body += [t.draw(line, 20, 193 + i * 22, 16.5, 400, "#D5E0D3") for i, line in enumerate(lines)]
    return document(400, 236, name, body, gap=8)  # transparent strip separates stacked cards


def main() -> None:
    with urllib.request.urlopen(FONT_URL, timeout=30) as response:
        t = Type(response.read())
    ASSETS.mkdir(exist_ok=True)
    wide = banner(
        t, 1200, 540, 410, (900, 330), 1, [120, 350, 580, 810, 1040],
        [t.draw("Suraj Patel", 58, 128, 104, 800), t.draw("I like my deploys gated,", 63, 186, 34, 400), t.draw("backed up and boring.", 63, 228, 34, 400)],
        [
            hill([(0, 330), (110, 262), (250, 345), (420, 285), (600, 372), (770, 318), (930, 372), (1080, 288), (1200, 325)], 480, "#4B8274"),
            hill([(0, 372), (180, 330), (360, 392), (560, 345), (760, 398), (980, 358), (1200, 385)], 480, "#235E5A"),
        ],
        3, 68, 36, 22, 84, [(1010, 22), (1100, 60), (1165, 28), (1180, 112), (700, 26), (590, 58), (820, 14)],
    )
    tall = banner(
        t, 600, 650, 506, (430, 440), 0.62, [62, 176, 290, 408, 530],
        [t.draw("Suraj Patel", 32, 114, 97, 800), t.draw("I like my deploys gated,", 37, 176, 37, 400), t.draw("backed up and boring.", 37, 222, 37, 400)],
        [
            hill([(0, 420), (70, 366), (170, 440), (280, 402), (400, 466), (510, 396), (600, 430)], 580, "#4B8274"),
            hill([(0, 462), (110, 428), (240, 482), (380, 446), (500, 486), (600, 460)], 580, "#235E5A"),
        ],
        2, 44, 30, 24, 70, [(40, 270), (120, 310), (572, 40), (560, 150), (30, 340)],
    )
    (ASSETS / "banner.svg").write_text(wide, encoding="utf-8")
    (ASSETS / "banner-mobile.svg").write_text(tall, encoding="utf-8")
    cards = [
        ("aegis", "Aegis", ["An SRE copilot: many alerts become one", "incident, with a fix for a human to approve."], lighthouse(), False),
        ("mailroom", "Mailroom", ["Newsletters from your own mailbox over", "your own SMTP, with no tracking pixels."], envelopes(), False),
        ("terraform", "terraform-aws-ecs-platform", ["ECS behind an ALB on AWS, with Terraform", "plans on every PR via OIDC."], terraces(), False),
        ("drift", "Drift", ["Resumable, encrypted file transfer", "from Mac to Mac."], cable_car(), False),
        ("bcci", "BCCI membership portal", ["OTP sign-in, approvals, QR credentials and", "event tickets. Built during my internship."], hall(), True),
        ("societyos", "SocietyOS", ["Gate access for housing societies: PIN/QR", "passes and signed MQTT gate commands."], society(), True),
    ]
    for slug, name, lines, art, private in cards:
        (ASSETS / f"card-{slug}.svg").write_text(card(t, name, lines, art, private), encoding="utf-8")


if __name__ == "__main__":
    main()
