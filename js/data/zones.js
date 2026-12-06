/* =============================================================
 * data/zones.js — Zonas de batalla (cargador).
 *
 * Las zonas se editan en data/zones.json (luego: node tools/data.js).
 *  {
 *    "name", "desc", "icon",
 *    "levels":  [mínimo, máximo]     nivel de los salvajes,
 *    "colors":  [claro, oscuro]      degradado de la zona,
 *    "scene":   "meadow"|"forest"|"beach"|"cave"|"volcano"|"temple"|"swamp"|"abyss"|"glacier"|"sky",
 *    "unlock":  zona que hay que superar antes,
 *    "enemies": [[especie, peso], ...]   aparición aleatoria por peso,
 *    "boss":    { species, level, title, coins, drops, phases: [{ at, type }] },
 *    "secretBoss": jefe oculto de las cuevas (mismo formato)
 *  }
 * El orden del archivo es el orden en que se muestran y se desbloquean.
 * Aquí se construyen D.zones, D.secretBosses y D.bossPhases.
 * ============================================================= */
(function () {
  const D = DK.data;
  D.zones = {}; D.secretBosses = {}; D.bossPhases = {};
  Object.entries(DK.raw.zones).forEach(([id, o]) => {
    const z = Object.assign({ id }, o);
    z.enemies = (o.enemies || []).map(([species, weight]) => ({ species, weight }));
    if (o.boss) {
      z.boss = Object.assign({}, o.boss);
      if (o.boss.phases) { D.bossPhases[id] = o.boss.phases; delete z.boss.phases; }
    }
    if (o.secretBoss) D.secretBosses[id] = o.secretBoss;
    delete z.secretBoss;
    D.zones[id] = z;
  });

  /*
   * v5.54: MINI ZONAS. Cada zona normal (no secreta, con jefe) se divide en 5 tramos que se superan en orden.
   * Si zones.json trae "subs" (lista de 5) se usan sus datos; lo que falte se genera aquí:
   *   levels   el rango de la zona partido en 5
   *   enemies  los de la zona, con más peso los débiles al principio y los fuertes al final
   *   boss     mini jefe (los 4 primeros) · el 5.º es el jefe de la zona
   * D.zones[id].subs = [{ i, key, name?, levels, enemies, boss, phases }]
   */
  const SUBS = 5;
  const zoneBosses = new Set(Object.values(D.zones).map((z) => z.boss && z.boss.species).filter(Boolean));
  const total = (sp) => { const b = (D.species && D.species[sp] && D.species[sp].base) || {}; return Object.values(b).reduce((a, v) => a + (v || 0), 0); };
  Object.values(D.zones).forEach((z) => {
    if (z.secretZone || !z.boss || !z.enemies.length) return;
    const raw = Array.isArray(DK.raw.zones[z.id].subs) ? DK.raw.zones[z.id].subs : [];
    const [L0, L1] = z.levels, span = L1 - L0 + 1;
    const ranked = z.enemies.map((e) => e.species).filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => total(a) - total(b));
    const rank = (sp) => ranked.length > 1 ? ranked.indexOf(sp) / (ranked.length - 1) : 0.5;
    const usedMini = new Set();
    z.subs = Array.from({ length: SUBS }, (_, i) => {
      const o = raw[i] || {};
      const a = L0 + Math.floor((i * span) / SUBS), b = Math.max(a, L0 + Math.floor(((i + 1) * span) / SUBS) - 1);
      const levels = o.levels || [a, i === SUBS - 1 ? L1 : b];
      let enemies = o.enemies ? o.enemies.map(([species, weight]) => ({ species, weight })) : null;
      if (!enemies) {
        const c = i / (SUBS - 1);
        const ws = z.enemies.map((e) => ({ species: e.species, weight: e.weight * Math.exp(-Math.pow(rank(e.species) - c, 2) / 0.12) }));
        const max = Math.max(...ws.map((x) => x.weight));
        enemies = ws.filter((x) => x.weight >= max * 0.12).map((x) => ({ species: x.species, weight: Math.round((x.weight / max) * 100) / 10 }));
      }
      const sub = { i, key: z.id + ':' + i, name: o.name || null, levels, enemies };
      if (i === SUBS - 1) { sub.boss = z.boss; sub.final = true; return sub; }
      // Mini jefe: el más fuerte de su tramo (que no sea el jefe de la zona), algo por encima del tramo
      // (sin repetir dentro de la zona ni usar el jefe de otra zona, si se puede)
      const byPow = (l) => l.sort((x, y) => total(y) - total(x));
      const pool = [byPow(enemies.map((e) => e.species).filter((sp) => !zoneBosses.has(sp) && !usedMini.has(sp))), byPow(z.enemies.map((e) => e.species).filter((sp) => !zoneBosses.has(sp) && !usedMini.has(sp))),
        byPow(enemies.map((e) => e.species).filter((sp) => sp !== z.boss.species))].find((l) => l.length) || [];
      if (pool[0]) usedMini.add(pool[0]);
      const mb = o.boss || {};
      sub.boss = {
        species: mb.species || pool[0] || ranked[ranked.length - 1], level: mb.level || levels[1] + 2, title: mb.title || null, mini: true,
        coins: mb.coins || Math.round(z.boss.coins * (0.22 + 0.1 * i)),
        drops: mb.drops || z.boss.drops.map(([id, ch]) => [id, Math.round(ch * (0.35 + 0.08 * i) * 100) / 100]),
      };
      // v5.55: el mini jefe (especie propia de la mini zona) también puede aparecer, muy de vez en cuando, como salvaje en su mini zona
      if (mb.species && !enemies.some((e) => e.species === mb.species)) enemies.push({ species: mb.species, weight: 0.4 });
      sub.phases = mb.phases || (i < 2 ? [{ at: 0.4, type: 'enrage' }] : [{ at: 0.6, type: 'shield' }, { at: 0.3, type: 'enrage' }]);
      return sub;
    });
  });
  D.SUBZONES = SUBS;
})();
