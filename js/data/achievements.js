/* =============================================================
 * data/achievements.js — Logros.
 *
 *  { id, icon, target, reward (monedas), acc? (v5.50: accesorio de premio), value: (state) => número actual }
 *  El logro se desbloquea cuando value(state) >= target.
 *  Los textos están en lang/*.js → achievements.<id>.name / .desc
 * ============================================================= */
(function () {
  const S = (k) => (st) => st.stats[k] || 0;
  const maxLevel = (st) => st.party.reduce((m, d) => Math.max(m, d.level), 0);
  const codexSeen = (st) => Object.values(st.codex).reduce((n, z) => n + Object.keys(z.enemies).length, 0);

  DK.data.achievements = [
    { id: 'firstWin', icon: 'trophy', target: 1, reward: 50, value: S('wins') },
    { id: 'wins50', icon: 'trophy', target: 50, reward: 300, value: S('wins') },
    { id: 'wins250', acc: 'viking', icon: 'trophy', target: 250, reward: 1000, value: S('wins') },
    { id: 'firstCapture', icon: 'orb', target: 1, reward: 80, value: S('captures') },
    { id: 'captures15', icon: 'orb', target: 15, reward: 500, value: S('captures') },
    { id: 'collector', acc: 'flowercrown', icon: 'paw', target: 20, reward: 600, value: (st) => st.party.length },
    { id: 'firstCraft', icon: 'craftCog', target: 1, reward: 50, value: S('crafts') },
    { id: 'crafts30', acc: 'chef', icon: 'craftCog', target: 30, reward: 400, value: S('crafts') },
    { id: 'firstExpedition', icon: 'flag', target: 1, reward: 200, value: S('expeditions') },
    { id: 'expeditions10', icon: 'flag', target: 10, reward: 800, value: S('expeditions') },
    { id: 'boss1', acc: 'bandana', icon: 'crown', target: 1, reward: 200, value: S('bossesDefeated') },
    { id: 'allBosses', acc: 'crown', icon: 'crown', target: 8, reward: 3000, value: (st) => Object.keys(st.bosses).filter((z) => st.bosses[z].defeated > 0).length },
    { id: 'level30', icon: 'star', target: 30, reward: 300, value: maxLevel },
    { id: 'level60', icon: 'star', target: 60, reward: 800, value: maxLevel },
    { id: 'level90', acc: 'laurel', icon: 'star', target: 90, reward: 2500, value: maxLevel },
    { id: 'firstEvolution', icon: 'evolve', target: 1, reward: 150, value: S('evolutions') },
    { id: 'shiny', acc: 'halo', icon: 'sparkles', target: 1, reward: 500, value: S('shinies') },
    { id: 'rich', icon: 'coin', target: 5000, reward: 500, value: S('coinsEarned') },
    { id: 'crits100', icon: 'bolt', target: 100, reward: 300, value: S('crits') },
    { id: 'codex20', icon: 'book', target: 20, reward: 400, value: codexSeen },
  ];

  /* ---------- Logros ocultos (hidden: no se ve qué piden hasta conseguirlos) ----------
   * `text` + `vars(state)` permiten compartir textos: achievements.<text>.name/desc con variables. */
  const A = DK.data.achievements;
  const bossDone = (z) => (st) => (st.bosses[z] && st.bosses[z].defeated > 0 ? 1 : 0);
  const secretDone = (st) => Object.keys(DK.data.secretBosses || {}).filter((z) => st.secretBosses && st.secretBosses[z] && st.secretBosses[z].defeated > 0).length;
  const secretFound = (st) => Object.keys(DK.data.secretBosses || {}).filter((z) => st.secretBosses && st.secretBosses[z] && (st.secretBosses[z].found > 0 || st.secretBosses[z].defeated > 0)).length;
  Object.values(DK.data.zones).forEach((z, i) => A.push({
    id: 'boss_' + z.id, text: 'bossZone', hidden: true, icon: 'crown', target: 1, reward: 150 + i * 120, value: bossDone(z.id),
    vars: () => ({ zone: z.name, boss: z.boss ? z.boss.title : '' }),
  }));
  const nSecrets = Object.keys(DK.data.secretBosses || {}).length;
  A.push(
    { id: 'secretFirst', hidden: true, icon: 'cave', target: 1, reward: 400, value: secretDone },
    { id: 'secretFoundAll', hidden: true, icon: 'compass', target: nSecrets, reward: 1500, value: secretFound },
    { id: 'secretAll', acc: 'aura', hidden: true, icon: 'skull', target: nSecrets, reward: 4000, value: secretDone },
    { id: 'depth5', hidden: true, icon: 'compass', target: 5, reward: 600, value: S('bestDepth') },
    { id: 'depth10', acc: 'lantern', hidden: true, icon: 'compass', target: 10, reward: 2000, value: S('bestDepth') },
    { id: 'xlClear', hidden: true, icon: 'map', target: 1, reward: 700, value: S('xlCleared') },
    { id: 'breaks25', hidden: true, icon: 'bolt', target: 25, reward: 600, value: S('breaks') },
    { id: 'quests10', hidden: true, icon: 'checkCircle', target: 10, reward: 800, value: S('questsDone') },
  );

  /* ---------- v5.56: mini zonas ----------
   * subsN: mini zonas superadas en total · guard_<zona>: vencer a sus 4 mini jefes · guardians5: guardianes de 5 zonas */
  const subZones = () => Object.values(DK.data.zones).filter((z) => z.subs);
  const subsCleared = (st) => subZones().reduce((n, z) => n + Math.min(5, (st.bosses[z.id] && st.bosses[z.id].defeated > 0) ? 5 : ((st.zones[z.id] || {}).sub | 0)), 0);
  const minis = (z) => z.subs.filter((s) => s.boss && s.boss.mini).map((s) => s.boss.species);
  const guardsOf = (z) => (st) => minis(z).filter((sp) => st.miniBosses && st.miniBosses[sp] && st.miniBosses[sp].defeated > 0).length;
  const nSubs = subZones().length * 5;
  A.push(
    { id: 'subs10', icon: 'flag', target: 10, reward: 500, value: subsCleared },
    { id: 'subs25', icon: 'flag', target: 25, reward: 1500, value: subsCleared },
    { id: 'subsAll', acc: 'guardmedal', icon: 'map', target: nSubs, reward: 5000, value: subsCleared },
    { id: 'guardians5', acc: 'guardhelm', icon: 'shieldStar', target: 5, reward: 2500, value: (st) => subZones().filter((z) => guardsOf(z)(st) >= minis(z).length).length },
  );
  subZones().forEach((z, i) => A.push({
    id: 'guard_' + z.id, text: 'guardZone', icon: 'shieldStar', target: minis(z).length, reward: 200 + i * 150, value: guardsOf(z),
    vars: () => ({ zone: z.name }),
  }));
})();
