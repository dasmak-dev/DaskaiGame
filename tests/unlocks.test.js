/* Pactos y reliquias iniciales desbloqueables con emblemas, y el equipo en la expedición. */
const { play, sleep, check, overflowX } = require('./helpers');

module.exports = {
  name: 'Desbloqueos y equipo en expedición',
  cases: [{
    name: 'Sin desbloquear no hay pactos ni reliquia inicial; al desbloquear sólo salen ésos',
    run: (browser, view) => play(browser, view, async (p) => {
      const r = await p.evaluate(() => {
        DK.expedition.start({}); const e = DK.expedition.active();
        const before = { offer: e.curseOffer, relics: (e.relicChoice || []).length, blocked: DK.expedition.available().length > 0 };
        DK.store.state.expedition = null;
        const poor = DK.camp.unlock('relic', 'trebol');
        DK.camp.addEmblems(3);
        const ok1 = DK.camp.unlock('relic', 'trebol'), ok2 = DK.camp.unlock('curse', 'feroces'), again = DK.camp.unlock('relic', 'trebol');
        DK.expedition.start({}); const e2 = DK.expedition.active();
        return { before, poor, ok1, ok2, again, left: DK.camp.emblems(), offer: e2.curseOffer, relics: e2.relicChoice };
      });
      check(r.before.offer === null && r.before.relics === 0, 'sin desbloqueos no debería haber pactos ni reliquia inicial');
      check(r.before.blocked, 'sin pactos ni reliquia el mapa debería poder jugarse');
      check(!r.poor && r.ok1 && r.ok2 && !r.again, 'desbloquear no cobra o no comprueba los emblemas');
      check(r.left === 0, 'el precio no es el esperado (1 + 2 emblemas)');
      check(JSON.stringify(r.offer) === '["feroces"]' && JSON.stringify(r.relics) === '["trebol"]', 'salen pactos o reliquias no desbloqueados');
    }),
  }, {
    name: 'El menú de Mejoras tiene pestañas de reliquias y pactos',
    views: ['desktop', 'mobile'],
    run: (browser, view) => play(browser, view, async (p) => {
      await p.evaluate(() => { DK.camp.addEmblems(2); DK.views.upgradeMenu(); });
      await sleep(400);
      check((await p.$$('.um-tab')).length === 3, 'faltan pestañas');
      await p.click('.um-tab >> nth=1'); await sleep(250);
      check((await p.$$('.um-tile.r-comun')).length >= 1, 'no salen las reliquias');
      await p.click('.um-tile.r-comun .um-buy >> nth=0'); await sleep(250);
      check((await p.$$('.um-tile.owned')).length === 1, 'no se desbloquea desde el menú');
      await p.click('.um-tab >> nth=2'); await sleep(250);
      check((await p.$$('.um-tile.is-curse')).length >= 1, 'no salen los pactos');
      check((await overflowX(p)) <= 1, 'el menú se sale por la derecha');
    }),
  }, {
    name: 'En la expedición el equipo ocupa siempre 6 huecos del mismo tamaño',
    views: ['desktop', 'mobile'],
    run: (browser, view) => play(browser, view, async (p) => {
      await p.evaluate(() => { DK.expedition.start({}); DK.router.reset('expedition'); });
      await sleep(1200);
      const r = await p.evaluate(() => ({ slots: [...document.querySelectorAll('.tb-slot')].map((e) => Math.round(e.getBoundingClientRect().width)), cards: document.querySelectorAll('.tb-card').length }));
      check(r.slots.length === 6 && r.cards === 1, 'deberían ser 6 huecos con 1 daskai: ' + JSON.stringify(r));
      check(Math.max(...r.slots) - Math.min(...r.slots) <= 2, 'los huecos no miden lo mismo: ' + JSON.stringify(r.slots));
      check((await overflowX(p)) <= 1, 'la barra del equipo se sale por la derecha');
    }),
  }, {
    name: 'v5.54: mini zonas: 5 por zona, en orden; sólo el jefe de la 5.ª abre la zona siguiente',
    run: (browser, view) => play(browser, view, async (p) => {
      const r = await p.evaluate(() => {
        const W = DK.world, B = DK.battle, out = { subs: DK.data.zones.pradera.subs.length, start: DK.expedition.nextStart().sub, steps: [] };
        out.lockedPick = DK.expedition.setStart({ sub: 3 }).sub; // sin superar las anteriores no se puede
        for (let i = 0; i < 5; i++) {
          DK.store.state.expedition = null;
          DK.expedition.start({}); DK.curses.accept([]); DK.relics.choose(0);
          const e = DK.expedition.active(), st = B.start(e.zone, DK.party.active()[0].uid, { boss: true, final: true });
          st.enemy.cur.hp = 0; st.outcome = 'won'; const rw = B.rewards(st);
          out.steps.push({ sub: e.sub, mini: !!st.bossInfo.mini, cleared: W.subsCleared('pradera'), next: W.isUnlocked('bosque'), opened: rw.subOpened });
        }
        out.old = (() => { DK.store.state.zones.costa = { unlocked: true, wins: 0 }; DK.world.boss('costa').defeated = 1; return W.subsCleared('costa'); })();
        return out;
      });
      check(r.subs === 5 && r.start === 0 && r.lockedPick === 0, 'empieza mal: ' + JSON.stringify(r));
      check(r.steps.map((s) => s.sub).join() === '0,1,2,3,4', 'no avanza por las mini zonas en orden: ' + JSON.stringify(r.steps));
      check(r.steps.slice(0, 4).every((s) => s.mini && !s.next) && !r.steps[4].mini && r.steps[4].next, 'la zona siguiente se abre antes de tiempo o el jefe no es el correcto: ' + JSON.stringify(r.steps));
      check(r.old === 5, 'una zona con su jefe ya vencido (partida antigua) debería contar las 5 superadas');
    }),
  }, {
    name: 'v5.56: mini zonas I-IV sin mapas XL (salvo runa), mini jefes que se unen, logros y misiones',
    run: (browser, view) => play(browser, view, async (p) => {
      const r = await p.evaluate(() => {
        const B = DK.battle, o = {};
        DK.store.state.nextExpedition = { zone: 'pradera', kind: 'normal', seed: 'x', size: 'xl', mod: null };
        o.size = DK.expedition.nextStart().size;
        DK.config.miniBoss.join = [0, 0, 1, 1];
        const offers = [];
        for (let k = 0; k < 2; k++) { DK.store.state.expedition = null; DK.expedition.setStart({ sub: 0 }); DK.expedition.start({}); DK.curses.accept([]); DK.relics.choose(0);
          const e = DK.expedition.active(), st = B.start(e.zone, DK.party.active()[0].uid, { boss: true, final: true }); st.enemy.cur.hp = 0; st.outcome = 'won'; offers.push(B.rewards(st).mini); }
        o.offers = offers.map((x) => x && x.offer);
        const before = DK.expedition.active().recruits.length; DK.world.miniJoin(offers[1].species, offers[1].level); o.joined = DK.expedition.active().recruits.length - before;
        const ach = DK.data.achievements.find((a) => a.id === 'guard_pradera'); o.guard = ach.value(DK.store.state);
        o.tpl = DK.data.missions.templates.filter((x) => x.type === 'mini' || x.type === 'sub').length;
        o.excl = DK.accShop.items().normal.concat(DK.accShop.items().event).some((id) => DK.acc.def(id).exclusive);
        return o;
      });
      check(r.size === 'medium', 'un mapa XL en la mini zona I debería pasar a mediano: ' + r.size);
      check(r.offers[0] === false && r.offers[1] === true && r.joined === 1, 'el mini jefe no se une como debería: ' + JSON.stringify(r));
      check(r.guard === 1 && r.tpl === 2 && !r.excl, 'logros, misiones o accesorios exclusivos: ' + JSON.stringify(r));
    }),
  }],
};
