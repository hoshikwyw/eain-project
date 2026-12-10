/**
 * Composes one illustration per template from the brand cutouts, so each
 * occasion looks different without new artwork: birds mirrored, resized and
 * arranged, plus vector decorations in the template's colours.
 *
 * Inputs:  public/brand/lovebirds.webp, bird-pink.webp, bird-blue.webp
 * Outputs: public/brand/illustrations/<slug>.webp  (1200x800, transparent)
 *
 * Usage: node scripts/compose-illustrations.mjs
 * Run scripts/process-brand-images.mjs first when the source art changes.
 *
 * RETIRED 2026-12-10: the template illustrations are now chibi scenes drawn in
 * C:UserskhainVideossprites	emplate-art (render.mjs there, then copy to
 * public/brand/illustrations as webp and run scripts/make-image-sizes.mjs).
 * Running this would overwrite them with the old bird pictures, so it stops
 * unless --force is given.
 */
if (!process.argv.includes("--force")) {
  console.error("compose-illustrations.mjs is retired: it would replace the chibi illustrations with birds. See the note at the top.");
  process.exit(1);
}
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(
  new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
  "..",
);
const brand = path.join(root, "public", "brand");
const outDir = path.join(brand, "illustrations");
const W = 1200;
const H = 800;

// Deterministic scatter so re-running produces identical files.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const shapes = {
  heart: (x, y, s, c, o) =>
    `<path transform="translate(${x} ${y}) scale(${s / 24})" fill="${c}" opacity="${o}" d="M12 21s-7-4.6-9.5-9.2C.6 8 3 4 6.8 4c2 0 3.6 1.2 5.2 3 1.6-1.8 3.2-3 5.2-3 3.8 0 6.2 4 4.3 7.8C19 16.4 12 21 12 21z"/>`,
  dot: (x, y, s, c, o) => `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="${c}" opacity="${o}"/>`,
  confetti: (x, y, s, c, o, r) =>
    `<rect x="${x}" y="${y}" width="${s * 0.45}" height="${s}" rx="${s * 0.12}" fill="${c}" opacity="${o}" transform="rotate(${r} ${x} ${y})"/>`,
  sparkle: (x, y, s, c, o) =>
    `<path transform="translate(${x} ${y}) scale(${s / 24})" fill="${c}" opacity="${o}" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z"/>`,
  star: (x, y, s, c, o) =>
    `<circle cx="${x}" cy="${y}" r="${s / 6}" fill="${c}" opacity="${o}"/><circle cx="${x}" cy="${y}" r="${s / 2}" fill="${c}" opacity="${o * 0.18}"/>`,
  leaf: (x, y, s, c, o, r) =>
    `<ellipse cx="${x}" cy="${y}" rx="${s * 0.28}" ry="${s * 0.6}" fill="${c}" opacity="${o}" transform="rotate(${r} ${x} ${y})"/>`,
  petal: (x, y, s, c, o, r) =>
    `<ellipse cx="${x}" cy="${y}" rx="${s * 0.35}" ry="${s * 0.55}" fill="${c}" opacity="${o}" transform="rotate(${r} ${x} ${y})"/>`,
  balloonString: (x, y, s, c, o) =>
    `<path d="M${x} ${y} q ${s * 0.3} ${s * 0.6} 0 ${s * 1.2} q -${s * 0.3} ${s * 0.6} 0 ${s * 1.2}" stroke="${c}" stroke-width="3" fill="none" opacity="${o}"/>`,
  balloon: (x, y, s, c, o) =>
    `<ellipse cx="${x}" cy="${y}" rx="${s * 0.42}" ry="${s * 0.5}" fill="${c}" opacity="${o}"/><path d="M${x - s * 0.06} ${y + s * 0.5} l ${s * 0.06} ${s * 0.1} l ${s * 0.06} -${s * 0.1} z" fill="${c}" opacity="${o}"/>`,
};

/** Scatter `count` shapes in a band, avoiding a central keep-out box where the birds sit. */
function scatter(
  kind,
  count,
  colors,
  seed,
  { band = [0, H * 0.7], size = [18, 40], opacity = [0.5, 0.95], keepOut } = {},
) {
  const r = rng(seed);
  const parts = [];
  let tries = 0;
  while (parts.length < count && tries++ < count * 20) {
    const x = 40 + r() * (W - 80);
    const y = band[0] + r() * (band[1] - band[0]);
    if (keepOut && x > keepOut[0] && x < keepOut[2] && y > keepOut[1] && y < keepOut[3]) continue;
    const s = size[0] + r() * (size[1] - size[0]);
    const o = opacity[0] + r() * (opacity[1] - opacity[0]);
    const c = colors[Math.floor(r() * colors.length)];
    parts.push(
      shapes[kind](
        x.toFixed(1),
        y.toFixed(1),
        s.toFixed(1),
        c,
        o.toFixed(2),
        Math.round(r() * 360),
      ),
    );
  }
  return parts.join("");
}

// Drawn props -----------------------------------------------------------------

/** Two-tier cake on a plate with candles. (x, y) is the plate centre; s is the cake width. */
function cake(
  x,
  y,
  s,
  { base = "#f7c7d4", frosting = "#fff4f6", accent = "#e8476c", candles = 3 } = {},
) {
  const h1 = s * 0.42;
  const w2 = s * 0.7;
  const h2 = s * 0.34;
  const top1 = y - h1;
  const top2 = top1 - h2;
  const drip = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${frosting}"/>`;
  let out = `<ellipse cx="${x}" cy="${y}" rx="${s * 0.62}" ry="${s * 0.12}" fill="#e9e2ea"/>`;
  out += `<rect x="${x - s / 2}" y="${top1}" width="${s}" height="${h1}" rx="${s * 0.06}" fill="${base}"/>`;
  out += `<rect x="${x - s / 2}" y="${top1}" width="${s}" height="${h1 * 0.32}" rx="${s * 0.06}" fill="${frosting}"/>`;
  for (let i = 0; i < 6; i++)
    out += drip(x - s / 2 + (i + 0.5) * (s / 6), top1 + h1 * 0.32, s * 0.07);
  out += `<rect x="${x - w2 / 2}" y="${top2}" width="${w2}" height="${h2}" rx="${s * 0.05}" fill="${base}"/>`;
  out += `<rect x="${x - w2 / 2}" y="${top2}" width="${w2}" height="${h2 * 0.35}" rx="${s * 0.05}" fill="${frosting}"/>`;
  for (let i = 0; i < 4; i++)
    out += drip(x - w2 / 2 + (i + 0.5) * (w2 / 4), top2 + h2 * 0.35, s * 0.06);
  for (let i = 0; i < candles; i++) {
    const cx = x - ((candles - 1) * s * 0.14) / 2 + i * s * 0.14;
    const ch = s * 0.22;
    out += `<rect x="${cx - s * 0.02}" y="${top2 - ch}" width="${s * 0.04}" height="${ch}" rx="${s * 0.01}" fill="${i % 2 ? accent : "#7fb2d0"}"/>`;
    out += `<ellipse cx="${cx}" cy="${top2 - ch - s * 0.06}" rx="${s * 0.05}" ry="${s * 0.08}" fill="#ffd27a" opacity="0.35"/>`;
    out += `<ellipse cx="${cx}" cy="${top2 - ch - s * 0.05}" rx="${s * 0.025}" ry="${s * 0.045}" fill="#ffb347"/>`;
  }
  const r = rng(7);
  for (let i = 0; i < 14; i++) {
    const sx = x - s / 2 + s * 0.08 + r() * (s - s * 0.16);
    const sy = top1 + h1 * 0.45 + r() * (h1 * 0.45);
    out += `<rect x="${sx}" y="${sy}" width="${s * 0.03}" height="${s * 0.012}" rx="1" fill="${["#ffd27a", "#7fb2d0", accent, "#8fd6b4"][i % 4]}" transform="rotate(${Math.round(r() * 180)} ${sx} ${sy})"/>`;
  }
  return out;
}

/** Wrapped gift box with ribbon and bow. (x, y) is the bottom centre. */
function giftBox(x, y, s, color, ribbon) {
  const lidH = s * 0.22;
  const top = y - s;
  let out = `<rect x="${x - s / 2}" y="${top + lidH}" width="${s}" height="${s - lidH}" rx="${s * 0.06}" fill="${color}"/>`;
  out += `<rect x="${x - s * 0.55}" y="${top}" width="${s * 1.1}" height="${lidH}" rx="${s * 0.05}" fill="${color}" filter="brightness(1.1)"/>`;
  out += `<rect x="${x - s * 0.08}" y="${top}" width="${s * 0.16}" height="${s}" fill="${ribbon}"/>`;
  out += `<rect x="${x - s / 2}" y="${top + lidH + (s - lidH) * 0.42}" width="${s}" height="${s * 0.14}" fill="${ribbon}"/>`;
  out += `<ellipse cx="${x - s * 0.16}" cy="${top - s * 0.05}" rx="${s * 0.16}" ry="${s * 0.1}" fill="${ribbon}" transform="rotate(-20 ${x - s * 0.16} ${top - s * 0.05})"/>`;
  out += `<ellipse cx="${x + s * 0.16}" cy="${top - s * 0.05}" rx="${s * 0.16}" ry="${s * 0.1}" fill="${ribbon}" transform="rotate(20 ${x + s * 0.16} ${top - s * 0.05})"/>`;
  out += `<circle cx="${x}" cy="${top - s * 0.02}" r="${s * 0.06}" fill="${ribbon}"/>`;
  return out;
}

/** Golden trophy. (x, y) is the base centre; s is the height. */
function trophy(x, y, s) {
  const gold = "#f2b53d";
  const dark = "#d1901f";
  const cupTop = y - s;
  const cupH = s * 0.5;
  let out = `<rect x="${x - s * 0.22}" y="${y - s * 0.08}" width="${s * 0.44}" height="${s * 0.08}" rx="${s * 0.02}" fill="${dark}"/>`;
  out += `<rect x="${x - s * 0.14}" y="${y - s * 0.16}" width="${s * 0.28}" height="${s * 0.08}" fill="${gold}"/>`;
  out += `<rect x="${x - s * 0.05}" y="${y - s * 0.52}" width="${s * 0.1}" height="${s * 0.38}" fill="${dark}"/>`;
  out += `<ellipse cx="${x}" cy="${y - s * 0.5}" rx="${s * 0.12}" ry="${s * 0.04}" fill="${dark}"/>`;
  out += `<path d="M${x - s * 0.3} ${cupTop} h${s * 0.6} v${cupH * 0.45} a${s * 0.3} ${cupH * 0.55} 0 0 1 -${s * 0.6} 0 z" fill="${gold}"/>`;
  out += `<path d="M${x - s * 0.3} ${cupTop + s * 0.06} a${s * 0.16} ${s * 0.16} 0 1 0 0 ${s * 0.3}" stroke="${gold}" stroke-width="${s * 0.05}" fill="none"/>`;
  out += `<path d="M${x + s * 0.3} ${cupTop + s * 0.06} a${s * 0.16} ${s * 0.16} 0 1 1 0 ${s * 0.3}" stroke="${gold}" stroke-width="${s * 0.05}" fill="none"/>`;
  out += `<rect x="${x - s * 0.3}" y="${cupTop}" width="${s * 0.6}" height="${s * 0.06}" fill="#ffe08a"/>`;
  out += shapes.sparkle(x + s * 0.02, cupTop + s * 0.2, s * 0.14, "#fff6d6", 0.95);
  return out;
}

/** Party popper cone with a burst. (x, y) is the cone tip; rot points the cone. */
function popper(x, y, s, rot, color) {
  const r = rng(Math.round(x + y));
  let burst = "";
  for (let i = 0; i < 12; i++) {
    const a = -90 + (r() - 0.5) * 100;
    const d = s * (0.9 + r() * 1.2);
    const px = x + Math.cos((a * Math.PI) / 180) * d;
    const py = y - s * 0.9 + Math.sin((a * Math.PI) / 180) * d;
    burst += shapes.confetti(
      px,
      py,
      s * 0.22,
      [C.orange, C.gold, C.pink, C.mintSoft, C.blue][i % 5],
      0.9,
      Math.round(r() * 360),
    );
    if (i % 3 === 0)
      burst += `<path d="M${x} ${y - s * 0.9} Q${(x + px) / 2 + 20} ${(y - s * 0.9 + py) / 2 - 30} ${px} ${py}" stroke="${C.gold}" stroke-width="3" fill="none" opacity="0.6"/>`;
  }
  const cone = `<path d="M${x} ${y} l${-s * 0.28} ${-s * 0.9} h${s * 0.56} z" fill="${color}"/><path d="M${x - s * 0.2} ${y - s * 0.62} l${s * 0.4} 0" stroke="#fff" stroke-width="3" opacity="0.6"/><path d="M${x - s * 0.12} ${y - s * 0.36} l${s * 0.24} 0" stroke="#fff" stroke-width="3" opacity="0.6"/>`;
  return `<g transform="rotate(${rot} ${x} ${y})">${burst}${cone}</g>`;
}

/** Bunting flags hanging along a gentle curve across the top. */
function bunting(colors) {
  const y0 = 60;
  let out = `<path d="M-10 ${y0} Q${W / 2} ${y0 + 120} ${W + 10} ${y0}" stroke="#9a7b6a" stroke-width="3" fill="none"/>`;
  const n = 13;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = t * W;
    const y = y0 + 4 * t * (1 - t) * 60;
    out += `<path d="M${x - 26} ${y} h52 l-26 48 z" fill="${colors[i % colors.length]}" opacity="0.95"/>`;
  }
  return out;
}

let hatSeq = 0;
/** Striped party hat with a brim and pom-pom. (x, y) is the centre of the brim; h is the height. */
function partyHat(x, y, h, rot, { body, stripe, brim, pom }) {
  const id = `hat${++hatSeq}`;
  const w = h * 0.72;
  const tri = `M${x - w / 2} ${y} L${x} ${y - h} L${x + w / 2} ${y} Z`;
  let bands = "";
  for (let i = 1; i < 5; i += 2) {
    bands += `<rect x="${x - w}" y="${y - h + (i * h) / 5}" width="${w * 2}" height="${h / 9}" fill="${stripe}"/>`;
  }
  let dots = "";
  for (const [dx, dy] of [
    [-0.12, 0.3],
    [0.1, 0.52],
    [-0.18, 0.74],
    [0.2, 0.86],
  ]) {
    dots += `<circle cx="${x + dx * w}" cy="${y - h + dy * h}" r="${h * 0.035}" fill="#fff" opacity="0.85"/>`;
  }
  return `<g transform="rotate(${rot} ${x} ${y})">
    <defs><clipPath id="${id}"><path d="${tri}"/></clipPath></defs>
    <path d="${tri}" fill="${body}"/>
    <g clip-path="url(#${id})">${bands}${dots}</g>
    <ellipse cx="${x}" cy="${y}" rx="${w / 2 + 5}" ry="${h * 0.075}" fill="${brim}"/>
    <circle cx="${x}" cy="${y - h}" r="${h * 0.1}" fill="${pom}"/>
  </g>`;
}

/** A cluster of balloons whose strings meet at (tieX, tieY). */
function balloonCluster(tieX, tieY, balloons) {
  let strings = "";
  let heads = "";
  for (const [bx, by, s, c] of balloons) {
    strings += `<path d="M${bx} ${by + s * 0.58} Q${(bx + tieX) / 2 + 18} ${(by + tieY) / 2} ${tieX} ${tieY}" stroke="#9a7b6a" stroke-width="2.5" fill="none" opacity="0.8"/>`;
    heads += shapes.balloon(bx, by, s, c, 0.97);
    heads += `<ellipse cx="${bx - s * 0.16}" cy="${by - s * 0.2}" rx="${s * 0.08}" ry="${s * 0.13}" fill="#fff" opacity="0.5"/>`;
  }
  return strings + heads;
}

function svg(inner) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`,
  );
}

async function bird(name, height, { flop = false } = {}) {
  let img = sharp(path.join(brand, `${name}.webp`)).resize({ height, kernel: "lanczos3" });
  if (flop) img = img.flop();
  const buf = await img.png().toBuffer();
  const meta = await sharp(buf).metadata();
  return { buf, w: meta.width, h: meta.height };
}

/** Ground shadow under a figure. */
function shadow(cx, bottom, w) {
  return `<ellipse cx="${cx}" cy="${bottom - 6}" rx="${w * 0.42}" ry="${w * 0.06}" fill="#000" opacity="0.10"/>`;
}

const C = {
  pink: "#e8476c",
  pinkSoft: "#f4a3b5",
  purple: "#8b5cf6",
  glow: "#fcd9a8",
  gold: "#ffd27a",
  orange: "#e0642d",
  mint: "#1f8a5b",
  mintSoft: "#8fd6b4",
  blue: "#7fb2d0",
  cream: "#fff3e8",
};

const scenes = {
  // Couple beside a birthday cake, gift boxes on the other side, confetti above.
  // Birthday party: bunting, balloons both sides, cake, gifts, rainbow confetti, party hats on the couple.
  "birthday-postcard": async () => {
    const couple = await bird("lovebirds", 520);
    const x = Math.round((W - couple.w) / 2 - 10);
    const y = H - couple.h - 30;
    const rainbow = ["#f0417f", "#ffac1c", "#1fb5c9", "#8a63f5", "#3ec27a"];
    const props =
      bunting(rainbow) +
      balloonCluster(170, 520, [
        [95, 215, 118, "#f0417f"],
        [200, 175, 108, "#1fb5c9"],
        [150, 300, 100, "#ffac1c"],
      ]) +
      balloonCluster(1080, 540, [
        [1010, 205, 110, "#8a63f5"],
        [1120, 180, 118, "#3ec27a"],
        [1070, 300, 100, "#f0417f"],
      ]) +
      cake(185, H - 40, 220, {
        base: "#ffd3e4",
        frosting: "#fffaf3",
        accent: "#f0417f",
        candles: 4,
      }) +
      giftBox(1040, H - 40, 150, "#8a63f5", "#ffc53d") +
      giftBox(1150, H - 40, 105, "#1fb5c9", "#f0417f");
    // Head positions measured on lovebirds.webp as fractions of its size.
    const hats =
      partyHat(x + couple.w * 0.3, y + couple.h * 0.13, 82, -16, {
        body: "#1fb5c9",
        stripe: "#ffac1c",
        brim: "#f0417f",
        pom: "#ffd24d",
      }) +
      partyHat(x + couple.w * 0.69, y + couple.h * 0.07, 86, 14, {
        body: "#f0417f",
        stripe: "#8a63f5",
        brim: "#ffac1c",
        pom: "#3ec27a",
      });
    return {
      under: svg(
        shadow(x + couple.w / 2, H - 30, couple.w) +
          props +
          scatter("confetti", 46, rainbow, 11, {
            band: [150, 470],
            size: [14, 28],
            opacity: [0.6, 0.95],
            keepOut: [x + 40, y, x + couple.w - 40, H],
          }) +
          scatter("sparkle", 10, ["#ffd24d", "#1fb5c9", "#f0417f"], 12, {
            band: [140, 420],
            size: [18, 34],
            opacity: [0.7, 1],
            keepOut: [x + 40, y, x + couple.w - 40, H],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(hats),
    };
  },
  // Blue bird with balloons, a cake, a stack of gifts and confetti.
  "birthday-surprise": async () => {
    const b = await bird("bird-blue", 500);
    const x = Math.round(W / 2 - b.w / 2 + 40);
    const y = H - b.h - 30;
    const balloons = [
      [230, 190, 140, C.orange],
      [330, 130, 120, C.gold],
      [150, 300, 110, C.pinkSoft],
    ]
      .map(
        ([bx, by, s, c]) =>
          shapes.balloonString(bx, by + s * 0.55, s, "#9a7b6a", 0.7) +
          shapes.balloon(bx, by, s, c, 0.95),
      )
      .join("");
    const props =
      cake(1010, H - 40, 200, {
        base: "#ffd9b3",
        frosting: "#fff8f0",
        accent: C.orange,
        candles: 5,
      }) +
      giftBox(300, H - 40, 130, C.orange, C.gold) +
      giftBox(300, H - 40 - 130, 95, C.gold, C.orange) +
      giftBox(420, H - 40, 90, C.pinkSoft, C.pink);
    return {
      under: svg(
        shadow(x + b.w / 2, H - 30, b.w) +
          balloons +
          props +
          scatter("confetti", 44, [C.orange, C.gold, C.pinkSoft, C.blue], 21, {
            band: [0, 480],
            size: [14, 30],
            opacity: [0.5, 0.95],
            keepOut: [x, y, x + b.w, H],
          }),
      ),
      layers: [{ input: b.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Couple with drifting hearts, evening glow.
  anniversary: async () => {
    const couple = await bird("lovebirds", 580);
    const x = Math.round((W - couple.w) / 2);
    const y = H - couple.h - 30;
    return {
      under: svg(
        shadow(W / 2, H - 30, couple.w) +
          scatter("heart", 18, [C.pink, C.pinkSoft, C.purple], 31, {
            band: [20, 520],
            size: [22, 54],
            opacity: [0.35, 0.85],
            keepOut: [x + 60, y + 40, x + couple.w - 60, H],
          }) +
          scatter("star", 30, [C.glow], 32, { band: [0, 420], size: [10, 22], opacity: [0.6, 1] }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Two friends side by side, facing each other, with sparkles.
  friendship: async () => {
    const pink = await bird("bird-pink", 480);
    const blue = await bird("bird-blue", 470, { flop: true });
    const gap = 60;
    const total = pink.w + gap + blue.w;
    const x1 = Math.round((W - total) / 2);
    const x2 = x1 + pink.w + gap;
    return {
      under: svg(
        shadow(x1 + pink.w / 2, H - 30, pink.w) +
          shadow(x2 + blue.w / 2, H - 30, blue.w) +
          scatter("sparkle", 22, [C.gold, C.mintSoft, C.cream], 41, {
            band: [20, 520],
            size: [16, 40],
            opacity: [0.5, 0.95],
            keepOut: [x1, H - pink.h, x2 + blue.w, H],
          }),
      ),
      layers: [
        { input: pink.buf, left: x1, top: H - pink.h - 30 },
        { input: blue.buf, left: x2, top: H - blue.h - 30 },
      ],
      over: svg(""),
    };
  },
  // Pink bird among green leaves.
  "thank-you": async () => {
    const b = await bird("bird-pink", 540);
    const x = Math.round((W - b.w) / 2);
    const y = H - b.h - 30;
    return {
      under: svg(
        shadow(W / 2, H - 30, b.w) +
          scatter("leaf", 34, [C.mintSoft, C.mint, "#b7e3c9"], 51, {
            band: [0, 620],
            size: [30, 64],
            opacity: [0.35, 0.8],
            keepOut: [x + 40, y + 40, x + b.w - 40, H],
          }),
      ),
      layers: [{ input: b.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Blue bird with a warm sparkle halo.
  appreciation: async () => {
    const b = await bird("bird-blue", 540);
    const x = Math.round((W - b.w) / 2);
    const y = H - b.h - 30;
    return {
      under: svg(
        shadow(W / 2, H - 30, b.w) +
          `<circle cx="${W / 2}" cy="${y + 200}" r="300" fill="${C.gold}" opacity="0.18"/>` +
          scatter("sparkle", 24, [C.gold, C.orange, C.cream], 61, {
            band: [0, 600],
            size: [18, 44],
            opacity: [0.5, 1],
            keepOut: [x + 40, y + 40, x + b.w - 40, H],
          }),
      ),
      layers: [{ input: b.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Far apart, a trail of hearts between them, night stars.
  "miss-you": async () => {
    const pink = await bird("bird-pink", 400);
    const blue = await bird("bird-blue", 390, { flop: true });
    const x1 = 70;
    const x2 = W - blue.w - 70;
    const trail = Array.from({ length: 7 }, (_, i) => {
      const t = (i + 1) / 8;
      const hx = x1 + pink.w + t * (x2 - x1 - pink.w);
      const hy = 430 - Math.sin(t * Math.PI) * 190;
      return shapes.heart(
        hx,
        hy,
        18 + Math.sin(t * Math.PI) * 14,
        i % 2 ? C.pink : C.pinkSoft,
        0.85,
      );
    }).join("");
    return {
      under: svg(
        shadow(x1 + pink.w / 2, H - 30, pink.w) +
          shadow(x2 + blue.w / 2, H - 30, blue.w) +
          scatter("star", 40, [C.glow, C.cream], 71, {
            band: [0, 380],
            size: [8, 20],
            opacity: [0.6, 1],
          }) +
          trail,
      ),
      layers: [
        { input: pink.buf, left: x1, top: H - pink.h - 30 },
        { input: blue.buf, left: x2, top: H - blue.h - 30 },
      ],
      over: svg(""),
    };
  },
  // Plain couple with a few petals.
  "general-postcard": async () => {
    const couple = await bird("lovebirds", 600);
    const x = Math.round((W - couple.w) / 2);
    return {
      under: svg(
        shadow(W / 2, H - 30, couple.w) +
          scatter("petal", 12, [C.pinkSoft, C.cream], 81, {
            band: [40, 400],
            size: [18, 30],
            opacity: [0.3, 0.6],
            keepOut: [x, 100, x + couple.w, H],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: H - couple.h - 30 }],
      over: svg(""),
    };
  },
  // Couple looking up at a starry sky with a crescent moon.
  "memory-timeline": async () => {
    const couple = await bird("lovebirds", 540);
    const x = Math.round((W - couple.w) / 2);
    const moon = `<circle cx="960" cy="150" r="70" fill="${C.glow}" opacity="0.95"/><circle cx="1000" cy="130" r="62" fill="#1b1442" opacity="0"/>`;
    return {
      under: svg(
        shadow(W / 2, H - 30, couple.w) +
          moon +
          scatter("star", 60, [C.glow, C.cream], 91, {
            band: [0, 460],
            size: [6, 22],
            opacity: [0.5, 1],
            keepOut: [880, 60, 1050, 240],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: H - couple.h - 30 }],
      over: svg(""),
    };
  },
  // Blue bird with a trophy, party poppers, bunting and a confetti burst.
  // Party invitation: the pink bird in a party hat, balloons behind her, gifts and a popper, bunting above.
  "party-invitation": async () => {
    const b = await bird("bird-pink", 500);
    const x = Math.round((W - b.w) / 2 - 60);
    const y = H - b.h - 30;
    const colors = ["#f0417f", "#ffac1c", "#1fb5c9", "#8a63f5", "#3ec27a"];
    const props =
      bunting(colors) +
      balloonCluster(x + b.w * 0.45, y + b.h * 0.62, [
        [x - 130, 250, 112, "#1fb5c9"],
        [x - 30, 185, 120, "#ffac1c"],
        [x + 70, 285, 100, "#8a63f5"],
      ]) +
      giftBox(960, H - 40, 160, "#f0417f", "#ffd24d") +
      giftBox(1095, H - 40, 110, "#3ec27a", "#f0417f") +
      popper(1110, 390, 110, -30, "#ffac1c");
    const hat = partyHat(x + b.w * 0.5, y + b.h * 0.1, 92, 10, {
      body: "#8a63f5",
      stripe: "#ffd24d",
      brim: "#f0417f",
      pom: "#1fb5c9",
    });
    return {
      under: svg(
        shadow(x + b.w / 2, H - 30, b.w) +
          props +
          scatter("confetti", 36, colors, 201, {
            band: [140, 560],
            size: [16, 32],
            opacity: [0.55, 0.95],
            keepOut: [x + 30, y + 30, x + b.w - 30, H],
          }),
      ),
      layers: [{ input: b.buf, left: x, top: y }],
      over: svg(hat),
    };
  },
  // Wedding: the couple under two gold rings, hearts drifting, a little sparkle.
  "wedding-invitation": async () => {
    const couple = await bird("lovebirds", 540);
    const x = Math.round((W - couple.w) / 2);
    const y = H - couple.h - 30;
    const rings =
      `<g fill="none" stroke="#e2b25a" stroke-width="14" stroke-linecap="round">` +
      `<circle cx="${W / 2 - 46}" cy="185" r="68"/><circle cx="${W / 2 + 46}" cy="185" r="68"/></g>` +
      `<circle cx="${W / 2 - 46}" cy="115" r="13" fill="#fff" stroke="#e2b25a" stroke-width="4"/>`;
    return {
      under: svg(
        shadow(x + couple.w / 2, H - 30, couple.w) +
          rings +
          scatter("heart", 26, ["#f4a3b5", "#e8476c", "#fcd9a8"], 301, {
            band: [100, 600],
            size: [18, 44],
            opacity: [0.45, 0.9],
            keepOut: [x + 20, y + 20, x + couple.w - 20, H],
          }) +
          scatter("sparkle", 12, ["#ffd27a"], 302, {
            band: [80, 420],
            size: [22, 42],
            opacity: [0.7, 1],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Baby shower: a big bird and a small one, pastel balloons, soft dots, one gift.
  "baby-shower": async () => {
    const big = await bird("bird-pink", 480);
    const small = await bird("bird-blue", 300, { flop: true });
    const bx = Math.round(W / 2 - big.w - 10);
    const by = H - big.h - 30;
    const sx = Math.round(W / 2 + 30);
    const sy = H - small.h - 30;
    const pastel = ["#8fd6b4", "#bfe3f5", "#f4c6d2", "#fde9a0", "#ded1fa"];
    const props =
      balloonCluster(sx + small.w * 0.5, sy + small.h * 0.5, [
        [sx + small.w + 70, 255, 110, "#8fd6b4"],
        [sx + small.w + 180, 195, 118, "#bfe3f5"],
        [sx + small.w + 130, 345, 96, "#f4c6d2"],
      ]) + giftBox(150, H - 40, 130, "#bfe3f5", "#f4c6d2");
    return {
      under: svg(
        shadow(bx + big.w / 2, H - 30, big.w) +
          shadow(sx + small.w / 2, H - 30, small.w) +
          props +
          scatter("dot", 40, pastel, 401, {
            band: [80, 560],
            size: [10, 26],
            opacity: [0.5, 0.9],
          }) +
          scatter("sparkle", 8, ["#fde9a0"], 402, {
            band: [100, 300],
            size: [20, 36],
            opacity: [0.7, 1],
          }),
      ),
      layers: [
        { input: big.buf, left: bx, top: by },
        { input: small.buf, left: sx, top: sy },
      ],
      over: svg(""),
    };
  },
  // Graduation: the blue bird in a mortarboard, a rolled diploma, gold and navy confetti.
  "graduation-party": async () => {
    const b = await bird("bird-blue", 520);
    const x = Math.round((W - b.w) / 2 + 20);
    const y = H - b.h - 30;
    const cx = x + b.w * 0.53;
    const cy = y + b.h * 0.13;
    const cap =
      `<g><ellipse cx="${cx}" cy="${cy + 28}" rx="64" ry="36" fill="#2b2430"/>` +
      `<polygon points="${cx - 150},${cy} ${cx},${cy - 60} ${cx + 150},${cy} ${cx},${cy + 60}" fill="#3a3142"/>` +
      `<polygon points="${cx - 150},${cy} ${cx},${cy - 60} ${cx + 150},${cy} ${cx},${cy + 36}" fill="#4a4056"/>` +
      `<path d="M${cx} ${cy} L${cx + 118} ${cy + 12} L${cx + 124} ${cy + 112}" stroke="#ffd27a" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${cx + 124}" cy="${cy + 120}" r="12" fill="#ffd27a"/></g>`;
    const diploma =
      `<g transform="translate(170 ${H - 118})"><rect x="0" y="0" width="190" height="70" rx="35" fill="#fff3e8" stroke="#e9d2bd" stroke-width="4"/>` +
      `<rect x="70" y="-8" width="50" height="86" rx="10" fill="#e8476c"/></g>`;
    const colors = ["#ffd27a", "#7fb2d0", "#2b2430", "#e8476c"];
    return {
      under: svg(
        shadow(x + b.w / 2, H - 30, b.w) +
          bunting(["#ffd27a", "#7fb2d0", "#e8476c", "#2b2430", "#8fd6b4"]) +
          diploma +
          scatter("confetti", 34, colors, 501, {
            band: [140, 560],
            size: [16, 32],
            opacity: [0.55, 0.95],
            keepOut: [x + 30, y + 30, x + b.w - 30, H],
          }) +
          scatter("sparkle", 10, ["#ffd27a"], 502, {
            band: [120, 380],
            size: [22, 40],
            opacity: [0.7, 1],
          }),
      ),
      layers: [{ input: b.buf, left: x, top: y }],
      over: svg(cap),
    };
  },
  // Housewarming: the couple beside a small house with heart-shaped smoke, sparkles around.
  housewarming: async () => {
    const couple = await bird("lovebirds", 480);
    const x = Math.round(W / 2 - couple.w - 20);
    const y = H - couple.h - 30;
    const hx = Math.round(W / 2 + 90);
    const house =
      `<g transform="translate(${hx} ${H - 40})">` +
      `<rect x="0" y="-250" width="280" height="250" rx="10" fill="#fde9c8" stroke="#e9c79a" stroke-width="4"/>` +
      `<polygon points="-24,-250 140,-380 304,-250" fill="#e8476c"/>` +
      `<rect x="200" y="-350" width="34" height="70" rx="4" fill="#9a7b6a"/>` +
      `<rect x="108" y="-150" width="64" height="150" rx="8" fill="#9a7b6a"/>` +
      `<circle cx="160" cy="-78" r="5" fill="#ffd27a"/>` +
      `<rect x="28" y="-200" width="60" height="60" rx="6" fill="#bfe3f5" stroke="#9fcde8" stroke-width="3"/>` +
      `<rect x="192" y="-200" width="60" height="60" rx="6" fill="#bfe3f5" stroke="#9fcde8" stroke-width="3"/>` +
      `<path d="M58 -200 V-140 M28 -170 H88 M222 -200 V-140 M192 -170 H252" stroke="#9fcde8" stroke-width="3"/>` +
      `</g>` +
      shapes.heart(hx + 206, H - 420, 34, "#f4a3b5", 0.9) +
      shapes.heart(hx + 236, H - 470, 26, "#f4a3b5", 0.7) +
      shapes.heart(hx + 262, H - 515, 20, "#f4a3b5", 0.5);
    return {
      under: svg(
        shadow(x + couple.w / 2, H - 30, couple.w) +
          house +
          scatter("sparkle", 12, ["#ffd27a", "#7fb2d0"], 601, {
            band: [100, 420],
            size: [20, 40],
            opacity: [0.6, 1],
            keepOut: [hx - 40, H - 400, hx + 320, H],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Engagement: the couple under one ring with a gem, hearts and sparkles.
  "engagement-party": async () => {
    const couple = await bird("lovebirds", 540);
    const x = Math.round((W - couple.w) / 2);
    const y = H - couple.h - 30;
    const ring =
      `<circle cx="${W / 2}" cy="190" r="72" fill="none" stroke="#e2b25a" stroke-width="14"/>` +
      `<polygon points="${W / 2 - 26},108 ${W / 2},78 ${W / 2 + 26},108 ${W / 2},138" fill="#bfe3f5" stroke="#8fc4e6" stroke-width="4"/>` +
      `<polygon points="${W / 2 - 26},108 ${W / 2 + 26},108 ${W / 2},138" fill="#dff2fb" opacity="0.8"/>`;
    return {
      under: svg(
        shadow(x + couple.w / 2, H - 30, couple.w) +
          ring +
          scatter("heart", 22, ["#f4a3b5", "#e8476c"], 701, {
            band: [100, 600],
            size: [18, 40],
            opacity: [0.45, 0.9],
            keepOut: [x + 20, y + 20, x + couple.w - 20, H],
          }) +
          scatter("sparkle", 14, ["#ffd27a"], 702, {
            band: [60, 420],
            size: [22, 44],
            opacity: [0.7, 1],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Farewell: the two birds, a suitcase, a paper plane and soft bunting.
  "farewell-party": async () => {
    const pink = await bird("bird-pink", 460);
    const blue = await bird("bird-blue", 420, { flop: true });
    const px = Math.round(W / 2 - pink.w - 20);
    const py = H - pink.h - 30;
    const bx = Math.round(W / 2 + 40);
    const by = H - blue.h - 30;
    const suitcase =
      `<g transform="translate(120 ${H - 40})">` +
      `<rect x="0" y="-150" width="190" height="150" rx="16" fill="#c98bc0" stroke="#a66fa0" stroke-width="4"/>` +
      `<rect x="60" y="-186" width="70" height="40" rx="10" fill="none" stroke="#a66fa0" stroke-width="8"/>` +
      `<rect x="0" y="-100" width="190" height="14" fill="#a66fa0"/>` +
      `<rect x="78" y="-112" width="34" height="38" rx="6" fill="#ffd27a"/>` +
      `</g>`;
    const plane =
      `<g transform="translate(980 220) rotate(-18)">` +
      `<polygon points="0,0 150,-40 60,20" fill="#fff3e8" stroke="#c9b8a8" stroke-width="3"/>` +
      `<polygon points="60,20 150,-40 70,60" fill="#e9dccd" stroke="#c9b8a8" stroke-width="3"/>` +
      `</g>` +
      `<path d="M700 300 Q 800 260, 960 236" stroke="#c9b8a8" stroke-width="3" fill="none" stroke-dasharray="10 12"/>`;
    return {
      under: svg(
        shadow(px + pink.w / 2, H - 30, pink.w) +
          shadow(bx + blue.w / 2, H - 30, blue.w) +
          bunting(["#c98bc0", "#ffd27a", "#7fb2d0", "#f4a3b5", "#8fd6b4"]) +
          suitcase +
          plane +
          scatter("confetti", 26, ["#c98bc0", "#ffd27a", "#7fb2d0", "#f4a3b5"], 801, {
            band: [140, 560],
            size: [14, 28],
            opacity: [0.5, 0.9],
            keepOut: [px + 20, py + 20, bx + blue.w - 20, H],
          }),
      ),
      layers: [
        { input: pink.buf, left: px, top: py },
        { input: blue.buf, left: bx, top: by },
      ],
      over: svg(""),
    };
  },
  // Ahlu: the couple beside a lacquered alms bowl on its stand, lotus flowers and gold sparkles.
  // Objects only: no monks and no Buddha images, out of respect.
  ahlu: async () => {
    const couple = await bird("lovebirds", 470);
    const x = Math.round(W / 2 + 10);
    const y = H - couple.h - 30;
    const bx = 330;
    const bowl =
      `<g transform="translate(${bx} ${H - 40})">` +
      // Stand, then a round lacquer bowl with a domed lid of the same width, a gold seam and a small spire.
      `<path d="M-80 0 l18 -56 h124 l18 56 z" fill="#7a2a22"/>` +
      `<rect x="-70" y="-66" width="140" height="12" rx="5" fill="#d9a441"/>` +
      `<path d="M-150 -170 a150 112 0 0 0 300 0 z" fill="#2f1d1a"/>` +
      `<path d="M-150 -170 a150 120 0 0 1 300 0 z" fill="#3b2622"/>` +
      `<path d="M-150 -170 h300" stroke="#d9a441" stroke-width="9"/>` +
      `<path d="M-112 -218 q112 -40 224 0" stroke="#d9a441" stroke-width="4" fill="none" opacity="0.7"/>` +
      `<path d="M-16 -286 l16 -46 l16 46 z" fill="#d9a441"/>` +
      `<rect x="-24" y="-292" width="48" height="10" rx="5" fill="#d9a441"/>` +
      `</g>`;
    const lotus = (lx, ly, s) => {
      let out = "";
      for (const [r, c] of [
        [-50, "#f4a3b5"],
        [50, "#f4a3b5"],
        [-25, "#f7c0cc"],
        [25, "#f7c0cc"],
        [0, "#fbd5dd"],
      ])
        out += `<ellipse cx="${lx}" cy="${ly - s * 0.45}" rx="${s * 0.2}" ry="${s * 0.5}" fill="${c}" transform="rotate(${r} ${lx} ${ly})"/>`;
      return (
        out +
        `<ellipse cx="${lx}" cy="${ly + 4}" rx="${s * 0.55}" ry="${s * 0.12}" fill="#8fd6b4"/>`
      );
    };
    return {
      under: svg(
        shadow(bx, H - 30, 300) +
          shadow(x + couple.w / 2, H - 30, couple.w) +
          bowl +
          lotus(110, H - 46, 110) +
          lotus(560, H - 46, 90) +
          scatter("sparkle", 16, ["#e2b25a", "#ffd27a"], 1001, {
            band: [60, 440],
            size: [20, 42],
            opacity: [0.6, 1],
            keepOut: [x + 20, y + 20, x + couple.w - 20, H],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Shinbyu: the couple under a golden ceremonial umbrella, lotus at its foot, gold sparkles.
  shinbyu: async () => {
    const couple = await bird("lovebirds", 440);
    const x = Math.round((W - couple.w) / 2);
    const y = H - couple.h - 30;
    const cx = W / 2;
    let scallops = "";
    for (let i = 0; i < 10; i++) {
      const sx = cx - 300 + i * 60;
      scallops += `<path d="M${sx} 250 q30 34 60 0" fill="#e2b25a"/>`;
    }
    const umbrella =
      `<path d="M${cx - 300} 250 C ${cx - 260} 90, ${cx + 260} 90, ${cx + 300} 250 z" fill="#d9a441"/>` +
      `<path d="M${cx - 240} 222 C ${cx - 200} 120, ${cx + 200} 120, ${cx + 240} 222" stroke="#f3d48a" stroke-width="8" fill="none"/>` +
      scallops +
      `<path d="M${cx - 300} 250 h600" stroke="#b9852e" stroke-width="6"/>` +
      `<rect x="${cx - 7}" y="250" width="14" height="${y - 230}" rx="6" fill="#b9852e"/>` +
      // A tapering spire of three tiers at the top, as on a ceremonial umbrella (never a cross).
      `<path d="M${cx - 30} 124 h60 l-8 -16 h-44 z" fill="#b9852e"/>` +
      `<path d="M${cx - 20} 108 h40 l-7 -16 h-26 z" fill="#d9a441"/>` +
      `<path d="M${cx - 12} 92 h24 l-12 -40 z" fill="#f3d48a"/>`;
    const lotus = (lx, ly, s) => {
      let out = "";
      for (const [r, c] of [
        [-50, "#f4a3b5"],
        [50, "#f4a3b5"],
        [-25, "#f7c0cc"],
        [25, "#f7c0cc"],
        [0, "#fbd5dd"],
      ])
        out += `<ellipse cx="${lx}" cy="${ly - s * 0.45}" rx="${s * 0.2}" ry="${s * 0.5}" fill="${c}" transform="rotate(${r} ${lx} ${ly})"/>`;
      return (
        out +
        `<ellipse cx="${lx}" cy="${ly + 4}" rx="${s * 0.55}" ry="${s * 0.12}" fill="#8fd6b4"/>`
      );
    };
    return {
      under: svg(
        shadow(x + couple.w / 2, H - 30, couple.w) +
          umbrella +
          lotus(170, H - 46, 120) +
          lotus(1030, H - 46, 120) +
          scatter("sparkle", 16, ["#e2b25a", "#ffd27a"], 1101, {
            band: [40, 520],
            size: [20, 42],
            opacity: [0.6, 1],
            keepOut: [cx - 320, 40, cx + 320, H],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Valentine: the couple in front of a big soft heart, a rose at the side, hearts floating up.
  valentine: async () => {
    const couple = await bird("lovebirds", 500);
    const x = Math.round((W - couple.w) / 2);
    const y = H - couple.h - 30;
    const big =
      `<g transform="translate(${W / 2 - 330} 40) scale(27.5)">` +
      `<path fill="#f7c0cc" d="M12 21s-7-4.6-9.5-9.2C.6 8 3 4 6.8 4c2 0 3.6 1.2 5.2 3 1.6-1.8 3.2-3 5.2-3 3.8 0 6.2 4 4.3 7.8C19 16.4 12 21 12 21z"/>` +
      `</g>` +
      `<g transform="translate(${W / 2 - 290} 70) scale(24.2)">` +
      `<path fill="#e8476c" opacity="0.18" d="M12 21s-7-4.6-9.5-9.2C.6 8 3 4 6.8 4c2 0 3.6 1.2 5.2 3 1.6-1.8 3.2-3 5.2-3 3.8 0 6.2 4 4.3 7.8C19 16.4 12 21 12 21z"/>` +
      `</g>`;
    const rose =
      `<g transform="translate(1010 ${H - 40})">` +
      `<path d="M0 0 C -6 -90, 10 -170, 0 -262" stroke="#4f9a6e" stroke-width="10" fill="none"/>` +
      `<ellipse cx="-34" cy="-120" rx="34" ry="14" fill="#6fbf8e" transform="rotate(-30 -34 -120)"/>` +
      `<ellipse cx="30" cy="-170" rx="30" ry="12" fill="#6fbf8e" transform="rotate(25 30 -170)"/>` +
      // A rosebud: two back petals, a folded centre, and a cupped front petal over the stem.
      `<path d="M-8 -262 C -70 -270, -62 -340, -22 -352 C -30 -320, -20 -290, -8 -262 z" fill="#a3233d"/>` +
      `<path d="M8 -262 C 70 -270, 62 -340, 22 -352 C 30 -320, 20 -290, 8 -262 z" fill="#a3233d"/>` +
      `<path d="M0 -268 C -34 -290, -28 -352, 0 -360 C 28 -352, 34 -290, 0 -268 z" fill="#c9304f"/>` +
      `<path d="M-6 -336 C 6 -350, 22 -338, 10 -322" stroke="#8e1d34" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<path d="M-48 -312 C -40 -262, 40 -262, 48 -312 C 30 -292, -30 -292, -48 -312 z" fill="#e8476c"/>` +
      `<path d="M-26 -258 l-22 -14 M26 -258 l22 -14" stroke="#4f9a6e" stroke-width="8" stroke-linecap="round"/>` +
      `</g>`;
    return {
      under: svg(
        big +
          shadow(x + couple.w / 2, H - 30, couple.w) +
          rose +
          scatter("heart", 26, ["#e8476c", "#f4a3b5", "#c9304f"], 1201, {
            band: [40, 600],
            size: [18, 44],
            opacity: [0.55, 0.95],
            keepOut: [W / 2 - 340, 40, W / 2 + 340, H],
          }) +
          scatter("sparkle", 10, ["#ffd27a"], 1202, {
            band: [40, 400],
            size: [18, 34],
            opacity: [0.6, 1],
            keepOut: [W / 2 - 340, 40, W / 2 + 340, H],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  // Places we've been: the couple at the end of a dashed route that loops between three map pins.
  "places-weve-been": async () => {
    const couple = await bird("lovebirds", 480);
    const x = Math.round(W / 2 - couple.w / 2 + 160);
    const y = H - couple.h - 30;
    const pin = (px, py, c) =>
      `<path d="M${px} ${py} c -26 -34 -26 -62 0 -62 c 26 0 26 28 0 62 z" fill="${c}" stroke="#fff" stroke-width="4"/><circle cx="${px}" cy="${py - 40}" r="9" fill="#fff"/>`;
    const route =
      `<path d="M80 700 C 180 560, 120 420, 260 380 S 520 420, 540 300 S 760 200, 820 330" stroke="#67758a" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.9"/>` +
      `<path d="M80 700 C 180 560, 120 420, 260 380 S 520 420, 540 300 S 760 200, 820 330" stroke="#fff" stroke-width="2.5" fill="none" stroke-dasharray="12 14" opacity="0.9"/>`;
    const plane = `<g transform="translate(900 150) rotate(-14)"><polygon points="0,0 130,-36 52,18" fill="#fff3e8" stroke="#c9b8a8" stroke-width="3"/><polygon points="52,18 130,-36 60,52" fill="#e9dccd" stroke="#c9b8a8" stroke-width="3"/></g>`;
    return {
      under: svg(
        shadow(x + couple.w / 2, H - 30, couple.w) +
          route +
          pin(80, 690, "#e8476c") +
          pin(260, 372, "#7fb2d0") +
          pin(540, 292, "#ffd27a") +
          plane +
          scatter("heart", 14, ["#f4a3b5", "#fcd9a8"], 901, {
            band: [80, 560],
            size: [16, 32],
            opacity: [0.4, 0.8],
            keepOut: [x + 20, y + 20, x + couple.w - 20, H],
          }),
      ),
      layers: [{ input: couple.buf, left: x, top: y }],
      over: svg(""),
    };
  },
  congratulations: async () => {
    const b = await bird("bird-blue", 520);
    const x = Math.round((W - b.w) / 2 + 30);
    const y = H - b.h - 30;
    const props =
      bunting([C.orange, C.gold, C.pink, C.mintSoft, C.blue]) +
      trophy(230, H - 40, 300) +
      popper(1080, H - 60, 120, -35, C.pink) +
      popper(120, 420, 90, 40, C.orange);
    return {
      under: svg(
        shadow(x + b.w / 2, H - 30, b.w) +
          props +
          scatter("confetti", 40, [C.orange, C.gold, C.pink, C.mintSoft, C.blue], 101, {
            band: [140, 560],
            size: [16, 34],
            opacity: [0.55, 0.95],
            keepOut: [x + 30, y + 30, x + b.w - 30, H],
          }) +
          scatter("sparkle", 10, [C.gold], 102, {
            band: [150, 320],
            size: [20, 40],
            opacity: [0.7, 1],
          }),
      ),
      layers: [{ input: b.buf, left: x, top: y }],
      over: svg(""),
    };
  },
};

await mkdir(outDir, { recursive: true });
for (const [slug, build] of Object.entries(scenes)) {
  const scene = await build();
  const info = await sharp({
    create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: scene.under, left: 0, top: 0 },
      ...scene.layers,
      { input: scene.over, left: 0, top: 0 },
    ])
    .webp({ quality: 86, alphaQuality: 90, effort: 6 })
    .toFile(path.join(outDir, `${slug}.webp`));
  console.log(`${slug}.webp: ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`);
}
