/* =============================================================
 * screens/team.js — Equipo y cajas (al estilo del PC de Pokémon).
 *
 *  ┌ Cajas ─────────────────────────────┬── Tu equipo (hasta 5) ──┐
 *  │ ‹ [Nombre de la caja · 12/30] ›    │  líder                  │
 *  │ pestañas 1 2 3 … +                 │  …                      │
 *  │ cuadrícula 6×5 sobre su fondo      │                         │
 *  └────────────────────────────────────┴─────────────────────────┘
 *  Esencias y caídos debajo. Arrastrar (o mantener pulsado en el móvil)
 *  mueve daskai entre huecos de la caja y del equipo (DK.boxes).
 *  Pulsar un daskai abre su ficha en un panel deslizante.
 *  Q / E cambian de caja; / abre el buscador (resalta en las cajas).
 * Clic derecho / pulsación larga en un daskai → menú de acciones rápidas.
 * Flechas ↑ ↓ cambian el daskai seleccionado.
 *
 * params: { uid, panel: {tab, open}, q, houses, sort, wounded, nature, passive, compare, search, graves }
 * ============================================================= */
(function () {
  const { h, btn } = DK.ui;
  const D = DK.data, V = DK.views;
  const { t } = DK;

  DK.menus.add('nav', { id: 'team', icon: 'users', order: 20, expedition: true, pin: true, screen: 'team', label: () => t('nav.team'), badge: () => (DK.party.all().some((d) => DK.daskai.needs(d).length) ? '!' : '') }); // v5.25: evolución, talentos o ataques por poner

  /** Aplica búsqueda, filtros y orden a la colección. */
  function filtered(params) {
    const q = (params.q || '').trim().toLowerCase();
    const houses = params.houses || [];
    let list = DK.party.all().filter((d) => {
      const sp = DK.daskai.species(d);
      if (q && !DK.daskai.name(d).toLowerCase().includes(q) && !sp.name.toLowerCase().includes(q)) return false;
      if (houses.length && !DK.daskai.houses(d).some((x) => houses.includes(x))) return false; // v5.53: cualquiera de sus casas
      if (params.wounded && DK.daskai.hpPct(d) >= 1 && !d.status) return false;
      if (params.nature && d.nature !== params.nature) return false;
      if (params.passive && d.passive !== params.passive) return false;
      return true;
    });
    const sorters = {
      level: (a, b) => b.level - a.level,
      name: (a, b) => DK.daskai.name(a).localeCompare(DK.daskai.name(b)),
      house: (a, b) => DK.daskai.house(a).localeCompare(DK.daskai.house(b)) || b.level - a.level,
      hp: (a, b) => DK.daskai.hpPct(a) - DK.daskai.hpPct(b),
      rarity: (a, b) => DK.looks.rarityScore(b) - DK.looks.rarityScore(a) || b.level - a.level,
      recent: () => 0,
    };
    list = list.slice().sort(sorters[params.sort || 'level']);
    if (params.sort === 'recent') list.reverse();
    return list;
  }

  /** Fondo de una caja: terreno en pixel art con los colores del tema. */
  const boxBg = (bg) => { const c = DK.boxes.colors(bg); return { backgroundImage: `url(${DK.boxes.image(bg)})`, '--b1': c[0], '--b2': c[1] }; };

  /**
   * Elegir el fondo de una caja. v5.51: escenarios (zonas y temas con motivo) y uno «a tu gusto»: motivo + colores,
   * con la vista previa de la caja con sus daskai.
   */
  function pickBg(i, refresh) {
    const B = DK.boxes, cur = B.box(i).bg, cc = B.parseCustom(cur);
    let tab = cc ? 'custom' : 'scenes', pattern = cc ? cc.pattern : 'stars', palette = cc ? cc.palette : 'lavanda';
    const host = h('div', { class: 'bgp' });
    const mons = B.box(i).slots.filter(Boolean).slice(0, 4).map((uid) => DK.party.get(uid)).filter(Boolean);
    const preview = (bg) => h('div', { class: 'bgp-prev', style: boxBg(bg) }, mons.length ? mons.map((d) => h('span', { class: 'bgp-cell' }, V.sprite(d.species, { size: 46, look: DK.looks.of(d), shiny: !!d.shiny })))
      : [0, 1, 2, 3].map(() => h('span', { class: 'bgp-cell' })));
    const draw = (close) => {
      const all = B.backgrounds(), zones = Object.entries(all).filter(([, o]) => !o.theme), themes = Object.entries(all).filter(([, o]) => o.theme);
      const opt = ([id, o]) => h('button', { class: 'box-bg-opt' + (id === cur ? ' on' : ''), type: 'button', style: boxBg(id), 'aria-pressed': String(id === cur),
        onClick: () => { B.setBg(i, id); DK.audio.sfx('select'); close(); refresh(); } }, h('span', null, o.label));
      const tabs = h('div', { class: 'bgp-tabs' }, [['scenes', 'map', t('box.bgScenes')], ['custom', 'edit', t('box.bgCustom')]].map(([k, ic, l]) =>
        h('button', { class: 'bgp-tab' + (tab === k ? ' on' : ''), type: 'button', onClick: () => { tab = k; host.replaceChildren(draw(close)); } }, DK.icon(ic, 14), l)));
      if (tab === 'scenes') return h('div', { class: 'stack' }, tabs,
        h('span', { class: 'bgp-h' }, t('box.bgThemes')), h('div', { class: 'box-bg-grid' }, themes.map(opt)),
        h('span', { class: 'bgp-h' }, t('box.bgZones')), h('div', { class: 'box-bg-grid' }, zones.map(opt)));
      const id = B.custom(pattern, palette);
      return h('div', { class: 'stack' }, tabs,
        preview(id),
        h('span', { class: 'bgp-h' }, t('box.bgPattern')),
        h('div', { class: 'bgp-pats' }, B.PATTERNS.map((pt) => h('button', { class: 'bgp-pat' + (pt === pattern ? ' on' : ''), type: 'button', tip: t('box.pat.' + pt), style: { backgroundImage: `url(${pt === 'terrain' ? DK.pix.terrain(B.PALETTES[palette], 'p') : DK.pix.pattern(pt, B.PALETTES[palette])})` },
          onClick: () => { pattern = pt; host.replaceChildren(draw(close)); } }, h('span', null, t('box.pat.' + pt))))),
        h('span', { class: 'bgp-h' }, t('box.bgColors')),
        h('div', { class: 'bgp-pals' }, Object.entries(B.PALETTES).map(([k, [c1, c2]]) => h('button', { class: 'bgp-pal' + (k === palette ? ' on' : ''), type: 'button', tip: t('box.pal.' + k), 'aria-label': t('box.pal.' + k),
          style: { background: `linear-gradient(135deg, ${c1} 0 45%, ${c2} 55% 100%)` }, onClick: () => { palette = k; host.replaceChildren(draw(close)); } }))),
        btn({ icon: 'check', label: t('box.bgUse'), variant: 'primary', onClick: () => { B.setBg(i, id); DK.audio.sfx('select'); close(); refresh(); } }));
    };
    DK.ui.modal({ title: t('box.bgTitle'), icon: 'image', cls: 'box-bg-modal', size: 'wide', closeX: true, content: (close) => { host.replaceChildren(draw(close)); return host; } });
  }

  DK.screens.register('team', {
    title: () => t('team.title'), icon: 'users', section: 'team', tutorial: 'team', music: () => DK.audio.zoneTrack(),
    render(params) {
      const refresh = () => DK.router.refresh();
      params.houses = params.houses || [];
      params.panel = params.panel || {};
      DK.boxes.sync();
      const active = DK.party.active();
      const inExp = !!DK.expedition.active();
      const matches = new Set(filtered(params).map((d) => d.uid));
      const anyFilter = !!(params.q || params.houses.length || params.wounded || params.nature || params.passive);
      if (params.uid && !DK.party.get(params.uid)) params.uid = null;

      /* ---- Ficha del daskai (panel deslizante) ---- */
      const order = () => active.concat(DK.boxes.box().slots.filter(Boolean).map((u) => DK.party.get(u)).filter(Boolean));
      const neighbor = (uid, dir) => { const l = order(); const i = l.findIndex((d) => d.uid === uid); return l.length ? l[(i + dir + l.length) % l.length] : null; };
      const openDetail = (uid) => {
        params.uid = uid; params.panel = { tab: params.panel.tab };
        const holder = h('div');
        let dr, cur = uid;
        const draw = () => {
          const d = DK.party.get(cur);
          if (!d) { dr && dr.close(); return; }
          if (dr) dr.el.querySelector('.drawer-head h3').textContent = DK.daskai.name(d);
          holder.replaceChildren(V.daskaiPanel(d, { state: params.panel, onChange: () => { DK.boxes.sync(); draw(); refresh(); }, onRemoved: () => { dr.close(); params.uid = null; refresh(); },
            onNav: (dir) => { const n = neighbor(cur, dir); if (n && n.uid !== cur) { cur = n.uid; params.uid = cur; params.sheetFor = cur; params.panel = { tab: params.panel.tab }; draw(); refresh(); const b = holder.closest('.drawer-body'); if (b) b.scrollTop = 0; } } }));
        };
        draw();
        dr = DK.ui.drawer({ title: DK.daskai.name(DK.party.get(uid)), icon: 'paw', size: 'wide', content: holder });
        params.sheetFor = uid;
        dr.promise.then(() => { params.sheetFor = null; params.uid = null; if (DK.router.current() && DK.router.current().id === 'team') refresh(); });
        refresh();
      };
      if (params.uid && params.sheetFor !== params.uid) { const u = params.uid; params.sheetFor = u; setTimeout(() => openDetail(u), 0); }

      /** Pulsar un daskai: abrir su ficha o, en modo comparar, elegirlo. */
      const select = (d) => {
        if (params.compare) {
          const sel = params.compare.includes(d.uid) ? params.compare.filter((u) => u !== d.uid) : params.compare.concat(d.uid).slice(-2);
          params.compare = sel;
          if (sel.length === 2) V.compare(DK.party.get(sel[0]), DK.party.get(sel[1]));
          refresh(); return;
        }
        DK.audio.sfx('select');
        openDetail(d.uid);
      };
      const ctx = (el, d) => DK.ui.attachContextMenu(el, () => V.daskaiActions(d, {
        onChange: refresh, onOpen: () => openDetail(d.uid),
        onCompare: (x) => { params.compare = [x.uid]; DK.ui.toast(t('team.comparePick'), { icon: 'scale' }); refresh(); },
      }));
      const picked = (d) => (params.compare ? params.compare.includes(d.uid) : params.uid === d.uid);

      /* ---- Equipo (derecha): hasta config.maxTeam ---- */
      const partySlots = [];
      for (let i = 0; i < DK.config.maxTeam; i++) {
        const d = active[i];
        let inner;
        if (d) {
          const sp = DK.daskai.species(d), s = DK.daskai.stats(d);
          const hp = DK.util.percent(d.cur.hp, s.hp), mp = DK.util.percent(d.cur.mp, s.mp);
          inner = h('div', { class: 'party-mon' + V.frameCls(d) + (picked(d) ? ' selected' : '') + (DK.daskai.isFainted(d) ? ' fainted' : ''), role: 'button', tabindex: '0', 'data-drag': params.compare ? null : '1', dataset: { uid: d.uid }, style: { '--c': D.houseColor(sp.house) },
            tip: `${DK.daskai.name(d)} · ${sp.name}`, onClick: (e) => { if (!e.target.closest('.party-out')) select(d); }, onKeydown: (e) => { if (e.key === 'Enter') select(d); } },
            h('span', { class: 'party-art' }, V.dSprite(d, { size: 64 }), V.formPips(d), V.newDot(d), V.needMark(d), i === 0 ? h('span', { class: 'party-crown', tip: t('team.leaderHint') }, DK.icon('crown', 14)) : null),
            h('span', { class: 'party-info' },
              h('span', { class: 'party-name' }, h('b', null, DK.daskai.name(d)), h('span', { class: 'party-lv' }, `${t('common.lvl')} ${d.level}`)),
              h('span', { class: 'party-tags' }, V.housesBadge(d), V.roleBadge(d), V.shinyTag(d), V.tempTag(d), V.statusTag(d.status), DK.daskai.canEvolve(d) ? h('span', { class: 'badge evo', tip: t('evo.readyTip') }, DK.icon('evolve', 12)) : null),
              h('span', { class: 'party-bar hp' + (hp < 25 ? ' crit' : hp < 50 ? ' mid' : '') }, h('i', { style: { width: hp + '%' } }), h('em', null, `${d.cur.hp}/${s.hp}`)),
              h('span', { class: 'party-bar mp' }, h('i', { style: { width: mp + '%' } }))),
            active.length > 1 && !params.compare ? h('button', { class: 'party-out', type: 'button', tip: t(inExp ? 'party.toReserve' : 'party.toBox'), 'aria-label': t(inExp ? 'party.toReserve' : 'party.toBox'),
              onClick: () => { DK.party.removeFromTeam(d.uid); DK.boxes.sync(); DK.audio.sfx('swap'); refresh(); } }, DK.icon('arrowDown', 16)) : null);
          ctx(inner, d);
        } else inner = h('div', { class: 'party-empty' }, h('span', { class: 'party-ball' }), h('span', null, h('b', null, t('party.empty'))));
        partySlots.push(h('div', { class: 'party-slot drop-zone', dataset: { zone: 'slot', index: i } }, inner));
      }
      const party = h('section', { class: 'party-panel' },
        h('div', { class: 'party-head' }, h('span', { class: 'party-title' }, DK.icon('users', 20), t('party.title')), h('span', { class: 'party-count' }, `${active.length}/${DK.config.maxTeam}`),
          h('span', { class: 'grow' }),
          // v5.33: intercambiar un daskai con otro jugador (fuera de las expediciones)
          inExp ? null : btn({ icon: 'swap', label: t('trade.title'), iconOnly: true, size: 'sm', variant: 'ghost', onClick: () => { const m = V.tradeDialog(); if (m) m.promise.then(() => refresh()); } }),
          // v5.50: vestidor de accesorios
          btn({ icon: 'hanger', label: t('acc.title'), iconOnly: true, size: 'sm', variant: DK.accShop && DK.accShop.fresh() ? 'tone' : 'ghost', onClick: () => V.accessories({ uid: active[0] && active[0].uid }).promise.then(() => refresh()) }),
          btn({ icon: 'flask', label: t('heal.button'), iconOnly: true, size: 'sm', variant: 'ghost', onClick: async () => { if (await V.healDialog(active)) refresh(); } })),
        h('div', { class: 'party-list' }, partySlots),
        h('p', { class: 'party-hint muted small' }, DK.icon('grip', 13), ' ', t(inExp ? 'box.dragHintExp' : 'box.dragHint')));

      /* ---- Cajas (izquierda) ---- */
      const bi = DK.boxes.cur(), box = DK.boxes.box(bi);
      const go = (dir) => { DK.boxes.setCur(bi + dir); DK.audio.sfx('select'); refresh(); };
      if (!inExp) { DK.keys.on('q', () => go(-1)); DK.keys.on('e', () => go(1)); }
      const cells = box.slots.map((uid, i) => {
        const d = uid && DK.party.get(uid);
        let mon = null;
        if (d) {
          const sp = DK.daskai.species(d), training = DK.training.isTraining(d.uid);
          const usable = !inExp || DK.party.canJoin(d.uid);
          mon = h('div', { class: 'pc-mon' + (picked(d) ? ' selected' : '') + (anyFilter && !matches.has(d.uid) ? ' dim' : '') + (anyFilter && matches.has(d.uid) ? ' match' : '') + (!usable ? ' away' : ''),
            role: 'button', tabindex: '0', 'data-drag': params.compare || training || !usable ? null : '1', dataset: { uid: d.uid }, style: { '--c': D.houseColor(DK.daskai.house(d)) },
            tip: `${DK.daskai.name(d)} · ${sp.name} · ${t('common.lvl')} ${d.level}${training ? ' · ' + t('train.title') : ''}${!usable && !training ? ' · ' + t('box.atHome') : ''}`,
            onClick: () => select(d), onKeydown: (e) => { if (e.key === 'Enter') select(d); } },
            V.dSprite(d, { size: 56 }), V.formPips(d), V.newDot(d), V.needMark(d),
            h('span', { class: 'pc-lv' }, d.level),
            h('span', { class: 'pc-house' }, DK.icon(D.houses[DK.daskai.house(d)].icon, 11)),
            d.shiny ? h('span', { class: 'pc-flag shiny' }, DK.icon('sparkles', 11)) : training ? h('span', { class: 'pc-flag train' }, DK.icon('compass', 11)) : DK.daskai.canEvolve(d) ? h('span', { class: 'pc-flag evo' }, DK.icon('evolve', 11)) : null);
          ctx(mon, d);
        }
        return h('div', { class: 'pc-slot drop-zone' + (d ? V.frameCls(d) : ' is-empty'), dataset: { zone: 'box', index: i } }, mon); // v5.6: el marco va en la casilla
      });
      const nBoxes = DK.boxes.list().length;
      const rename = async () => { const v = await DK.ui.prompt(t('box.renameTitle'), { placeholder: DK.boxes.name(bi), maxlength: 24, icon: 'edit', value: box.name || '' }); if (v != null) { DK.boxes.rename(bi, v); refresh(); } };
      const sortSel = DK.ui.select({ label: t('box.sort'), value: '', onChange: (v) => { if (v) { DK.boxes.sort(bi, v); DK.audio.sfx('swap'); refresh(); } },
        options: [{ value: '', label: t('box.sort') }, ...['level', 'house', 'species', 'name', 'rarity'].map((v) => ({ value: v, label: t('box.sortBy.' + v), icon: { level: 'star', house: 'sparkles', species: 'paw', name: 'edit', rarity: 'gem' }[v] }))] });

      // Buscador y filtros (resaltan en las cajas)
      const toggleSearch = () => { params.search = !params.search; refresh(); if (params.search) setTimeout(() => { const s2 = document.querySelector('.team-filters input[type=search]'); if (s2) s2.focus(); }, 30); };
      DK.keys.on('/', toggleSearch);
      let filters = null;
      if (params.search) {
        const search = h('input', { class: 'input input-sm', type: 'search', placeholder: t('team.search'), value: params.q || '', 'aria-label': t('team.search') });
        let timer;
        search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { params.q = search.value; refresh(); setTimeout(() => { const s2 = document.querySelector('.team-filters input[type=search]'); if (s2) { s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); } }, 0); }, 250); });
        const houseChips = h('div', { class: 'chips' }, Object.values(D.houses).map((hs) => {
          const on = params.houses.includes(hs.id);
          return h('button', { class: 'chip chip-toggle' + (on ? ' on' : ''), type: 'button', style: { '--c': D.houseColor(hs.id) }, 'aria-pressed': on,
            onClick: () => { params.houses = on ? params.houses.filter((x) => x !== hs.id) : params.houses.concat(hs.id); refresh(); } }, DK.icon(hs.icon, 13), DK.tr('houses', hs));
        }));
        const natSel = DK.ui.select({ label: t('common.nature'), value: params.nature || '', onChange: (v) => { params.nature = v || null; refresh(); },
          options: [{ value: '', label: t('team.anyNature') }, ...Object.values(D.natures).map((n) => ({ value: n.id, label: DK.tr('natures', n) }))] });
        const pasSel = DK.ui.select({ label: t('common.passive'), value: params.passive || '', onChange: (v) => { params.passive = v || null; refresh(); },
          options: [{ value: '', label: t('team.anyPassive') }, ...Object.values(D.passives).filter((p) => !p.legendary).map((p) => ({ value: p.id, label: DK.tr('passives', p) }))] });
        filters = h('div', { class: 'team-filters inline-panel' },
          h('div', { class: 'row gap-s' }, DK.icon('search', 16), search),
          houseChips,
          h('div', { class: 'row gap-s wrap' }, natSel, pasSel,
            btn({ icon: 'heart', label: t('team.onlyWounded'), size: 'sm', variant: params.wounded ? 'primary' : 'ghost', onClick: () => { params.wounded = !params.wounded; refresh(); } }),
            anyFilter ? btn({ icon: 'x', label: t('team.clear'), size: 'sm', variant: 'ghost', onClick: () => { Object.assign(params, { q: '', houses: [], wounded: false, nature: null, passive: null }); refresh(); } }) : null));
      }
      // Con filtros: cuántos coinciden en cada caja (para saltar a ellas)
      const hits = anyFilter ? DK.boxes.list().map((b) => b.slots.filter((u) => u && matches.has(u)).length) : null;

      const pc = h('section', { class: 'pc-box' },
        h('div', { class: 'pc-toolbar' },
          btn({ icon: 'search', label: t('team.searchBtn') + ' (/)', iconOnly: true, size: 'sm', variant: params.search || anyFilter ? 'primary' : 'ghost', hotkey: '/', onClick: toggleSearch }),
          btn({ icon: 'scale', label: params.compare ? t('team.compareOn', { n: params.compare.length }) : t('team.compare'), iconOnly: true, size: 'sm', variant: params.compare ? 'primary' : 'ghost', onClick: () => { params.compare = params.compare ? null : []; refresh(); } }),
          h('span', { class: 'grow' }), sortSel),
        filters,
        h('div', { class: 'pc-head' },
          h('button', { class: 'pc-arrow', type: 'button', 'aria-label': t('box.prev'), tip: t('box.prev') + ' (Q)', onClick: () => go(-1) }, DK.icon('back', 22)),
          h('button', { class: 'pc-plate', type: 'button', tip: t('box.rename'), onClick: rename, style: { '--b1': DK.boxes.colors(box.bg)[0], '--b2': DK.boxes.colors(box.bg)[1] } },
            h('b', null, DK.boxes.name(bi)), h('small', null, t('box.count', { n: DK.boxes.count(bi), max: DK.boxes.SIZE }))),
          h('button', { class: 'pc-arrow', type: 'button', 'aria-label': t('box.next'), tip: t('box.next') + ' (E)', onClick: () => go(1) }, DK.icon('next', 22))),
        h('div', { class: 'pc-tabs', role: 'tablist' }, DK.boxes.list().map((b, i) => h('button', { class: 'pc-tab drop-zone' + (i === bi ? ' on' : '') + (hits && hits[i] ? ' hit' : ''), type: 'button', role: 'tab', 'aria-selected': String(i === bi), dataset: { zone: 'tab', index: i },
          tip: DK.boxes.name(i) + (hits && hits[i] ? ` · ${t('box.matches', { n: hits[i] })}` : ''), style: { '--b1': DK.boxes.colors(b.bg)[0] }, onClick: () => { DK.boxes.setCur(i); refresh(); } }, String(i + 1))),
          nBoxes < DK.boxes.MAX ? h('button', { class: 'pc-tab add', type: 'button', tip: t('box.add'), 'aria-label': t('box.add'), onClick: () => { DK.boxes.add(); DK.audio.sfx('select'); refresh(); } }, DK.icon('plus', 14)) : null),
        h('div', { class: 'pc-grid', style: boxBg(box.bg) }, cells),
        h('div', { class: 'pc-actions' },
          btn({ icon: 'edit', label: t('box.rename'), iconOnly: true, size: 'sm', variant: 'ghost', onClick: rename }),
          btn({ icon: 'image', label: t('box.bg'), iconOnly: true, size: 'sm', variant: 'ghost', onClick: () => pickBg(bi, refresh) }),
          null));

      /* ---- Esencias y caídos ---- */
      const graves = inExp ? [] : DK.store.state.graveyard || [];
      const essences = inExp ? [] : DK.legacy.list();
      // v4.58: cada esencia abre un selector propio (antes había que tener un daskai seleccionado,
      // y en el móvil la ficha tapaba la lista): eliges a quién, ves lo que gana y se hereda.
      const inheritInto = async (es, target) => {
        const r = DK.legacy.inherit(es.id, target.uid); if (!r) return;
        DK.audio.sfx('levelup'); DK.ui.toast(t('legacy.done', { name: DK.daskai.name(r.d), from: es.name }), { icon: 'sparkle', kind: 'good' });
        await V.afterLevel(r.d, r.levelInfo); refresh();
      };
      const pickFor = (es) => {
        const p = DK.legacy.preview(es), stat = DK.tr('stats', D.stats[p.stat]);
        const list = DK.party.all().filter((d) => !d.temp).sort((a, b) => (DK.party.isActive(b.uid) - DK.party.isActive(a.uid)) || b.level - a.level);
        const m = DK.ui.modal({ title: t('legacy.pickTitle', { name: es.name }), icon: 'sparkle', cls: 'essence-pick', closeX: true, content: () => h('div', { class: 'stack-s' },
          h('p', { class: 'muted small' }, t('legacy.qText', { exp: p.exp, n: p.points, stat })),
          h('div', { class: 'ep-list' }, list.map((d) => {
            const now = DK.daskai.stats(d)[p.stat];
            return h('button', { class: 'ep-row', type: 'button', style: { '--c': D.houseColor(DK.daskai.house(d)) }, onClick: async () => { m.close(true); await inheritInto(es, d); } },
              h('span', { class: 'ep-art' }, V.dSprite(d, { size: 44 })),
              h('span', { class: 'ep-main' }, h('b', null, DK.daskai.name(d)), h('small', { class: 'muted' }, `${t('common.lvl')} ${d.level}` + (DK.party.isActive(d.uid) ? ' · ' + t('team.inTeam') : ''))),
              h('span', { class: 'ep-gain' }, h('small', null, stat), h('b', null, `${now} → ${now + p.points}`)),
              DK.icon('next', 16));
          }))) });
      };
      const essenceBox = essences.length ? h('div', { class: 'essences inline-panel' },
        h('div', { class: 'team-section-head' }, DK.icon('sparkle', 16), h('b', null, t('legacy.title', { n: essences.length }))),
        h('p', { class: 'muted small' }, t('legacy.hint')),
        h('div', { class: 'essence-grid' }, essences.map((es) => {
          const p = DK.legacy.preview(es);
          return h('button', { class: 'essence-card', type: 'button', onClick: () => pickFor(es) },
            h('span', { class: 'essence-art' }, V.sprite(es.species, { look: es.look, size: 48, cls: 'grave-sprite' })),
            h('span', { class: 'essence-main' }, h('b', null, t('legacy.of', { name: es.name })),
              h('span', { class: 'chips' }, h('span', { class: 'chip' }, DK.icon('star', 12), `+${p.exp} ${t('common.expShort')}`), h('span', { class: 'chip pos' }, DK.icon(D.stats[p.stat].icon, 12), `+${p.points} ${DK.tr('stats', D.stats[p.stat], 'short')}`))),
            h('span', { class: 'essence-cta' }, DK.icon('sparkle', 14), t('legacy.inherit')));
        }))) : null;
      const extras = essenceBox || graves.length ? h('div', { class: 'panel team-extras' }, essenceBox,
        graves.length ? h('div', { class: 'graves' },
          h('button', { class: 'team-section-head as-btn', type: 'button', onClick: () => { params.graves = !params.graves; refresh(); } },
            DK.icon('skull', 16), h('b', null, t('team.fallen', { n: graves.length })), h('span', { class: 'grow' }), DK.icon(params.graves ? 'arrowUp' : 'arrowDown', 14)),
          params.graves ? V.graveyard(graves) : null) : null) : null;

      /* ---- En expedición: las cajas se quedan en el campamento ----
       * Sólo se ve quién está contigo (los que salieron y los reclutas)
       * para cambiarlo por alguien del equipo. */
      let left = pc;
      if (inExp) {
        const withYou = DK.party.all().filter((d) => !DK.party.isActive(d.uid) && DK.party.canJoin(d.uid));
        const cellsExp = withYou.map((d) => {
          const sp = DK.daskai.species(d);
          const mon = h('div', { class: 'pc-mon' + (picked(d) ? ' selected' : ''), role: 'button', tabindex: '0', 'data-drag': params.compare ? null : '1', dataset: { uid: d.uid }, style: { '--c': D.houseColor(sp.house) },
            tip: `${DK.daskai.name(d)} · ${sp.name} · ${t('common.lvl')} ${d.level}`, onClick: () => select(d), onKeydown: (e) => { if (e.key === 'Enter') select(d); } },
            V.dSprite(d, { size: 56 }), V.formPips(d), V.newDot(d), V.needMark(d), h('span', { class: 'pc-lv' }, d.level), h('span', { class: 'pc-house' }, DK.icon(D.houses[DK.daskai.house(d)].icon, 11)),
            d.temp ? h('span', { class: 'pc-flag evo', tip: t('exp.tempRule') }, DK.icon('paw', 11)) : null);
          ctx(mon, d);
          return h('div', { class: 'pc-slot' }, mon);
        });
        left = h('section', { class: 'pc-box pc-away' },
          h('div', { class: 'pc-head' }, h('div', { class: 'pc-plate', style: { '--b1': '#64748b', '--b2': '#1e293b' } }, h('b', null, t('box.withYou')), h('small', null, t('box.withYouN', { n: withYou.length })))),
          h('div', { class: 'pc-grid drop-zone', dataset: { zone: 'reserve' }, style: boxBg('noche') }, cellsExp.length ? cellsExp : h('p', { class: 'pc-none' }, t('box.withYouEmpty'))),
          h('div', { class: 'warning' }, DK.icon('lock', 16), h('span', null, t('box.locked'))));
      }

      const root = h('div', { class: 'screen team-screen pc-screen' }, h('div', { class: 'pc-layout' }, left, party), extras);
      enableDnD(root, refresh);
      return root;
    },
  });

  /**
   * Arrastrar y soltar entre colección y huecos del equipo (ratón y dedo:
   * con el dedo, mantener pulsado un momento y mover). DK.ui.pointerDrag.
   */
  function enableDnD(root, refresh) {
    root.querySelectorAll('[data-drag][data-uid]').forEach((tile) => DK.ui.pointerDrag(tile, {
      zones: '.drop-zone', touch: true,
      onDrop: (z) => {
        const uid = tile.dataset.uid;
        let ok = false;
        if (z.dataset.zone === 'slot') ok = DK.boxes.toTeam(uid, parseInt(z.dataset.index, 10));
        else if (z.dataset.zone === 'reserve') {
          ok = DK.party.isActive(uid) && DK.party.removeFromTeam(uid);
          if (!ok && DK.party.isActive(uid)) DK.ui.toast(t('team.needOne'), { icon: 'alert', kind: 'bad' });
          if (!DK.party.isActive(uid) && !ok) return;
        } else if (z.dataset.zone === 'tab') {
          // Soltar sobre la pestaña de otra caja: va al primer hueco libre de esa caja
          const bi2 = parseInt(z.dataset.index, 10), slot = DK.boxes.box(bi2).slots.indexOf(null);
          ok = slot >= 0 && DK.boxes.moveTo(uid, bi2, slot);
          if (ok) DK.ui.toast(t('box.moved', { name: DK.daskai.name(DK.party.get(uid)), box: DK.boxes.name(bi2) }), { icon: 'grid', kind: 'good' });
          else DK.ui.toast(slot < 0 ? t('box.full') : t('team.needOne'), { icon: 'alert', kind: 'bad' });
        } else if (z.dataset.zone === 'box') {
          ok = DK.boxes.moveTo(uid, DK.boxes.cur(), parseInt(z.dataset.index, 10));
          if (!ok && DK.party.isActive(uid)) DK.ui.toast(t('team.needOne'), { icon: 'alert', kind: 'bad' });
        } else return;
        DK.audio.sfx(ok ? 'swap' : 'error');
        refresh();
      },
    }));
  }
})();
