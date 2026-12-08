// Island Paradise — boot, game loop and input
(function (IP) {
  const G = IP.G, R = IP.R, UI = IP.UI, SIM = IP.SIM;
  let canvas;

  function boot() {
    G.init();
    canvas = document.getElementById('game');
    SIM.init();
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
      SIM.init();
      UI.setTool('hand'); UI.closeModal && UI.closeModal();
      R.centerOn(av.c, av.r);
      G.emit('hud'); G.emit('inv'); G.emit('queue'); UI.renderGoal && UI.renderGoal();
      UI.welcome(true, 0);
    });
    let last = performance.now(), tipT = 0;
    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000); last = t;
      G.tick();
      SIM.update(dt);
      R.frame(t);
      if (t - tipT > 250) { tipT = t; refreshTooltip(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    // expose for debugging
    window.IslandParadise = IP;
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
    canvas.addEventListener('pointerleave', () => { R.hover = null; R.hoverObj = null; UI.tooltip(0, 0, null); });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      R.setZoom(R.cam.zoom * Math.pow(1.0015, -e.deltaY), e.clientX, e.clientY);
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      IP.Audio.unlock();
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
      else if (k === 's') UI.toolClick('shop');
      else if (k === 'i') UI.toolClick('inv');
      else if (k === 'c') UI.toolClick('cook');
    });
  }

  function cancelTool() {
    if (UI.tool === 'move' && R.moving) { R.moving = null; R.ghost = null; UI.hint('Click something to pick it up, then click where it should go.'); return; }
    UI.setTool('hand');
  }

  function updateHover(sx, sy) {
    const [c, r] = R.tileAt(sx, sy);
    R.hover = { c, r };
    R.hoverTileHi = null;
    R.hoverObj = null;
    const tool = UI.tool;
    if (tool === 'place' && UI.placeId) {
      R.ghost = { id: UI.placeId, c, r, ok: G.canPlace(UI.placeId, c, r) };
    } else if (tool === 'move' && R.moving) {
      R.ghost = { id: R.moving.o.id, c, r, ok: G.canPlace(R.moving.o.id, c, r, R.moving.o.uid), uid: R.moving.o.uid };
    } else if (tool === 'plow') {
      const o = G.objAt(c, r);
      R.ghost = null;
      R.hoverTileHi = o && o.id === 'plot' ? 'ok' : G.canPlace('plot', c, r) ? 'ok' : 'bad';
    } else {
      R.ghost = null;
      const p = R.pick(sx, sy);
      if (p.type === 'obj') R.hoverObj = p.o;
      if (tool === 'plant') { const o = p.type === 'obj' ? p.o : null; R.hoverTileHi = o && o.id === 'plot' && o.state === 'plowed' && !o.crop && !o.pendingCrop ? 'ok' : null; }
      if ((tool === 'remove' || tool === 'move') && p.type === 'obj') R.hoverTileHi = tool === 'remove' && p.o.id === 'barn' ? 'bad' : 'ok';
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
      const o = G.buy(id, c, r);
      if (o) {
        const it = IP.ITEMS[id];
        const S = G.state();
        // keep placing if possible
        const again = S.coins >= it.cost && !(it.cat === 'animal' && G.animalCount() >= G.barnCap()) && it.cat !== 'building';
        if (!again) UI.setTool('hand');
      }
      updateHover(sx, sy);
      return;
    }
    if (tool === 'move') {
      if (R.moving) {
        if (G.moveObj(R.moving.o.uid, c, r)) { R.moving = null; R.ghost = null; UI.hint('Click something to pick it up, then click where it should go.'); }
        else IP.Audio.play('error');
        return;
      }
      const p = R.pick(sx, sy);
      if (p.type === 'obj') {
        if (G.queuedFor(p.o.uid) || (SIM.avatar.action && SIM.avatar.action.uid === p.o.uid)) { UI.toast('Your islander is working on that.', 'info'); return; }
        R.moving = { o: p.o };
        UI.hint(`Moving <b>${IP.ITEMS[p.o.id].name}</b> – click a new spot. Right-click to cancel.`);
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
    if (p.type === 'find') { G.requestFind(p.f); IP.Audio.play('tick'); return; }
    if (p.type === 'obj') { handleObj(p.o, sx, sy); return; }
    // empty tile
    if (tool === 'plant') return;
    if (G.passable(c, r)) G.requestWalk(c, r);
  }

  function handleObj(o, sx, sy) {
    const it = IP.ITEMS[o.id];
    if (o.id === 'plot') {
      const st = G.cropStatus(o);
      if (st && (st.stage === 2 || st.stage === 'withered')) { G.requestHarvest(o); IP.Audio.play('tick'); return; }
      if (st) { UI.infoPop(o, sx, sy); return; }
      if (o.pendingCrop || G.queuedFor(o.uid)) return;
      if (o.state === 'fallow') { G.requestReplow(o); IP.Audio.play('tick'); return; }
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
