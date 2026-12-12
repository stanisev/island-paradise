// Cuts the person's islander sheet (References/avatar-1.png) into its parts, all at one scale:
//   av_body_f / av_body_m   bald bodies in the orange shirt and jeans, with the painted eyes and mouth
//                           painted out (skin filled in from around them) so the chosen eyes and mouth go on top
//   av_hair_m1..5, av_hair_f1..5, av_eyes_1..2, av_mouth_1..8
// The game recolours skin, hair, brows and irises itself, so every part keeps the sheet's original colours.
// Usage: node tools/split-avatar.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const SHEET = 'References/avatar-1.png', SCALE = 0.6;
const [W, H] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SHEET]).toString().trim().split(',').map(Number);
const d = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', SHEET, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });

// boxes in sheet pixels [x0, y0, x1, y1] (inclusive), found by tracing the painted pieces
const PARTS = {
  av_body_f: [41, 76, 224, 542], av_body_m: [259, 73, 442, 542],
  av_hair_m1: [499, 27, 719, 236], av_hair_m2: [753, 16, 993, 234], av_hair_m3: [1023, 26, 1257, 245], av_hair_m4: [1297, 17, 1546, 246], av_hair_m5: [1564, 36, 1795, 241],
  av_hair_f1: [483, 305, 731, 542], av_hair_f2: [751, 284, 1025, 496], av_hair_f3: [1054, 306, 1256, 539], av_hair_f4: [1313, 284, 1519, 515], av_hair_f5: [1560, 307, 1791, 524],
  av_eyes_1: [61, 614, 329, 700], av_eyes_2: [60, 741, 325, 824],
  av_mouth_1: [552, 640, 637, 668], av_mouth_2: [849, 638, 954, 673], av_mouth_3: [1149, 636, 1218, 667], av_mouth_4: [1430, 635, 1518, 667],
  av_mouth_5: [557, 784, 638, 811], av_mouth_6: [864, 772, 947, 797], av_mouth_7: [1155, 769, 1226, 813], av_mouth_8: [1416, 757, 1519, 816],
};
// the painted eyes (with lashes and eye shadow) and mouth on each body: ellipses [cx, cy, rx, ry] to paint out
const HOLES = {
  av_body_f: [[112.5, 168, 31, 23], [185, 168, 22, 23], [150, 214, 29, 13]],
  av_body_m: [[330.5, 169, 27, 18], [398, 169, 23, 18], [363, 213, 29, 12]],
};

const PAD = 3;
for (const [name, [x0, y0, x1, y1]] of Object.entries(PARTS)) {
  const bx = Math.max(0, x0 - PAD), by = Math.max(0, y0 - PAD), bw = Math.min(W, x1 + PAD + 1) - bx, bh = Math.min(H, y1 + PAD + 1) - by;
  const px = Buffer.alloc(bw * bh * 4);
  for (let j = 0; j < bh; j++) d.copy(px, j * bw * 4, ((by + j) * W + bx) * 4, ((by + j) * W + bx + bw) * 4);
  // keep only pixels that belong to this part's box (neighbouring parts' antialiasing can creep into the pad)
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const X = bx + i, Y = by + j; if (X < x0 - 2 || X > x1 + 2 || Y < y0 - 2 || Y > y1 + 2) px[(j * bw + i) * 4 + 3] = 0; }
  for (const [cx, cy, rx, ry] of HOLES[name] || []) {
    // fill the hole by relaxing it from its rim (a simple membrane fill): smooth skin, no seams
    const inside = (X, Y) => ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1;
    const pts = [];
    for (let Y = Math.floor(cy - ry); Y <= cy + ry; Y++) for (let X = Math.floor(cx - rx); X <= cx + rx; X++) if (inside(X, Y)) pts.push(((Y - by) * bw + (X - bx)) * 4);
    const ring = (X, Y) => ((X - cx) / (rx + 1.5)) ** 2 + ((Y - cy) / (ry + 1.5)) ** 2;
    // only skin around the hole feeds it: outlines, brows and lashes on the rim are left out
    const hole = new Set(pts);
    const skin = (k) => { const r = px[k], g = px[k + 1], b = px[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 238 || px[k + 3] < 230) return false; const sat = (mx - mn) / mx; return r >= g && g >= b && sat > 0.18 && sat < 0.62 && r - b > 50; };
    // start from the average rim colour
    let s = [0, 0, 0], n = 0;
    for (let Y = Math.floor(cy - ry - 3); Y <= cy + ry + 3; Y++) for (let X = Math.floor(cx - rx - 3); X <= cx + rx + 3; X++) { if (inside(X, Y) || ring(X, Y) > 1.6) continue; const k = ((Y - by) * bw + (X - bx)) * 4; if (!skin(k)) continue; s[0] += px[k]; s[1] += px[k + 1]; s[2] += px[k + 2]; n++; }
    for (const k of pts) { px[k] = s[0] / n; px[k + 1] = s[1] / n; px[k + 2] = s[2] / n; px[k + 3] = 255; }
    const feeds = pts.map((k) => [k - 4, k + 4, k - bw * 4, k + bw * 4].filter((q) => hole.has(q) || skin(q)));
    for (let it = 0; it < 3000; it++) pts.forEach((k, i) => {
      const f = feeds[i]; if (!f.length) return;
      for (let c = 0; c < 3; c++) { let v = 0; for (const q of f) v += px[q + c]; px[k + c] = v / f.length; }
    });
  }
  const raw = `${name}.raw`; fs.writeFileSync(raw, px);
  const ow = Math.round(bw * SCALE), oh = Math.round(bh * SCALE);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${bw}x${bh}`, '-i', raw, '-vf', `scale=${ow}:${oh}:flags=lanczos`, `${name}.tmp.png`]);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', `${name}.tmp.png`, '-o', `img/${name}.webp`]); fs.unlinkSync(`${name}.tmp.png`);
  fs.unlinkSync(raw);
  console.log(`${name}: [${bx}, ${by}, ${bw}, ${bh}]`); // the part's box in sheet pixels, for js/avatar.js
}
