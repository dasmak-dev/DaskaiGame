/* =============================================================
 * systems/accessories.js — v5.50: accesorios de los daskai (DK.acc) y su tienda (DK.accShop).
 *
 * ALMACÉN: state.accessories = { id: n }. Se llenan comprando en la tienda, con la Senda del aventurero, con
 * trofeos y quitándoselos a tus daskai (el de nacimiento o los que les pusiste).
 *
 * PUESTOS: d.look.acc = ['tophat', 'scarf', …] (uno por hueco: cabeza, cara, cuello, espalda; máx. 4). Se ven en
 * todas las etapas. El de nacimiento (el que sale en su forma final, o el adorno de festival) sigue ahí salvo que
 * se lo quites (d.look.nn = 1) o pongas otro en su hueco (entonces queda tapado, no se pierde).
 * Quitar el de nacimiento es gratis si ya se ve; si aún no (no ha llegado a la forma final) cuesta monedas.
 *
 * TIENDA: 12 accesorios normales + 6 del festival en curso (o 6 especiales si no hay ninguno), los mismos para
 * todo el mundo. Cambia cada día a las 21:00 (hora de Madrid). Se paga con emblemas según la rareza.
 *
 *   DK.acc.inv() · count(id) · add(id, n) · equipped(d) · natural(d) · equip(d, id) · unequip(d, slot)
 *   DK.acc.stripCost(d) · strip(d) · name(id) · price(id)
 *   DK.accShop.dayKey() · nextReset() · items() → { normal: [id], event: [id], eventId, special } · buy(id)
 * ============================================================= */
(function () {
  const D = DK.data, t = (k, p) => DK.t(k, p);
  const st = () => DK.store.state;
  const inv = () => { const s = st(); s.accessories = s.accessories || {}; return s.accessories; };
  const def = (id) => D.accessories[id] || null;
  const changed = (d) => { DK.daskai.touch(); DK.store.save(); DK.emit('acc:changed', { uid: d && d.uid }); };
  /** El objeto look del daskai donde se guardan los accesorios (lo crea si hace falta). */
  const lookObj = (d) => { if (!d.look) { if (d.boss || d.legendary) d.look = {}; else DK.looks.of(d); } return d.look; };

  DK.acc = {
    SLOTS: ['head', 'face', 'neck', 'back'],
    def, inv,
    count(id) { return inv()[id] | 0; },
    total() { return Object.values(inv()).reduce((a, n) => a + (n | 0), 0); },
    add(id, n = 1) { if (!def(id) || !st()) return 0; inv()[id] = (inv()[id] | 0) + n; if (inv()[id] <= 0) delete inv()[id]; DK.store.save(); DK.emit('acc:changed', {}); return n; },
    name(id) { return t('look.final.' + id); },
    price(id) { const a = def(id); return a ? D.accRarity[a.rarity].price : 0; },
    rarity(id) { const a = def(id); return a ? a.rarity : 'comun'; },
    /** Puestos: { head: id|null, face, neck, back } */
    equipped(d) { const out = { head: null, face: null, neck: null, back: null }; ((d && d.look && d.look.acc) || []).forEach((id) => { const a = def(id); if (a && !out[a.slot]) out[a.slot] = id; }); return out; },
    natural(d) { return DK.looks.natural(d); },
    /** Pone un accesorio del almacén (si en ese hueco había otro puesto, vuelve al almacén). */
    equip(d, id) {
      const a = def(id); if (!d || !a || this.count(id) < 1) return false;
      const L = lookObj(d), cur = this.equipped(d);
      if (cur[a.slot] === id) return true;
      if (cur[a.slot]) inv()[cur[a.slot]] = (inv()[cur[a.slot]] | 0) + 1;
      L.acc = (L.acc || []).filter((x) => def(x) && def(x).slot !== a.slot).concat([id]).slice(0, 4);
      inv()[id]--; if (inv()[id] <= 0) delete inv()[id];
      changed(d); return true;
    },
    /** Quita lo puesto en un hueco y lo devuelve al almacén. */
    unequip(d, slot) {
      const cur = this.equipped(d), id = cur[slot]; if (!id) return false;
      const L = lookObj(d); L.acc = (L.acc || []).filter((x) => x !== id); if (!L.acc.length) delete L.acc;
      inv()[id] = (inv()[id] | 0) + 1; changed(d); return true;
    },
    /** Monedas por quitarle el de nacimiento (0 si ya se ve). null si no tiene. */
    stripCost(d) { const n = this.natural(d); if (!n || !def(n.id)) return null; return n.visible ? 0 : D.accRarity[def(n.id).rarity].strip; },
    /** Le quita el de nacimiento y lo guarda en el almacén (pagando si aún no se ve). */
    strip(d) {
      const n = this.natural(d), cost = this.stripCost(d); if (!n || cost == null) return 'none';
      if (cost > 0) { if (DK.wallet.get() < cost) return 'coins'; DK.wallet.spend(cost); }
      lookObj(d).nn = 1; inv()[n.id] = (inv()[n.id] | 0) + 1; changed(d); return 'ok';
    },
  };

  /* ------------------------------ Tienda ------------------------------ */
  const TZ = 'Europe/Madrid', RESET_H = 21, NORMAL = 12, EVENT = 6;
  /** Fecha y hora de Madrid de un instante: { y, m, d, h, min } */
  function madrid(ms) {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, min: +p.minute };
  }
  const pad = (n) => String(n).padStart(2, '0');
  DK.accShop = {
    now: null, // (las pruebas pueden fijar la hora)
    time() { return this.now || Date.now(); },
    /** Día de tienda: de 21:00 a 21:00 de Madrid. Lo que se compra a las 22:00 del día 5 es la tienda del día 6. */
    dayKey(ms = this.time()) {
      const M = madrid(ms); let dt = Date.UTC(M.y, M.m - 1, M.d);
      if (M.h >= RESET_H) dt += 864e5;
      const x = new Date(dt); return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
    },
    /** Milisegundos hasta el próximo cambio (las 21:00 de Madrid, también con el cambio de hora). */
    nextReset(ms = this.time()) {
      const M = madrid(ms), mins = M.h * 60 + M.min, target = RESET_H * 60;
      let left = (target - mins) * 60000 - (new Date(ms).getSeconds() * 1000 + new Date(ms).getMilliseconds());
      if (left <= 0) left += 864e5;
      return left;
    },
    /** Lo que hay a la venta hoy (igual para todos: sale de la fecha). */
    items(ms = this.time()) {
      const key = this.dayKey(ms), rnd = DK.util.seeded('accshop-' + key);
      const pickN = (pool, n) => { const a = pool.slice(), out = []; while (out.length < n && a.length) { const tot = a.reduce((s, id) => s + D.accRarity[def(id).rarity].weight, 0); let r = rnd() * tot, i = 0; for (; i < a.length - 1; i++) { r -= D.accRarity[def(a[i]).rarity].weight; if (r <= 0) break; } out.push(a.splice(i, 1)[0]); } return out; };
      const all = Object.keys(D.accessories).filter((id) => !def(id).event);
      const normal = pickN(all.filter((id) => ['comun', 'raro', 'epico'].includes(def(id).rarity)), NORMAL);
      const fest = DK.festival && DK.festival.active(ms);
      const evId = fest ? fest.def.id : null;
      const evList = evId ? Object.keys(D.accessories).filter((id) => def(id).event === evId).slice(0, EVENT) : [];
      const event = evList.length ? evList : pickN(all.filter((id) => !normal.includes(id) && ['epico', 'legendario'].includes(def(id).rarity)), EVENT);
      return { key, normal, event, eventId: evList.length ? evId : null, special: !evList.length };
    },
    /** Compra (sólo lo de la tienda de hoy). @returns {'ok'|'emblems'|'gone'} */
    buy(id) {
      const S = this.items(); if (!S.normal.includes(id) && !S.event.includes(id)) return 'gone';
      const p = DK.acc.price(id); if (DK.camp.emblems() < p) return 'emblems';
      st().emblems = DK.camp.emblems() - p;
      DK.acc.add(id, 1);
      const s = st(); s.stats = s.stats || {}; s.stats.accBought = (s.stats.accBought | 0) + 1;
      DK.emit('emblems', { n: -p, total: st().emblems }); DK.store.save();
      return 'ok';
    },
    /** ¿Hay tienda nueva desde la última vez que la abriste? */
    fresh() { const s = st(); return !!s && s.accShopSeen !== this.dayKey(); },
    markSeen() { const s = st(); if (s) { s.accShopSeen = this.dayKey(); DK.store.save(); } },
  };

  // Partidas antiguas: sin look.acc se ven igual que antes. Los trofeos con accesorio que ya tenías lo dan ahora (una vez).
  DK.on('game:loaded', () => {
    const s = st(); if (!s) return;
    const got = new Set(s.accFromAch || []);
    (D.achievements || []).forEach((a) => { if (a.acc && s.achievements && s.achievements[a.id] && !got.has(a.id)) { DK.acc.add(a.acc, 1); got.add(a.id); } });
    s.accFromAch = [...got];
  });
})();
