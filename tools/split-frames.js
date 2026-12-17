// Cuts an animal sheet with rows of frames (References/WaterBuffalo.png: baby row, grown row; each row is
// standing · 4 walking · 4 grazing, facing right) into one strip per row: img/<id>_<row>.webp.
// Every frame gets the same cell, its feet on the cell's bottom and its middle on the cell's middle, so the
// frames line up when played. Frames that touch are split at the emptiest column near where they should meet.
// Usage: node tools/split-frames.js References/WaterBuffalo.png wbuffalo baby,adult 1,4,4 0.4
// Groups can differ per row (separated by /), and a group written x1 is cut but left out (like an egg icon):
//   node tools/split-frames.js References/Cassowary.png cassowary baby,adult x1,1,5,5/1,5,5 0.4
const { execFileSync } = require('child_process');
const fs = require('fs');
const [SHEET, ID, ROWNAMES, GROUPS, SCALE] = process.argv.slice(2);
if (!SHEET || !ID) { console.error('usage: node tools/split-frames.js <sheet.png> <id> <row names> <frames per group> <scale>'); process.exit(1); }
const names = ROWNAMES.split(','), sc = +SCALE || 0.4;
const rowGroups = GROUPS.split('/').map((g) => g.split(',').map((x) => ({ n: +x.replace('x', ''), skip: x[0] === 'x' })));
const [SW, SH] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SHEET]).toString().trim().split(',').map(Number);
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
// some sheets carry a halo of pure red and yellow specks from the painting tool: those pixels count as empty
// (a red animal's own body is a darker red and solid, so faint or very bright red only)
const NOISE = (p) => (d[p] > 170 && d[p + 1] < 90 && d[p + 2] < 90 && (d[p + 3] < 100 || d[p] > 225)) || (d[p] > 200 && d[p + 1] > 170 && d[p + 2] < 70 && d[p + 3] < 100); // yellow only when faint: the cassowary's legs are solid yellow
const A = (x, y) => { const p = (y * SW + x) * 4; return NOISE(p) ? 0 : d[p + 3]; }, SOLID = 120;
function bands(n, solidAt) { const out = []; let on = false, s = 0; for (let i = 0; i < n; i++) { const v = solidAt(i); if (v && !on) { s = i; on = true; } else if (!v && on) { out.push([s, i - 1]); on = false; } } if (on) out.push([s, n - 1]); return out; }
// ROWS=y0-y1,y0-y1 picks the rows by hand when they run into each other; XMAX=x leaves out what lies right of x (a product icon)
const XMAX = +process.env.XMAX || SW, XMIN = +process.env.XMIN || 0; // XMIN: start there instead (to cut out just the icon)
const rows = process.env.ROWS ? process.env.ROWS.split(',').map((r) => r.split('-').map(Number))
  : bands(SH, (y) => { let n = 0; for (let x = 0; x < XMAX; x++) if (A(x, y) > SOLID) n++; return n > 3; });
if (rows.length !== names.length) { console.error('expected ' + names.length + ' rows, found ' + rows.length, rows); process.exit(1); }
const meta = {};
rows.forEach(([y0, y1], ri) => {
  const gs = rowGroups[Math.min(ri, rowGroups.length - 1)], groups = gs.map((g) => g.n), total = groups.reduce((a, b) => a + b, 0);
  const col = (x) => { let n = 0; for (let y = y0; y <= y1; y++) if (A(x, y) > SOLID) n++; return n; };
  let runs = bands(XMAX, (x) => x >= XMIN && col(x) > 2).filter(([a, b]) => b - a > 20); // specks between frames are dropped
  // runs holding several frames (they touch) are split into as many as the groups say
  let frames = [];
  if (runs.length === total) frames = runs;
  else if (runs.length === groups.length) runs.forEach(([a, b], g) => {
    const k = groups[g]; let s = a;
    for (let i = 1; i < k; i++) {
      const guess = Math.round(a + (b - a) * i / k), r = Math.round((b - a) / k * 0.25);
      let best = guess, bv = 1e9; for (let x = guess - r; x <= guess + r; x++) { const v = col(x); if (v < bv) { bv = v; best = x; } }
      frames.push([s, best]); s = best + 1;
    }
    frames.push([s, b]);
  });
  else {
    // frames touching across groups: give each run as many frames as its width suggests
    // single frames at the start of the row (the portrait, an icon) keep one each; they are drawn bigger
    let fixed = 0; while (fixed < groups.length && groups[fixed] === 1) fixed++;
    const span = runs.slice(fixed).reduce((t, [a, b]) => t + b - a + 1, 0), avg = span / (total - fixed);
    const ks = runs.map(([a, b], i) => (i < fixed ? 1 : Math.max(1, Math.round((b - a + 1) / avg))));
    let sum = ks.reduce((x, y) => x + y, 0);
    while (sum !== total) { // nudge the run whose width is furthest from its count
      let bi = 0, bv = -1e9;
      runs.forEach(([a, b], i) => { const v = sum < total ? (b - a + 1) / avg - ks[i] : ks[i] - (b - a + 1) / avg; if (i >= fixed && v > bv && (sum < total || ks[i] > 1)) { bv = v; bi = i; } });
      ks[bi] += sum < total ? 1 : -1; sum += sum < total ? 1 : -1;
    }
    console.log('row ' + ri + ' runs split as ' + ks.join(','));
    runs.forEach(([a, b], g) => {
      const k = ks[g]; let s = a;
      for (let i = 1; i < k; i++) {
        const guess = Math.round(a + (b - a) * i / k), r = Math.round((b - a) / k * 0.25);
        let best = guess, bv = 1e9; for (let x = guess - r; x <= guess + r; x++) { const v = col(x); if (v < bv) { bv = v; best = x; } }
        frames.push([s, best]); s = best + 1;
      }
      frames.push([s, b]);
    });
  }
  const skip = new Set(); { let f = 0; gs.forEach((g) => { for (let i = 0; i < g.n; i++, f++) if (g.skip) skip.add(f); }); }
  // each frame keeps its own animal (the biggest piece) and any loose bits wholly inside it, like the grass it
  // eats (mostly green) or seeds on the ground; other bits are the neighbour's tail and are left out
  const boxes = frames.map(([a, b]) => {
    const w = b - a + 1, h = y1 - y0 + 1, lab = new Int32Array(w * h), info = [null];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (lab[j * w + i] || A(a + i, y0 + j) <= 8) continue;
      const id = info.length, st = [j * w + i]; let n = 0, edge = false, green = 0; lab[j * w + i] = id;
      while (st.length) {
        const k = st.pop(); n++; const ki = k % w, kj = (k / w) | 0; if (ki === 0 || ki === w - 1) edge = true;
        { const p = ((y0 + kj) * SW + a + ki) * 4; if (d[p + 1] > d[p] + 25 && d[p + 1] > d[p + 2] + 25) green++; }
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = ki + di, y = kj + dj; if (x < 0 || y < 0 || x >= w || y >= h) continue; const q = y * w + x; if (!lab[q] && A(a + x, y0 + y) > 8) { lab[q] = id; st.push(q); } }
      }
      info.push({ n, edge, green: green > n * 0.5, top: j });
    }
    let big = 1; info.forEach((q, i) => { if (q && q.n > info[big].n) big = i; });
    // ground bits (seeds being pecked) sit in the lowest fifth of the row
    info.forEach((q) => { if (q) q.low = q.top > h * 0.8; });
    const keep = (i, j) => { const l = lab[(j - y0) * w + (i - a)]; return l && (l === big || (!info[l].edge && info[l].n > 8 && (info[l].green || info[l].low))); };
    let t = y1, bt = y0, l0 = b, l1 = a;
    for (let x = a; x <= b; x++) for (let y = y0; y <= y1; y++) if (keep(x, y)) { t = Math.min(t, y); bt = Math.max(bt, y); l0 = Math.min(l0, x); l1 = Math.max(l1, x); }
    return { a: l0, b: l1, t, bt, keep };
  }).filter((q, f) => !skip.has(f));
  const cw = Math.max(...boxes.map((q) => q.b - q.a + 1)) + 8, ch = Math.max(...boxes.map((q) => q.bt - q.t + 1)) + 6;
  const W = cw * boxes.length, buf = Buffer.alloc(W * ch * 4);
  boxes.forEach((q, f) => {
    const ox = f * cw + Math.round((cw - (q.b - q.a + 1)) / 2), oy = ch - 3 - (q.bt - q.t + 1);
    for (let y = q.t; y <= q.bt; y++) for (let x = q.a; x <= q.b; x++) {
      if (!q.keep(x, y)) continue;
      const s = (y * SW + x) * 4, t = ((oy + y - q.t) * W + ox + x - q.a) * 4;
      buf[t] = d[s]; buf[t + 1] = d[s + 1]; buf[t + 2] = d[s + 2]; buf[t + 3] = d[s + 3];
    }
  });
  const base = `img/${ID}_${names[ri]}`;
  fs.writeFileSync(base + '.raw', buf);
  const ow = Math.round(W * sc);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${ch}`, '-i', base + '.raw', '-vf', `scale=${ow}:-2:flags=lanczos`, base + '.tmp.png']);
  fs.unlinkSync(base + '.raw');
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', base + '.tmp.png', '-o', base + '.webp']);
  fs.unlinkSync(base + '.tmp.png');
  meta[names[ri]] = { frames: boxes.length, cell: [+(cw * sc).toFixed(2), +(ch * sc).toFixed(2)], feet: +(3 * sc).toFixed(2) };
  console.log('wrote ' + base + '.webp', fs.statSync(base + '.webp').size);
});
console.log(JSON.stringify(meta));
