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
  ];
  const st = () => { const s = DK.store.state; s.festivals = s.festivals || {}; return s.festivals; };
  const md = (d) => (d.getMonth() + 1) * 100 + d.getDate();
  /** ¿Cae la fecha dentro de [from, to]? (puede cruzar el año: del 1 de diciembre al 7 de enero) */
  const inside = (def, d) => { const x = md(d), a = def.from[0] * 100 + def.from[1], b = def.to[0] * 100 + def.to[1]; return a <= b ? x >= a && x <= b : x >= a || x <= b; };
  /** Año en el que empezó esta edición (el 3 de enero es del festival que empezó en diciembre del año anterior). */
  const edition = (def, d) => (def.from[0] * 100 + def.from[1] > def.to[0] * 100 + def.to[1] && md(d) <= def.to[0] * 100 + def.to[1] ? d.getFullYear() - 1 : d.getFullYear());
  const endOf = (def, d) => { const y = edition(def, d) + (def.from[0] > def.to[0] ? 1 : 0); return new Date(y, def.to[0] - 1, def.to[1], 23, 59, 59); };

  DK.festival = {
    DEFS,
    /** El festival de hoy: { def, id: 'invierno-2026' } o null. (DK.festival.now sirve para probar otra fecha) */
    active(now) {
      const d = new Date(now || this.now || Date.now());
      const def = DEFS.find((x) => inside(x, d) && D.zones[x.zone]);
      return def ? { def, id: def.id + '-' + edition(def, d) } : null;
    },
    def(id) { return DEFS.find((x) => x.id === String(id || '').split('-')[0]) || null; },
    /** Se puede jugar con el mismo requisito que el desafío semanal (haber vencido a un jefe). */
    unlocked() { return !!(this.active() && DK.weekly && DK.weekly.unlocked()); },
    daysLeft(now) { const a = this.active(now); if (!a) return 0; return Math.max(1, Math.ceil((endOf(a.def, new Date(now || this.now || Date.now())) - (now || this.now || Date.now())) / 864e5)); },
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
