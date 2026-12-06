/* =============================================================
 * components/netStatus.js — v5.49: aviso de «sin conexión con el servidor».
 *
 * Cuando el servidor del juego (Supabase) no contesta, sale una pastilla pequeña abajo a la izquierda con la
 * cuenta atrás del siguiente intento y un botón «Reintentar». Los botones del buzón y de la comunidad del HUD
 * se atenúan y llevan una nube tachada. Al volver la conexión se quita sola (y avisa una vez).
 * Lo decide DK.online (net / down / retryAt): aquí sólo se pinta.
 * ============================================================= */
(function () {
  const { h } = DK.ui;
  const t = (k, p) => DK.t(k, p);
  let pill = null, tick = 0, hidden = false;

  const show = () => !!(DK.online && DK.online.enabled() && DK.online.down && DK.store.state && !hidden);
  function hud() {
    document.querySelectorAll('.topbar-mail, .topbar-comm').forEach((b) => {
      b.classList.toggle('is-off', !!DK.online.down);
      let off = b.querySelector('.net-off');
      if (DK.online.down && !off) { off = h('span', { class: 'net-off', 'aria-hidden': 'true' }, DK.icon('cloudOff', 10)); b.append(off); }
      if (!DK.online.down && off) off.remove();
    });
  }
  function text() {
    const s = DK.online.retryIn();
    return s > 0 ? t('net.retryIn', { s: s >= 60 ? Math.ceil(s / 60) + ' min' : s + ' s' }) : t('net.trying');
  }
  function draw() {
    hud();
    if (!show()) { if (pill) { pill.remove(); pill = null; } clearInterval(tick); tick = 0; return; }
    if (!pill) {
      const msg = h('small', { class: 'net-when' });
      pill = h('div', { class: 'net-pill', role: 'status', tip: t('net.tip') },
        DK.icon('cloudOff', 15), h('div', { class: 'net-txt' }, h('b', null, t('net.down')), msg),
        h('button', { class: 'net-btn', type: 'button', onClick: async () => { msg.textContent = t('net.trying'); await DK.online.retryNow(); draw(); } }, t('net.retry')),
        h('button', { class: 'net-x', type: 'button', 'aria-label': t('common.close'), onClick: () => { hidden = true; draw(); } }, DK.icon('x', 12)));
      document.body.append(pill);
    }
    pill.querySelector('.net-when').textContent = text();
    if (!tick) tick = setInterval(() => { if (pill) pill.querySelector('.net-when').textContent = text(); }, 1000);
  }

  DK.on('online:status', ({ down }) => {
    if (!down) { if (hidden || pill) DK.ui.toast(t('net.back'), { icon: 'globe', kind: 'good', important: true }); hidden = false; }
    draw();
  });
  // Los botones del HUD se vuelven a crear al cambiar de pantalla: se marcan otra vez
  DK.on('screen:enter', () => setTimeout(hud, 0));
  DK.on('game:loaded', () => setTimeout(draw, 0));
  DK.netStatus = { draw };
})();
