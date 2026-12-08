// Splits References/settings-icon.png (3x3 buttons, transparent background) into img/sb_<name>.webp.
// The picture's dark button faces are partly see-through, so everything inside each button's frame is made solid;
// only the outer edge keeps its soft alpha, and the faint glow left around the buttons is dropped.
const { execFileSync } = require('child_process');
const fs = require('fs');
const inp = 'References/settings-icon.png', W = 1536, H = 1024, OUT = 112;
const NAMES = ['music', 'full', 'rotl', 'sfx', 'zout', 'rotr', 'set', 'zin', 'home'];
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', inp, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
const A = (x, y) => d[(y * W + x) * 4 + 3];
function runs(arr) { const r = []; let s = -1; arr.forEach((v, i) => { if (v && s < 0) s = i; if (!v && s >= 0) { r.push([s, i - 1]); s = -1; } }); if (s >= 0) r.push([s, arr.length - 1]); return r; }
const cols = [], rows = [];
for (let x = 0; x < W; x++) { let n = 0; for (let y = 0; y < H; y++) if (A(x, y) > 200) n++; cols.push(n > 30); }
for (let y = 0; y < H; y++) { let n = 0; for (let x = 0; x < W; x++) if (A(x, y) > 200) n++; rows.push(n > 30); }
const XS = runs(cols).filter(([a, b]) => b - a > 150), YS = runs(rows).filter(([a, b]) => b - a > 150);
if (XS.length !== 3 || YS.length !== 3) throw new Error('grid not found ' + JSON.stringify([XS, YS]));
let n = 0;
for (const [ya, yb] of YS) for (const [xa, xb] of XS) {
  const P = 4, x0 = xa - P, y0 = ya - P, w = xb - xa + 1 + 2 * P, h = yb - ya + 1 + 2 * P;
  const out = new Uint8Array(w * h), st = [];
  const push = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const k = y * w + x; if (out[k] || A(x0 + x, y0 + y) > 150) return; out[k] = 1; st.push(k); };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (st.length) { const k = st.pop(), x = k % w, y = (k / w) | 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, si = ((y0 + y) * W + x0 + x) * 4;
    let a = d[si + 3];
    if (out[k]) { // outside: keep the soft edge only right next to the button
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && !out[yy * w + xx]) { near = true; break; } }
      a = near ? d[si + 3] : 0;
    }
    buf[k * 4] = d[si]; buf[k * 4 + 1] = d[si + 1]; buf[k * 4 + 2] = d[si + 2]; buf[k * 4 + 3] = a;
  }
  const name = 'img/sb_' + NAMES[n++], raw = name + '.raw', tmp = name + '.tmp.png';
  fs.writeFileSync(raw, buf);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', raw, '-vf', `scale=${OUT}:-2:flags=lanczos`, tmp]);
  fs.unlinkSync(raw);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', tmp, '-o', name + '.webp']);
  fs.unlinkSync(tmp);
  console.log('wrote', name + '.webp', fs.statSync(name + '.webp').size);
}
