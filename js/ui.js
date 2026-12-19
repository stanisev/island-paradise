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
  // the person's painted UI sprites (img/ui_*.webp), or null when missing
  const uiImg = (key, cls) => { const u = IP.ASSET_URLS && IP.ASSET_URLS['ui_' + key]; if (!u) return null; const im = new Image(); im.src = u; im.alt = ''; im.draggable = false; if (cls) im.className = cls; return im; };
  UI.uiImg = uiImg;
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
    { id: 'fish', img: 'fishing', tip: 'Fishing Tackle (F)' },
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
        <div class="islandname" title="Rename your island" role="button" tabindex="0">My Island</div>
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
      <div class="cardbtns"><button class="cbtn" id="b-goal" title="Goal"></button><button class="cbtn" id="b-buzz" title="Market buzz"></button></div>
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
      <button class="flipbtn" id="flipbtn" title="Flip to the other side"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M10 4v16L3 17V7z" fill="#3fa8e8" stroke="#2b1a0e" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 4v16l7-3V7z" fill="#fff5d8" stroke="#2b1a0e" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 2.5h10M15 1l2 1.5-2 1.5" fill="none" stroke="#2b1a0e" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="queue-ind" id="queue-ind"></div>
      <div class="hint" id="hint"></div>
      <div class="tooltip" id="tooltip"></div>
      <div class="toasts" id="toasts"></div>
      <div class="popover" id="popover"></div>
      <div class="modal-root" id="modal-root"></div>
    `;
    // top bar painted by the person (References/nav-bar-v3.png): text and the XP fill sit on its slots
    const U = IP.ASSET_URLS || {};
    if (U.nav_bar) { const top = $('.topbar'); top.classList.add('navimg'); top.classList.remove('panel-wood'); top.style.backgroundImage = `url(${U.nav_bar})`;
      if (U.nav_star) { const st = el('div', 'navstar', ''); st.style.backgroundImage = `url(${U.nav_star})`; top.appendChild(st); } }
    if (U.icon_ducat) document.documentElement.style.setProperty('--ducat', `url(${U.icon_ducat})`);
    if (U.icon_coin) document.documentElement.style.setProperty('--coin', `url(${U.icon_coin})`); // the smiling coin from the nav bar
    // corner buttons painted by the person (References/settings-icon.png)
    if (U.sb_music) {
      document.body.classList.add('sbimg');
      for (const k of ['music', 'sfx', 'full', 'set', 'rotl', 'rotr', 'zin', 'zout', 'home']) {
        const b = $('#b-' + k); if (!b || !U['sb_' + k]) continue;
        b.classList.add('sbsprite'); b.textContent = '';
        const im = new Image(); im.src = U['sb_' + k]; im.alt = ''; im.draggable = false; b.appendChild(im);
      }
    }
    { const im = uiImg('rotate'); const fb = $('#flipbtn'); if (im && fb) { fb.innerHTML = ''; fb.classList.add('sprite'); fb.appendChild(im); } }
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
    // the person's Goal and Market Buzz buttons (References/goal-market-buz.png) show and hide their cards
    for (const [b, k] of [['#b-goal', 'goal_btn'], ['#b-buzz', 'buzz_btn']]) { const im = uiImg(k); if (im) $(b).appendChild(im); else $(b).textContent = b === '#b-goal' ? '★' : '📣'; }
    const cards = () => { const st = G.state().settings; if (!st.cards) st.cards = { goal: true, buzz: false }; return st.cards; };
    UI.applyCards = function () {
      const c = cards();
      $('#goal').classList.toggle('shut', !c.goal); $('#market').classList.toggle('shut', !c.buzz);
      $('#b-goal').classList.toggle('on', !!c.goal); $('#b-buzz').classList.toggle('on', !!c.buzz);
      UI.layoutCorners();
    };
    $('#b-goal').onclick = () => { const c = cards(); c.goal = !c.goal; IP.Audio.play('click'); UI.applyCards(); G.save && G.save(); };
    $('#b-buzz').onclick = () => { const c = cards(); c.buzz = !c.buzz; IP.Audio.play('click'); UI.applyCards(); G.save && G.save(); };
    UI.applyCards();
    $('#modal-root').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal-root') UI.closeModal(); });

    G.on('hud', UI.updateHud);
    const isl = $('.islandname'); isl.textContent = G.islandName();
    isl.onclick = () => { IP.Audio.play('click'); UI.renameIsland(); };
    isl.onkeydown = (e) => { if (e.key === 'Enter') isl.onclick(); };
    G.on('inv', () => { UI.updateBadge(); if (UI.modal === 'inv') UI.renderInventory(); if (UI.modal === 'cook') UI.renderCookbook(); });
    G.on('toast', (m, k) => UI.toast(m, k));
    G.on('pirates', (lost) => { UI.pirates(lost); IP.Audio && IP.Audio.play('error'); });
    G.on('goal', (g) => { UI.toast(`Goal complete: ${g.text}! +${g.coins} coins${g.pearls ? ' +1 Ducat' : ''}`, 'goal'); IP.Audio.play('goal'); UI.renderGoal(true); });
    G.on('goalprog', () => UI.renderGoal());
    G.on('levelup', (l, bonus) => UI.levelUp(l, bonus));
    G.on('queue', UI.updateQueue);
    UI.updateHud(); UI.renderGoal(); UI.setTool('hand'); UI.refreshSettingsBtns(); UI.updateBadge(); UI.renderMarket();
    drawPortrait();
    UI.layoutCorners(); setTimeout(UI.layoutCorners, 300);
    setInterval(() => { UI.layoutCorners(); UI.renderMarket(); UI.updateBadge(); if (UI.modal === 'inv') UI.renderOrdersTimer(); }, 1000);
  };

  // the small corner buttons as two 2x2 blocks with the same right edge as the top bar, so their columns line
  // up: sound/music over full screen/settings right under the Ducats, and the camera block level with the
  // toolbar's bottom beside the barn button. If the toolbar reaches under it (phones), it sits above the toolbar.
  UI.layoutCorners = function () {
    const top = $('.topbar'), tb = $('#toolbar'), side = $('.sidebtns'), cam = $('.camctl');
    if (!top || !tb || !side || !cam) return;
    side.classList.add('rowed'); cam.classList.add('rowed');
    const W = window.innerWidth, br = top.getBoundingClientRect(), tr = tb.getBoundingClientRect();
    const right = Math.max(6, Math.round(W - br.right));
    side.style.top = Math.round(br.bottom + 6) + 'px'; side.style.right = right + 'px'; side.style.left = 'auto';
    const ch = cam.offsetHeight, cw = cam.offsetWidth, camLeft = W - right - cw;
    cam.style.right = right + 'px'; cam.style.left = 'auto'; cam.style.bottom = 'auto';
    let camTop = Math.round(camLeft >= tr.right + 8 ? tr.bottom - ch : tr.top - ch - 8);
    // short screens (phones on their side): if the two blocks would meet, lay them out as single rows
    side.classList.remove('flat'); cam.classList.remove('flat');
    if (camTop < side.getBoundingClientRect().bottom + 6) {
      side.classList.add('flat'); cam.classList.add('flat');
      const fh = cam.offsetHeight, fw = cam.offsetWidth;
      camTop = Math.round(W - right - fw >= tr.right + 8 ? tr.bottom - fh : tr.top - fh - 8);
    }
    cam.style.top = camTop + 'px';
    // card buttons down the left; each card opens beside its button
    const cb = $('.cardbtns'); if (!cb) return;
    const left = Math.max(6, Math.round(br.left < 60 ? 6 : Math.min(br.left, 10)));
    cb.style.top = Math.round(br.bottom + 6) + 'px'; cb.style.left = left + 'px';
    const gl = left + cb.offsetWidth + 8;
    const gb = $('#b-goal').getBoundingClientRect(), bb = $('#b-buzz').getBoundingClientRect();
    const g = $('#goal'), m = $('#market');
    g.style.left = gl + 'px'; g.style.top = Math.round(gb.top) + 'px';
    m.style.left = gl + 'px'; m.style.top = Math.round(!g.classList.contains('shut') ? Math.max(bb.top, gb.top + g.offsetHeight + 8) : bb.top) + 'px';
  };
  window.addEventListener('resize', () => UI.layoutCorners());

  function drawPortrait() {
    const p = $('.portrait'); p.innerHTML = '';
    const s = 40, dpr = Math.min(2, window.devicePixelRatio || 1);
    const c = document.createElement('canvas'); c.width = c.height = s * dpr; c.style.width = c.style.height = s + 'px';
    const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(s / 2, s + 22); x.scale(0.85, 0.85);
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
    $('#xpfill').style.width = ($('.topbar.navimg') ? 7 + pct * 0.93 : pct) + '%'; // the fill starts under the star
    $('#xptxt').textContent = `${fmt(S.xp)} / ${fmt(need)} XP`;
    $('#coins').textContent = S.coins >= 100e6 ? (S.coins / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : fmt(S.coins); // up to 99,999,999 fits the slot; past that it shortens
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
    if (id === 'fish') return UI.openTackle && UI.openTackle();
    if (id === 'barn') {
      // Move tool holding an animal: the barn button puts it inside
      const mv = IP.R.moving && IP.R.moving.o;
      if (UI.tool === 'move' && mv && IP.ITEMS[mv.id].cat === 'animal') {
        if (G.storeAnimal(mv.uid)) { IP.R.moving = null; IP.R.ghost = null; UI.toast(`${G.animalName(mv)} is resting in the barn.`, 'good'); }
        return;
      }
      return UI.openBarn();
    }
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
    if (id === 'fert' && opt) UI.fertKind = opt;
    IP.R.ghost = null;
    document.querySelectorAll('.tool').forEach((b) => b.classList.toggle('active', b.dataset.tool === id || ((id === 'place' || id === 'plant' || id === 'fert') && b.dataset.tool === 'shop')));
    const c = IP.CROPS[UI.seed];
    const hints = {
      hand: '',
      plow: 'Click on grass to plow a new plot (15 coins). Right-click or Esc to stop.',
      plant: c ? `Planting <b>${c.name}</b> (${c.seed} coins each). Click plowed plots. Right-click or Esc to stop.` : '',
      move: 'Click something to pick it up, then click where it should go. Hover it and press the round button to flip it.',
      remove: 'Click something to remove it. You get part of its price back.',
      fert: IP.FERTS[UI.fertKind] ? `Using <b>${IP.FERTS[UI.fertKind].name}</b> (${IP.FERTS[UI.fertKind].d} Ducat${IP.FERTS[UI.fertKind].d > 1 ? 's' : ''} each). ${IP.FERTS[UI.fertKind].on === 'fish' ? 'Click a fishing trap, or the sea for a new pool.' : `Click a growing ${IP.FERTS[UI.fertKind].on === 'tree' ? 'tree' : 'crop'}.`} Right-click or Esc to stop.` : '',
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
    if (pick.type === 'find') return `<b>${{ shell: 'Conch shell', star: 'Starfish', bottle: 'Message in a bottle', shipbottle: 'Ship in a bottle', gem: 'Sparkling gem!', boot: 'Old boot', can: 'Tin can', chest: 'Treasure chest!' }[pick.f.kind] || (pick.f.kind.startsWith('mat_') ? IP.MATS[pick.f.kind.slice(4)].name + ' for the barn!' : 'Something shiny')}</b><br><small>Click to pick it up</small>`;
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
    if (it.cat === 'animal') {
      // name, three hearts, experience meter and the countdown to the next harvest
      const ready = G.isReady(o);
      if (it.pet) return `<div class="abub"><b>${G.animalName(o)}</b>${o.name ? `<small class="ak">${it.name}</small>` : ''}<div class="hearts">${UI.heartsHtml(3)}</div><small>Your pet – just here to keep you company</small></div>`;
      return `<div class="abub"><b>${G.animalName(o)}</b>${o.name ? `<small class="ak">${it.name}</small>` : ''}
        <div class="hearts">${UI.heartsHtml(G.animalHearts(o))}</div>
        <div class="b-xp"><span class="lv">${G.animalLevel(o)}</span><div class="bar"><i style="width:${Math.round(G.animalXpFrac(o) * 100)}%"></i></div></div>
        <small>${ready ? `${IP.RES[it.produce.res].name} ready – click to collect` : `${IP.RES[it.produce.res].name} in ${UI.fmtTime(o.next - Date.now())}`}</small></div>`;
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
    if (o.id === 'barn') return `<b>${IP.BARN[G.state().barnLvl - 1].name}</b><br><small>Animals outside: ${G.animalCount()}/${G.barnCap()} · inside: ${G.storedAnimals().length} · click to open</small>`;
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
    for (const [id, c] of Object.entries(IP.CROPS).sort((a, b) => a[1].lvl - b[1].lvl)) {
      const locked = c.lvl > L, cs = G.cropStats(id);
      const b = el('button', 'seed' + (locked ? ' locked' : ''));
      b.appendChild(icon('crop', id, 46).cloneNode ? cloneCanvas(icon('crop', id, 46)) : icon('crop', id, 46));
      b.appendChild(el('div', 'sn', c.name));
      b.appendChild(el('div', 'ss', locked ? `Level ${c.lvl}` : `${coinSpan(c.seed)} · ${durTxt(cs.time)}`));
      b.title = locked ? `Unlocks at level ${c.lvl}` : `${c.name}: costs ${c.seed}, grows in ${durTxt(cs.time)}, yields ${cs.yield} × ${IP.RES[id].price} coins, +${cs.xp} XP`;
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
    spriteX($('.x', m));
    $('.x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    root.appendChild(m);
    root.style.display = 'flex';
    UI.modal = name;
    $('#popover').style.display = 'none';
    IP.Audio.play('open');
    bodyBuilder($('.mb', m));
  }
  function spriteX(b) { const im = uiImg('x'); if (b && im) { b.textContent = ''; b.classList.add('xsprite'); b.appendChild(im); } }
  UI.refreshModalMoney = function () {
    const mm = $('.mmoney'); if (mm) mm.innerHTML = `${coinSpan(G.state().coins)} <span class="cn"><i class="ic-pearl"></i>${G.state().pearls}</span>`;
    const sm = $('.modal.shopm .shop-money'); if (sm) sm.innerHTML = `<div class="sm"><i class="ic-coin"></i>${fmt(G.state().coins)}</div><div class="sm"><i class="ic-pearl"></i>${fmt(G.state().pearls)}</div>`;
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
  const FLOWERS = new Set(['rose_pot', 'marigolds', 'sunflowers', 'orchids', 'fern', 'bird_paradise', 'daisies', 'anthurium']);
  const SHOP_TABS = [['animal', 'Animals'], ['seeds', 'Crops'], ['tree', 'Trees'], ['flowers', 'Flowers'], ['decor', 'Decorative'], ['building', 'Buildings'], ['boost', 'Boosts']]; // the island upgrade has its own button above the money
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
      if (head && head.img.complete && head.img.naturalWidth) { if (head.flip) c.scale(-1, 1); c.drawImage(head.img, head.sx, head.sy, head.sw, head.sh, -head.sw / 2, -head.sh * 0.62, head.sw, head.sh); return; }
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
    const im = uiImg('tiki', 'tikiimg'); if (im) return im;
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
    m.innerHTML = `<div class="shop-head"><div class="shop-tiki"></div><h2>Island Shop</h2><div class="shop-side"><button class="shop-up" title="Make your island bigger">${IP.ASSET_URLS && IP.ASSET_URLS.ui_upgrade_island ? `<img src="${IP.ASSET_URLS.ui_upgrade_island}" alt="">` : ''}<span>Upgrade Island</span></button><div class="shop-money"></div></div></div>
      <button class="shop-x" title="Close"><svg viewBox="0 0 40 40"><path d="M8 13 L13 8 L20 15 L27 8 L32 13 L25 20 L32 27 L27 32 L20 25 L13 32 L8 27 L15 20 Z" fill="#e8261d" stroke="#7a0e08" stroke-width="2.5" stroke-linejoin="round"/><path d="M11 13 L13 11 L20 18" stroke="#ff8a7a" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>
      <div class="shop-tabs"></div><div class="shop-body"></div>
      <button class="shop-arrow left" title="Previous page"><svg viewBox="0 0 50 60"><path d="M44 20 H22 V6 L4 30 L22 54 V40 H44 Z" fill="#fff" stroke="#e07a22" stroke-width="4" stroke-linejoin="round"/></svg></button>
      <button class="shop-arrow right" title="Next page"><svg viewBox="0 0 50 60"><path d="M6 20 H28 V6 L46 30 L28 54 V40 H6 Z" fill="#fff" stroke="#e07a22" stroke-width="4" stroke-linejoin="round"/></svg></button>
      <div class="shop-tip"></div>`;
    $('.shop-tiki', m).appendChild(tikiCanvas());
    { const im = uiImg('x'); if (im) { const b = $('.shop-x', m); b.innerHTML = ''; b.appendChild(im); } }
    $('.shop-x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    $('.shop-up', m).onclick = () => { IP.Audio.play('click'); UI.shopTab = 'expand'; UI.shopPage = 0; UI.renderShop(); };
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
    $('.shop-up', m).classList.toggle('on', UI.shopTab === 'expand');
    for (const [id, label] of SHOP_TABS) {
      const b = el('button', 'stab' + (id === UI.shopTab ? ' on' : ''), label);
      b.onclick = () => { IP.Audio.play('click'); UI.shopTab = id; UI.shopPage = 0; UI.renderShop(); };
      tb.appendChild(b);
    }
    const body = $('.shop-body', m); body.innerHTML = '';
    m.querySelectorAll('.shop-head .shop-note, .lens-tabs').forEach((n) => n.remove()); m.classList.toggle('has-lens', UI.shopTab !== 'expand'); m.classList.toggle('crops', UI.shopTab === 'seeds');
    const tip = $('.shop-tip', m); tip.style.display = 'none';
    const cards = [];
    const card = (o) => (o.first ? cards.unshift(o) : cards.push(o));
    if (UI.shopTab === 'boost') {
      // the Boosts tab sorted into folders like the crops: bananas, bait, rods (and traps), fertilizers
      UI.boostLen = UI.boostLen || 'all';
      const row = el('div', 'lens-tabs');
      for (const [k, label] of [['all', 'All'], ['banana', 'Mystic Bananas'], ['bait', 'Baits'], ['rod', 'Fishing Rods'], ['fert', 'Fertilizers']]) {
        const b = el('button', 'clen' + (UI.boostLen === k ? ' on' : ''), label);
        b.onclick = (e) => { e.stopPropagation(); IP.Audio.play('click'); UI.boostLen = k; UI.shopPage = 0; UI.renderShop(); };
        row.appendChild(b);
      }
      body.parentNode.insertBefore(row, body);
    } else if (UI.shopTab !== 'seeds' && UI.shopTab !== 'expand') { const g = el('div', 'lens-tabs ghost'); g.appendChild(el('button', 'clen on', 'All')); body.parentNode.insertBefore(g, body); } // same room as the crop tabs, so cards don't move
    if (UI.shopTab === 'seeds') {
      // crops by how long they take: short (under an hour), medium (up to a day), long (more than a day)
      const LENS = [['all', 'All'], ['short', 'Short'], ['medium', 'Medium'], ['long', 'Long']];
      const lenOf = (id) => { const t = G.cropStats(id).time; return t < 3600 ? 'short' : t <= 86400 ? 'medium' : 'long'; };
      UI.cropLen = UI.cropLen || 'all';
      const row = el('div', 'lens-tabs');
      for (const [k, label] of LENS) {
        const b = el('button', 'clen' + (UI.cropLen === k ? ' on' : ''), label);
        b.title = { all: 'Every crop', short: 'Under 1 hour', medium: '1 hour to 1 day', long: 'More than 1 day' }[k];
        b.onclick = (e) => { e.stopPropagation(); IP.Audio.play('click'); UI.cropLen = k; UI.shopPage = 0; UI.renderShop(); };
        row.appendChild(b);
      }
      body.parentNode.insertBefore(row, body); // folder tabs sitting on top of the card area
      // by level, then the quicker crop first
      for (const [id, c] of Object.entries(IP.CROPS).sort((a, b) => a[1].lvl - b[1].lvl || G.cropStats(a[0]).time - G.cropStats(b[0]).time)) {
        if (UI.cropLen !== 'all' && lenOf(id) !== UI.cropLen) continue;
        card({ name: c.name, lvl: c.lvl, img: () => bigIcon('res', id, 74), cost: c.seed, desc: IP.RES[id].desc || '',
          lines: [`Time: ${longDur(G.cropStats(id).time)}`, `Harvest <i class="ic-coin sm"></i>${G.cropStats(id).yield * IP.RES[id].price}`], stars: id,
          onBuy: () => {
            UI.closeModal(); UI.setTool('plant', id);
            const pl = UI.pendingPlot; UI.pendingPlot = null;
            if (pl && G.obj(pl.uid) && pl.state !== 'fallow' && !pl.crop && !pl.pendingCrop) G.requestPlant(pl, id);
          } });
      }
    } else if (UI.shopTab === 'expand') {
      const cur = IP.EXPANSIONS[S.expand], nx = IP.EXPANSIONS[S.expand + 1];
      const box = el('div', 'expandbox');
      box.innerHTML = `<p>Your island: <b>${cur.name}</b> (size ${S.expand + 1} of ${IP.EXPANSIONS.length})</p>`;
      if (nx) {
        const can = L >= nx.lvl;
        box.innerHTML += `<div class="exnext"><div class="exmap"></div><div><h3>Next: ${nx.name}</h3><p><i>${nx.desc}</i></p><p>More grass and wide new beaches. Cooking pots: <b>${nx.pots}</b></p><p>Coins from level <b>${nx.lvl}</b> · or Ducats at any level</p></div></div>`;
        const row = el('div', 'exbuy');
        const b = el('button', 'sbuy', can ? `Expand for ${coinSpan(nx.cost)}` : `Coins at level ${nx.lvl}`);
        b.disabled = !can;
        b.onclick = () => { if (G.expand()) { UI.closeModal(); IP.R.clampCam(); } };
        const bp = el('button', 'sbuy pearl', `Expand for <span class="cn"><i class="ic-pearl"></i>${nx.pearls}</span>`);
        bp.onclick = () => UI.confirm(`Expand to ${nx.name} for ${nx.pearls} Ducats?`, () => { if (G.expand(true)) { UI.closeModal(); IP.R.clampCam(); } });
        row.append(b, bp);
        box.appendChild(row);
        $('.exmap', box).appendChild(expandMap(S.expand));
      } else box.innerHTML += '<p>Your island is as big as it gets. True paradise!</p>';
      body.appendChild(box);
    } else {
      let items = Object.entries(IP.ITEMS).filter(([id, it]) => id !== 'barn' && !it.noshop && (
        UI.shopTab === 'flowers' ? FLOWERS.has(id) : UI.shopTab === 'decor' ? it.cat === 'decor' && !FLOWERS.has(id) : it.cat === UI.shopTab));
      items.sort((a, b) => a[1].lvl - b[1].lvl || a[1].cost - b[1].cost);
      for (const [id, it] of items) {
        let lines = [zoneLabel(it.zone)];
        if (it.produce) lines = [`Time: ${longDur(it.produce.time)}`, `Harvest <i class="ic-coin sm"></i>${it.produce.n * IP.RES[it.produce.res].price}`];
        let disabled = '';
        if (it.pet) lines = ['Pet', 'Not in animal limit'];
        if (it.cat === 'animal' && !it.pet && G.animalCount() >= G.barnCap()) disabled = 'Barn is full';
        if (id === 'pot') { lines = [`Pots: ${G.potCount()}/${G.potLimit()}`]; if (G.potCount() >= G.potLimit()) disabled = 'Expand for more pots'; }
        card({ name: it.name, lvl: it.lvl, img: () => bigIcon('item', id, 76), cost: it.d || it.cost, cur: it.d ? 'pearl' : 'coin', excl: it.exclusive, desc: it.desc || (it.produce ? `Gives ${IP.RES[it.produce.res].name.toLowerCase()}.` : ''), lines, disabled, onBuy: () => UI.startPlace(id) });
      }
      if (UI.shopTab === 'boost') {
        for (const [k, f] of Object.entries(IP.FERTS)) {
          card({ grp: 'fert', name: f.name, lvl: 1, img: () => uiImg(f.img, 'fertimg') || el('div'), cost: f.d, cur: 'pearl', desc: f.desc,
            lines: f.on === 'fish' ? ['Traps ready <b>now</b>', 'Or a new pool right away'] : [f.on === 'tree' ? '<b>3 days</b> sooner' : `<b>${f.cut / 86400} day${f.cut > 86400 ? 's' : ''}</b> sooner`, f.on === 'tree' ? 'For one tree' : 'For one plant'],
            btn: 'Use', onBuy: () => { UI.closeModal(); UI.setTool('fert', k); } });
        }
      }
      if (UI.shopExtra) UI.shopExtra(UI.shopTab, card); // the monkey and his Mystic Bananas (js/monkey-ui.js)
      if (UI.shopTab === 'building') {
        // barn building materials, bought with Ducats; they go straight into the barn's collection
        for (const [m, mat] of Object.entries(IP.MATS)) {
          card({ name: mat.name, lvl: 1, img: () => bigIcon('res', 'mat_' + m, 70), cost: mat.ducats, cur: 'pearl', btn: 'Buy',
            desc: 'Barn material. Goes straight into your barn upgrade collection.',
            lines: [`You have <b>${G.matCount(m)}</b>`, G.barnNext() ? `Next barn needs ${G.barnNext().need}` : 'Barn fully upgraded'],
            disabled: G.barnNext() ? '' : 'Your barn is fully upgraded',
            onBuy: () => { if (G.buyMat(m)) { UI.toast(`+1 ${mat.name} for your barn.`, 'good'); UI.renderShop(); } } });
        }
      }
      if (UI.shopTab === 'animal') {
        const n = el('div', 'shop-note', `Animals outside: <b>${G.animalCount()}/${G.barnCap()}</b> · <a href="#" id="go-barn">Open barn</a>`);
        $('.shop-head', m).appendChild(n);
        $('#go-barn', n).onclick = (e) => { e.preventDefault(); UI.openBarn(); };
      }
    }
    if (UI.shopTab === 'boost' && UI.boostLen !== 'all') { const keep = cards.filter((o) => o.grp === UI.boostLen); cards.length = 0; cards.push(...keep); }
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
      const cs = o.stars && G.cropStars(o.stars);
      // crop stars sit under the picture: a bar filling toward the next star, then the three stars
      const prog = cs ? (cs.next ? (cs.n - (cs.need[cs.stars - 1] || 0)) / (cs.next - (cs.need[cs.stars - 1] || 0)) : 1) : 0;
      if (cs && !locked) c.classList.add('starred');
      c.innerHTML = `<div class="sc-top">${cs && !locked ? `<div class="sc-stars"><div class="sc-bar"><i style="width:${Math.round(Math.max(0, Math.min(1, prog)) * 100)}%"></i></div><div class="sc-st">${[0, 1, 2].map((i) => `<b class="${i < cs.stars ? 'on' : ''}">★</b>`).join('')}</div></div>` : ''}${o.excl ? '<span class="sc-excl">Exclusive</span>' : ''}<span class="sc-name">${o.name}</span></div><div class="sc-pic"></div>
        <div class="sc-info">${locked ? `${o.lines[0] && o.lines[0].startsWith('Time') ? o.lines[0] + '<br>' : ''}<span class="need">Level Needed: ${o.lvl}</span>` : o.lines.join('<br>')}</div>
        <div class="sc-price"><i class="${o.cur === 'pearl' ? 'ic-pearl' : 'ic-coin'}"></i>${fmt(o.cost)}</div>`;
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
      if (cs && !locked) { // hover the stars to see how far this crop has come
        const st = $('.sc-stars', c), cr = IP.CROPS[o.stars], bonus = IP.cropBonus(o.stars);
        st.onmouseenter = (e) => {
          e.stopPropagation();
          const lines = L < IP.CROP_STAR_LVL ? [`<b>Crop stars</b> start at level ${IP.CROP_STAR_LVL}.`, `Harvest ${cs.need[0]} to earn the first star.`]
            : [`<b>${cr.name}: ${cs.stars} of 3 stars</b>`, `Harvested <b>${fmt(cs.n)}</b>${cs.next ? ` of ${fmt(cs.next)} for the next star` : ' – all stars earned!'}`,
              cs.stars ? `${Math.round(IP.CROP_EXCELLENT[cs.stars] * 100)}% chance of an excellent crop: <b>+${bonus}</b> coins` : `Stars give a chance of excellent crops worth <b>+${bonus}</b> coins`,
              ...(IP.CROP_STAR_STATS && IP.CROP_STAR_STATS[o.stars] ? (() => { const x = IP.CROP_STAR_STATS[o.stars];
                return [`1st star: <b>${x.yield}</b> per plant · 2nd: <b>${x.xp}</b> XP · 3rd: grows in <b>${longDur(x.time)}</b>`]; })()
                : [cs.stars >= 3 ? `Grows ${Math.round((1 - IP.CROP_STAR3_SPEED) * 100)}% faster` : `The 3rd star (${fmt(cs.need[2])} harvests) also makes it grow faster`])];
          tip.innerHTML = `<div class="startip">${lines.join('<br>')}</div>`;
          // the shop may be scaled to fit the screen: work in its own pixels
          const mr = m.getBoundingClientRect(), r = st.getBoundingClientRect(), k = mr.width / m.offsetWidth || 1;
          tip.style.display = 'flex';
          const W = tip.offsetWidth, H = tip.offsetHeight, top = (r.bottom - mr.top) / k + 6;
          tip.style.left = Math.max(4, Math.min(m.offsetWidth - W - 4, (r.left - mr.left) / k - 20)) + 'px';
          // no room below (the bottom row): show it above the stars instead, so all of it can be read
          tip.style.top = (top + H > m.offsetHeight - 6 ? (r.top - mr.top) / k - H - 6 : top) + 'px';
        };
        st.onmouseleave = () => { tip.style.display = 'none'; };
      }
      grid.appendChild(c);
      const nm = $('.sc-name', c);
      for (let fsz = 23; fsz > 15 && nm.scrollWidth > nm.clientWidth + 1; fsz--) nm.style.fontSize = fsz + 'px';
    }
  };
  const zoneLabel = (z) => ({ grass: 'Place on grass', land: 'Grass or sand', sand: 'Beach only', water: 'Place in the shallows' }[z]);
  // the island now (solid) and what the next size adds (pale), drawn from the real tile grids
  function expandMap(level) {
    const w = 170, h = 110, c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.style.width = w + 'px'; c.style.height = h + 'px';
    const x = c.getContext('2d'); x.scale(2, 2);
    const Ls = IP.islandLevels(), N = IP.N, cur = Ls[level], nxt = Ls[Math.min(level + 1, Ls.length - 1)];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let r = 0; r < N; r++) for (let cc = 0; cc < N; cc++) if (nxt[r * N + cc]) { u0 = Math.min(u0, cc - r); u1 = Math.max(u1, cc - r); v0 = Math.min(v0, cc + r); v1 = Math.max(v1, cc + r); }
    const s = Math.min((w - 8) / (u1 - u0 + 2), (h - 8) / ((v1 - v0 + 2) * 0.5));
    const ox = w / 2 - (u0 + u1) / 2 * s, oy = h / 2 - (v0 + v1) / 2 * s * 0.5;
    for (let r = 0; r < N; r++) for (let cc = 0; cc < N; cc++) {
      const a = cur[r * N + cc], b = nxt[r * N + cc]; if (!b) continue;
      const px = ox + (cc - r) * s, py = oy + (cc + r) * s * 0.5;
      x.fillStyle = a ? (a === 3 ? '#8fc941' : '#f6e098') : (b === 3 ? 'rgba(143,201,65,0.45)' : 'rgba(246,224,152,0.55)');
      x.beginPath(); x.moveTo(px, py - s * 0.5 - 0.2); x.lineTo(px + s + 0.2, py); x.lineTo(px, py + s * 0.5 + 0.2); x.lineTo(px - s - 0.2, py); x.closePath(); x.fill();
    }
    return c;
  }

  // ---------------- INVENTORY ----------------
  UI.invTab = 'harvest';
  // same frame as the Island Shop: painted chest in the corner, big title, orange tab buttons, white body
  UI.invPage = 0;
  UI.openInventory = function (tab) {
    if (tab) UI.invTab = tab;
    UI.invPage = 0;
    const root = $('#modal-root');
    root.innerHTML = '';
    const m = el('div', 'modal shopm invm');
    m.innerHTML = `<div class="shop-head"><div class="shop-tiki inv-pic"></div><h2>My Inventory</h2><div class="shop-money"></div></div>
      <button class="shop-x" title="Close">✕</button>
      <div class="shop-tabs"></div><div class="shop-body mb"></div>
      <button class="shop-arrow left" title="Previous page">${ARROW_L}</button><button class="shop-arrow right" title="Next page">${ARROW_R}</button>`;
    $('.shop-arrow.left', m).onclick = () => { IP.Audio.play('click'); UI.invPage--; UI.renderInventory(); };
    $('.shop-arrow.right', m).onclick = () => { IP.Audio.play('click'); UI.invPage++; UI.renderInventory(); };
    const chest = uiImg('chest', 'tikiimg');
    $('.inv-pic', m).appendChild(chest || toolIcon('inv'));
    { const im = uiImg('x'); const b = $('.shop-x', m); if (im) { b.textContent = ''; b.appendChild(im); } }
    $('.shop-x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    root.appendChild(m);
    root.style.display = 'flex';
    UI.modal = 'inv';
    $('#popover').style.display = 'none';
    IP.Audio.play('open');
    UI.renderInventory();
  };
  // big shop-style windows shrink to fit small screens instead of running off them
  UI.fitModal = function () {
    const m = $('#modal-root .modal.shopm, #modal-root .modal.cookm, #modal-root .modal.barnm2'); if (!m) return;
    const s = Math.min(1, (window.innerHeight - 50) / m.offsetHeight, (window.innerWidth - 50) / m.offsetWidth);
    m.style.scale = s < 1 ? String(s) : '';
  };
  window.addEventListener('resize', () => UI.fitModal());
  UI.renderInventory = function () {
    const m = $('.modal.invm'); if (!m) return;
    const mb = $('.shop-body', m);
    UI.refreshModalMoney();
    mb.innerHTML = '';
    const S = G.state();
    const nOrd = S.orders.filter((o) => G.canDeliver(o)).length;
    const tb = $('.shop-tabs', m); tb.innerHTML = '';
    for (const [id, label] of [['harvest', 'Harvested'], ['pantry', 'Pantry'], ['orders', 'Orders' + (nOrd ? ` <span class="tb">${nOrd}</span>` : '')]]) {
      const b = el('button', 'stab' + (id === UI.invTab ? ' on' : ''), label);
      b.onclick = () => { IP.Audio.play('click'); UI.invTab = id; UI.invPage = 0; UI.renderInventory(); };
      tb.appendChild(b);
    }
    if (UI.invTab === 'harvest' || UI.invTab === 'pantry') {
      const pan = UI.invTab === 'pantry', bag = pan ? (S.pantry || {}) : S.inv;
      const hot = G.hotItems().items;
      // folder tabs like the shop's: what kind of thing to show
      const GRP = { crops: ['crop'], trees: ['fruit'], fish: ['fish'], junk: ['salvage', 'junk'] };
      UI.invLen = UI.invLen || 'all';
      m.querySelectorAll('.lens-tabs').forEach((n) => n.remove());
      const row = el('div', 'lens-tabs');
      for (const [k, label] of [['all', 'All'], ['crops', 'Crops'], ['trees', 'Trees'], ['fish', 'Fish'], ['junk', 'Salvage & Junk']]) {
        const b = el('button', 'clen' + (UI.invLen === k ? ' on' : ''), label);
        b.onclick = (e) => { e.stopPropagation(); IP.Audio.play('click'); UI.invLen = k; UI.invPage = 0; UI.renderInventory(); };
        row.appendChild(b);
      }
      mb.parentNode.insertBefore(row, mb); m.classList.add('inv-lens');
      const keys = Object.keys(bag).filter((k) => bag[k] > 0 && IP.RES[k] && (UI.invLen === 'all' || GRP[UI.invLen].includes(IP.RES[k].kind)));
      const order = ['crop', 'fruit', 'animal', 'dish', 'fish', 'salvage', 'junk'];
      keys.sort((a, b) => order.indexOf(IP.RES[a].kind) - order.indexOf(IP.RES[b].kind) || a.localeCompare(b));
      const grid = el('div', 'grid inv');
      if (!keys.length && UI.invLen !== 'all') grid.innerHTML = '<div class="empty">Nothing of this kind here yet.</div>';
      else if (!keys.length) grid.innerHTML = pan ? '<div class="empty">Your pantry is empty. Press Pantry on anything in the Harvested tab to keep it for cooking.</div>' : '<div class="empty">Nothing here yet. Harvest crops, collect from trees and animals, or cook dishes!</div>';
      // two rows a page, turned with the side arrows like the shop and barn
      mb.appendChild(grid);
      const per = 12, pages = Math.max(1, Math.ceil(keys.length / per));
      UI.invPage = Math.max(0, Math.min(pages - 1, UI.invPage));
      $('.shop-arrow.left', m).style.visibility = UI.invPage > 0 ? 'visible' : 'hidden';
      $('.shop-arrow.right', m).style.visibility = UI.invPage < pages - 1 ? 'visible' : 'hidden';
      let total = 0;
      for (const k of keys) total += bag[k] * G.sellPrice(k);
      for (const k of keys.slice(UI.invPage * per, UI.invPage * per + per)) {
        const n = bag[k], price = G.sellPrice(k);
        const c = el('div', 'card inv' + (hot.includes(k) ? ' hot' : ''));
        // like the person's reference: the name on top, a big picture with the count under it, the price and Sell on the right
        c.innerHTML = `<div class="ct">${IP.RES[k].name}</div><div class="ib"><div class="il">${hot.includes(k) ? '<span class="hotb" title="Sells for 40% more right now">+40%</span>' : ''}<div class="cimg"></div><div class="cnt">×${fmt(n)}</div></div><div class="ir"></div></div>`;
        c.title = `${coinSpan(price).replace(/<[^>]+>/g, '')} coins each${hot.includes(k) ? ' (+40% today)' : ''}`;
        $('.cimg', c).appendChild(resIcon(k, 60));
        if (pan) { const b = el('button', 'btn orange isell', 'Take out'); b.onclick = () => UI.sellDialog(k, 'out'); $('.ir', c).appendChild(b); }
        else {
          const bp = el('button', 'btn orange isell', 'Pantry'); bp.onclick = () => UI.sellDialog(k, 'pantry');
          const b = el('button', 'btn green isell', 'Sell'); b.onclick = () => UI.sellDialog(k);
          $('.ir', c).append(bp, b);
        }
        grid.appendChild(c);
      }
      if (pages > 1) mb.appendChild(el('div', 'inv-pages', `Page ${UI.invPage + 1} of ${pages}`));
      if (keys.length && !pan) {
        const foot = el('div', 'invfoot');
        foot.innerHTML = `<span>${UI.invLen === 'all' ? 'Everything is' : 'These are'} worth ${coinSpan(total)}</span>`;
        // with a filter on, only what is shown is sold
        const all = UI.invLen === 'all', b = el('button', 'btn orange', all ? 'Sell everything' : 'Sell all of these');
        b.onclick = () => UI.confirm(`Sell ${all ? 'everything' : 'all of these'} for ${fmt(total)} coins? Keep some for orders and recipes!`, () => { for (const k of (all ? Object.keys(S.inv) : keys)) G.sell(k, S.inv[k] || 0); });
        foot.appendChild(b);
        mb.appendChild(foot);
      }
    } else {
      m.querySelectorAll('.lens-tabs').forEach((n) => n.remove()); m.classList.remove('inv-lens');
      { const g = el('div', 'lens-tabs ghost'); g.appendChild(el('button', 'clen on', 'All')); mb.parentNode.insertBefore(g, mb); } // same room as the filters, so the window doesn't jump
      $('.shop-arrow.left', m).style.visibility = $('.shop-arrow.right', m).style.visibility = 'hidden';
      const list = el('div', 'orders');
      for (const ord of S.orders) {
        const npc = IP.NPCS.find((n) => n.name === ord.npc) || IP.NPCS[0];
        const can = G.canDeliver(ord);
        const c = el('div', 'order' + (can ? ' can' : ''));
        c.innerHTML = `<div class="onpc"><div class="face" style="background:${npc.col}">${npc.name.split(' ').pop()[0]}</div><b>${ord.npc}</b></div><div class="oitems"></div><div class="orew">${coinSpan(ord.coins)} <span class="cn"><i class="ic-xp"></i>${ord.xp}</span></div><div class="oact"></div>`;
        const it = $('.oitems', c);
        for (const [r, q] of Object.entries(ord.items)) {
          const have = G.invCount(r);
          const s = el('div', 'oit' + (have >= q ? ' ok' : ''));
          s.appendChild(resIcon(r, 58));
          s.appendChild(el('span', '', `${Math.min(have, q)}/${q}`));
          s.title = IP.RES[r].name;
          it.appendChild(s);
        }
        const b = el('button', 'btn small green', 'Deliver'); b.disabled = !can; b.onclick = () => G.deliver(ord.id);
        const sk = el('button', 'btn small grey skip', 'Skip'); sk.onclick = () => { if (!G.skipOrder(ord.id)) UI.toast('You can skip another order in a few seconds.', 'info'); };
        $('.oact', c).append(b, sk);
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
  // A book (layout from References/cooking-ui-design.png): All / Fast / Slow tabs down the left, four recipes a page,
  // each with its level, dish, stars earned, ingredients, time, sell price and a Cook button; unknown recipes show a lock and Learn.
  UI.cookTab = 'all'; UI.cookPage = 0;
  const minsTxt = (sec) => (sec >= 3600 ? `${+(sec / 3600).toFixed(1)} hrs` : sec >= 60 ? `${Math.round(sec / 60)} min${sec >= 120 ? 's' : ''}` : `${sec} secs`);
  UI.openCookbook = function (potUid) {
    UI.cookPot = potUid; UI.cookPage = 0;
    const root = $('#modal-root');
    root.innerHTML = '';
    const m = el('div', 'modal cookm');
    m.innerHTML = `<div class="cb-title">My Cookbook</div><button class="shop-x" title="Close">✕</button>
      <div class="cb-tabs"></div><div class="cb-pots"></div><div class="cb-page"></div>
      <button class="shop-arrow left" title="Previous page">${ARROW_L}</button><button class="shop-arrow right" title="Next page">${ARROW_R}</button>
      <div class="cb-num"></div>`;
    { const im = uiImg('x'); const b = $('.shop-x', m); if (im) { b.textContent = ''; b.appendChild(im); } }
    $('.shop-x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    $('.shop-arrow.left', m).onclick = () => { IP.Audio.play('click'); UI.cookPage--; UI.renderCookbook(); };
    $('.shop-arrow.right', m).onclick = () => { IP.Audio.play('click'); UI.cookPage++; UI.renderCookbook(); };
    root.appendChild(m);
    root.style.display = 'flex';
    UI.modal = 'cook';
    $('#popover').style.display = 'none';
    IP.Audio.play('open');
    UI.renderCookbook();
    clearInterval(UI.cookTimer);
    UI.cookTimer = setInterval(() => { if (UI.modal !== 'cook') return clearInterval(UI.cookTimer); UI.renderCookPots(); }, 1000);
  };
  UI.renderCookPots = function () {
    const m = $('.modal.cookm'); if (!m) return;
    const S = G.state(), pots = S.objs.filter((o) => o.id === 'pot');
    const box = $('.cb-pots', m); box.innerHTML = '';
    if (pots.length < 2) { const p = pots[0]; if (p && p.cook) box.appendChild(el('div', 'cb-pot on', potLabel(p, 0, true))); return; }
    pots.forEach((p, i) => {
      const b = el('button', 'cb-pot' + (p.uid === UI.cookPot ? ' on' : ''), potLabel(p, i));
      b.onclick = () => { IP.Audio.play('click'); UI.cookPot = p.uid; UI.renderCookbook(); };
      box.appendChild(b);
    });
  };
  function potLabel(p, i, only) {
    const who = only ? 'Your pot' : `Pot ${i + 1}`;
    if (!p.cook) return `${who}: free`;
    const name = IP.RES[p.cook.rid].name;
    return G.isReady(p) ? `${who}: ${name} is ready!` : `${who}: ${name}, ${UI.fmtTime(p.cook.ready - Date.now())}`;
  }
  UI.renderCookbook = function () {
    const m = $('.modal.cookm'); if (!m) return;
    const S = G.state();
    const pots = S.objs.filter((o) => o.id === 'pot');
    const pot = G.obj(UI.cookPot) || pots[0];
    if (pot) UI.cookPot = pot.uid;
    const tb = $('.cb-tabs', m); tb.innerHTML = '';
    for (const [id, label] of [['all', 'All'], ['fast', 'Fast'], ['slow', 'Slow']]) {
      const b = el('button', 'cb-tab' + (id === UI.cookTab ? ' on' : ''), label);
      b.onclick = () => { IP.Audio.play('click'); UI.cookTab = id; UI.cookPage = 0; UI.renderCookbook(); };
      tb.appendChild(b);
    }
    UI.renderCookPots();
    const recs = IP.RECIPES.filter((r) => UI.cookTab === 'all' || (UI.cookTab === 'fast' ? r.time <= IP.FAST_COOK : r.time > IP.FAST_COOK));
    const per = 4, pages = Math.max(1, Math.ceil(recs.length / per));
    UI.cookPage = Math.max(0, Math.min(pages - 1, UI.cookPage));
    $('.shop-arrow.left', m).style.visibility = UI.cookPage > 0 ? 'visible' : 'hidden';
    $('.shop-arrow.right', m).style.visibility = UI.cookPage < pages - 1 ? 'visible' : 'hidden';
    $('.cb-num', m).textContent = `${UI.cookPage + 1}/${pages}`;
    const page = $('.cb-page', m); page.innerHTML = '';
    for (const rec of recs.slice(UI.cookPage * per, UI.cookPage * per + per)) {
      const res = IP.RES[rec.id], tooLow = rec.lvl > S.lvl, known = G.knows(rec) && !tooLow;
      const stars = G.recipeStars(rec.id), cooked = (S.cooked || {})[rec.id] || 0;
      const row = el('div', 'cb-row' + (known ? '' : ' locked'));
      row.innerHTML = `<div class="cb-lv" title="Recipe level ${rec.lvl}">${rec.lvl}</div>
        <div class="cb-dish"></div>
        <div class="cb-mid"><div class="cb-name">${res.name}</div><div class="cb-needs"></div></div>
        <div class="cb-right"><div class="cb-info"></div><div class="cb-btn"></div></div>`;
      const dish = $('.cb-dish', row);
      if (known) {
        dish.appendChild(resIcon(rec.id, 64));
        const st = el('div', 'cb-stars', [0, 1, 2].map((i) => `<i class="${i < stars ? 'on' : ''}"></i>`).join(''));
        const nx = IP.RECIPE_STARS[stars];
        st.title = nx ? `Cooked ${cooked} time${cooked === 1 ? '' : 's'}. Cook ${nx - cooked} more for the next star.` : `Cooked ${cooked} times. A master dish!`;
        dish.appendChild(st);
      } else { const lk = el('div', 'cb-lock'); lk.appendChild(lockCanvas()); dish.appendChild(lk); }
      const nd = $('.cb-needs', row);
      for (const [r, q] of Object.entries(rec.needs)) {
        const have = G.cookCount(r);
        const s2 = el('span', 'cb-need' + (have >= q ? ' ok' : ''));
        s2.appendChild(resIcon(r, 38)); s2.appendChild(el('b', '', String(q)));
        s2.title = `${IP.RES[r].name}: you have ${have}, need ${q}`;
        nd.appendChild(s2);
      }
      const info = $('.cb-info', row), btn = $('.cb-btn', row);
      info.innerHTML = `<div>Time: ${minsTxt(rec.time)}</div>` + (known || tooLow
        ? `<div>Sell: <i class="ic-coin"></i>${fmt(res.price)}</div>`
        : `<div class="cost">Cost: <i class="ic-coin"></i>${fmt(rec.learn)}</div>`);
      if (tooLow) {
        btn.innerHTML = `<span class="cb-need-lv">Level ${rec.lvl}</span>`;
      } else if (!known) {
        const b = el('button', 'cb-learn', 'Learn');
        b.onclick = () => {
          if (G.state().coins < rec.learn) { UI.toast(`You need ${fmt(rec.learn)} coins to learn ${res.name}.`, 'bad'); return; }
          if (G.learnRecipe(rec.id)) { UI.toast(`You learned ${res.name}!`, 'good'); UI.renderCookbook(); UI.refreshModalMoney(); }
        };
        btn.appendChild(b);
      } else {
        const missing = Object.entries(rec.needs).filter(([r, q]) => G.cookCount(r) < q).map(([r, q]) => `${q - G.cookCount(r)} ${IP.RES[r].name}`);
        const why = !pot ? 'Build a Cooking Pot first.' : pot.cook ? (G.isReady(pot) ? 'Collect the dish in this pot first.' : 'This pot is busy cooking.') : missing.length ? `You still need ${missing.join(', ')}.` : '';
        const b = el('button', 'cb-cook' + (why ? ' dis' : ''), 'Cook');
        if (why) b.dataset.tip = why;
        b.onclick = () => {
          if (why) { UI.toast(why, 'info'); return; }
          if (G.cook(pot.uid, rec.id)) { UI.toast(`${res.name} is cooking!`, 'good'); UI.renderCookbook(); }
        };
        btn.appendChild(b);
      }
      page.appendChild(row);
    }
  };

  // ---------------- BARN ----------------
  UI.barnTab = 'out';
  const fmtLeft = (ms) => { const sec = Math.ceil(ms / 1000); if (sec <= 0) return 'Ready to collect!'; const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s2 = sec % 60; return h ? `${h}h ${m}m` : m ? `${m}m ${s2}s` : `${s2}s`; };
  const heartsHtml = (n) => [0, 1, 2].map((i) => `<i class="heart${i < n ? '' : ' off'}"></i>`).join('');
  UI.heartsHtml = heartsHtml; UI.fmtLeft = fmtLeft;
  function barnPic(lvl, size, grey) {
    const dpr = 2, cv = document.createElement('canvas'); cv.width = size * dpr; cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px';
    const x = cv.getContext('2d'); x.scale(dpr, dpr); x.translate(size / 2, size * 0.62); x.scale(size / 140, size / 140);
    A.barn(x, lvl, 0);
    if (grey) cv.classList.add('grey');
    return cv;
  }
  // the barn: "My Animals" (Outside / Barn tabs) and "Barn Upgrade" (materials)
  const ARROW_L = '<svg viewBox="0 0 50 60"><path d="M44 20 H22 V6 L4 30 L22 54 V40 H44 Z" fill="#fff" stroke="#e07a22" stroke-width="4" stroke-linejoin="round"/></svg>';
  const ARROW_R = '<svg viewBox="0 0 50 60"><path d="M6 20 H28 V6 L46 30 L28 54 V40 H6 Z" fill="#fff" stroke="#e07a22" stroke-width="4" stroke-linejoin="round"/></svg>';
  UI.barnPage = 0;
  UI.openBarn = function (tab) {
    if (tab) { UI.barnTab = tab; UI.barnPage = 0; }
    UI.barnRename = null;
    const root = $('#modal-root');
    root.innerHTML = '';
    const m = el('div', 'modal barnm2');
    m.innerHTML = `<div class="barn-top"><span>Need more room?</span><button class="obtn up">Upgrade</button></div>
      <button class="shop-x" title="Close">✕</button>
      <div class="barn-head"><div class="barn-pic"></div><h2></h2><div class="barn-tabs"></div></div>
      <div class="barn-body"></div>
      <button class="shop-arrow left" title="Previous page">${ARROW_L}</button><button class="shop-arrow right" title="Next page">${ARROW_R}</button>
      <div class="barn-foot"><button class="whats">What's this <b>?</b></button><div class="total"></div></div>`;
    { const im = uiImg('x'); const b = $('.shop-x', m); if (im) { b.textContent = ''; b.appendChild(im); } }
    $('.shop-x', m).onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    $('.barn-top .up', m).onclick = () => { IP.Audio.play('click'); UI.barnTab = 'up'; UI.renderBarn(); };
    $('.shop-arrow.left', m).onclick = () => { IP.Audio.play('click'); UI.barnPage--; UI.renderBarn(); };
    $('.shop-arrow.right', m).onclick = () => { IP.Audio.play('click'); UI.barnPage++; UI.renderBarn(); };
    $('.whats', m).onclick = () => { IP.Audio.play('click'); UI.info(UI.barnTab === 'up' ? 'Barn Upgrade' : 'My Animals', UI.barnTab === 'up'
      ? 'Collect every material to upgrade your barn. Each level gives you room for 2 more animals outside. Buy materials here or in the shop (Buildings), or find them washed up on the beach.'
      : 'Animals inside the barn rest: their timers and hearts pause until you move them out. Only animals outside count toward your limit. Animals that are ready to collect have to be collected before they can go in.'); };
    root.appendChild(m);
    root.style.display = 'flex';
    UI.modal = 'barn';
    $('#popover').style.display = 'none';
    IP.Audio.play('open');
    UI.renderBarn();
  };
  UI.renderBarn = function () {
    const m = $('.modal.barnm2'); if (!m) return;
    const S = G.state(), nx = G.barnNext();
    if (UI.barnTab === 'up' && !nx) UI.barnTab = 'out';
    if (UI.barnTab !== 'in' && UI.barnTab !== 'up') UI.barnTab = 'out';
    const up = UI.barnTab === 'up';
    m.classList.toggle('upview', up);
    $('.barn-top', m).style.display = nx && !up ? 'flex' : 'none';
    const pic = $('.barn-pic', m); pic.innerHTML = ''; pic.appendChild(barnPic(S.barnLvl, 112));
    $('.barn-head h2', m).textContent = up ? 'Barn Upgrade' : 'My Animals';
    const tb = $('.barn-tabs', m); tb.innerHTML = '';
    if (up) {
      const back = el('button', 'obtn back', '‹ My Animals');
      back.onclick = () => { IP.Audio.play('click'); UI.barnTab = 'out'; UI.renderBarn(); };
      tb.appendChild(back);
    } else for (const [id, label] of [['out', 'Outside'], ['in', 'Barn']]) {
      const b = el('button', 'btab' + (id === UI.barnTab ? ' on' : ''), label);
      b.onclick = () => { IP.Audio.play('click'); UI.barnTab = id; UI.barnPage = 0; UI.barnRename = null; UI.renderBarn(); };
      tb.appendChild(b);
    }
    const body = $('.barn-body', m); body.innerHTML = '';
    const L = $('.shop-arrow.left', m), R = $('.shop-arrow.right', m);
    if (up) { L.style.visibility = R.style.visibility = 'hidden'; return renderUpgrades(m, body, S, nx); }
    const outside = UI.barnTab === 'out';
    const list = G.barnSort(outside ? S.objs.filter((o) => IP.ITEMS[o.id].cat === 'animal' && !IP.ITEMS[o.id].pet) : G.storedAnimals()); // pets stay out of the barn
    const per = 5, pages = Math.max(1, Math.ceil(list.length / per));
    UI.barnPage = Math.max(0, Math.min(pages - 1, UI.barnPage));
    L.style.visibility = UI.barnPage > 0 ? 'visible' : 'hidden';
    R.style.visibility = UI.barnPage < pages - 1 ? 'visible' : 'hidden';
    $('.total', m).innerHTML = outside ? `Total: ${G.animalCount()}/${G.barnCap()}` : `Total: ${list.length}`;
    if (!list.length) { body.appendChild(el('div', 'empty', outside ? 'No animals on your island yet. Buy some in the shop, or move some out of the barn.' : 'The barn is empty. Move animals in to let them rest – their timers pause inside.')); return; }
    for (const o of list.slice(UI.barnPage * per, UI.barnPage * per + per)) {
      const it = IP.ITEMS[o.id];
      const row = el('div', 'arow');
      row.innerHTML = `<div class="a-pic"></div>
        <div class="a-mid"><div class="a-name"></div>
          <div class="a-lv" title="Experience: ${o.axp || 0} (level ${G.animalLevel(o)})"><span class="star">${G.animalLevel(o)}</span><div class="bar"><i style="width:${Math.max(6, Math.round(G.animalXpFrac(o) * 100))}%"></i></div></div></div>
        <div class="hearts big">${heartsHtml(G.animalHearts(o))}</div>
        <div class="a-btns"></div>`;
      const p = $('.a-pic', row); p.appendChild(bigIcon('item', o.id, 70));
      const timer = () => { p.title = (o.frozen != null ? 'Resting in the barn – paused at ' : 'Next harvest in ') + fmtLeft(G.animalLeft(o)); };
      timer(); p.onmouseenter = timer;
      if (!outside) p.appendChild(el('span', 'b-paused', '❚❚'));
      const nameBox = $('.a-name', row), btns = $('.a-btns', row);
      if (UI.barnRename === o.uid) {
        // renaming: a text box with the painted yes / no buttons
        nameBox.innerHTML = `<input class="b-name" maxlength="${IP.ANIMAL_NAME_MAX}" placeholder="${it.name}" aria-label="New name for this ${it.name.toLowerCase()}">`;
        const inp = $('input', nameBox); inp.value = o.name || '';
        inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') no.click(); };
        const mk = (key, label, cls) => { const b = el('button', 'cbtn sm ' + cls); b.title = label; const im = uiImg(key); if (im) b.appendChild(im); else b.textContent = label; return b; };
        const yes = mk('yes', 'Save name', 'yes'), no = mk('no', 'Cancel', 'no');
        yes.onclick = () => { IP.Audio.play('click'); G.renameAnimal(o.uid, inp.value); G.save(); UI.barnRename = null; UI.renderBarn(); };
        no.onclick = () => { IP.Audio.play('click'); UI.barnRename = null; UI.renderBarn(); };
        btns.append(yes, no);
        setTimeout(() => { inp.focus(); inp.select(); }, 0);
      } else {
        nameBox.textContent = G.animalName(o);
        if (o.name) nameBox.appendChild(el('small', '', it.name));
        const rn = el('button', 'obtn', 'Rename');
        rn.onclick = () => { IP.Audio.play('click'); UI.barnRename = o.uid; UI.renderBarn(); };
        const mv = el('button', 'obtn', 'Move');
        mv.title = outside ? 'Move into the barn' : 'Move out onto the island';
        let why = '';
        if (outside && G.isReady(o)) why = `${G.animalName(o)} is ready to collect. Collect it first, then it can go into the barn.`;
        else if (!outside && G.animalCount() >= G.barnCap()) why = `No room outside (${G.animalCount()}/${G.barnCap()}). Upgrade the barn or level up for more space.`;
        if (why) { mv.classList.add('dis'); mv.dataset.tip = why; mv.removeAttribute('title'); }
        mv.onclick = () => {
          if (why) { IP.Audio.play('error'); UI.toast(why, 'info'); return; }
          IP.Audio.play('click');
          if (outside ? G.storeAnimal(o.uid) : G.releaseAnimal(o.uid)) UI.renderBarn();
        };
        btns.append(rn, mv);
      }
      body.appendChild(row);
    }
  };
  function renderUpgrades(m, body, S, nx) {
    $('.total', m).innerHTML = `Level ${S.barnLvl} → ${S.barnLvl + 1}`;
    const pv = el('div', 'upbox');
    const now = el('div', 'up-barn'), next = el('div', 'up-barn next');
    now.appendChild(barnPic(S.barnLvl, 120)); now.appendChild(el('div', 'up-cap', `<b>${IP.BARN[S.barnLvl - 1].name}</b><br>+${IP.BARN_BONUS * S.barnLvl} animal slots`));
    next.appendChild(barnPic(S.barnLvl + 1, 120, true)); next.appendChild(el('div', 'up-cap', `<b>${nx.name}</b><br>+${IP.BARN_BONUS * (S.barnLvl + 1)} animal slots`));
    pv.append(now, el('div', 'up-arrow', '➜'), next);
    body.appendChild(pv);
    const grid = el('div', 'mat-grid');
    for (const [k, mat] of Object.entries(IP.MATS)) {
      const have = G.matCount(k), done = have >= nx.need;
      const c = el('div', 'mcard' + (done ? ' done' : ''));
      c.innerHTML = `<div class="mc-top">${mat.name}</div><div class="mc-pic"></div><div class="mc-count"><span class="star sm">★</span>${Math.min(have, nx.need)} of ${nx.need}</div>`;
      $('.mc-pic', c).appendChild(bigIcon('res', 'mat_' + k, 54));
      if (!done) {
        const b = el('button', 'obtn buy', `Buy <i class="ic-pearl"></i>${mat.ducats}`);
        b.title = `Buy 1 ${mat.name} for ${mat.ducats} Ducats`;
        b.onclick = () => { IP.Audio.play('click'); if (G.buyMat(k)) UI.renderBarn(); };
        c.appendChild(b);
      }
      grid.appendChild(c);
    }
    body.appendChild(grid);
    if (G.canUpgradeBarn()) {
      const pop = el('div', 'mat-pop');
      pop.innerHTML = `<div class="mp-box"><p>Congratulations! You collected everything needed to upgrade your barn. Press <b>Redeem All</b> to build your ${nx.name}!</p></div>`;
      const red = el('button', 'obtn big', 'Redeem All');
      red.onclick = () => { IP.Audio.play('click'); if (G.upgradeBarn()) { UI.barnTab = G.barnNext() ? 'up' : 'out'; UI.renderBarn(); } };
      $('.mp-box', pop).appendChild(red);
      body.appendChild(pop);
    }
  }
  // rename the island: a text box with the painted save (yes) and cancel (no) buttons
  UI.renameIsland = function () {
    UI.nameDialog('Name Your Island', G.islandName(), IP.ISLAND_NAME_MAX, 'My Island', (v) => { G.renameIsland(v); $('.islandname').textContent = G.islandName(); });
  };
  // a name box with the painted save (yes) and cancel (no) buttons, shared by the island and the monkey
  UI.nameDialog = function (title, value, max, placeholder, onSave) {
    let root = $('#confirm-root');
    if (!root) { root = el('div', 'confirm-root'); root.id = 'confirm-root'; document.body.appendChild(root); }
    root.innerHTML = '';
    const box = el('div', 'confirmbox');
    box.innerHTML = `<button class="cx" title="Close">✕</button><h3></h3><p class="ctext"><input class="b-name isl-name" maxlength="${max}" aria-label="Name"></p><div class="crow"></div>`;
    const inp = $('input', box); inp.value = value; inp.placeholder = placeholder; $('h3', box).textContent = title;
    const close = () => { root.style.display = 'none'; root.innerHTML = ''; };
    const mk = (key, label, cls) => { const b = el('button', 'cbtn ' + cls); b.title = label; const im = uiImg(key); if (im) b.appendChild(im); else b.textContent = label; return b; };
    const yes = mk('yes', 'Save name', 'yes'), no = mk('no', 'Cancel', 'no');
    yes.onclick = () => { IP.Audio.play('click'); onSave(inp.value); close(); };
    no.onclick = () => { IP.Audio.play('click'); close(); };
    inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') yes.click(); if (e.key === 'Escape') no.click(); };
    const x = $('.cx', box); const xi = uiImg('x'); if (xi) { x.textContent = ''; x.appendChild(xi); } x.onclick = no.onclick;
    $('.crow', box).append(yes, no);
    root.appendChild(box);
    root.onpointerdown = (e) => { if (e.target === root) close(); };
    root.style.display = 'flex';
    setTimeout(() => { inp.focus(); inp.select(); }, 0);
  };
  // the pirates raided the island: the pirate girl, what was lost, and how to stop it
  UI.pirates = function (lost) {
    let root = $('#confirm-root');
    if (!root) { root = el('div', 'confirm-root'); root.id = 'confirm-root'; document.body.appendChild(root); }
    root.innerHTML = '';
    const box = el('div', 'confirmbox piratebox');
    const pic = IP.ASSET_URLS && IP.ASSET_URLS.pirate_girl;
    box.innerHTML = `<button class="cx" title="Close">✕</button><h3>Pirates Attacked You!</h3>
      <div class="pb-pic">${pic ? `<img src="${pic}" alt="A pirate girl swinging her sword">` : ''}</div>
      <p class="ctext">You just lost <b>${fmt(lost)} coins</b>.<br>Buy a <b>Tiki Lighthouse</b> to prevent this.</p>
      <div class="crow"><button class="obtn big arr">Arrrr!</button></div>`;
    // closing it sends the pirates off: they stay two more seconds, then fade over two
    const close = () => { IP.Audio.play('click'); root.style.display = 'none'; root.innerHTML = ''; if (G.raid) G.raid.until = Math.min(G.raid.until, Date.now() + 4000); };
    const x = $('.cx', box); const xi = uiImg('x'); if (xi) { x.textContent = ''; x.appendChild(xi); } x.onclick = close;
    $('.arr', box).onclick = close;
    root.appendChild(box);
    root.onpointerdown = (e) => { if (e.target === root) close(); };
    root.style.display = 'flex';
  };
  // a small message box with just an OK button
  UI.info = function (title, text) {
    let root = $('#confirm-root');
    if (!root) { root = el('div', 'confirm-root'); root.id = 'confirm-root'; document.body.appendChild(root); }
    root.innerHTML = '';
    const box = el('div', 'confirmbox');
    box.innerHTML = `<button class="cx" title="Close">✕</button><h3>${title}</h3><p class="ctext">${text}</p><div class="crow"></div>`;
    const close = () => { root.style.display = 'none'; root.innerHTML = ''; };
    const ok = el('button', 'cbtn yes'); ok.title = 'OK'; const im = uiImg('yes'); if (im) ok.appendChild(im); else ok.textContent = 'OK';
    ok.onclick = () => { IP.Audio.play('click'); close(); };
    const x = $('.cx', box); const xi = uiImg('x'); if (xi) { x.textContent = ''; x.appendChild(xi); } x.onclick = ok.onclick;
    $('.crow', box).append(ok);
    root.appendChild(box);
    root.onpointerdown = (e) => { if (e.target === root) close(); };
    root.style.display = 'flex';
  };

  // ---------------- CUSTOMIZE ----------------
  UI.openCustomize = function () {
    const L = IP.LOOK;
    const S = G.state();
    let draft = Object.assign({}, S.look);
    let sec = L.SECTIONS[0], page = 0;
    const PER = 3;
    openModal('look', 'Customize Islander', 'look', (mb) => {
      const box = el('div', 'wardrobe');
      box.innerHTML = `
        <div class="wl">
          <div class="wgender"><button class="wg m" data-g="m"><b>♂</b>Male</button><button class="wg f" data-g="f"><b>♀</b>Female</button></div>
          <div class="wframe"><div class="wprev"></div></div>
          <button class="obtn big wsave">Save</button>
        </div>
        <div class="wr">
          <div class="wsecs"></div>
          <div class="wpanel">
            <div class="wopts"></div>
            <div class="wswatch"></div>
            <button class="shop-arrow left wl-arrow" title="Previous">${ARROW_L}</button><button class="shop-arrow right wr-arrow" title="Next">${ARROW_R}</button>
          </div>
          <div class="wname"></div>
        </div>`;
      mb.appendChild(box);
      const prev = $('.wprev', box);
      const drawPrev = () => { prev.innerHTML = ''; prev.appendChild(A.avatarPic(draft, 'full', 140, 196)); };
      // section buttons show the current look, zoomed on that part
      const PART = { hair: 'head', eyes: 'eyes', nose: 'nose', mouth: 'mouth', skin: 'face', acc: 'head', hat: 'hat', shirt: 'body', pants: 'legs' };
      const CARD = { hair: 'head', eyes: 'face', nose: 'face', mouth: 'face', skin: 'face', acc: 'head', hat: 'hat', shirt: 'body', pants: 'legs' };
      const secs = $('.wsecs', box);
      const drawSecs = () => {
        secs.innerHTML = '';
        for (const s2 of L.SECTIONS) {
          const b = el('button', 'wsec' + (s2 === sec ? ' on' : ''));
          b.title = s2.name;
          b.appendChild(A.avatarPic(draft, PART[s2.id], 58, 40)); b.appendChild(el('span', 'wscap', s2.name));
          b.onclick = () => { sec = s2; page = 0; IP.Audio.play('click'); drawAll(); };
          secs.appendChild(b);
        }
      };
      const list = () => L.forGender(sec.list, draft.g);
      const drawOpts = () => {
        const o = $('.wopts', box); o.innerHTML = '';
        const items = list(), pages = Math.max(1, Math.ceil(items.length / PER));
        page = Math.min(page, pages - 1);
        for (const it of items.slice(page * PER, page * PER + PER)) {
          const look = L.fix(Object.assign({}, draft, { [sec.id]: it.id }));
          const card = el('div', 'wopt' + (draft[sec.id] === it.id ? ' on' : ''));
          const pic = el('button', 'wpic'); pic.title = it.name;
          pic.appendChild(A.avatarPic(look, CARD[sec.id], 92, 80));
          pic.onclick = () => { draft[sec.id] = it.id; IP.Audio.play('click'); drawAll(); };
          card.appendChild(pic);
          card.appendChild(el('div', 'wonm', it.name));
          let tag;
          if (G.ownsLook(sec.id, it)) tag = el('div', 'wtag', L.free(it) ? 'Free' : 'Unlocked');
          else {
            tag = el('button', 'wtag buy', it.d ? `<i class="ic-pearl"></i>${it.d}` : `<i class="ic-coin"></i>${fmt(it.cost)}`);
            tag.title = 'Buy ' + it.name;
            tag.onclick = () => {
              const go = () => { if (G.buyLook(sec.id, it)) { draft[sec.id] = it.id; IP.Audio.play('coin'); UI.refreshModalMoney(); drawAll(); } };
              if (it.d) UI.confirm(`Buy ${it.name} for ${it.d} Ducats?`, go); else go();
            };
          }
          card.appendChild(tag);
          o.appendChild(card);
        }
        $('.wl-arrow', box).style.visibility = page > 0 ? 'visible' : 'hidden';
        $('.wr-arrow', box).style.visibility = page < pages - 1 ? 'visible' : 'hidden';
        // colour swatches: hair colour on the Hair page, eye colour on the Eyes page
        const sw = $('.wswatch', box); sw.innerHTML = '';
        sw.style.display = sec.colors ? '' : 'none';
        if (sec.colors) for (const col of sec.colors === 'skin' ? L.SKINS : sec.colors === 'eyeCol' ? L.EYE_COLS : L.HAIR_COLS) {
          const b = el('button', 'wsw' + (draft[sec.colors] === col ? ' on' : ''));
          b.style.background = col;
          b.onclick = () => { draft[sec.colors] = col; IP.Audio.play('click'); drawAll(); };
          sw.appendChild(b);
        }
        $('.wname', box).textContent = sec.name + (pages > 1 ? `  ·  ${page + 1}/${pages}` : '');
      };
      const drawAll = () => {
        draft = L.fix(draft);
        box.querySelectorAll('.wg').forEach((b) => b.classList.toggle('on', b.dataset.g === draft.g));
        drawPrev(); drawSecs(); drawOpts();
      };
      $('.wl-arrow', box).onclick = () => { page--; IP.Audio.play('click'); drawOpts(); };
      $('.wr-arrow', box).onclick = () => { page++; IP.Audio.play('click'); drawOpts(); };
      box.querySelectorAll('.wg').forEach((b) => b.onclick = () => {
        if (draft.g === b.dataset.g) return;
        // switching body keeps skin and hair colour, and starts from that body's free outfit
        draft = Object.assign({}, L.DEFAULT[b.dataset.g], { skin: draft.skin, hairCol: draft.hairCol, eyeCol: draft.eyeCol });
        page = 0; IP.Audio.play('click'); drawAll();
      });
      $('.wsave', box).onclick = () => {
        // anything tried on but not bought yet is bought now, after one confirmation
        const need = L.SECTIONS.map((s2) => [s2, s2.list.find((x) => x.id === draft[s2.id])]).filter(([s2, it]) => it && !G.ownsLook(s2.id, it));
        const coins = need.reduce((t, [, it]) => t + (it.d ? 0 : it.cost), 0), ducats = need.reduce((t, [, it]) => t + (it.d || 0), 0);
        const done = () => { G.setLook(draft); drawPortrait(); IP.Audio.play('coin'); UI.toast('Looking good!', 'good'); UI.closeModal(); };
        if (!need.length) return done();
        if (coins > S.coins || ducats > S.pearls) { UI.toast(`You need ${coins ? fmt(coins) + ' coins' : ''}${coins && ducats ? ' and ' : ''}${ducats ? ducats + ' Ducats' : ''} for this look.`, 'bad'); IP.Audio.play('error'); return; }
        const names = need.map(([, it]) => it.name).join(', ');
        UI.confirm(`Buy ${names} for ${[coins ? fmt(coins) + ' coins' : '', ducats ? ducats + ' Ducats' : ''].filter(Boolean).join(' and ')}?`, () => {
          for (const [s2, it] of need) G.buyLook(s2.id, it);
          done();
        });
      };
      drawAll();
    }, true);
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
            <li>Comb the <b>beach</b> for shells, bottles, gems and treasure. Green <b>Ducats</b> finish any timer instantly.</li>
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
  // yes / no question on top of whatever is open (a window underneath stays open)
  // sell some of one item: a slider (set to all at first) with arrows that step it by one, like the person's reference
  // mode: 'sell' (default), 'pantry' (move into the pantry) or 'out' (take back out of the pantry)
  UI.sellDialog = function (k, mode = 'sell') {
    const S = G.state(), have = mode === 'out' ? G.pantryCount(k) : (S.inv[k] || 0); if (!have) return;
    let root = $('#confirm-root');
    if (!root) { root = el('div', 'confirm-root'); root.id = 'confirm-root'; document.body.appendChild(root); }
    root.innerHTML = '';
    const box = el('div', 'confirmbox sellbox');
    box.innerHTML = `<button class="cx" title="Close">✕</button><h3>${IP.RES[k].name}</h3><div class="sl-pic"><span class="sl-ic"></span><b class="sl-n"></b></div>
      <div class="sl-row"><button class="sl-arr l" title="One less"></button><input type="range" min="1" max="${have}" value="${have}"><button class="sl-arr r" title="One more"></button></div>
      <p class="sl-for">${mode === 'sell' ? 'Sell for <span class="sl-c"></span>' : mode === 'pantry' ? 'Move to the pantry' : 'Take out of the pantry'}</p><div class="crow"></div>`;
    $('.sl-ic', box).appendChild(resIcon(k, 64));
    const rg = $('input', box);
    const upd = () => { const v = +rg.value; $('.sl-n', box).textContent = '×' + fmt(v); if (mode === 'sell') $('.sl-c', box).innerHTML = coinSpan(v * G.sellPrice(k)); rg.style.setProperty('--p', have > 1 ? ((v - 1) / (have - 1)) * 100 + '%' : '100%'); };
    rg.oninput = upd;
    $('.sl-arr.l', box).onclick = () => { rg.value = Math.max(1, +rg.value - 1); upd(); };
    $('.sl-arr.r', box).onclick = () => { rg.value = Math.min(have, +rg.value + 1); upd(); };
    upd();
    const close = () => { root.style.display = 'none'; root.innerHTML = ''; };
    const mk = (key, label, cls) => { const b = el('button', 'cbtn ' + cls); b.title = label; const im = uiImg(key); if (im) b.appendChild(im); else b.textContent = label; return b; };
    const y = mk('yes', 'Sell', 'yes'), n = mk('no', 'Cancel', 'no');
    y.onclick = () => { IP.Audio.play('click'); close(); const v = +rg.value; if (mode === 'pantry') G.toPantry(k, v); else if (mode === 'out') G.fromPantry(k, v); else G.sell(k, Math.min(v, S.inv[k] || 0)); };
    n.onclick = () => { IP.Audio.play('click'); close(); };
    const x = $('.cx', box); const xi = uiImg('x'); if (xi) { x.textContent = ''; x.appendChild(xi); } x.onclick = n.onclick;
    $('.crow', box).append(y, n);
    root.appendChild(box);
    root.onpointerdown = (e) => { if (e.target === root) close(); };
    root.style.display = 'flex';
    IP.Audio.play('open');
  };
  UI.confirm = function (text, onYes) {
    let root = $('#confirm-root');
    if (!root) { root = el('div', 'confirm-root'); root.id = 'confirm-root'; document.body.appendChild(root); }
    root.innerHTML = '';
    const box = el('div', 'confirmbox');
    box.innerHTML = `<button class="cx" title="Close">✕</button><h3>Are you sure?</h3><p class="ctext">${text}</p><div class="crow"></div>`;
    const close = () => { root.style.display = 'none'; root.innerHTML = ''; };
    const mk = (key, label, cls) => { const b = el('button', 'cbtn ' + cls); b.title = label; const im = uiImg(key); if (im) b.appendChild(im); else b.textContent = label; return b; };
    const y = mk('yes', 'Yes', 'yes'), n = mk('no', 'No', 'no');
    y.onclick = () => { IP.Audio.play('click'); close(); onYes(); };
    n.onclick = () => { IP.Audio.play('click'); close(); };
    const x = $('.cx', box); const xi = uiImg('x'); if (xi) { x.textContent = ''; x.appendChild(xi); } x.onclick = n.onclick;
    $('.crow', box).append(y, n);
    root.appendChild(box);
    root.onpointerdown = (e) => { if (e.target === root) close(); };
    root.style.display = 'flex';
    IP.Audio.play('open');
  };

  // ---------------- intro (plays while the island loads; click or any key skips) ----------------
  // The person's painted title drops in, then the view sinks to their painted horizon (layers cut by
  // tools/split-intro.js), and the island fades in.
  UI.playIntro = function (ready) {
    const box = el('div', 'ipintro'), U = IP.ASSET_URLS || {};
    const img = (k, cls) => (U[k] ? `<img class="${cls}" src="${U[k]}" alt="" draggable="false">` : '');
    box.innerHTML = `<div class="ip-world">
        <div class="ip-sky"></div>
        <div class="ip-logo">${img('intro_logo', 'ip-logoimg')}<span class="ip-shine"></span></div>
        <div class="ip-scenebox"><div class="ip-scene">
          <div class="ip-seafill"></div>
          ${img('intro_cloud_l', 'ip-cl')}${img('intro_cloud_r', 'ip-cr')}${img('intro_sea', 'ip-seaimg')}
          <div class="ip-glint g1"></div><div class="ip-glint g2"></div><div class="ip-glint g3"></div><div class="ip-glint g4"></div>
          <div class="ip-gl">${img('intro_gulls', '')}</div>
        </div></div>
      </div><div class="ip-skip">Click to skip</div>`;
    if (U.intro_logo) box.style.setProperty('--logo', `url(${U.intro_logo})`);
    document.body.appendChild(box);
    let done = false, playing = true;
    const finish = () => {
      if (done) return; done = true;
      box.classList.add('out'); setTimeout(() => box.remove(), 700);
      window.removeEventListener('keydown', skip, true);
    };
    const tryFinish = () => { if (!playing) Promise.resolve(ready).then(finish); };
    const skip = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } playing = false; box.classList.add('fast'); tryFinish(); };
    box.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip, true);
    setTimeout(() => { playing = false; tryFinish(); }, 7200);
  };

  // loading spinner: the painted sun with its rays turning
  UI.showLoader = function (text) {
    let l = $('#loader');
    if (!l) {
      l = el('div', 'loader'); l.id = 'loader';
      const sun = el('div', 'sunspin');
      const rays = uiImg('sun_rays', 'sun-rays'), face = uiImg('sun_face', 'sun-face');
      if (rays && face) sun.append(rays, face); else sun.classList.add('plain');
      l.append(sun, el('div', 'ltext', ''));
      document.body.appendChild(l);
    }
    $('.ltext', l).textContent = text || 'Loading…';
    l.classList.remove('out'); l.style.display = 'flex';
  };
  UI.hideLoader = function () {
    const l = $('#loader'); if (!l) return;
    l.classList.add('out'); setTimeout(() => { if (l.classList.contains('out')) l.style.display = 'none'; }, 450);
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
  // every shop-style window fits the screen after it is drawn
  for (const f of ['renderInventory', 'renderShop', 'renderCookbook', 'renderBarn']) { const g = UI[f]; UI[f] = function () { const r = g.apply(this, arguments); UI.fitModal(); return r; }; }
})(window.IP);
