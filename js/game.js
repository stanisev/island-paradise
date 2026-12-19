// Island Paradise — game state, rules, actions
(function (IP) {
  const SAVE_KEY = 'island-paradise-save-v1';
  const G = {};
  IP.G = G;
  const now = () => Date.now();
  const N = IP.N;

  let S = null;            // persistent state
  let grid = null;         // tile types
  let occ = new Map();     // tile key → obj
  let byUid = new Map();
  const listeners = {};
  G.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
  G.emit = (ev, a, b) => { (listeners[ev] || []).forEach((f) => f(a, b)); };

  G.state = () => S;
  G.grid = () => grid;
  const key = (c, r) => r * N + c;
  G.tile = (c, r) => (IP.inGrid(c, r) ? grid[key(c, r)] : 0);
  G.objAt = (c, r) => occ.get(key(c, r));
  G.obj = (uid) => byUid.get(uid);

  let uidCounter = 1;
  const newUid = () => 'o' + (Date.now() % 1e8).toString(36) + (uidCounter++).toString(36);

  function footprint(id, c, r) {
    const it = IP.ITEMS[id];
    const s = (it && it.size) || 1;
    const out = [];
    for (let dr = 0; dr < s; dr++) for (let dc = 0; dc < s; dc++) out.push([c + dc, r + dr]);
    return out;
  }
  G.footprint = footprint;

  let wellOn = false, lightOn = false;
  function reindex() {
    occ = new Map(); byUid = new Map();
    wellOn = S.objs.some((o) => o.id === 'well'); lightOn = S.objs.some((o) => o.id === 'lighthouse');
    for (const o of S.objs) {
      byUid.set(o.uid, o);
      const it = IP.ITEMS[o.id];
      if (it.cat === 'animal') continue; // animals roam, don't occupy
      for (const [c, r] of footprint(o.id, o.c, o.r)) occ.set(key(c, r), o);
    }
  }
  G.reindex = reindex;
  G.hasWell = () => wellOn;
  G.hasLighthouse = () => lightOn;

  function rebuildGrid() {
    grid = IP.buildGrid(IP.EXPANSIONS[S.expand].r, S.expand);
    // finds belong on the beach: when the island grows, the old beach turns to grass, so anything lying there washes back to the sand
    if (S.finds && S.finds.length) {
      const taken = new Set(), sand = [];
      for (const o of S.objs || []) taken.add(key(o.c, o.r));
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (grid[key(c, r)] === 2 && !taken.has(key(c, r))) sand.push([c, r]);
      S.finds = S.finds.filter((f) => {
        if (grid[key(f.c, f.r)] === 2) { taken.add(key(f.c, f.r)); return true; }
        const free = sand.filter(([c, r]) => !S.finds.some((g) => g.c === c && g.r === r));
        if (!free.length) return false;
        [f.c, f.r] = free[Math.floor(Math.random() * free.length)];
        return true;
      });
    }
    G.emit('grid');
  }

  // ---------------- zones / placement ----------------
  function zoneOk(zone, t) {
    if (zone === 'grass') return t === 3;
    if (zone === 'sand') return t === 2;
    if (zone === 'water') return t === 1;
    return t >= 2; // land
  }
  // shallow water: a water tile right next to the beach (ducks paddle there, still in reach of the islander)
  G.shoreWater = (c, r) => {
    if (!IP.inGrid(c, r) || G.tile(c, r) !== 1) return false;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (IP.inGrid(c + dc, r + dr) && G.tile(c + dc, r + dr) >= 2) return true;
    return false;
  };
  const zoneAt = (zone, x, y) => (zone === 'shore' ? G.shoreWater(x, y) : zoneOk(zone, G.tile(x, y)));
  G.canPlace = function (id, c, r, ignoreUid) {
    const it = IP.ITEMS[id];
    for (const [x, y] of footprint(id, c, r)) {
      if (!IP.inGrid(x, y)) return false;
      if (!zoneAt(it.zone, x, y)) return false;
      if (it.cat === 'animal') {
        const b = G.objAt(x, y);
        if (b && (!IP.ITEMS[b.id].walk || IP.ITEMS[b.id].cat === 'farm')) return false;
        if (pendingPlow.has(key(x, y))) return false;
        continue;
      }
      const o = G.objAt(x, y);
      if (o && o.uid !== ignoreUid) return false;
      if (pendingPlow.has(key(x, y))) return false;
      if (S.finds.some((f) => f.c === x && f.r === y)) return false;
      if (it.cat !== 'animal' && !it.walk && G.avatarTile && G.avatarTile()[0] === x && G.avatarTile()[1] === y) return false;
    }
    return true;
  };
  G.passable = function (c, r) {
    if (!IP.inGrid(c, r)) return false;
    if (G.tile(c, r) < 2) return false;
    const o = G.objAt(c, r);
    if (o && !IP.ITEMS[o.id].walk && IP.ITEMS[o.id].cat !== 'tree') return false; // the islander walks between trunks, so back rows of trees stay in reach
    return true;
  };

  // ---------------- economy ----------------
  // animals out on the island count toward the limit; animals kept inside the barn don't
  G.animalCount = () => S.objs.filter((o) => IP.ITEMS[o.id].cat === 'animal' && !IP.ITEMS[o.id].pet).length; // pets don't count
  G.barnCap = () => IP.baseAnimalLimit(S.lvl) + IP.barnAnimalBonus(S.lvl, S.barnLvl);
  G.hasPot = () => S.objs.some((o) => o.id === 'pot');
  // how many cooking pots this island size allows
  G.potLimit = () => (IP.EXPANSIONS[S.expand] && IP.EXPANSIONS[S.expand].pots) || 1;
  G.potCount = () => S.objs.filter((o) => o.id === 'pot').length;

  G.addCoins = function (n) { S.coins = Math.max(0, S.coins + n); G.emit('hud'); };
  G.spend = function (n) {
    if (S.coins < n) { G.emit('toast', 'Not enough coins!', 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
    S.coins -= n; G.emit('hud'); return true;
  };
  G.addXp = function (n) {
    S.xp += n;
    let leveled = false;
    while (S.xp >= IP.xpToNext(S.lvl)) {
      S.xp -= IP.xpToNext(S.lvl);
      S.lvl++;
      S.pearls += 1;
      const bonus = 20 * S.lvl;
      S.coins += bonus;
      leveled = true;
      G.emit('levelup', S.lvl, bonus);
    }
    G.emit('hud');
    return leveled;
  };
  G.addRes = function (res, n) { S.inv[res] = (S.inv[res] || 0) + n; G.emit('inv'); };
  G.invCount = (res) => S.inv[res] || 0;
  // the pantry keeps food for cooking: it can't be sold or sent with orders, and the cookbook uses it before the inventory
  G.pantryCount = (res) => (S.pantry && S.pantry[res]) || 0;
  G.cookCount = (res) => G.invCount(res) + G.pantryCount(res);
  G.toPantry = function (res, n) {
    n = Math.min(n, G.invCount(res)); if (n <= 0) return 0;
    S.pantry = S.pantry || {};
    S.inv[res] -= n; if (!S.inv[res]) delete S.inv[res];
    S.pantry[res] = (S.pantry[res] || 0) + n;
    G.emit('inv'); return n;
  };
  G.fromPantry = function (res, n) {
    n = Math.min(n, G.pantryCount(res)); if (n <= 0) return 0;
    S.pantry[res] -= n; if (!S.pantry[res]) delete S.pantry[res];
    S.inv[res] = (S.inv[res] || 0) + n;
    G.emit('inv'); return n;
  };

  // Market: two "hot" resources rotate every 15 minutes
  G.hotItems = function () {
    const slot = Math.floor(now() / (15 * 60 * 1000));
    const pool = Object.keys(IP.RES).filter((k) => IP.RES[k].kind !== 'dish');
    const rnd = IP.rng(slot * 7919 + 13);
    const a = pool[Math.floor(rnd() * pool.length)];
    let b = a; while (b === a) b = pool[Math.floor(rnd() * pool.length)];
    return { items: [a, b], until: (slot + 1) * 15 * 60 * 1000 };
  };
  // ---- crop stars: every harvest from level 5 counts towards a crop's three stars ----
  G.cropStars = function (id) {
    const n = (S.cropHarv && S.cropHarv[id]) || 0, base = IP.CROP_STAR_BASE[id] || 100;
    const need = Array.isArray(base) ? base : IP.CROP_STAR_MULT.map((m) => base * m);
    const stars = need.filter((x) => n >= x).length;
    return { n, stars, need, next: need[stars] || null };
  };
  // what a crop gives right now, with its stars: per plant, harvest XP and growing time
  G.cropStats = function (id) {
    const c = IP.CROPS[id], st = G.cropStars(id).stars, x = IP.CROP_STAR_STATS && IP.CROP_STAR_STATS[id];
    const star3 = (t) => (t >= 120 ? Math.round(t * IP.CROP_STAR3_SPEED / 60) * 60 : Math.round(t * IP.CROP_STAR3_SPEED));
    if (!x) return { yield: c.yield, xp: c.xp, time: st >= 3 ? star3(c.time) : c.time };
    return { yield: st >= 1 ? x.yield : c.yield, xp: st >= 2 ? x.xp : c.xp, time: st >= 3 ? x.time : c.time };
  };
  G.sellPrice = function (res) {
    const hot = G.hotItems().items.includes(res);
    return Math.round(IP.RES[res].price * (hot ? 1.4 : 1));
  };
  G.sell = function (res, n) {
    n = Math.min(n, G.invCount(res));
    if (n <= 0) return 0;
    const total = G.sellPrice(res) * n;
    S.inv[res] -= n;
    if (!S.inv[res]) delete S.inv[res];
    S.coins += total;
    S.stats.sold = (S.stats.sold || 0) + n;
    G.event('sell', n);
    G.emit('inv'); G.emit('hud');
    IP.Audio && IP.Audio.play('coin');
    return total;
  };

  // ---------------- goals ----------------
  function currentGoal() {
    if (S.goalIdx < IP.GOALS.length) return IP.GOALS[S.goalIdx];
    // endless goals after the tutorial chain
    const k = S.goalIdx - IP.GOALS.length;
    const loop = [
      { text: 'Harvest {n} crops', ev: 'harvest', base: 15 },
      { text: 'Collect from trees {n} times', ev: 'collect_tree', base: 8 },
      { text: 'Collect from animals {n} times', ev: 'collect_animal', base: 8 },
      { text: 'Deliver {n} orders', ev: 'order', base: 3 },
      { text: 'Cook {n} dishes', ev: 'cook', base: 2 },
      { text: 'Sell {n} items', ev: 'sell', base: 40 },
      { text: 'Find {n} beach treasures', ev: 'find', base: 4 },
    ];
    const g = loop[k % loop.length];
    const tier = Math.floor(k / loop.length) + 1;
    const n = Math.round(g.base * (1 + 0.5 * (tier - 1)));
    return { text: g.text.replace('{n}', n), ev: g.ev, n, coins: 40 * n / g.base * 3 * tier | 0, xp: 15 * tier, pearls: tier % 2 === 0 ? 1 : 0 };
  }
  G.currentGoal = currentGoal;
  G.event = function (ev, n = 1) {
    S.stats[ev] = (S.stats[ev] || 0) + n;
    const g = currentGoal();
    if (g.ev === ev) {
      S.goalProg += n;
      if (S.goalProg >= g.n) {
        S.goalIdx++; S.goalProg = 0;
        S.coins += g.coins;
        if (g.pearls) S.pearls += g.pearls;
        G.emit('goal', g);
        G.addXp(g.xp);
      }
      G.emit('goalprog');
    }
  };

  // ---------------- orders ----------------
  function producible() {
    const L = S.lvl;
    const owned = new Set(S.objs.map((o) => o.id));
    const pool = [];
    for (const [id, c] of Object.entries(IP.CROPS)) if (c.lvl <= L) pool.push({ res: id, w: 3 });
    for (const [id, it] of Object.entries(IP.ITEMS)) {
      if (!it.produce) continue;
      const w = owned.has(id) ? 4 : (it.lvl <= L - 1 ? 0.6 : 0);
      if (w > 0) pool.push({ res: it.produce.res, w });
    }
    if (G.hasPot()) for (const r of IP.RECIPES) if (r.lvl <= L) pool.push({ res: r.id, w: 1.2 });
    // merge duplicates
    const m = new Map();
    for (const p of pool) m.set(p.res, Math.max(m.get(p.res) || 0, p.w));
    return [...m.entries()].map(([res, w]) => ({ res, w }));
  }
  function makeOrder() {
    const pool = producible();
    const L = S.lvl;
    const nItems = Math.min(pool.length, 1 + Math.floor(Math.random() * Math.min(3, 1 + Math.floor(L / 3))));
    const items = {};
    for (let i = 0; i < nItems; i++) {
      let tot = 0; const cands = pool.filter((p) => !items[p.res]);
      cands.forEach((p) => (tot += p.w));
      let x = Math.random() * tot, pick = cands[0];
      for (const p of cands) { x -= p.w; if (x <= 0) { pick = p; break; } }
      const kind = IP.RES[pick.res].kind;
      const q = kind === 'crop' ? 2 + Math.floor(Math.random() * (2 + L * 0.8)) :
        kind === 'fruit' ? 2 + Math.floor(Math.random() * (2 + L * 0.4)) :
          kind === 'animal' ? 1 + Math.floor(Math.random() * (1 + L * 0.25)) : 1 + Math.floor(Math.random() * 2);
      items[pick.res] = q;
    }
    let value = 0;
    for (const [r, q] of Object.entries(items)) value += IP.RES[r].price * q;
    const npc = IP.NPCS[Math.floor(Math.random() * IP.NPCS.length)];
    return { id: newUid(), npc: npc.name, items, coins: Math.round(value * 1.6 + 10), xp: Math.round(5 + value * 0.1) };
  }
  G.ensureOrders = function () {
    while (S.orders.length < 3) S.orders.push(makeOrder());
  };
  G.canDeliver = (ord) => Object.entries(ord.items).every(([r, q]) => G.invCount(r) >= q);
  G.deliver = function (id) {
    const i = S.orders.findIndex((o) => o.id === id);
    if (i < 0) return;
    const ord = S.orders[i];
    if (!G.canDeliver(ord)) return;
    for (const [r, q] of Object.entries(ord.items)) { S.inv[r] -= q; if (!S.inv[r]) delete S.inv[r]; }
    S.coins += ord.coins;
    S.orders.splice(i, 1, makeOrder());
    G.emit('toast', `${ord.npc} paid you ${ord.coins} coins!`, 'good');
    IP.Audio && IP.Audio.play('cash');
    G.addXp(ord.xp);
    G.event('order');
    G.emit('inv'); G.emit('hud');
  };
  G.skipOrder = function (id) {
    if (now() < (S.skipReadyAt || 0)) return false;
    const i = S.orders.findIndex((o) => o.id === id);
    if (i < 0) return false;
    S.orders.splice(i, 1, makeOrder());
    S.skipReadyAt = now() + 30000;
    G.emit('inv');
    return true;
  };

  // ---------------- objects ----------------
  function initObj(o) {
    const it = IP.ITEMS[o.id];
    if (it.produce) o.next = now() + it.produce.time * 1000;
    // animals arrive as babies: they grow up over one production time, then start producing
    if (it.cat === 'animal' && it.produce) { o.grownAt = o.next; o.next = o.grownAt + it.produce.time * 1000; }
    if (it.pet) o.grownAt = now() + 24 * 3600 * 1000; // a pet grows up in a day
    if (o.id === 'plot') o.state = 'plowed';
    o.v = Math.floor(Math.random() * 2);
    return o;
  }
  // a new fence piece turns to line up with the fence it is placed next to (unflipped runs along r, flipped along c)
  function fenceFlip(c, r) {
    const at = (dc, dr) => { const n = occ.get(key(c + dc, r + dr)); return n && IP.ITEMS[n.id].pen ? n : null; };
    const cs = [at(1, 0), at(-1, 0)].filter(Boolean), rs = [at(0, 1), at(0, -1)].filter(Boolean);
    if (cs.some((n) => n.flip)) return true; // continues a row along c
    if (rs.some((n) => !n.flip)) return false; // continues a row along r
    return cs.length > 0 && !rs.length; // turns a corner towards its only neighbour
  }
  G.buy = function (id, c, r) {
    const it = IP.ITEMS[id];
    if (it.lvl > S.lvl) return false;
    if (!G.canPlace(id, c, r)) return false;
    if (it.cat === 'animal' && !it.pet && G.animalCount() >= G.barnCap()) {
      G.emit('toast', 'Your barn is full! Upgrade it to keep more animals.', 'bad'); IP.Audio && IP.Audio.play('error'); return false;
    }
    if (id === 'pot' && G.potCount() >= G.potLimit()) {
      G.emit('toast', `Your island has room for ${G.potLimit()} cooking pot${G.potLimit() > 1 ? 's' : ''}. Expand it for more!`, 'bad'); IP.Audio && IP.Audio.play('error'); return false;
    }
    if (it.d) {
      if (S.pearls < it.d) { G.emit('toast', `You need ${it.d} Ducats for the ${it.name}.`, 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
      S.pearls -= it.d; G.emit('hud');
    } else if (!G.spend(it.cost)) return false;
    const o = initObj({ uid: newUid(), id, c, r });
    if (it.pen) o.flip = fenceFlip(c, r);
    S.objs.push(o);
    reindex();
    G.event('buy:' + id);
    if (it.cat === 'decor') { G.event('decor'); G.addXp(it.d ? 25 : Math.max(1, Math.ceil(it.cost / 15))); }
    else G.addXp(it.xp != null ? it.xp : Math.max(1, Math.ceil(it.cost / 25)));
    G.emit('placed', o);
    IP.Audio && IP.Audio.play('place');
    return o;
  };
  G.moveObj = function (uid, c, r) {
    const o = byUid.get(uid);
    if (!o || IP.ITEMS[o.id].cat === 'farm' || !G.canPlace(o.id, c, r, uid)) return false;
    o.c = c; o.r = r;
    delete o._pos;
    reindex();
    G.emit('moved', o);
    IP.Audio && IP.Audio.play('place');
    return true;
  };
  // mirror an object left-right (its other side); the footprint stays the same
  G.flipObj = function (uid) {
    const o = byUid.get(uid);
    if (!o || IP.ITEMS[o.id].cat === 'animal' || IP.ITEMS[o.id].cat === 'farm') return false;
    o.flip = !o.flip;
    G.save();
    IP.Audio && IP.Audio.play('place');
    return true;
  };
  G.refundOf = function (o) {
    const it = IP.ITEMS[o.id];
    if (o.id === 'plot' || o.id === 'barn') return 0;
    if (it.cat === 'animal' || o.id === 'pot') return Math.floor(it.cost * 0.5);
    return Math.floor(it.cost * 0.25);
  };
  G.removeObj = function (uid) {
    const o = byUid.get(uid);
    if (!o || o.id === 'barn') return false;
    const refund = G.refundOf(o);
    S.objs = S.objs.filter((x) => x.uid !== uid);
    cancelActionsFor(uid);
    S.coins += refund;
    reindex();
    G.emit('hud'); G.emit('removed', o);
    IP.Audio && IP.Audio.play('remove');
    return refund;
  };

  // ---------------- timers / status ----------------
  G.cropStatus = function (o) {
    if (!o.crop) return null;
    const crop = IP.CROPS[o.crop.id];
    const t = now();
    const wither = o.crop.ready + Math.max(600, crop.time * 3) * 1000 * (wellOn ? 1.2 : 1); // a stone well keeps crops fresh 20% longer
    if (t >= wither) return { stage: 'withered', left: 0 };
    if (t >= o.crop.ready) return { stage: 2, left: 0, witherIn: wither - t };
    const p = (t - o.crop.at) / (o.crop.ready - o.crop.at);
    return { stage: p < 0.33 ? 0 : 1, left: o.crop.ready - t, p };
  };
  // a tree's look: young for the first half of its first crop, then grown (fruit shows once it is ready)
  G.treeGrown = function (o) {
    if (o.grown) return true;
    const it = IP.ITEMS[o.id];
    if (!it || !it.produce || o.next == null) return false;
    return (now() - (o.next - it.produce.time * 1000)) / (it.produce.time * 1000) >= 0.5;
  };
  // use a fertilizer on one growing crop or one tree: pays its Ducats and brings the harvest closer
  G.fertilize = function (o, kind) {
    const f = IP.FERTS[kind], it = o && IP.ITEMS[o.id]; if (!f || !it) return false;
    const bad = (msg) => { G.emit('toast', msg, 'bad'); IP.Audio && IP.Audio.play('error'); return false; };
    if (f.on === 'fish') return bad(`${f.name} goes on a fishing trap or the sea.`);
    const t = now();
    if (f.on === 'crop') {
      if (o.id !== 'plot' || !o.crop) return bad(`${f.name} goes on a planted crop.`);
      const st = G.cropStatus(o); if (st.stage === 2 || st.stage === 'withered') return bad('That crop is already ready.');
    } else {
      if (it.cat !== 'tree' || !it.produce) return bad('Tree-Gro goes on a tree.');
      if (t >= o.next) return bad('That tree is already ready.');
    }
    if (S.pearls < f.d) return bad(`You need ${f.d} Ducat${f.d > 1 ? 's' : ''} for ${f.name}.`);
    S.pearls -= f.d;
    if (f.on === 'crop') o.crop.ready = Math.max(t, o.crop.ready - f.cut * 1000);
    else o.next = Math.max(t, o.next - f.cut * 1000);
    G.emit('fx', { c: o.c, r: o.r, text: f.name, color: '#5cc040' });
    G.emit('hud'); G.emit('fert', o);
    IP.Audio && IP.Audio.play('plant');
    return true;
  };
  G.isReady = function (o) {
    const it = IP.ITEMS[o.id];
    if (it.produce) return now() >= o.next;
    if (o.id === 'pot') return o.cook && now() >= o.cook.ready;
    return false;
  };

  // ---------------- action queue (the islander walks to do things) ----------------
  const pendingPlow = new Map(); // tile key → action
  G.pendingPlow = pendingPlow;
  G.queue = [];
  const MAXQ = 16;
  function enqueue(a) {
    if (G.queue.length >= MAXQ) { G.emit('toast', 'Your islander is busy! Wait a moment.', 'bad'); return false; }
    a.id = newUid();
    G.queue.push(a);
    G.emit('queue');
    return true;
  }
  function cancelActionsFor(uid) {
    G.queue = G.queue.filter((a) => {
      if (a.uid !== uid) return true;
      if (a.type === 'plant') S.coins += IP.CROPS[a.crop].seed;
      return false;
    });
    G.emit('queue');
  }
  // a job counts as taken from the moment it is queued until the islander has done it, so a quick double click
  // can't queue the same job twice while the islander is already walking over to it
  const doing = () => { const av = IP.SIM && IP.SIM.avatar; return (av && av.action && av.action.type !== 'walk' && av.action) || null; };
  G.queuedFor = (uid) => G.queue.find((a) => a.uid === uid) || (doing() && doing().uid === uid ? doing() : undefined);
  G.cancelAll = function () {
    for (const a of G.queue) {
      if (a.type === 'plow') { S.coins += IP.ITEMS.plot.cost; pendingPlow.delete(key(a.c, a.r)); }
      if (a.type === 'plant') S.coins += IP.CROPS[a.crop].seed;
      if (a.uid) { const o = byUid.get(a.uid); if (o) delete o.pendingCrop; }
    }
    G.queue = [];
    G.emit('queue'); G.emit('hud');
  };

  G.requestPlow = function (c, r) {
    if (!G.canPlace('plot', c, r)) return false;
    if (S.lvl < 1) return false;
    if (!G.spend(IP.ITEMS.plot.cost)) return false;
    const a = { type: 'plow', c, r };
    if (!enqueue(a)) { S.coins += IP.ITEMS.plot.cost; return false; }
    pendingPlow.set(key(c, r), a);
    IP.Audio && IP.Audio.play('tick');
    return true;
  };
  G.requestReplow = function (o) {
    if (G.queuedFor(o.uid)) return false;
    return enqueue({ type: 'replow', uid: o.uid, c: o.c, r: o.r });
  };
  G.requestPlant = function (o, cropId) {
    const crop = IP.CROPS[cropId];
    if (!crop || crop.lvl > S.lvl) return false;
    if (o.crop || o.pendingCrop || o.state !== 'plowed' || G.queuedFor(o.uid)) return false;
    if (!G.spend(crop.seed)) return false;
    o.pendingCrop = cropId;
    if (!enqueue({ type: 'plant', uid: o.uid, c: o.c, r: o.r, crop: cropId })) { S.coins += crop.seed; delete o.pendingCrop; return false; }
    IP.Audio && IP.Audio.play('tick');
    return true;
  };
  G.requestHarvest = function (o) {
    if (G.queuedFor(o.uid)) return false;
    return enqueue({ type: 'harvest', uid: o.uid, c: o.c, r: o.r });
  };
  G.requestCollect = function (o) {
    if (G.queuedFor(o.uid)) return false;
    return enqueue({ type: 'collect', uid: o.uid, c: o.c, r: o.r });
  };
  G.requestFind = function (f) {
    if (G.queue.some((a) => a.type === 'find' && a.fid === f.id) || (doing() && doing().fid === f.id)) return false;
    return enqueue({ type: 'find', fid: f.id, c: f.c, r: f.r });
  };
  G.requestWalk = function (c, r) {
    // walking replaces any queued plain walks
    G.queue = G.queue.filter((a) => a.type !== 'walk');
    return enqueue({ type: 'walk', c, r });
  };

  // Called by the avatar when it reaches an action target
  G.perform = function (a) {
    const fx = (c, r, text, icon, color) => G.emit('fx', { c, r, text, icon, color });
    switch (a.type) {
      case 'plow': {
        pendingPlow.delete(key(a.c, a.r));
        if (!G.canPlace('plot', a.c, a.r)) { S.coins += IP.ITEMS.plot.cost; G.emit('hud'); return; }
        const o = initObj({ uid: newUid(), id: 'plot', c: a.c, r: a.r });
        S.objs.push(o); reindex();
        G.event('plow'); G.addXp(1);
        fx(a.c, a.r, '+1', 'xp');
        IP.Audio && IP.Audio.play('dig');
        break;
      }
      case 'replow': {
        const o = byUid.get(a.uid); if (!o) return;
        o.state = 'plowed';
        G.event('plow'); G.addXp(1);
        fx(a.c, a.r, '+1', 'xp');
        IP.Audio && IP.Audio.play('dig');
        break;
      }
      case 'plant': {
        const o = byUid.get(a.uid); if (!o) return;
        delete o.pendingCrop;
        const crop = IP.CROPS[a.crop];
        if (o.crop || o.state !== 'plowed') { S.coins += crop.seed; G.emit('hud'); return; }
        const t = now();
        o.crop = { id: a.crop, at: t, ready: t + G.cropStats(a.crop).time * 1000 };
        const px = crop.plantXp || 1;
        G.event('plant'); G.addXp(px);
        fx(a.c, a.r, '+' + px, 'xp');
        IP.Audio && IP.Audio.play('plant');
        break;
      }
      case 'harvest': {
        const o = byUid.get(a.uid); if (!o || !o.crop) return;
        const st = G.cropStatus(o);
        if (st.stage === 'withered') {
          o.crop = null; o.state = 'fallow';
          fx(a.c, a.r, 'Cleared', null, '#7a5a2a');
          IP.Audio && IP.Audio.play('dig');
        } else if (st.stage === 2) {
          const crop = IP.CROPS[o.crop.id], cid = o.crop.id;
          // a stone well on the island: 1 in 4 harvests gives 1 or 2 extra
          const cs = G.cropStats(cid), n = cs.yield + (!crop.fixed && wellOn && Math.random() < 0.25 ? 1 + (Math.random() < 0.5 ? 1 : 0) : 0);
          G.addRes(o.crop.id, n);
          fx(a.c, a.r, '+' + n, o.crop.id);
          o.crop = null; o.state = 'fallow';
          G.event('harvest');
          G.addXp(cs.xp);
          if (S.lvl >= IP.CROP_STAR_LVL) { // crop stars: a chance of an excellent crop worth bonus coins, and progress to the next star
            const id = cid;
            const before = G.cropStars(id);
            if (before.stars && Math.random() < IP.CROP_EXCELLENT[before.stars]) {
              const b = IP.cropBonus(id); S.coins += b; G.emit('hud');
              setTimeout(() => fx(a.c, a.r, `Excellent! +${b}`, 'coin', '#f2b01e'), 350);
            }
            S.cropHarv = S.cropHarv || {}; S.cropHarv[id] = before.n + 1;
            const after = G.cropStars(id);
            if (after.stars > before.stars) {
              G.emit('toast', `${crop.name} earned its ${['1st', '2nd', '3rd'][after.stars - 1]} star! ${after.stars === 3 ? 'It now grows faster, and' : 'More'} excellent crops are on the way.`, 'good');
              setTimeout(() => fx(a.c, a.r, '★'.repeat(after.stars), null, '#ffd23f'), 700);
              IP.Audio && IP.Audio.play('levelup');
            }
          }
          IP.Audio && IP.Audio.play('harvest');
        }
        break;
      }
      case 'collect': {
        const o = byUid.get(a.uid); if (!o) return;
        const it = IP.ITEMS[o.id];
        if (o.id === 'pot') {
          if (!o.cook || now() < o.cook.ready) return;
          const rec = IP.RECIPES.find((r) => r.id === o.cook.rid) || { id: o.cook.rid, xp: 5 }; // a dish since taken out of the cookbook still comes out
          G.addRes(rec.id, 1);
          fx(a.c, a.r, '+1', rec.id);
          o.cook = null;
          G.addXp(rec.xp);
          IP.Audio && IP.Audio.play('harvest');
          return;
        }
        if (!it.produce || now() < o.next) return;
        G.addRes(it.produce.res, it.produce.n);
        fx(a.c, a.r, '+' + it.produce.n, it.produce.res);
        o.next = now() + it.produce.time * 1000;
        o.grown = true; // trees show their mature look after the first harvest
        if (it.cat === 'animal') o.axp = (o.axp || 0) + 1;
        G.event(it.cat === 'animal' ? 'collect_animal' : 'collect_tree');
        G.addXp(it.produce.xp);
        IP.Audio && IP.Audio.play(it.cat === 'animal' ? 'moo:' + o.id : 'harvest');
        break;
      }
      case 'find': {
        const i = S.finds.findIndex((f) => f.id === a.fid); if (i < 0) return;
        const f = S.finds[i];
        S.finds.splice(i, 1);
        let msg;
        if (f.kind === 'shell') { const n = 5 + Math.floor(Math.random() * 8); S.coins += n; fx(f.c, f.r, '+' + n, 'coin'); msg = null; }
        else if (f.kind === 'star') { const n = 4 + Math.floor(Math.random() * 5); fx(f.c, f.r, '+' + n, 'xp'); G.addXp(n); }
        else if (f.kind === 'bottle') {
          if (Math.random() < 0.4) { S.pearls += 1; fx(f.c, f.r, '+1', 'pearl'); msg = 'A message in a bottle! It held a Ducat.'; }
          else { const n = 25 + Math.floor(Math.random() * 16); S.coins += n; fx(f.c, f.r, '+' + n, 'coin'); msg = 'A message in a bottle! Someone sent you coins.'; }
        } else if (f.kind === 'boot' || f.kind === 'can') {
          const n = 1 + Math.floor(Math.random() * 3); S.coins += n; G.addXp(2); fx(f.c, f.r, '+' + n, 'coin');
          msg = f.kind === 'boot' ? 'An old boot! You tidy up the beach.' : 'An empty tin can. The beach is cleaner now.';
        } else if (f.kind === 'shipbottle') {
          const n = 45 + Math.floor(Math.random() * 30); S.coins += n; G.addXp(6); fx(f.c, f.r, '+' + n, 'coin'); msg = `A ship in a bottle! A collector paid ${n} coins.`;
        } else if (f.kind.startsWith('mat_')) {
          const mk = f.kind.slice(4), mat = IP.MATS[mk];
          G.addMat(mk, 1); G.addXp(3); fx(f.c, f.r, '+1', f.kind);
          msg = G.barnNext() ? `You found ${mat.name.toLowerCase()} for your barn! (${G.matCount(mk)}/${G.barnNext().need})` : `You found ${mat.name.toLowerCase()}!`;
        } else if (f.kind === 'gem') {
          S.pearls += 1; const n = 20 + Math.floor(Math.random() * 20); S.coins += n; fx(f.c, f.r, '+1', 'pearl'); msg = `A sparkling gem! Worth a Ducat and ${n} coins.`;
        } else { const n = 80 + Math.floor(Math.random() * 70); S.coins += n; S.pearls += 1; fx(f.c, f.r, '+' + n, 'coin'); msg = `Treasure! ${n} coins and a Ducat.`; }
        if (msg) G.emit('toast', msg, 'good');
        G.event('find');
        IP.Audio && IP.Audio.play('coin');
        G.emit('hud');
        break;
      }
    }
  };

  // ---------------- cooking ----------------
  G.knows = (rec) => !rec.learn || (S.learned || []).includes(rec.id);
  G.canCook = (rec) => rec.lvl <= S.lvl && G.knows(rec) && Object.entries(rec.needs).every(([r, q]) => G.cookCount(r) >= q);
  G.learnRecipe = function (rid) {
    const rec = IP.RECIPES.find((r) => r.id === rid);
    if (!rec || G.knows(rec) || rec.lvl > S.lvl || !G.spend(rec.learn)) return false;
    (S.learned = S.learned || []).push(rid);
    G.emit('inv'); IP.Audio && IP.Audio.play('coin');
    return true;
  };
  G.recipeStars = (rid) => IP.RECIPE_STARS.filter((n) => ((S.cooked || {})[rid] || 0) >= n).length;
  G.cook = function (potUid, rid) {
    const pot = byUid.get(potUid);
    const rec = IP.RECIPES.find((r) => r.id === rid);
    if (!pot || pot.cook || !rec || !G.canCook(rec)) return false;
    for (const [r, q] of Object.entries(rec.needs)) {
      const p = Math.min(q, G.pantryCount(r));
      if (p) { S.pantry[r] -= p; if (!S.pantry[r]) delete S.pantry[r]; }
      if (q > p) { S.inv[r] -= q - p; if (!S.inv[r]) delete S.inv[r]; }
    }
    pot.cook = { rid, at: now(), ready: now() + rec.time * 1000 };
    S.cooked = S.cooked || {}; S.cooked[rid] = (S.cooked[rid] || 0) + 1;
    G.event('cook');
    G.emit('inv');
    IP.Audio && IP.Audio.play('plant');
    return true;
  };

  // ---------------- pearls: rush ----------------
  G.rushCost = function (o) {
    let left = 0;
    if (o.crop) left = o.crop.ready - now();
    else if (o.cook) left = o.cook.ready - now();
    else if (o.next) left = o.next - now();
    if (o.grownAt && o.grownAt > now()) left = Math.max(left, o.grownAt - now()); // a baby: grow it up too
    if (left <= 0) return 0;
    return left > 30 * 60 * 1000 ? 2 : 1;
  };
  G.rush = function (o) {
    const cost = G.rushCost(o);
    if (!cost) return false;
    if (S.pearls < cost) { G.emit('toast', 'Not enough Ducats. Level up or comb the beach to find more!', 'bad'); return false; }
    S.pearls -= cost;
    const t = now();
    if (o.crop) { o.crop.ready = t; o.crop.at = Math.min(o.crop.at, t - 1); }
    else if (o.cook) o.cook.ready = t;
    else if (o.next) o.next = t;
    if (o.grownAt && o.grownAt > t) o.grownAt = t; // babies grow up at once
    G.emit('hud');
    IP.Audio && IP.Audio.play('sparkle');
    return true;
  };

  // ---------------- expansion & barn ----------------
  // with coins from the island's level, or with Ducats at any level
  G.expand = function (ducats) {
    const nx = IP.EXPANSIONS[S.expand + 1];
    if (!nx) return false;
    if (ducats) {
      if (S.pearls < nx.pearls) { G.emit('toast', 'Not enough Ducats!', 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
      S.pearls -= nx.pearls; G.emit('hud');
    } else {
      if (S.lvl < nx.lvl) { G.emit('toast', `Reach level ${nx.lvl} to expand with coins.`, 'bad'); return false; }
      if (!G.spend(nx.cost)) return false;
    }
    const before = grid;
    S.expand++;
    rebuildGrid();
    reindex();
    // a little wild greenery on the newly revealed land
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const k = key(c, r);
      if (before[k] >= 2 || grid[k] < 2 || occ.has(k)) continue;
      const x = Math.random();
      let id = null;
      if (grid[k] === 3) id = x < 0.095 ? 'fern' : x < 0.11 ? 'marigolds' : null;
      else id = x < 0.05 ? 'palm' : x < 0.07 ? 'fern' : null;
      if (id && G.canPlace(id, c, r)) { const o = initObj({ uid: newUid(), id, c, r }); if (id === 'palm') o.grown = true; S.objs.push(o); occ.set(k, o); byUid.set(o.uid, o); }
    }
    reindex();
    G.event('expand');
    G.addXp(10 + S.expand * 5);
    G.emit('toast', `Welcome to ${nx.name}! Your island grew.`, 'good');
    IP.Audio && IP.Audio.play('levelup');
    return true;
  };
  // ---------------- barn: storing animals, names, animal XP, hearts, materials, upgrades ----------------
  const isAnimal = (o) => o && IP.ITEMS[o.id] && IP.ITEMS[o.id].cat === 'animal';
  // 'baby' until grown up, then 'grown' while producing, 'ready' when there is something to collect
  G.animalStage = (o) => {
    if (o.frozenGrow != null ? o.frozenGrow > 0 : o.grownAt && now() < o.grownAt) return 'baby';
    return o.frozen == null && G.isReady(o) ? 'ready' : 'grown';
  };
  G.animalName = (o) => (o.name && o.name.trim()) || IP.ITEMS[o.id].name;
  G.animalLevel = (o) => 1 + Math.floor((o.axp || 0) / 10); // a star level every 10 harvests
  G.animalXpFrac = (o) => ((o.axp || 0) % 10) / 10;
  // time left until the next harvest; frozen while the animal is inside the barn
  G.animalLeft = (o) => (o.frozen != null ? o.frozen : Math.max(0, o.next - now()));
  // hearts: full when looked after, one fades for every two missed harvests (frozen inside the barn)
  G.animalHearts = function (o) {
    if (o.frozen != null) return o.hearts == null ? 3 : o.hearts;
    if (!IP.ITEMS[o.id].produce) return 3; // pets are always happy
    const T = IP.ITEMS[o.id].produce.time * 1000, over = now() - o.next;
    return over <= 0 ? 3 : Math.max(1, 3 - Math.floor(over / (2 * T)));
  };
  G.storedAnimals = () => S.barnStore;
  G.barnSort = (list) => list.slice().sort((a, b) => (a.axp || 0) - (b.axp || 0) || G.animalName(a).localeCompare(G.animalName(b)));
  G.storeAnimal = function (uid) {
    const o = byUid.get(uid);
    if (!isAnimal(o)) return false;
    if (IP.ITEMS[o.id].pet) { G.emit('toast', 'Pets stay out with you, and they don\'t count toward your animal limit.', 'info'); return false; }
    if (G.isReady(o)) { G.emit('toast', `${G.animalName(o)} is ready to collect. Collect first, then move it into the barn.`, 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
    cancelActionsFor(uid);
    S.objs = S.objs.filter((x) => x.uid !== uid);
    o.hearts = G.animalHearts(o);
    o.frozen = Math.max(0, o.next - now());
    if (o.grownAt) o.frozenGrow = Math.max(0, o.grownAt - now());
    delete o._moving; delete o._hold;
    S.barnStore.push(o);
    reindex();
    G.event('barn_in');
    G.emit('hud'); G.emit('barn');
    IP.Audio && IP.Audio.play('place');
    G.save();
    return true;
  };
  // a free tile for an animal near the barn, spiralling outward
  function spotNear(id, c0, r0) {
    for (let d = 1; d < 30; d++) for (let dr = -d; dr <= d; dr++) for (let dc = -d; dc <= d; dc++) {
      if (Math.max(Math.abs(dc), Math.abs(dr)) !== d) continue;
      const c = c0 + dc, r = r0 + dr;
      if (G.canPlace(id, c, r) && !S.objs.some((o) => isAnimal(o) && Math.round(o.c) === c && Math.round(o.r) === r)) return [c, r];
    }
    return null;
  }
  G.releaseAnimal = function (uid) {
    const i = S.barnStore.findIndex((o) => o.uid === uid); if (i < 0) return false;
    if (G.animalCount() >= G.barnCap()) { G.emit('toast', `No room outside: ${G.animalCount()}/${G.barnCap()} animals. Upgrade the barn or level up for more.`, 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
    const o = S.barnStore[i], barn = S.objs.find((x) => x.id === 'barn');
    const spot = spotNear(o.id, barn ? barn.c + 1 : N / 2, barn ? barn.r + 2 : N / 2);
    if (!spot) { G.emit('toast', `There's no free ${IP.ITEMS[o.id].zone === 'grass' ? 'grass' : 'land'} for ${G.animalName(o)}.`, 'bad'); return false; }
    S.barnStore.splice(i, 1);
    // the clock carries on from where it stopped (animals can't go in while ready, so their hearts are full)
    o.next = now() + o.frozen;
    if (o.frozenGrow != null) o.grownAt = now() + o.frozenGrow;
    delete o.frozen; delete o.hearts; delete o.frozenGrow;
    o.c = spot[0]; o.r = spot[1];
    S.objs.push(o);
    reindex();
    G.emit('hud'); G.emit('barn');
    IP.Audio && IP.Audio.play('place');
    G.save();
    return true;
  };
  G.renameAnimal = function (uid, name) {
    const o = byUid.get(uid) || S.barnStore.find((x) => x.uid === uid);
    if (!o) return false;
    name = String(name || '').replace(/[^\p{L}\p{N} '\-]/gu, '').slice(0, IP.ANIMAL_NAME_MAX).trim();
    if (name) o.name = name; else delete o.name;
    return true;
  };
  G.matCount = (m) => S.mats[m] || 0;
  G.addMat = function (m, n) { S.mats[m] = (S.mats[m] || 0) + n; G.emit('barn'); };
  G.buyMat = function (m, n = 1) {
    const cost = IP.MATS[m].ducats * n;
    if (S.pearls < cost) { G.emit('toast', `You need ${cost} Ducats for that.`, 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
    S.pearls -= cost; G.addMat(m, n);
    G.emit('hud'); IP.Audio && IP.Audio.play('coin'); G.save();
    return true;
  };
  G.barnNext = () => IP.BARN[S.barnLvl]; // undefined at the top level
  G.canUpgradeBarn = () => { const nx = G.barnNext(); return !!nx && Object.keys(IP.MATS).every((m) => G.matCount(m) >= nx.need); };
  G.upgradeBarn = function () {
    const nx = G.barnNext();
    if (!nx) return false;
    if (!G.canUpgradeBarn()) { G.emit('toast', 'You still need more materials.', 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
    for (const m of Object.keys(IP.MATS)) S.mats[m] -= nx.need;
    S.barnLvl++;
    const barn = S.objs.find((o) => o.id === 'barn'); if (barn) barn.lvl = S.barnLvl;
    G.event('barn');
    G.addXp(15 * S.barnLvl);
    G.emit('toast', `Barn upgraded to ${nx.name}! Room for 2 more animals outside.`, 'good');
    G.emit('hud'); G.emit('barn');
    IP.Audio && IP.Audio.play('levelup');
    G.save();
    return true;
  };

  // ---------------- beach finds ----------------
  function spawnFind() {
    const sand = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (grid[key(c, r)] === 2 && !occ.has(key(c, r))) sand.push([c, r]);
    if (!sand.length) return;
    const [c, r] = sand[Math.floor(Math.random() * sand.length)];
    if (S.finds.some((f) => f.c === c && f.r === r)) return;
    const x = Math.random();
    // what washes up: common shells and starfish, junk (boot, tin can), bottles, and rare ship bottles, gems and chests
    // barn materials wash up now and then (only while the barn can still be upgraded)
    const TABLE = [['shell', 36], ['boot', 14], ['can', 14], ['bottle', 18], ['shipbottle', 8], ['gem', 5], ['chest', 4], ['mat', G.barnNext() ? 7 : 0]];
    let roll = x * TABLE.reduce((a, b) => a + b[1], 0), kind = 'shell';
    for (const [k, w] of TABLE) { if (roll < w) { kind = k; break; } roll -= w; }
    if (kind === 'mat') { const ms = Object.keys(IP.MATS); kind = 'mat_' + ms[Math.floor(Math.random() * ms.length)]; }
    S.finds.push({ id: newUid(), c, r, kind });
  }

  // ---------------- tick ----------------
  // ---------------- pirates ----------------
  // About once a day the pirate ship may raid (timing in IP.PIRATES), from level 5, and never while a Tiki Lighthouse stands. A raid takes up to 1,000 coins and leaves the pirates on the beach for a while.
  G.raid = null;
  function pirateCheck(t) {
    const P = IP.PIRATES, gap = () => (P.gapH[0] + Math.random() * (P.gapH[1] - P.gapH[0])) * 3600e3;
    if (!S.raidAfter) S.raidAfter = t + gap(); // a fresh island (or an old save) gets a day's grace
    if (t < S.raidAfter) return;
    if (!S.pirateNext || S.pirateNext < t - 3600e3 || S.pirateNext > t + P.every[1] * 60e3) S.pirateNext = t + P.every[0] * 60e3;
    if (t < S.pirateNext) return;
    S.pirateNext = t + (P.every[0] + Math.random() * (P.every[1] - P.every[0])) * 60e3;
    if (S.lvl < P.lvl || lightOn || S.coins <= 0 || G.raid || Math.random() >= P.chance) return;
    S.raidAfter = t + gap();
    G.pirateRaid();
  }
  G.pirateRaid = function () {
    const P = IP.PIRATES, lost = Math.min(P.steal, Math.floor(S.coins));
    S.coins -= lost;
    // the pirates land on a free beach tile, as near the islander as possible
    const [pc, pr] = G.avatarTile ? G.avatarTile() : [S.player.c, S.player.r];
    let best = null;
    for (let r = 0; r < IP.N; r++) for (let c = 0; c < IP.N; c++) {
      if (G.tile(c, r) !== 2 || G.objAt(c, r) || G.tile(c - 1, r) < 2 || G.tile(c + 1, r) < 2) continue;
      const d = Math.hypot(c - pc, r - pr) + Math.random() * 3;
      if (!best || d < best.d) best = { c, r, d };
    }
    G.raid = best ? { c: best.c, r: best.r, until: now() + P.stay * 1000, lost } : { lost, until: now() };
    G.emit('hud'); G.save();
    G.emit('pirates', lost);
  };
  G.tick = function () {
    const t = now();
    if (S) pirateCheck(t);
    if (S && IP.FISHING) IP.FISHING.tick(t);
    if (G.raid && t > G.raid.until) G.raid = null;
    if (S.finds.length < 3 && t >= S.nextFind) {
      spawnFind();
      S.nextFind = t + (40 + Math.random() * 50) * 1000;
    }
  };

  // ---------------- save / load ----------------
  G.save = function () {
    if (!S) return;
    try {
      const data = JSON.parse(JSON.stringify(S, (k, v) => (k.startsWith('_') ? undefined : v)));
      data.savedAt = now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) { /* storage full or blocked */ }
  };
  // Starts a fresh island in place. (Reloading the page used to re-save the old island on unload,
  // and reloads can be blocked when the game is embedded, so the reset never stuck.)
  G.reset = function () {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked */ }
    G.queue.length = 0; pendingPlow.clear();
    newGame();
    G.isNew = true; G.offlineSeconds = 0;
    G.save();
    G.emit('reset');
  };

  function nearestFree(id, c0, r0, used) {
    let best = null, bd = 1e9;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (used && footprint(id, c, r).some(([x, y]) => used.has(key(x, y)))) continue;
      if (!G.canPlace(id, c, r)) continue;
      const d = Math.hypot(c - c0, r - r0);
      if (d < bd) { bd = d; best = [c, r]; }
    }
    return best;
  }

  // ---- wardrobe: buy an item (coins, or Ducats where it has d) and wear the look ----
  G.ownsLook = (sec, it) => IP.LOOK.free(it) || !!(S.owned && S.owned[sec + ':' + it.id]);
  G.buyLook = function (sec, it) {
    if (G.ownsLook(sec, it)) return true;
    if (it.d) { if (S.pearls < it.d) { G.emit('toast', 'Not enough Ducats', 'bad'); return false; } S.pearls -= it.d; }
    else { if (S.coins < it.cost) { G.emit('toast', 'Not enough coins', 'bad'); return false; } S.coins -= it.cost; }
    S.owned = S.owned || {}; S.owned[sec + ':' + it.id] = 1; G.emit('hud'); G.save && G.save(); return true;
  };
  G.setLook = function (look) { S.look = IP.LOOK.fix(look); G.emit('hud'); G.save && G.save(); };

  // ---- the island's name, shown on the top bar ----
  G.islandName = () => (S.islandName || '').trim() || 'My Island';
  G.renameIsland = function (name) {
    S.islandName = String(name || '').replace(/[^\p{L}\p{N} '\-!.&]/gu, '').replace(/\s+/g, ' ').slice(0, IP.ISLAND_NAME_MAX).trim();
    G.save();
  };

  function newGame() {
    S = {
      v: 1, coins: 250, pearls: 5, xp: 0, lvl: 1, expand: 0, barnLvl: 1, barnStore: [], mats: {}, learned: [], cooked: {},
      objs: [], inv: { raspberry: 2 }, orders: [], goalIdx: 0, goalProg: 0, stats: {},
      finds: [], nextFind: now() + 15000, player: { c: N / 2, r: N / 2 + 1 }, gridN: N,
      look: Object.assign({}, IP.LOOK.DEFAULT.m), owned: {},
      settings: { music: true, sfx: true }, created: now(),
    };
    rebuildGrid();
    reindex();
    const C = N / 2;
    const t = now();
    const add = (id, c, r, extra) => {
      const p = nearestFree(id, c, r);
      if (!p) return null;
      const o = initObj({ uid: newUid(), id, c: p[0], r: p[1], ...extra });
      S.objs.push(o); reindex();
      return o;
    };
    add('barn', C - 3, C - 3, { lvl: 1 });
    const p1 = add('palm', C - 4, C + 1); if (p1) { p1.next = t - 1000; p1.v = 0; p1.grown = true; }
    const p2 = add('palm', C + 1, C - 4); if (p2) { p2.next = t + 60000; p2.v = 1; p2.grown = true; }
    add('boat_shelter', C + 4, C - 2);
    add('campfire', C + 3, C + 3);
    add('rose_pot', C - 2, C + 2);
    add('umbrella', C + 1, C + 5);
    // farm plots
    const plots = [[C, C], [C + 1, C], [C, C + 1], [C + 1, C + 1], [C + 2, C], [C + 2, C + 1]];
    plots.forEach(([c, r], i) => {
      if (!G.canPlace('plot', c, r)) return;
      const o = initObj({ uid: newUid(), id: 'plot', c, r });
      if (i < 2) o.crop = { id: 'raspberry', at: t - 60000, ready: t - 1000 };
      else if (i < 4) o.crop = { id: 'raspberry', at: t, ready: t + 30000 };
      else o.state = 'fallow';
      S.objs.push(o); reindex();
    });
    const ch = add('chicken', C - 1, C + 1); if (ch) ch.next = t + 20000;
    S.player = { c: C - 1, r: C + 2 };
    G.ensureOrders();
  }

  G.init = function () {
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        S = JSON.parse(raw);
        S.finds = (S.finds || []).filter((f) => f.kind !== 'star'); // starfish were retired for the painted finds
        S.stats = S.stats || {}; S.inv = S.inv || {}; S.pantry = S.pantry || {}; S.orders = S.orders || [];
        S.barnStore = S.barnStore || []; S.mats = S.mats || {};
        // recipes learned so far: older saves already knew every recipe up to their level
        if (!S.learned) S.learned = IP.RECIPES.filter((r) => !r.learn || r.lvl <= S.lvl).map((r) => r.id);
        S.cooked = S.cooked || {};
        for (const o of S.objs || []) {
          // sugarcane moved from the fields to the trees, replacing the bamboo grove: planted cane is harvested on load
          if (o.crop && !IP.CROPS[o.crop.id]) { S.inv[o.crop.id] = (S.inv[o.crop.id] || 0) + 2; o.crop = null; o.state = 'plowed'; }
          if (o.id === 'bamboo') { o.id = 'sugarcane_grove'; o.next = Date.now() + IP.ITEMS.sugarcane_grove.produce.time * 1000; }
        }
        // the rowboat became the shipwreck; the iron stove, teddy bear, sandcastle and water urn were retired (their price is refunded)
        const RETIRED = { stove: 140, teddy: 75, sandcastle: 35, water_urn: 90 };
        for (const o of S.objs || []) { if (o.id === 'rowboat') o.id = 'shipwreck'; if (RETIRED[o.id]) S.coins += RETIRED[o.id]; }
        for (const k of Object.keys(S.inv || {})) if (k === 'rowboat') { S.inv.shipwreck = (S.inv.shipwreck || 0) + S.inv[k]; delete S.inv[k]; } else if (RETIRED[k]) { S.coins += RETIRED[k] * S.inv[k]; delete S.inv[k]; }
        for (const o of S.objs || []) if (o.id === 'hibiscus') o.id = 'rose_pot'; else if (o.id === 'bamboo_fence') o.id = 'wood_fence'; // the hibiscus became the painted potted roses
        S.settings = S.settings || { music: true, sfx: true };
        S.look = IP.LOOK.fix(IP.LOOK.upgrade(S.look)); S.owned = S.owned || {}; // the old four-colour look becomes a full wardrobe look
        // the map grew from 56 to 72 tiles a side: move everything over so the island stays in the middle
        if ((S.gridN || 56) !== N) {
          const d = (N - (S.gridN || 56)) / 2;
          for (const o of S.objs || []) { o.c += d; o.r += d; }
          for (const f of S.finds || []) { f.c += d; f.r += d; }
          if (S.player) { S.player.c += d; S.player.r += d; }
          S.gridN = N;
        }
        rebuildGrid(); reindex();
        // remove anything that is no longer valid
        S.objs = S.objs.filter((o) => IP.ITEMS[o.id]);
        S.objs.forEach((o) => delete o.pendingCrop);
        reindex();
        // the island's shape may have changed since this save: move anything left in the water back onto land
        for (const o of S.objs.slice()) {
          const it = IP.ITEMS[o.id];
          if (footprint(o.id, o.c, o.r).every(([x, y]) => IP.inGrid(x, y) && zoneAt(it.zone, x, y))) continue;
          S.objs.splice(S.objs.indexOf(o), 1); reindex();
          const p = nearestFree(o.id, o.c, o.r);
          if (p) { o.c = p[0]; o.r = p[1]; S.objs.push(o); }
          reindex();
        }
        G.ensureOrders();
        G.offlineSeconds = S.savedAt ? Math.max(0, (now() - S.savedAt) / 1000) : 0;
        return;
      } catch (e) { console.warn('Bad save, starting new game', e); }
    }
    newGame();
    G.isNew = true;
  };
})(window.IP);
