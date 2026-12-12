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
  // hair styles: the person's paintings (References/avatar-1.png), img = which painted piece
  L.HAIR = [
    { id: 'spiky', name: 'Spiky', g: 'm', cost: 0, img: 'av_hair_m2' },
    { id: 'shaggy', name: 'Shaggy Fringe', g: 'm', cost: 0, img: 'av_hair_m1' },
    { id: 'sweep', name: 'Swept Fringe', g: 'm', cost: 0, img: 'av_hair_m3' },
    { id: 'topknot', name: 'Top Knot', g: 'm', cost: 900, img: 'av_hair_m4' },
    { id: 'curls', name: 'Curls', g: 'm', cost: 1500, img: 'av_hair_m5' },
    { id: 'long', name: 'Long & Straight', g: 'f', cost: 0, img: 'av_hair_f1' },
    { id: 'bob', name: 'Bob', g: 'f', cost: 0, img: 'av_hair_f3' },
    { id: 'bun', name: 'Top Bun', g: 'f', cost: 0, img: 'av_hair_f4' },
    { id: 'pigtails', name: 'Pigtails', g: 'f', cost: 900, img: 'av_hair_f2' },
    { id: 'wavy', name: 'Wavy', g: 'f', cost: 1500, img: 'av_hair_f5' },
  ];
  L.EYES = [
    { id: 'round', name: 'Bright', cost: 0, img: 'av_eyes_1' },
    { id: 'lashes', name: 'Lashes', cost: 0, img: 'av_eyes_2' },
  ];
  // eye colours: the irises are recoloured; the first is the painting's own brown
  L.EYE_COLS = ['#7a4a2a', '#3a2418', '#3f7fc4', '#2f9a8a', '#4d9a3a', '#a07a30', '#7a8a96', '#8a4ab0'];
  L.NOSES = [
    { id: 'hook', name: 'Little Hook', cost: 0 },
    { id: 'button', name: 'Button', cost: 0 },
    { id: 'round', name: 'Round', cost: 300 },
    { id: 'pointy', name: 'Pointy', cost: 500 },
  ];
  L.MOUTHS = [
    { id: 'smile', name: 'Smile', cost: 0, img: 'av_mouth_1' },
    { id: 'gentle', name: 'Gentle', cost: 0, img: 'av_mouth_5' },
    { id: 'grin', name: 'Wide Smile', cost: 0, img: 'av_mouth_2' },
    { id: 'smirk', name: 'Smirk', cost: 300, img: 'av_mouth_4' },
    { id: 'oh', name: 'Oh!', cost: 400, img: 'av_mouth_3' },
    { id: 'frown', name: 'Grumpy', cost: 400, img: 'av_mouth_6' },
    { id: 'happy', name: 'Happy', cost: 800, img: 'av_mouth_7' },
    { id: 'laugh', name: 'Big Laugh', cost: 1500, img: 'av_mouth_8' },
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
  L.SHIRTS = [ // the person's paintings (References/shirts-1.png)
    { id: 'cream', name: 'Castaway Tunic', g: 'm', cost: 0, img: 'av_shirt_m1' },
    { id: 'blue', name: 'Sky Tee', g: 'm', cost: 0, img: 'av_shirt_m2' },
    { id: 'rust', name: 'Rust Tee', g: 'm', cost: 0, img: 'av_shirt_m3' },
    { id: 'olive', name: 'Olive Tee', g: 'm', cost: 300, img: 'av_shirt_m4' },
    { id: 'lilac', name: 'Lilac Tee', g: 'm', cost: 300, img: 'av_shirt_m5' },
    { id: 'black', name: 'Black Tee', g: 'm', cost: 500, img: 'av_shirt_m7' },
    { id: 'tank', name: 'Beach Tank', g: 'm', cost: 600, img: 'av_shirt_m8' },
    { id: 'sunny', name: 'Sunny Tee', g: 'm', cost: 900, img: 'av_shirt_m9' },
    { id: 'hawaii', name: 'Blue Aloha', g: 'm', cost: 1500, img: 'av_shirt_m6' },
    { id: 'hawaii_green', name: 'Green Aloha', g: 'm', d: 100, img: 'av_shirt_m10' },
    { id: 'blouse', name: 'Peasant Blouse', g: 'f', cost: 0, img: 'av_shirt_f1' },
    { id: 'blue_v', name: 'Sky V-Neck', g: 'f', cost: 0, img: 'av_shirt_f2' },
    { id: 'rust_halter', name: 'Rust Halter', g: 'f', cost: 0, img: 'av_shirt_f3' },
    { id: 'olive_v', name: 'Olive V-Neck', g: 'f', cost: 300, img: 'av_shirt_f4' },
    { id: 'lilac_v', name: 'Lilac V-Neck', g: 'f', cost: 300, img: 'av_shirt_f5' },
    { id: 'black_halter', name: 'Black Halter', g: 'f', cost: 500, img: 'av_shirt_f7' },
    { id: 'frills', name: 'Frilly Top', g: 'f', cost: 600, img: 'av_shirt_f8' },
    { id: 'sunny_dress', name: 'Sunny Dress', g: 'f', cost: 900, img: 'av_shirt_f9' },
    { id: 'hawaii_f', name: 'Blue Aloha', g: 'f', cost: 1500, img: 'av_shirt_f6' },
    { id: 'black_dress', name: 'Little Black Dress', g: 'f', d: 100, img: 'av_shirt_f10' },
  ];
  // pants: kind sets the cut; len = how far up from the feet the hem sits; socks/shoes/sandals optional
  L.PANTS = [ // the person's paintings (References/pants-hats-1.png)
    { id: 'rags', name: 'Castaway Rags', g: 'm', cost: 0, img: 'av_pants_m1' },
    { id: 'navy', name: 'Navy Pants', g: 'm', cost: 0, img: 'av_pants_m2' },
    { id: 'white_shorts', name: 'White Shorts', g: 'm', cost: 0, img: 'av_pants_m3' },
    { id: 'khaki_shorts', name: 'Khaki Shorts', g: 'm', cost: 300, img: 'av_pants_m4' },
    { id: 'blue_shorts', name: 'Blue Shorts', g: 'm', cost: 300, img: 'av_pants_m5' },
    { id: 'brown_shorts', name: 'Brown Shorts', g: 'm', cost: 400, img: 'av_pants_m10' },
    { id: 'swim_teal', name: 'Teal Swim Shorts', g: 'm', cost: 500, img: 'av_pants_m8' },
    { id: 'grass_m', name: 'Grass Skirt', g: 'm', cost: 600, img: 'av_pants_m6' },
    { id: 'green_grass_m', name: 'Green Grass Skirt', g: 'm', cost: 800, img: 'av_pants_m7' },
    { id: 'sunny_shorts', name: 'Sunny Shorts', g: 'm', cost: 900, img: 'av_pants_m9' },
    { id: 'skirt_red', name: 'Red Wrap Skirt', g: 'f', cost: 0, img: 'av_pants_f1' },
    { id: 'leggings', name: 'Navy Leggings', g: 'f', cost: 0, img: 'av_pants_f2' },
    { id: 'white_shorts_f', name: 'White Shorts', g: 'f', cost: 0, img: 'av_pants_f3' },
    { id: 'rags_f', name: 'Castaway Rags', g: 'f', cost: 300, img: 'av_pants_f4' },
    { id: 'khaki_shorts_f', name: 'Khaki Shorts', g: 'f', cost: 300, img: 'av_pants_f5' },
    { id: 'blue_shorts_f', name: 'Blue Shorts', g: 'f', cost: 400, img: 'av_pants_f7' },
    { id: 'grass_f', name: 'Grass Skirt', g: 'f', cost: 600, img: 'av_pants_f6' },
    { id: 'green_grass_f', name: 'Green Grass Skirt', g: 'f', cost: 800, img: 'av_pants_f9' },
    { id: 'sarong', name: 'Purple Sarong', g: 'f', cost: 900, img: 'av_pants_f8' },
    { id: 'black_skirt', name: 'Black Skirt', g: 'f', cost: 1200, img: 'av_pants_f10' },
  ];
  // hats for both: hat = [scale, x shift from the head's centre, where the hat's bottom sits below the head's top]
  L.HATS = [
    { id: 'none', name: 'No Hat', cost: 0 },
    { id: 'flower', name: 'Hibiscus', cost: 300, img: 'av_hat_4', hat: [0.42, 44, 52] },
    { id: 'chef', name: 'Chef Hat', cost: 500, img: 'av_hat_1', hat: [0.7, 0, 56] },
    { id: 'bandana', name: 'Polka Bandana', cost: 600, img: 'av_hat_2', hat: [0.74, 0, 64] },
    { id: 'straw', name: 'Rice Hat', cost: 800, img: 'av_hat_3', hat: [0.8, 0, 44] },
    { id: 'sunhat', name: 'Sun Hat', cost: 1000, img: 'av_hat_6', hat: [0.74, 0, 58] },
    { id: 'cowboy', name: 'Cowboy Hat', cost: 1500, img: 'av_hat_5', hat: [0.74, 0, 60] },
  ];
  // the eight sections of the wardrobe, in the order of its buttons
  L.SKIN_LIST = L.SKINS.map((c, k) => ({ id: c, name: 'Skin ' + (k + 1), cost: 0 }));
  // every part of a look; the wardrobe shows only the painted ones for now (clothes, hats and extras come next)
  L.ALL_SECTIONS = [
    { id: 'hair', name: 'Hair', list: L.HAIR, colors: 'hairCol' },
    { id: 'eyes', name: 'Eyes', list: L.EYES, colors: 'eyeCol' },
    { id: 'mouth', name: 'Mouth', list: L.MOUTHS },
    { id: 'skin', name: 'Skin', list: L.SKIN_LIST },
    { id: 'nose', name: 'Face', list: L.NOSES, colors: 'skin' },
    { id: 'acc', name: 'Accessory', list: L.ACCS },
    { id: 'shirt', name: 'Shirt', list: L.SHIRTS },
    { id: 'pants', name: 'Pants', list: L.PANTS },
    { id: 'hat', name: 'Hat', list: L.HATS },
  ];
  L.SECTIONS = ['hair', 'eyes', 'mouth', 'skin', 'shirt', 'pants', 'hat'].map((id) => L.ALL_SECTIONS.find((x) => x.id === id));
  L.DEFAULT = {
    m: { g: 'm', skin: L.SKINS[2], hair: 'spiky', hairCol: L.HAIR_COLS[6], eyeCol: L.EYE_COLS[0], eyes: 'round', nose: 'hook', mouth: 'smile', acc: 'none', shirt: 'rust', pants: 'rags', hat: 'none' },
    f: { g: 'f', skin: L.SKINS[2], hair: 'long', hairCol: L.HAIR_COLS[6], eyeCol: L.EYE_COLS[0], eyes: 'lashes', nose: 'button', mouth: 'smile', acc: 'none', shirt: 'rust_halter', pants: 'skirt_red', hat: 'none' },
  };
  L.forGender = (list, g) => list.filter((it) => !it.g || it.g === g);
  L.find = (sec, id) => (L.ALL_SECTIONS.find((s) => s.id === sec) || {}).list.find((it) => it.id === id);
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
    for (const s of L.ALL_SECTIONS) { const it = s.list.find((x) => x.id === n[s.id]); if (!it || (it.g && it.g !== n.g)) n[s.id] = L.DEFAULT[n.g][s.id]; }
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

  // ---------------- the painted islander (References/avatar-1.png, cut by tools/split-avatar.js) ----------------
  // Parts are placed in the sheet's own pixels, then scaled to the islander's units (feet at 0). Skin, hair,
  // brows and irises are recoloured here, keeping the painting's light and shade.
  const PU = 0.112, PS = 0.6; // islander units per sheet pixel; the scale the parts were saved at
  const PBOX = { // each part's box on the sheet [x, y, w, h], as tools/split-avatar.js prints them
    av_body_f: [38, 73, 190, 473], av_body_m: [256, 70, 190, 476],
    av_hair_m1: [496, 24, 227, 216], av_hair_m2: [750, 13, 247, 225], av_hair_m3: [1020, 23, 241, 226], av_hair_m4: [1294, 14, 256, 236], av_hair_m5: [1561, 33, 238, 212],
    av_hair_f1: [480, 302, 255, 244], av_hair_f2: [748, 281, 281, 219], av_hair_f3: [1051, 303, 209, 240], av_hair_f4: [1310, 281, 213, 238], av_hair_f5: [1557, 304, 238, 224],
    av_eyes_1: [58, 611, 275, 93], av_eyes_2: [57, 738, 272, 90],
    av_mouth_1: [549, 637, 92, 35], av_mouth_2: [846, 635, 112, 42], av_mouth_3: [1146, 633, 76, 38], av_mouth_4: [1427, 632, 95, 39],
    av_mouth_5: [554, 781, 88, 34], av_mouth_6: [861, 769, 90, 32], av_mouth_7: [1152, 766, 78, 51], av_mouth_8: [1413, 754, 110, 66],
    // shirts (References/shirts-1.png, tools/split-shirts.js)
    av_shirt_m1: [18, 72, 212, 190], av_shirt_m2: [267, 72, 208, 186], av_shirt_m3: [516, 71, 213, 188], av_shirt_m4: [771, 73, 209, 190], av_shirt_m5: [1025, 72, 212, 190],
    av_shirt_m6: [18, 364, 211, 205], av_shirt_m7: [268, 365, 213, 196], av_shirt_m8: [554, 359, 145, 222], av_shirt_m9: [770, 368, 212, 195], av_shirt_m10: [1026, 358, 211, 213],
    av_shirt_f1: [17, 666, 218, 197], av_shirt_f2: [274, 679, 199, 180], av_shirt_f3: [557, 668, 142, 184], av_shirt_f4: [773, 679, 210, 182], av_shirt_f5: [1032, 682, 197, 178],
    av_shirt_f6: [18, 962, 214, 217], av_shirt_f7: [305, 962, 149, 203], av_shirt_f8: [532, 953, 189, 245], av_shirt_f9: [767, 962, 215, 240], av_shirt_f10: [1046, 955, 186, 244],
    // pants and hats (References/pants-hats-1.png, tools/split-pants-hats.js)
    av_pants_m1: [60, 44, 167, 195], av_pants_m2: [299, 46, 163, 194], av_pants_m3: [538, 53, 172, 134], av_pants_m4: [777, 53, 173, 137], av_pants_m5: [1013, 53, 181, 142],
    av_pants_m6: [45, 309, 203, 157], av_pants_m7: [285, 309, 206, 158], av_pants_m8: [532, 306, 188, 153], av_pants_m9: [767, 307, 192, 151], av_pants_m10: [1007, 305, 195, 156],
    av_pants_f1: [41, 539, 219, 155], av_pants_f2: [298, 531, 176, 206], av_pants_f3: [532, 540, 193, 159], av_pants_f4: [775, 531, 177, 209], av_pants_f5: [1009, 539, 189, 159],
    av_pants_f6: [41, 788, 220, 169], av_pants_f7: [286, 790, 205, 158], av_pants_f8: [525, 788, 205, 165], av_pants_f9: [756, 791, 221, 165], av_pants_f10: [997, 789, 219, 150],
    av_hat_1: [21, 1032, 194, 166], av_hat_2: [222, 1037, 195, 157], av_hat_3: [419, 1049, 207, 131], av_hat_4: [628, 1041, 139, 145], av_hat_5: [773, 1041, 241, 143], av_hat_6: [1014, 1053, 218, 116],
  };
  // where things sit on each body (sheet pixels): feet centre x, head centre x and top, eyes, mouth, crotch height
  const PBODY = {
    f: { img: 'av_body_f', shirt: [134.5, 242, 0.79], pants: [129.5, 371, 0.72], fx: 132.5, hx: 142.5, ht: 79, eye: [155, 168], mouth: [150, 214], hip: 425, legs: [100, 165],
      // forearms below the sleeve: [pivot at the sleeve hem, outline], cut free so they swing
      arms: [[[81.7, 303], [35, 291.7, 55, 291.7, 63.3, 293.3, 105.7, 313.3, 96.7, 330, 85, 370, 88.3, 410, 35, 410]],
        [[198.3, 301.7], [183.3, 310, 210, 291.7, 235, 291.7, 235, 410, 191.7, 410, 191, 373.3, 189, 330]]] },
    m: { img: 'av_body_m', shirt: [348, 241, 0.79], pants: [346.5, 371, 0.72], fx: 350.5, hx: 357, ht: 76, eye: [365.5, 169], mouth: [363, 213], hip: 425, legs: [318, 383],
      arms: [[[295.3, 298.3], [252, 290, 273.7, 290, 318.7, 304, 308.7, 330, 300.3, 366.7, 305.3, 410, 252, 410]],
        [[413.7, 296.7], [398.7, 304, 425.3, 286.7, 452, 286.7, 452, 410, 408.7, 410, 406, 373.3, 404.7, 330]]] },
  };
  // hair: [scale, x shift, y shift] to sit it on the head; tuned by eye from the sheet
  const PHAIR = {
    av_hair_m1: [0.72, 3, -33], av_hair_m2: [0.7, 0, -22], av_hair_m3: [0.72, -2, -22], av_hair_m4: [0.74, -6, -36], av_hair_m5: [0.72, 3, -18],
    av_hair_f1: [0.72, 6, -20], av_hair_f2: [0.72, 2, -38], av_hair_f3: [0.72, 2, -18], av_hair_f4: [0.76, 6, -44], av_hair_f5: [0.74, 6, -20],
  };
  const EYE_S = 0.42, MOUTH_S = 0.5;
  const pimg = {}, ptint = new Map();
  const pic = (k) => { if (!pimg[k]) { const u = IP.ASSET_URLS && IP.ASSET_URLS[k]; if (!u) return null; const im = new Image(); im.src = u; pimg[k] = im; } const im = pimg[k]; return im.complete && im.naturalWidth ? im : null; };
  const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  // map a pixel's brightness onto a colour: the painting's base brightness becomes the colour itself,
  // darker shades darken toward black and lighter ones brighten toward white
  const relight = (out, k, lum, base, rgb) => {
    for (let c = 0; c < 3; c++) out[k + c] = lum <= base ? rgb[c] * lum / base : rgb[c] + (255 - rgb[c]) * Math.min(1, (lum - base) / (1 - base));
  };
  const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn; let h = 0; if (c) { if (mx === r) h = ((g - b) / c) % 6; else if (mx === g) h = (b - r) / c + 2; else h = (r - g) / c + 4; } return [(h * 60 + 360) % 360, mx ? c / mx : 0, mx / 255]; };
  // kind: 'body' (skin + brows), 'hair' (all but green hair ties), 'eyes' (irises)
  function tinted(k, kind, cols) {
    const im = pic(k); if (!im) return null;
    const key = k + '|' + cols.join(','); if (ptint.has(key)) return ptint.get(key);
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const id = x.getImageData(0, 0, c.width, c.height), p = id.data;
    const A = hexRgb(cols[0]), B = cols[1] ? hexRgb(cols[1]) : null;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 8) continue;
      const r = p[i], g = p[i + 1], b = p[i + 2], [h, sv, v] = hsv(r, g, b), lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
      if (kind === 'body') {
        if (h >= 8 && h <= 45 && sv > 0.15 && sv < 0.66 && v > 0.5) relight(p, i, lum, 0.8, A); // skin (the shirt's orange is far more saturated)
        else if (h >= 12 && h <= 32 && sv > 0.75 && v > 0.35) relight(p, i, 0.8 + (lum - 0.46) * 0.5, 0.8, A);
        else if (h >= 185 && h <= 235 && sv > 0.25 && v > 0.2) relight(p, i, Math.min(0.88, 0.8 + (lum - 0.36) * 0.5), 0.8, A); // and the painted jeans become bare legs under the chosen pants // the painted orange shirt becomes bare skin under the chosen shirt
        else if (B && h >= 270 && h <= 350 && sv > 0.25) relight(p, i, lum, 0.3, B); // her painted brows follow the hair colour
      } else if (kind === 'hair') {
        if (!(h > 60 && h < 170 && sv > 0.3)) relight(p, i, lum, 0.29, A);
      } else if (kind === 'eyes') {
        if (sv > 0.18 && v > 0.12 && v < 0.92) relight(p, i, lum, 0.36, A);
      }
    }
    x.putImageData(id, 0, 0); ptint.set(key, c); return c;
  }
  // draw a part so that its point (ax, ay) lands on (tx, ty), all in sheet pixels, at scale s
  const put = (ctx, im, k, ax, ay, tx, ty, s) => { const [bx, by, bw, bh] = PBOX[k]; ctx.drawImage(im, tx + (bx - ax) * s, ty + (by - ay) * s, bw * s, bh * s); };
  for (const k in PBOX) pic(k); // start loading every part now
  Promise.all(Object.keys(PBOX).map((k) => pimg[k] && pimg[k].decode ? pimg[k].decode().catch(() => {}) : null)).then(() => { if (IP.UI && IP.UI.drawPortrait && IP.G && IP.G.state && IP.G.state()) IP.UI.drawPortrait(); });
  A.avatarPaintedReady = () => !!(pic('av_body_m') && pic('av_body_f'));
  A.avatarPainted = function (ctx, look, facing, walk, act, t) {
    const B = PBODY[look.g === 'f' ? 'f' : 'm'];
    const body = tinted(B.img, 'body', [look.skin, look.g === 'f' ? shade(look.hairCol, -0.15) : null]); if (!body) return false;
    const H = L.find('hair', look.hair), E = L.find('eyes', look.eyes), M = L.find('mouth', look.mouth);
    const hair = H && tinted(H.img, 'hair', [look.hairCol]), eyes = E && tinted(E.img, 'eyes', [look.eyeCol || L.EYE_COLS[0]]), mouth = M && pic(M.img);
    const flip = facing % 2 === 1 ? -1 : 1;
    ctx.save(); ctx.scale(1.12, 1.12);
    el(ctx, 0, 0, 9, 3.6, 'rgba(0,0,0,0.22)', 0);
    const bob = walk ? -Math.abs(Math.sin(walk)) * 1.6 : 0;
    const lean = act ? Math.sin(act * Math.PI) * 0.12 : 0;
    ctx.scale(flip * PU, PU); ctx.translate(-B.fx, -542);
    ctx.translate(B.fx, 542); ctx.rotate(lean); ctx.translate(-B.fx, -542 + bob / PU);
    const [bx, by, bw, bh] = PBOX[B.img];
    // legs: below the crotch, each half swings from its hip
    // walking: the legs take turns lifting, with a slight swing
    const sw = walk ? Math.sin(walk) : 0;
    const PA = L.find('pants', look.pants), pants = PA && PA.img && pic(PA.img);
    const drawPants = () => { if (pants) { const [px0, py0, pw] = PBOX[PA.img], [cx, wy, ps] = B.pants; put(ctx, pants, PA.img, px0 + pw / 2, py0 + 3, cx, wy, ps); } };
    for (const [k, lx] of B.legs.entries()) {
      const up = Math.max(0, k ? -sw : sw) * 16;
      ctx.save(); ctx.beginPath(); ctx.rect(k ? B.fx : bx, B.hip - 4, k ? bx + bw - B.fx : B.fx - bx, by + bh - B.hip + 4); ctx.clip();
      ctx.translate(lx, B.hip); ctx.rotate((k ? -1 : 1) * sw * 0.07); ctx.scale(1, 1 - up / 130); ctx.translate(-lx, -B.hip);
      ctx.drawImage(body, bx, by, bw, bh); drawPants(); ctx.restore();
    }
    // the torso and head, with the forearms cut out; then each forearm swings from its sleeve
    const poly = (pts) => { ctx.moveTo(pts[0], pts[1]); for (let q = 2; q < pts.length; q += 2) ctx.lineTo(pts[q], pts[q + 1]); ctx.closePath(); };
    ctx.save(); ctx.beginPath(); ctx.rect(bx, by - 2, bw, B.hip - by + 2); for (const [, pts] of B.arms) poly(pts); ctx.clip('evenodd');
    ctx.drawImage(body, bx, by, bw, bh); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(bx - 60, by, bw + 120, B.hip - by); ctx.clip(); drawPants(); ctx.restore();
    // the top of each forearm stays put under the moving one, so the elbow joint never opens a gap
    for (const [[, py], pts] of B.arms) { ctx.save(); ctx.beginPath(); poly(pts); ctx.clip(); ctx.beginPath(); ctx.rect(bx, by, bw, py + 16 - by); ctx.clip(); ctx.drawImage(body, bx, by, bw, bh); ctx.restore(); }
    B.arms.forEach(([[px, py], pts], k) => {
      let a = sw * 0.28 * (k ? -1 : 1);
      if (act && k === 1) a = -Math.sin(act * Math.PI) * 0.9; // the working hand lifts the tool and brings it down
      else if (!walk && !act) a = Math.sin(t * 2.2 + k) * 0.03; // a tiny sway while standing
      ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.translate(-px, -py);
      ctx.beginPath(); poly(pts); ctx.clip(); ctx.drawImage(body, bx, by, bw, bh); ctx.restore();
    });
    const SH = L.find('shirt', look.shirt), shirt = SH && SH.img && pic(SH.img);
    if (shirt) { const [sx, sy, sww] = PBOX[SH.img], [cx, ny, ss] = B.shirt; put(ctx, shirt, SH.img, sx + sww / 2, sy + 3, cx, ny, ss); }
    ctx.save();
    if (eyes) { const [ex, ey, ew, eh] = PBOX[E.img]; put(ctx, eyes, E.img, ex + ew / 2, ey + eh / 2, B.eye[0], B.eye[1], EYE_S); }
    if (mouth) { const [mx, my, mw, mh] = PBOX[M.img]; put(ctx, mouth, M.img, mx + mw / 2, my + mh / 2, B.mouth[0], B.mouth[1], MOUTH_S); }
    if (hair) { const [hx, hy, hw] = PBOX[H.img], [hs, dx, dy] = PHAIR[H.img]; put(ctx, hair, H.img, hx + hw / 2, hy, B.hx + dx, B.ht + dy, hs); }
    const HT = L.find('hat', look.hat), hat = HT && HT.img && pic(HT.img);
    if (hat) { const [tx, ty, tw, th] = PBOX[HT.img], [ts, tdx, tdy] = HT.hat; put(ctx, hat, HT.img, tx + tw / 2, ty + th - 3, B.hx + tdx, B.ht + tdy, ts); }
    ctx.restore();
    ctx.restore();
    return true;
  };

  // ---------------- the islander ----------------
  // facing: 0 front-left, 1 front-right, 2 back-left, 3 back-right. walk: stride phase. act: tool swing 0..1.
  A.avatar = function (ctx, lookIn, facing, walk, act, t) {
    const look = L.fix(L.upgrade(lookIn || {}));
    if (A.avatarPaintedReady() && A.avatarPainted(ctx, look, facing, walk, act, t)) return;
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
  const FRAMES = { head: [-43, 27], eyes: [-42, 10], nose: [-38, 12], face: [-40, 17], mouth: [-37, 9], hat: [-47, 32], body: [-26, 21], legs: [-11, 20], full: [-28, 62] };
  A.avatarPic = function (look, part, w, h) {
    const dpr = 2, c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const [cy, span] = FRAMES[part] || FRAMES.full, k = h / span / 1.12;
    x.translate(w / 2, h / 2 - cy * k * 1.12); x.scale(k, k);
    A.avatar(x, look, 0, 0, 0, 0);
    return c;
  };
})(window.IP);
