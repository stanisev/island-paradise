// Island Paradise — the monkey friend: bought once in the shop, fed Mystic Bananas, and sent off to harvest crops
// (and replant them), trees and animals, and to pick up salvage on the beach. Each job eats one Mystic Banana.
// State lives in S.monkey = { c, r, on, opts }, the bananas in S.bananas; both are saved with the island.
(function (IP) {
  const G = IP.G, M = {};
  IP.MONKEY = M;
  const SPEED = 2.8, ACT = 0.9; // tiles a second; seconds a job takes
  const m = { c: 0, r: 0, path: [], job: null, act: 0, walk: 0, dirX: 1, up: false, moving: false, idle: 2, hopT: 0, done: 0 };
  M.state = m;
  const S = () => G.state();
  M.owned = () => !!(S() && S().monkey);
  M.bananas = () => (S() && S().bananas) || 0;
  M.working = () => M.owned() && !!S().monkey.on;
  M.hungry = () => M.owned() && M.bananas() <= 0;
  M.name = () => (M.owned() && S().monkey.name) || 'Monkey';
  M.rename = (n) => { if (!M.owned()) return; n = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 16); S().monkey.name = n || undefined; G.save(); };
  M.OPTS = [['crops', 'Harvest Crops'], ['replant', 'Replant Crops'], ['trees', 'Harvest Trees'], ['animals', 'Harvest Animals'], ['salvage', 'Collect Salvage']];

  // ---- buying ----
  M.buy = function (pc, pr) { // pc, pr: where the player put him down
    const st = S(), it = IP.ITEMS.monkey;
    if (st.monkey) { G.emit('toast', 'You already have a monkey. One is plenty of help!', 'info'); return false; }
    if (st.lvl < it.lvl) return false;
    if (!G.spend(it.cost)) return false;
    const [c, r] = pc != null && G.passable(pc, pr) ? [pc, pr] : spotNear(...G.avatarTile());
    st.monkey = { c, r, on: false, opts: { crops: true, replant: true, trees: true, animals: true, salvage: true } };
    if (!st.monkeyGift) { st.monkeyGift = 1; st.bananas = (st.bananas || 0) + IP.MONKEY_GIFT; } // a first bunch to try him out with
    m.c = c; m.r = r; m.path = []; m.job = null;
    G.addXp(it.xp);
    G.event('buy:monkey');
    G.emit('hud'); G.emit('monkey', 'new'); G.save();
    IP.Audio && IP.Audio.play('place');
    return true;
  };
  M.buyBananas = function (i) {
    const st = S(), [n, d] = IP.BANANA_PACKS[i];
    if (st.pearls < d) { G.emit('toast', `You need ${d} Ducats for ${n.toLocaleString()} Mystic Bananas.`, 'bad'); IP.Audio && IP.Audio.play('error'); return false; }
    st.pearls -= d; st.bananas = (st.bananas || 0) + n;
    G.emit('hud'); G.emit('monkey', 'fed'); G.save();
    IP.Audio && IP.Audio.play('coin');
    return true;
  };
  M.set = function (opts, on) {
    const mk = S().monkey; if (!mk) return;
    mk.opts = Object.assign({}, opts); mk.on = !!on;
    if (!on) { m.job = null; m.path = []; }
    G.emit('monkey', on ? 'start' : 'stop'); G.save();
  };

  function spotNear(c0, r0) {
    let best = [c0, r0], bd = 1e9;
    for (let dr = -4; dr <= 4; dr++) for (let dc = -4; dc <= 4; dc++) {
      const c = c0 + dc, r = r0 + dr, d = Math.hypot(dc, dr) + (dc === 0 && dr === 0 ? 5 : 0);
      if (G.passable(c, r) && d < bd) { bd = d; best = [c, r]; }
    }
    return best;
  }
  M.init = function () {
    const mk = S().monkey; if (!mk) return;
    if (!G.passable(mk.c, mk.r)) [mk.c, mk.r] = spotNear(mk.c, mk.r);
    m.c = mk.c; m.r = mk.r; m.path = []; m.job = null; m.act = 0;
  };

  // ---- finding work: the nearest ready thing the islander isn't already doing ----
  const taken = (uid) => G.queuedFor(uid);
  function nextJob() {
    const st = S(), o = st.monkey.opts, list = [];
    for (const ob of st.objs) {
      const it = IP.ITEMS[ob.id];
      if (ob.id === 'plot') {
        if (!ob.crop || taken(ob.uid)) continue;
        const cs = G.cropStatus(ob);
        if (o.crops && cs && cs.stage === 2) list.push({ type: 'harvest', uid: ob.uid, c: ob.c, r: ob.r });
      } else if (it.produce && G.isReady(ob) && !taken(ob.uid)) {
        if ((it.cat === 'tree' && o.trees) || (it.cat === 'animal' && o.animals)) {
          const p = it.cat === 'animal' && ob._pos ? { c: Math.round(ob._pos.c), r: Math.round(ob._pos.r) } : ob;
          list.push({ type: 'collect', uid: ob.uid, c: p.c, r: p.r });
        }
      }
    }
    if (o.salvage) for (const f of st.finds) if (!G.queue.some((a) => a.fid === f.id) && !(IP.SIM.avatar.action && IP.SIM.avatar.action.fid === f.id)) list.push({ type: 'find', fid: f.id, c: f.c, r: f.r });
    let best = null, bd = 1e9;
    for (const j of list) { const d = Math.hypot(j.c - m.c, j.r - m.r); if (d < bd) { bd = d; best = j; } }
    return best;
  }
  M.hasWork = () => M.owned() && !!nextJob();
  M.claims = (uid) => !!(m.job && m.job.uid === uid);
  M.claimsFind = (fid) => !!(m.job && m.job.fid === fid);

  function pathTo(j) {
    const N = IP.N, goals = new Set();
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dc && !dr && j.type !== 'find') continue;
      const c = j.c + dc, r = j.r + dr; if (G.passable(c, r)) goals.add(r * N + c);
    }
    if (!goals.size) return null;
    if (Math.max(Math.abs(m.c - j.c), Math.abs(m.r - j.r)) <= 1.05) return [];
    return IP.findPath(Math.round(m.c), Math.round(m.r), goals, (c, r) => G.passable(c, r));
  }
  function still(j) { // is the job still there to do?
    if (j.type === 'find') return S().finds.some((f) => f.id === j.fid);
    const o = G.obj(j.uid); if (!o || taken(o.uid)) return false;
    if (j.type === 'harvest') { const cs = G.cropStatus(o); return !!(cs && cs.stage === 2); }
    if (j.type === 'replant') return o.state === 'fallow' && !o.crop;
    return G.isReady(o);
  }
  function faceTo(c, r) {
    const k = IP.R ? IP.R.cam.rot : 0, a = IP.posToWorld(m.c, m.r, k), b = IP.posToWorld(c, r, k);
    if (Math.abs(b.x - a.x) > 0.01) m.dirX = b.x > a.x ? 1 : -1;
    if (Math.abs(b.y - a.y) > 0.01) m.up = b.y < a.y;
  }
  function eat() { const st = S(); st.bananas = Math.max(0, (st.bananas || 0) - 1); G.emit('hud'); }
  function doJob(j) {
    const st = S();
    if (!still(j)) return;
    if (j.type === 'replant') {
      const o = G.obj(j.uid), crop = IP.CROPS[j.crop];
      if (!crop || !G.spend(crop.seed)) return;
      eat();
      const t = Date.now();
      o.state = 'plowed'; o.crop = { id: j.crop, at: t, ready: t + crop.time * 1000 };
      G.event('plant'); G.addXp(1);
      G.emit('fx', { c: o.c, r: o.r, text: 'Replanted', icon: null, color: '#fff6c2' });
      IP.Audio && IP.Audio.play('plant');
      return;
    }
    const crop = j.type === 'harvest' && G.obj(j.uid).crop.id;
    eat();
    G.perform(j);
    // replanting is its own job (and its own banana), straight after the harvest
    if (crop && st.monkey.opts.replant && M.bananas() > 0) m.next = { type: 'replant', uid: j.uid, c: j.c, r: j.r, crop };
  }

  // ---- every frame ----
  M.update = function (dt) {
    const st = S(); if (!st || !st.monkey) return;
    const mk = st.monkey;
    m.t = (m.t || 0) + dt;
    if (m.job && m.acting) {
      m.act += dt;
      if (m.act >= ACT) { const j = m.job; m.job = null; m.acting = false; m.act = 0; doJob(j); m.done++; }
    } else if (m.path.length) {
      const [tc, tr] = m.path[0], dx = tc - m.c, dy = tr - m.r, d = Math.hypot(dx, dy), step = SPEED * dt;
      faceTo(tc, tr); m.moving = true; m.walk += dt * 10;
      if (d <= step) {
        m.c = tc; m.r = tr; m.path.shift();
        if (m.path.length && !G.passable(m.path[0][0], m.path[0][1])) { const p = m.job ? pathTo(m.job) : null; m.path = p || []; if (!p) m.job = null; }
      } else { m.c += dx / d * step; m.r += dy / d * step; }
    } else {
      m.moving = false;
      if (m.job) {
        if (!still(m.job)) m.job = null;
        else { faceTo(m.job.c, m.job.r); m.acting = true; m.act = 0; IP.Audio && IP.Audio.play('swish'); }
      } else if (mk.on && !M.hungry()) {
        let j = m.next && still(m.next) ? m.next : null; m.next = null;
        if (!j) j = nextJob();
        if (j) {
          if (j.type === 'collect') { const o = G.obj(j.uid); if (o && o._pos) { j.c = Math.round(o._pos.c); j.r = Math.round(o._pos.r); } }
          const p = pathTo(j);
          if (p) { m.job = j; m.path = p; if (j.uid) { const o = G.obj(j.uid); if (o && IP.ITEMS[o.id].cat === 'animal') o._hold = true; } }
        } else idleHop(dt);
      } else {
        if (mk.on && M.hungry()) { mk.on = false; G.emit('monkey', 'hungry'); G.save(); }
        idleHop(dt);
      }
    }
    // animals he's on his way to wait for him
    for (const o of st.objs) if (o._hold && IP.ITEMS[o.id].cat === 'animal' && !G.queuedFor(o.uid) && !M.claims(o.uid)) o._hold = false;
    mk.c = Math.round(m.c); mk.r = Math.round(m.r);
  };
  // when there's nothing to do he potters about nearby
  function idleHop(dt) {
    m.idle -= dt;
    if (m.idle > 0) return;
    m.idle = 2.5 + Math.random() * 4;
    for (let i = 0; i < 6; i++) {
      const c = Math.round(m.c) + Math.round((Math.random() * 2 - 1) * 2), r = Math.round(m.r) + Math.round((Math.random() * 2 - 1) * 2);
      if (G.passable(c, r) && (c !== Math.round(m.c) || r !== Math.round(m.r))) { const p = IP.findPath(Math.round(m.c), Math.round(m.r), new Set([r * IP.N + c]), (a, b) => G.passable(a, b)); if (p && p.length <= 4) { m.path = p; return; } }
    }
  }
  M.status = () => (!M.owned() ? '' : M.hungry() ? 'Hungry' : M.working() ? 'Working' : 'Idle');
})(window.IP);

// ---- the painted monkey (References/monkey.png → img/monkey_front, monkey_back, monkey_sad, monkey_bubble) ----
// Each painting is laid on a fine mesh and skinned to a small skeleton (head, two limb pairs, a two-part tail, chest),
// so the limbs really swing, the tail waves with follow-through and the chest breathes, instead of the whole picture bobbing.
(function (IP) {
  const M = IP.MONKEY, U = IP.ASSET_URLS || {};
  const ld = (k) => { if (!U[k]) return null; const i = new Image(); i.src = U[k]; return i; };
  const ok = (i) => i && i.complete && i.naturalWidth;
  const PIC = { front: ld('monkey_front'), back: ld('monkey_back'), sad: ld('monkey_sad'), bubble: ld('monkey_bubble') };
  const K = 0.17; // the pictures are cut at twice the old size so the mesh stays sharp when zoomed in
  M.K = K;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // a bone: pivot p, a soft box [x0,x1,y0,y1] it owns (feather f), and a ramp [from,to] along v (or u with ru) that
  // makes the far end move more, like a limb or tail hanging off its joint. All in shares of the picture.
  const RIG = {
    front: { foot: [0.55, 0.97], bones: {
      tail: { p: [0.42, 0.34], box: [-0.1, 0.47, -0.1, 0.33], f: 0.04, rv: [0.34, 0.02] },
      tail2: { p: [0.27, 0.47], box: [-0.1, 0.26, 0.38, 0.76], f: 0.05, ru: [0.26, 0.02] },
      head: { p: [0.57, 0.62], box: [0.11, 1.1, 0.14, 0.6], f: 0.05, not: ['tail'] },
      chest: { p: [0.52, 0.9], box: [0.2, 0.86, 0.52, 0.86], f: 0.08 },
      limbL: { p: [0.33, 0.64], box: [-0.1, 0.49, 0.64, 1.1], f: 0.07, rv: [0.64, 0.98] },
      limbR: { p: [0.66, 0.64], box: [0.51, 1.1, 0.64, 1.1], f: 0.07, rv: [0.64, 0.98] } } },
    back: { foot: [0.5, 0.97], bones: {
      tail: { p: [0.5, 0.34], box: [-0.1, 0.63, -0.1, 0.31], f: 0.04, rv: [0.33, 0.02] },
      tail2: { p: [0.32, 0.5], box: [-0.1, 0.27, 0.36, 0.78], f: 0.05, ru: [0.27, 0.0] },
      head: { p: [0.6, 0.6], box: [0.3, 1.1, 0.18, 0.58], f: 0.05, not: ['tail'] },
      chest: { p: [0.55, 0.9], box: [0.3, 0.9, 0.45, 0.8], f: 0.08 },
      limbL: { p: [0.35, 0.68], box: [-0.1, 0.5, 0.7, 1.1], f: 0.04, rv: [0.68, 0.98] },
      limbR: { p: [0.63, 0.66], box: [0.52, 1.1, 0.68, 1.1], f: 0.04, rv: [0.66, 0.98] } } },
    sad: { foot: [0.6, 0.97], bones: {
      tail: { p: [0.4, 0.36], box: [-0.1, 0.44, -0.1, 0.35], f: 0.04, rv: [0.36, 0.02] },
      tail2: { p: [0.3, 0.5], box: [-0.1, 0.27, 0.4, 0.8], f: 0.05, ru: [0.27, 0.0] },
      hand: { p: [0.45, 0.42], box: [0.36, 0.6, 0.08, 0.34], f: 0.04 },
      head: { p: [0.62, 0.66], box: [0.3, 1.1, 0.14, 0.66], f: 0.05, not: ['tail', 'hand'] },
      chest: { p: [0.55, 0.92], box: [0.3, 0.9, 0.55, 0.86], f: 0.08 },
      limbL: { p: [0.42, 0.7], box: [-0.1, 0.57, 0.7, 1.1], f: 0.04, rv: [0.7, 0.98] },
      limbR: { p: [0.72, 0.68], box: [0.59, 1.1, 0.68, 1.1], f: 0.04, rv: [0.68, 0.98] } } },
  };
  const COLS = 10, ROWS = 14;
  // per painting: the mesh, each vertex's weight for each bone, and the triangles that hold any paint
  function build(kind) {
    const im = PIC[kind], rig = RIG[kind], W = im.naturalWidth, H = im.naturalHeight;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
    let alpha = null; try { alpha = cx.getImageData(0, 0, W, H).data; } catch (e) { /* drawn whole if the pixels can't be read */ }
    const names = Object.keys(rig.bones), vu = [], vv = [], wt = [];
    const raw = (b, u, v) => {
      const [x0, x1, y0, y1] = b.box, f = b.f;
      let w = sm(x0 - f, x0 + f, u) * (1 - sm(x1 - f, x1 + f, u)) * sm(y0 - f, y0 + f, v) * (1 - sm(y1 - f, y1 + f, v));
      if (b.rv) w *= 0.25 + 0.75 * sm(b.rv[0], b.rv[1], v);
      if (b.ru) w *= 0.25 + 0.75 * sm(b.ru[0], b.ru[1], u);
      return w;
    };
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) {
      const u = i / COLS, v = j / ROWS; vu.push(u); vv.push(v);
      wt.push(names.map((n) => { const b = rig.bones[n]; let w = raw(b, u, v); for (const o of b.not || []) w *= 1 - Math.min(1, raw(rig.bones[o], u, v) * 2); return w; }));
    }
    const tris = [], filled = (i, j) => {
      if (!alpha) return true;
      const xa = Math.floor(i / COLS * W), xb = Math.ceil((i + 1) / COLS * W), ya = Math.floor(j / ROWS * H), yb = Math.ceil((j + 1) / ROWS * H);
      for (let y = Math.max(0, ya - 1); y < Math.min(H, yb + 1); y += 2) for (let x = Math.max(0, xa - 1); x < Math.min(W, xb + 1); x += 2) if (alpha[(y * W + x) * 4 + 3] > 8) return true;
      return false;
    };
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      if (!filled(i, j)) continue;
      const a = j * (COLS + 1) + i, b = a + 1, c = a + COLS + 1, d = c + 1;
      tris.push([a, b, c], [b, d, c]);
    }
    return { im, W, H, names, vu, vv, wt, tris, foot: rig.foot, bones: rig.bones, dx: new Float32Array(vu.length), dy: new Float32Array(vu.length) };
  }
  const MESH = {};
  const mesh = (kind) => MESH[kind] || (ok(PIC[kind]) ? (MESH[kind] = build(kind)) : null);
  // draw one source triangle onto its bent place, nudged out a hair so the seams never show
  function tri(ctx, im, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2) {
    const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3, E = 0.9;
    const pu = (x, y) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x + dx / l * E, y + dy / l * E]; };
    const [a0, b0] = pu(u0, v0), [a1, b1] = pu(u1, v1), [a2, b2] = pu(u2, v2);
    ctx.save(); ctx.beginPath(); ctx.moveTo(a0, b0); ctx.lineTo(a1, b1); ctx.lineTo(a2, b2); ctx.closePath(); ctx.clip();
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / den, c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / den;
    const b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / den, d = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / den;
    ctx.transform(a, b, c, d, u0 - a * x0 - c * y0, v0 - b * x0 - d * y0);
    ctx.drawImage(im, 0, 0);
    ctx.restore();
  }
  // pose: bone name → {a: turn, sx, sy: stretch, x, y: shift (shares of the picture)}
  function drawRig(ctx, kind, pose) {
    const ms = mesh(kind); if (!ms) return false;
    const { im, W, H, names, vu, vv, wt, tris, foot, bones, dx, dy } = ms, w = W * K, h = H * K;
    // bent on a small software canvas (hundreds of clips there are cheap), then put on the game in one draw
    const P = Math.round(W * 0.25), oc = ms.oc || (ms.oc = document.createElement('canvas')), ox = ms.ox || (ms.ox = oc.getContext('2d', { willReadFrequently: true }));
    const now = performance.now();
    if (ms.at && now - ms.at < 33 && oc.width === W + 2 * P) { ctx.drawImage(oc, (-foot[0] * W - P) * K, (-foot[1] * H - P) * K, oc.width * K, oc.height * K); return true; } // bent at most 30 times a second
    ms.at = now;
    const T = names.map((n) => {
      const q = pose[n] || {}, b = bones[n], a = q.a || 0;
      return { px: b.p[0], py: b.p[1] * (H / W), cs: Math.cos(a), sn: Math.sin(a), sx: q.sx || 1, sy: q.sy || 1, x: q.x || 0, y: (q.y || 0) * (H / W) };
    });
    const ar = H / W;
    for (let k = 0; k < vu.length; k++) {
      // in units of the picture's width so turning keeps its shape
      const u = vu[k], v = vv[k] * ar, ws = wt[k];
      let ox = 0, oy = 0;
      for (let n = 0; n < T.length; n++) {
        const wgt = ws[n]; if (wgt < 0.002) continue;
        const t = T[n], rx = (u - t.px) * t.sx, ry = (v - t.py) * t.sy;
        ox += wgt * (t.px + rx * t.cs - ry * t.sn + t.x - u);
        oy += wgt * (t.py + rx * t.sn + ry * t.cs + t.y - v);
      }
      dx[k] = (u + ox - foot[0]) * w; dy[k] = ((v + oy) / ar - foot[1]) * h;
    }
    if (oc.width !== W + 2 * P) { oc.width = W + 2 * P; oc.height = H + 2 * P; }
    ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, oc.width, oc.height);
    const s1 = 1 / K;
    ox.setTransform(1, 0, 0, 1, P, P);
    for (const [a, b, c] of tris) tri(ox, im, vu[a] * W, vv[a] * H, vu[b] * W, vv[b] * H, vu[c] * W, vv[c] * H, dx[a] * s1 + foot[0] * W, dy[a] * s1 + foot[1] * H, dx[b] * s1 + foot[0] * W, dy[b] * s1 + foot[1] * H, dx[c] * s1 + foot[0] * W, dy[c] * s1 + foot[1] * H);
    ctx.drawImage(oc, (-foot[0] * W - P) * K, (-foot[1] * H - P) * K, oc.width * K, oc.height * K);
    return true;
  }
  // ---- the moves ----
  const pos = (x) => Math.max(0, x);
  function walkPose(ph, back) {
    const s = Math.sin(ph), c = Math.cos(ph), s2 = Math.sin(ph * 2 + 0.7);
    return { // diagonal pairs swing opposite each other; the foot coming forward lifts off the ground
      limbL: { a: s * 0.15, x: -s * 0.035, y: -pos(c) * 0.05 }, limbR: { a: -s * 0.15, x: s * 0.035, y: -pos(-c) * 0.05 },
      head: { a: s2 * 0.035, y: s2 * 0.01 }, chest: { sy: 1 + s2 * 0.02 },
      tail: { a: Math.sin(ph - 1.1) * (back ? 0.2 : 0.26) }, tail2: { a: Math.sin(ph - 0.5) * 0.12 } };
  }
  function workPose(a, t) { // two quick grabs per job: reach out, pull in, glance down at what he picked
    const g = a / 0.9 * Math.PI * 4, grab = pos(Math.sin(g)), other = pos(Math.sin(g + Math.PI));
    return { limbR: { a: -0.42 * grab, x: 0.03 * grab, y: -0.06 * grab }, limbL: { a: 0.3 * other, y: -0.04 * other },
      head: { a: 0.1 + Math.sin(g) * 0.05, y: 0.015 }, chest: { sy: 0.97 + Math.sin(g * 2) * 0.02 },
      tail: { a: Math.sin(t * 9) * 0.32 }, tail2: { a: Math.sin(t * 9 + 0.9) * 0.14 } };
  }
  function idlePose(t) {
    const br = Math.sin(t * 2.3), look = sm(0.75, 0.95, Math.sin(t * 0.41)) - sm(0.75, 0.95, -Math.sin(t * 0.41 + 1));
    return { chest: { sx: 1 + br * 0.012, sy: 1 + br * 0.03 }, head: { a: Math.sin(t * 0.8) * 0.04 + look * 0.14, y: br * 0.006 },
      tail: { a: Math.sin(t * 1.3) * 0.2 }, tail2: { a: Math.sin(t * 1.3 + 0.8) * 0.09 },
      limbL: { a: Math.sin(t * 0.7) * 0.025 }, limbR: { a: -Math.sin(t * 0.7) * 0.025 } };
  }
  function sadPose(t) { // head down, rubbing his head now and then, tail limp
    const rub = sm(-0.2, 0.3, Math.sin(t * 1.3)), sigh = Math.sin(t * 1.1);
    return { hand: { x: Math.sin(t * 15) * 0.014 * rub, y: Math.cos(t * 15) * 0.008 * rub, a: Math.sin(t * 15) * 0.05 * rub },
      head: { a: 0.04 + Math.sin(t * 0.9) * 0.045, y: 0.01 + sigh * 0.006 }, chest: { sy: 1 + sigh * 0.025 },
      tail: { a: Math.sin(t * 0.8) * 0.1 }, tail2: { a: Math.sin(t * 0.8 + 0.6) * 0.05 } };
  }
  let lastT = 0, face = 1, fallback = null;
  // drawn at his ground point; t in seconds
  M.draw = function (ctx, t) {
    const m = M.state, hungry = M.hungry(), dt = Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
    const kind = hungry && !m.moving && !m.acting ? 'sad' : m.moving && m.up ? 'back' : 'front';
      face = kind === 'back' ? -m.dirX : m.dirX; // turns straight round, no in-between
    let y = 0, rot = 0, sx = 1, sy = 1, pose;
    if (m.moving) {
      const h = Math.abs(Math.sin(m.walk)); // a little bounce on every step, squashing as the feet land
      y = -h * 2.6; rot = 0.05 + Math.sin(m.walk) * 0.025; sy = 1 - (1 - h) * 0.045; sx = 1 + (1 - h) * 0.025;
      pose = walkPose(m.walk, kind === 'back');
    } else if (m.acting) { const g = m.act / 0.9 * Math.PI * 4; y = 0.6; sy = 0.97 + Math.sin(g * 2) * 0.012; rot = Math.sin(g) * 0.03; pose = workPose(m.act, t); }
    else if (kind === 'sad') pose = sadPose(t);
    else pose = idlePose(t);
    ctx.save();
    const sh = 1 - Math.min(1, -y / 8) * 0.3;
    ctx.fillStyle = 'rgba(40,60,20,0.22)'; ctx.beginPath(); ctx.ellipse(0, 1, 12 * sh, 4.6 * sh, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, y); ctx.scale(face * sx, sy); ctx.rotate(rot);
    if (!drawRig(ctx, kind, pose)) { ctx.fillStyle = '#b8642a'; ctx.beginPath(); ctx.ellipse(0, -14, 9, 12, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    if (m.acting) { // leaves and sparkles flying off the job
      for (let i = 0; i < 4; i++) {
        const p = (m.act * 1.6 + i / 4) % 1, ang = i * 1.7 + 0.6;
        ctx.globalAlpha = 1 - p; ctx.fillStyle = i % 2 ? '#7fcf3a' : '#fff4b0';
        ctx.beginPath(); ctx.ellipse(Math.cos(ang) * 16 * p + m.dirX * 10, -18 - p * 16 + Math.sin(ang) * 4, 2.6, 1.6, ang, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // the banana bubble when he's out of Mystic Bananas (click it to buy more)
    M.bubbleAt = null;
    if (hungry && ok(PIC.bubble)) {
      const b = PIC.bubble, bw = b.naturalWidth * 0.21, bh = bw * b.naturalHeight / b.naturalWidth, bob = Math.sin(t * 3) * 2;
      const bx = 6, by = -M.height() - 8 + bob;
      ctx.drawImage(b, bx - bw * 0.3, by - bh, bw, bh);
      M.bubbleAt = [bx - bw * 0.3, by - bh, bw, bh];
    }
  };
  // the see-through monkey that follows the mouse while you choose his spot
  M.drawGhost = function (ctx, t) { ctx.save(); ctx.fillStyle = 'rgba(40,60,20,0.22)'; ctx.beginPath(); ctx.ellipse(0, 1, 12, 4.6, 0, 0, 7); ctx.fill(); drawRig(ctx, 'front', idlePose(t)); ctx.restore(); };
  M.height = () => { const im = PIC.front; return ok(im) ? im.naturalHeight * K : 36; };
})(window.IP);
