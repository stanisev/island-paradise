// Cuts a sheet of separate paintings (any layout: rows of icons) on a transparent background into one icon each.
// Pieces are found as connected areas of solid pixels; small loose bits (a hook, a glowing lure) join the nearest piece.
// Pieces are read row by row, left to right, and written as img/<prefix><name>.webp, fitted to SIZE px on the long side.
// Usage: node tools/split-grid.js <sheet.png> name1,name2,... [size=112] [prefix=icon_]
const { execFileSync } = require('child_process');
const fs = require('fs');
const [SHEET, LIST, SZ, PRE] = process.argv.slice(2);
const SIZE = +SZ || 112, PREFIX = PRE == null ? 'icon_' : PRE, NAMES = LIST.split(',');
const [W, H] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SHEET]).toString().trim().split(',').map(Number);
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
const A = (i) => d[i * 4 + 3];
const lab = new Int32Array(W * H), comps = [null];
for (let s = 0; s < W * H; s++) {
  if (lab[s] || A(s) <= 40) continue;
  const id = comps.length, st = [s], c = { id, n: 0, x0: W, y0: H, x1: 0, y1: 0 }; lab[s] = id;
  while (st.length) {
    const p = st.pop(), x = p % W, y = (p - x) / W; c.n++;
    if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const q = yy * W + xx; if (!lab[q] && A(q) > 40) { lab[q] = id; st.push(q); }
    }
  }
  comps.push(c);
}
const all = comps.slice(1).sort((a, b) => b.n - a.n);
const big = all.slice(0, NAMES.length), cut = big[big.length - 1].n;
if (all.length > NAMES.length && all[NAMES.length].n > cut * 0.35) console.error('warning: piece', NAMES.length + 1, 'is large too', all[NAMES.length].n, 'vs', cut);
const owner = new Map(); big.forEach((b) => { owner.set(b.id, b); b.parts = [b.id]; });
for (const c of all.slice(NAMES.length)) { // loose bits join the piece whose box is nearest
  const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2;
  let best = null, bd = 1e9;
  for (const b of big) { const dx = Math.max(b.x0 - cx, 0, cx - b.x1), dy = Math.max(b.y0 - cy, 0, cy - b.y1), dd = Math.hypot(dx, dy); if (dd < bd) { bd = dd; best = b; } }
  if (bd > 40 || c.n < 30) continue; // stray specks stay behind
  best.parts.push(c.id); owner.set(c.id, best);
  best.x0 = Math.min(best.x0, c.x0); best.y0 = Math.min(best.y0, c.y0); best.x1 = Math.max(best.x1, c.x1); best.y1 = Math.max(best.y1, c.y1);
}
// rows: sort by centre height, a new row when the centre jumps by more than half a piece
const mh = big.map((b) => b.y1 - b.y0).sort((a, b) => a - b)[big.length >> 1];
big.sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1));
const rows = []; let row = [], last = null;
for (const b of big) { const cy = (b.y0 + b.y1) / 2; if (last != null && cy - last > mh * 0.5) { rows.push(row); row = []; } row.push(b); last = cy; }
rows.push(row);
const order = rows.flatMap((r) => r.sort((a, b) => a.x0 - b.x0));
console.log('rows:', rows.map((r) => r.length).join(','));
order.forEach((b, i) => {
  const pad = 3, x0 = Math.max(0, b.x0 - pad), y0 = Math.max(0, b.y0 - pad), x1 = Math.min(W - 1, b.x1 + pad), y1 = Math.min(H - 1, b.y1 + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = Buffer.alloc(w * h * 4), mine = new Set(b.parts);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = (y0 + y) * W + x0 + x, L = lab[s];
    if (L ? !mine.has(L) : false) continue;
    if (!L) { // a faint edge pixel: keep it only if it touches this piece
      let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x0 + x + dx, yy = y0 + y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && mine.has(lab[yy * W + xx])) { near = true; break; } }
      if (!near) continue;
    }
    d.copy(out, (y * w + x) * 4, s * 4, s * 4 + 4);
  }
  const raw = `/tmp/split-grid-${process.pid}.raw`, png = raw.replace('.raw', '.png');
  fs.writeFileSync(raw, out);
  const k = SIZE / Math.max(w, h);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', raw, '-vf', `scale=${Math.round(w * k)}:${Math.round(h * k)}:flags=lanczos`, png]);
  const name = NAMES[i], dst = `img/${PREFIX}${name}.webp`;
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', png, '-o', dst]);
  fs.unlinkSync(raw); fs.unlinkSync(png);
  console.log(dst, Math.round(w * k) + 'x' + Math.round(h * k));
});
