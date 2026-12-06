/* =============================================================
 * core/icons.js — Iconos SVG de trazo (24x24).
 *
 *   DK.icon('sword', 18)                      → <span class="icon"><svg>…</svg></span>
 *   DK.registerIcon('nombre', '<path d="…"/>') → añade un icono nuevo
 * Los nombres disponibles están en el objeto `I` de abajo.
 * ============================================================= */
(function () {
  const p = (...ds) => ds.map((d) => `<path d="${d}"/>`).join('');
  const c = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;

  const I = {
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/>' + p('M3 7l9 6 9-6'), // v5.40: buzón
    pin: p('M12 17v5', 'M9 3h6l-1 6 3 3v2H7v-2l3-3z'),
    megaphone: p('M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z', 'M17 9a3 3 0 0 1 0 6', 'M19.5 6.5a7 7 0 0 1 0 11'),
    bell: p('M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9', 'M13.73 21a2 2 0 0 1-3.46 0'),
    share: c(18, 5, 3) + c(6, 12, 3) + c(18, 19, 3) + p('M8.59 13.51l6.83 3.98', 'M15.41 6.51l-6.82 3.98'),
    copy: p('M8 4h10a2 2 0 0 1 2 2v12', 'M4 8h10a2 2 0 0 1 2 2v10H6a2 2 0 0 1-2-2z'),
    image: p('M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M21 15l-5-5L5 21') + c(8.5, 8.5, 1.5),
    power: p('M18.36 6.64a9 9 0 1 1-12.73 0', 'M12 2v10'),
    exit: p('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'),
    back: p('M19 12H5', 'M12 19l-7-7 7-7'),
    next: p('M5 12h14', 'M12 5l7 7-7 7'),
    chevronDown: p('M6 9l6 6 6-6'),
    // v5.27: zarpa de oso (almohadilla, cuatro dedos y garras)
    users: '<path fill="currentColor" stroke="none" d="M4.6 16.4c0-2.9 3.3-5 7.4-5s7.4 2.1 7.4 5c0 2.6-1.7 4.6-3.8 4.6-1.5 0-2.1-.9-3.6-.9s-2.1.9-3.6.9c-2.1 0-3.8-2-3.8-4.6z"/><ellipse fill="currentColor" stroke="none" cx="3.6" cy="11.2" rx="1.9" ry="2.2"/><path fill="currentColor" stroke="none" d="M2.7 9.6L3.6 7.0L4.5 9.6z"/><ellipse fill="currentColor" stroke="none" cx="8.2" cy="7" rx="1.9" ry="2.2"/><path fill="currentColor" stroke="none" d="M7.3 5.4L8.2 2.8L9.1 5.4z"/><ellipse fill="currentColor" stroke="none" cx="15.8" cy="7" rx="1.9" ry="2.2"/><path fill="currentColor" stroke="none" d="M14.9 5.4L15.8 2.8L16.7 5.4z"/><ellipse fill="currentColor" stroke="none" cx="20.4" cy="11.2" rx="1.9" ry="2.2"/><path fill="currentColor" stroke="none" d="M19.5 9.6L20.4 7.0L21.3 9.6z"/>',
    user: c(12, 8, 4) + p('M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1'),
    bag: p('M6 9a6 6 0 0 1 12 0v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z', 'M9 9V6a3 3 0 0 1 6 0v3', 'M9 14h6'),
    book: p('M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z', 'M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5', 'M9 7h7', 'M9 11h5'),
    swords: p('M14.5 17.5L3 6V3h3l11.5 11.5', 'M13 19l6-6', 'M16 16l4 4', 'M19 21l2-2', 'M14.5 6.5L18 3h3v3l-3.5 3.5', 'M5 14l4 4', 'M7 17l-3 3', 'M3 19l2 2'),
    sword: p('M14.5 17.5L3 6V3h3l11.5 11.5', 'M13 19l6-6', 'M16 16l4 4', 'M19 21l2-2'),
    wand: p('M15 4V2', 'M15 16v-2', 'M8 9h2', 'M20 9h2', 'M17.8 11.8L19 13', 'M17.8 6.2L19 5', 'M3 21l9-9', 'M12.2 6.2L11 5'),
    shield: p('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'),
    shieldStar: p('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M12 7.5l1.3 2.7 3 .4-2.2 2.1.5 3L12 14.3l-2.6 1.4.5-3-2.2-2.1 3-.4z'),
    wind: p('M9.59 4.59A2 2 0 1 1 11 8H2', 'M12.59 19.41A2 2 0 1 0 14 16H2', 'M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2'),
    heart: p('M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z'),
    regen: p('M22 12h-4l-3 9L9 3l-3 9H2'),
    sparkle: p('M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z'),
    sparkles: p('M9.94 14.06L12 21l2.06-6.94L21 12l-6.94-2.06L12 3 9.94 9.94 3 12z', 'M19 3v4', 'M21 5h-4'),
    star: p('M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z'),
    sun: c(12, 12, 4) + p('M12 2v2', 'M12 20v2', 'M4.93 4.93l1.41 1.41', 'M17.66 17.66l1.41 1.41', 'M2 12h2', 'M20 12h2', 'M6.34 17.66l-1.41 1.41', 'M19.07 4.93l-1.41 1.41'),
    moon: p('M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'),
    flame: p('M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z'),
    droplet: p('M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z'),
    mountain: p('M8 3l4 8 5-5 5 15H2L8 3z'),
    leaf: p('M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z', 'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12'),
    flee: p('M3 12h4', 'M3 7h6', 'M3 17h6', 'M11 12h10', 'M16 7l5 5-5 5'),
    chart: p('M3 3v18h18', 'M18 17V9', 'M13 17V5', 'M8 17v-3'),
    flask: p('M9 3h6', 'M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3', 'M7 15h10'),
    gem: p('M6 3h12l4 6-10 13L2 9z', 'M11 3L8 9l4 13 4-13-3-6', 'M2 9h20'),
    // Iconos de fantasía (crafteo y reliquias)
    anvil: p('M3 7h12c0 2.6-2.2 4.2-5 4.4V14h4v4H6v-4h4v-2.6C6.2 11.2 3 9.6 3 7z', 'M15 7l6-1.5V9l-6 1', 'M5 21h12'),
    fur: p('M5 18c1-6 4-10 7-12 3 2 6 6 7 12', 'M8 18c.5-3 2-6 4-8', 'M16 18c-.5-3-2-6-4-8', 'M12 10v8'),
    scales: p('M4 8a4 4 0 0 0 8 0 4 4 0 0 0 8 0', 'M4 14a4 4 0 0 0 8 0 4 4 0 0 0 8 0', 'M8 11a4 4 0 0 0 8 0'),
    thread: p('M6 20c4-4 2-8 6-12s6-4 8-4', 'M4 16c3 0 4-2 6-2', 'M18 4l2 2'),
    coral: p('M12 21V11', 'M12 15c-3 0-5-2-5-6', 'M12 13c3 0 5-2 5-6', 'M7 9V5', 'M17 7V4', 'M8 21h8'),
    cave: p('M3 20c0-8 4-15 9-15s9 7 9 15', 'M9 20c0-4 1.3-7 3-7s3 3 3 7', 'M2 20h20'),
    shortcut: p('M4 20c4 0 4-8 8-8s4-8 8-8', 'M15 4h5v5'),
    emblem: p('M12 2l7 3v6c0 5-3 9-7 11-4-2-7-6-7-11V5z', 'M12 7l1.5 3 3.2.4-2.3 2.2.6 3.2L12 14.3l-3 1.5.6-3.2-2.3-2.2 3.2-.4z'),
    campfire: p('M12 3c2 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-3 1.5-4 .5 1.5 1.5 2 2.5 2-1-2-1-4 0-6z', 'M4 21l16-4', 'M20 21L4 17'),
    grid: p('M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'),
    dumbbell: p('M6.5 6.5v11', 'M17.5 6.5v11', 'M3.5 9v6', 'M20.5 9v6', 'M6.5 12h11'),
    hammer: p('M14.5 3.5l6 6-2.5 2.5-6-6z', 'M12 6L3.5 14.5a2 2 0 0 0 3 3L15 9'),
    amulet: p('M7 3c0 3 2 5 5 5s5-2 5-5') + c(12, 14, 6) + p('M12 10.5l2.4 3.5-2.4 3.5-2.4-3.5z'),
    chalice: p('M6 3h12v3a6 6 0 0 1-12 0z', 'M12 12v6', 'M8 21h8', 'M9 18h6'),
    rune: p('M8 2h8l3 10-7 10-7-10z', 'M12 7v9', 'M9.5 9.5l5 3', 'M14.5 9.5l-5 3'),
    dagger: p('M12 2l2.2 9-2.2 6-2.2-6z', 'M7 15h10', 'M12 17v5'),
    fang: p('M5 4h14', 'M7 4c0 7 2.5 13 5 16 2.5-3 5-9 5-16', 'M10.5 4l1.5 5 1.5-5'),
    feather: p('M20 3C11 3 5 9 5 19', 'M5 19l-2 2', 'M20 3c0 9-6 13-13 13', 'M9 12h5', 'M12 8h4'),
    pouch: p('M9 4h6l-1.5 3c3.8.8 6.5 3.8 6.5 7.5A5.5 5.5 0 0 1 14.5 20h-5A5.5 5.5 0 0 1 4 14.5C4 10.8 6.7 7.8 10.5 7z', 'M9.5 7h5', 'M12 11v5', 'M10 13h4'),
    crystal: p('M12 2l5 6-5 14-5-14z', 'M7 8h10', 'M12 2v20'),
    tome: p('M5 4a2 2 0 0 1 2-2h12v17H7a2 2 0 0 0-2 2z', 'M5 21a2 2 0 0 1 2-2h12', 'M12 6l1.5 3 3 .5-2.2 2 .6 3-2.9-1.5L9.1 14.5l.6-3-2.2-2 3-.5z'),
    // Objetos (data/items.json → icon)
    potion: p('M10 3h4', 'M10 3v4.5a6 6 0 1 0 4 0V3', 'M7 14h10'),
    potionLarge: p('M9.5 2h5', 'M10 2v4.2a7 7 0 1 0 4 0V2', 'M12 11.5v6', 'M9 14.5h6'),
    etherBottle: p('M10 2h4', 'M10 2v4l-3 3v11a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9l-3-3V2', 'M12 11.5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z'),
    pill: p('M10.5 20.5a4.95 4.95 0 0 1-7-7l6-6a4.95 4.95 0 0 1 7 7z', 'M8.5 8.5l7 7'),
    jar: p('M7 3h10v4H7z', 'M6 7h12v11a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z', 'M9 12h6'),
    elixir: p('M10 2h4', 'M10 2v4l-5 7 7 9 7-9-5-7V2', 'M7.5 13h9'),
    berry: c(8.5, 15.5, 4) + c(15.5, 14.5, 4) + p('M12 10.5c.5-3 2-5.5 5-7.5', 'M12 10.5c-1-2-3-3-5.5-3'),
    vial: p('M9 3h7', 'M14.5 3v12.5a3 3 0 0 1-6 0V3', 'M8.5 11h6'),
    claw: p('M5 21c3-4 4.5-9 3-17', 'M10.5 21.5c3-5 4.5-10 3-18', 'M16 20c3-4 4-8.5 3-14'),
    ring: c(12, 15, 6) + p('M9 6l3-3 3 3-3 3z'),
    boot: p('M6 3h7v8l5 2.5a3 3 0 0 1 2 2.8V20H6z', 'M6 16h14', 'M9 7h4'),
    pearl: c(12, 12, 7) + p('M8.8 10a3.5 3.5 0 0 1 2.7-2.4'),
    drum: p('M4 9v7c0 1.7 3.6 3 8 3s8-1.3 8-3V9', 'M4 9c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3', 'M15 2l-2 6', 'M20 3l-4 5', 'M8 12v7', 'M16 12v7'),
    prism: p('M12 3l8 16H4z', 'M12 3l-2 16', 'M21 9l2-1', 'M21.5 13H24'),
    armor: p('M7 3l5 2 5-2 4 3-2 5v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8L3 6z', 'M12 5v16', 'M8 11h8'),
    cloak: p('M8 3h8l1 3 3 15H4L7 6z', 'M10 3l2 4 2-4', 'M12 7v14'),
    earring: c(12, 4, 2) + p('M12 6v3', 'M12 9l4.5 6-4.5 6-4.5-6z'),
    brazier: p('M4 12h16l-2 5H6z', 'M9 17l-2 4', 'M15 17l2 4', 'M12 2c2 2 3.2 3.8 3.2 5.5a3.2 3.2 0 0 1-6.4 0c0-1.3.8-2.4 1.5-3.3.4 1 .9 1.6 1.7 1.8z'),
    sprout: p('M12 21v-9', 'M12 12c0-4 3-7 8-7 0 4-3 7-8 7', 'M12 14c0-3-2-5.5-6.5-5.5 0 3.5 2.5 5.5 6.5 5.5'),
    carapace: p('M12 3l7.5 4.5v8L12 21l-7.5-5.5v-8z', 'M12 8.5l3 2v3.5l-3 2-3-2v-3.5z', 'M12 3v5.5', 'M19.5 7.5l-4.5 3', 'M4.5 7.5l4.5 3', 'M15 14l4.5 1.5', 'M9 14l-4.5 1.5', 'M12 16v5'),
    dust: c(6, 8, 1.2) + c(12.5, 4.5, 1.2) + c(18, 9, 1.2) + c(9.5, 13.5, 1.2) + c(15.5, 15, 1.2) + c(6.5, 19, 1.2) + c(17.5, 20, 1.2) + p('M12 18.5v.01', 'M3.5 13.5v.01', 'M20.5 14v.01'),
    starTear: p('M12 2.5l1.8 3.6 4 .6-2.9 2.8.7 4L12 11.6l-3.6 1.9.7-4-2.9-2.8 4-.6z', 'M12 15.5c1.2 1.6 1.8 2.6 1.8 3.4a1.8 1.8 0 0 1-3.6 0c0-.8.6-1.8 1.8-3.4z'),
    shell: p('M4 16c0-6 3.6-11 8-11s8 5 8 11z', 'M12 5v11', 'M8 7l2 9', 'M16 7l-2 9', 'M3 16h18l-2 3H5z'),
    cube: p('M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z', 'M3.27 6.96L12 12.01l8.73-5.05', 'M12 22.08V12'),
    merge: p('M8 3l4 4 4-4', 'M12 7v6', 'M5 21l7-8 7 8', 'M3 21h18'),
    undo: p('M3 7v6h6', 'M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13'),
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/>' + p('M7 11V7a5 5 0 0 1 10 0v4'),
    check: p('M20 6L9 17l-5-5'),
    x: p('M18 6L6 18', 'M6 6l12 12'),
    map: p('M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z', 'M8 2v16', 'M16 6v16'),
    bed: p('M2 4v16', 'M2 8h18a2 2 0 0 1 2 2v10', 'M2 17h20', 'M6 8v9'),
    save: p('M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'),
    edit: p('M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z'),
    refresh: p('M23 4v6h-6', 'M1 20v-6h6', 'M3.51 9a9 9 0 0 1 14.85-3.36L23 10', 'M1 14l4.64 4.36A9 9 0 0 0 20.49 15'),
    home: p('M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'),
    crown: p('M2 19h20', 'M3 7l5 5 4-7 4 7 5-5-2 10H5z'),
    helmet: p('M4 15a8 8 0 0 1 16 0v4h-5.5v-4.5h-5V19H4z', 'M12 7V3', 'M9.5 3.5h5'),
    // v4.79: yelmo de caballero (Crafteo): cúpula, visera con rendija, nasal y cimera
    // v4.82: runa de forja (gema hexagonal con runa y chispas) para Crafteo
    forgeRune: p('M12 2.6l8 4.6v9.6l-8 4.6-8-4.6V7.2z', 'M12 7.4v9.4', 'M8.7 10.7L12 7.4l3.3 3.3', 'M9.6 13.6L12 11.2l2.4 2.4'),
    helm: p('M5.5 21v-8.5a6.5 6.5 0 0 1 13 0V21z', 'M5.5 13.5h13', 'M8 16.5h3', 'M13 16.5h3', 'M12 13.5V21', 'M12 6V3.2', 'M12 3.2c1.6-.9 3.6-.6 4.8.6'),
    boots: p('M7 3h6v8l5.5 2.5A2.5 2.5 0 0 1 20 16v3H6.5L7 3z', 'M6.6 15.5H20', 'M7 7h6'),
    staff: p('M7 21L17 7', 'M17 7a3 3 0 1 0-1.2-4.8', 'M15.5 2.5l3 3', 'M5.5 18.5l2 2'),
    plus: p('M12 5v14', 'M5 12h14'),
    minus: p('M5 12h14'),
    info: c(12, 12, 10) + p('M12 16v-4', 'M12 8h.01'),
    question: c(12, 12, 10) + p('M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01'),
    orb: c(12, 12, 9) + p('M3 12h6', 'M15 12h6') + c(12, 12, 3),
    trophy: p('M6 9H4.5a2.5 2.5 0 0 1 0-5H6', 'M18 9h1.5a2.5 2.5 0 0 0 0-5H18', 'M4 22h16', 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22', 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22', 'M18 2H6v7a6 6 0 0 0 12 0V2z'),
    target: c(12, 12, 10) + c(12, 12, 6) + c(12, 12, 2),
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/>' + p('M12 8v13', 'M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7', 'M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5'),
    list: p('M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'),
    eye: p('M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z') + c(12, 12, 3),
    swap: p('M16 3l4 4-4 4', 'M20 7H4', 'M8 21l-4-4 4-4', 'M4 17h16'),
    skull: p('M9 12h.01', 'M15 12h.01', 'M10 17h4', 'M12 3a8 8 0 0 0-5 14.2V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2.8A8 8 0 0 0 12 3z'),
    // Aspecto de los daskai (v4.47): tamaño, patas, boca y rasgos
    maximize: p('M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7'),
    footprints: p('M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0Z', 'M20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0Z', 'M16 17h4', 'M4 13h4'),
    smile: p('M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z', 'M8 14s1.5 2 4 2 4-2 4-2', 'M9 9h.01', 'M15 9h.01'),
    dna: p('M2 15c6.7-6 13.3 0 20-6', 'M9 22c1.8-2 2.5-4 2.8-6', 'M15 2c-1.8 2-2.5 4-2.8 6', 'M17 6l-2.5-2.5', 'M14 8l-1-1', 'M7 18l2.5 2.5', 'M10 16l1.5 1.5', 'M6.5 12.5l1 1', 'M16.5 10.5l1 1'),
    // Crafteo (v4.44): engranaje grueso de 10 dientes con una gema en el centro (no se confunde con «Ajustes»)
    craftCog: p('M10.55 3.52L10.65 1.29L13.35 1.29L13.45 3.52A8.6 8.6 0 0 1 15.81 4.29L17.2 2.54L19.39 4.13L18.16 6A8.6 8.6 0 0 1 19.61 8L21.77 7.4L22.61 9.98L20.51 10.76A8.6 8.6 0 0 1 20.51 13.24L22.61 14.02L21.77 16.6L19.61 16A8.6 8.6 0 0 1 18.16 18L19.39 19.87L17.2 21.46L15.81 19.71A8.6 8.6 0 0 1 13.45 20.48L13.35 22.71L10.65 22.71L10.55 20.48A8.6 8.6 0 0 1 8.19 19.71L6.8 21.46L4.61 19.87L5.84 18A8.6 8.6 0 0 1 4.39 16L2.23 16.6L1.39 14.02L3.49 13.24A8.6 8.6 0 0 1 3.49 10.76L1.39 9.98L2.23 7.4L4.39 8A8.6 8.6 0 0 1 5.84 6L4.61 4.13L6.8 2.54L8.19 4.29A8.6 8.6 0 0 1 10.55 3.52z', 'M7.6 10.3l1.9-2.8h5l1.9 2.8-4.4 6.2z', 'M7.6 10.3h8.8'),
    // Ordenar (flechas arriba/abajo)
    sortArrows: p('M7 4v16', 'M3 8l4-4 4 4', 'M17 20V4', 'M13 16l4 4 4-4'),
    // Calavera con cuernos (modo Pesadilla)
    demon: p('M9 13h.01', 'M15 13h.01', 'M10 18h4', 'M12 5a7.5 7.5 0 0 0-4.7 13.3V21h9.4v-2.7A7.5 7.5 0 0 0 12 5z', 'M7.5 7.5C5 6.5 3.5 4.5 3.5 2c2 1 3.6 1.6 5.2 3', 'M16.5 7.5c2.5-1 4-3 4-5.5-2 1-3.6 1.6-5.2 3'),
    poison: p('M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z', 'M9.5 13.5h.01', 'M14.5 13.5h.01', 'M10 17h4'),
    hand: p('M18 11V6a2 2 0 0 0-4 0v5', 'M14 10V4a2 2 0 0 0-4 0v6', 'M10 10.5V6a2 2 0 0 0-4 0v8', 'M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15'),
    compass: c(12, 12, 10) + '<polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="3"/>' + p('M8 8h.01', 'M16 16h.01', 'M12 12h.01', 'M16 8h.01', 'M8 16h.01'),
    arrowUp: p('M12 19V5', 'M5 12l7-7 7 7'),
    arrowDown: p('M12 5v14', 'M19 12l-7 7-7-7'),
    book2: p('M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'),
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    paw: c(11, 4, 2) + c(18, 8, 2) + c(4, 8, 2) + c(20, 16, 2) + p('M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.05Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10z'),
    settings: c(12, 12, 3) + p('M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'),
    help: c(12, 12, 10) + p('M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01'),
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>' + p('M15.54 8.46a5 5 0 0 1 0 7.07', 'M19.07 4.93a10 10 0 0 1 0 14.14'),
    volumeOff: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>' + p('M23 9l-6 6', 'M17 9l6 6'),
    music: p('M9 18V5l12-2v13') + c(6, 18, 3) + c(18, 16, 3),
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/>' + p('M6 10h.01', 'M10 10h.01', 'M14 10h.01', 'M18 10h.01', 'M7 14h10'),
    coin: c(12, 12, 9) + p('M14.5 9.5c-.4-.9-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.9 2.5 2-1 2-2.5 2c-1.1 0-2.1-.6-2.5-1.5', 'M12 6.5v1.5', 'M12 16v1.5'),
    shop: p('M3 9l1.5-5h15L21 9', 'M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z', 'M5 12v8h14v-8', 'M10 20v-5h4v5'),
    scroll: p('M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 0 0-2-2 2 2 0 0 0-2 2v3h4', 'M19 17V5a2 2 0 0 0-2-2H4', 'M10 8h6', 'M10 12h6'),
    award: c(12, 8, 6) + p('M15.48 12.89L17 22l-5-3-5 3 1.52-9.11'),
    gauge: p('M12 14l4-4', 'M3.34 19a10 10 0 1 1 17.32 0'),
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    snowflake: p('M12 2v20', 'M4.9 6l14.2 12', 'M19.1 6L4.9 18', 'M9.5 3.5L12 6l2.5-2.5', 'M9.5 20.5L12 18l2.5 2.5', 'M3 9.5l3.4.9-.9 3.4', 'M21 14.5l-3.4-.9.9-3.4'), // v5.4
    eyeOff: p('M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94', 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19', 'M14.12 14.12a3 3 0 1 1-4.24-4.24', 'M1 1l22 22'), // v5.4
    repeat: p('M17 1l4 4-4 4', 'M3 11V9a4 4 0 0 1 4-4h14', 'M7 23l-4-4 4-4', 'M21 13v2a4 4 0 0 1-4 4H3'),
    download: p('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'),
    upload: p('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'),
    folder: p('M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'),
    trash: p('M3 6h18', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6', 'M10 11v6', 'M14 11v6', 'M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2'),
    tag: p('M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z', 'M7 7h.01'),
    scale: p('M12 3v18', 'M5 7h14', 'M5 7l-3 7a4 4 0 0 0 6 0z', 'M19 7l-3 7a4 4 0 0 0 6 0z', 'M8 21h8'),
    search: c(11, 11, 8) + p('M21 21l-4.35-4.35'),
    grip: c(9, 6, 1) + c(15, 6, 1) + c(9, 12, 1) + c(15, 12, 1) + c(9, 18, 1) + c(15, 18, 1),
    // v5.52: huecos de los accesorios
    slotHead: p('M7 15V6.5A1.5 1.5 0 0 1 8.5 5h7A1.5 1.5 0 0 1 17 6.5V15', 'M3 15.5c0 1 1 1.5 2 1.5h14c1 0 2-.5 2-1.5', 'M7 11.5h10'),
    slotFace: c(7, 12.5, 3.2) + c(17, 12.5, 3.2) + p('M10.2 12h3.6', 'M3.8 12 2 10.5', 'M20.2 12 22 10.5'),
    slotNeck: p('M12 11 5 7.5v9z', 'M12 11l7-3.5v9z') + c(12, 11, 1.8),
    slotBack: p('M8.5 4h7', 'M8.5 4C8 9 6 14 4 20h16c-2-6-4-11-4.5-16', 'M12 4v16'),
    hanger: p('M9.5 6.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4V11', 'M12 11l-8.6 5.2A1.6 1.6 0 0 0 4.2 19h15.6a1.6 1.6 0 0 0 .8-2.8L12 11'), // v5.51: accesorios (percha)
    cloudOff: p('M2 2l20 20', 'M5.78 5.78A6.5 6.5 0 0 0 6.5 18H17', 'M21.6 16.2A4.5 4.5 0 0 0 17.5 10h-1A7 7 0 0 0 9.4 4.6'), // v5.49: sin conexión
    globe: c(12, 12, 10) + p('M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'),
    contrast: c(12, 12, 10) + p('M12 2v20', 'M12 2a10 10 0 0 1 0 20z'),
    type: p('M4 7V4h16v3', 'M9 20h6', 'M12 4v16'),
    flag: p('M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z', 'M4 22v-7'),
    menu: p('M3 12h18', 'M3 6h18', 'M3 18h18'),
    clock: c(12, 12, 10) + p('M12 6v6l4 2'),
    pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/>' + p('M12 18h.01'),
    alert: p('M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z', 'M12 9v4', 'M12 17h.01'),
    checkCircle: c(12, 12, 10) + p('M9 12l2 2 4-4'),
    expand: p('M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7'),
    vibrate: '<rect x="7" y="4" width="10" height="16" rx="1"/>' + p('M3 8v8', 'M21 8v8'),
    evolve: p('M12 2v6', 'M12 22v-6', 'M4.93 4.93l4.24 4.24', 'M14.83 14.83l4.24 4.24', 'M2 12h6', 'M22 12h-6') + c(12, 12, 3),
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/>' + p('M2 17l10 5 10-5', 'M2 12l10 5 10-5'),
    skip: '<polygon points="5 4 15 12 5 20 5 4"/>' + p('M19 5v14'),
    accessibility: c(12, 4, 2) + p('M4 8l8 2 8-2', 'M12 10v5', 'M8 22l4-7 4 7'),
  };

  DK.icons = I;
  DK.registerIcon = (name, markup) => { I[name] = markup; };

  /**
   * Crea un icono.
   * @param {string} name  nombre del icono
   * @param {number} size  tamaño en px
   * @param {string} cls   clases extra
   * @returns {HTMLSpanElement}
   */
  /**
   * v5.22: muchos iconos vienen de js/data/gen/iconsPx.js (dataset de pixel art, CC0):
   *   · con el ajuste «Pixel art» → icono de 16 px en tonos, pintado con el color del texto (máscara icons/ui-px.png)
   *   · estilo limpio → su silueta suave (relleno, con los trazos interiores tallados)
   * Los que no están en iconsPx siguen siendo de trazo (objeto I de arriba).
   */
  const pixelOn = () => !(DK.settings && DK.settings.get && DK.settings.get('pixelArt') === false);
  DK.icon = function (name, size = 20, cls = '') {
    const span = document.createElement('span');
    span.className = 'icon ' + cls;
    // v5.24: los iconos del dataset sólo a partir de 28 px; en pequeño se leen mejor los de trazo de siempre
    const A = DK.iconsPx, k = A && size >= DK.icon.BIG ? A.ids[name] : undefined;
    if (k !== undefined) {
      if (pixelOn()) {
        if (!A._css) { A._css = 1; document.documentElement.style.setProperty('--ipx-img', `url("${A.src}")`); } // una vez
        const col = k % A.cols, row = Math.floor(k / A.cols), m = document.createElement('i');
        m.className = 'ipx'; m.setAttribute('aria-hidden', 'true');
        // nítido: el dibujo usa un múltiplo exacto de 16 px, centrado en el hueco del tamaño pedido
        const d = size < 24 ? 16 : size < 40 ? 32 : Math.round(size / 16) * 16;
        span.style.width = span.style.height = size + 'px';
        m.style.width = m.style.height = d + 'px';
        m.style.setProperty('--ipx-pos', `${A.cols > 1 ? (col / (A.cols - 1)) * 100 : 0}% ${A.rows > 1 ? (row / (A.rows - 1)) * 100 : 0}%`);
        m.style.setProperty('--ipx-size', `${A.cols * 100}% ${A.rows * 100}%`);
        span.classList.add('icon-px'); span.append(m);
        return span;
      }
      if (A.glyphs[name]) { span.classList.add('icon-gl'); span.innerHTML = DK.icon.svg(name, size); return span; }
    }
    span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || I.question}</svg>`;
    return span;
  };
  DK.icon.BIG = 28;
  /** SVG (texto) de un icono para pintarlo fuera de la página (p. ej. la tarjeta de compartir): silueta si la hay. */
  DK.icon.svg = (name, size = 24) => {
    const g = DK.iconsPx && DK.iconsPx.glyphs[name];
    return g ? `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${g}"/></svg>`
      : `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || I.question}</svg>`;
  };
  /** Trazos SVG de un icono (para dibujarlo dentro de otro SVG, p. ej. los iconos de objeto). */
  DK.icon.raw = (name) => I[name] || I.question;
})();
