// Generates Minecraft-style pixel-art SVGs for the GitHub profile README.
// Usage: node build.js <outDir>
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

// ---------- 5x7 pixel font ----------
const G = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  J: ['....#', '....#', '....#', '....#', '#...#', '#...#', '.###.'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
  2: ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'],
  3: ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['...', '...', '...', '...', '...', '...', '...'],
  '.': ['.', '.', '.', '.', '.', '.', '#'],
  ',': ['.', '.', '.', '.', '.', '#', '#'],
  ':': ['.', '.', '#', '.', '.', '#', '.'],
  '!': ['#', '#', '#', '#', '#', '.', '#'],
  "'": ['#', '#', '.', '.', '.', '.', '.'],
  '·': ['.', '.', '.', '#', '.', '.', '.'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '-': ['....', '....', '....', '####', '....', '....', '....'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '>': ['#...', '.#..', '..#.', '...#', '..#.', '.#..', '#...'],
  '<': ['...#', '..#.', '.#..', '#...', '.#..', '..#.', '...#'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.####'],
  '(': ['.#', '#.', '#.', '#.', '#.', '#.', '.#'],
  ')': ['#.', '.#', '.#', '.#', '.#', '.#', '#.'],
  '_': ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
};
const glyph = (c) => G[c] || G[c.toUpperCase()] || G['?'];
function textWidth(s, k) {
  let w = 0;
  for (const c of s) w += (glyph(c)[0].length + 1) * k;
  return w - k;
}
// Returns a single <path> of merged horizontal runs.
function pixelPath(s, x, y, k) {
  let d = '';
  let cx = x;
  for (const c of s) {
    const g = glyph(c);
    for (let r = 0; r < 7; r++) {
      const row = g[r];
      let i = 0;
      while (i < row.length) {
        if (row[i] === '#') {
          let j = i;
          while (j < row.length && row[j] === '#') j++;
          d += `M${+(cx + i * k).toFixed(2)} ${+(y + r * k).toFixed(2)}h${+((j - i) * k).toFixed(2)}v${k}h${-+((j - i) * k).toFixed(2)}z`;
          i = j;
        } else i++;
      }
    }
    cx += (g[0].length + 1) * k;
  }
  return d;
}
// Pixel text with the classic 1-pixel drop shadow.
function ptext(s, x, y, k, fill, shadow = '#2a2a2a', anchor = 'start') {
  const w = textWidth(s, k);
  if (anchor === 'middle') x -= w / 2;
  if (anchor === 'end') x -= w;
  let out = '';
  if (shadow) out += `<path d="${pixelPath(s, x + k, y + k, k)}" fill="${shadow}"/>`;
  out += `<path d="${pixelPath(s, x, y, k)}" fill="${fill}"/>`;
  return out;
}

// ---------- procedural textures ----------
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function hexMix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
// 16x16 grid -> <pattern>, each cell a colour from fn(x,y,r)
function texture(id, px, seed, fn) {
  const r = rng(seed);
  const size = px * 16;
  let body = '';
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const c = fn(x, y, r);
      if (c) body += `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${c}"/>`;
    }
  }
  return `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${body}</pattern>`;
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const PAL = {
  grass: ['#5d9b3a', '#6fae45', '#4f8a30', '#7cbd4f', '#66a33f'],
  dirt: ['#7a5536', '#8b6240', '#6b4a2e', '#94704c', '#5e3f27'],
  stone: ['#7d7d7d', '#888888', '#727272', '#939393', '#6a6a6a'],
  deep: ['#34343a', '#3c3c43', '#2d2d32', '#45454d', '#29292e'],
  bedrock: ['#2b2b2b', '#4a4a4a', '#1c1c1c', '#5c5c5c', '#383838'],
};
const T = {
  grassSide: (px, seed, id = 'grassSide') =>
    texture(id, px, seed, (x, y, r) => {
      const drip = [3, 2, 4, 3, 2, 3, 5, 3, 2, 4, 3, 2, 3, 4, 2, 3][x];
      if (y < drip) return pick(r, PAL.grass);
      return pick(r, PAL.dirt);
    }),
  dirt: (px, seed, id = 'dirt') => texture(id, px, seed, (x, y, r) => pick(r, PAL.dirt)),
  stone: (px, seed, id = 'stone') => texture(id, px, seed, (x, y, r) => pick(r, PAL.stone)),
  deep: (px, seed, id = 'deep') => texture(id, px, seed, (x, y, r) => pick(r, PAL.deep)),
  bedrock: (px, seed, id = 'bedrock') => texture(id, px, seed, (x, y, r) => pick(r, PAL.bedrock)),
  ore: (px, seed, id, ore) => {
    // stone with 3-4 blobs of ore colour
    const rr = rng(seed + 7);
    const blobs = Array.from({ length: 5 }, () => [2 + Math.floor(rr() * 12), 2 + Math.floor(rr() * 12)]);
    return texture(id, px, seed, (x, y, r) => {
      for (const [bx, by] of blobs) {
        const d = Math.abs(x - bx) + Math.abs(y - by);
        if (d === 0) return ore[2];
        if (d === 1) return r() < 0.6 ? ore[0] : ore[1];
        if (d === 2 && r() < 0.35) return ore[1];
      }
      return pick(r, PAL.stone);
    });
  },
};
const ORES = {
  emerald: ['#17dd62', '#0f9d46', '#a8f5c4'],
  redstone: ['#e01b1b', '#9b0d0d', '#ff8080'],
  gold: ['#fcee4b', '#d6a90f', '#fffbd0'],
  lapis: ['#2a5bd6', '#1a3a99', '#8fb1ff'],
  diamond: ['#4be3e0', '#1aa7a4', '#d4fffe'],
  iron: ['#d8af93', '#a87c5e', '#f4dccb'],
};

function svg(w, h, defs, body, style = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">` +
    (style ? `<style>${style}</style>` : '') + `<defs>${defs}</defs>${body}</svg>`;
}
const MONO = `font-family="'JetBrains Mono','Cascadia Code',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"`;
function mono(s, x, y, size, fill, extra = '') {
  const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<text x="${x}" y="${y}" ${MONO} font-size="${size}" fill="${fill}" ${extra}>${esc}</text>`;
}
function wrap(s, n) {
  const words = s.split(' ');
  const lines = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + w).trim().length > n) lines.push(w);
    else lines[lines.length - 1] = (cur + ' ' + w).trim();
  }
  return lines;
}
// Bevelled GUI box (the classic inventory look)
function guiBox(x, y, w, h, { fill = '#c6c6c6', light = '#ffffff', dark = '#555555', edge = '#000000', b = 4 } = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${edge}"/>` +
    `<rect x="${x + b}" y="${y + b}" width="${w - 2 * b}" height="${h - 2 * b}" fill="${dark}"/>` +
    `<rect x="${x + b}" y="${y + b}" width="${w - 3 * b}" height="${h - 3 * b}" fill="${light}"/>` +
    `<rect x="${x + 2 * b}" y="${y + 2 * b}" width="${w - 4 * b}" height="${h - 4 * b}" fill="${fill}"/>`;
}
function slot(x, y, s) {
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#ffffff"/>` +
    `<rect x="${x}" y="${y}" width="${s - 3}" height="${s - 3}" fill="#373737"/>` +
    `<rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" fill="#8b8b8b"/>`;
}
const W = 840;
const write = (name, s) => fs.writeFileSync(path.join(OUT, name), s);

// ---------- HEADER ----------
(function header() {
  const H = 300;
  const r = rng(42);
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(r() * W / 3) * 3, y = Math.floor(r() * 220 / 3) * 3;
    const s = r() < 0.15 ? 4 : 2;
    const d = (r() * 4).toFixed(2);
    stars += `<rect class="tw" style="animation-delay:${d}s" x="${x}" y="${y}" width="${s}" height="${s}" fill="#e8ecff"/>`;
  }
  // blocky moon
  const moon = `<g transform="translate(724 34)"><rect width="48" height="48" fill="#f2f0d8"/><rect x="8" y="10" width="10" height="8" fill="#d9d6b8"/><rect x="28" y="26" width="12" height="10" fill="#d9d6b8"/><rect x="14" y="32" width="6" height="6" fill="#d9d6b8"/><rect x="-6" y="-6" width="60" height="60" fill="#f2f0d8" opacity=".08"/></g>`;
  // drifting clouds
  const cloud = (x, y, s) => `<g opacity=".16" fill="#ffffff"><rect x="${x}" y="${y}" width="${16 * s}" height="${4 * s}"/><rect x="${x + 3 * s}" y="${y - 3 * s}" width="${9 * s}" height="${3 * s}"/></g>`;
  const clouds = `<g class="cl">${cloud(40, 70, 8)}${cloud(470, 40, 6)}${cloud(900, 90, 7)}${cloud(1330, 55, 8)}</g>`;
  // title with stone fill + extruded shadow
  const title = 'GHAZANFAR AHMED';
  const k = 7;
  const tw = textWidth(title, k);
  const tx = Math.round((W - tw) / 2), ty = 72;
  let extrude = '';
  for (let i = 5; i >= 1; i--) extrude += `<path d="${pixelPath(title, tx + i * 1.4, ty + i * 1.4, k)}" fill="${i === 5 ? '#0a0a0a' : '#2a2a2a'}"/>`;
  const titleSvg = extrude + `<path d="${pixelPath(title, tx, ty, k)}" fill="url(#stone)"/>` ;
  // splash
  const splash = 'WITH AGENTS!';
  const sk = 2.4;
  const splashSvg = `<g transform="translate(${tx + tw - 66} ${ty + 72}) rotate(-14)"><g class="sp">${ptext(splash, 0, 0, sk, '#ffff55', '#3f3f15')}</g></g>`;
  const sub = 'CRAFTING APPS AND AGENTS, ONE BLOCK AT A TIME';
  const subSvg = ptext(sub, W / 2, 172, 2.5, '#e4e4e4', '#1c1c1c', 'middle');
  const tag = 'B.TECH CSE · KIIT  ·  FLUTTER · PYTHON · AI AGENTS';
  const tagSvg = ptext(tag, W / 2, 204, 2, '#9fd27a', '#14240c', 'middle');
  // ground
  const gy = 248;
  let ground = `<rect x="0" y="${gy}" width="${W}" height="40" fill="url(#grassSide)"/><rect x="0" y="${gy + 40}" width="${W}" height="12" fill="url(#dirt2)"/>`;
  // flowers & tufts on the grass line
  const flower = (x, c) => `<rect x="${x + 4}" y="${gy - 12}" width="3" height="12" fill="#3f7a26"/><rect x="${x}" y="${gy - 20}" width="11" height="8" fill="${c}"/><rect x="${x + 4}" y="${gy - 17}" width="3" height="3" fill="#ffd84a"/>`;
  const tuft = (x) => `<rect x="${x}" y="${gy - 8}" width="3" height="8" fill="#4f8a30"/><rect x="${x + 5}" y="${gy - 12}" width="3" height="12" fill="#5d9b3a"/><rect x="${x + 10}" y="${gy - 6}" width="3" height="6" fill="#4f8a30"/>`;
  const torch = (x) => `<g><rect x="${x}" y="${gy - 30}" width="6" height="30" fill="#6b4a2e"/><rect x="${x}" y="${gy - 30}" width="3" height="30" fill="#8b6240"/><rect class="fl" x="${x - 1}" y="${gy - 38}" width="8" height="9" fill="#ffcf3f"/><rect x="${x + 1}" y="${gy - 36}" width="4" height="5" fill="#fff6c0"/><rect class="glow" x="${x - 24}" y="${gy - 60}" width="54" height="54" fill="#ffb02e" opacity=".10"/></g>`;
  ground += flower(60, '#e0382f') + torch(150) + flower(250, '#f2f2f2') + tuft(330) + tuft(420) + tuft(520) + flower(600, '#4fa0ff') + tuft(690) + flower(770, '#e0382f');
  const style = `
    .tw{animation:tw 3.2s steps(2) infinite}
    @keyframes tw{0%,100%{opacity:.9}50%{opacity:.2}}
    .cl{animation:cl 60s linear infinite}
    @keyframes cl{from{transform:translateX(0)}to{transform:translateX(-860px)}}
    .sp{animation:sp .9s ease-in-out infinite alternate;transform-origin:86px 8px}
    @keyframes sp{from{transform:scale(1)}to{transform:scale(1.08)}}
    .fl{animation:fl .5s steps(2) infinite}
    @keyframes fl{50%{fill:#ff9a1f}}
    .glow{animation:gl 1.4s ease-in-out infinite alternate}
    @keyframes gl{to{opacity:.04}}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}}`;
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090d1c"/><stop offset=".7" stop-color="#18264a"/><stop offset="1" stop-color="#2a3d66"/></linearGradient>` +
    texture('stone', 7, 11, (x, y, r) => pick(r, ['#c9c9c9', '#b5b5b5', '#d8d8d8', '#a8a8a8', '#bfbfbf'])).replace('id="stone"', 'id="stone" x="'+tx+'" y="'+ty+'"') + T.grassSide(2.5, 5).replace('id="grassSide"', 'id="grassSide" y="248"') + T.dirt(2.5, 9, 'dirt2');
  write('header.svg', svg(W, H, defs, `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}${moon}${clouds}${titleSvg}${splashSvg}${subSvg}${tagSvg}${ground}`, style));
})();

// ---------- SECTION SIGNS ----------
function sign(file, label, ore) {
  const H = 52;
  const defs = T.deep(2.5, label.length * 13) + T.ore(2, label.length * 7, 'oreIcon', ORES[ore]).replace('id="oreIcon"', 'id="oreIcon" x="14" y="10"');
  let b = `<rect width="${W}" height="${H}" fill="url(#deep)"/>` +
    `<rect width="${W}" height="3" fill="#5a5a63"/><rect y="${H - 3}" width="${W}" height="3" fill="#141417"/>`;
  b += `<rect x="14" y="10" width="32" height="32" fill="url(#oreIcon)"/><rect x="14" y="10" width="32" height="32" fill="none" stroke="#111" stroke-width="2"/>`;
  b += ptext(label, 62, 16, 3, '#ffffff', '#141414');
  // right-side "breadcrumb" pixels
  for (let i = 0; i < 5; i++) b += `<rect x="${W - 30 - i * 14}" y="23" width="6" height="6" fill="${i === 0 ? '#7cbd4f' : '#55555e'}"/>`;
  write(file, svg(W, H, defs, b));
}
sign('sign-player.svg', 'PLAYER INFO', 'emerald');
sign('sign-quests.svg', 'QUEST LOG', 'gold');
sign('sign-inventory.svg', 'INVENTORY', 'diamond');
sign('sign-advancements.svg', 'ADVANCEMENTS', 'redstone');
sign('sign-stats.svg', 'WORLD STATS', 'lapis');

// ---------- PLAYER CARD ----------
(function player() {
  const H = 250;
  // 8x8 head: dark hair, blue headphones (nod to the desk scene)
  const P = { H: '#1f1b2e', h: '#2c2640', B: '#2f6fe0', b: '#1d4aa8', S: '#c58c63', s: '#a8724f', E: '#f0f0f0', P: '#2b2b5c', M: '#7a4a35' };
  const face = ['hBBBBBBh', 'HHHHHHHH', 'BHSSSSHB', 'bSSSSSSb', 'BEPSSPEB', 'SSSssSSS', 'SSMMMMSS', 'sSSSSSSs'];
  const px = 14, fx = 38, fy = 48;
  let head = `<rect x="${fx - 6}" y="${fy - 6}" width="${8 * px + 12}" height="${8 * px + 12}" fill="#0e0e11"/>`;
  face.forEach((row, y) => [...row].forEach((c, x) => (head += `<rect x="${fx + x * px}" y="${fy + y * px}" width="${px}" height="${px}" fill="${P[c]}"/>`)));
  // red hoodie shoulders
  head += `<rect x="${fx - 6}" y="${fy + 8 * px + 10}" width="${8 * px + 12}" height="30" fill="#b3261e"/><rect x="${fx + 3 * px}" y="${fy + 8 * px + 10}" width="${2 * px}" height="30" fill="#7d1813"/>`;
  head += ptext('DTW-CODE', fx + 4 * px, fy + 8 * px + 52, 2, '#c6c6c6', '#111', 'middle');

  const x0 = 210;
  let b = ptext('GHAZANFAR AHMED', x0, 34, 3.4, '#ffffff', '#151515');
  // hearts
  const heart = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  for (let i = 0; i < 10; i++) {
    const hx = x0 + i * 27, hy = 66;
    heart.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '#') b += `<rect x="${hx + x * 3}" y="${hy + y * 3}" width="3" height="3" fill="${y === 1 && x === 1 ? '#ff9a9a' : '#e02020'}"/>`;
    }));
    b += `<rect x="${hx + 3}" y="${hy}" width="3" height="3" fill="#0e0e11" opacity=".0"/>`;
  }
  b += mono('HP 20/20', x0 + 280, 82, 13, '#9a9aa4');
  // XP bar = CGPA
  const bx = x0, by = 120, bw = 560;
  b += `<rect x="${bx}" y="${by}" width="${bw}" height="14" fill="#0e0e11"/><rect x="${bx + 2}" y="${by + 2}" width="${bw - 4}" height="10" fill="#2a2a2a"/>` +
    `<rect x="${bx + 2}" y="${by + 2}" width="${Math.round((bw - 4) * 0.87)}" height="10" fill="#80ff20"/><rect x="${bx + 2}" y="${by + 2}" width="${Math.round((bw - 4) * 0.87)}" height="3" fill="#c3ff8a"/>`;
  for (let i = 1; i < 18; i++) b += `<rect x="${bx + Math.round(i * bw / 18)}" y="${by + 2}" width="2" height="10" fill="#0e0e11" opacity=".55"/>`;
  b += ptext('LVL 8.7', bx, by - 20, 2, '#80ff20', '#0e0e11');
  b += mono('CGPA / 10', bx + 92, by - 7, 12, '#9a9aa4');
  const rows = [
    ['CLASS', 'Builder: mobile apps & AI agents'],
    ['GUILD', 'KIIT · B.Tech Computer Science · 2028'],
    ['LAST RUN', 'Software Dev Intern @ Frunest (May–Oct 2026)'],
    ['SPAWN', 'India'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 164 + i * 22;
    b += mono(k, x0, y, 14, '#ffff55', 'font-weight="700"') + mono(v, x0 + 100, y, 14, '#e8e8e8');
  });
  const defs = T.deep(2.5, 77);
  const frame = `<rect width="${W}" height="${H}" fill="#0e0e11"/><rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="url(#deep)"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="#1b1b1f" opacity=".92"/>`;
  write('player.svg', svg(W, H, defs, frame + head + b));
})();

// ---------- QUEST CARDS ----------
const QUESTS = [
  { file: 'quest-financemanager.svg', title: 'FINANCEMANAGER', tier: 'DART · ANDROID', ore: 'emerald',
    text: 'Bank SMS become expenses, you log by voice, and an on-device agent with 33 typed tools answers money questions.',
    tags: ['Flutter', 'Kotlin', 'SQLite', 'Agents'] },
  { file: 'quest-holocron.svg', title: 'HOLOCRON', tier: 'PYTHON · TYPESCRIPT', ore: 'redstone',
    text: 'Codeforces says you failed test 3. This reads your whole submission history and shows why you keep failing it, with evidence.',
    tags: ['Python', 'TypeScript', 'Data analysis'] },
  { file: 'quest-guardian.svg', title: 'EXPERIMENT GUARDIAN', tier: 'PYTHON · LLM', ore: 'gold',
    text: 'Decides if an A/B test won, rolls it out or back, then deletes the dead flag and its code. Asks permission before every change.',
    tags: ['Python', 'Flagsmith', 'GitHub API'] },
  { file: 'quest-bundlediq.svg', title: 'BUNDLED IQ', tier: 'FLUTTER · REAL-TIME', ore: 'lapis',
    text: 'Two players, one queue. Real-time 1v1 mental-math and Sudoku races, with every score checked by an authoritative server.',
    tags: ['Flutter', 'Socket.IO', 'Node.js'] },
  { file: 'quest-gitract.svg', title: 'GI TRACT DETECTION', tier: 'PYTHON · VISION', ore: 'diamond',
    text: 'A two-stage YOLOv8 pipeline that finds the few frames that matter in hours of capsule-endoscopy video.',
    tags: ['YOLOv8', 'PyTorch', 'Kvasir'] },
  { file: 'quest-more.svg', title: 'MORE QUESTS', tier: 'PORTFOLIO', ore: 'iron',
    text: 'Every project, with write-ups and demos, lives on the portfolio. The rest of the map is in my repositories.',
    tags: ['dtw-code.github.io'] },
];
QUESTS.forEach((q, qi) => {
  const w = 410, h = 210;
  const defs = T.ore(3, 100 + qi * 17, 'icon', ORES[q.ore]).replace('id="icon"', 'id="icon" x="24" y="24"') + T.deep(2.5, 300 + qi);
  let b = `<rect width="${w}" height="${h}" fill="#0e0e11"/><rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="url(#deep)"/><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="#1b1b1f"/>`;
  b += `<rect x="24" y="24" width="48" height="48" fill="url(#icon)"/><rect x="24" y="24" width="48" height="48" fill="none" stroke="#0b0b0b" stroke-width="2"/>`;
  let k = 3;
  while (textWidth(q.title, k) > w - 110) k -= 0.25;
  b += ptext(q.title, 86, 28, k, '#ffffff', '#111');
  b += ptext(q.tier, 86, 60, 1.6, '#ffff55', '#2d2d0e');
  wrap(q.text, 46).forEach((line, i) => (b += mono(line, 24, 104 + i * 19, 13, '#d6d6d6')));
  let tx = 24;
  for (const t of q.tags) {
    const tw = t.length * 7.6 + 16;
    b += `<rect x="${tx}" y="${h - 46}" width="${tw}" height="22" fill="#2b2b31"/><rect x="${tx}" y="${h - 46}" width="${tw}" height="2" fill="#45454e"/>` +
      mono(t, tx + 8, h - 30, 12, '#9fd27a');
    tx += tw + 8;
  }
  b += ptext('>', w - 34, h - 42, 2, '#7cbd4f', '#111');
  write(q.file, svg(w, h, defs, b));
});

// ---------- INVENTORY ----------
(function inventory() {
  const items = [
    ['Py', 'Python', '#3776ab'], ['Jv', 'Java', '#e76f00'], ['C', 'C', '#5c6bc0'], ['Dt', 'Dart', '#0175c2'], ['JS', 'JavaScript', '#c9b412'], ['SQ', 'SQL', '#8a8a96'],
    ['Fl', 'Flutter', '#42a5f5'], ['Nd', 'Node.js', '#3c873a'], ['Ex', 'Express', '#555560'],
    ['IO', 'Socket.IO', '#25a58a'], ['Sb', 'Supabase', '#2fb07a'], ['Pg', 'PostgreSQL', '#336791'], ['Lt', 'SQLite', '#0f80cc'],
    ['Fb', 'Firebase', '#f5a623'], ['Mg', 'MongoDB', '#47a248'], ['GC', 'GCP', '#4285f4'], ['Gt', 'Git', '#f05032'], ['Pt', 'pytest', '#0a9edc'],
  ];
  const s = 72, gap = 18, cols = 9;
  const gx = (W - (cols * s + (cols - 1) * gap)) / 2;
  const H = 60 + 2 * (s + 34) + 18;
  let b = guiBox(0, 0, W, H);
  b += ptext('LANGUAGES, FRAMEWORKS & TOOLS', gx, 22, 2, '#3f3f3f', null);
  let defs = '';
  items.forEach(([sym, name, col], i) => {
    const x = gx + (i % cols) * (s + gap), y = 52 + Math.floor(i / cols) * (s + 34);
    b += slot(x, y, s);
    // item block: tinted noise texture + symbol
    const id = 'it' + i;
    defs += texture(id, 3, 500 + i * 31, (px, py, r) => {
      const t = r();
      if (px === 0 || py === 0) return hexMix(col, '#ffffff', 0.35);
      if (px === 15 || py === 15) return hexMix(col, '#000000', 0.45);
      return t < 0.3 ? hexMix(col, '#000000', 0.18) : t < 0.55 ? hexMix(col, '#ffffff', 0.12) : col;
    });
    b += `<rect x="${x + 12}" y="${y + 12}" width="48" height="48" fill="url(#${id})"/>`;
    const k = sym.length > 1 ? 3 : 3.4;
    b += ptext(sym.toUpperCase(), x + s / 2, y + s / 2 - 3.5 * k, k, '#ffffff', 'rgba(0,0,0,.55)', 'middle');
    b += mono(name, x + s / 2, y + s + 18, 12, '#2b2b2b', 'text-anchor="middle" font-weight="600"');
  });
  // patterns positioned per item: use objectBoundingBox-free trick -> shift pattern via x/y
  defs = defs.replace(/<pattern id="it(\d+)"/g, (m, i) => {
    const x = gx + (i % cols) * (s + gap) + 12, y = 52 + Math.floor(i / cols) * (s + 34) + 12;
    return `<pattern id="it${i}" x="${x}" y="${y}"`;
  });
  write('inventory.svg', svg(W, H, defs, b));
})();

// ---------- ADVANCEMENTS ----------
(function advancements() {
  const list = [
    ['SHIPPED TO PROD', 'Flutter delivery app, live at Frunest', 'emerald'],
    ['572 TESTS GREEN', 'The FinanceManager test suite', 'diamond'],
    ['150+ DSA SOLVED', 'NeetCode, mostly in Java', 'gold'],
    ['HACKATHON REGULAR', 'Adobe · Flipkart GRiD · SIH · +3 more', 'redstone'],
    ['FLAGS RETIRED: 3', 'Real PRs on a live Flagsmith project', 'lapis'],
    ['ZERO MAPS BILL', 'Replaced a paid Maps API at Frunest', 'iron'],
  ];
  const tw = 408, th = 78, gap = 24;
  const H = 3 * th + 2 * 14;
  let defs = '', b = '';
  list.forEach(([t, d, ore], i) => {
    const x = (i % 2) * (tw + gap), y = Math.floor(i / 2) * (th + 14);
    defs += T.ore(2, 900 + i * 13, 'a' + i, ORES[ore]).replace(`id="a${i}"`, `id="a${i}" x="${x + 16}" y="${y + 15}"`);
    b += `<rect x="${x}" y="${y}" width="${tw}" height="${th}" fill="#000"/><rect x="${x + 2}" y="${y + 2}" width="${tw - 4}" height="${th - 4}" fill="#5b5b5b"/><rect x="${x + 4}" y="${y + 4}" width="${tw - 8}" height="${th - 8}" fill="#212121"/>`;
    b += `<rect x="${x + 16}" y="${y + 15}" width="32" height="32" fill="url(#a${i})"/><rect x="${x + 16}" y="${y + 15}" width="32" height="32" fill="none" stroke="#000" stroke-width="2"/>`;
    b += ptext(t, x + 64, y + 18, 2, '#ffff55', '#3f3f15');
    b += mono(d, x + 64, y + 56, 13, '#e6e6e6');
  });
  write('advancements.svg', svg(W, H, defs, b));
})();

// ---------- BUTTONS ----------
function button(file, label) {
  const w = 200, h = 44;
  const defs = T.stone(2, label.length * 5);
  let b = `<rect width="${w}" height="${h}" fill="#000"/><rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="url(#stone)"/>` +
    `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#6f6f6f" opacity=".55"/>` +
    `<rect x="2" y="2" width="${w - 4}" height="3" fill="#a8a8a8"/><rect x="2" y="2" width="3" height="${h - 4}" fill="#a8a8a8"/>` +
    `<rect x="2" y="${h - 6}" width="${w - 4}" height="4" fill="#3c3c3c"/><rect x="${w - 5}" y="2" width="3" height="${h - 4}" fill="#4a4a4a"/>`;
  b += ptext(label, w / 2, 14, 2, '#ffffff', '#383838', 'middle');
  write(file, svg(w, h, defs, b));
}
button('btn-portfolio.svg', 'PORTFOLIO');
button('btn-linkedin.svg', 'LINKEDIN');
button('btn-resume.svg', 'RESUME');
button('btn-repos.svg', 'ALL REPOS');

// ---------- FOOTER ----------
(function footer() {
  const H = 140;
  const defs = T.grassSide(2.5, 21) + T.dirt(2.5, 23) + T.stone(2.5, 25) + T.bedrock(2.5, 27) +
    T.ore(2.5, 31, 'o1', ORES.diamond) + T.ore(2.5, 37, 'o2', ORES.gold) + T.ore(2.5, 41, 'o3', ORES.redstone);
  let b = `<rect width="${W}" height="40" fill="url(#grassSide)"/><rect y="40" width="${W}" height="20" fill="url(#dirt)"/>` +
    `<rect y="60" width="${W}" height="60" fill="url(#stone)"/><rect y="120" width="${W}" height="20" fill="url(#bedrock)"/>`;
  b += `<rect x="80" y="80" width="40" height="40" fill="url(#o1)"/><rect x="680" y="60" width="40" height="40" fill="url(#o2)"/><rect x="760" y="80" width="40" height="40" fill="url(#o3)"/>`;
  b += `<rect x="190" y="70" width="460" height="40" fill="#000" opacity=".55"/>`;
  b += ptext('THANKS FOR VISITING. COME BACK SOON!', W / 2, 83, 2, '#ffffff', '#3f3f3f', 'middle');
  write('footer.svg', svg(W, H, defs, b));
})();

console.log('done', fs.readdirSync(OUT).join(' '));
