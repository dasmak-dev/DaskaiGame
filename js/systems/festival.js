/* =============================================================
 * systems/festival.js — v5.49: festivales de temporada (DK.festival).
 *
 * Expediciones especiales que sólo se pueden jugar unas fechas al año (las mismas cada año). Funcionan como el
 * desafío semanal: zona fija (aunque aún no la tengas abierta), rivales al nivel de tu equipo, sin runas,
 * corrupción ni pesadilla. Además:
 *   · los rivales son los del festival y llevan sus adornos (look.ev): si reclutas uno, se queda con él;
 *   · el jefe es propio del festival, con sus fases;
 *   · la primera vez que lo vences en el año: emblemas, monedas, una runa (si tienes el Taller) y el adorno del
 *     festival para el líder de tu equipo.
 * Vencer al jefe del festival NO cuenta como el jefe de la zona (no abre zonas nuevas).
 *
 *   DK.festival.active()   → el festival de hoy (def + id del año) o null
 *   DK.festival.start(pack)· record(e, outcome) · rec(id) · daysLeft() · boss(lv) · pool()
 *
 * Estado: state.festivals = { 'invierno-2026': { tries, wins, rewarded, best } }
 * Para añadir otro: una entrada en DEFS (fechas mes/día, ambas incluidas) y sus textos en lang → fest.<id>.
 * ============================================================= */
(function () {
  const D = DK.data, U = DK.util;
  const DEFS = [
    {
      id: 'invierno', icon: 'snowflake', from: [12, 1], to: [1, 7], zone: 'glaciar', look: 'invierno', size: 'medium', kind: 'normal',
      colors: ['#bae6fd', '#0c1a2e'],
      enemies: [['copito', 5], ['nevalis', 3], ['glaciaron', 3], ['lobaurum', 2], ['caracolon', 2], ['auroris', 2], ['prismalux', 1], ['tempestis', 1]],
      boss: { species: 'glaciaron', plus: 3, coins: 1600, drops: [['lagrima_glaciar', 1], ['tonico_exp', 1], ['elixir', 0.6], ['tonico_vida', 0.4]],
        phases: [{ at: 0.75, type: 'shield' }, { at: 0.5, type: 'regen' }, { at: 0.25, type: 'enrage' }] },
      reward: { emblems: 4, coins: 1500, runeTier: 2 },
    },
    // v5.50: San Valentín, Pascua (fecha móvil), verano y Halloween
    {
      id: 'amor', icon: 'heart', from: [2, 7], to: [2, 16], zone: 'bosque', look: 'amor', size: 'medium', kind: 'normal',
      enemies: [['lucibicho', 4], ['ardillama', 3], ['cachorrel', 3], ['nubecita', 3], ['musguin', 2], ['llamarin', 2]],
      boss: { species: 'cachorrel', plus: 3, coins: 1400, drops: [['tonico_exp', 1], ['elixir', 0.5], ['tonico_vida', 0.4]], phases: [{ at: 0.7, type: 'regen' }, { at: 0.35, type: 'frenzy' }] },
      reward: { emblems: 4, coins: 1500, runeTier: 2 },
    },
    {
      id: 'pascua', icon: 'sprout', easter: [-7, 7], zone: 'pradera', look: 'pascua', size: 'medium', kind: 'normal',
      enemies: [['brotin', 4], ['plumin', 4], ['ratonchi', 3], ['buhito', 2], ['nubecita', 2], ['gotin', 2]],
      boss: { species: 'plumin', plus: 3, coins: 1400, drops: [['tonico_exp', 1], ['elixir', 0.5], ['tonico_vida', 0.4]], phases: [{ at: 0.65, type: 'shield' }, { at: 0.3, type: 'regen' }] },
      reward: { emblems: 4, coins: 1500, runeTier: 2 },
    },
    {
      id: 'verano', icon: 'sun', from: [7, 10], to: [8, 20], zone: 'costa', look: 'verano', size: 'medium', kind: 'normal',
      enemies: [['coralin', 3], ['cangrejon', 3], ['salpicon', 3], ['gaviolux', 3], ['medusina', 2], ['tortuarena', 2], ['conchin', 2]],
      boss: { species: 'tortuarena', plus: 3, coins: 1500, drops: [['tonico_exp', 1], ['elixir', 0.6], ['tonico_vida', 0.4]], phases: [{ at: 0.7, type: 'shield' }, { at: 0.4, type: 'regen' }, { at: 0.15, type: 'enrage' }] },
      reward: { emblems: 4, coins: 1500, runeTier: 2 },
    },
    {
      id: 'halloween', icon: 'skull', from: [10, 20], to: [11, 3], zone: 'pantano', look: 'halloween', size: 'medium', kind: 'normal',
      enemies: [['espectron', 3], ['fuegofatuo', 3], ['setabruja', 3], ['hongoscuro', 2], ['nocturnis', 2], ['penumbron', 2], ['tejenoche', 2]],
      boss: { species: 'espectron', plus: 3, coins: 1600, drops: [['tonico_exp', 1], ['elixir', 0.6], ['tonico_vida', 0.4]], phases: [{ at: 0.75, type: 'frenzy' }, { at: 0.5, type: 'shield' }, { at: 0.25, type: 'enrage' }] },
      reward: { emblems: 4, coins: 1500, runeTier: 2 },
    },
  ];
  const st = () => { const s = DK.store.state; s.festivals = s.festivals || {}; return s.festivals; };
  /** Domingo de Pascua de un año (algoritmo de Meeus/Jones/Butcher). */
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  /** Fechas de la edición que empieza en el año y: [inicio, fin] (ambos días enteros incluidos). Puede cruzar el año. */
  function window(def, y) {
    if (def.easter) { const e = easter(y); return [new Date(y, e.getMonth(), e.getDate() + def.easter[0]), new Date(y, e.getMonth(), e.getDate() + def.easter[1], 23, 59, 59)]; }
    const cross = def.from[0] * 100 + def.from[1] > def.to[0] * 100 + def.to[1];
    return [new Date(y, def.from[0] - 1, def.from[1]), new Date(y + (cross ? 1 : 0), def.to[0] - 1, def.to[1], 23, 59, 59)];
  }
  /** Edición en curso de un festival en la fecha d: { year, end } o null. */
  function current(def, d) { for (const y of [d.getFullYear(), d.getFullYear() - 1]) { const [a, b] = window(def, y); if (d >= a && d <= b) return { year: y, end: b }; } return null; }

  DK.festival = {
    DEFS,
    /** El festival de hoy: { def, id: 'invierno-2026' } o null. (DK.festival.now sirve para probar otra fecha) */
    active(now) {
      const d = new Date(now || this.now || Date.now());
      for (const def of DEFS) { if (!D.zones[def.zone]) continue; const c = current(def, d); if (c) return { def, id: def.id + '-' + c.year, end: c.end.getTime() }; }
      return null;
    },
    def(id) { return DEFS.find((x) => x.id === String(id || '').split('-')[0]) || null; },
    /** Se puede jugar con el mismo requisito que el desafío semanal (haber vencido a un jefe). */
    unlocked() { return !!(this.active() && DK.weekly && DK.weekly.unlocked()); },
    daysLeft(now) { const a = this.active(now); if (!a) return 0; return Math.max(1, Math.ceil((a.end - (now || this.now || Date.now())) / 864e5)); },
    /** Próximo festival que empieza después de now: { def, start } */
    next(now) { const d = new Date(now || this.now || Date.now()); let best = null; DEFS.forEach((def) => [d.getFullYear(), d.getFullYear() + 1].forEach((y) => { const [a] = window(def, y); if (a > d && (!best || a < best.start)) best = { def, start: a }; })); return best; },
    dates(def, y) { return window(def, y); },
    rec(id) { const a = id || (this.active() || {}).id; if (!a) return { tries: 0, wins: 0, rewarded: false, best: 0 }; const s = st(); return s[a] || (s[a] = { tries: 0, wins: 0, rewarded: false, best: 0 }); },
    reward(id) { const d = this.def(id || (this.active() || {}).id); return d ? d.reward : null; },
    /** Rivales del festival (sólo especies que existen). */
    pool(id) { const d = this.def(id); return d ? d.enemies.filter(([sp]) => D.species[sp]).map(([species, weight]) => ({ species, weight })) : []; },
    /** Datos del jefe para el combate (lv = nivel ya calculado). */
    boss(id, lv) {
      const d = this.def(id); if (!d) return null;
      return { species: d.boss.species, level: lv, title: DK.t('fest.' + d.id + '.boss'), coins: d.boss.coins, drops: d.boss.drops.filter(([it]) => D.items[it]), phases: d.boss.phases, festival: d.id };
    },
    /** Empieza la expedición del festival (como el desafío semanal: guarda y luego devuelve tu vista previa). */
    start(pack = {}) {
      const a = this.active();
      if (!a || DK.expedition.active() || !this.unlocked()) return null;
      const s = DK.store.state, def = a.def, prev = s.nextExpedition ? JSON.parse(JSON.stringify(s.nextExpedition)) : null;
      s.nextExpedition = { zone: def.zone, seed: 'fest-' + a.id + '-' + U.rand(1, 1e9), size: def.size, kind: def.kind, mod: null, runeSlots: [], corruption: 0, nightmare: null, festival: true };
      const e = DK.expedition.start(pack);
      s.nextExpedition = prev;
      if (!e) return null;
      e.festival = a.id;
      e.weeklyLv = DK.weekly.teamLevel(); // (los rivales se miden con tu equipo, como en el desafío)
      this.rec(a.id).tries++;
      DK.emit('festival:start', { id: a.id });
      DK.store.save();
      return e;
    },
    /** Al terminar (lo llama expedition.snapshot). */
    record(e, outcome) {
      const r = this.rec(e.festival), def = this.def(e.festival), floors = (e.cleared || []).length;
      r.best = Math.max(r.best || 0, floors);
      const won = outcome === 'completed' || (e.depth || 1) > 1;
      let reward = null;
      if (won) r.wins = (r.wins || 0) + 1;
      if (won && !r.rewarded && def) {
        r.rewarded = true;
        const R = def.reward;
        DK.store.state.emblems = DK.camp.emblems() + R.emblems;
        DK.wallet.add(R.coins, { silent: true });
        const rune = R.runeTier && DK.runes.enabled() ? DK.runes.roll1(DK.runes.roll(1)[0], R.runeTier, Math.random, 'm') : null;
        if (rune) DK.runes.add(rune);
        // El adorno del festival para el líder del equipo (si no lo lleva ya)
        const lead = DK.party.leader && DK.party.leader();
        let deco = null;
        if (lead && !lead.boss && !lead.legendary && !(lead.look && lead.look.ev)) { DK.looks.of(lead); lead.look = Object.assign({}, lead.look, { ev: def.look }); deco = lead.uid; DK.daskai.touch(); }
        reward = { emblems: R.emblems, coins: R.coins, rune, deco };
      }
      DK.emit('festival:end', { id: e.festival, outcome, won });
      return { id: e.festival, festival: def ? def.id : null, floors, won, reward };
    },
  };

  // Aviso (una vez por edición) al cargar la partida durante el festival
  DK.on('game:loaded', () => setTimeout(() => {
    const F = DK.festival, a = F.active(), s = DK.store.state;
    if (!a || !s || !F.unlocked() || (s.festSeen || '') === a.id) return;
    s.festSeen = a.id; DK.store.save();
    DK.ui.toast(DK.t('fest.started', { name: DK.t('fest.' + a.def.id + '.name'), n: F.daysLeft() }), { icon: a.def.icon, kind: 'good', important: true,
      action: { label: DK.t('fest.go'), onClick: () => DK.router.reset('zones') } });
  }, 1800));
})();
