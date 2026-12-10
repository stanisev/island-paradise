// Island Paradise — the islander: wardrobe data and the layered avatar drawing
// Male or female, with skin, hair style and colour, eyes, nose, mouth, an accessory, shirt, pants and a hat.
// Everything is drawn here in the game's own outlined cartoon style; the mockups in References/ only set the
// layout and the kinds of choices. Prices are in coins, or Ducats where an item has `d`.
(function (IP) {
  const A = IP.ART;
  const OL = '#3a2618';

  // ---------------- wardrobe ----------------
  // g: 'm' or 'f' limits an item to one body; no g means both. cost 0 = free.
  const L = IP.LOOK = {};
  L.SKINS = ['#ffe8bd', '#f3e0d2', '#efc9a2', '#e8c2a0', '#e0ad72', '#c49a80', '#bf956a', '#c58a4c', '#94603e', '#7d4f30'];
  L.HAIR_COLS = ['#f4f1ea', '#f1e39a', '#e9a24c', '#7cc0ea', '#a9a49c', '#d2521f', '#6e4424', '#9d2a9c', '#2f7a2c', '#2a1d16'];
  L.HAIR = [
    { id: 'spiky', name: 'Spiky', g: 'm', cost: 0 },
    { id: 'crop', name: 'Short Crop', g: 'm', cost: 0 },
    { id: 'sweep', name: 'Swept Fringe', g: 'm', cost: 0 },
    { id: 'messy', name: 'Beach Mop', g: 'm', cost: 400 },
    { id: 'mohawk', name: 'Mohawk', g: 'm', cost: 900 },
    { id: 'dreads', name: 'Island Locks', g: 'm', cost: 1500 },
    { id: 'bun', name: 'Top Bun', g: 'f', cost: 0 },
    { id: 'long', name: 'Long & Straight', g: 'f', cost: 0 },
    { id: 'bob', name: 'Bob', g: 'f', cost: 0 },
    { id: 'pony', name: 'Ponytail', g: 'f', cost: 400 },
    { id: 'pigtails', name: 'Pigtails', g: 'f', cost: 900 },
    { id: 'wavy', name: 'Wavy', g: 'f', cost: 1500 },
  ];
  L.EYES = [
    { id: 'round', name: 'Bright', cost: 0 },
    { id: 'lashes', name: 'Lashes', cost: 0 },
    { id: 'happy', name: 'Happy', cost: 300 },
    { id: 'sleepy', name: 'Sleepy', cost: 600 },
  ];
  L.NOSES = [
    { id: 'hook', name: 'Little Hook', cost: 0 },
    { id: 'button', name: 'Button', cost: 0 },
    { id: 'round', name: 'Round', cost: 300 },
    { id: 'pointy', name: 'Pointy', cost: 500 },
  ];
  L.MOUTHS = [
    { id: 'smile', name: 'Smile', cost: 0 },
    { id: 'lips', name: 'Red Lips', g: 'f', cost: 1000 },
    { id: 'gap', name: 'Gap Grin', cost: 1500 },
    { id: 'fangs', name: 'Fangs', d: 250 },
  ];
  L.ACCS = [
    { id: 'none', name: 'Nothing', cost: 0 },
    { id: 'bunny', name: 'Bunny Nose', cost: 500 },
    { id: 'paint', name: 'Tribal Paint', cost: 750 },
    { id: 'scar', name: 'Scar', cost: 900 },
    { id: 'heart', name: 'Heart Cheek', cost: 1250 },
    { id: 'wraps', name: 'Bandages', cost: 1500 },
    { id: 'shades', name: 'Sunglasses', cost: 2000 },
    { id: 'mask', name: 'Bandit Mask', cost: 2500 },
    { id: 'bolts', name: 'Neck Bolts', d: 125 },
  ];
  // shirts: kind sets the cut; c body colour, c2 second colour; sl sleeve length (0, 5 short, 11 long)
  L.SHIRTS = [
    { id: 'cream', name: 'Castaway Tunic', cost: 0, kind: 'laced', c: '#f4ecc8', sl: 5 },
    { id: 'blue', name: 'Sky Tee', cost: 0, kind: 'tee', c: '#93c3ea', sl: 5 },
    { id: 'rust', name: 'Rust Tee', g: 'm', cost: 0, kind: 'tee', c: '#cf5a26', sl: 5 },
    { id: 'rust_halter', name: 'Rust Halter', g: 'f', cost: 0, kind: 'halter', c: '#c4521f' },
    { id: 'olive', name: 'Olive Tunic', cost: 150, kind: 'laced', c: '#97a35a', sl: 5 },
    { id: 'lilac', name: 'Lilac Tee', cost: 225, kind: 'tee', c: '#cf9ad8', sl: 5 },
    { id: 'hawaii_blue', name: 'Blue Hibiscus Shirt', cost: 250, kind: 'open', c: '#6db4ea', c2: '#ffffff', sl: 5 },
    { id: 'black', name: 'Black Tee', g: 'm', cost: 550, kind: 'tee', c: '#2a2a2e', sl: 5 },
    { id: 'black_halter', name: 'Black Halter', g: 'f', cost: 550, kind: 'halter', c: '#2a2a2e' },
    { id: 'apron', name: 'Cook\'s Apron', cost: 550, kind: 'apron', c: '#93b8ea', c2: '#ffffff', sl: 5 },
    { id: 'lime', name: 'Lime Two-Tone', cost: 750, kind: 'twotone', c: '#ffe94a', c2: '#3c9a2a', sl: 5 },
    { id: 'button', name: 'White Shirt', g: 'm', cost: 750, kind: 'button', c: '#f6f6f2', sl: 11 },
    { id: 'dress', name: 'Little Black Dress', g: 'f', cost: 750, kind: 'dress', c: '#2a2a32' },
    { id: 'hawaii_green', name: 'Palm Print Shirt', cost: 850, kind: 'open', c: '#3fae5a', c2: '#d8f5c4', sl: 5 },
    { id: 'jacket', name: 'Party Jacket', cost: 1000, kind: 'jacket', c: '#2f9a34', c2: '#f07a22', sl: 11 },
    { id: 'sport', name: 'Sailor Jersey', cost: 1000, kind: 'sport', c: '#eef6f2', c2: '#e2312c', sl: 5 },
    { id: 'sunset', name: 'Sunset Tee', cost: 1000, kind: 'band', c: '#f0813a', c2: '#3f7a32', sl: 5 },
    { id: 'jersey', name: 'Jungle Jersey', cost: 1000, kind: 'jersey', c: '#2f6a28', c2: '#e2c23a', sl: 5 },
  ];
  // pants: kind sets the cut; len = how far up from the feet the hem sits; socks/shoes/sandals optional
  L.PANTS = [
    { id: 'rags', name: 'Ragged Trousers', g: 'm', cost: 0, kind: 'rag', c: '#8f7638', len: 3 },
    { id: 'jeans', name: 'Ragged Jeans', g: 'm', cost: 0, kind: 'rag', c: '#5b6a80', len: 3 },
    { id: 'skirt_red', name: 'Red Skirt', g: 'f', cost: 0, kind: 'skirt', c: '#a8402c' },
    { id: 'skirt_brown', name: 'Brown Skirt', g: 'f', cost: 0, kind: 'skirt', c: '#8a5a32' },
    { id: 'white', name: 'White Shorts', cost: 0, kind: 'shorts', c: '#f4f4f0', len: 8 },
    { id: 'khaki', name: 'Khaki Shorts', cost: 100, kind: 'shorts', c: '#dcc08a', len: 8 },
    { id: 'blue', name: 'Blue Shorts', cost: 150, kind: 'shorts', c: '#4aa8e8', len: 8 },
    { id: 'grass', name: 'Grass Skirt', cost: 150, kind: 'grass', c: '#d9b44a' },
    { id: 'grass_green', name: 'Green Grass Skirt', cost: 250, kind: 'grass', c: '#3a9a2c' },
    { id: 'teal', name: 'Teal Shorts', cost: 500, kind: 'shorts', c: '#2fbfae', c2: '#b9f2e8', len: 8 },
    { id: 'trunks', name: 'Yellow Trunks', cost: 650, kind: 'shorts', c: '#ffe94a', c2: '#2f8a2a', len: 9.5 },
    { id: 'hiker', name: 'Hiking Shorts', cost: 750, kind: 'shorts', c: '#9a6a3c', c2: '#c9a27a', len: 7, socks: '#ffffff', shoes: true },
    { id: 'black', name: 'Black Trousers', cost: 750, kind: 'long', c: '#2e3226', len: 1.5, sandals: true },
    { id: 'whites', name: 'White Trousers', cost: 1000, kind: 'long', c: '#f2f2ee', len: 1.5 },
    { id: 'navy', name: 'Navy Capris', cost: 1000, kind: 'rag', c: '#2c3346', len: 4.5 },
    { id: 'green', name: 'Green Sports Shorts', cost: 1000, kind: 'shorts', c: '#2f6a28', len: 7.5, socks: '#e2c23a', shoes: true },
    { id: 'red', name: 'Red Sports Shorts', cost: 1000, kind: 'shorts', c: '#cf1f1f', c2: '#1a1a1a', len: 7.5, socks: '#1a1a1a', shoes: true },
    { id: 'ocean', name: 'Ocean Shorts', cost: 1000, kind: 'shorts', c: '#1f62d0', c2: '#e2b23a', len: 7.5, socks: '#ffffff', shoes: true },
    { id: 'orange', name: 'Rust Trousers', cost: 1200, kind: 'rag', c: '#c4702c', len: 2 },
    { id: 'hearts', name: 'Heart Boxers', cost: 1250, kind: 'shorts', c: '#f6f2fa', len: 8.5, hearts: true },
  ];
  L.HATS = [
    { id: 'none', name: 'No Hat', cost: 0 },
    { id: 'straw', name: 'Straw Hat', cost: 300 },
    { id: 'cap', name: 'Sun Cap', cost: 500 },
    { id: 'flowers', name: 'Flower Crown', cost: 600 },
    { id: 'bandana', name: 'Bandana', cost: 700 },
    { id: 'pirate', name: 'Pirate Hat', cost: 1200 },
    { id: 'tophat', name: 'Top Hat', cost: 1500 },
    { id: 'sombrero', name: 'Sombrero', cost: 1800 },
    { id: 'crown', name: 'Golden Crown', d: 150 },
  ];
  // the eight sections of the wardrobe, in the order of its buttons
  L.SECTIONS = [
    { id: 'hair', name: 'Hair', list: L.HAIR, colors: 'hairCol' },
    { id: 'eyes', name: 'Eyes', list: L.EYES },
    { id: 'nose', name: 'Face', list: L.NOSES, colors: 'skin' },
    { id: 'mouth', name: 'Mouth', list: L.MOUTHS },
    { id: 'acc', name: 'Accessory', list: L.ACCS },
    { id: 'shirt', name: 'Shirt', list: L.SHIRTS },
    { id: 'pants', name: 'Pants', list: L.PANTS },
    { id: 'hat', name: 'Hat', list: L.HATS },
  ];
  L.DEFAULT = {
    m: { g: 'm', skin: L.SKINS[2], hair: 'spiky', hairCol: L.HAIR_COLS[6], eyes: 'round', nose: 'hook', mouth: 'smile', acc: 'none', shirt: 'rust', pants: 'rags', hat: 'none' },
    f: { g: 'f', skin: L.SKINS[2], hair: 'long', hairCol: L.HAIR_COLS[6], eyes: 'lashes', nose: 'button', mouth: 'smile', acc: 'none', shirt: 'rust_halter', pants: 'skirt_red', hat: 'none' },
  };
  L.forGender = (list, g) => list.filter((it) => !it.g || it.g === g);
  L.find = (sec, id) => (L.SECTIONS.find((s) => s.id === sec) || {}).list.find((it) => it.id === id);
  L.free = (it) => !it.d && !it.cost;
  // an older save's look (just four colours) becomes a full look
  L.upgrade = function (look) {
    if (look && look.g) return look;
    const n = Object.assign({}, L.DEFAULT.m);
    if (look) { if (look.skin) n.skin = look.skin; if (look.hair) n.hairCol = look.hair; }
    return n;
  };
  // the look, with anything that doesn't fit the body (an item for the other gender) swapped for the default
  L.fix = function (look) {
    const n = Object.assign({}, L.DEFAULT[look.g === 'f' ? 'f' : 'm'], look);
    for (const s of L.SECTIONS) { const it = s.list.find((x) => x.id === n[s.id]); if (!it || (it.g && it.g !== n.g)) n[s.id] = L.DEFAULT[n.g][s.id]; }
    return n;
  };

  // ---------------- drawing helpers ----------------
  const fs = (ctx, fill, lw, stroke) => { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke || OL; ctx.stroke(); } };
  const rr = (ctx, x, y, w, h, r, fill, lw) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); fs(ctx, fill, lw); };
  const el = (ctx, x, y, rx, ry, fill, lw, rot) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); fs(ctx, fill, lw); };
  const ln = (ctx, pts, col, lw) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); };
  const poly = (ctx, pts, fill, lw) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); fs(ctx, fill, lw); };
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
  };

  // ---------------- body parts (front view; x < 0 is the side the islander faces) ----------------
  function legs(ctx, look, P, ls) {
    const skin = look.skin;
    for (const [x, s] of [[-4, ls * 0.5], [0.6, -ls * 0.5]]) {
      rr(ctx, x + s, -13, 3.6, 13, 1.6, skin, 1.2);
      // lower leg dressing: socks, shoes or sandals
      if (P.socks) { rr(ctx, x + s - 0.1, -5, 3.8, 4.4, 1, P.socks, 1); if (P.c2) ln(ctx, [x + s, -4, x + s + 3.6, -4], P.c2, 0.9); }
      if (P.shoes) el(ctx, x + s + 1.6, -0.6, 3.1, 1.7, '#262626', 1.1);
      else if (P.sandals) { el(ctx, x + s + 1.6, -0.3, 3, 1.3, '#a8743a', 1); el(ctx, x + s + 1.6, -1.2, 2.6, 1.3, skin, 0.9); ln(ctx, [x + s + 0.4, -1.4, x + s + 2.8, -1.4], '#6a3a1a', 0.9); }
      else el(ctx, x + s + 1.6, -0.9, 2.6, 1.5, skin, 1);
    }
  }
  function pants(ctx, look, P, ls) {
    const c = P.c;
    if (P.kind === 'skirt' || P.kind === 'grass') {
      // a flared skirt from the waist; a grass skirt is a fringe of strands
      const y0 = -15.5, y1 = P.kind === 'grass' ? -6.5 : -7.5;
      poly(ctx, [-5.8, y0, 5.8, y0, 7.6, y1, -7.6, y1], c, 1.3);
      if (P.kind === 'grass') for (let i = -6; i <= 6; i += 1.6) ln(ctx, [i * 0.8, y0 + 1.5, i * 1.15, y1 - 0.5], shade(c, -0.3), 0.8);
      else { ln(ctx, [-2.4, y0 + 2, -3.2, y1], shade(c, -0.25), 0.8); ln(ctx, [2.4, y0 + 2, 3.2, y1], shade(c, -0.25), 0.8); }
      rr(ctx, -6, -16, 12, 2, 0.8, shade(c, -0.15), 1);
      return;
    }
    const hem = -(P.len || 8);
    for (const [x, s] of [[-4.3, ls * 0.5], [0.3, -ls * 0.5]]) {
      ctx.beginPath(); ctx.moveTo(x + s, -15); ctx.lineTo(x + s + 4.2, -15); ctx.lineTo(x + s + 4.3, hem); ctx.lineTo(x + s - 0.1, hem); ctx.closePath(); fs(ctx, c, 1.2);
      if (P.kind === 'rag') { const yy = hem; poly(ctx, [x + s - 0.1, yy - 0.2, x + s + 1, yy + 1.4, x + s + 2.2, yy - 0.1, x + s + 3.2, yy + 1.2, x + s + 4.3, yy - 0.2], c, 0); ln(ctx, [x + s - 0.1, yy - 0.2, x + s + 1, yy + 1.4, x + s + 2.2, yy - 0.1, x + s + 3.2, yy + 1.2, x + s + 4.3, yy - 0.2], OL, 0.9); }
      if (P.c2 && P.kind === 'shorts') rr(ctx, x + s - 0.1, hem - 1.4, 4.4, 1.4, 0.4, P.c2, 0.8);
      if (P.hearts) for (const [hx, hy] of [[1.2, -12.5], [3, -10]]) { ctx.save(); ctx.translate(x + s + hx, hy); heartPath(ctx, 1.1); fs(ctx, '#e8322c', 0); ctx.restore(); }
    }
    rr(ctx, -5.4, -16, 10.8, 2.6, 1, P.kind === 'shorts' && P.c2 && P.len > 9 ? P.c2 : shade(c, -0.12), 1.1);
  }
  function heartPath(ctx, s) { ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.7, -s * 1.4, 0, -s * 0.5); ctx.bezierCurveTo(s * 0.7, -s * 1.4, s * 1.6, -s * 0.2, 0, s * 0.9); }

  // torso outline: a little narrower at the waist for the female body
  function torsoPath(ctx, f, y1) {
    ctx.beginPath();
    if (f) { ctx.moveTo(-5.4, -26); ctx.lineTo(5.4, -26); ctx.quadraticCurveTo(4, -19, 5.4, y1); ctx.lineTo(-5.4, y1); ctx.quadraticCurveTo(-4, -19, -5.4, -26); }
    else ctx.roundRect(-6, -26, 12, y1 + 26, 3.5);
  }
  function shirt(ctx, look, S, back) {
    const f = look.g === 'f', c = S.c;
    torsoPath(ctx, f, -12.5); fs(ctx, look.skin, 1.4); // bare skin first; open shirts and halters show it
    if (S.kind === 'dress') {
      ctx.beginPath(); ctx.moveTo(-4.6, -26); ctx.lineTo(4.6, -26); ctx.quadraticCurveTo(4, -19, 5.2, -15); ctx.lineTo(7.4, -7); ctx.lineTo(-7.4, -7); ctx.lineTo(-5.2, -15); ctx.quadraticCurveTo(-4, -19, -4.6, -26); ctx.closePath(); fs(ctx, c, 1.3);
      if (!back) ln(ctx, [-1.6, -26, 0, -23, 1.6, -26], shade(c, 0.25), 0.9);
      return;
    }
    if (S.kind === 'halter') {
      ctx.beginPath(); ctx.moveTo(-4.4, -22); ctx.quadraticCurveTo(0, -24, 4.4, -22); ctx.quadraticCurveTo(4.2, -17, 5.3, -13); ctx.lineTo(-5.3, -13); ctx.quadraticCurveTo(-4.2, -17, -4.4, -22); fs(ctx, c, 1.2);
      if (!back) { ln(ctx, [-3, -22.6, 0, -27.5, 3, -22.6], c, 1.2); ln(ctx, [-3, -22.6, 0, -27.5, 3, -22.6], OL, 0.5); }
      return;
    }
    if (S.kind === 'open' && !back) {
      // an open beach shirt over a bare chest (a white top for the female body)
      if (f) rr(ctx, -4.4, -24, 8.8, 5, 1.5, '#ffffff', 1);
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * 6, -26); ctx.lineTo(sd * 2.2, -26); ctx.lineTo(sd * 1.6, -12.5); ctx.lineTo(sd * 6, -12.5); ctx.closePath(); fs(ctx, c, 1.2);
        for (const [px, py] of [[3.6, -22], [4.6, -17], [3, -14.5]]) { const x = sd * px, y = py; for (let k = 0; k < 4; k++) el(ctx, x + Math.cos(k * 1.57) * 0.7, y + Math.sin(k * 1.57) * 0.7, 0.55, 0.55, S.c2, 0); }
      }
      return;
    }
    torsoPath(ctx, f, -12.5); fs(ctx, c, 1.4);
    if (back) return;
    if (S.kind === 'laced') { ln(ctx, [-1.6, -25.6, 0, -21.5, 1.6, -25.6], shade(c, -0.3), 0.9); ln(ctx, [-1.2, -24, 1.2, -23, -1.2, -22.6, 1, -22], '#6a4a2a', 0.6); ln(ctx, [-4, -16, -2, -15.2], shade(c, -0.15), 0.8); }
    else if (S.kind === 'tee') { ln(ctx, [-2, -25.6, 0, -23.6, 2, -25.6], shade(c, -0.3), 0.9); }
    else if (S.kind === 'apron') { poly(ctx, [-3.6, -22.5, 3.6, -22.5, 4.6, -12.5, -4.6, -12.5], S.c2, 1); rr(ctx, -2, -18.5, 4, 2.6, 0.6, S.c2, 0.8); ln(ctx, [-3.4, -22.5, -2.4, -26], S.c2, 1.1); ln(ctx, [3.4, -22.5, 2.4, -26], S.c2, 1.1); }
    else if (S.kind === 'twotone') { ctx.save(); torsoPath(ctx, f, -12.5); ctx.clip(); ctx.fillStyle = S.c2; ctx.beginPath(); ctx.moveTo(-7, -27); ctx.lineTo(7, -27); ctx.lineTo(7, -21); ctx.lineTo(0, -19); ctx.lineTo(-7, -21); ctx.fill(); ctx.restore(); torsoPath(ctx, f, -12.5); fs(ctx, null, 1.4); }
    else if (S.kind === 'button') { ln(ctx, [0, -24, 0, -13], shade(c, -0.18), 0.7); for (const y of [-22, -19, -16]) el(ctx, 0.9, y, 0.5, 0.5, '#3a3a3a', 0); poly(ctx, [-2.6, -26, 0, -24, 2.6, -26, 1.2, -23, 0, -24, -1.2, -23], '#ffffff', 0.8); }
    else if (S.kind === 'jacket') { poly(ctx, [-1.6, -26, 1.6, -26, 0.8, -15, -0.8, -15], '#f6f2e6', 0.8); ln(ctx, [-1.6, -26, -0.2, -17, -3.2, -22], shade(c, -0.3), 0.9); ln(ctx, [1.6, -26, 0.2, -17, 3.2, -22], shade(c, -0.3), 0.9); poly(ctx, [0, -24.4, -3.2, -26.2, -3, -22.8], S.c2, 0.8); poly(ctx, [0, -24.4, 3.2, -26.2, 3, -22.8], S.c2, 0.8); el(ctx, 0, -24.4, 0.9, 0.9, S.c2, 0.7); rr(ctx, -6, -15.5, 12, 1.6, 0.4, '#3a2a1a', 0); }
    else if (S.kind === 'sport') { ctx.save(); torsoPath(ctx, f, -12.5); ctx.clip(); ctx.fillStyle = S.c2; ctx.fillRect(-7, -27, 14, 3.4); ctx.restore(); ln(ctx, [-6, -22.4, 0, -19.6, 6, -22.4], '#2a3ad0', 1.3); ln(ctx, [-6, -21, 0, -18.2, 6, -21], S.c2, 1.1); torsoPath(ctx, f, -12.5); fs(ctx, null, 1.4); }
    else if (S.kind === 'band') { ctx.save(); torsoPath(ctx, f, -12.5); ctx.clip(); ctx.fillStyle = S.c2; ctx.fillRect(-7, -27, 14, 4.4); ctx.fillStyle = '#ffffff'; ctx.fillRect(-7, -22.6, 14, 1.2); ctx.restore(); torsoPath(ctx, f, -12.5); fs(ctx, null, 1.4); }
    else if (S.kind === 'jersey') { for (const sd of [-1, 1]) ln(ctx, [sd * 4.2, -25, sd * 4.6, -13], S.c2, 1.1); ln(ctx, [-2.2, -25.6, 0, -23.4, 2.2, -25.6], S.c2, 1.1); }
  }
  // an arm: sleeve (if any) from the shoulder, then skin and a hand
  function arm(ctx, look, S, x, rot, tool) {
    ctx.save(); ctx.translate(x, -24); ctx.rotate(rot);
    rr(ctx, -1.9, 0, 3.8, 11, 1.9, look.skin, 1.2);
    const sl = S.kind === 'halter' || S.kind === 'dress' ? 0 : S.sl || 0;
    if (sl) rr(ctx, -2.2, -0.6, 4.4, sl + 0.6, 1.8, S.kind === 'apron' ? S.c : S.c, 1.2);
    if (sl === 11 && S.kind === 'jacket') rr(ctx, -2.2, 9.4, 4.4, 1.4, 0.5, '#f6f2e6', 0.8);
    el(ctx, 0, 11.6, 2, 2, look.skin, 1.1);
    if (tool) { ln(ctx, [0, 11, 0, 22], '#8a5a2b', 1.8); poly(ctx, [-3, 21, 3, 21, 2, 26, -2, 26], '#b0b6bc', 1.1); }
    ctx.restore();
  }

  // ---- hair: the part behind the head, then the part over it ----
  function hairBack(ctx, look, back) {
    const h = look.hair, c = look.hairCol;
    if (h === 'long' || h === 'wavy') {
      ctx.beginPath(); ctx.moveTo(-10.5, -38); ctx.quadraticCurveTo(-12.5, -26, h === 'wavy' ? -11 : -10.4, -20); ctx.quadraticCurveTo(0, back ? -17 : -19, h === 'wavy' ? 11 : 10.4, -20); ctx.quadraticCurveTo(12.5, -26, 10.5, -38); ctx.closePath(); fs(ctx, c, 1.4);
      if (h === 'wavy') for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 11, -24, 2, 0, Math.PI * 2); fs(ctx, c, 1.1); }
    } else if (h === 'pony' && !back) {
      ctx.beginPath(); ctx.moveTo(7, -42); ctx.quadraticCurveTo(15, -40, 13, -28); ctx.quadraticCurveTo(12, -24, 9, -26); ctx.quadraticCurveTo(11, -34, 7, -38); ctx.closePath(); fs(ctx, c, 1.3);
    } else if (h === 'pigtails') {
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 11.5, -31, 2.6, 5.5, sd * 0.25, 0, Math.PI * 2); fs(ctx, c, 1.3); el(ctx, sd * 10.4, -36, 1.4, 1.1, '#e8322c', 0.8); }
    } else if (h === 'dreads') {
      for (let i = -4; i <= 4; i++) { const x = i * 2.4; rr(ctx, x - 1, -40, 2, Math.abs(i) > 2 ? 16 : 6, 1, c, 1); }
    } else if (h === 'bob') {
      ctx.beginPath(); ctx.moveTo(-10.8, -38); ctx.quadraticCurveTo(-12, -30, -10, -27); ctx.lineTo(10, -27); ctx.quadraticCurveTo(12, -30, 10.8, -38); ctx.closePath(); fs(ctx, c, 1.4);
    }
  }
  function hairFront(ctx, look, back) {
    const h = look.hair, c = look.hairCol;
    const glint = () => el(ctx, -2, -44, 3, 1.2, 'rgba(255,255,255,0.28)', 0, -0.3);
    ctx.beginPath();
    if (back) {
      // from behind every style is a cap of hair
      ctx.moveTo(-10, -32); ctx.quadraticCurveTo(-12, -46.5, 0, -47); ctx.quadraticCurveTo(12, -46.5, 10, -32); ctx.quadraticCurveTo(6, -28, 0, -28); ctx.quadraticCurveTo(-6, -28, -10, -32);
      fs(ctx, c, 1.5);
      if (h === 'bun') { el(ctx, 0, -48, 4.4, 3.6, c, 1.3); }
      if (h === 'mohawk') poly(ctx, [-1.6, -46, 0, -53, 1.6, -46], c, 1.2);
      return;
    }
    if (h === 'spiky') {
      ctx.moveTo(-10.5, -33); ctx.lineTo(-12, -38); ctx.lineTo(-9, -39); ctx.lineTo(-11, -44); ctx.lineTo(-6, -43); ctx.lineTo(-6, -48); ctx.lineTo(-1, -45); ctx.lineTo(2, -49); ctx.lineTo(4, -45); ctx.lineTo(9, -46); ctx.lineTo(8, -42);
      ctx.lineTo(11.5, -40); ctx.lineTo(9.5, -37); ctx.quadraticCurveTo(4, -41, -4, -38.5); ctx.lineTo(-7, -36); ctx.lineTo(-8.5, -38); ctx.closePath();
    } else if (h === 'crop') {
      ctx.moveTo(-9.8, -34); ctx.quadraticCurveTo(-11, -45.5, 0, -45.8); ctx.quadraticCurveTo(11, -45.5, 9.8, -34); ctx.quadraticCurveTo(8.6, -39, 4, -39.5); ctx.lineTo(-4, -39.5); ctx.quadraticCurveTo(-8.6, -39, -9.8, -34);
    } else if (h === 'sweep') {
      ctx.moveTo(-10, -32); ctx.quadraticCurveTo(-12, -46, 0, -46.5); ctx.quadraticCurveTo(11.5, -46, 10, -35); ctx.quadraticCurveTo(6, -41, 0, -40); ctx.quadraticCurveTo(-5, -39, -9, -35.5); ctx.lineTo(-10, -32);
    } else if (h === 'messy') {
      ctx.moveTo(-10.6, -32); ctx.lineTo(-12.4, -37); ctx.quadraticCurveTo(-13, -44, -7, -46); ctx.quadraticCurveTo(-3, -50, 2, -47); ctx.quadraticCurveTo(8, -49, 10, -44); ctx.quadraticCurveTo(13, -41, 10.6, -35);
      ctx.lineTo(8, -37.6); ctx.lineTo(5.6, -36.2); ctx.lineTo(3, -38.6); ctx.lineTo(0, -36.6); ctx.lineTo(-3, -38.8); ctx.lineTo(-6, -36.4); ctx.lineTo(-8, -38); ctx.closePath();
    } else if (h === 'mohawk') {
      // shaved sides: a light stubble tint, then the crest
      ctx.save(); ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.moveTo(-9.6, -36); ctx.quadraticCurveTo(-10.6, -45.6, 0, -45.8); ctx.quadraticCurveTo(10.6, -45.6, 9.6, -36); ctx.quadraticCurveTo(5, -40, 0, -40); ctx.quadraticCurveTo(-5, -40, -9.6, -36); ctx.fillStyle = c; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-3, -40); ctx.lineTo(-4, -46); ctx.lineTo(-1.6, -50); ctx.lineTo(0, -55); ctx.lineTo(1.8, -50); ctx.lineTo(4, -46); ctx.lineTo(3, -40); ctx.quadraticCurveTo(0, -42, -3, -40); fs(ctx, c, 1.4);
      return;
    } else if (h === 'dreads') {
      ctx.moveTo(-10.4, -34); ctx.quadraticCurveTo(-12, -46, 0, -46.6); ctx.quadraticCurveTo(12, -46, 10.4, -34); ctx.quadraticCurveTo(6, -40, 0, -39.6); ctx.quadraticCurveTo(-6, -40, -10.4, -34);
    } else if (h === 'bun') {
      el(ctx, 0, -47.5, 5, 4, c, 1.4); ln(ctx, [-2.4, -48.6, 2, -46.4], shade(c, -0.25), 0.8);
      ctx.beginPath(); ctx.moveTo(-10.2, -32); ctx.quadraticCurveTo(-12, -46, 0, -45.8); ctx.quadraticCurveTo(12, -46, 10.2, -32); ctx.quadraticCurveTo(9, -40, 0, -40); ctx.quadraticCurveTo(-9, -40, -10.2, -32);
    } else if (h === 'long' || h === 'wavy') {
      ctx.moveTo(-10.6, -26); ctx.quadraticCurveTo(-12.6, -46, 0, -46.2); ctx.quadraticCurveTo(12.6, -46, 10.6, -26); ctx.lineTo(9, -27); ctx.quadraticCurveTo(9.4, -38, 4, -40); ctx.quadraticCurveTo(-2, -38.5, -6.5, -40); ctx.quadraticCurveTo(-9.4, -38, -9, -27); ctx.closePath();
    } else if (h === 'bob') {
      ctx.moveTo(-10.8, -29); ctx.quadraticCurveTo(-12.4, -46, 0, -46.2); ctx.quadraticCurveTo(12.4, -46, 10.8, -29); ctx.lineTo(8.8, -30); ctx.quadraticCurveTo(9, -38, 6, -39); ctx.lineTo(-6, -39); ctx.quadraticCurveTo(-9, -38, -8.8, -30); ctx.closePath();
    } else if (h === 'pony' || h === 'pigtails') {
      ctx.moveTo(-10, -32); ctx.quadraticCurveTo(-12, -46, 0, -46); ctx.quadraticCurveTo(12, -46, 10, -32); ctx.quadraticCurveTo(8, -39, 2, -40.4); ctx.quadraticCurveTo(-4, -38, -7, -40); ctx.quadraticCurveTo(-9.6, -37, -10, -32);
    }
    fs(ctx, c, 1.5);
    glint();
  }

  // ---- face ----
  function face(ctx, look) {
    const f = look.g === 'f', E = look.eyes, skin = look.skin;
    // eyes, in the soft style of the person's faces mockup: white eye, brown iris, dark pupil, a big catch-light,
    // thin outlines; women get a heavier upper lid with a flick of lashes
    const IRIS = '#6a4228';
    for (const x of [-3.6, 2.8]) {
      if (E === 'happy') { ctx.beginPath(); ctx.arc(x, -33.4, 1.7, Math.PI * 1.1, Math.PI * 1.9); fs(ctx, null, 0.9); continue; }
      el(ctx, x, -34, 1.8, 2.15, '#ffffff', 0.45);
      el(ctx, x + 0.25, -33.8, 1.3, 1.6, IRIS, 0);
      el(ctx, x + 0.3, -33.7, 0.75, 0.95, '#241510', 0);
      el(ctx, x - 0.2, -34.5, 0.5, 0.5, '#ffffff', 0); el(ctx, x + 0.75, -33.2, 0.22, 0.22, '#ffffff', 0);
      if (E === 'sleepy') { ctx.beginPath(); ctx.ellipse(x, -34, 1.9, 2.3, 0, Math.PI, Math.PI * 2); fs(ctx, shade(skin, -0.08), 0); ln(ctx, [x - 1.9, -34, x + 1.9, -34], OL, 0.7); }
      if (f || E === 'lashes') {
        ctx.beginPath(); ctx.ellipse(x, -34, 1.9, 2.25, 0, Math.PI * 1.08, Math.PI * 1.92); fs(ctx, null, 0.85);
        const o = x < 0 ? -1 : 1; ln(ctx, [x + o * 1.7, -35, x + o * 2.5, -35.7], OL, 0.6);
        if (E === 'lashes') ln(ctx, [x + o * 1.2, -35.8, x + o * 1.8, -36.6], OL, 0.55);
      }
    }
    // thin brows in a darker shade of the hair
    const bc = shade(look.hairCol, -0.3);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5.4, -37); ctx.quadraticCurveTo(-3.8, -38, -2.2, -37.5); fs(ctx, null, f ? 0.6 : 0.8, bc);
    ctx.beginPath(); ctx.moveTo(1.4, -37.5); ctx.quadraticCurveTo(3, -38, 4.6, -37); fs(ctx, null, f ? 0.6 : 0.8, bc);
    // noses are soft shading strokes, no outline
    const N = look.nose, nc = shade(skin, -0.3);
    if (N === 'hook') { ctx.beginPath(); ctx.moveTo(-0.2, -33.2); ctx.quadraticCurveTo(-1.6, -31.2, -0.9, -30.8); ctx.quadraticCurveTo(-0.1, -30.4, 0.6, -31); fs(ctx, null, 0.6, nc); }
    else if (N === 'button') { ctx.beginPath(); ctx.moveTo(-1.6, -31.2); ctx.quadraticCurveTo(-0.6, -30.4, 0.6, -31.6); fs(ctx, null, 0.6, nc); }
    else if (N === 'round') { el(ctx, -0.4, -31.2, 1.4, 0.95, shade(skin, -0.06), 0); ctx.beginPath(); ctx.ellipse(-0.4, -31.2, 1.4, 0.95, 0, 0, Math.PI * 2); fs(ctx, null, 0.55, nc); }
    else if (N === 'pointy') { ctx.beginPath(); ctx.moveTo(0.4, -33.6); ctx.lineTo(-1.4, -31); ctx.lineTo(0.4, -30.8); fs(ctx, null, 0.6, nc); }
    // mouth
    const M = look.mouth;
    if (M === 'lips') { el(ctx, -0.4, -28.8, 1.8, 0.9, '#c4182a', 0.5); ln(ctx, [-2.1, -28.8, 1.3, -28.8], '#7a0e18', 0.5); }
    else if (M === 'gap') { ctx.beginPath(); ctx.moveTo(-3, -29.6); ctx.quadraticCurveTo(-0.4, -26, 2.2, -29.6); ctx.closePath(); fs(ctx, '#4a1e10', 0.8); for (const x of [-2, -0.8, 0.8]) rr(ctx, x - 0.45, -29.6, 0.9, 1.1, 0.2, '#fff8e6', 0); }
    else { ctx.beginPath(); ctx.arc(-0.4, -31.6, 3, 0.45, Math.PI - 0.45); fs(ctx, null, 0.75, '#4a2a1a'); if (M === 'fangs') for (const x of [-2.2, 1.4]) poly(ctx, [x - 0.5, -28.9, x + 0.5, -28.9, x, -27.4], '#ffffff', 0.4); }
  }
  function accessory(ctx, look) {
    const a = look.acc;
    if (a === 'bunny') { el(ctx, -0.6, -30.6, 3.2, 2.2, '#ffffff', 0.9); el(ctx, -0.6, -31.4, 1.2, 0.8, '#f58ab0', 0.5); for (const sd of [-1, 1]) ln(ctx, [sd * 2.6 - 0.6, -30.6, sd * 5 - 0.6, -31.4], '#9a8a80', 0.4); }
    else if (a === 'paint') { ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ln(ctx, [sd * 5.6 - 0.4, -36, sd * 3.6 - 0.4, -38.6, sd * 1.4 - 0.4, -37.2], '#6a1e12', 1.3); ln(ctx, [sd * 7 - 0.4, -32.6, sd * 5 - 0.4, -30.2], '#6a1e12', 1.3); } }
    else if (a === 'scar') { ln(ctx, [-6.6, -35.4, -4.6, -29], '#8a3a2a', 0.8); for (const y of [-34, -32.4, -30.8]) ln(ctx, [-6.6, y, -4.6, y - 0.6], '#8a3a2a', 0.6); }
    else if (a === 'heart') { ctx.save(); ctx.translate(-6.2, -30.4); heartPath(ctx, 1.4); fs(ctx, '#e8202a', 0.4); ctx.restore(); }
    else if (a === 'wraps') { ctx.save(); ctx.beginPath(); ctx.arc(0, -35, 9.6, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#efe6cc'; ctx.fillRect(-11, -45, 22, 18); for (let y = -44; y < -27; y += 2.4) ln(ctx, [-11, y, 11, y + 1.6], '#cbbf9a', 0.6); ctx.restore(); el(ctx, 2.6, -34, 1.4, 1.6, '#ffffff', 0.5); el(ctx, 2.8, -33.8, 1, 1.3, OL, 0); }
    else if (a === 'shades') { rr(ctx, -6, -36, 5, 3.4, 1.2, '#1a1a2a', 0.8); rr(ctx, 0.2, -36, 5, 3.4, 1.2, '#1a1a2a', 0.8); ln(ctx, [-1, -35.2, 0.2, -35.2], '#1a1a2a', 0.9); ln(ctx, [-6, -35.4, -9.2, -35.8], '#1a1a2a', 0.8); el(ctx, -4.6, -35, 1, 0.5, 'rgba(255,255,255,0.4)', 0); }
    else if (a === 'mask') { ctx.beginPath(); ctx.moveTo(-9.4, -32.6); ctx.quadraticCurveTo(-0.4, -34.6, 9.4, -32.6); ctx.quadraticCurveTo(8, -26.6, 0, -25.8); ctx.quadraticCurveTo(-8, -26.6, -9.4, -32.6); fs(ctx, '#232848', 1); ln(ctx, [-6, -31, 4, -30], '#3a4070', 0.6); }
    else if (a === 'bolts') { for (const sd of [-1, 1]) { rr(ctx, sd * 6.4 - 1.4, -26.6, 2.8, 1.8, 0.5, '#9aa4ac', 0.8); } }
  }
  function hat(ctx, look, back) {
    const h = look.hat;
    if (h === 'none') return;
    if (h === 'straw') { el(ctx, 0, -41, 14, 3.6, '#e8c86a', 1.2); ctx.beginPath(); ctx.moveTo(-7.6, -41); ctx.quadraticCurveTo(-7, -50, 0, -50.4); ctx.quadraticCurveTo(7, -50, 7.6, -41); fs(ctx, '#f0d27a', 1.2); rr(ctx, -7.6, -43.6, 15.2, 2, 0.6, '#c4402c', 0.8); }
    else if (h === 'cap') { ctx.beginPath(); ctx.moveTo(-9.6, -39); ctx.quadraticCurveTo(-9.6, -49, 0, -49); ctx.quadraticCurveTo(9.6, -49, 9.6, -39); ctx.closePath(); fs(ctx, '#2f8ad8', 1.3); if (!back) el(ctx, -7, -39.2, 6.4, 1.8, '#256fb0', 1.1, -0.1); el(ctx, 0, -49, 1.2, 0.8, '#ffffff', 0.6); }
    else if (h === 'flowers') { const cols = ['#ff6a8a', '#ffd23f', '#ffffff', '#ff8a3a', '#c86ae8']; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.15), x = Math.cos(a) * 9.6, y = -35 + Math.sin(a) * 9.6; for (let k = 0; k < 5; k++) el(ctx, x + Math.cos(k * 1.26) * 1.2, y + Math.sin(k * 1.26) * 1.2, 1, 1, cols[i % cols.length], 0.4); el(ctx, x, y, 0.7, 0.7, '#ffcf3a', 0); } }
    else if (h === 'bandana') { ctx.beginPath(); ctx.moveTo(-10.2, -37); ctx.quadraticCurveTo(-11, -47, 0, -47); ctx.quadraticCurveTo(11, -47, 10.2, -37); ctx.quadraticCurveTo(0, -40, -10.2, -37); fs(ctx, '#d42a2a', 1.3); for (const [x, y] of [[-5, -43], [0, -45], [4.6, -42]]) el(ctx, x, y, 0.7, 0.7, '#ffffff', 0); poly(ctx, [9.6, -39, 13.6, -36, 12.6, -40.4], '#d42a2a', 1); }
    else if (h === 'pirate') { ctx.beginPath(); ctx.moveTo(-13, -41); ctx.quadraticCurveTo(-9, -54, 0, -52); ctx.quadraticCurveTo(9, -54, 13, -41); ctx.quadraticCurveTo(0, -45, -13, -41); fs(ctx, '#262230', 1.3); if (!back) { el(ctx, 0, -47.4, 1.8, 1.6, '#f4f1ea', 0.6); ln(ctx, [-2, -45, 2, -44], '#f4f1ea', 0.7); ln(ctx, [2, -45, -2, -44], '#f4f1ea', 0.7); } }
    else if (h === 'tophat') { el(ctx, 0, -42, 11, 2.6, '#1e1e24', 1.2); rr(ctx, -6.6, -55, 13.2, 13, 1.4, '#26262e', 1.2); rr(ctx, -6.6, -45.8, 13.2, 2.2, 0.4, '#d4202a', 0.8); }
    else if (h === 'sombrero') { el(ctx, 0, -41, 17, 4.4, '#d9a84a', 1.2); ctx.beginPath(); ctx.moveTo(-6.6, -41.6); ctx.quadraticCurveTo(-5.6, -54, 0, -54.4); ctx.quadraticCurveTo(5.6, -54, 6.6, -41.6); fs(ctx, '#e6b858', 1.2); ln(ctx, [-6.2, -44.6, 6.2, -44.6], '#c4302a', 1.4); ln(ctx, [-14, -41, 14, -41], '#2f8a3a', 0.9); }
    else if (h === 'crown') { poly(ctx, [-7, -42, -7.6, -50, -4, -46.4, 0, -52, 4, -46.4, 7.6, -50, 7, -42], '#ffd23f', 1.2); for (const x of [-4, 0, 4]) el(ctx, x, -43.8, 0.9, 0.9, x ? '#2fb5e8' : '#e8322c', 0.5); }
  }

  // ---------------- the islander ----------------
  // facing: 0 front-left, 1 front-right, 2 back-left, 3 back-right. walk: stride phase. act: tool swing 0..1.
  A.avatar = function (ctx, lookIn, facing, walk, act, t) {
    const look = L.fix(L.upgrade(lookIn || {}));
    const back = facing >= 2, flip = facing % 2 === 1 ? -1 : 1;
    const S = L.find('shirt', look.shirt), P = L.find('pants', look.pants);
    ctx.save(); ctx.scale(1.12, 1.12);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    el(ctx, 0, 0, 9, 4, 'rgba(0,0,0,0.22)', 0);
    ctx.save(); ctx.scale(flip, 1);
    const bob = walk ? Math.abs(Math.sin(walk)) * -2 : Math.sin(t * 2.2) * 0.4;
    const ls = walk ? Math.sin(walk) * 3 : 0;
    legs(ctx, look, P, ls);
    if (S.kind !== 'dress') pants(ctx, look, P, ls);
    ctx.translate(0, bob);
    const swing = act ? Math.sin(act * Math.PI * 2) : 0;
    hairBack(ctx, look, back);
    shirt(ctx, look, S, back);
    arm(ctx, look, S, -5.5, act ? -0.6 - swing * 0.9 : (walk ? Math.sin(walk) * 0.5 : 0.1), !!act);
    arm(ctx, look, S, 5.5, walk ? -Math.sin(walk) * 0.5 : -0.1, false);
    // head
    el(ctx, 0, -35, 9.5, 9.5, look.skin, 1.5);
    if (!back) { el(ctx, -9.2, -34, 1.8, 2.4, look.skin, 1.1); face(ctx, look); if (look.acc !== 'wraps') accessory(ctx, look); }
    hairFront(ctx, look, back);
    if (!back && look.acc === 'wraps') accessory(ctx, look);
    hat(ctx, look, back);
    ctx.restore();
    ctx.restore();
  };
  // a head-and-shoulders or full-body picture for the wardrobe's option cards
  // part: which bit to frame, as [centre y, height shown] in the avatar's own units
  const FRAMES = { head: [-37, 30], eyes: [-35, 13], nose: [-32, 12], face: [-32.5, 15.5], mouth: [-30, 12], hat: [-44, 26], body: [-20, 24], legs: [-7.5, 17], full: [-27, 62] };
  A.avatarPic = function (look, part, w, h) {
    const dpr = 2, c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const [cy, span] = FRAMES[part] || FRAMES.full, k = h / span / 1.12;
    x.translate(w / 2, h / 2 - cy * k * 1.12); x.scale(k, k);
    A.avatar(x, look, 0, 0, 0, 0);
    return c;
  };
})(window.IP);
