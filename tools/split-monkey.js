// Cuts the person's monkey paintings into game sprites:
//   References/monkey.png          → img/monkey_sad, monkey_back, monkey_front (+ monkey_bubble, the banana bubble)
//   References/monkey-icon.png     → img/ui_monkey_btn (the corner button)
//   References/mystic-bananas.png  → img/icon_mystic_banana
//   References/monkey-action.png, monkey-first-time.png, hungry-monkey.png → img/ui_monkey_card_work, _hello, _hungry:
//     the cards with their words, tick boxes and buttons painted out, so the game can put live text and buttons on them.
const { execFileSync } = require('child_process');
const fs = require('fs');
const size = (f) => execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).toString().trim().split(',').map(Number);
const raw = (f) => execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 });
function write(buf, W, H, [x, y, w, h], outW, name) {
  const tmp = name + '.raw'; fs.writeFileSync(tmp, buf);
  const outH = Math.round(h * outW / w);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', tmp, '-vf', `crop=${w}:${h}:${x}:${y},scale=${outW}:${outH}:flags=lanczos`, name + '.tmp.png']);
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', name + '.tmp.png', '-o', `img/${name}.webp`]);
  fs.unlinkSync(tmp); fs.unlinkSync(name + '.tmp.png');
  console.log(`${name}: ${outW}x${outH} from [${x}, ${y}, ${w}, ${h}]`);
}
// keep only the pixels of the pieces lying inside `box` (drops neighbours and stray specks)
function keep(d, W, H, box) {
  const lab = new Int32Array(W * H), out = Buffer.alloc(d.length);
  let id = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x; if (lab[k] || d[k * 4 + 3] < 24) continue;
    id++; const st = [k], px = []; lab[k] = id; let x0 = x, x1 = x, y0 = y, y1 = y;
    while (st.length) { const q = st.pop(); px.push(q); const qx = q % W, qy = (q / W) | 0; if (qx < x0) x0 = qx; if (qx > x1) x1 = qx; if (qy < y0) y0 = qy; if (qy > y1) y1 = qy;
      for (const r of [q - 1, q + 1, q - W, q + W]) if (r >= 0 && r < W * H && !lab[r] && d[r * 4 + 3] >= 24 && Math.abs((r % W) - qx) <= 1) { lab[r] = id; st.push(r); } }
    const [bx, by, bw, bh] = box;
    if (px.length > 40 && x0 >= bx - 12 && x1 <= bx + bw + 12 && y0 >= by - 12 && y1 <= by + bh + 12) for (const q of px) d.copy(out, q * 4, q * 4, q * 4 + 4);
  }
  return out;
}
const pad = ([x0, y0, x1, y1], p, W, H) => { const x = Math.max(0, x0 - p), y = Math.max(0, y0 - p); return [x, y, Math.min(W, x1 + p + 1) - x, Math.min(H, y1 + p + 1) - y]; };

// ---- the three monkeys and the bubble ----
{
  const f = 'References/monkey.png', [W, H] = size(f), d = raw(f), SC = 0.4; // big enough for the mesh rig to stay sharp when zoomed in
  for (const [name, b] of [['monkey_sad', [12, 302, 528, 932]], ['monkey_back', [614, 241, 1059, 939]], ['monkey_front', [1134, 274, 1589, 916]], ['monkey_bubble', [94, 31, 372, 354]]]) {
    const box = pad(b, 4, W, H);
    write(keep(Buffer.from(d), W, H, [b[0], b[1], b[2] - b[0], b[3] - b[1]]), W, H, box, Math.round(box[2] * SC), name);
  }
}
// ---- corner button and the Mystic Banana icon ----
{
  const f = 'References/monkey-icon.png', [W, H] = size(f), d = raw(f);
  write(d, W, H, pad([104, 56, 1287, 982], 6, W, H), 120, 'ui_monkey_btn');
}
{
  const f = 'References/mystic-bananas.png', [W, H] = size(f), d = raw(f);
  write(d, W, H, pad([132, 19, 1231, 1099], 6, W, H), 110, 'icon_mystic_banana');
}
// ---- the cards, with the words and buttons painted over in the card's own cream ----
// each row of an area is filled with a blend of the card colour just left and right of it, so the card's soft shading carries on
const CREAM = [253, 252, 249];
function blank(d, W, rects) {
  for (const [x0, y0, x1, y1] of rects) for (let y = y0; y < y1; y++) {
    const at = (k) => [d[k], d[k + 1], d[k + 2]], creamy = (c) => Math.min(...c) >= 236;
    let L = at(((y * W) + x0 - 3) * 4), R = at(((y * W) + x1 + 2) * 4);
    if (!creamy(L)) L = creamy(R) ? R : CREAM; if (!creamy(R)) R = creamy(L) ? L : CREAM; // a side that meets the monkey or the edge borrows the other
    for (let x = x0; x < x1; x++) { const t = (x - x0) / (x1 - x0), k = (y * W + x) * 4; for (let j = 0; j < 3; j++) d[k + j] = Math.round(L[j] * (1 - t) + R[j] * t); }
  }
}
const CARDS = {
  // card: [file, areas to paint out]; the red corner arrow is covered by the game's own X button
  ui_monkey_card_work: ['References/monkey-action.png', [[345, 205, 1095, 300], [252, 352, 1082, 995], [236, 1060, 1100, 1235]]],
  ui_monkey_card_hello: ['References/monkey-first-time.png', [[448, 165, 1115, 480], [90, 515, 1115, 750], [340, 975, 800, 1150]]],
  ui_monkey_card_hungry: ['References/hungry-monkey.png', [[488, 300, 516, 392], [515, 225, 1410, 510], [292, 660, 1135, 935]]],
};
for (const [name, [f, rects]] of Object.entries(CARDS)) {
  const [W, H] = size(f), d = raw(f);
  blank(d, W, rects);
  write(d, W, H, [0, 0, W, H], Math.round(W * 0.4), name);
}
