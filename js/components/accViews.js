/* =============================================================
 * components/accViews.js — vestidor y tienda de accesorios (v5.50; v5.51: rediseño).
 *
 *   V.accessories({ tab: 'wardrobe' | 'shop', uid })  → ventana con dos pestañas
 *     · Vestidor: escenario con el daskai (de su color, con suelo y luz), sus 4 huecos debajo, cambiar de daskai
 *       arriba y, a la derecha, el almacén con filtros por hueco. Pulsar un accesorio lo prueba; «Poner» lo coloca.
 *     · Tienda: el daskai probándose lo que eliges, los 6 del festival (o especiales) y los 12 del día.
 *   V.accIcon(id, size)  → dibujo del accesorio (encuadrado en su hueco)
 *   V.accPrice(id)       → precio (monedas y/o emblemas)
 * ============================================================= */
(function () {
  const { h, btn } = DK.ui;
  const V = DK.views, D = DK.data, t = (k, p) => DK.t(k, p);
  const A = () => DK.acc, S = () => DK.accShop;
  const SLOT_IC = { head: 'slotHead', face: 'slotFace', neck: 'slotNeck', back: 'slotBack' }; // v5.52: iconos de las partes del cuerpo
  const RORD = ['legendario', 'epico', 'raro', 'comun'];
  const fmt = (n) => (n | 0).toLocaleString(DK.i18n.lang);

  V.accIcon = (id, size = 40, hue = 0) => {
    const el = h('span', { class: 'acc-ic r-' + A().rarity(id), style: { width: size + 'px', height: size + 'px' } });
    try { el.innerHTML = DK.looks.accIcon ? DK.looks.accIcon(id, hue || 0) : DK.looks.icon('final', id); } catch (e) { /* */ }
    return el;
  };
  V.accPrice = (id) => { const p = A().price(id); return h('span', { class: 'acc-pr' },
    p.emblems ? h('span', null, DK.icon('emblem', 13), p.emblems) : null, p.coins || !p.emblems ? h('span', null, DK.icon('coin', 13), fmt(p.coins)) : null); };
  const rarityTag = (id) => h('span', { class: 'acc-rar r-' + A().rarity(id) }, t('acc.rarity.' + A().rarity(id)));
  const fmtLeft = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m >= 60 ? t('acc.leftH', { h: Math.floor(m / 60), m: m % 60 }) : t('acc.leftM', { m }); };

  V.accessories = ({ tab = 'wardrobe', uid = null } = {}) => {
    const team = () => DK.party.active();
    // v5.52: el vestidor es sólo para el daskai elegido (el que abriste, o tu líder desde el campamento)
    const d = (uid && DK.party.get(uid)) || team()[0] || DK.party.all()[0];
    let filter = 'all', sel = 'head', pending = null;
    let dr = d ? A().draft(d) : null; // borrador: nada se guarda hasta «Guardar cambios»
    if (dr) sel = A().SLOTS.find((s) => dr.eq[s] || (dr.nat && !dr.nn && dr.nat.slot === s)) || 'head'; // empieza en el primer hueco ocupado
    const holder = h('div', { class: 'acc-host' });
    let ticker = 0, modal = null;

    /** Escenario: luz del color de su casa, suelo en pixel art, destellos y el daskai casi quieto. */
    const stage = (look, size = 210) => {
      const hc = (D.houses[d.house] || {}).color || '#fbbf24';
      const floor = DK.pix && DK.pix.terrain ? DK.pix.terrain([hc, '#1f2937'], 'acc-floor') : '';
      return h('div', { class: 'acc-stage', style: { '--hc': hc } },
        h('div', { class: 'acc-light' }), h('div', { class: 'acc-floor', style: floor ? { backgroundImage: `url(${floor})` } : null }),
        h('div', { class: 'acc-sparks', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map((i) => h('i', { class: 's' + i }))),
        h('div', { class: 'acc-zoom' }, h('div', { class: 'acc-idle' }, V.sprite(d.species, { size, look, shiny: !!d.shiny }))),
        h('div', { class: 'acc-plinth' }));
    };
    const dirty = () => dr && A().draftDirty(d, dr);

    function top() {
      const T = (id, icon, label, badge) => h('button', { class: 'acc-tab' + (tab === id ? ' on' : ''), type: 'button', onClick: () => { tab = id; pending = null; draw(); } },
        DK.icon(icon, 16), h('span', null, label), badge ? h('i', { class: 'acc-dot' }) : null);
      return h('div', { class: 'acc-top' }, h('div', { class: 'acc-tabs' }, T('wardrobe', 'hanger', t('acc.wardrobe')), T('shop', 'shop', t('acc.shop'), S().fresh())),
        h('div', { class: 'acc-wallet' }, h('span', { tip: t('acc.coinsTip') }, DK.icon('coin', 15), h('b', null, fmt(DK.wallet.get()))), h('span', { tip: t('acc.emblemsTip') }, DK.icon('emblem', 15), h('b', null, fmt(DK.camp.emblems())))));
    }

    /* ---------------- Vestidor ---------------- */
    function wardrobe() {
      if (!d) return DK.ui.empty('paw', t('acc.noDaskai'), '');
      const nat = dr.nat && !dr.nn ? dr.nat : null;
      const shown = (s) => dr.eq[s] || (nat && nat.slot === s ? nat.id : null);
      // Huecos: fichas cuadradas (icono del hueco en la esquina)
      const tile = (s) => {
        const id = shown(s), isNat = id && !dr.eq[s];
        return h('button', { class: 'acc-tile' + (sel === s ? ' on' : '') + (id ? ' full r-' + A().rarity(id) : ''), type: 'button', tip: id ? A().name(id) : t('acc.slot.' + s), 'aria-label': t('acc.slot.' + s),
          onClick: () => { sel = s; filter = s; draw(); } },
          id ? V.accIcon(id, 60, dr.ah[id]) : h('span', { class: 'acc-tile-empty' }, DK.icon(SLOT_IC[s], 26)),
          h('span', { class: 'acc-tile-badge' }, DK.icon(SLOT_IC[s], 11)),
          isNat ? h('span', { class: 'acc-tile-star', tip: t('acc.natural') }, DK.icon('star', 9)) : null,
          h('small', { class: 'acc-tile-l' }, t('acc.slot.' + s)));
      };
      // Detalle del hueco elegido: nombre, color y quitar
      const detail = () => {
        const id = shown(sel), isNat = id && !dr.eq[sel];
        if (!id) return h('div', { class: 'acc-detail empty' }, DK.icon(SLOT_IC[sel], 16), h('span', null, t('acc.slotEmpty', { slot: t('acc.slot.' + sel) })));
        const cost = isNat && !nat.visible ? dr.strip : 0;
        return h('div', { class: 'acc-detail' },
          h('div', { class: 'acc-detail-h' }, h('b', null, A().name(id)), rarityTag(id), isNat ? h('span', { class: 'acc-nat', tip: nat.visible ? t('acc.natTip') : t('acc.natHiddenTip') }, DK.icon('star', 10), t(nat.visible ? 'acc.natural' : 'acc.naturalHidden')) : null,
            h('span', { class: 'grow' }),
            isNat ? h('button', { class: 'acc-mini', type: 'button', tip: cost ? t('acc.stripPayTip', { n: fmt(cost) }) : t('acc.natTip'), onClick: () => { A().draftStrip(dr); draw(); } }, DK.icon('undo', 12), cost ? [t('acc.strip') + ' · ', DK.icon('coin', 11), fmt(cost)] : t('acc.stripFree'))
              : h('button', { class: 'acc-mini', type: 'button', onClick: () => { A().draftUnequip(dr, sel); draw(); } }, DK.icon('x', 12), t('acc.unequipShort'))),
          h('div', { class: 'acc-hues', role: 'radiogroup', 'aria-label': t('acc.color') }, h('small', null, t('acc.color')),
            A().HUES.map((hu) => h('button', { class: 'acc-hue' + ((dr.ah[id] || 0) === hu ? ' on' : '') + (hu === -1 ? ' silver' : hu === 0 ? ' orig' : ''), type: 'button', role: 'radio', 'aria-checked': String((dr.ah[id] || 0) === hu),
              tip: hu === 0 ? t('acc.colorOrig') : hu === -1 ? t('acc.colorSilver') : '', style: hu > 0 ? { filter: `hue-rotate(${hu}deg)` } : null, onClick: () => { if (hu) dr.ah[id] = hu; else delete dr.ah[id]; draw(); } }))));
      };
      // Almacén (del borrador)
      const owned = Object.keys(dr.inv).filter((id) => (dr.inv[id] | 0) > 0 && A().def(id));
      const count = (f) => owned.filter((id) => f === 'all' || A().def(id).slot === f).reduce((a, id) => a + (dr.inv[id] | 0), 0);
      const list = owned.filter((id) => filter === 'all' || A().def(id).slot === filter).sort((a, b) => RORD.indexOf(A().rarity(a)) - RORD.indexOf(A().rarity(b)) || A().name(a).localeCompare(A().name(b)));
      const chips = h('div', { class: 'acc-chips' }, ['all'].concat(A().SLOTS).map((f) => h('button', { class: 'acc-chip' + (filter === f ? ' on' : ''), type: 'button', onClick: () => { filter = f; if (f !== 'all') sel = f; draw(); } },
        DK.icon(f === 'all' ? 'grid' : SLOT_IC[f], 13), h('span', null, f === 'all' ? t('acc.all') : t('acc.slot.' + f)), h('small', null, count(f)))));
      const grid = list.length ? h('div', { class: 'acc-grid' }, list.map((id) => h('button', { class: 'acc-item r-' + A().rarity(id), type: 'button', tip: t('acc.tapToWear'), onClick: () => { if (A().draftToggle(dr, id)) { sel = A().def(id).slot; DK.audio.sfx('click'); } draw(); } },
        V.accIcon(id, 60), h('b', null, A().name(id)), h('span', { class: 'acc-item-f' }, rarityTag(id), (dr.inv[id] | 0) > 1 ? h('span', { class: 'acc-n' }, '×' + dr.inv[id]) : null))))
        : h('div', { class: 'acc-none' }, h('span', { class: 'acc-none-ic' }, DK.icon('hanger', 24)), h('b', null, filter === 'all' ? t('acc.noneAll') : t('acc.noneSlot', { slot: t('acc.slot.' + filter).toLowerCase() })),
          h('small', { class: 'muted' }, t('acc.noneHint')), btn({ icon: 'shop', label: t('acc.toShop'), size: 'sm', variant: 'primary', onClick: () => { tab = 'shop'; draw(); } }));
      const nEq = A().SLOTS.filter((s) => shown(s)).length;
      return h('div', { class: 'acc-ward' },
        h('section', { class: 'acc-card-l' },
          h('div', { class: 'acc-dhead' }, h('div', null, h('b', null, DK.daskai.name(d)), h('small', null, `${t('common.lvl')} ${d.level} · ${DK.daskai.speciesName(d)}`)),
            h('span', { class: 'acc-count', tip: t('acc.countTip') }, DK.icon('hanger', 13), `${nEq}/4`)),
          stage(A().draftLook(d, dr)),
          h('div', { class: 'acc-tiles' }, A().SLOTS.map(tile)),
          detail()),
        h('section', { class: 'acc-card-r' },
          h('div', { class: 'acc-sec-h' }, h('b', null, DK.icon('bag', 15), t('acc.storage')), h('small', { class: 'muted' }, t('acc.tapToWear'))),
          chips, grid));
    }
    /** Barra fija de abajo: guardar o descartar todo lo del vestidor. */
    function footer() {
      if (!d) return null; // también en la tienda: el borrador sigue vivo y el modal no cambia de alto
      const on = dirty(), cost = A().draftCost(d, dr);
      return h('div', { class: 'acc-foot' + (on ? ' dirty' : '') },
        h('span', { class: 'acc-foot-t' }, on ? [DK.icon('edit', 13), t('acc.unsaved')] : [DK.icon('check', 13), t('acc.saved')], cost ? h('span', { class: 'acc-foot-cost' }, ' · ', DK.icon('coin', 12), fmt(cost)) : null),
        btn({ label: on ? t('acc.discard') : t('common.close'), variant: 'ghost', onClick: () => { if (on) { dr = A().draft(d); draw(); } else if (modal) modal.close(); } }),
        btn({ icon: 'check', label: t('acc.save'), variant: 'primary', disabled: !on, onClick: () => {
          const r = A().commit(d, dr);
          if (r === 'coins') { DK.ui.toast(t('acc.noCoins'), { icon: 'coin', kind: 'bad' }); return; }
          DK.audio.sfx('select'); DK.ui.toast(t('acc.savedToast', { name: DK.daskai.name(d) }), { icon: 'hanger', kind: 'good' });
          dr = A().draft(d); draw();
        } }));
    }

    /* ---------------- Tienda ---------------- */
    function shop() {
      const items = S().items();
      S().markSeen();
      const tryLook = pending ? (() => { const x = { eq: Object.assign({}, dr ? dr.eq : A().equipped(d)), nn: dr ? dr.nn : false, ah: dr ? dr.ah : {} }; x.eq[A().def(pending).slot] = pending; return A().draftLook(d, x); })() : (dr ? A().draftLook(d, dr) : DK.looks.of(d));
      const card = (id, ev) => {
        const can = A().canPay(id), p = A().price(id);
        return h('div', { class: 'acc-scard r-' + A().rarity(id) + (pending === id ? ' on' : '') + (ev ? ' ev' : ''), role: 'button', tabindex: 0, onClick: () => { pending = pending === id ? null : id; draw(); } },
          h('div', { class: 'acc-scard-top' }, V.accIcon(id, 76), A().count(id) ? h('span', { class: 'acc-own' }, DK.icon('check', 10), A().count(id)) : null,
            h('span', { class: 'acc-slotic', tip: t('acc.slot.' + A().def(id).slot) }, DK.icon(SLOT_IC[A().def(id).slot], 11))),
          h('b', null, A().name(id)), rarityTag(id),
          h('button', { class: 'acc-buy', type: 'button', disabled: !can, tip: can ? t('acc.buy') : (DK.camp.emblems() < p.emblems ? t('acc.needEmblems', { n: p.emblems - DK.camp.emblems() }) : t('acc.needCoins', { n: fmt(p.coins - DK.wallet.get()) })),
            onClick: (e) => { e.stopPropagation(); const r = S().buy(id); if (r === 'ok') { if (dr) dr.inv[id] = (dr.inv[id] | 0) + 1; DK.audio.sfx('achievement'); DK.ui.toast(t('acc.bought', { name: A().name(id) }), { icon: 'hanger', kind: 'good' }); pending = id; } else DK.ui.toast(t('acc.err.' + r), { icon: 'alert', kind: 'bad' }); draw(); } },
            V.accPrice(id)));
      };
      const F = items.eventId && DK.festival ? DK.festival.def(items.eventId) : null;
      const left = h('span', { class: 'acc-left-t' }, DK.icon('clock', 13), h('span', null, t('acc.newIn', { t: fmtLeft(S().nextReset()) })));
      clearInterval(ticker); ticker = setInterval(() => { if (!document.body.contains(left)) { clearInterval(ticker); return; } left.lastChild.textContent = t('acc.newIn', { t: fmtLeft(S().nextReset()) }); if (S().dayKey() !== items.key) draw(); }, 30000);
      const rl = S().rerollsLeft();
      return h('div', { class: 'acc-shop' },
        d ? h('div', { class: 'acc-hero' + (F ? ' fest-' + F.id : '') }, stage(tryLook, 150),
          h('div', { class: 'acc-hero-t' },
            h('small', { class: 'acc-kick' }, pending ? t('acc.tryOn') : t('acc.shopKick')),
            h('b', null, pending ? A().name(pending) : t('acc.shopHi')),
            pending ? h('div', { class: 'row gap-s wrap' }, rarityTag(pending), h('span', { class: 'acc-slotname' }, DK.icon(SLOT_IC[A().def(pending).slot], 11), t('acc.slot.' + A().def(pending).slot)), V.accPrice(pending))
              : h('small', { class: 'muted' }, t('acc.shopHint', { name: DK.daskai.name(d) })),
            pending && A().count(pending) ? btn({ icon: 'hanger', label: t('acc.wearIt'), size: 'sm', variant: 'tone', onClick: () => { if (A().draftToggle(dr, pending)) { sel = A().def(pending).slot; filter = sel; } pending = null; tab = 'wardrobe'; draw(); } }) : null)) : null,
        h('div', { class: 'acc-band' + (F ? ' fest fest-' + F.id : ' special') },
          h('b', null, DK.icon(F ? F.icon : 'star', 16), F ? t('acc.eventSec', { name: t('fest.' + F.id + '.name') }) : t('acc.specialSec')),
          h('small', null, F ? t('acc.eventPay', { n: DK.festival.daysLeft() }) : t('acc.specialHint'))),
        h('div', { class: 'acc-cards' }, items.event.map((id) => card(id, true))),
        h('div', { class: 'acc-band today' }, h('b', null, DK.icon('shop', 16), t('acc.todaySec')),
          h('div', { class: 'row gap-s wrap' }, left,
            h('button', { class: 'acc-reroll', type: 'button', disabled: !rl, tip: t('acc.rerollTip'), onClick: () => { if (S().reroll() === 'ok') { DK.audio.sfx('swap'); pending = null; draw(); } } },
              DK.icon('dice', 14), t('acc.reroll'), h('small', null, `${rl}/${S().REROLLS}`)))),
        h('div', { class: 'acc-cards' }, items.normal.map((id) => card(id, false))));
    }

    const draw = () => {
      const sc = holder.querySelector('.acc-body'), y = sc ? sc.scrollTop : 0, same = holder.dataset.tab === tab;
      holder.dataset.tab = tab;
      holder.replaceChildren(top(), h('div', { class: 'acc-body' }, tab === 'shop' ? shop() : wardrobe()), footer());
      const b = holder.querySelector('.acc-body'); if (b && same) b.scrollTop = y;
    };
    draw();
    modal = DK.ui.modal({ title: t('acc.title'), icon: 'hanger', cls: 'acc-modal', size: 'wide', closeX: true, content: () => holder });
    modal.promise.then(() => { clearInterval(ticker); DK.emit('acc:closed', {}); });
    return modal;
  };

  // Entrada en el campamento (fila de accesos); en el equipo y la ficha hay un botón con la percha
  DK.menus.add('hub', { id: 'accessories', icon: 'hanger', order: 30, label: () => t('acc.title') + (DK.accShop && DK.store.state && DK.accShop.fresh() ? ' •' : ''), desc: () => t('acc.hubDesc'),
    visible: () => !!DK.store.state, action: () => V.accessories({ tab: DK.accShop.fresh() ? 'shop' : 'wardrobe' }) });
})();
