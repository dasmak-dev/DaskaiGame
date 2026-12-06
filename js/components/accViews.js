/* =============================================================
 * components/accViews.js — v5.50: vestidor y tienda de accesorios.
 *
 *   V.accessories({ tab: 'wardrobe' | 'shop', uid })  → ventana con dos pestañas
 *     · Vestidor: el daskai en grande, sus 4 huecos (cabeza, cara, cuello, espalda) y tu almacén. Al pulsar un
 *       accesorio se ve puesto (prueba); «Poner» lo coloca. Se puede quitar lo puesto y el de nacimiento.
 *     · Tienda: 12 accesorios del día + 6 del festival (o especiales), con la cuenta atrás hasta las 21:00.
 *   V.accIcon(id, size)  → dibujo pequeño de un accesorio (sobre un daskai neutro)
 * ============================================================= */
(function () {
  const { h, btn } = DK.ui;
  const V = DK.views, D = DK.data, t = (k, p) => DK.t(k, p);
  const A = () => DK.acc, S = () => DK.accShop;
  const SLOT_IC = { head: 'crown', face: 'eye', neck: 'gem', back: 'feather' };

  V.accIcon = (id, size = 40) => {
    const el = h('span', { class: 'acc-ic r-' + A().rarity(id), style: { width: size + 'px', height: size + 'px' } });
    try { el.innerHTML = DK.looks.icon('final', id); } catch (e) { /* */ }
    return el;
  };
  const rarityTag = (id) => h('span', { class: 'acc-rar r-' + A().rarity(id) }, t('acc.rarity.' + A().rarity(id)));
  const priceTag = (id) => h('span', { class: 'acc-price' }, DK.icon('emblem', 13), A().price(id));
  const fmtLeft = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m >= 60 ? t('acc.leftH', { h: Math.floor(m / 60), m: m % 60 }) : t('acc.leftM', { m }); };

  V.accessories = ({ tab = 'wardrobe', uid = null } = {}) => {
    const all = () => DK.party.all().filter((d) => !d.temp);
    const team = () => DK.party.active();
    let cur = (uid && DK.party.get(uid)) || team()[0] || all()[0];
    let slot = 'head', trying = null; // accesorio que se está probando
    const holder = h('div', { class: 'acc-host' });
    let ticker = 0;

    /** Look para la vista previa: lo que lleva + (si pruebas algo) eso en su hueco. */
    const previewLook = (d, extra) => {
      const L = Object.assign({}, DK.looks.of(d));
      if (extra) { const s2 = A().def(extra).slot; L.acc = (L.acc || []).filter((x) => A().def(x) && A().def(x).slot !== s2).concat([extra]); }
      return L;
    };
    const big = (d, extra, size = 220) => h('div', { class: 'acc-stage' }, h('div', { class: 'acc-glow' }), V.sprite(d.species, { size, look: previewLook(d, extra), shiny: !!d.shiny, cls: 'float' }));

    function tabs() {
      const T = (id, icon, label, badge) => h('button', { class: 'acc-tab' + (tab === id ? ' on' : ''), type: 'button', onClick: () => { tab = id; trying = null; draw(); } }, DK.icon(icon, 15), h('span', null, label), badge ? h('i', { class: 'acc-dot' }) : null);
      return h('div', { class: 'acc-tabs' }, T('wardrobe', 'user', t('acc.wardrobe')), T('shop', 'shop', t('acc.shop'), S().fresh()),
        h('span', { class: 'grow' }), h('span', { class: 'acc-wallet', tip: t('acc.emblemsTip') }, DK.icon('emblem', 15), h('b', null, DK.camp.emblems())));
    }

    /* ---------------- Vestidor ---------------- */
    function wardrobe() {
      const d = cur;
      if (!d) return DK.ui.empty('paw', t('acc.noDaskai'), '');
      const eq = A().equipped(d), nat = A().natural(d);
      // Selector de daskai: el equipo (y el elegido, si no está en él)
      const pick = team().slice(); if (!pick.includes(d)) pick.unshift(d);
      const who = h('div', { class: 'acc-who' }, pick.map((x) => h('button', { class: 'acc-who-b' + (x === d ? ' on' : ''), type: 'button', tip: DK.daskai.name(x), onClick: () => { cur = x; trying = null; draw(); } },
        V.sprite(x.species, { size: 40, look: DK.looks.of(x), shiny: !!x.shiny }))));
      const slotCard = (s) => {
        const id = eq[s], isNat = !id && nat && nat.slot === s, covered = id && nat && nat.slot === s;
        const strip = async () => {
          const cost = A().stripCost(d);
          if (cost > 0 && !(await DK.ui.confirm(t('acc.stripQ'), t('acc.stripPay', { name: A().name(nat.id), n: cost.toLocaleString(DK.i18n.lang) }), { okLabel: t('acc.stripOk', { n: cost.toLocaleString(DK.i18n.lang) }) }))) return;
          const r = A().strip(d);
          if (r === 'coins') DK.ui.toast(t('acc.noCoins'), { icon: 'coin', kind: 'bad' });
          else if (r === 'ok') { DK.audio.sfx('select'); DK.ui.toast(t('acc.stripped', { name: A().name(nat.id) }), { icon: 'sparkles', kind: 'good' }); }
          draw();
        };
        return h('div', { class: 'acc-slot' + (slot === s ? ' on' : '') + (id || isNat ? ' full' : ''), role: 'button', tabindex: 0, onClick: () => { slot = s; trying = null; draw(); } },
          h('div', { class: 'acc-slot-h' }, DK.icon(SLOT_IC[s], 13), h('small', null, t('acc.slot.' + s))),
          id ? V.accIcon(id, 46) : isNat ? V.accIcon(nat.id, 46) : h('span', { class: 'acc-slot-empty' }, DK.icon('plus', 16)),
          h('b', { class: 'acc-slot-n' }, id ? A().name(id) : isNat ? A().name(nat.id) : t('acc.empty')),
          isNat ? h('span', { class: 'acc-nat', tip: nat.visible ? t('acc.natTip') : t('acc.natHiddenTip') }, DK.icon('star', 11), t(nat.visible ? 'acc.natural' : 'acc.naturalHidden')) : null,
          covered ? h('span', { class: 'acc-nat muted' }, t('acc.covers', { name: A().name(nat.id) })) : null,
          id ? h('button', { class: 'acc-x', type: 'button', tip: t('acc.unequip'), onClick: (e) => { e.stopPropagation(); A().unequip(d, s); DK.audio.sfx('click'); draw(); } }, DK.icon('x', 12))
            : isNat ? h('button', { class: 'acc-strip', type: 'button', onClick: (e) => { e.stopPropagation(); strip(); } }, DK.icon('undo', 12), A().stripCost(d) ? t('acc.stripCost', { n: A().stripCost(d).toLocaleString(DK.i18n.lang) }) : t('acc.stripFree')) : null);
      };
      // Almacén (del hueco elegido)
      const owned = Object.keys(A().inv()).filter((id) => A().count(id) > 0 && A().def(id) && A().def(id).slot === slot)
        .sort((a, b) => ['legendario', 'epico', 'raro', 'comun'].indexOf(A().rarity(a)) - ['legendario', 'epico', 'raro', 'comun'].indexOf(A().rarity(b)) || A().name(a).localeCompare(A().name(b)));
      const grid = owned.length ? h('div', { class: 'acc-grid' }, owned.map((id) => h('button', { class: 'acc-item' + (trying === id ? ' on' : ''), type: 'button', onClick: () => { trying = trying === id ? null : id; draw(); } },
        V.accIcon(id, 52), h('b', null, A().name(id)), rarityTag(id), A().count(id) > 1 ? h('span', { class: 'acc-n' }, '×' + A().count(id)) : null)))
        : h('div', { class: 'acc-none' }, DK.icon(SLOT_IC[slot], 22), h('p', null, t('acc.noneSlot', { slot: t('acc.slot.' + slot).toLowerCase() })),
          btn({ icon: 'shop', label: t('acc.toShop'), size: 'sm', variant: 'tone', onClick: () => { tab = 'shop'; draw(); } }));
      const tryBar = trying ? h('div', { class: 'acc-trybar' }, h('span', null, DK.icon('eye', 14), ' ', t('acc.trying', { name: A().name(trying) })),
        btn({ icon: 'check', label: t('acc.equip'), size: 'sm', variant: 'primary', onClick: () => { if (A().equip(d, trying)) { DK.audio.sfx('select'); trying = null; draw(); } } }),
        btn({ label: t('common.cancel'), size: 'sm', variant: 'ghost', onClick: () => { trying = null; draw(); } })) : null;
      return h('div', { class: 'acc-ward' },
        h('div', { class: 'acc-left' }, big(d, trying), h('div', { class: 'acc-dname' }, h('b', null, DK.daskai.name(d)), h('small', { class: 'muted' }, t('common.lvl') + ' ' + d.level)), who),
        h('div', { class: 'acc-right' },
          h('div', { class: 'acc-slots' }, A().SLOTS.map(slotCard)),
          h('div', { class: 'acc-sec-h' }, h('b', null, t('acc.storage')), h('small', { class: 'muted' }, t('acc.storageN', { n: A().total() }))),
          tryBar, grid,
          h('p', { class: 'muted small acc-help' }, DK.icon('info', 12), ' ', t('acc.help'))));
    }

    /* ---------------- Tienda ---------------- */
    function shop() {
      const items = S().items(), d = cur || team()[0];
      S().markSeen();
      const card = (id) => {
        const p = A().price(id), can = DK.camp.emblems() >= p;
        return h('div', { class: 'acc-card r-' + A().rarity(id) + (trying === id ? ' on' : ''), role: 'button', tabindex: 0, onClick: () => { trying = trying === id ? null : id; draw(); } },
          V.accIcon(id, 64), h('b', null, A().name(id)), h('div', { class: 'acc-card-tags' }, rarityTag(id), h('span', { class: 'acc-slotname' }, DK.icon(SLOT_IC[A().def(id).slot], 11), t('acc.slot.' + A().def(id).slot))),
          A().count(id) ? h('span', { class: 'acc-own' }, t('acc.owned', { n: A().count(id) })) : null,
          h('button', { class: 'acc-buy', type: 'button', disabled: !can, tip: can ? '' : t('acc.needEmblems', { n: p - DK.camp.emblems() }),
            onClick: (e) => { e.stopPropagation(); const r = S().buy(id); if (r === 'ok') { DK.audio.sfx('achievement'); DK.ui.toast(t('acc.bought', { name: A().name(id) }), { icon: 'sparkles', kind: 'good' }); trying = id; } else DK.ui.toast(t('acc.err.' + r), { icon: 'alert', kind: 'bad' }); draw(); } },
            DK.icon('emblem', 13), p));
      };
      const F = items.eventId && DK.festival ? DK.festival.def(items.eventId) : null;
      const left = h('span', { class: 'acc-left-t' }, DK.icon('clock', 13), t('acc.newIn', { t: fmtLeft(S().nextReset()) }));
      clearInterval(ticker); ticker = setInterval(() => { if (!document.body.contains(left)) { clearInterval(ticker); return; } left.lastChild.textContent = t('acc.newIn', { t: fmtLeft(S().nextReset()) }); if (S().dayKey() !== items.key) draw(); }, 30000);
      return h('div', { class: 'acc-shop' },
        d ? h('div', { class: 'acc-shop-prev' }, big(d, trying, 150), h('div', { class: 'acc-prev-txt' },
          h('b', null, trying ? A().name(trying) : t('acc.shopHi')), h('small', { class: 'muted' }, trying ? t('acc.onYour', { name: DK.daskai.name(d) }) : t('acc.shopHint')),
          trying ? btn({ icon: 'user', label: t('acc.toWardrobe'), size: 'sm', variant: 'ghost', onClick: () => { tab = 'wardrobe'; slot = A().def(trying).slot; draw(); } }) : null)) : null,
        h('div', { class: 'acc-sec-h' }, F ? h('b', { class: 'acc-ev' }, DK.icon(F.icon, 15), t('acc.eventSec', { name: t('fest.' + F.id + '.name') })) : h('b', null, DK.icon('star', 15), ' ', t('acc.specialSec')),
          F ? h('small', { class: 'muted' }, t('fest.daysLeft', { n: DK.festival.daysLeft() })) : h('small', { class: 'muted' }, t('acc.specialHint'))),
        h('div', { class: 'acc-cards ev' }, items.event.map(card)),
        h('div', { class: 'acc-sec-h' }, h('b', null, DK.icon('shop', 15), ' ', t('acc.todaySec')), left),
        h('div', { class: 'acc-cards' }, items.normal.map(card)));
    }

    const draw = () => {
      const sc = holder.querySelector('.acc-body'), y = sc ? sc.scrollTop : 0;
      holder.replaceChildren(tabs(), h('div', { class: 'acc-body' }, tab === 'shop' ? shop() : wardrobe()));
      const b = holder.querySelector('.acc-body'); if (b) b.scrollTop = y;
    };
    draw();
    const m = DK.ui.modal({ title: t('acc.title'), icon: 'sparkles', cls: 'acc-modal', size: 'wide', closeX: true, content: () => holder });
    m.promise.then(() => { clearInterval(ticker); DK.emit('acc:closed', {}); });
    return m;
  };

  // Entradas: campamento (fila de accesos) y el botón del equipo (screens/team.js)
  DK.menus.add('hub', { id: 'accessories', icon: 'sparkles', order: 30, label: () => t('acc.title') + (DK.accShop && DK.store.state && DK.accShop.fresh() ? ' •' : ''), desc: () => t('acc.hubDesc'),
    visible: () => !!DK.store.state, action: () => V.accessories({ tab: DK.accShop.fresh() ? 'shop' : 'wardrobe' }) });
})();
