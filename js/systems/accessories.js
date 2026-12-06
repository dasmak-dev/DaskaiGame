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
 * todo el mundo. Cambia cada día a las 21:00 (hora de Madrid). v5.51: los normales se pagan con monedas y los de festival
 * con emblemas (y monedas, si se configura); los precios por rareza están en DK.config.accShop (ajustables a distancia).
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
    /** v5.51: precio { coins, emblems }: los normales con monedas; los de festival con emblemas (y monedas si se configura). */
    price(id) {
      const a = def(id), C = DK.config.accShop; if (!a) return { coins: 0, emblems: 0 };
      if (a.event) return { coins: Math.max(0, C.event.coins[a.rarity] | 0), emblems: Math.max(0, C.event.emblems[a.rarity] | 0) };
      return { coins: Math.max(0, C.coins[a.rarity] | 0), emblems: 0 };
    },
    /** ¿Te llega para comprarlo? */
    canPay(id) { const p = this.price(id); return DK.wallet.get() >= p.coins && DK.camp.emblems() >= p.emblems; },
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
    stripCost(d) { const n = this.natural(d); if (!n || !def(n.id)) return null; return n.visible ? 0 : Math.max(0, DK.config.accShop.strip[def(n.id).rarity] | 0); },
    /** v5.52: colores que se pueden elegir (giro de tono en grados; -1 = plateado). */
    // v5.57: colores (0 = el original). Antes eran giros de tono y no servían con lo negro, blanco o gris
    HUES: [0, '#ef4444', '#f97316', '#facc15', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899', '#f8fafc', '#334155'],
    hue(d, id) { return ((d && d.look && d.look.ah) || {})[id] || 0; },
    /**
     * v5.52: borrador del vestidor. Todo se prueba sobre él y sólo se guarda al pulsar «Guardar cambios».
     *   draft(d) → { eq: {head, face, neck, back}, nn, ah: {id: tono}, inv: {id: n} (copia del almacén) }
     */
    draft(d) {
      const L = (d && d.look) || {};
      return { eq: this.equipped(d), nn: !!L.nn, ah: Object.assign({}, L.ah || {}), inv: Object.assign({}, inv()), nat: this.natural(d), strip: this.stripCost(d) };
    },
    /** Pone (o quita si ya lo lleva) un accesorio del almacén del borrador. */
    draftToggle(dr, id) {
      const a = def(id); if (!a) return false;
      const old = dr.eq[a.slot];
      if (old === id) { dr.eq[a.slot] = null; dr.inv[id] = (dr.inv[id] | 0) + 1; return true; }
      if ((dr.inv[id] | 0) < 1) return false;
      if (old) dr.inv[old] = (dr.inv[old] | 0) + 1;
      dr.inv[id]--; dr.eq[a.slot] = id; return true;
    },
    draftUnequip(dr, slot) { const id = dr.eq[slot]; if (!id) return false; dr.eq[slot] = null; dr.inv[id] = (dr.inv[id] | 0) + 1; return true; },
    /** Quitarle el de nacimiento en el borrador (va al almacén del borrador; se paga al guardar si aún no se ve). */
    draftStrip(dr) { if (!dr.nat || dr.nn) return false; dr.nn = true; dr.inv[dr.nat.id] = (dr.inv[dr.nat.id] | 0) + 1; return true; },
    draftLook(d, dr) {
      const L = Object.assign({}, DK.looks.of(d)); const acc = Object.values(dr.eq).filter(Boolean);
      if (acc.length) L.acc = acc; else delete L.acc;
      if (dr.nn) L.nn = 1; else delete L.nn;
      const ah = Object.fromEntries(Object.entries(dr.ah).filter(([, v]) => v)); if (Object.keys(ah).length) L.ah = ah; else delete L.ah;
      return L;
    },
    /** Monedas que costará guardar el borrador (quitar el de nacimiento antes de que se vea). */
    draftCost(d, dr) { const L = (d && d.look) || {}; return dr.nn && !L.nn ? (dr.strip | 0) : 0; },
    draftDirty(d, dr) { const a = this.draft(d); return JSON.stringify([a.eq, a.nn, a.ah]) !== JSON.stringify([dr.eq, dr.nn, Object.fromEntries(Object.entries(dr.ah).filter(([, v]) => v))]); },
    /** Guarda el borrador. @returns {'ok'|'coins'} */
    commit(d, dr) {
      const cost = this.draftCost(d, dr);
      if (cost > 0) { if (DK.wallet.get() < cost) return 'coins'; DK.wallet.spend(cost); }
      const L = lookObj(d), acc = Object.values(dr.eq).filter(Boolean);
      if (acc.length) L.acc = acc; else delete L.acc;
      if (dr.nn) L.nn = 1;
      const keep = new Set(acc.concat(dr.nat && !dr.nn ? [dr.nat.id] : []));
      const ah = Object.fromEntries(Object.entries(dr.ah).filter(([k, v]) => v && keep.has(k))); if (Object.keys(ah).length) L.ah = ah; else delete L.ah;
      const s = st(); s.accessories = Object.fromEntries(Object.entries(dr.inv).filter(([k, n]) => def(k) && n > 0));
      changed(d); return 'ok';
    },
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
    /**
     * v5.61.5: semilla propia de cada partida (state.accSeed, sale una vez): la tienda de cada jugador es distinta.
     * Cambia cada día a las 21:00 (la fecha forma parte de la semilla) y con cada uno de los 2 cambios diarios.
     */
    salt() { const s = st(); if (!s) return ''; if (!s.accSeed) { s.accSeed = Math.random().toString(36).slice(2, 10); DK.store.save(); } return s.accSeed; },
    /** Lo que hay a la venta hoy en tu tienda (tu semilla + la fecha + los cambios usados). */
    /** v5.52: cambios de tienda usados hoy (máx. REROLLS); lo que ya salió hoy no se repite al cambiar. */
    REROLLS: 2,
    rolls(key = this.dayKey()) { const s = st(); return s && s.accRoll && s.accRoll.day === key ? s.accRoll.n | 0 : 0; },
    rerollsLeft() { return Math.max(0, this.REROLLS - this.rolls()); },
    reroll() { const s = st(), key = this.dayKey(); if (!s || this.rolls(key) >= this.REROLLS) return 'max'; s.accRoll = { day: key, n: this.rolls(key) + 1 }; DK.store.save(); DK.emit('accshop:reroll', {}); return 'ok'; },
    items(ms = this.time()) {
      const key = this.dayKey(ms), salt = this.salt(), sk = salt ? key + '-' + salt : key;
      const pickN = (rnd, pool, n) => { const a = pool.slice(), out = []; while (out.length < n && a.length) { const tot = a.reduce((s, id) => s + D.accRarity[def(id).rarity].weight, 0); let r = rnd() * tot, i = 0; for (; i < a.length - 1; i++) { r -= D.accRarity[def(a[i]).rarity].weight; if (r <= 0) break; } out.push(a.splice(i, 1)[0]); } return out; };
      const all = Object.keys(D.accessories).filter((id) => !def(id).event && !def(id).exclusive); // v5.56: los exclusivos no se venden
      const pool = all.filter((id) => ['comun', 'raro', 'epico'].includes(def(id).rarity));
      // Cada jugador tiene la suya (semilla propia); cada cambio saca 12 que no hayan salido antes ese día (si quedan)
      const seen = new Set(); let normal = [];
      for (let k = 0; k <= this.rolls(key); k++) {
        const rk = DK.util.seeded('accshop-' + sk + (k ? '-r' + k : '')), fresh = pool.filter((id) => !seen.has(id));
        normal = pickN(rk, fresh, NORMAL); if (normal.length < NORMAL) normal = normal.concat(pickN(rk, all.filter((id) => def(id).rarity === 'legendario' && !seen.has(id)), NORMAL - normal.length)); if (normal.length < NORMAL) normal = normal.concat(pickN(rk, pool.filter((id) => !normal.includes(id)), NORMAL - normal.length));
        normal.forEach((id) => seen.add(id));
      }
      const rnd = DK.util.seeded('accshop-' + sk + '-ev');
      const fest = DK.festival && DK.festival.active(ms);
      const evId = fest ? fest.def.id : null;
      // v5.58: si el festival tiene más de EVENT accesorios, cada día salen EVENT distintos (al azar del día)
      const evAll = evId ? Object.keys(D.accessories).filter((id) => def(id).event === evId) : [];
      const evList = evAll.length > EVENT ? pickN(DK.util.seeded('accshop-' + sk + '-fest'), evAll, EVENT) : evAll;
      const event = evList.length ? evList : pickN(rnd, all.filter((id) => !normal.includes(id) && ['epico', 'legendario'].includes(def(id).rarity)), EVENT);
      return { key, normal, event, eventId: evList.length ? evId : null, special: !evList.length, roll: this.rolls(key) };
    },
    /** Compra (sólo lo de la tienda de hoy). @returns {'ok'|'emblems'|'gone'} */
    buy(id) {
      const S = this.items(); if (!S.normal.includes(id) && !S.event.includes(id)) return 'gone';
      const p = DK.acc.price(id);
      if (DK.camp.emblems() < p.emblems) return 'emblems';
      if (DK.wallet.get() < p.coins) return 'coins';
      if (p.coins) DK.wallet.spend(p.coins);
      if (p.emblems) { st().emblems = DK.camp.emblems() - p.emblems; DK.emit('emblems', { n: -p.emblems, total: st().emblems }); }
      DK.acc.add(id, 1);
      const s = st(); s.stats = s.stats || {}; s.stats.accBought = (s.stats.accBought | 0) + 1;
      DK.store.save(); if (DK.app && DK.app.renderRes) DK.app.renderRes();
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
