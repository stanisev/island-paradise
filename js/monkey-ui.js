// Island Paradise — the monkey's cards, corner button, tooltip and shop pages (logic in js/monkey.js).
// The cards are the person's paintings (img/ui_monkey_card_*) with live words, tick boxes and buttons laid over them.
(function (IP) {
  const UI = IP.UI, G = IP.G, M = IP.MONKEY, U = IP.ASSET_URLS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const img = (k, cls) => (U[k] ? `<img class="${cls || ''}" src="${U[k]}" alt="">` : '');
  const fmt = (n) => Math.floor(n).toLocaleString('en-US');
  const banana = (cls) => img('icon_mystic_banana', cls || 'mk-ban');

  // a card: the painting, a close X over its corner arrow, and boxes placed in shares of the painting
  function card(kind, w, build) {
    const root = $('#modal-root');
    root.innerHTML = '';
    const c = el('div', 'mkcard mk-' + kind);
    c.style.width = `min(${w}px, 94vw)`;
    c.innerHTML = img('ui_monkey_card_' + kind, 'mk-bg') + '<button class="mk-x" title="Close"></button>';
    const x = $('.mk-x', c); x.innerHTML = img('ui_x') || '✕';
    x.onclick = () => { IP.Audio.play('click'); UI.closeModal(); };
    root.appendChild(c);
    root.style.display = 'flex';
    UI.modal = 'monkey';
    $('#popover').style.display = 'none';
    IP.Audio.play('open');
    build(c);
  }
  const box = (c, cls, [l, t, w, h], html) => { const b = el('div', 'mk-box ' + cls, html == null ? null : `<div>${html}</div>`); Object.assign(b.style, { left: l + '%', top: t + '%', width: w + '%', height: h + '%' }); c.appendChild(b); return b; };
  const btn = (label, on) => { const b = el('button', 'mk-btn', label); b.onclick = () => { IP.Audio.play('click'); on(); }; return b; };

  // what would you like me to work on?
  UI.openMonkey = function () {
    if (!M.owned()) return;
    if (M.hungry()) return UI.monkeyHungry();
    const mk = G.state().monkey, opts = Object.assign({}, mk.opts);
    card('work', 430, (c) => {
      const t = box(c, 'mk-title', [28.9, 14.6, 53, 9.2], `<span>Hey, I'm <span class="mk-name" title="Rename him"></span><button class="mk-pen" title="Rename">✎</button>! What would you like me to work on?</span>`);
      const nm = $('.mk-name', t);
      nm.textContent = M.name();
      const edit = () => { IP.Audio.play('click'); UI.nameDialog('Name Your Monkey', M.name(), 16, 'Monkey', (v) => { M.rename(v); nm.textContent = M.name(); }); };
      nm.onclick = edit; $('.mk-pen', t).onclick = edit;
      const list = box(c, 'mk-list', [21.1, 26.7, 69.6, 48.7]);
      const rows = {};
      for (const [k, label] of M.OPTS) {
        const r = el('label', 'mk-opt' + (k === 'replant' ? ' sub' : ''), `<span class="mk-tick"></span><span>${label}</span>`);
        r.onclick = (e) => { e.preventDefault(); if (k === 'replant' && !opts.crops) return; opts[k] = !opts[k]; IP.Audio.play('tick'); paint(); };
        rows[k] = r; list.appendChild(r);
      }
      list.appendChild(el('div', 'mk-cost', `Each action costs one Mystic Banana!<br><span class="mk-have">${banana()} You have <b>${fmt(M.bananas())}</b></span>`));
      function paint() { for (const [k] of M.OPTS) { rows[k].classList.toggle('on', !!opts[k]); rows[k].classList.toggle('off', k === 'replant' && !opts.crops); } }
      paint();
      const row = box(c, 'mk-btns', [19.8, 80.4, 72.4, 13.3]);
      row.appendChild(btn('Okay', () => {
        if (!M.OPTS.some(([k]) => opts[k] && k !== 'replant')) { UI.toast('Tick at least one job for your monkey.', 'info'); return; }
        M.set(opts, true); UI.closeModal();
        UI.toast(M.hasWork() ? 'Your monkey is off to work!' : 'Your monkey will get to work as soon as something is ready.', 'good');
      }));
      const stop = btn('Stop!', () => { M.set(opts, false); UI.closeModal(); UI.toast('Your monkey is taking a break.', 'info'); });
      if (!mk.on) stop.classList.add('dim');
      row.appendChild(stop);
    });
  };
  // the first time he comes home
  UI.monkeyHello = function () {
    card('hello', 430, (c) => {
      box(c, 'mk-text', [37.6, 12.8, 55.9, 23.6], "Looks like you've got yourself a monkey! He can be a great help to you on your island.");
      box(c, 'mk-text', [7.5, 39.4, 85.9, 17.6], `Feed him with Mystic Bananas and let him go to work – he'll harvest your trees, crops, and animals without you lifting a finger!`);
      box(c, 'mk-text mk-small', [7.5, 58.5, 62, 10], `Here's a first bunch of <b>${IP.MONKEY_GIFT}</b> to get him started. Click him to pick his jobs.`);
      box(c, 'mk-btns', [28.5, 73.9, 38.6, 13.3]).appendChild(btn('Okay', () => { UI.closeModal(); UI.openMonkey(); }));
    });
  };
  // out of bananas
  UI.monkeyHungry = function () {
    card('hungry', 520, (c) => {
      box(c, 'mk-text mk-mid', [33.8, 22, 58.8, 27.4], "I can't do any work while I'm hungry! Got any Mystic bananas for me to eat?");
      box(c, 'mk-btns', [19.2, 64.5, 55.4, 25.5]).appendChild(btn('Buy More Bananas!', () => UI.openShop('boost')));
    });
  };
  G.on('monkey', (ev) => {
    if (ev === 'new') UI.monkeyHello();
    if (ev === 'hungry' && !UI.modal) UI.monkeyHungry();
    UI.monkeyBtn();
  });

  // ---- corner button, under Market Buzz ----
  UI.monkeyBtn = function () {
    const cb = $('.cardbtns'); if (!cb) return;
    let b = $('#b-monkey');
    if (!b) {
      b = el('button', 'cbtn on', img('ui_monkey_btn') || '🐒'); b.id = 'b-monkey'; b.title = 'Monkey';
      b.onclick = () => { IP.Audio.play('click'); UI.openMonkey(); };
      cb.appendChild(b);
    }
    b.style.display = M.owned() ? '' : 'none';
    b.classList.toggle('busy', M.working());
  };
  setInterval(() => UI.monkeyBtn && UI.monkeyBtn(), 1000);

  // ---- tooltip ----
  const prevDescribe = UI.describe;
  UI.describe = function (pick) {
    if (pick && (pick.type === 'monkey' || pick.type === 'monkeyBubble')) {
      const st = M.status();
      return `<b>${M.name()}</b> – ${st}<br><small>${banana('mk-ban sm')} ${fmt(M.bananas())} Mystic Bananas · ${pick.type === 'monkeyBubble' ? 'click the bubble to buy more' : st === 'Working' ? 'click to stop him' : 'click to give him jobs'}</small>`;
    }
    return prevDescribe.call(this, pick);
  };

  // ---- shop: the monkey with the animals, Mystic Bananas on the Boosts page ----
  const pic = (k, w) => { const i = new Image(); i.src = U[k] || ''; i.style.cssText = `max-width:${w}px;max-height:${w}px;object-fit:contain`; return i; };
  UI.shopExtra = function (tab, add) {
    const st = G.state();
    if (tab === 'animal') {
      const it = IP.ITEMS.monkey;
      add({ first: true, name: it.name, lvl: it.lvl, img: () => pic('monkey_front', 70), cost: it.cost, cur: 'coin', desc: it.desc,
        lines: [`Gives <b>+${it.xp}</b> XP`, 'Only one per island'],
        disabled: st.monkey ? 'You already have a monkey' : '',
        onBuy: () => { if (st.coins < it.cost) { UI.toast(`You need ${fmt(it.cost)} coins for the monkey.`, 'bad'); IP.Audio.play('error'); return; } UI.startPlace('monkey'); UI.hint && UI.hint('Click a free spot to put your monkey down. Right-click to cancel.'); } });
    }
    if (tab === 'boost') {
      const head = document.querySelector('.modal.shopm .shop-head');
      if (head) head.appendChild(el('div', 'shop-note', `${banana('mk-ban sm')} Your monkey eats one Mystic Banana per job.`));
      IP.BANANA_PACKS.forEach(([n, d], i) => add({ grp: 'banana', name: `${fmt(n)} Bananas`, lvl: 1, img: () => pic('icon_mystic_banana', 66), cost: d, cur: 'pearl',
        lines: [`You have <b>${fmt(st.bananas || 0)}</b>`, st.monkey ? '' : 'Get a monkey in Animals'],
        onBuy: () => { if (M.buyBananas(i)) { UI.toast(`+${fmt(n)} Mystic Bananas for your monkey.`, 'good'); UI.renderShop(); } } }));
    }
  };
})(window.IP);
