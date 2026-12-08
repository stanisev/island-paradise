// Island Paradise — HUD, toolbar, panels and dialogs
(function (IP) {
  const G = IP.G, A = IP.ART;
  const UI = {};
  IP.UI = UI;
  UI.tool = 'hand';
  UI.seed = null;
  UI.placeId = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const fmt = (n) => Math.floor(n).toLocaleString('en-US');
  UI.fmtTime = function (ms) {
    let s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    if (h) return `${h}h ${String(m).padStart(2, '0')}m`;
    if (m) return `${m}m ${String(s).padStart(2, '0')}s`;
    return `${s}s`;
  };
  const durTxt = (sec) => (sec >= 3600 ? `${sec / 3600}h` : sec >= 60 ? `${Math.round(sec / 60)}m` : `${sec}s`);
  const icon = (kind, id, size) => A.iconCanvas(kind, id, size);
  const resIcon = (id, size = 22) => { const c = icon('res', id, size); return c.cloneNode ? cloneCanvas(c) : c; };
  function cloneCanvas(c) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.style.width = c.style.width; n.style.height = c.style.height; n.getContext('2d').drawImage(c, 0, 0); return n; }
  const coinSpan = (n) => `<span class="cn"><i class="ic-coin"></i>${fmt(n)}</span>`;

  // ---------------- tool icons ----------------
  // toolbar buttons are the painted sprites from References/tool-bar.png (img/tool_*.webp)
  const TOOLS = [
    { id: 'hand', img: 'select', tip: 'Select / harvest (1)' },
    { id: 'plow', img: 'plow', tip: 'Plow a new plot – 15 coins (2)' },
    { id: 'move', img: 'move', tip: 'Move things (3)' },
    { id: 'remove', img: 'remove', tip: 'Remove / sell things (4)' },
    { id: 'shop', img: 'shop', tip: 'Island Shop – seeds, animals, trees (S)' },
    { id: 'inv', img: 'inv', tip: 'Inventory & orders (I)' },
    { id: 'look', img: 'look', tip: 'Customize your islander' },
    { id: 'barn', img: 'barn', tip: 'Barn (B)' },
  ];
  function toolIcon(id) {
    const s = 44, dpr = Math.min(2, window.devicePixelRatio || 1);
    const c = document.createElement('canvas'); c.width = c.height = s * dpr; c.style.width = c.style.height = s + 'px';
    const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(s / 2, s / 2);
    const { poly, circ, ell, rrect, line, fs } = A.h;
    switch (id) {
      case 'hand': poly(x, [-7, -13, -7, 9, -2, 4, 2, 13, 6, 11, 2, 2, 9, 2], '#ffffff', 2); break;
      case 'plow': x.rotate(0.7); rrect(x, -2, -16, 4, 18, 2, '#b07a3a', 1.8); rrect(x, -5, -18, 10, 4, 2, '#8a5a2b', 1.6); x.beginPath(); x.moveTo(-8, 2); x.lineTo(8, 2); x.quadraticCurveTo(8, 14, 0, 17); x.quadraticCurveTo(-8, 14, -8, 2); fs(x, '#c4ccd4', 1.8); break;
      case 'plant': x.beginPath(); x.moveTo(-10, -6); x.quadraticCurveTo(-12, 14, 0, 14); x.quadraticCurveTo(12, 14, 10, -6); x.closePath(); fs(x, '#e6c88a', 1.8); rrect(x, -11, -10, 22, 6, 2, '#c99a5a', 1.6); line(x, [0, -10, 0, -16], '#3f9a2f', 2); ell(x, -4, -16, 4, 2.2, '#5cc040', 1.2, -0.4); ell(x, 4, -16, 4, 2.2, '#5cc040', 1.2, 0.4); circ(x, -3, 4, 1.6, '#7a4a1f', 1); circ(x, 3, 6, 1.6, '#7a4a1f', 1); break;
      case 'move': for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); poly(x, [0, -16, 6, -9, 2.5, -9, 2.5, -2.5, -2.5, -2.5, -2.5, -9, -6, -9], '#3fa8e8', 1.6); x.restore(); } break;
      case 'remove': x.rotate(Math.PI / 4); poly(x, [-4, -14, 4, -14, 4, -4, 14, -4, 14, 4, 4, 4, 4, 14, -4, 14, -4, 4, -14, 4, -14, -4, -4, -4], '#e8322c', 1.8); break;
      case 'shop': x.beginPath(); x.moveTo(-14, -2); x.lineTo(14, -2); x.lineTo(10, 14); x.lineTo(-10, 14); x.closePath(); fs(x, '#c98a48', 1.8); line(x, [-12, 4, 12, 4], '#8a5a2b', 1.2); line(x, [-11, 9, 11, 9], '#8a5a2b', 1.2); circ(x, -6, -5, 5, '#ff8c1a', 1.4); circ(x, 5, -6, 5, '#e8322c', 1.4); ell(x, 0, -9, 4, 6, '#f5b82e', 1.4); line(x, [0, -15, -3, -20], '#2f7a35', 2); line(x, [0, -15, 3, -20], '#2f7a35', 2); break;
      case 'inv': x.scale(1.1, 1.1); x.translate(0, 8); A.decor.chest(x); break;
      case 'cook': rrect(x, -14, -12, 28, 24, 3, '#f5e6c0', 1.8); line(x, [0, -12, 0, 12], '#8a5a2b', 1.8); for (const y of [-6, -1, 4]) { line(x, [-10, y, -3, y], '#b08a5a', 1.2); line(x, [3, y, 10, y], '#b08a5a', 1.2); } rrect(x, -16, -14, 4, 28, 2, '#c4442e', 1.4); break;
      case 'look': poly(x, [-6, -13, -14, -8, -11, -1, -8, -3, -8, 13, 8, 13, 8, -3, 11, -1, 14, -8, 6, -13, 3, -10, -3, -10], '#e8322c', 1.8); circ(x, 0, -1, 3, '#ffd23f', 1); break;
    }
    return c;
  }

  // ---------------- build DOM ----------------
  UI.init = function () {
    const root = $('#ui');
    root.innerHTML = `
      <div class="topbar panel-wood">
        <div class="portrait" title="Your islander"></div>
        <div class="islandname">My Island</div>
        <div class="lvl" title="Level"><span class="star"></span><b id="lvl">1</b></div>
        <div class="xpbar" title="Experience"><div class="fill" id="xpfill"></div><span id="xptxt">0/80</span></div>
        <div class="money" title="Coins"><i class="ic-coin"></i><b id="coins">0</b></div>
        <div class="money pearls" title="Ducats – rush timers. Found on the beach and on level up."><i class="ic-pearl"></i><b id="pearls">0</b></div>
      </div>
      <div class="sidebtns">
        <button class="sb" id="b-music" title="Music & ocean"></button>
        <button class="sb" id="b-sfx" title="Sound effects"></button>
        <button class="sb" id="b-full" title="Full screen">⛶</button>
        <button class="sb" id="b-set" title="Settings & help">⚙</button>
      </div>
      <div class="goal panel-paper" id="goal"></div>
      <div class="market panel-paper" id="market" title="Market tip: these sell for 40% more right now"></div>
      <div class="camctl">
        <button class="sb" id="b-rotl" title="Rotate left (Q)">⟲</button>
        <button class="sb" id="b-rotr" title="Rotate right (E)">⟳</button>
        <button class="sb" id="b-zin" title="Zoom in (+)">＋</button>
        <button class="sb" id="b-zout" title="Zoom out (−)">－</button>
        <button class="sb" id="b-home" title="Find my islander (H)">◎</button>
      </div>
      <div class="toolbar" id="toolbar"></div>
      <div class="queue-ind" id="queue-ind"></div>
      <div class="hint" id="hint"></div>
      <div class="tooltip" id="tooltip"></div>
      <div class="toasts" id="toasts"></div>
      <div class="popover" id="popover"></div>
      <div class="modal-root" id="modal-root"></div>
    `;
    // top bar painted by the person (References/nav-bar.png): text and the XP fill sit on its slots
    const U = IP.ASSET_URLS || {};
    if (U.nav_bar) { const top = $('.topbar'); top.classList.add('navimg'); top.classList.remove('panel-wood'); top.style.backgroundImage = `url(${U.nav_bar})`;
      if (U.nav_star) { const st = el('div', 'navstar', ''); st.style.backgroundImage = `url(${U.nav_star})`; top.appendChild(st); } }
    if (U.icon_ducat) document.documentElement.style.setProperty('--ducat', `url(${U.icon_ducat})`);
    // corner buttons painted by the person (References/settings-icon.png)
    if (U.sb_music) {
      document.body.classList.add('sbimg');
      for (const k of ['music', 'sfx', 'full', 'set', 'rotl', 'rotr', 'zin', 'zout', 'home']) {
        const b = $('#b-' + k); if (!b || !U['sb_' + k]) continue;
        b.classList.add('sbsprite'); b.textContent = '';
        const im = new Image(); im.src = U['sb_' + k]; im.alt = ''; im.draggable = false; b.appendChild(im);
      }
    }
    const tb = $('#toolbar');
    if (IP.ASSET_URLS && IP.ASSET_URLS.tool_select) tb.classList.add('sprites');
    for (const t of TOOLS) {
      const b = el('button', 'tool', '');
      b.dataset.tool = t.id; b.title = t.tip;
      const url = IP.ASSET_URLS && IP.ASSET_URLS['tool_' + t.img];
      if (url) { b.classList.add('sprite'); const im = new Image(); im.src = url; im.alt = ''; im.draggable = false; b.appendChild(im); }
      else b.appendChild(toolIcon(t.id));
      if (t.id === 'inv') b.appendChild(el('span', 'badge', ''));
      b.onclick = () => { IP.Audio.play('click'); UI.toolClick(t.id); };
      tb.appendChild(b);
    }
    $('#b-music').onclick = () => { const s = G.state().settings; s.music = !s.music; IP.Audio.apply(); UI.refreshSettingsBtns(); };
    $('#b-sfx').onclick = () => { const s = G.state().settings; s.sfx = !s.sfx; IP.Audio.apply(); UI.refreshSettingsBtns(); };
    $('#b-full').onclick = () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => UI.toast('Full screen is not available here.', 'info')); } catch (e) { UI.toast('Full screen is not available here.', 'info'); } };
    $('#b-set').onclick = () => UI.openSettings();
    $('#b-rotl').onclick = () => IP.R.rotate(-1);
    $('#b-rotr').onclick = () => IP.R.rotate(1);
    $('#b-zin').onclick = () => IP.R.setZoom(IP.R.cam.zoom * 1.2);
    $('#b-zout').onclick = () => IP.R.setZoom(IP.R.cam.zoom / 1.2);
    $('#b-home').onclick = () => IP.R.centerOn(IP.SIM.avatar.c, IP.SIM.avatar.r);
    $('#goal').onclick = () => { const g = G.currentGoal(); if (g.hint) UI.toast(g.hint, 'info'); };
    $('#market').onclick = () => UI.openInventory('harvest');
    $('#modal-root').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal-root') UI.closeModal(); });

    G.on('hud', UI.updateHud);
    G.on('inv', () => { UI.updateBadge(); if (UI.modal === 'inv') UI.renderInventory(); if (UI.modal === 'cook') UI.renderCookbook(); });
    G.on('toast', (m, k) => UI.toast(m, k));
    G.on('goal', (g) => { UI.toast(`Goal complete: ${g.text}! +${g.coins} coins${g.pearls ? ' +1 Ducat' : ''}`, 'goal'); IP.Audio.play('goal'); UI.renderGoal(true); });
    G.on('goalprog', () => UI.renderGoal());
    G.on('levelup', (l, bonus) => UI.levelUp(l, bonus));
    G.on('queue', UI.updateQueue);
    UI.updateHud(); UI.renderGoal(); UI.setTool('hand'); UI.refreshSettingsBtns(); UI.updateBadge(); UI.renderMarket();
    drawPortrait();
    setInterval(() => { UI.renderMarket(); UI.updateBadge(); if (UI.modal === 'inv') UI.renderOrdersTimer(); }, 1000);
  };

  function drawPortrait() {
    const p = $('.portrait'); p.innerHTML = '';
    const s = 40, dpr = Math.min(2, window.devicePixelRatio || 1);
    const c = document.createElement('canvas'); c.width = c.height = s * dpr; c.style.width = c.style.height = s + 'px';
    const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(s / 2, s + 18); x.scale(0.95, 0.95);
    A.avatar(x, G.state().look, 0, 0, 0, 0);
    p.appendChild(c);
  }
  UI.drawPortrait = drawPortrait;

  UI.refreshSettingsBtns = function () {
    const s = G.state().settings;
    if (!$('#b-music').classList.contains('sbsprite')) { $('#b-music').textContent = s.music ? '♫' : '♪̸'; $('#b-sfx').textContent = s.sfx ? '🔊' : '🔈'; }
    $('#b-music').classList.toggle('off', !s.music);
    $('#b-sfx').classList.toggle('off', !s.sfx);
  };

  UI.updateHud = function () {
    const S = G.state();
    $('#lvl').textContent = S.lvl;
    const need = IP.xpToNext(S.lvl);
    const pct = Math.min(100, S.xp / need * 100);
    // on the painted bar the fill starts hidden behind the star (first 11.6% of its track)
    $('#xpfill').style.width = ($('.topbar.navimg') ? 11.6 + pct * 0.884 : pct) + '%';
    $('#xptxt').textContent = `${fmt(S.xp)} / ${fmt(need)} XP`;
    $('#coins').textContent = fmt(S.coins);
    $('#pearls').textContent = fmt(S.pearls);
    if (UI.modal === 'shop') UI.renderShop();
  };
  UI.updateBadge = function () {
    const n = G.state().orders.filter((o) => G.canDeliver(o)).length;
    const b = $('.tool[data-tool="inv"] .badge');
    b.textContent = n || ''; b.style.display = n ? 'flex' : 'none';
  };
  UI.updateQueue = function () {
    const n = G.queue.length + (IP.SIM.avatar.action && IP.SIM.avatar.action.type !== 'walk' ? 1 : 0);
    const q = $('#queue-ind');
    if (n > 1) { q.innerHTML = `Jobs queued: <b>${n}</b> <button id="q-cancel">Cancel</button>`; q.style.display = 'flex'; $('#q-cancel').onclick = () => { G.cancelAll(); }; }
    else q.style.display = 'none';
  };

  UI.renderGoal = function (flash) {
    const g = G.currentGoal(), S = G.state();
    const box = $('#goal');
    box.innerHTML = `<div class="gt">Goal</div><div class="gx">${g.text}</div>
      <div class="gp"><div style="width:${Math.min(100, S.goalProg / g.n * 100)}%"></div><span>${S.goalProg}/${g.n}</span></div>
      <div class="gr">${coinSpan(g.coins)} <span class="cn"><i class="ic-xp"></i>${g.xp}</span></div>`;
    if (flash) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
  };
  UI.renderMarket = function () {
    const h = G.hotItems();
    const m = $('#market');
    const key = h.items.join(',');
    if (m.dataset.k !== key) {
      m.dataset.k = key;
      m.innerHTML = `<div class="gt">Market buzz <span class="up">+40%</span></div><div class="hot"></div><div class="mt"></div>`;
      const hot = $('.hot', m);
      h.items.forEach((r) => { const s = el('span', 'hotitem'); s.appendChild(resIcon(r, 20)); s.appendChild(document.createTextNode(IP.RES[r].name)); hot.appendChild(s); });
    }
    $('.mt', m).textContent = 'changes in ' + UI.fmtTime(h.until - Date.now());
  };

  // ---------------- toasts & hints ----------------
  UI.toast = function (msg, kind = 'info') {
    const t = el('div', 'toast ' + kind, msg);
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3700);
    while ($('#toasts').children.length > 4) $('#toasts').firstChild.remove();
  };
  UI.hint = function (txt) {
    const h = $('#hint');
    if (!txt) { h.style.display = 'none'; return; }
    h.innerHTML = txt; h.style.display = 'block';
  };

  // ---------------- tools ----------------
  UI.toolClick = function (id) {
    if (id === 'shop') { UI.pendingPlot = null; return UI.openShop(); }
    if (id === 'inv') return UI.openInventory();
    if (id === 'cook') {
      const pots = G.state().objs.filter((o) => o.id === 'pot');
      if (!pots.length) { UI.toast(G.state().lvl < 2 ? 'Cooking Pots unlock at level 2.' : 'Build a Cooking Pot from the shop first!', 'info'); return; }
      const free = pots.find((p) => !p.cook) || pots[0];
      return UI.openCookbook(free.uid);
    }
    if (id === 'look') return UI.openCustomize();
    if (id === 'barn') return UI.openBarn();
    if (id === 'plant') {
      if (UI.tool === 'plant') { UI.setTool('hand'); return; }
      return UI.seedPicker(null);
    }
    UI.setTool(UI.tool === id && id !== 'hand' ? 'hand' : id);
  };
  UI.setTool = function (id, opt) {
    UI.tool = id;
    if (id !== 'place') UI.placeId = null;
    if (id !== 'move') IP.R.moving = null;
    if (id === 'plant' && opt) UI.seed = opt;
    IP.R.ghost = null;
    document.querySelectorAll('.tool').forEach((b) => b.classList.toggle('active', b.dataset.tool === id || ((id === 'place' || id === 'plant') && b.dataset.tool === 'shop')));
    const c = IP.CROPS[UI.seed];
    const hints = {
      hand: '',
      plow: 'Click on grass to plow a new plot (15 coins). Right-click or Esc to stop.',
      plant: c ? `Planting <b>${c.name}</b> (${c.seed} coins each). Click plowed plots. Right-click or Esc to stop.` : '',
      move: 'Click something to pick it up, then click where it should go.',
      remove: 'Click something to remove it. You get part of its price back.',
      place: UI.placeId ? `Placing <b>${IP.ITEMS[UI.placeId].name}</b> – click a highlighted spot. Right-click or Esc to stop.` : '',
    };
    UI.hint(hints[id] || '');
    $('#popover').style.display = 'none';
  };
  UI.startPlace = function (id) {
    UI.closeModal();
    UI.placeId = id;
    UI.setTool('place');
  };

  // ---------------- tooltip ----------------
  UI.tooltip = function (x, y, html) {
    const t = $('#tooltip');
    if (!html) { t.style.display = 'none'; return; }
    t.innerHTML = html; t.style.display = 'block';
    const w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = Math.min(window.innerWidth - w - 8, x + 16) + 'px';
    t.style.top = Math.max(8, y - h - 12) + 'px';
  };
  UI.describe = function (pick) {
    if (!pick) return '';
    if (pick.type === 'find') return `<b>${{ shell: 'Seashell', star: 'Starfish', bottle: 'Message in a bottle', chest: 'Treasure chest!' }[pick.f.kind]}</b><br><small>Click to pick it up</small>`;
    if (pick.type !== 'obj') return '';
    const o = pick.o, it = IP.ITEMS[o.id];
    if (o.id === 'plot') {
      if (o.pendingCrop) return `<b>${IP.CROPS[o.pendingCrop].name}</b><br><small>About to be planted</small>`;
      const st = G.cropStatus(o);
      if (!st) return o.state === 'fallow' ? '<b>Harvested plot</b><br><small>Click to plow it again</small>' : '<b>Plowed plot</b><br><small>Click to plant seeds</small>';
      const c = IP.CROPS[o.crop.id];
      if (st.stage === 'withered') return `<b>Withered ${c.name}</b><br><small>Too late! Click to clear it</small>`;
      if (st.stage === 2) return `<b>${c.name}</b> – ripe!<br><small>Click to harvest · wilts in ${UI.fmtTime(st.witherIn)}</small>`;
      return `<b>${c.name}</b><br><small>Ready in ${UI.fmtTime(st.left)}</small>`;
    }
    if (it.produce) {
      const ready = G.isReady(o);
      return `<b>${it.name}</b><br><small>${ready ? `${IP.RES[it.produce.res].name} ready – click to collect` : `${IP.RES[it.produce.res].name} in ${UI.fmtTime(o.next - Date.now())}`}</small>`;
    }
    if (o.id === 'pot') {
      if (!o.cook) return '<b>Cooking Pot</b><br><small>Click to cook something</small>';
      const rec = IP.RES[o.cook.rid];
      return G.isReady(o) ? `<b>${rec.name}</b> is ready!<br><small>Click to collect</small>` : `<b>Cooking ${rec.name}</b><br><small>Ready in ${UI.fmtTime(o.cook.ready - Date.now())}</small>`;
    }
    if (o.id === 'barn') return `<b>${IP.BARN[G.state().barnLvl - 1].name}</b><br><small>Animals: ${G.animalCount()}/${G.barnCap()} · click to upgrade</small>`;
    return `<b>${it.name}</b><br><small>${it.desc || ''}</small>`;
  };

  // info popover with rush button
  UI.infoPop = function (o, sx, sy) {
    const p = $('#popover');
    const cost = G.rushCost(o);
    p.innerHTML = `<div class="pi">${UI.describe({ type: 'obj', o })}</div>` + (cost ? `<button class="btn small blue" id="rushbtn"><i class="ic-pearl"></i> Finish now (${cost})</button>` : '');
    p.style.display = 'block';
    p.style.left = Math.min(window.innerWidth - p.offsetWidth - 8, sx + 10) + 'px';
    p.style.top = Math.max(60, sy - p.offsetHeight - 10) + 'px';
    const rb = $('#rushbtn');
    if (rb) rb.onclick = () => { if (G.rush(o)) p.style.display = 'none'; };
    clearTimeout(UI._popT); UI._popT = setTimeout(() => (p.style.display = 'none'), 4000);
  };

  // ---------------- seed picker ----------------
  UI.seedPicker = function (plot) {
    const p = $('#popover');
    const L = G.state().lvl;
    p.innerHTML = '<div class="pt">Choose seeds</div><div class="seeds"></div>';
    const box = $('.seeds', p);
    for (const [id, c] of Object.entries(IP.CROPS)) {
      const locked = c.lvl > L;
      const b = el('button', 'seed' + (locked ? ' locked' : ''));
      b.appendChild(icon('crop', id, 46).cloneNode ? cloneCanvas(icon('crop', id, 46)) : icon('crop', id, 46));
      b.appendChild(el('div', 'sn', c.name));
      b.appendChild(el('div', 'ss', locked ? `Level ${c.lvl}` : `${coinSpan(c.seed)} · ${durTxt(c.time)}`));
      b.title = locked ? `Unlocks at level ${c.lvl}` : `${c.name}: costs ${c.seed}, grows in ${durTxt(c.time)}, yields ${c.yield} × ${IP.RES[id].price} coins, +${c.xp} XP`;
      if (!locked) b.onclick = () => {
        IP.Audio.play('click');
        UI.setTool('plant', id);
        if (plot) G.requestPlant(plot, id);
      };
      box.appendChild(b);
    }
    p.style.display = 'block';
    p.style.left = Math.max(8, (window.innerWidth - p.offsetWidth) / 2) + 'px';
    p.style.top = Math.max(60, window.innerHeight - p.offsetHeight - 110) + 'px';
    clearTimeout(UI._popT);
  };

  // ---------------- modal ----------------
  UI.modal = null;
  function openModal(name, title, iconId, bodyBuilder, wide) {
    const root = $('#modal-root');
    root.innerHTML = '';
    const m = el('div', 'modal' + (wide ? ' wide' : ''));
    m.innerHTML = `<div class="mh"><span class="mi"></span><h2>${title}</h2><div class="mmoney">${coinSpan(G.state().coins)} <span class="cn"><i class="ic-pearl"></i>${G.state().pearls}</span></div><button class="x" title="Close">✕</button></div><div class="mb"></div>`;
    if (iconId) $('.mi', m).appendChild(toolIcon(iconId));
    $('.x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    root.appendChild(m);
    root.style.display = 'flex';
    UI.modal = name;
    $('#popover').style.display = 'none';
    IP.Audio.play('open');
    bodyBuilder($('.mb', m));
  }
  UI.refreshModalMoney = function () {
    const mm = $('.mmoney'); if (mm) mm.innerHTML = `${coinSpan(G.state().coins)} <span class="cn"><i class="ic-pearl"></i>${G.state().pearls}</span>`;
  };
  UI.closeModal = function () { $('#modal-root').style.display = 'none'; $('#modal-root').innerHTML = ''; UI.modal = null; };

  function tabs(container, list, active, onPick) {
    const t = el('div', 'tabs');
    for (const [id, label] of list) {
      const b = el('button', 'tab' + (id === active ? ' on' : ''), label);
      b.onclick = () => { IP.Audio.play('click'); onPick(id); };
      t.appendChild(b);
    }
    container.appendChild(t);
  }

  // ---------------- SHOP (styled after the reference "Island Shop" window) ----------------
  const FLOWERS = new Set(['hibiscus', 'sunflowers', 'orchids', 'fern', 'bird_paradise']);
  const SHOP_TABS = [['animal', 'Animals'], ['seeds', 'Crops'], ['tree', 'Trees'], ['flowers', 'Flowers'], ['decor', 'Decorative'], ['building', 'Buildings'], ['expand', 'Expand']];
  const longDur = (sec) => {
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s2 = sec % 60;
    if (sec < 120 && sec >= 60 && sec % 60) return `${sec} seconds`;
    const part = (n, w) => (n ? `${n} ${w}${n > 1 ? 's' : ''}` : '');
    return [part(d, 'day'), part(h, 'hour'), part(m, 'minute'), d || h ? '' : part(s2, 'second')].filter(Boolean).slice(0, 2).join(' ');
  };
  const fitCache = new Map();
  function bigIcon(kind, id, size) {
    // draw once at a known scale, measure the painted area, then redraw so the picture fills the tile
    const dpr = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
    const paint = (c) => {
      const head = kind === 'item' && A.SHOP_HEAD && A.SHOP_HEAD[id];
      if (head && head.img.complete && head.img.naturalWidth) { c.drawImage(head.img, head.sx, head.sy, head.sw, head.sh, -head.sw / 2, -head.sh * 0.62, head.sw, head.sh); return; }
      const pic = kind === 'item' && A.SHOP_PIC && A.SHOP_PIC[id];
      if (pic && pic.complete && pic.naturalWidth) c.drawImage(pic, -pic.naturalWidth / 2, -pic.naturalHeight * 0.62, pic.naturalWidth, pic.naturalHeight);
      else if (kind === 'res') A.icon(c, id);
      else if (IP.ITEMS[id].cat === 'animal') A.animal(c, id, 0, 0, false, 1, 0.5);
      else A.drawItem(c, { id, v: 0, lvl: 1 }, 0, true);
    };
    const key = kind + ':' + id;
    let box = fitCache.get(key);
    if (!box) {
      const T = 400, tc = document.createElement('canvas'); tc.width = tc.height = T;
      const x = tc.getContext('2d'); x.translate(T / 2, T * 0.62); paint(x);
      const d = x.getImageData(0, 0, T, T).data;
      let x0 = T, y0 = T, x1 = 0, y1 = 0;
      for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2) if (d[(yy * T + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
      if (x1 <= x0) { x0 = 0; y0 = 0; x1 = T; y1 = T; }
      box = { cx: (x0 + x1) / 2 - T / 2, cy: (y0 + y1) / 2 - T * 0.62, w: x1 - x0 + 2, h: y1 - y0 + 2 };
      fitCache.set(key, box);
    }
    const cv = document.createElement('canvas');
    cv.width = cv.height = Math.round(size * dpr); cv.style.width = cv.style.height = size + 'px';
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const sc = Math.min(size / box.w, size / box.h) * 0.94;
    c.translate(size / 2, size / 2); c.scale(sc, sc); c.translate(-box.cx, -box.cy);
    paint(c);
    return cv;
  }
  function tikiCanvas() {
    const s = 96, dpr = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
    const cv = document.createElement('canvas'); cv.width = cv.height = s * dpr; cv.style.width = cv.style.height = s + 'px';
    const c = cv.getContext('2d'); c.scale(dpr, dpr); c.translate(s / 2, s / 2 + 8); c.scale(1.65, 1.65); A.tiki(c);
    return cv;
  }
  function lockCanvas() {
    const s = 30, cv = document.createElement('canvas'); cv.width = cv.height = s * 2; cv.style.width = cv.style.height = s + 'px';
    const c = cv.getContext('2d'); c.scale(2, 2); c.translate(15, 16);
    c.lineWidth = 3.2; c.strokeStyle = '#5a5a5a'; c.beginPath(); c.arc(0, -4, 5.5, Math.PI, 0); c.stroke();
    c.lineWidth = 1.6; c.strokeStyle = '#d8d8d8'; c.beginPath(); c.arc(0, -4, 5.5, Math.PI, 0); c.stroke();
    c.fillStyle = '#b8b8b8'; c.strokeStyle = '#4a4a4a'; c.lineWidth = 1.4; c.beginPath(); c.roundRect ? c.roundRect(-8, -4, 16, 13, 2.5) : c.rect(-8, -4, 16, 13); c.fill(); c.stroke();
    c.fillStyle = '#3a3a3a'; c.beginPath(); c.arc(0, 1, 2, 0, Math.PI * 2); c.fill(); c.fillRect(-0.9, 1, 1.8, 4.5);
    return cv;
  }
  UI.shopTab = 'seeds';
  UI.shopPage = 0;
  UI.openShop = function (tab) {
    if (tab) UI.shopTab = tab;
    UI.shopPage = 0;
    const root = $('#modal-root');
    root.innerHTML = '';
    const m = el('div', 'modal shopm');
    m.innerHTML = `<div class="shop-head"><div class="shop-tiki"></div><h2>Island Shop</h2><div class="shop-money"></div></div>
      <button class="shop-x" title="Close"><svg viewBox="0 0 40 40"><path d="M8 13 L13 8 L20 15 L27 8 L32 13 L25 20 L32 27 L27 32 L20 25 L13 32 L8 27 L15 20 Z" fill="#e8261d" stroke="#7a0e08" stroke-width="2.5" stroke-linejoin="round"/><path d="M11 13 L13 11 L20 18" stroke="#ff8a7a" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>
      <div class="shop-tabs"></div><div class="shop-body"></div>
      <button class="shop-arrow left" title="Previous page"><svg viewBox="0 0 50 60"><path d="M44 20 H22 V6 L4 30 L22 54 V40 H44 Z" fill="#fff" stroke="#e07a22" stroke-width="4" stroke-linejoin="round"/></svg></button>
      <button class="shop-arrow right" title="Next page"><svg viewBox="0 0 50 60"><path d="M6 20 H28 V6 L46 30 L28 54 V40 H6 Z" fill="#fff" stroke="#e07a22" stroke-width="4" stroke-linejoin="round"/></svg></button>
      <div class="shop-tip"></div>`;
    $('.shop-tiki', m).appendChild(tikiCanvas());
    $('.shop-x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    $('.shop-arrow.left', m).onclick = () => { IP.Audio.play('click'); UI.shopPage--; UI.renderShop(); };
    $('.shop-arrow.right', m).onclick = () => { IP.Audio.play('click'); UI.shopPage++; UI.renderShop(); };
    root.appendChild(m);
    root.style.display = 'flex';
    UI.modal = 'shop';
    $('#popover').style.display = 'none';
    IP.Audio.play('open');
    UI.renderShop();
  };
  UI.renderShop = function () {
    const m = $('.modal.shopm'); if (!m) return;
    const S = G.state(), L = S.lvl;
    $('.shop-money', m).innerHTML = `<div class="sm"><i class="ic-coin"></i>${fmt(S.coins)}</div><div class="sm"><i class="ic-pearl"></i>${fmt(S.pearls)}</div>`;
    const tb = $('.shop-tabs', m); tb.innerHTML = '';
    for (const [id, label] of SHOP_TABS) {
      const b = el('button', 'stab' + (id === UI.shopTab ? ' on' : ''), label);
      b.onclick = () => { IP.Audio.play('click'); UI.shopTab = id; UI.shopPage = 0; UI.renderShop(); };
      tb.appendChild(b);
    }
    const body = $('.shop-body', m); body.innerHTML = '';
    const oldNote = $('.shop-head .shop-note', m); if (oldNote) oldNote.remove();
    const tip = $('.shop-tip', m); tip.style.display = 'none';
    const cards = [];
    const card = (o) => cards.push(o);
    if (UI.shopTab === 'seeds') {
      for (const [id, c] of Object.entries(IP.CROPS)) {
        card({ name: c.name, lvl: c.lvl, img: () => bigIcon('res', id, 74), cost: c.seed, desc: IP.RES[id].desc || '',
          lines: [`Time: ${longDur(c.time)}`, `Harvest <i class="ic-coin sm"></i>${c.yield * IP.RES[id].price}`],
          onBuy: () => {
            UI.closeModal(); UI.setTool('plant', id);
            const pl = UI.pendingPlot; UI.pendingPlot = null;
            if (pl && G.obj(pl.uid) && pl.state !== 'fallow' && !pl.crop && !pl.pendingCrop) G.requestPlant(pl, id);
          } });
      }
      card({ name: 'Farm Plot', lvl: 1, img: () => bigIcon('item', 'plot', 70), cost: IP.ITEMS.plot.cost, desc: 'Plow grass into a new plot for your seeds.', btn: 'Plow',
        lines: ['Plow new soil', 'on the grass'], onBuy: () => { UI.closeModal(); UI.setTool('plow'); } });
    } else if (UI.shopTab === 'expand') {
      const cur = IP.EXPANSIONS[S.expand], nx = IP.EXPANSIONS[S.expand + 1];
      const box = el('div', 'expandbox');
      box.innerHTML = `<p>Your island: <b>${cur.name}</b> (size ${S.expand + 1} of ${IP.EXPANSIONS.length})</p>`;
      if (nx) {
        const can = L >= nx.lvl;
        box.innerHTML += `<div class="exnext"><div class="exmap"></div><div><h3>Next: ${nx.name}</h3><p>Grows your island with fresh grass and new beaches.</p><p>Needs level <b>${nx.lvl}</b> · ${coinSpan(nx.cost)}</p></div></div>`;
        const b = el('button', 'sbuy', can ? `Expand for ${fmt(nx.cost)}` : `Reach level ${nx.lvl}`);
        b.disabled = !can;
        b.onclick = () => { if (G.expand()) { UI.closeModal(); IP.R.clampCam(); } };
        box.appendChild(b);
        $('.exmap', box).appendChild(expandMap(S.expand));
      } else box.innerHTML += '<p>Your island is as big as it gets. True paradise!</p>';
      body.appendChild(box);
    } else {
      let items = Object.entries(IP.ITEMS).filter(([id, it]) => id !== 'barn' && (
        UI.shopTab === 'flowers' ? FLOWERS.has(id) : UI.shopTab === 'decor' ? it.cat === 'decor' && !FLOWERS.has(id) : it.cat === UI.shopTab));
      items.sort((a, b) => a[1].lvl - b[1].lvl || a[1].cost - b[1].cost);
      for (const [id, it] of items) {
        let lines = [zoneLabel(it.zone)];
        if (it.produce) lines = [`Time: ${longDur(it.produce.time)}`, `Harvest <i class="ic-coin sm"></i>${it.produce.n * IP.RES[it.produce.res].price}`];
        let disabled = '';
        if (it.cat === 'animal' && G.animalCount() >= G.barnCap()) disabled = 'Barn is full';
        card({ name: it.name, lvl: it.lvl, img: () => bigIcon('item', id, 76), cost: it.cost, desc: it.desc || (it.produce ? `Gives ${IP.RES[it.produce.res].name.toLowerCase()}.` : ''), lines, disabled, onBuy: () => UI.startPlace(id) });
      }
      if (UI.shopTab === 'animal') {
        const n = el('div', 'shop-note', `Barn space: <b>${G.animalCount()}/${G.barnCap()}</b> animals · <a href="#" id="go-barn">Upgrade barn</a>`);
        $('.shop-head', m).appendChild(n);
        $('#go-barn', n).onclick = (e) => { e.preventDefault(); UI.openBarn(); };
      }
    }
    const per = window.innerWidth < 640 ? 4 : 9;
    const pages = Math.max(1, Math.ceil(cards.length / per));
    UI.shopPage = Math.max(0, Math.min(pages - 1, UI.shopPage));
    $('.shop-arrow.left', m).style.visibility = UI.shopPage > 0 && cards.length ? 'visible' : 'hidden';
    $('.shop-arrow.right', m).style.visibility = UI.shopPage < pages - 1 && cards.length ? 'visible' : 'hidden';
    if (!cards.length) return;
    const grid = el('div', 'shop-grid');
    body.appendChild(grid);
    for (const o of cards.slice(UI.shopPage * per, UI.shopPage * per + per)) {
      const locked = o.lvl > L;
      const c = el('div', 'scard' + (locked ? ' locked' : ''));
      c.innerHTML = `<div class="sc-top"><span class="sc-name">${o.name}</span></div><div class="sc-pic"></div>
        <div class="sc-info">${locked ? `${o.lines[0] && o.lines[0].startsWith('Time') ? o.lines[0] + '<br>' : ''}<span class="need">Level Needed: ${o.lvl}</span>` : o.lines.join('<br>')}</div>
        <div class="sc-price"><i class="ic-coin"></i>${fmt(o.cost)}</div>`;
      const pic = o.img(); if (locked) pic.style.filter = 'grayscale(1) brightness(0.75)';
      $('.sc-pic', c).appendChild(pic);
      const b = el('button', 'sbuy' + (locked ? ' lockb' : ''), locked ? '' : o.btn || 'Buy');
      if (locked) { b.appendChild(lockCanvas()); b.disabled = true; }
      else if (o.disabled) { b.disabled = true; b.title = o.disabled; }
      b.onclick = () => { IP.Audio.play('click'); o.onBuy(); };
      c.appendChild(b);
      if (o.desc) {
        c.onmouseenter = () => {
          tip.textContent = locked ? `Unlocks at level ${o.lvl}. ${o.desc}` : o.desc;
          const mr = m.getBoundingClientRect(), cr = c.getBoundingClientRect();
          tip.style.display = 'flex';
          tip.style.left = Math.min(mr.width - 250, cr.left - mr.left + cr.width * 0.42) + 'px';
          tip.style.top = (cr.bottom - mr.top - 22) + 'px';
        };
        c.onmouseleave = () => { tip.style.display = 'none'; };
      }
      grid.appendChild(c);
      const nm = $('.sc-name', c);
      for (let fsz = 23; fsz > 15 && nm.scrollWidth > nm.clientWidth + 1; fsz--) nm.style.fontSize = fsz + 'px';
    }
  };
  const zoneLabel = (z) => ({ grass: 'Place on grass', land: 'Grass or sand', sand: 'Beach only', water: 'Place in the shallows' }[z]);
  function expandMap(level) {
    const s = 120, c = document.createElement('canvas'); c.width = c.height = s * 2; c.style.width = c.style.height = s + 'px';
    const x = c.getContext('2d'); x.scale(2, 2);
    const draw = (R, col, stroke) => { x.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2 - Math.PI; const r = IP.coastR(R, a) * 2.6; x.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r * 0.6); } x.closePath(); x.fillStyle = col; x.fill(); if (stroke) { x.setLineDash([4, 3]); x.strokeStyle = stroke; x.lineWidth = 1.5; x.stroke(); x.setLineDash([]); } };
    draw(IP.EXPANSIONS[level + 1].r, 'rgba(246,224,152,0.6)', '#b98a3a');
    draw(IP.EXPANSIONS[level].r, '#f6e098');
    draw(IP.EXPANSIONS[level].r - 1.9, '#8fc941');
    return c;
  }

  // ---------------- INVENTORY ----------------
  UI.invTab = 'harvest';
  UI.openInventory = function (tab) {
    if (tab) UI.invTab = tab;
    openModal('inv', 'My Inventory', 'inv', () => UI.renderInventory(), true);
  };
  UI.renderInventory = function () {
    const mb = $('.modal .mb'); if (!mb) return;
    UI.refreshModalMoney();
    mb.innerHTML = '';
    const S = G.state();
    const nOrd = S.orders.filter((o) => G.canDeliver(o)).length;
    tabs(mb, [['harvest', 'Harvested'], ['orders', 'Orders' + (nOrd ? ` <span class="tb">${nOrd}</span>` : '')]], UI.invTab, (id) => { UI.invTab = id; UI.renderInventory(); });
    if (UI.invTab === 'harvest') {
      const hot = G.hotItems().items;
      const keys = Object.keys(S.inv).filter((k) => S.inv[k] > 0 && IP.RES[k]);
      const order = ['crop', 'fruit', 'animal', 'dish'];
      keys.sort((a, b) => order.indexOf(IP.RES[a].kind) - order.indexOf(IP.RES[b].kind) || a.localeCompare(b));
      const grid = el('div', 'grid inv');
      if (!keys.length) grid.innerHTML = '<div class="empty">Nothing here yet. Harvest crops, collect from trees and animals, or cook dishes!</div>';
      let total = 0;
      for (const k of keys) {
        const n = S.inv[k], price = G.sellPrice(k);
        total += n * price;
        const c = el('div', 'card inv' + (hot.includes(k) ? ' hot' : ''));
        c.innerHTML = `<div class="ct">${IP.RES[k].name}</div><div class="cimg"></div><div class="cnt">×${n}</div><div class="cd">${coinSpan(price)} each${hot.includes(k) ? ' <span class="up">+40%</span>' : ''}</div><div class="cf"></div>`;
        $('.cimg', c).appendChild(resIcon(k, 40));
        const b1 = el('button', 'btn small green', 'Sell 1'); b1.onclick = () => { G.sell(k, 1); };
        const b2 = el('button', 'btn small orange', 'Sell all'); b2.onclick = () => { G.sell(k, n); };
        $('.cf', c).append(b1, b2);
        grid.appendChild(c);
      }
      mb.appendChild(grid);
      if (keys.length) {
        const foot = el('div', 'invfoot');
        foot.innerHTML = `<span>Everything is worth ${coinSpan(total)}</span>`;
        const b = el('button', 'btn orange', 'Sell everything');
        b.onclick = () => UI.confirm(`Sell everything for ${fmt(total)} coins? Keep some for orders and recipes!`, () => { for (const k of Object.keys(S.inv)) G.sell(k, S.inv[k]); });
        foot.appendChild(b);
        mb.appendChild(foot);
      }
    } else {
      const list = el('div', 'orders');
      for (const ord of S.orders) {
        const npc = IP.NPCS.find((n) => n.name === ord.npc) || IP.NPCS[0];
        const can = G.canDeliver(ord);
        const c = el('div', 'order' + (can ? ' can' : ''));
        c.innerHTML = `<div class="onpc"><div class="face" style="background:${npc.col}">${npc.name.split(' ').pop()[0]}</div><b>${ord.npc}</b></div><div class="oitems"></div><div class="orew">${coinSpan(ord.coins)} <span class="cn"><i class="ic-xp"></i>${ord.xp}</span></div><div class="obtn"></div>`;
        const it = $('.oitems', c);
        for (const [r, q] of Object.entries(ord.items)) {
          const have = G.invCount(r);
          const s = el('div', 'oit' + (have >= q ? ' ok' : ''));
          s.appendChild(resIcon(r, 30));
          s.appendChild(el('span', '', `${Math.min(have, q)}/${q}`));
          s.title = IP.RES[r].name;
          it.appendChild(s);
        }
        const b = el('button', 'btn small green', 'Deliver'); b.disabled = !can; b.onclick = () => G.deliver(ord.id);
        const sk = el('button', 'btn small grey skip', 'Skip'); sk.onclick = () => { if (!G.skipOrder(ord.id)) UI.toast('You can skip another order in a few seconds.', 'info'); };
        $('.obtn', c).append(b, sk);
        list.appendChild(c);
      }
      mb.appendChild(list);
      mb.appendChild(el('div', 'note', 'Islanders pay well above market price. New orders arrive as soon as you deliver one. <span id="skipt"></span>'));
      UI.renderOrdersTimer();
    }
  };
  UI.renderOrdersTimer = function () {
    const s = $('#skipt'); if (!s) return;
    const left = (G.state().skipReadyAt || 0) - Date.now();
    s.textContent = left > 0 ? `Next skip in ${Math.ceil(left / 1000)}s.` : '';
  };

  // ---------------- COOKBOOK ----------------
  UI.openCookbook = function (potUid) {
    UI.cookPot = potUid;
    openModal('cook', 'My Cookbook', 'cook', () => UI.renderCookbook(), true);
  };
  UI.renderCookbook = function () {
    const mb = $('.modal .mb'); if (!mb) return;
    mb.innerHTML = '';
    const S = G.state();
    const pots = S.objs.filter((o) => o.id === 'pot');
    const pot = G.obj(UI.cookPot) || pots[0];
    if (!pot) { mb.innerHTML = '<div class="empty">Build a Cooking Pot first.</div>'; return; }
    const pbar = el('div', 'potbar');
    pots.forEach((p, i) => {
      const b = el('button', 'potbtn' + (p === pot ? ' on' : ''), `Pot ${i + 1}: ${p.cook ? (G.isReady(p) ? 'ready!' : UI.fmtTime(p.cook.ready - Date.now())) : 'free'}`);
      b.onclick = () => { UI.cookPot = p.uid; UI.renderCookbook(); };
      pbar.appendChild(b);
    });
    mb.appendChild(pbar);
    if (pot.cook) {
      const rec = IP.RES[pot.cook.rid];
      mb.appendChild(el('div', 'note', G.isReady(pot) ? `<b>${rec.name}</b> is ready – click the pot on your island to collect it.` : `This pot is busy cooking <b>${rec.name}</b> (${UI.fmtTime(pot.cook.ready - Date.now())} left).`));
    }
    const list = el('div', 'recipes');
    for (const rec of IP.RECIPES) {
      const locked = rec.lvl > S.lvl;
      const can = !locked && G.canCook(rec) && !pot.cook;
      const c = el('div', 'recipe' + (locked ? ' locked' : '') + (can ? ' can' : ''));
      c.innerHTML = `<div class="rimg"></div><div class="rbody"><div class="rn">${IP.RES[rec.id].name}</div><div class="rneeds"></div></div><div class="rinfo">⏱ ${durTxt(rec.time)}<br>${coinSpan(IP.RES[rec.id].price)}<br><span class="cn"><i class="ic-xp"></i>${rec.xp}</span></div><div class="rbtn"></div>`;
      $('.rimg', c).appendChild(resIcon(rec.id, 44));
      const nd = $('.rneeds', c);
      for (const [r, q] of Object.entries(rec.needs)) {
        const have = G.invCount(r);
        const s = el('span', 'need' + (have >= q ? ' ok' : ''));
        s.appendChild(resIcon(r, 20)); s.appendChild(document.createTextNode(`${Math.min(have, q)}/${q}`));
        s.title = IP.RES[r].name;
        nd.appendChild(s);
      }
      if (locked) $('.rbtn', c).innerHTML = `<span class="lock">🔒 Lv ${rec.lvl}</span>`;
      else { const b = el('button', 'btn small green', 'Cook'); b.disabled = !can; b.onclick = () => { if (G.cook(pot.uid, rec.id)) { UI.toast(`${IP.RES[rec.id].name} is cooking!`, 'good'); UI.renderCookbook(); } }; $('.rbtn', c).appendChild(b); }
      list.appendChild(c);
    }
    mb.appendChild(list);
  };

  // ---------------- BARN ----------------
  UI.openBarn = function () {
    openModal('barn', 'Barn', null, (mb) => {
      const S = G.state();
      const cur = IP.BARN[S.barnLvl - 1], nx = IP.BARN[S.barnLvl];
      const box = el('div', 'barnbox');
      const img = document.createElement('canvas'); const dpr = 2; img.width = 220 * dpr; img.height = 150 * dpr; img.style.width = '220px'; img.style.height = '150px';
      const x = img.getContext('2d'); x.scale(dpr, dpr); x.translate(110, 110); A.barn(x, S.barnLvl, 0);
      box.appendChild(img);
      const info = el('div', 'barninfo');
      const animals = {};
      S.objs.forEach((o) => { if (IP.ITEMS[o.id].cat === 'animal') animals[o.id] = (animals[o.id] || 0) + 1; });
      info.innerHTML = `<h3>${cur.name}</h3><p>Houses <b>${G.animalCount()}/${cur.cap}</b> animals.</p><div class="alist">${Object.entries(animals).map(([id, n]) => `<span>${IP.ITEMS[id].name} ×${n}</span>`).join('') || '<i>No animals yet</i>'}</div>`;
      if (nx) {
        info.innerHTML += `<div class="up-next">Upgrade to <b>${nx.name}</b>: room for ${nx.cap} animals<br>Needs level ${nx.lvl} · ${coinSpan(nx.cost)}</div>`;
        const b = el('button', 'btn green', S.lvl >= nx.lvl ? `Upgrade for ${fmt(nx.cost)}` : `Reach level ${nx.lvl}`);
        b.disabled = S.lvl < nx.lvl;
        b.onclick = () => { if (G.upgradeBarn()) UI.openBarn(); };
        info.appendChild(b);
      } else info.innerHTML += '<p>This is the grandest barn on the seven seas!</p>';
      box.appendChild(info);
      mb.appendChild(box);
    });
  };

  // ---------------- CUSTOMIZE ----------------
  UI.openCustomize = function () {
    openModal('look', 'Customize Islander', 'look', (mb) => {
      const S = G.state();
      const box = el('div', 'lookbox');
      const prev = document.createElement('canvas'); prev.width = 240; prev.height = 300; prev.style.width = '120px'; prev.style.height = '150px';
      const drawPrev = () => { const x = prev.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 120, 150); x.translate(60, 128); x.scale(2.2, 2.2); A.avatar(x, S.look, 0, 0, 0, 0); };
      box.appendChild(prev);
      const opts = el('div', 'lookopts');
      const rows = [
        ['skin', 'Skin', ['#ffe0c4', '#f2c49b', '#d9a06e', '#b07a4a', '#8a5a34', '#5e3b22']],
        ['hair', 'Hair', ['#2b1d14', '#5a3418', '#a8642a', '#e8c25a', '#d9452b', '#7a4fb0', '#2f6fd8', '#f0f0f0']],
        ['shirt', 'Shirt', ['#e8582a', '#e8322c', '#2fb5c8', '#3fa83a', '#ffd23f', '#c2417a', '#6c4fb0', '#ffffff']],
        ['pants', 'Pants', ['#3f6fb5', '#2b3a5a', '#8a5a2b', '#3fa83a', '#d9c3a0', '#333333']],
      ];
      for (const [key, label, cols] of rows) {
        const r = el('div', 'lrow', `<span>${label}</span>`);
        for (const col of cols) {
          const b = el('button', 'sw' + (S.look[key] === col ? ' on' : ''));
          b.style.background = col;
          b.onclick = () => { S.look[key] = col; r.querySelectorAll('.sw').forEach((x) => x.classList.remove('on')); b.classList.add('on'); drawPrev(); drawPortrait(); IP.Audio.play('click'); };
          r.appendChild(b);
        }
        opts.appendChild(r);
      }
      box.appendChild(opts);
      mb.appendChild(box);
      drawPrev();
    });
  };

  // ---------------- SETTINGS / HELP ----------------
  UI.openSettings = function () {
    openModal('settings', 'Settings & Help', null, (mb) => {
      mb.innerHTML = `
        <div class="help">
          <h3>How to play</h3>
          <ul>
            <li><b>Plow</b> grass with the shovel, then <b>plant</b> seeds. Your islander walks over and does the work – you can queue up lots of jobs.</li>
            <li><b>Harvest</b> ripe crops before they wilt. Collect from <b>trees</b> and <b>animals</b> when they show fruit or a bubble.</li>
            <li><b>Sell</b> goods from the chest, or deliver <b>orders</b> for much better prices. Watch the <b>market buzz</b> for +40% items.</li>
            <li>Build a <b>Cooking Pot</b> (level 2) and cook recipes worth far more than their ingredients.</li>
            <li>Comb the <b>beach</b> for shells, starfish, bottles and treasure. Green <b>Ducats</b> finish any timer instantly.</li>
            <li><b>Expand</b> your island and upgrade your <b>barn</b> as you level up.</li>
          </ul>
          <h3>Controls</h3>
          <p>Drag to pan · scroll or pinch to zoom · Q/E rotate · 1–5 tools · S shop · I inventory · C cookbook · H find islander · Esc cancel.</p>
          <p>Your island saves automatically in this browser, and keeps growing while you're away.</p>
        </div>
        <div class="setrow"><button class="btn red" id="reset">Start a new island</button></div>`;
      $('#reset').onclick = () => UI.confirm('Erase this island and start over? This cannot be undone.', () => G.reset());
    });
  };

  // ---------------- confirm / level up ----------------
  UI.confirm = function (text, onYes) {
    openModal('confirm', 'Are you sure?', null, (mb) => {
      mb.innerHTML = `<p class="ctext">${text}</p><div class="crow"></div>`;
      const y = el('button', 'btn green', 'Yes'), n = el('button', 'btn grey', 'No');
      y.onclick = () => { UI.closeModal(); onYes(); };
      n.onclick = () => UI.closeModal();
      $('.crow', mb).append(y, n);
    });
  };
  UI.levelUp = function (lvl, bonus) {
    IP.Audio.play('levelup');
    const unlocked = [];
    for (const [id, c] of Object.entries(IP.CROPS)) if (c.lvl === lvl) unlocked.push(['crop', id, c.name]);
    for (const [id, it] of Object.entries(IP.ITEMS)) if (it.lvl === lvl) unlocked.push(['item', id, it.name]);
    for (const r of IP.RECIPES) if (r.lvl === lvl) unlocked.push(['res', r.id, IP.RES[r.id].name + ' recipe']);
    const ex = IP.EXPANSIONS.find((e) => e.lvl === lvl); const bn = IP.BARN.find((b) => b.lvl === lvl);
    setTimeout(() => {
      openModal('levelup', 'Level Up!', null, (mb) => {
        mb.innerHTML = `<div class="lvup"><div class="bigstar"><span>${lvl}</span></div><p>You reached <b>level ${lvl}</b>! Bonus: ${coinSpan(bonus)} and <span class="cn"><i class="ic-pearl"></i>1 Ducat</span></p>${unlocked.length ? '<h3>New in the shop</h3>' : ''}<div class="unl"></div>${ex ? `<p class="note">You can now expand to <b>${ex.name}</b>!</p>` : ''}${bn ? `<p class="note">Barn upgrade available: <b>${bn.name}</b>.</p>` : ''}</div>`;
        const u = $('.unl', mb);
        for (const [k, id, name] of unlocked) { const s = el('div', 'ui-unl'); s.appendChild(cloneCanvas(icon(k, id, 48))); s.appendChild(el('span', '', name)); u.appendChild(s); }
        const b = el('button', 'btn green', 'Awesome!'); b.onclick = () => UI.closeModal();
        mb.appendChild(b);
      });
    }, 600);
  };
  UI.welcome = function (isNew, offline) {
    if (isNew) {
      openModal('welcome', 'Welcome to Island Paradise!', null, (mb) => {
        mb.innerHTML = `<div class="welcome"><p>You've washed up on a tiny tropical island with a shack, a couple of palms and a chicken. Time to turn it into paradise!</p>
        <ul><li>Some raspberries are already ripe – <b>click them</b> to harvest.</li><li>Follow the <b>goals</b> on the left for rewards.</li><li>Drag to look around, scroll to zoom.</li></ul></div>`;
        const b = el('button', 'btn green', "Let's go!"); b.onclick = () => UI.closeModal();
        mb.appendChild(b);
      });
    } else if (offline > 120) {
      UI.toast(`Welcome back! You were away for ${UI.fmtTime(offline * 1000)}. Your island kept growing.`, 'good');
    }
  };
})(window.IP);
