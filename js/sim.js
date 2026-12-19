// Island Paradise — islander (avatar) and roaming animals
(function (IP) {
  const G = IP.G;
  const SIM = {};
  IP.SIM = SIM;

  const av = { c: 0, r: 0, path: [], action: null, actT: 0, walk: 0, facing: 0, moving: false };
  SIM.avatar = av;
  const SPEED = 3.6; // tiles per second
  const ACT_TIME = 0.5;

  G.avatarTile = () => [Math.round(av.c), Math.round(av.r)];

  SIM.init = function () {
    const S = G.state();
    av.c = S.player.c; av.r = S.player.r;
    // if spawn is blocked, move to nearest passable
    if (!G.passable(Math.round(av.c), Math.round(av.r))) {
      let best = null, bd = 1e9;
      for (let r = 0; r < IP.N; r++) for (let c = 0; c < IP.N; c++) if (G.passable(c, r)) {
        const d = Math.hypot(c - av.c, r - av.r); if (d < bd) { bd = d; best = [c, r]; }
      }
      if (best) { av.c = best[0]; av.r = best[1]; }
    }
  };

  function face(tc, tr) {
    const k = IP.R ? IP.R.cam.rot : 0;
    const p0 = IP.posToWorld(av.c, av.r, k), p1 = IP.posToWorld(tc, tr, k);
    const dx = p1.x - p0.x, dy = p1.y - p0.y;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
    av.facing = (dy < -0.01 ? 2 : 0) + (dx < 0 ? 1 : 0);
  }

  function startAction(a) {
    const N = IP.N;
    // animals move around: aim at where the animal is now
    if (a.uid) {
      const o = G.obj(a.uid);
      if (!o) return false;
      if (IP.ITEMS[o.id].cat === 'animal' && o._pos) { a.c = Math.round(o._pos.c); a.r = Math.round(o._pos.r); o._hold = true; }
    }
    const sc = Math.round(av.c), sr = Math.round(av.r);
    const goals = new Set();
    if (a.type === 'walk') {
      if (G.passable(a.c, a.r)) goals.add(a.r * N + a.c);
    } else {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        const c = a.c + dc, r = a.r + dr;
        if (G.passable(c, r)) goals.add(r * N + c);
      }
      if (!goals.size && G.passable(a.c, a.r)) goals.add(a.r * N + a.c);
    }
    if (!goals.size) return false;
    // already next to it?
    if (a.type !== 'walk' && Math.max(Math.abs(av.c - a.c), Math.abs(av.r - a.r)) <= 1.05) {
      av.path = [];
      return true;
    }
    const path = IP.findPath(sc, sr, goals, (c, r) => G.passable(c, r));
    if (!path) return false;
    av.path = path;
    return true;
  }

  SIM.update = function (dt) {
    // --- avatar ---
    if (av.action && av.acting) {
      av.actT += dt;
      if (av.actT >= ACT_TIME) {
        const a = av.action;
        av.action = null; av.acting = false; av.actT = 0;
        const o = a.uid && G.obj(a.uid); if (o) o._hold = false;
        G.perform(a);
        G.emit('queue');
      }
    } else if (av.path.length) {
      const [tc, tr] = av.path[0];
      const dx = tc - av.c, dy = tr - av.r;
      const d = Math.hypot(dx, dy);
      const step = SPEED * dt;
      face(tc, tr);
      av.moving = true;
      av.walk += dt * 11;
      if (d <= step) {
        av.c = tc; av.r = tr; av.path.shift();
        // path may become blocked by newly placed things
        if (av.path.length && !G.passable(av.path[0][0], av.path[0][1])) {
          if (av.action && !startAction(av.action)) { av.action = null; av.path = []; }
        }
      } else { av.c += dx / d * step; av.r += dy / d * step; }
    } else {
      av.moving = false;
      if (av.action) {
        if (av.action.type === 'walk') { av.action = null; G.emit('queue'); }
        else { face(av.action.c, av.action.r); av.acting = true; av.actT = 0; IP.Audio && IP.Audio.play('swish'); }
      } else if (G.queue.length) {
        const a = G.queue.shift();
        av.action = a;
        if (!startAction(a)) {
          if (a.type === 'plow') { G.pendingPlow.delete(a.r * IP.N + a.c); G.addCoins(IP.ITEMS.plot.cost); }
          if (a.type === 'plant') { G.addCoins(IP.CROPS[a.crop].seed); const o = G.obj(a.uid); if (o) delete o.pendingCrop; }
          G.emit('toast', "Your islander can't reach that spot.", 'bad');
          av.action = null;
        }
        G.emit('queue');
      }
    }
    const S = G.state();
    S.player.c = Math.round(av.c); S.player.r = Math.round(av.r);

    // --- animals ---
    // animals stay on open sand and grass: never on farm plots or blocking objects
    let swimmer = false; // set per animal below: ducks keep to the shallows
    function animalOk(c, r) {
      if (swimmer) return G.shoreWater(c, r) && !G.objAt(c, r);
      if (!IP.inGrid(c, r) || G.tile(c, r) < 2) return false;
      if (G.pendingPlow && G.pendingPlow.has(r * IP.N + c)) return false;
      const blk = G.objAt(c, r);
      return !blk || (IP.ITEMS[blk.id].walk && IP.ITEMS[blk.id].cat !== 'farm' && !IP.ITEMS[blk.id].pen); // fences keep animals in
    }
    function lineOk(c0, r0, c1, r1) {
      const n = Math.ceil(Math.hypot(c1 - c0, r1 - r0) * 24);
      let sc = Math.round(c0), sr = Math.round(r0), pc = sc, pr = sr;
      for (let i = 1; i <= n; i++) {
        const c = Math.round(c0 + (c1 - c0) * i / n), r = Math.round(r0 + (r1 - r0) * i / n);
        if (c === sc && r === sr) continue; // still on the starting tile
        sc = -1;
        if (!animalOk(c, r)) return false;
        // a diagonal step may not slip between two fence pieces that touch at a corner
        if (c !== pc && r !== pr && (!animalOk(pc, r) || !animalOk(c, pr))) return false;
        pc = c; pr = r;
      }
      return true;
    }
    for (const o of S.objs) {
      const it = IP.ITEMS[o.id];
      if (it.cat !== 'animal') continue;
      swimmer = it.zone === 'shore';
      if (!o._pos) { o._pos = { c: o.c, r: o.r }; o._wait = 2 + Math.random() * 10; o._dir = Math.random() < 0.5 ? 1 : -1; o._phase = Math.random() * 6; }
      if (o._hold) { o._moving = false; continue; }
      if (o._tgt) {
        const dx = o._tgt.c - o._pos.c, dy = o._tgt.r - o._pos.r, d = Math.hypot(dx, dy);
        const sp = 0.7 * dt;
        o._moving = true;
        o._phase += dt * 9;
        if (d <= sp) { o._pos.c = o._tgt.c; o._pos.r = o._tgt.r; o._tgt = null; o._wait = 8 + Math.random() * 12; } // rest a good while between strolls
        else if (!animalOk(Math.round(o._pos.c + dx / d * 0.6), Math.round(o._pos.r + dy / d * 0.6)) && animalOk(Math.round(o._pos.c), Math.round(o._pos.r))) {
          o._tgt = null; o._wait = 0.5; // something was built in the way
        } else {
          o._pos.c += dx / d * sp; o._pos.r += dy / d * sp;
          const k = IP.R ? IP.R.cam.rot : 0;
          const a = IP.posToWorld(o._pos.c, o._pos.r, k), b = IP.posToWorld(o._tgt.c, o._tgt.r, k);
          if (Math.abs(b.x - a.x) > 0.5) o._dir = b.x < a.x ? 1 : -1;
        }
      } else {
        o._moving = false;
        o._wait -= dt;
        if (o._wait <= 0 && !animalOk(Math.round(o._pos.c), Math.round(o._pos.r))) {
          // standing on a plot (e.g. one was plowed under it): step to the nearest open tile
          let best = null, bd = 1e9;
          for (let dr = -3; dr <= 3; dr++) for (let dc = -3; dc <= 3; dc++) {
            const c = Math.round(o._pos.c) + dc, r = Math.round(o._pos.r) + dr, d = Math.hypot(dc, dr);
            if (d < bd && animalOk(c, r)) { bd = d; best = { c, r }; }
          }
          if (best) { o._tgt = best; o.c = best.c; o.r = best.r; } else o._wait = 2;
        } else if (o._wait <= 0) {
          // pick a nearby tile around home
          for (let tries = 0; tries < 8; tries++) {
            const c = o.c + Math.round((Math.random() * 2 - 1) * 2), r = o.r + Math.round((Math.random() * 2 - 1) * 2);
            if (animalOk(c, r) && lineOk(o._pos.c, o._pos.r, c, r)) { o._tgt = { c, r }; break; }
          }
          if (!o._tgt) o._wait = 2;
        }
      }
    }
  };
})(window.IP);
