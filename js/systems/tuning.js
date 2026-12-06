/* =============================================================
 * systems/tuning.js — v5.50: ajustes de equilibrio a distancia (sin publicar una versión nueva).
 *
 * El admin guarda en Supabase (tabla game_tuning, panel → «Ajustes del juego») una lista de valores que
 * sustituyen a los de DK.config y DK.data.endgame: { 'config.bossHpMult': 2.2, 'endgame.corruption.levels.2.stat': 0.7 }.
 * El juego los descarga al arrancar (tuning_get) y cada 30 minutos, y los guarda en el navegador para usarlos
 * también sin conexión. Sólo se pueden cambiar números que ya existen y dentro de unos límites, así que un
 * error al escribir no rompe el juego. Si el admin vuelve a una versión anterior o la borra, se recuperan los
 * valores originales.
 *
 *   DK.tuning.PARAMS                    → los ajustes con nombre (los que enseña el panel)
 *   DK.tuning.get(path) · def(path)     → valor actual · valor original del juego
 *   DK.tuning.check(path, value)        → null si vale, o el motivo
 *   DK.tuning.apply(data)               → aplica un conjunto (y deshace lo que ya no está)
 *   DK.tuning.sync()                    → pide al servidor la versión activa
 *   DK.tuning.version                   → versión aplicada (0 = la del juego)
 * ============================================================= */
(function () {
  const KEY = 'daskai.tuning', ROOTS = { config: () => DK.config, endgame: () => DK.data.endgame };
  /** Ajustes con nombre: [ruta, grupo, nombre, mín, máx, paso] */
  const P = [
    ['config.wildStatMult', 'Combate', 'Atributos de los rivales salvajes (×)', 0.5, 2, 0.01],
    ['config.enemyScale.base', 'Combate', 'Escala base de los rivales (×)', 0.7, 1.6, 0.01],
    ['config.enemyScale.perLevel', 'Combate', 'Escala de los rivales por nivel', 0, 0.02, 0.0001],
    ['config.eliteHpMult', 'Combate', 'Vida de las élites (×)', 1, 4, 0.05],
    ['config.eliteStatMult', 'Combate', 'Atributos de las élites (×)', 0.8, 2, 0.01],
    ['config.eliteLevelBonus', 'Combate', 'Niveles extra de las élites', 0, 10, 1],
    ['config.bossHpMult', 'Combate', 'Vida de los jefes (×)', 1, 5, 0.05],
    ['config.bossStatMult', 'Combate', 'Atributos de los jefes (×)', 0.8, 2, 0.01],
    ['config.critChance', 'Combate', 'Probabilidad de crítico', 0, 0.3, 0.005],
    ['config.critMult', 'Combate', 'Daño de los críticos (×)', 1, 3, 0.05],
    ['config.house.strongDamage', 'Combate', 'Daño contra casa débil (×)', 1, 3, 0.05],
    ['config.weakMult', 'Combate', 'Multiplicador de debilidad', 1, 2.5, 0.05],
    ['config.stab', 'Combate', 'Bono por usar ataques de tu casa (×)', 1, 2, 0.05],
    ['config.regenPct', 'Combate', 'Regeneración por turno (%)', 0, 10, 0.5],
    ['config.flee.base', 'Combate', 'Probabilidad base de huir', 0, 1, 0.05],
    ['config.expShare', 'Recompensas', 'Experiencia compartida con el equipo', 0, 1, 0.05],
    ['config.expeditionBonus', 'Recompensas', 'Bono por terminar la expedición (×)', 1, 3, 0.05],
    ['config.expItemChance', 'Recompensas', 'Probabilidad de objeto tras combatir', 0, 1, 0.05],
    ['config.expedition.emblemsPerBoss', 'Recompensas', 'Emblemas por jefe', 0, 5, 1],
    ['config.expedition.chestRelicChance', 'Recompensas', 'Reliquia en cofres', 0, 1, 0.01],
    ['config.expedition.runes.drop.elite', 'Recompensas', 'Runa al vencer a una élite', 0, 1, 0.01],
    ['config.expedition.runes.drop.treasure', 'Recompensas', 'Runa en tesoros', 0, 1, 0.01],
    ['config.expedition.depthCoinBonus', 'Recompensas', 'Monedas extra por mapa encadenado', 0, 2, 0.05],
    ['config.sellRatio', 'Recompensas', 'Precio de venta (fracción)', 0, 1, 0.05],
    ['config.shinyChance', 'Capturas', 'Variocolor en combate', 0, 0.05, 0.0005],
    ['config.expedition.recruitShinyChance', 'Capturas', 'Variocolor al reclutar', 0, 0.1, 0.001],
    ['config.dual.wild', 'Capturas', 'Doble casa en salvajes', 0, 0.5, 0.01],
    ['config.dual.recruit', 'Capturas', 'Doble casa al reclutar', 0, 1, 0.01],
    ['config.legends.chance', 'Capturas', 'Legendario en vez del jefe', 0, 0.3, 0.005],
    ['config.expedition.restHeal', 'Expediciones', 'Curación en las hogueras', 0, 1, 0.05],
    ['config.expedition.bossDeathLoss', 'Expediciones', 'Botín que se pierde al caer ante el jefe', 0, 1, 0.05],
    ['config.expedition.campfireKeep', 'Expediciones', 'Botín que se guarda al volver desde una hoguera', 0, 1, 0.05],
    ['config.expedition.packCapacity', 'Expediciones', 'Capacidad de la mochila', 4, 30, 1],
    ['config.expedition.modChance', 'Expediciones', 'Probabilidad de modificador en el mapa', 0, 1, 0.05],
    ['config.expedition.secretFinalChance', 'Expediciones', 'Jefe oculto al final', 0, 1, 0.05],
    ['config.training.maxHours', 'Entrenamiento', 'Horas máximas de entrenamiento', 1, 72, 1],
    ['config.explore.exp', 'Entrenamiento', 'Experiencia de las exploraciones', 0, 1, 0.01],
  ];
  // v5.51: precios de la tienda de accesorios, por rareza
  const RN = { comun: 'comunes', raro: 'raros', epico: 'épicos', legendario: 'legendarios' };
  Object.keys(RN).forEach((r) => P.push([`config.accShop.coins.${r}`, 'Tienda de accesorios', `Normales ${RN[r]}: monedas`, 0, 200000, 50]));
  Object.keys(RN).forEach((r) => P.push([`config.accShop.event.emblems.${r}`, 'Tienda de accesorios', `De festival ${RN[r]}: emblemas`, 0, 100, 1]));
  Object.keys(RN).forEach((r) => P.push([`config.accShop.event.coins.${r}`, 'Tienda de accesorios', `De festival ${RN[r]}: monedas (0 = sólo emblemas)`, 0, 200000, 50]));
  Object.keys(RN).forEach((r) => P.push([`config.accShop.strip.${r}`, 'Tienda de accesorios', `Quitar el de nacimiento (${RN[r]}) antes de que se vea: monedas`, 0, 100000, 50]));
  // Corrupción: atributos, vida y reliquias de cada nivel
  // v5.56: mini jefes que se unen (probabilidad tras n victorias)
  [2, 3, 4, 5].forEach((n) => P.push([`config.miniBoss.join.${n}`, 'Mini zonas', `Mini jefe: probabilidad de unirse a la ${n}.ª victoria`, 0, 1, 0.05]));
  // v5.53: ascensión
  P.push(['endgame.ascension.maxStars', 'Ascensión', 'Máximo de ascensiones (estrellas) por daskai', 0, 10, 1]);
  P.push(['endgame.ascension.statPerStar', 'Ascensión', 'Atributos por estrella (+, en tanto por uno)', 0, 0.5, 0.01]);
  (DK.data.endgame.corruption.levels || []).forEach((_, i) => {
    P.push([`endgame.corruption.levels.${i}.stat`, 'Corrupción', `Nivel ${i + 1}: atributos de los rivales (+)`, 0, 4, 0.05]);
    P.push([`endgame.corruption.levels.${i}.hp`, 'Corrupción', `Nivel ${i + 1}: vida de los rivales (+)`, 0, 4, 0.05]);
    P.push([`endgame.corruption.levels.${i}.relic`, 'Corrupción', `Nivel ${i + 1}: reliquias raras`, 0, 1, 0.01]);
  });
  const PARAMS = P.map(([path, group, name, min, max, step]) => ({ path, group, name, min, max, step }));
  const byPath = Object.fromEntries(PARAMS.map((x) => [x.path, x]));

  /** Objeto que contiene el último tramo de la ruta, y ese tramo. */
  function locate(path) {
    const parts = String(path || '').split('.'), root = ROOTS[parts.shift()];
    if (!root || !parts.length || parts.some((k) => !/^[A-Za-z0-9_]+$/.test(k) || k === '__proto__' || k === 'prototype' || k === 'constructor')) return null;
    let o = root();
    for (let i = 0; i < parts.length - 1; i++) { if (!o || typeof o !== 'object' || !Object.prototype.hasOwnProperty.call(o, parts[i])) return null; o = o[parts[i]]; }
    const k = parts[parts.length - 1];
    return o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k) ? { o, k } : null;
  }
  const defaults = {}; // valores originales (antes de tocar nada)
  let applied = {};
  const ls = { get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* */ } } };

  DK.tuning = {
    PARAMS, version: 0, at: null,
    def(path) { if (path in defaults) return defaults[path]; const L = locate(path); return L && typeof L.o[L.k] === 'number' ? L.o[L.k] : undefined; },
    get(path) { const L = locate(path); return L ? L.o[L.k] : undefined; },
    /** ¿Se puede poner este valor? (null = sí) */
    check(path, value) {
      const L = locate(path), d = this.def(path);
      if (!L || typeof d !== 'number') return 'Esa ruta no existe o no es un número.';
      if (typeof value !== 'number' || !Number.isFinite(value)) return 'Tiene que ser un número.';
      const p = byPath[path];
      if (p) { if (value < p.min || value > p.max) return `Entre ${p.min} y ${p.max}.`; return null; }
      // Rutas sin nombre (modo avanzado): mismo signo y como mucho 10 veces el original
      const lo = d >= 0 ? 0 : d * 10, hi = d > 0 ? d * 10 : d < 0 ? 0 : 1;
      return value < lo || value > hi ? `Entre ${lo} y ${hi} (hasta 10 veces el valor original).` : null;
    },
    /** Aplica un conjunto { ruta: valor } (lo que no esté vuelve a su valor original). */
    apply(data, { version = 0, at = null } = {}) {
      data = data && typeof data === 'object' ? data : {};
      Object.keys(applied).forEach((path) => { if (!(path in data)) { const L = locate(path); if (L && path in defaults) L.o[L.k] = defaults[path]; } });
      const ok = {};
      Object.entries(data).forEach(([path, v]) => {
        const L = locate(path); if (!L) return;
        if (!(path in defaults)) { if (typeof L.o[L.k] !== 'number') return; defaults[path] = L.o[L.k]; }
        if (this.check(path, v)) return;
        L.o[L.k] = v; ok[path] = v;
      });
      applied = ok; this.version = version | 0; this.at = at;
      if (DK.daskai && DK.daskai.touch) try { DK.daskai.touch(); } catch (e) { /* */ }
      DK.emit && DK.emit('tuning:changed', { version: this.version, n: Object.keys(ok).length });
      return ok;
    },
    applied() { return Object.assign({}, applied); },
    /** Pide la versión activa al servidor (si hay conexión) y la aplica si es distinta. */
    async sync() {
      if (!DK.online || !DK.online.enabled()) return null;
      let r; try { r = await DK.online.rpc('tuning_get', {}); } catch (e) { return null; } // (sin el SQL de la v5.50, o sin conexión: se queda lo guardado)
      if (!r || typeof r !== 'object') return null;
      const v = r.v | 0;
      if (v === this.version) return v;
      ls.set({ v, data: r.data || {}, at: r.at || null });
      this.apply(r.data || {}, { version: v, at: r.at });
      return v;
    },
  };
  // Lo guardado se aplica en cuanto se carga el juego (antes de abrir la partida)
  const saved = ls.get();
  if (saved && saved.v) DK.tuning.apply(saved.data, { version: saved.v, at: saved.at });
  if (typeof window !== 'undefined' && !window.DKADM_BOOT) {
    setTimeout(() => DK.tuning.sync(), 1500);
    setInterval(() => { if (!document.hidden) DK.tuning.sync(); }, 30 * 60000);
  }
})();
