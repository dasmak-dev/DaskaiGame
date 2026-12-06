/* =============================================================
 * core/app.js — Carcasa del juego.
 *
 *  ┌── HUD: perfil / Volver / Campamento · cinta con el título · monedas, emblemas, avisos, Menú
 *  │
 *  │      contenido de la pantalla (el campamento es la pantalla principal)
 *  │
 *  └── barra de accesos abajo (como la barra de objetos de un juego)
 *
 * El Menú (o Esc cuando no hay a dónde volver) abre la pausa: perfil,
 * buscar, ayuda, ajustes, tema y guardar y salir.
 *
 * La navegación sale del menú 'nav' (DK.menus). Cada pantalla de
 * primer nivel se añade sola:
 *   DK.menus.add('nav', { id: 'team', icon: 'users', label: () => DK.t('nav.team'), screen: 'team', order: 20 });
 * y en su definición indica a qué sección pertenece: section: 'team'.
 * Las pantallas con `nav: false` (menú principal, combate...) ocultan la navegación.
 * ============================================================= */
(function () {
  let topbar, leftEl, titleEl, resEl, actionsEl, screenHost, dock;
  let installPrompt = null;
  let lastEntry = null, lastCanBack = false;

  const val = (x) => (typeof x === 'function' ? x() : x);

  DK.menus.define('nav');

  DK.app = {
    /**
     * v4.73: el icono de la pestaña es un daskai al azar en cada visita (especie, aspecto y, a veces,
     * dos casas). Se pinta en un <canvas> de 64 px y se pone como PNG; si algo falla se queda el
     * icono fijo de icons/ (el mismo de la app instalada; ver tools/make-icons.js).
     */
    favicon() {
      try {
        const D = DK.data, ids = Object.keys(D.species).filter((id) => !D.species[id].sprite || !D.species[id].sprite.img);
        const sid = ids[Math.floor(Math.random() * ids.length)], hs = Object.keys(D.houses);
        const look = { s: (Math.random() * 0xffffffff) >>> 0 };
        if (Math.random() < 0.3) look.h2 = hs[Math.floor(Math.random() * hs.length)];
        DK.looks.image(sid, look, { pixel: false }).then((pic) => {
          if (!pic) return;
          const c = document.createElement('canvas'); c.width = c.height = 64;
          DK.looks.paint(c.getContext('2d'), pic, 1, 1, 62, 62);
          let link = document.querySelector('link[rel="icon"]');
          if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.append(link); }
          link.type = 'image/png'; link.href = c.toDataURL('image/png');
        });
      } catch (e) { /* se queda el icono fijo */ }
    },
    /** Arranca el juego: aplica ajustes, construye la carcasa y abre el menú principal. */
    init() {
      const { h } = DK.ui;
      DK.settings.apply();
      const root = document.getElementById('app');
      leftEl = h('div', { class: 'hud-left' });
      titleEl = h('div', { class: 'hud-title', role: 'heading', 'aria-level': '1' });
      resEl = h('div', { class: 'hud-res' });
      actionsEl = h('div', { class: 'hud-actions' });
      topbar = h('header', { class: 'topbar game-hud' }, leftEl, titleEl, h('div', { class: 'hud-right' }, resEl, actionsEl));
      dock = h('nav', { class: 'game-dock', 'aria-label': DK.t('nav.main') });
      screenHost = h('main', { class: 'screen-host', id: 'main' });
      root.append(h('a', { class: 'skip-link', href: '#main' }, DK.t('common.skipToContent')), topbar,
        h('div', { class: 'app-body' }, screenHost), dock);
      this.renderActions();
      DK.on('game:loaded', () => this.renderActions()); // (v5.40: el buzón sólo con una partida cargada)
      this.favicon();
      // v5.17: alto real de la barra de accesos (cambia según el dispositivo): las barras pegadas abajo
      // (mercader, preparación…) se colocan justo encima en vez de quedar debajo de ella
      if (window.ResizeObserver) new ResizeObserver(() => { const r = dock.getBoundingClientRect(); document.documentElement.style.setProperty('--dock-h', Math.ceil(r.height) + 'px'); }).observe(dock);

      // Reconstruir textos cuando cambian idioma o tema
      DK.on('settings:changed', ({ key }) => {
        if (key === 'lang' || key === 'theme' || !key) { this.renderActions(); this.renderNav(); this.renderHud(); }
      });
      // Insignias de la barra de accesos y recursos del HUD
      ['battle:end', 'mission:ready', 'crafted', 'coins', 'game:loaded', 'unlocked'].forEach((ev) => DK.on(ev, () => { this.renderNav(); this.renderRes(); }));

      // Instalación como app (sólo navegadores compatibles y servido por http/https)
      window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; DK.emit('app:installable'); });
      // Service worker (caché sin conexión). v4.50: al llegar una versión nueva se recarga sola
      // (antes había que recargar dos veces para ver los cambios y parecía que no se habían aplicado)
      if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
        const hadSW = !!navigator.serviceWorker.controller;
        let reloading = false, pending = false;
        const reloadNow = () => { if (reloading) return; reloading = true; if (DK.store.state) DK.store.flush && DK.store.flush(); location.reload(); };
        // v5.45: si estás a mitad de algo (combate, expedición, una ventana abierta) no se recarga de golpe:
        // sale un aviso «Hay una versión nueva» con el botón Recargar (y se aplica sola al volver al menú)
        const busyNow = () => { const c = DK.router.current && DK.router.current(); return !!(document.querySelector('.modal-backdrop, .modal') || (c && !['mainMenu', 'hub', 'goodbye'].includes(c.id)) || (DK.expedition && DK.store.state && DK.expedition.active())); };
        const updateBar = () => {
          const { h, btn } = DK.ui;
          if (document.querySelector('.upd-bar')) return;
          const bar = h('div', { class: 'upd-bar', role: 'status' }, DK.icon('sparkles', 16), h('span', null, DK.t('update.ready')),
            btn({ icon: 'refresh', label: DK.t('update.reload'), size: 'sm', variant: 'primary', onClick: reloadNow }),
            h('button', { class: 'upd-x', type: 'button', 'aria-label': DK.t('common.close'), onClick: () => bar.remove() }, DK.icon('x', 14)));
          document.body.append(bar);
        };
        this.showUpdate = updateBar; // (para pruebas)
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!hadSW || reloading) return;
          if (!busyNow()) return reloadNow();
          pending = true; updateBar();
        });
        DK.on('screen:enter', ({ id }) => { if (pending && (id === 'mainMenu' || id === 'hub') && !busyNow()) reloadNow(); });
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => {
          if (r.update) r.update();
          // v5.45: con el juego abierto mucho rato también se busca la versión nueva (cada 20 min y al volver a él)
          let last = Date.now();
          const check = () => { if (Date.now() - last < 5 * 60000) return; last = Date.now(); r.update().catch(() => {}); };
          setInterval(() => { if (!document.hidden) { last = 0; check(); } }, 20 * 60000);
          document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
        }).catch(() => {});
      }

      DK.router.reset('mainMenu');
    },

    /**
     * Muestra una pantalla en el contenedor (lo llama el router).
     * @param {HTMLElement} el   contenido
     * @param {Object} def       definición de la pantalla
     * @param {Object} entry     {id, params}
     * @param {boolean} canBack  hay una pantalla anterior a la que volver
     * @param {string} dir       'forward' | 'back' | 'fade' | 'none'
     */
    mount(el, def, entry, canBack, dir) {
      lastEntry = { def, entry }; lastCanBack = canBack;
      if (dir !== 'none') el.classList.add('screen-enter', 'enter-' + dir);
      screenHost.replaceChildren(el);
      if (dir !== 'none') { screenHost.scrollTop = 0; window.scrollTo(0, 0); }
      document.body.dataset.screen = entry.id;
      document.body.dataset.nav = this.navVisible(def) ? 'on' : 'off';
      this.renderNav();
    },

    /** ¿Se muestran el HUD de partida y la barra de accesos en esta pantalla? */
    navVisible(def) { return !!DK.store.state && def.nav !== false; },

    /**
     * HUD superior: a la izquierda tu perfil (en el campamento), «Volver»
     * o el atajo al campamento/mapa; en el centro el nombre de la pantalla
     * como cinta; a la derecha monedas, emblemas, avisos y el Menú.
     */
    renderHud() {
      if (!lastEntry) return;
      const { h, btn } = DK.ui;
      const { def, entry } = lastEntry;
      const st = DK.store.state, inGame = this.navVisible(def);
      const exp = st && DK.expedition && DK.expedition.active();
      const home = exp ? 'expedition' : 'hub';
      let left = null;
      if (lastCanBack) left = btn({ icon: 'back', label: DK.t('common.back'), variant: 'ghost', cls: 'hud-back', hotkey: 'Esc', onClick: () => DK.router.back() });
      else if (inGame && entry.id !== home) left = btn({ icon: exp ? 'map' : 'campfire', label: exp ? DK.t('nav.expMap') : DK.t('nav.home'), variant: 'ghost', cls: 'hud-back', onClick: () => DK.router.reset(home) });
      else if (inGame && !exp) left = h('button', { class: 'hud-profile', type: 'button', tip: DK.t('nav.profile'), onClick: () => DK.router.reset('profile') },
        DK.views.avatar(st.player, { size: 38 }), h('span', { class: 'hud-profile-text' }, h('b', null, st.player.name), h('small', null, DK.avatars.titleText(st.player))));
      else if (inGame && exp) left = DK.views.expNavCard(exp);
      leftEl.replaceChildren(...[left].filter(Boolean));
      const tt = typeof def.title === 'function' ? def.title(entry.params) : def.title;
      titleEl.replaceChildren(...(tt ? [h('span', { class: 'hud-ribbon' }, def.icon ? DK.icon(def.icon, 18) : null, h('span', { class: 'hud-ribbon-text' }, tt))] : []));
      this.renderRes();
    },

    /** Recursos del HUD: monedas, emblemas y (en expedición) el botín. */
    renderRes() {
      if (!resEl) return;
      const { h } = DK.ui;
      const st = DK.store.state;
      if (!st || !lastEntry || !this.navVisible(lastEntry.def)) { resEl.replaceChildren(); return; }
      const exp = DK.expedition.active();
      // Si la cifra cambia desde la última vez, la píldora da un saltito (css/motion.css .bump)
      const prev = this._resPrev || (this._resPrev = {});
      const pill = (icon, v, tip, cls) => {
        const old = prev[cls], bump = old != null && old !== v; prev[cls] = v;
        // si no ha cambiado, se reutiliza la misma píldora (así no se corta la animación del «+N»)
        const els = this._resEls || (this._resEls = {});
        if (!bump && els[cls] && els[cls].isConnected) return els[cls];
        const num = h('b', null, Number(bump ? old : v).toLocaleString(DK.i18n.lang));
        const el = h('span', { class: 'hud-pill ' + cls + (bump ? ' bump' : ''), tip }, DK.icon(icon, 16), num);
        // v5.4: la cifra corre hasta el valor nuevo y sale un «+N» / «−N» que sube y se desvanece
        if (bump) {
          DK.util.countTo(num, old, v, 650);
          const d = v - old;
          el.append(h('span', { class: 'hud-delta ' + (d > 0 ? 'up' : 'down') }, (d > 0 ? '+' : '−') + Math.abs(d).toLocaleString(DK.i18n.lang)));
          // v5.30: al terminar se quita el «+N» (y el saltito): si no, al volver a pintar el HUD con la misma píldora
          // la animación se repetía y salía otra vez el «+100» viejo (p. ej. al pulsar un objeto en la forja)
          setTimeout(() => { el.querySelectorAll('.hud-delta').forEach((x) => x.remove()); el.classList.remove('bump'); }, 1800);
        }
        els[cls] = el;
        return el;
      };
      // En expedición sólo se ve el botín (con lo que se paga en el mercader), no el monedero de casa
      resEl.replaceChildren(...[
        exp ? pill('gift', exp.loot.coins, DK.t('exp.lootCoinsTip'), 'coins loot') : pill('coin', DK.wallet.get(), DK.t('hub.coins'), 'coins'),
        pill('emblem', DK.camp.emblems(), DK.t('emblem.title'), 'emblems'),
      ].filter(Boolean));
    },

    /**
     * Opciones de navegación según el modo. Durante una expedición sólo
     * se ven las marcadas con `expedition: true` (o 'only': sólo entonces).
     */
    navItems() {
      const inExp = !!(DK.store.state && DK.expedition && DK.expedition.active());
      return DK.menus.items('nav').filter((it) => (inExp ? !!it.expedition : it.expedition !== 'only'));
    },

    /**
     * Barra de accesos (abajo, como la barra de objetos de un juego). En
     * pantallas estrechas, si no caben, las fijas (`pin`) y «Más».
     */
    /** v5.24: estilo de la barra inferior (atributo data-dock en <html>): 'big' = icono grande y sólo el nombre de la
     *  sección activa · 'mix' = icono grande y texto pequeño · 'classic' = icono pequeño y texto. */
    dockStyle() { return document.documentElement.dataset.dock || 'big'; },
    dockIconSize() { return this.dockStyle() === 'classic' ? 22 : 32; },
    renderNav() {
      if (!dock || !lastEntry) return;
      const { h } = DK.ui;
      if (!this.navVisible(lastEntry.def)) { dock.replaceChildren(); this.renderHud(); return; }
      const active = lastEntry.def.section || lastEntry.entry.id;
      // v4.62: las que llevan dock:false no salen en la barra (Entrenamiento: se entra por el muñeco del campamento)
      const items = this.navItems().filter((it) => it.id !== 'profile' && it.dock !== false);
      const go = (it) => { DK.audio.sfx('select'); if (it.action) it.action(); else DK.router.reset(it.screen, typeof it.params === 'function' ? it.params() : it.params || {}); };
      const make = (it) => {
        const badge = it.badge ? it.badge() : '';
        const b = h('button', { class: 'dock-slot' + (active === it.id ? ' active' : '') + (it.id === 'battle' || it.id === 'expmap' ? ' main' : ''), type: 'button', 'aria-current': active === it.id ? 'page' : null, tip: val(it.label) },
          h('span', { class: 'dock-icon' }, DK.icon(it.icon, DK.app.dockIconSize()), badge ? h('span', { class: 'nav-dot' }, badge) : null),
          h('span', { class: 'dock-label' }, val(it.label)));
        b.addEventListener('click', () => go(it));
        return b;
      };
      const narrow = window.innerWidth <= 600;
      const pinned = (!narrow || items.length <= 5 ? items : items.filter((it) => it.pin)).slice();
      const rest = items.filter((it) => !pinned.includes(it));
      // v4.54: el botón principal (Batalla / Mapa) siempre en el centro de la barra
      const mainAt = pinned.findIndex((it) => it.id === 'battle' || it.id === 'expmap');
      if (mainAt >= 0) {
        const total = pinned.length + (rest.length ? 1 : 0), mid = Math.min(Math.floor(total / 2), pinned.length - 1);
        const [m] = pinned.splice(mainAt, 1); pinned.splice(mid, 0, m);
      }
      const slots = pinned.map(make);
      if (rest.length) {
        const badges = rest.map((it) => (it.badge ? it.badge() : '')).filter(Boolean);
        const num = badges.reduce((a, b) => a + (parseInt(b, 10) || 0), 0);
        const more = h('button', { class: 'dock-slot dock-more' + (rest.some((it) => it.id === active) ? ' active' : ''), type: 'button', 'aria-haspopup': 'dialog' },
          h('span', { class: 'dock-icon' }, DK.icon('grid', 22), badges.length ? h('span', { class: 'nav-dot' }, num ? String(num) : '!') : null),
          h('span', { class: 'dock-label' }, DK.t('nav.more')));
        more.addEventListener('click', () => { DK.audio.sfx('select'); this.openMore(rest, active); });
        slots.push(more);
      }
      dock.replaceChildren(h('div', { class: 'dock-bar' }, slots));
      this.renderHud();
    },

    /** Hoja «Más» del móvil: el resto de secciones en botones grandes. */
    openMore(rest, active) {
      const { h } = DK.ui;
      return DK.ui.drawer({ id: 'navMore', title: DK.t('nav.more'), icon: 'grid', cls: 'more-sheet', content: (close) => h('div', { class: 'more-grid' }, rest.map((it) => {
        const badge = it.badge ? it.badge() : '';
        return h('button', { class: 'more-item' + (active === it.id ? ' active' : ''), type: 'button',
          onClick: () => { close(); DK.audio.sfx('select'); if (it.action) it.action(); else DK.router.reset(it.screen, typeof it.params === 'function' ? it.params() : it.params || {}); } },
          h('span', { class: 'more-icon' }, DK.icon(it.icon, 24), badge ? h('span', { class: 'nav-dot' }, badge) : null),
          h('span', { class: 'more-label' }, val(it.label)));
      })) });
    },

    /**
     * Menú de pausa (botón Menú o Esc cuando no hay a dónde volver):
     * perfil, buscar, ayuda, ajustes, tema, instalar y guardar y salir.
     */
    openMenu() {
      const { h, btn } = DK.ui;
      if (document.querySelector('.pause-menu')) return null;
      const dark = DK.settings.theme() === 'dark';
      const st = DK.store.state;
      const items = [
        st ? { icon: 'user', label: DK.t('nav.profile'), run: () => DK.router.reset('profile') } : null,
        st && DK.online && DK.online.enabled() && DK.views.leaderboard ? { icon: 'trophy', label: DK.t('online.boardsBtn'), run: () => DK.views.leaderboard() } : null,
        { icon: 'search', label: DK.t('top.search'), hotkey: 'Ctrl K', run: () => DK.palette.open() },
        { icon: 'help', label: DK.t('top.help'), hotkey: '?', run: () => DK.help.open() },
        { icon: 'settings', label: DK.t('top.settings'), run: () => DK.settingsPanel.open() },
        { icon: dark ? 'sun' : 'moon', label: dark ? DK.t('top.light') : DK.t('top.dark'), run: () => this.toggleTheme() },
        this.canInstall() ? { icon: 'download', label: DK.t('settings.install'), run: () => this.install() } : null,
        st ? { icon: 'exit', label: DK.t('hub.saveExit'), cls: 'pause-exit', run: () => { DK.store.save(); DK.router.reset('mainMenu'); } } : null,
      ].filter(Boolean);
      const m = DK.ui.modal({ title: DK.t('pause.title'), icon: 'pause', cls: 'pause-menu', size: 'sm',
        content: (close) => h('div', { class: 'pause-list' },
          btn({ icon: 'play', label: DK.t('pause.resume'), variant: 'primary', size: 'lg', onClick: () => close() }),
          items.map((i) => btn({ icon: i.icon, label: i.label, hotkey: i.hotkey || null, variant: 'tone', size: 'lg', cls: i.cls || '', onClick: () => { close(); DK.audio.sfx('select'); i.run(); } }))) });
      DK.audio.sfx('select');
      return m;
    },

    /** Botones de la derecha del HUD: avisos y Menú. */
    renderActions() {
      const { btn, h } = DK.ui;
      // Campana de avisos (siempre visible) con el número de no leídos
      const bell = btn({ icon: 'bell', label: DK.t('notices.title'), variant: 'ghost', cls: 'topbar-bell hud-icon', tip: DK.t('notices.title'), onClick: () => DK.ui.openNotices() });
      const dot = h('span', { class: 'nav-dot bell-dot hidden' });
      bell.append(dot);
      const upd = () => { const n = DK.ui.unreadNotices(); dot.textContent = n > 9 ? '9+' : n; dot.classList.toggle('hidden', !n); };
      if (this._offBell) this._offBell();
      this._offBell = DK.on('notices:changed', upd);
      upd();
      const menu = btn({ icon: 'menu', label: DK.t('pause.menu'), variant: 'ghost', cls: 'hud-menu', tip: DK.t('pause.menuTip'), onClick: () => this.openMenu() });
      // v5.40: buzón (noticias, solicitudes, regalos, mensajes), si el juego tiene la parte en línea
      let mail = null;
      if (DK.online && DK.online.enabled() && DK.views.mailbox && DK.store.state) {
        mail = btn({ icon: 'mail', label: DK.t('online.mailTitle'), variant: 'ghost', cls: 'topbar-bell topbar-mail hud-icon', tip: DK.t('online.mailTitle'), onClick: () => DK.views.mailbox(DK.online.unread || !DK.online.ready() ? 'inbox' : 'friends') });
        const mdot = h('span', { class: 'nav-dot bell-dot hidden' }); mail.append(mdot);
        const updM = () => { const n = DK.online.unread | 0; mdot.textContent = n > 9 ? '9+' : n; mdot.classList.toggle('hidden', !n); };
        if (this._offMail) this._offMail();
        this._offMail = DK.on('online:inbox', updM); updM();
      }
      // v5.45: Comunidad (duelos y clan)
      let comm = null;
      if (mail && DK.views.community) {
        comm = btn({ icon: 'swords', label: DK.t('cm.title'), variant: 'ghost', cls: 'topbar-bell topbar-comm hud-icon', tip: DK.t('cm.tip'), onClick: () => DK.views.community(DK.online.unreadClan ? 'clan' : 'duel') });
        const cdot = h('span', { class: 'nav-dot bell-dot hidden' }); comm.append(cdot);
        const updC = () => { const n = DK.online.unreadClan | 0; cdot.textContent = n > 9 ? '9+' : n; cdot.classList.toggle('hidden', !n); };
        if (this._offComm) this._offComm();
        this._offComm = DK.on('online:clan', updC); updC();
      }
      // v5.61.4: clasificaciones a un clic (antes sólo desde Batalla, el perfil o el resumen de la expedición)
      const ranks = mail && DK.views.leaderboard ? btn({ icon: 'trophy', label: DK.t('online.boardsBtn'), variant: 'ghost', cls: 'topbar-bell topbar-ranks hud-icon', tip: DK.t('online.boardsBtn'), onClick: () => DK.views.leaderboard() }) : null;
      actionsEl.replaceChildren(...[ranks, comm, mail, bell, menu].filter(Boolean));
      if (DK.netStatus) DK.netStatus.draw(); // v5.49: marca de «sin conexión» en el buzón y la comunidad
    },

    /** Alterna tema claro/oscuro. */
    toggleTheme() { DK.settings.set('theme', DK.settings.theme() === 'dark' ? 'light' : 'dark'); },

    /** ¿Se puede ofrecer "Instalar como app"? */
    canInstall() { return !!installPrompt; },
    /** Lanza el diálogo de instalación del navegador. */
    async install() {
      if (!installPrompt) return false;
      installPrompt.prompt();
      const r = await installPrompt.userChoice;
      installPrompt = null;
      return r && r.outcome === 'accepted';
    },

    /** Salir del juego: guarda e intenta cerrar la ventana. */
    exit() {
      DK.store.save();
      window.close(); // sólo funciona si la ventana la abrió un script
      setTimeout(() => DK.router.reset('goodbye'), 120);
    },
  };

  // Atajo global de ayuda
  document.addEventListener('keydown', (e) => {
    if ((e.key === '?' || e.key === 'F1') && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && DK.help && !DK.keys.inModal()) { e.preventDefault(); DK.help.open(); }
  });
})();
