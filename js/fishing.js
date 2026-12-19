// Island Paradise — fishing
// Fishing pools appear in the sea off the front of the island (the south-west and south-east shores):
//   tide pools (three rocks, free), coastal pools (any rod), shallow sea pools and deep sea pools (better rods).
// Rods need bait; traps need no bait, sit in a pool for some hours and bring up a big haul.
// A catch is shown on a spinning wheel. Rods, bait and traps are sold in the shop's Boosts tab,
// and the Fishing Tackle window (toolbar) picks which gear and bait are in use. Pictures: the person's sheets
// (References/Fish-1..3.png, Junk.png, salvages.png, Baits.png, Rods.png, FishingTackle.png, fishing-icon.png).
(function (IP) {
  const G = IP.G, UI = IP.UI, A = IP.ART, U = IP.ASSET_URLS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const H = 3600 * 1000;

  // ---------------- what can be caught ----------------
  // id, name, size (s, m, l), sell price, where it lives (coast, shallow, deep), and a tag for the special baits
  const FISH = [
    ['alligator_gar', 'Alligator Gar', 'l', 40, 'shallow'], ['anchovy', 'Anchovy', 's', 4, 'coast'], ['angler_fish', 'Angler Fish', 'm', 140, 'deep'],
    ['arrowana', 'Arrowana', 'l', 177, 'shallow'], ['bass', 'Bass', 'm', 14, 'coast'], ['blue_crab', 'Blue Crab', 'm', 120, 'shallow', 'shell'],
    ['bony_fish', 'Bony Fish', 'm', 60, 'shallow'], ['carp', 'Carp', 'm', 15, 'coast'], ['cephalopod', 'Cephalopod', 'l', 84, 'deep'],
    ['cod', 'Cod', 'm', 25, 'coast'], ['coelacanth', 'Coelacanth', 'l', 486, 'deep'], ['cookiecutter_shark', 'Cookiecutter Shark', 's', 33, 'deep'],
    ['crab', 'Crab', 'm', 18, 'coast', 'shell'], ['diplomystos', 'Diplomystos', 's', 80, 'deep'], ['dunkleosteus', 'Dunkleosteus', 'l', 60, 'deep'],
    ['electric_eel', 'Electric Eel', 'm', 100, 'shallow', 'sushi'], ['flounder', 'Flounder', 'm', 26, 'coast'], ['giant_clam', 'Giant Clam', 'l', 55, 'shallow', 'shell'],
    ['goldfish', 'Goldfish', 's', 13, 'coast'], ['groenlandaspis', 'Groenlandaspis', 's', 160, 'deep'], ['grouper', 'Grouper', 'm', 16, 'coast'],
    ['marlin', 'Grumpy Face Marlin', 'l', 30, 'shallow'], ['guppy', 'Guppy', 's', 6, 'coast'], ['haddock', 'Haddock', 'm', 17, 'coast'],
    ['haikouichthys', 'Haikouichthys', 's', 20, 'deep'], ['halibut', 'Halibut', 'm', 9, 'coast', 'sushi'], ['herring', 'Herring', 'm', 20, 'coast'],
    ['jellyfish', 'Jellyfish', 's', 67, 'shallow'], ['koi', 'Koi', 'm', 78, 'shallow'], ['lanternfish', 'Lanternfish', 's', 28, 'deep'],
    ['lobster', 'Lobster', 'm', 40, 'shallow', 'shell'], ['mackerel', 'Mackerel', 'm', 6, 'coast', 'sushi'], ['mahi_mahi', 'Mahi Mahi', 'l', 9, 'coast'],
    ['monkfish', 'Monkfish', 'm', 30, 'shallow'], ['ocean_sunfish', 'Ocean Sunfish', 'l', 211, 'deep'], ['piranha', 'Piranha', 's', 58, 'shallow'],
    ['plaice', 'Plaice', 'm', 27, 'coast'], ['prawn', 'Prawn', 's', 24, 'coast', 'shell'], ['puffer_fish', 'Puffer Fish', 'm', 80, 'shallow', 'sushi'],
    ['rainbow_trout', 'Rainbow Trout', 'm', 11, 'coast', 'sushi'], ['ray', 'Ray', 'm', 46, 'shallow'], ['red_snapper', 'Red Snapper', 'm', 8, 'coast', 'sushi'],
    ['rockfish', 'Rockfish', 'm', 45, 'shallow'], ['ruby_veiltail', 'Ruby Veiltail', 'm', 25, 'coast'], ['salmon', 'Salmon', 'm', 50, 'shallow', 'sushi'],
    ['sardine', 'Sardine', 's', 5, 'coast'], ['sea_urchin', 'Sea Urchin', 's', 70, 'shallow', 'shell'], ['shrimp', 'Shrimp', 's', 10, 'coast', 'shell'],
    ['tiger_shark', 'Tiger Shark', 'l', 101, 'deep'], ['tilapia', 'Tilapia', 'm', 31, 'coast'], ['toothy_redtail', 'Toothy Redtail', 'm', 20, 'coast'],
    ['trout', 'Trout', 'm', 22, 'coast'], ['viperfish', 'Viperfish', 's', 89, 'deep'], ['white_scallop', 'White Scallop', 's', 12, 'coast', 'shell'],
    ['yellowfin_tuna', 'Yellowfin Tuna', 'l', 7, 'coast', 'sushi'],
  ].map(([id, name, size, price, where, tag]) => ({ id, name, size, price, where, tag }));
  const JUNK = [['antique_mirror', 'Antique Hand Mirror', 23, 22], ['foot_locker', "Davy Jones' Foot Locker", 98, 6], ['doubloons', 'Doubloons', 36, 18],
    ['egyptian_bust', 'Egyptian Bust', 66, 10], ['grecian_figure', 'Grecian Figure', 51, 12], ['three_dollar_bill', 'Three-Dollar Bill', 1, 30]];
  const SALVAGE = [['bottle', 'Bottle', 3, 14], ['boot', 'Boot', 4, 14], ['briny_water', 'Briny Water', 5, 14], ['kelp', 'Kelp', 10, 16],
    ['driftwood', 'Driftwood', 2, 14], ['matchbox', 'Soaked Matchstick Box', 8, 10], ['tin_can', 'Tin Can', 5, 14]];
  for (const f of FISH) IP.RES[f.id] = { name: f.name, price: f.price, kind: 'fish' };
  for (const [id, name, price] of JUNK) IP.RES[id] = { name, price, kind: 'junk' };
  for (const [id, name, price] of SALVAGE) IP.RES[id] = { name, price, kind: 'salvage' };

  // ---------------- gear ----------------
  const BAITS = {
    tiddler_bait: { name: 'Tiddler Bait', cost: 5, size: 's', desc: 'One-time use bait that attracts junk, salvage, and small fish.' },
    middling_bait: { name: 'Middling Bait', cost: 10, size: 'm', desc: 'One-time use bait that attracts junk, salvage, and medium-sized fish.' },
    whopper_bait: { name: 'Whopper Bait', cost: 15, size: 'l', desc: 'One-time use bait that attracts junk, salvage, and large fish.' },
    super_bait: { name: 'Super Bait', d: 5, onlyFish: true, desc: "This one-time use bait attracts small, medium, and large fish, and guarantees that you won't catch any junk." },
    shellfish_bait: { name: 'Shellfish Bait', d: 5, tag: 'shell', desc: 'This one-time use bait attracts junk, salvage, and shellfish.' },
    sushi_bait: { name: 'Sushi Bait', d: 5, tag: 'sushi', desc: 'This one-time use bait attracts junk, salvage, and sushi fish.' },
  };
  const ALL = ['coastal', 'shallow', 'deep'];
  const RODS = {
    rod_beginner: { name: 'Beginner Fishing Rod', cost: 800, pools: ['coastal'], desc: "This beginner's rod can be used in coastal areas." },
    rod_intermediate: { name: 'Intermediate Fishing Rod', cost: 6400, pools: ['coastal', 'shallow'], desc: 'This fishing rod can be used in both coastal areas and shallow seas.' },
    rod_expert: { name: 'Expert Fishing Rod', cost: 12800, pools: ALL, desc: 'This fishing rod can be used in both coastal areas, shallow seas and deep seas.' },
    rod_fishmaster: { name: 'Fishmaster 2000', d: 250, pools: ALL, noJunk: true, desc: "Can be used in coastal areas, shallow seas and deep seas, and guarantees that you won't catch any junk." },
    rod_fishmistress: { name: 'Fishmistress 2000', d: 250, pools: ALL, noJunk: true, desc: "Can be used in coastal areas, shallow seas and deep seas, and guarantees that you won't catch any junk." },
  };
  // traps: hours in the water, when the fish escape (never for the woven net), and how many things come up
  const TRAPS = {
    trap_woven: { name: 'Woven Net Trap', d: 200, hours: 4, escape: 0, catch: [30, 45], desc: 'Place this one-time use trap in any fishing pool, leave it for 4 hours, then see what you caught! Fish never escape.' },
    trap_bamboo: { name: 'Bamboo Fishing Trap', cost: 2070, hours: 24, escape: 48, catch: [75, 100], desc: 'Place this one-time use trap in any fishing pool and leave it for 24 hours. Fish escape 48 hours after placement.' },
    trap_traditional: { name: 'Traditional Fishing Trap', cost: 2900, hours: 12, escape: 24, catch: [60, 80], desc: 'Place this one-time use trap in any fishing pool and leave it for 12 hours. Fish escape 24 hours after placement.' },
  };
  const POOL = {
    tide: { name: 'Tide Pool', note: 'Free fishing, no rod or bait needed' },
    coastal: { name: 'Coastal Pool', note: 'Any fishing rod' },
    shallow: { name: 'Shallow Sea Pool', note: 'Intermediate rod or better' },
    deep: { name: 'Deep Sea Pool', note: 'Expert rod, Fishmaster or Fishmistress' },
  };
  const WHERE = { coastal: 'coast', tide: 'coast', shallow: 'shallow', deep: 'deep' };
  const F = IP.FISHING = { FISH, BAITS, RODS, TRAPS, POOL };
  const gearOf = (id) => RODS[id] || TRAPS[id] || BAITS[id];
  F.gearOf = gearOf;

  // ---------------- pictures ----------------
  const imgs = {};
  const load = (u) => { const i = new Image(); i.onload = () => A.iconCache && A.iconCache.clear(); i.src = u; return i; };
  const ok = (i) => i && i.complete && i.naturalWidth;
  const pic = (id) => imgs[id] || (imgs[id] = load(U['icon_' + id] || U[{ bottle: 'loot_bottle', boot: 'loot_boot', tin_can: 'loot_can' }[id]] || ''));
  for (const id of [...FISH.map((f) => f.id), ...JUNK.map((j) => j[0]), ...SALVAGE.map((s) => s[0])]) {
    if (id === 'driftwood') { A.ICON.driftwood = (c) => (A.ICON.mat_wood ? A.ICON.mat_wood(c) : null); continue; }
    pic(id);
    A.ICON[id] = (c) => { const im = pic(id); if (!ok(im)) return; const k = 30 / Math.max(im.naturalWidth, im.naturalHeight); c.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); };
  }
  for (const id of [...Object.keys(BAITS), ...Object.keys(RODS), ...Object.keys(TRAPS)]) pic(id);
  const imgEl = (id, cls) => { const im = new Image(); im.src = U['icon_' + id] || ''; im.alt = ''; im.draggable = false; if (cls) im.className = cls; return im; };

  // ---------------- state ----------------
  function st() {
    const S = G.state();
    if (!S.fish) S.fish = { gear: null, bait: null, bag: {}, rods: {} };
    if (!S.pools) S.pools = [];
    return S;
  }
  const have = (id) => (RODS[id] ? (st().fish.rods[id] ? 1 : 0) : st().fish.bag[id] || 0);
  F.have = have;

  // ---------------- rolling a catch ----------------
  const pickW = (list, w) => { let t = 0; for (const x of list) t += w(x); let r = Math.random() * t; for (const x of list) { r -= w(x); if (r < 0) return x; } return list[list.length - 1]; };
  // rarer, pricier fish bite less often
  const fishW = (f) => 1 / Math.sqrt(f.price || 5);
  function fishFor(pool, bait) {
    const area = WHERE[pool.type];
    let ok = (f) => !f.tag || f.tag !== 'shell';
    if (pool.type === 'tide') ok = (f) => f.size === 's' && f.tag !== 'shell';
    else if (bait && bait.size) ok = (f) => f.size === bait.size && f.tag !== 'shell';
    else if (bait && bait.tag) ok = (f) => f.tag === bait.tag;
    let list = FISH.filter((f) => f.where === area && ok(f));
    if (!list.length) list = FISH.filter(ok); // nothing of that kind lives here: anything of that kind will do
    return pickW(list, fishW).id;
  }
  function rollOne(pool, rod, bait, trap) {
    let kinds;
    if (trap) kinds = [['junk', 4], ['salvage', 16], ['fish', 80]];
    else if (pool.type === 'tide') kinds = [['junk', 10], ['salvage', 45], ['fish', 45]];
    else kinds = [['junk', (rod && rod.noJunk) || (bait && bait.onlyFish) ? 0 : 12], ['salvage', bait && bait.onlyFish ? 0 : 23], ['fish', 65]];
    const k = pickW(kinds, (x) => x[1])[0];
    if (k === 'junk') return pickW(JUNK, (j) => j[3])[0];
    if (k === 'salvage') {
      // building materials come up too, now and then
      if (Math.random() < 0.12) { const ms = Object.keys(IP.MATS); return 'mat_' + ms[Math.floor(Math.random() * ms.length)]; }
      return pickW(SALVAGE, (s) => s[3])[0];
    }
    return fishFor(pool, trap ? null : bait);
  }
  const nameOf = (id) => (id.startsWith('mat_') ? IP.MATS[id.slice(4)].name : IP.RES[id].name);
  const xpOf = (id) => { if (id.startsWith('mat_')) return 2; const r = IP.RES[id]; if (r.kind === 'fish') return { s: 1, m: 2, l: 3 }[FISH.find((f) => f.id === id).size]; return r.kind === 'junk' ? 2 : 1; };
  function give(id, n) {
    if (id.startsWith('mat_')) G.addMat(id.slice(4), n); else G.addRes(id, n);
  }

  // ---------------- pools ----------------
  F.poolCount = () => {
    const S = st(), ex = IP.EXPANSIONS[S.expand] || IP.EXPANSIONS[0];
    return (ex.whirl || 3) + (S.objs.some((o) => o.id === 'fishing_hut') ? 2 : 0);
  };
  // which kind of pool a sea tile can hold: tide/coastal pools touch the shore, shallow pools are further out
  // in the light water, deep pools are just past it. Only on the front of the island (bottom of the unturned view).
  function spot(c, r) {
    const N = IP.N, C = (N - 1) / 2, t = G.tile(c, r);
    if (t >= 2 || !IP.inGrid(c, r) || G.objAt(c, r)) return null;
    if ((c - C) + (r - C) < 3) return null;
    const near = (want, d) => { for (let dr = -d; dr <= d; dr++) for (let dc = -d; dc <= d; dc++) if (G.tile(c + dc, r + dr) >= want && (dc || dr)) return true; return false; };
    if (t === 1) return near(2, 1) ? 'shore' : 'shallow';
    // deep water: a tile or two past the shallows, so it stays in sight
    return near(2, 4) && !near(2, 2) ? 'deep' : null;
  }
  function spawnPool(force) {
    const S = st(), N = IP.N, by = { shore: [], shallow: [], deep: [] };
    const far = (c, r) => S.pools.every((p) => Math.max(Math.abs(p.c - c), Math.abs(p.r - r)) > 2) && !S.finds.some((f) => f.c === c && f.r === r);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const k = spot(c, r); if (k && far(c, r)) by[k].push([c, r]); }
    const hasTide = S.pools.some((p) => p.type === 'tide');
    let type = force || (hasTide ? pickW([['tide', 22], ['coastal', 30], ['shallow', 28], ['deep', 20]], (x) => x[1])[0] : 'tide');
    const list = (ty) => by[ty === 'tide' || ty === 'coastal' ? 'shore' : ty];
    if (!list(type).length) type = ['coastal', 'tide', 'shallow', 'deep'].find((ty) => list(ty).length);
    if (!type) return false;
    const L = list(type), [c, r] = L[Math.floor(Math.random() * L.length)];
    S.pools.push({ id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), c, r, type, seed: Math.random() * 10 });
    return true;
  }
  F.spawn = spawnPool;
  F.tick = function (t) {
    const S = st();
    // the island grew under a pool (or something was built there): let it go, and give back a trap that was in it
    S.pools = S.pools.filter((p) => {
      const k = spot(p.c, p.r), fits = k && (k === 'shore' ? p.type === 'tide' || p.type === 'coastal' : k === p.type);
      if (fits) return true;
      if (p.trap && G.tile(p.c, p.r) >= 2) { S.fish.bag[p.trap.id] = (S.fish.bag[p.trap.id] || 0) + 1; }
      return !!(p.trap && G.tile(p.c, p.r) < 2);
    });
    const want = F.poolCount();
    if (S.pools.length > want + 2) S.pools.length = want; // the hut was removed
    if (S.pools.length < want && t >= (S.poolNext || 0)) {
      // a fresh island (or an old save) fills all its pools at once; after that they come back one by one
      if (!S.poolNext) { for (let i = 0; i < want; i++) spawnPool(); } else spawnPool();
      S.poolNext = t + 10 * 60 * 1000;
    }
  };

  // ---------------- drawing ----------------
  F.sprites = function (sprites, k) {
    for (const p of st().pools) {
      const w = IP.tileToWorld(p.c, p.r, k);
      // the painted shore pools have their beach on the upper left: mirror them when the land is on the right
      let lx = 0; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (G.tile(p.c + dc, p.r + dr) >= 2) lx += IP.tileToWorld(p.c + dc, p.r + dr, k).x - w.x;
      p._flip = lx > 0;
      sprites.push({ kind: 'pool', pool: p, x: w.x, y: w.y, depth: w.depth + 0.1 });
    }
  };
  // the person's painted pools (References/Tides.png): width in world px, and where the water's middle sits in the picture
  const POOL_ART = { tide: { w: 84, cx: 0.62, cy: 0.70 }, coastal: { w: 80, cx: 0.58, cy: 0.55 }, shallow: { w: 74, cx: 0.5, cy: 0.5 }, deep: { w: 78, cx: 0.5, cy: 0.5 } };
  const poolPics = {}; for (const k of Object.keys(POOL_ART)) if (U['pool_' + k]) poolPics[k] = load(U['pool_' + k]);
  function fishShape(ctx, len, col) {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.5, len * 0.2, 0, 0, Math.PI * 2);
    ctx.moveTo(-len * 0.42, 0); ctx.lineTo(-len * 0.75, -len * 0.2); ctx.lineTo(-len * 0.68, 0); ctx.lineTo(-len * 0.75, len * 0.2); ctx.closePath();
    ctx.fill();
  }
  F.draw = function (ctx, p, t) {
    const im = poolPics[p.type];
    if (ok(im)) return drawPainted(ctx, p, t, im);
    const ph = t + p.seed, deep = p.type === 'deep';
    ctx.save(); ctx.scale(1.25, 1.25);
    // a patch of stirred-up water
    ctx.fillStyle = deep ? 'rgba(10,40,70,0.22)' : 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 10.5, 0, 0, Math.PI * 2); ctx.fill();
    // ripples spreading out
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      const q = (ph * 0.45 + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - q) * 0.55})`;
      ctx.beginPath(); ctx.ellipse(0, 0, 5 + 17 * q, (5 + 17 * q) / 2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (p.type === 'tide') {
      // three little rocks
      const rock = (x, y, rx, ry) => {
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x, y + ry * 0.55, rx * 1.35, ry * 0.7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8d8a83'; ctx.strokeStyle = '#3d3a35'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c2beb5'; ctx.beginPath(); ctx.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.45, ry * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      };
      rock(-10, -2, 6, 4.5); rock(9, -5, 5, 4); rock(2, 5, 4.5, 3.4);
    } else if (!p.trap) {
      // a fish shadow circling under the surface
      const a = ph * 0.9, x = Math.cos(a) * 8, y = Math.sin(a) * 4;
      ctx.translate(x, y); ctx.scale(1, 0.55); ctx.rotate(a + Math.PI / 2);
      fishShape(ctx, { coastal: 16, shallow: 19, deep: 24 }[p.type], deep ? 'rgba(5,20,40,0.62)' : 'rgba(10,45,70,0.55)');
    }
    ctx.restore();
    if (p.trap) {
      const im = pic(p.trap.id), now = Date.now(), ready = now >= p.trap.ready;
      if (ready) { ctx.save(); ctx.globalAlpha = 0.45 + 0.3 * Math.sin(t * 4); ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.ellipse(0, -4, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      if (ok(im)) { const w = 34, h = w * im.naturalHeight / im.naturalWidth, bob = Math.sin(t * 2 + p.seed) * 1.2; ctx.drawImage(im, -w / 2, -h + 6 + bob, w, h); }
    }
  };

  // painted pool, brought to life: the water breathes, rings spread from the middle, bubbles rise and a glint drifts by
  function drawPainted(ctx, p, t, im) {
    const ph = t + p.seed, A2 = POOL_ART[p.type], w = A2.w, h = w * im.naturalHeight / im.naturalWidth;
    const water = p.type !== 'tide' && p.type !== 'coastal';
    ctx.save();
    if (p._flip) ctx.scale(-1, 1);
    const sx = 1 + Math.sin(ph * 1.6) * 0.025, sy = 1 + Math.sin(ph * 1.6 + 1.2) * 0.035;
    ctx.save(); ctx.scale(sx, sy);
    ctx.drawImage(im, -w * A2.cx, -h * A2.cy, w, h);
    ctx.restore();
    // the middle of the water (shore pools: the open-water part of the picture)
    const mx = water ? 0 : w * 0.1, my = p.type === 'tide' ? -h * 0.05 : 0, R = water ? w * 0.36 : w * 0.26;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 2; i++) {
      const q = (ph * 0.35 + i / 2) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - q) * 0.45})`;
      ctx.beginPath(); ctx.ellipse(mx, my, R * (0.35 + 0.65 * q), R * (0.35 + 0.65 * q) * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // bubbles from the fish below
    if (p.type !== 'tide' && !p.trap) for (let i = 0; i < 3; i++) {
      const q = (ph * 0.5 + i / 3) % 1, bx = mx + Math.sin(i * 2.3 + ph) * 6 + (i - 1) * 4, by = my - 2 - q * 7;
      ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - q)})`; ctx.beginPath(); ctx.arc(bx, by, 0.8 + 1.2 * q, 0, Math.PI * 2); ctx.fill();
    }
    // a glint sliding across now and then
    const g = (ph * 0.22) % 1;
    if (g < 0.3) { const gx = mx - R + (g / 0.3) * 2 * R, a = Math.sin((g / 0.3) * Math.PI); ctx.fillStyle = `rgba(255,255,255,${0.55 * a})`; ctx.beginPath(); ctx.ellipse(gx, my - R * 0.18, 4, 1.4, -0.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    if (p.trap) {
      const tp = pic(p.trap.id), ready = Date.now() >= p.trap.ready;
      if (ready) { ctx.save(); ctx.globalAlpha = 0.45 + 0.3 * Math.sin(t * 4); ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.ellipse(0, -4, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      if (ok(tp)) { const tw = 34, th = tw * tp.naturalHeight / tp.naturalWidth, bob = Math.sin(t * 2 + p.seed) * 1.2; ctx.drawImage(tp, -tw / 2, -th + 6 + bob, tw, th); }
    }
  }

  // Fish-Gro: on a trap it's ready at once; on the sea (or a pool without a trap) a new pool comes now
  F.fertilize = function (p, kind) {
    const S = st(), f = IP.FERTS[kind], now = Date.now();
    const bad = (msg) => { UI.toast(msg, 'bad'); IP.Audio.play('error'); };
    if (S.pearls < f.d) return bad(`You need ${f.d} Ducats for ${f.name}.`);
    if (p && p.trap) {
      if (now >= p.trap.ready) return bad('That trap is already full of fish.');
      p.trap.ready = now; if (p.trap.escape) p.trap.escape = now + (TRAPS[p.trap.id].escape - TRAPS[p.trap.id].hours) * H;
    } else {
      if (S.pools.length >= F.poolCount()) return bad('All your fishing pools are out already. Use it on a trap, or when a pool is gone.');
      if (!spawnPool()) return bad('There is no room for a new pool.');
      p = S.pools[S.pools.length - 1];
    }
    S.pearls -= f.d;
    G.emit('fx', { c: p.c, r: p.r, text: f.name, color: '#3aa0e0' });
    G.emit('hud'); G.save(); IP.Audio.play('harvest');
  };

  // ---------------- clicking a pool ----------------
  F.describe = function (p) {
    const P = POOL[p.type];
    if (p.trap) {
      const tr = TRAPS[p.trap.id], now = Date.now();
      if (now < p.trap.ready) return `<b>${tr.name}</b><br><small>Ready in ${UI.fmtTime(p.trap.ready - now)}</small>`;
      if (p.trap.escape && now > p.trap.escape) return `<b>${tr.name}</b><br><small>The fish got away – click to take it out</small>`;
      return `<b>${tr.name}</b><br><small>Full of fish – click to collect${p.trap.escape ? ` (they escape in ${UI.fmtTime(p.trap.escape - now)})` : ''}</small>`;
    }
    return `<b>${P.name}</b><br><small>${P.note} – click to fish</small>`;
  };
  F.click = function (p) {
    const S = st(), fs = S.fish;
    if (p.trap) return collectTrap(p);
    if (p.type === 'tide') return spin(p, null, null);
    const gear = fs.gear && have(fs.gear) ? fs.gear : null;
    if (!gear) { UI.toast(`This ${POOL[p.type].name.toLowerCase()} needs a fishing rod or trap. The tide pools (three rocks) are free!`, 'info'); IP.Audio.play('error'); UI.openTackle(); return; }
    if (TRAPS[gear]) {
      const tr = TRAPS[gear], now = Date.now();
      fs.bag[gear]--; if (!fs.bag[gear]) { delete fs.bag[gear]; fs.gear = null; }
      p.trap = { id: gear, at: now, ready: now + tr.hours * H, escape: tr.escape ? now + tr.escape * H : 0 };
      UI.toast(`${tr.name} set! Come back in ${tr.hours} hours.`, 'good'); IP.Audio.play('tick'); G.save(); return;
    }
    const rod = RODS[gear];
    if (!rod.pools.includes(p.type)) { UI.toast(`Your ${rod.name} can't reach this ${POOL[p.type].name.toLowerCase()}. ${POOL[p.type].note}.`, 'info'); IP.Audio.play('error'); return; }
    const bait = fs.bait && have(fs.bait) ? fs.bait : null;
    if (!bait) { UI.toast('You need bait to fish with a rod. Equip some in the Fishing Tackle.', 'info'); IP.Audio.play('error'); UI.openTackle(); return; }
    fs.bag[bait]--; if (!fs.bag[bait]) { delete fs.bag[bait]; fs.bait = null; UI.toast(`That was your last ${BAITS[bait].name}.`, 'info'); }
    spin(p, rod, BAITS[bait]);
  };
  function removePool(p) {
    const S = st(); S.pools = S.pools.filter((q) => q !== p);
    S.poolNext = Date.now() + 10 * 60 * 1000;
  }
  function spin(p, rod, bait) {
    const got = rollOne(p, rod, bait, false), xp = xpOf(got);
    removePool(p); G.emit('hud'); G.save();
    // the catch is handed over only when the wheel stops, so nothing gives it away early
    const reward = () => { give(got, 1); G.addXp(xp); G.event && G.event('fish'); G.emit('hud'); G.save(); G.emit('fx', { c: p.c, r: p.r, text: '+1', icon: got }); };
    // the wheel shows a few other things this pool could have given, with the catch among them
    const opts = [];
    for (let i = 0; i < 40 && opts.length < 7; i++) { const o = rollOne(p, rod, bait, false); if (o !== got && !opts.includes(o)) opts.push(o); }
    while (opts.length < 7) opts.push(rollOne(p, rod, bait, false));
    const at = Math.floor(Math.random() * 8); opts.splice(at, 0, got);
    wheel(opts, at, got, xp, reward);
  }
  function collectTrap(p) {
    const tr = TRAPS[p.trap.id], now = Date.now();
    if (now < p.trap.ready) { UI.toast(`Your ${tr.name} needs ${UI.fmtTime(p.trap.ready - now)} more.`, 'info'); return; }
    removePool(p);
    if (p.trap.escape && now > p.trap.escape) { UI.toast(`Too late – the fish escaped from your ${tr.name}.`, 'bad'); G.save(); return; }
    const n = tr.catch[0] + Math.floor(Math.random() * (tr.catch[1] - tr.catch[0] + 1)), haul = {};
    for (let i = 0; i < n; i++) { const id = rollOne(p, null, null, true); haul[id] = (haul[id] || 0) + 1; }
    let xp = 0; for (const [id, k] of Object.entries(haul)) { give(id, k); xp += xpOf(id) * k; }
    xp = Math.max(1, Math.round(xp / 5)); G.addXp(xp);
    G.event && G.event('fish', n); G.emit('hud'); G.save(); IP.Audio.play('harvest');
    haulBox(tr, haul, n, xp);
  }

  // ---------------- the catch wheel ----------------
  function overlay() {
    let root = $('#fish-root');
    if (!root) { root = el('div', 'confirm-root'); root.id = 'fish-root'; document.body.appendChild(root); }
    root.innerHTML = ''; root.style.display = 'flex';
    return root;
  }
  const close = () => { const r = $('#fish-root'); if (r) { r.style.display = 'none'; r.innerHTML = ''; } };
  function drawIcon(c, id, x, y, s) {
    const f = A.ICON[id]; if (!f) return;
    c.save(); c.translate(x, y); c.scale(s / 32, s / 32); f(c); c.restore();
  }
  function wheel(opts, at, got, xp, reward) {
    const root = overlay(), box = el('div', 'confirmbox fishwheel');
    box.innerHTML = `<h3>Fishing…</h3><div class="fw-wrap"><canvas width="560" height="560"></canvas><div class="fw-pin"></div></div><p class="fw-res">&nbsp;</p><div class="crow"></div>`;
    root.appendChild(box);
    const cv = $('canvas', box), c = cv.getContext('2d'), R = 270, seg = Math.PI * 2 / 8;
    const COLS = ['#fff3d6', '#ffd58a'];
    const paint = (rot) => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 560, 560); c.translate(280, 280);
      c.fillStyle = '#7a4a1f'; c.beginPath(); c.arc(0, 0, R + 8, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 8; i++) {
        const a0 = rot + i * seg - Math.PI / 2 - seg / 2;
        c.fillStyle = COLS[i & 1]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a0 + seg); c.closePath(); c.fill();
        c.strokeStyle = '#b5772f'; c.lineWidth = 3; c.stroke();
        const am = a0 + seg / 2; drawIcon(c, opts[i], Math.cos(am) * R * 0.68, Math.sin(am) * R * 0.68, 78);
      }
      c.fillStyle = '#e2a35c'; c.strokeStyle = '#7a4a1f'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill(); c.stroke();
    };
    // land the catch under the pin at the top, after a few full turns
    const end = Math.PI * 2 * 5 - at * seg + (Math.random() - 0.5) * seg * 0.6, t0 = performance.now(), dur = 2800;
    let lastSeg = -1, done = false;
    const step = (now) => {
      const q = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - q, 3), rot = end * e;
      paint(rot);
      const sg = Math.floor((rot + seg / 2) / seg); if (sg !== lastSeg) { lastSeg = sg; IP.Audio.play('tick'); }
      if (q < 1 && root.contains(box)) requestAnimationFrame(step); else if (!done) { done = true; finish(); }
    };
    const finish = () => {
      reward();
      const r = IP.RES[got], price = r ? r.price : 0;
      $('h3', box).textContent = 'You caught something!';
      $('.fw-res', box).innerHTML = `<b>${nameOf(got)}</b>${price ? ` · worth <span class="cn"><i class="ic-coin"></i>${fmt(price)}</span>` : ''} · +${xp} XP`;
      const b = el('button', 'btn green', 'OK'); b.onclick = () => { IP.Audio.play('click'); close(); };
      $('.crow', box).appendChild(b);
      IP.Audio.play('coin');
      root.onpointerdown = (e) => { if (e.target === root) close(); };
    };
    requestAnimationFrame(step);
  }
  function haulBox(tr, haul, n, xp) {
    const root = overlay(), box = el('div', 'confirmbox fishhaul');
    const rows = Object.entries(haul).sort((a, b) => b[1] - a[1]);
    box.innerHTML = `<button class="cx" title="Close">✕</button><h3>Your ${tr.name} caught ${n} things!</h3><div class="fh-grid"></div><p>+${xp} XP · everything is in your inventory</p><div class="crow"></div>`;
    const g = $('.fh-grid', box);
    for (const [id, k] of rows) {
      const d = el('div', 'fh-it'); const cv = document.createElement('canvas'); cv.width = cv.height = 96; cv.style.width = cv.style.height = '48px';
      drawIcon(cv.getContext('2d'), id, 48, 48, 88); d.appendChild(cv); d.appendChild(el('span', '', '×' + k)); d.title = nameOf(id); g.appendChild(d);
    }
    const b = el('button', 'btn green', 'OK'); b.onclick = () => { IP.Audio.play('click'); close(); }; $('.crow', box).appendChild(b);
    const xb = $('.cx', box), xi = UI.uiImg('x'); if (xi) { xb.textContent = ''; xb.appendChild(xi); } xb.onclick = b.onclick;
    root.appendChild(box);
    root.onpointerdown = (e) => { if (e.target === root) close(); };
  }

  // ---------------- Fishing Tackle window ----------------
  const kindOf = (id) => (RODS[id] ? 'rod' : TRAPS[id] ? 'trap' : 'bait');
  const whereTxt = (id) => (RODS[id] ? { 1: 'Coastal pools', 2: 'Coastal and shallow sea pools', 3: 'Coastal, shallow and deep sea pools' }[RODS[id].pools.length] : TRAPS[id] ? `Any pool · ready in ${TRAPS[id].hours} hours` : '');
  UI.openTackle = function (pickWhat) {
    const S = st(), fs = S.fish;
    if (fs.gear && !have(fs.gear)) fs.gear = null;
    if (fs.bait && !have(fs.bait)) fs.bait = null;
    const root = $('#modal-root'); root.innerHTML = '';
    const m = el('div', 'tackle');
    if (U.ui_tackle) m.style.backgroundImage = `url(${U.ui_tackle})`;
    m.innerHTML = `<div class="tk-title">Fishing Tackle</div><button class="tk-x" title="Close"></button>
      <div class="tk-intro">Choosing the right gear will help you catch more of the fish you want. You can also buy better gear and more bait from the shop!</div>
      <button class="tk-shop">Go to Shop</button>
      <div class="tk-card tk-gear"></div><div class="tk-card tk-bait"></div>
      <button class="tk-sel tk-sel-g">Select Gear</button><button class="tk-sel tk-sel-b">Select Bait</button>`;
    const fill = (box, id, none, label) => {
      box.innerHTML = `<div class="tk-h">${label}</div>`;
      if (!id) { box.appendChild(el('div', 'tk-none', none)); return; }
      const g = gearOf(id); box.appendChild(imgEl(id, 'tk-pic'));
      box.appendChild(el('div', 'tk-name', g.name));
      box.appendChild(el('div', 'tk-sub', RODS[id] ? whereTxt(id) : `You have <b>${fmt(have(id))}</b>${TRAPS[id] ? ' · ' + whereTxt(id) : ''}`));
    };
    fill($('.tk-gear', m), fs.gear, "You don't have any fishing gear equipped.", 'Gear');
    fill($('.tk-bait', m), fs.bait, "You don't have any bait equipped.", 'Bait');
    $('.tk-x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    $('.tk-shop', m).onclick = () => {
      IP.Audio.play('click'); UI.openShop('boost');
    };
    $('.tk-sel-g', m).onclick = () => { IP.Audio.play('click'); picker(m, 'gear'); };
    $('.tk-sel-b', m).onclick = () => { IP.Audio.play('click'); picker(m, 'bait'); };
    root.appendChild(m);
    root.style.display = 'flex';
    UI.modal = 'tackle';
    fit(m);
    IP.Audio.play('open');
    if (pickWhat) picker(m, pickWhat);
  };
  function fit(m) {
    const s = Math.min(1, (window.innerHeight - 30) / 667, (window.innerWidth - 20) / 660);
    m.style.scale = s < 1 ? String(s) : '';
  }
  window.addEventListener('resize', () => { const m = $('#modal-root .tackle'); if (m) fit(m); });
  function picker(m, what) {
    const fs = st().fish, old = $('.tk-pick', m); if (old) old.remove();
    const ids = what === 'gear' ? [...Object.keys(RODS), ...Object.keys(TRAPS)] : Object.keys(BAITS);
    const mine = ids.filter((id) => have(id) > 0);
    const p = el('div', 'tk-pick');
    p.innerHTML = `<div class="tk-ph">${what === 'gear' ? 'Pick your gear' : 'Pick your bait'}<button class="tk-back">Back</button></div><div class="tk-list"></div>`;
    const list = $('.tk-list', p);
    if (!mine.length) list.appendChild(el('div', 'tk-empty', what === 'gear' ? "You don't have any rods or traps yet. Find them in the shop's Boosts tab." : "You don't have any bait yet. Find it in the shop's Boosts tab."));
    for (const id of mine) {
      const g = gearOf(id), on = (what === 'gear' ? fs.gear : fs.bait) === id;
      const b = el('button', 'tk-opt' + (on ? ' on' : ''));
      b.appendChild(imgEl(id));
      b.appendChild(el('div', 'tk-on', `<b>${g.name}</b><small>${RODS[id] ? whereTxt(id) : `×${fmt(have(id))}${TRAPS[id] ? ' · ' + whereTxt(id) : ''}`}</small>`));
      b.title = g.desc;
      b.onclick = () => { IP.Audio.play('click'); if (what === 'gear') fs.gear = id; else fs.bait = id; G.save(); UI.openTackle(); };
      list.appendChild(b);
    }
    if ((what === 'gear' ? fs.gear : fs.bait)) {
      const b = el('button', 'tk-opt none', '<div class="tk-on"><b>Nothing</b><small>Take it off</small></div>');
      b.onclick = () => { IP.Audio.play('click'); if (what === 'gear') fs.gear = null; else fs.bait = null; G.save(); UI.openTackle(); };
      list.appendChild(b);
    }
    $('.tk-back', p).onclick = () => { IP.Audio.play('click'); p.remove(); };
    m.appendChild(p);
  }

  // ---------------- the shop: rods, bait and traps in the Boosts tab ----------------
  function buyMany(id) {
    const g = gearOf(id), S = st(), each = g.d || g.cost, cur = g.d ? 'pearl' : 'coin';
    const max = Math.max(1, Math.min(100, Math.floor((cur === 'pearl' ? S.pearls : S.coins) / each)));
    let root = $('#confirm-root');
    if (!root) { root = el('div', 'confirm-root'); root.id = 'confirm-root'; document.body.appendChild(root); }
    root.innerHTML = '';
    const box = el('div', 'confirmbox sellbox');
    const curIc = `<i class="${cur === 'pearl' ? 'ic-pearl' : 'ic-coin'}"></i>`;
    box.innerHTML = `<button class="cx" title="Close">✕</button><h3>${g.name}</h3><div class="sl-pic"><span class="sl-ic"></span><b class="sl-n"></b></div>
      <div class="sl-row"><button class="sl-arr l" title="One less"></button><input type="range" min="1" max="100" value="${Math.min(10, max)}"><button class="sl-arr r" title="One more"></button></div>
      <p class="sl-for">Buy for <span class="cn">${curIc}<span class="sl-c"></span></span></p><div class="crow"></div>`;
    $('.sl-ic', box).appendChild(imgEl(id, 'sl-gear'));
    const rg = $('input', box);
    const upd = () => { const v = +rg.value; $('.sl-n', box).textContent = '×' + v; $('.sl-c', box).textContent = fmt(v * each); rg.style.setProperty('--p', ((v - 1) / 99) * 100 + '%'); };
    rg.oninput = upd;
    $('.sl-arr.l', box).onclick = () => { rg.value = Math.max(1, +rg.value - 1); upd(); };
    $('.sl-arr.r', box).onclick = () => { rg.value = Math.min(100, +rg.value + 1); upd(); };
    upd();
    const shut = () => { root.style.display = 'none'; root.innerHTML = ''; };
    const yes = el('button', 'btn green', 'Buy'), no = el('button', 'btn orange', 'Cancel');
    yes.onclick = () => {
      const v = +rg.value, total = v * each;
      if (cur === 'pearl') { if (S.pearls < total) { UI.toast('Not enough Ducats!', 'bad'); IP.Audio.play('error'); return; } S.pearls -= total; }
      else if (!G.spend(total)) return;
      S.fish.bag[id] = (S.fish.bag[id] || 0) + v;
      let eq = false;
      if (BAITS[id] && !S.fish.bait) { S.fish.bait = id; eq = true; }
      if (TRAPS[id] && !S.fish.gear) { S.fish.gear = id; eq = true; }
      G.emit('hud'); G.save(); IP.Audio.play('coin'); shut();
      UI.toast(`+${v} ${g.name}. ${eq ? "It's equipped and ready." : 'Pick it in the Fishing Tackle to use it.'}`, 'good');
      UI.refreshModalMoney && UI.refreshModalMoney(); UI.renderShop();
    };
    no.onclick = () => { IP.Audio.play('click'); shut(); };
    { const xb = $('.cx', box), xi = UI.uiImg('x'); if (xi) { xb.textContent = ''; xb.appendChild(xi); } xb.onclick = no.onclick; }
    $('.crow', box).append(yes, no);
    root.appendChild(box);
    root.onpointerdown = (e) => { if (e.target === root) shut(); };
    root.style.display = 'flex';
    IP.Audio.play('open');
  }
  function buyRod(id) {
    const g = RODS[id], S = st();
    if (S.fish.rods[id]) return;
    if (g.d) { if (S.pearls < g.d) { UI.toast('Not enough Ducats!', 'bad'); IP.Audio.play('error'); return; } S.pearls -= g.d; }
    else if (!G.spend(g.cost)) return;
    S.fish.rods[id] = true; S.fish.gear = id;
    G.emit('hud'); G.save(); IP.Audio.play('coin');
    UI.toast(`You bought the ${g.name}! It's equipped – now get some bait.`, 'good');
    UI.refreshModalMoney && UI.refreshModalMoney(); UI.renderShop();
  }
  const prevExtra = UI.shopExtra;
  // fishing gear leads the Boosts tab: bait, then rods, then traps
  UI.shopExtra = function (tab, card) {
    if (prevExtra) prevExtra(tab, card);
    if (tab !== 'boost') return;
    const S = st(), list = [];
    for (const [id, b] of Object.entries(BAITS)) {
      list.push({ grp: 'bait', name: b.name, lvl: 1, img: () => imgEl(id, 'fishimg'), cost: b.d || b.cost, cur: b.d ? 'pearl' : 'coin', desc: b.desc,
        lines: ['Bait · one use each', `You have <b>${fmt(have(id))}</b>`], btn: 'Buy', onBuy: () => buyMany(id) });
    }
    for (const [id, r] of Object.entries(RODS)) {
      const own = !!S.fish.rods[id];
      list.push({ grp: 'rod', name: r.name, lvl: 1, img: () => imgEl(id, 'fishimg'), cost: r.d || r.cost, cur: r.d ? 'pearl' : 'coin', desc: r.desc,
        lines: [whereTxt(id), own ? '<b>You own this rod</b>' : 'Yours to keep'], btn: own ? 'Owned' : 'Buy', disabled: own ? 'You already own this rod' : '', onBuy: () => buyRod(id) });
    }
    for (const [id, tr] of Object.entries(TRAPS)) {
      list.push({ grp: 'rod', name: tr.name, lvl: 1, img: () => imgEl(id, 'fishimg'), cost: tr.d || tr.cost, cur: tr.d ? 'pearl' : 'coin', desc: tr.desc,
        lines: [`Ready in ${tr.hours} h · ${tr.catch[0]}–${tr.catch[1]} catches`, `You have <b>${fmt(have(id))}</b>`], btn: 'Buy', onBuy: () => buyMany(id) });
    }
    for (const o of list.reverse()) card(Object.assign(o, { first: true }));
  };

  // hovering a pool
  const prevDescribe = UI.describe;
  UI.describe = function (pick) { if (pick && pick.type === 'pool') return F.describe(pick.pool); return prevDescribe(pick); };
})(window.IP);
