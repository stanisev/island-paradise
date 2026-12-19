// Island Paradise — boot, game loop and input
(function (IP) {
  const G = IP.G, R = IP.R, UI = IP.UI, SIM = IP.SIM;
  let canvas;

  function boot() {
    // painted sun spinner while the pictures decode (at least a moment, at most 4 s)
    // the intro plays while the pictures decode (at most 6 s), then fades into the island
    const pics = Object.values(IP.ASSET_URLS || {}).map((u) => { const im = new Image(); im.src = u; return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); });
    UI.playIntro(Promise.race([Promise.all(pics), new Promise((r) => setTimeout(r, 6000))]));
    G.init();
    canvas = document.getElementById('game');
    SIM.init(); IP.MONKEY.init();
    R.init(canvas);
    UI.init();
    UI.welcome(G.isNew, G.offlineSeconds || 0);
    bindInput();
    window.addEventListener('resize', () => R.resize());
    setInterval(() => G.save(), 5000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });
    window.addEventListener('beforeunload', () => G.save());
    G.on('reset', () => {
      const av = SIM.avatar; av.path = []; av.action = null; av.acting = false;
      SIM.init(); IP.MONKEY.init();
      UI.setTool('hand'); UI.closeModal && UI.closeModal();
      R.centerOn(av.c, av.r);
      G.emit('hud'); G.emit('inv'); G.emit('queue'); UI.renderGoal && UI.renderGoal();
      UI.welcome(true, 0);
    });
    let last = performance.now(), tipT = 0;
    // frame counter, toggled with Shift+6 and remembered between visits
    const fpsEl = document.createElement('div');
    fpsEl.id = 'fps';
    fpsEl.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9000;padding:3px 8px;border-radius:8px;background:rgba(40,24,10,0.72);color:#fff6c2;font:bold 13px Treatmill, sans-serif;pointer-events:none;display:none';
    document.body.appendChild(fpsEl);
    let fpsOn = false, fpsN = 0, fpsT = performance.now();
    try { fpsOn = localStorage.getItem('ip_fps') === '1'; } catch (e) {}
    fpsEl.style.display = fpsOn ? 'block' : 'none';
    IP.toggleFps = () => { fpsOn = !fpsOn; fpsEl.style.display = fpsOn ? 'block' : 'none'; fpsN = 0; fpsT = performance.now(); try { localStorage.setItem('ip_fps', fpsOn ? '1' : '0'); } catch (e) {} };
    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000); last = t;
      G.tick();
      SIM.update(dt);
      IP.MONKEY.update(dt);
      R.frame(t);
      placeFlipBtn();
      placeSeedBag();
      placeShovel();
      placeToolCursor();
      if (t - tipT > 250) { tipT = t; refreshTooltip(); }
      if (fpsOn) { fpsN++; if (t - fpsT >= 500) { fpsEl.textContent = Math.round(fpsN * 1000 / (t - fpsT)) + ' FPS'; fpsN = 0; fpsT = t; } }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    // expose for debugging
    window.IslandParadise = IP;
  }

  // ---------------- flip button (Move tool: hover an object to flip it to its other side) ----------------
  let flipTarget = null;
  const flipBtn = () => document.getElementById('flipbtn');
  function placeFlipBtn() {
    const b = flipBtn(); if (!b) return;
    const o = flipTarget;
    if (!o || UI.tool !== 'move' || R.moving || UI.modal || !G.obj(o.uid)) { b.style.display = 'none'; if (o && !G.obj(o.uid)) flipTarget = null; return; }
    const d = (R.drawables || []).find((s) => s.o === o);
    let x, y;
    if (d) { x = d.x; y = d.y; } else { const ground = IP.posToWorld(o.c, o.r, R.cam.rot); x = ground.x; y = ground.y; }
    const [sx, sy] = R.toScreen(x, y);
    b.style.display = 'flex';
    b.style.left = Math.round(sx + 16 * Math.max(0.8, R.cam.zoom)) + 'px';
    b.style.top = Math.round(sy - 6) + 'px';
  }
  function setFlipTarget(o, sx, sy) {
    // on the way from a thing to its flip button the mouse may cross a neighbour: keep the current one while the mouse
    // is in the strip between the thing and its button, so the button doesn't jump away from under the cursor
    const b = flipBtn();
    if (flipTarget && o !== flipTarget && b && b.style.display !== 'none' && sx != null) {
      const r = b.getBoundingClientRect(), x0 = parseFloat(b.style.left) - 16 * Math.max(0.8, R.cam.zoom) - 14;
      if (sx >= x0 && sx <= r.right + 10 && Math.abs(sy - (r.top + r.bottom) / 2) <= 14) return; // a narrow band at the button's height: hovering a neighbour's body above it still picks the neighbour
    }
    flipTarget = o && IP.ITEMS[o.id].cat !== 'animal' ? o : null;
  }

  // the seed bag and shovel follow the island's zoom (full size at the starting zoom), within limits so they stay usable
  const cursorScale = () => Math.max(0.4, Math.min(1.5, R.cam.zoom / 1.25));

  // ---------------- seed bag (Plant tool: the painted bag follows the mouse, showing the crop being planted) ----------------
  let bagEl = null, bagSeed = null;
  function placeSeedBag() {
    if (!bagEl) {
      if (!IP.ASSET_URLS || !IP.ASSET_URLS.ui_seedbag) return;
      bagEl = document.createElement('div'); bagEl.id = 'seedbag';
      bagEl.innerHTML = `<img class="bag" src="${IP.ASSET_URLS.ui_seedbag}" alt=""><canvas class="pic" width="96" height="96"></canvas>`;
      document.body.appendChild(bagEl);
    }
    const show = UI.tool === 'plant' && UI.seed && lastMouse && !UI.modal && !(drag && drag.moved);
    bagEl.style.display = show ? 'block' : 'none';
    if (!show) return;
    // the picture on the label: the crop's own icon (the painted one once it has loaded; the icon cache refreshes then)
    const ic = IP.ART.iconCanvas('res', UI.seed, 48);
    if (bagSeed !== ic) {
      bagSeed = ic;
      const c = bagEl.querySelector('.pic').getContext('2d');
      c.clearRect(0, 0, 96, 96); c.drawImage(ic, 0, 0, 96, 96);
    }
    const k = cursorScale();
    bagEl.style.transform = `translate(${Math.round(lastMouse.x + 14 * k)}px, ${Math.round(lastMouse.y + 10 * k)}px) scale(${k.toFixed(3)})`;
  }
  // the shovel follows the mouse while the plow tool is picked
  let shovelEl = null;
  function placeShovel() {
    if (!shovelEl) {
      if (!IP.ART.shovel) return;
      const sp = IP.ASSET_URLS && IP.ASSET_URLS.ui_shovel; // wait for the painted shovel so the cursor isn't the drawn stand-in
      if (sp && !(placeShovel.img = placeShovel.img || Object.assign(new Image(), { src: sp })).complete) return;
      shovelEl = document.createElement('canvas'); shovelEl.id = 'shovelcur';
      const dpr = 2; shovelEl.width = 56 * dpr; shovelEl.height = 64 * dpr;
      const c = shovelEl.getContext('2d'); c.scale(dpr * 1.45, dpr * 1.45); c.translate(12, 41); c.rotate(0.45); IP.ART.shovel(c);
      document.body.appendChild(shovelEl);
    }
    const show = UI.tool === 'plow' && lastMouse && !UI.modal && !(drag && drag.moved);
    shovelEl.style.display = show ? 'block' : 'none';
    if (show) { const k = cursorScale(); shovelEl.style.transform = `translate(${Math.round(lastMouse.x + 6 * k)}px, ${Math.round(lastMouse.y - 30 * k)}px) scale(${k.toFixed(3)})`; }
  }

  // the Move and Sell tools show their painted icon next to the mouse, like the shovel
  let toolCurEl = null;
  function placeToolCursor() {
    const U = IP.ASSET_URLS || {}, fk = UI.tool === 'fert' && IP.FERTS[UI.fertKind];
    const id = UI.tool === 'move' ? 'tool_move' : UI.tool === 'remove' ? 'tool_remove' : fk ? 'ui_' + fk.img : null; // fertilizer: the bag being used
    if (!toolCurEl) { toolCurEl = document.createElement('img'); toolCurEl.id = 'toolcur'; toolCurEl.alt = ''; document.body.appendChild(toolCurEl); }
    const show = id && U[id] && lastMouse && !UI.modal && !(drag && drag.moved) && !R.moving;
    toolCurEl.style.display = show ? 'block' : 'none';
    if (!show) return;
    if (toolCurEl.dataset.id !== id) { toolCurEl.src = U[id]; toolCurEl.dataset.id = id; toolCurEl.classList.toggle('fert', !!fk); }
    const k = Math.max(0.7, Math.min(1.2, cursorScale()));
    toolCurEl.style.transform = `translate(${Math.round(lastMouse.x + 12)}px, ${Math.round(lastMouse.y + 12)}px) scale(${k.toFixed(3)})`;
  }

  // ---------------- input ----------------
  const pointers = new Map();
  let drag = null, pinch = null, lastMouse = null;

  function bindInput() {
    canvas.addEventListener('pointerdown', (e) => {
      IP.Audio.unlock();
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: R.cam.zoom };
        drag = null;
      } else {
        drag = { x: e.clientX, y: e.clientY, cx: R.cam.x, cy: R.cam.y, moved: false, button: e.button };
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      lastMouse = { x: e.clientX, y: e.clientY };
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        R.setZoom(pinch.z * d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
        return;
      }
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 7) drag.moved = true;
        if (drag.moved) {
          R.cam.x = drag.cx - dx / R.cam.zoom; R.cam.y = drag.cy - dy / R.cam.zoom; R.clampCam();
          canvas.classList.add('grabbing');
          UI.tooltip(0, 0, null);
          return;
        }
      }
      updateHover(e.clientX, e.clientY);
    });
    const up = (e) => {
      pointers.delete(e.pointerId);
      canvas.classList.remove('grabbing');
      if (pinch) { if (pointers.size < 2) pinch = null; drag = null; return; }
      if (drag && !drag.moved) {
        if (drag.button === 2) cancelTool();
        else click(e.clientX, e.clientY);
      }
      drag = null;
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); drag = null; pinch = null; });
    canvas.addEventListener('pointerleave', (e) => { lastMouse = null; R.hover = null; R.hoverObj = null; UI.tooltip(0, 0, null); if (e.relatedTarget !== flipBtn()) flipTarget = null; });
    {
      const b = flipBtn();
      b.addEventListener('pointerleave', (e) => { if (e.relatedTarget !== canvas) flipTarget = null; });
      b.addEventListener('click', (e) => { e.stopPropagation(); if (flipTarget) { G.flipObj(flipTarget.uid); IP.Audio.play('click'); } });
    }
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      R.setZoom(R.cam.zoom * Math.pow(1.0015, -e.deltaY), e.clientX, e.clientY);
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      IP.Audio.unlock();
      if (e.shiftKey && e.code === 'Digit6' && !e.repeat) { IP.toggleFps && IP.toggleFps(); e.preventDefault(); return; }
      const k = e.key.toLowerCase();
      if (k === 'escape') { if (UI.modal) UI.closeModal(); else cancelTool(); document.getElementById('popover').style.display = 'none'; return; }
      if (UI.modal) return;
      const pan = 40 / R.cam.zoom;
      if (k === 'q') R.rotate(-1);
      else if (k === 'e') R.rotate(1);
      else if (k === '+' || k === '=') R.setZoom(R.cam.zoom * 1.2);
      else if (k === '-' || k === '_') R.setZoom(R.cam.zoom / 1.2);
      else if (k === 'arrowleft' || k === 'a') { R.cam.x -= pan; R.clampCam(); }
      else if (k === 'arrowright' || k === 'd') { R.cam.x += pan; R.clampCam(); }
      else if (k === 'arrowup' || k === 'w') { R.cam.y -= pan; R.clampCam(); }
      else if (k === 'arrowdown') { R.cam.y += pan; R.clampCam(); }
      else if (k === 'h') R.centerOn(SIM.avatar.c, SIM.avatar.r);
      else if (k === '1') UI.toolClick('hand');
      else if (k === '2') UI.toolClick('plow');
      else if (k === '3') UI.toolClick('move');
      else if (k === '4') UI.toolClick('remove');
      else if (k === 'b') UI.toolClick('barn');
      else if (k === 'f') UI.toolClick('fish');
      else if (k === 's') UI.toolClick('shop');
      else if (k === 'i') UI.toolClick('inv');
      else if (k === 'c') UI.toolClick('cook');
    });
  }

  function cancelTool() {
    if (UI.tool === 'move' && R.moving) { R.moving = null; R.ghost = null; UI.hint('Click something to pick it up, then click where it should go. Hover it and press the round button to flip it.'); return; }
    UI.setTool('hand');
  }

  function updateHover(sx, sy) {
    const [c, r] = R.tileAt(sx, sy);
    R.hover = { c, r };
    R.hoverTileHi = null;
    R.hoverObj = null; R.hoverMonkey = false;
    const tool = UI.tool;
    if (tool === 'place' && UI.placeId) {
      R.ghost = { id: UI.placeId, c, r, ok: G.canPlace(UI.placeId, c, r) };
    } else if (tool === 'move' && R.moving) {
      R.ghost = { id: R.moving.o.id, c, r, ok: G.canPlace(R.moving.o.id, c, r, R.moving.o.uid), uid: R.moving.o.uid };
    } else if (tool === 'plow') {
      const o = G.objAt(c, r);
      R.ghost = null;
      R.hoverTileHi = o && o.id === 'plot' ? (o.state === 'fallow' && !G.queuedFor(o.uid) ? 'ok' : 'bad') : G.canPlace('plot', c, r) ? 'ok' : 'bad';
    } else {
      R.ghost = null;
      const p = R.pick(sx, sy);
      R.hoverMonkey = p.type === 'monkey' || p.type === 'monkeyBubble';
      if (p.type === 'obj') R.hoverObj = p.o;
      if (tool === 'plant') { const o = p.type === 'obj' ? p.o : null; R.hoverTileHi = o && o.id === 'plot' && o.state === 'plowed' && !o.crop && !o.pendingCrop ? 'ok' : null; }
      const farm = p.type === 'obj' && IP.ITEMS[p.o.id].cat === 'farm';
      if (tool === 'move') setFlipTarget(p.type === 'obj' && !farm ? p.o : null, sx, sy);
      if ((tool === 'remove' || tool === 'move') && p.type === 'obj') R.hoverTileHi = (tool === 'remove' && p.o.id === 'barn') || (tool === 'move' && farm) ? 'bad' : 'ok';
    }
  }
  function refreshTooltip() {
    if (!lastMouse || drag && drag.moved || UI.modal) { UI.tooltip(0, 0, null); return; }
    if (UI.tool === 'place' || (UI.tool === 'move' && R.moving)) { UI.tooltip(0, 0, null); return; }
    const el = document.elementFromPoint(lastMouse.x, lastMouse.y);
    if (el !== canvas) { UI.tooltip(0, 0, null); return; }
    const p = R.pick(lastMouse.x, lastMouse.y);
    UI.tooltip(lastMouse.x, lastMouse.y, UI.describe(p));
  }

  function click(sx, sy) {
    document.getElementById('popover').style.display = 'none';
    const [c, r] = R.tileAt(sx, sy);
    const tool = UI.tool;
    if (tool === 'place') {
      const id = UI.placeId; if (!id) return;
      if (!G.canPlace(id, c, r)) { IP.Audio.play('error'); return; }
      if (id === 'monkey') { if (!G.passable(c, r)) { IP.Audio.play('error'); return; } UI.setTool('hand'); IP.MONKEY.buy(c, r); updateHover(sx, sy); return; }
      const o = G.buy(id, c, r);
      if (o) {
        const it = IP.ITEMS[id];
        const S = G.state();
        // keep placing if possible
        const again = S.coins >= it.cost && !(it.cat === 'animal' && !it.pet && G.animalCount() >= G.barnCap()) && it.cat !== 'building';
        if (!again) UI.setTool('hand');
      }
      updateHover(sx, sy);
      return;
    }
    if (tool === 'move') {
      if (R.moving) {
        if (G.moveObj(R.moving.o.uid, c, r)) { R.moving = null; R.ghost = null; UI.hint('Click something to pick it up, then click where it should go. Hover it and press the round button to flip it.'); }
        else IP.Audio.play('error');
        return;
      }
      const p = R.pick(sx, sy);
      if (p.type === 'obj') {
        if (IP.ITEMS[p.o.id].cat === 'farm') { UI.toast('Farm plots stay where they were plowed.', 'info'); IP.Audio.play('error'); return; }
        if (G.queuedFor(p.o.uid) || (SIM.avatar.action && SIM.avatar.action.uid === p.o.uid)) { UI.toast('Your islander is working on that.', 'info'); return; }
        R.moving = { o: p.o };
        UI.hint(IP.ITEMS[p.o.id].cat === 'animal' ? `Moving <b>${G.animalName(p.o)}</b> – click a new spot, or press the <b>Barn</b> button to put it inside. Right-click to cancel.` : `Moving <b>${IP.ITEMS[p.o.id].name}</b> – click a new spot. Right-click to cancel.`);
        IP.Audio.play('tick');
        updateHover(sx, sy);
      }
      return;
    }
    if (tool === 'remove') {
      const p = R.pick(sx, sy);
      if (p.type !== 'obj') return;
      const o = p.o, it = IP.ITEMS[o.id];
      if (o.id === 'barn') { UI.toast("The barn can't be removed – but you can move it!", 'info'); return; }
      const refund = G.refundOf(o);
      UI.confirm(`Remove this <b>${it.name}</b>?${refund ? ` You'll get ${refund} coins back.` : ''}${o.crop ? ' The crop on it will be lost.' : ''}`, () => G.removeObj(o.uid));
      return;
    }
    if (tool === 'plow') {
      const o = G.objAt(c, r);
      if (o && o.id === 'plot') { handleObj(o, sx, sy); return; }
      if (!G.requestPlow(c, r)) { if (!G.canPlace('plot', c, r)) IP.Audio.play('error'); }
      return;
    }
    const p = R.pick(sx, sy);
    if (p.type === 'monkeyBubble') { IP.Audio.play('click'); UI.openShop('boost'); return; }
    if (p.type === 'monkey') { IP.Audio.play('click'); UI.openMonkey(); return; }
    const fishFert = tool === 'fert' && IP.FERTS[UI.fertKind] && IP.FERTS[UI.fertKind].on === 'fish';
    if (fishFert && (p.type === 'pool' || (p.type === 'tile' && G.tile(c, r) < 2))) { IP.FISHING.fertilize(p.type === 'pool' ? p.pool : null, UI.fertKind); return; }
    if (p.type === 'pool') { IP.FISHING.click(p.pool); return; }
    if (p.type === 'find') { if (IP.MONKEY.claimsFind(p.f.id)) return; G.requestFind(p.f); IP.Audio.play('tick'); return; }
    if (p.type === 'obj') { handleObj(p.o, sx, sy); return; }
    // empty tile
    if (tool === 'plant' || tool === 'fert') return;
    if (G.passable(c, r)) G.requestWalk(c, r);
  }

  function handleObj(o, sx, sy) {
    const it = IP.ITEMS[o.id];
    if (UI.tool === 'fert') { G.fertilize(o, UI.fertKind); return; }
    if (o.id === 'plot') {
      const st = G.cropStatus(o);
      if (st && (st.stage === 2 || st.stage === 'withered')) { G.requestHarvest(o); IP.Audio.play('tick'); return; }
      if (st) { UI.infoPop(o, sx, sy); return; }
      if (o.pendingCrop || G.queuedFor(o.uid)) return;
      if (o.state === 'fallow') {
        // only the shovel turns a harvested plot back into soil
        if (UI.tool === 'plow') { if (G.requestReplow(o)) IP.Audio.play('tick'); return; }
        UI.toast('Pick the shovel to plow this plot again.', 'info'); IP.Audio.play('error'); return;
      }
      if (UI.tool === 'plant' && UI.seed) { G.requestPlant(o, UI.seed); return; }
      UI.pendingPlot = o; UI.openShop('seeds'); // seeds come from the shop
      return;
    }
    if (o.id === 'barn') { UI.openBarn(); return; }
    if (o.id === 'pot') {
      if (o.cook && G.isReady(o)) { G.requestCollect(o); IP.Audio.play('tick'); return; }
      if (o.cook) { UI.infoPop(o, sx, sy); return; }
      UI.openCookbook(o.uid); return;
    }
    if (it.produce) {
      if (G.isReady(o)) { G.requestCollect(o); IP.Audio.play('tick'); }
      else UI.infoPop(o, sx, sy);
      return;
    }
    // decor: little reaction
    UI.infoPop(o, sx, sy);
  }

  window.addEventListener('DOMContentLoaded', boot);
})(window.IP);
