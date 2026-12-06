/* =============================================================
 * data/accessories.js — v5.50: accesorios que se pueden poner a los daskai (DK.acc, systems/accessories.js).
 *
 * Cada daskai tiene 4 huecos fijos: cabeza, cara, cuello y espalda (capas, auras, mochilas…). Un accesorio
 * va siempre en su hueco. Los dibujos están en systems/looks.js (finalRaw), con el mismo id.
 *
 *   D.accessories[id] = { slot, rarity, event? }   event = festival al que pertenece (se vende en sus fechas)
 *   D.accRarity[r]    = { weight (probabilidad de salir en la tienda), color }
 *   Precios: DK.config.accShop (v5.51: monedas para los normales; emblemas + monedas para los de festival)
 *   D.accSlots        = orden de los huecos (también el orden de dibujo: lo de la cabeza queda encima)
 * ============================================================= */
(function () {
  const D = DK.data;
  D.accSlots = ['back', 'neck', 'face', 'head'];
  D.accRarity = {
    comun: { weight: 6, color: '#a8a29e' },
    raro: { weight: 3.5, color: '#60a5fa' },
    epico: { weight: 1.2, color: '#c084fc' },
    legendario: { weight: 0.4, color: '#fbbf24' },
  };
  const A = (slot, rarity, event) => (event ? { slot, rarity, event } : { slot, rarity });
  D.accessories = {
    // Cabeza
    bandana: A('head', 'comun'), beanie: A('head', 'comun'), cap: A('head', 'comun'), flower: A('head', 'comun'), flowercrown: A('head', 'comun'),
    headphones: A('head', 'raro'), goggles: A('head', 'raro'), propeller: A('head', 'raro'), pirate: A('head', 'raro'), tophat: A('head', 'raro'),
    wizard: A('head', 'raro'), hood: A('head', 'raro'), laurel: A('head', 'raro'), chef: A('head', 'raro'), bobbers: A('head', 'raro'),
    bonehelm: A('head', 'epico'), candles: A('head', 'epico'), viking: A('head', 'epico'),
    crown: A('head', 'legendario'), halo: A('head', 'legendario'),
    // v5.59: de estilo Halloween, todo el año (en la tienda normal)
    skullcap: A('head', 'raro'), batbow: A('head', 'comun'), mummywrap: A('head', 'comun'), devilhorns: A('head', 'raro'), cauldronhat: A('head', 'epico'), scarecrowhat: A('head', 'raro'),
    stitchscar: A('face', 'comun'), skullmask: A('face', 'raro'), thirdeye: A('face', 'epico'),
    bonecollar: A('neck', 'raro'), garlic: A('neck', 'comun'), pumpkinpendant: A('neck', 'comun'),
    broom: A('back', 'raro'), coffin: A('back', 'epico'), ghostpet: A('back', 'epico'),
    ghostwings: A('back', 'legendario'), bonewings: A('back', 'epico'), mothwings: A('back', 'epico'),
    // v5.60: más para todos (tienda normal)
    beret: A('head', 'comun'), partyhat: A('head', 'comun'), ninjaband: A('head', 'raro'), gradcap: A('head', 'raro'),
    starglasses: A('face', 'raro'), tie: A('neck', 'comun'),
    guitar: A('back', 'epico'), jetpack: A('back', 'epico'), balloons: A('back', 'raro'), quiver: A('back', 'raro'),
    // v5.56: exclusivos (sólo con logros de las mini zonas: nunca en la tienda)
    guardhelm: Object.assign(A('head', 'epico'), { exclusive: true }), guardmedal: Object.assign(A('neck', 'legendario'), { exclusive: true }),
    // Cara
    glasses: A('face', 'comun'), eyepatch: A('face', 'raro'), gemstone: A('face', 'epico'),
    // Cuello
    scarf: A('neck', 'comun'), bowtie: A('neck', 'comun'), collar: A('neck', 'comun'), necklace: A('neck', 'comun'), bell: A('neck', 'comun'),
    sash: A('neck', 'raro'), chain: A('neck', 'raro'),
    // Espalda y auras
    backpack: A('back', 'raro'), cape: A('back', 'raro'), lantern: A('back', 'raro'),
    mane: A('back', 'epico'), thorns: A('back', 'epico'), orbit: A('back', 'epico'), runes: A('back', 'epico'),
    aura: A('back', 'legendario'),
    // Festival de invierno (1 dic – 7 ene)
    santa: A('head', 'raro', 'invierno'), reindeer: A('head', 'raro', 'invierno'), earmuffs: A('head', 'comun', 'invierno'),
    icecrown: A('head', 'epico', 'invierno'), wscarf: A('neck', 'comun', 'invierno'), icewings: A('back', 'legendario', 'invierno'),
    // v5.58: más de invierno
    elfhat: A('head', 'raro', 'invierno'), treestar: A('head', 'epico', 'invierno'), rednose: A('face', 'comun', 'invierno'),
    xmaslights: A('neck', 'raro', 'invierno'), candycane: A('back', 'comun', 'invierno'), giftbox: A('back', 'epico', 'invierno'),
    // San Valentín (7 – 16 feb)
    heartcrown: A('head', 'raro', 'amor'), heartglasses: A('face', 'raro', 'amor'), rosemouth: A('face', 'comun', 'amor'),
    lovebow: A('neck', 'comun', 'amor'), heartballoon: A('back', 'epico', 'amor'), cupidwings: A('back', 'legendario', 'amor'),
    // Pascua (semana antes y después del domingo de Pascua)
    bunnyears: A('head', 'raro', 'pascua'), eggshell: A('head', 'comun', 'pascua'), chick: A('head', 'epico', 'pascua'),
    daisychain: A('neck', 'comun', 'pascua'), pastelbow: A('neck', 'raro', 'pascua'), easterbasket: A('back', 'epico', 'pascua'),
    // Verano (10 jul – 20 ago)
    strawhat: A('head', 'comun', 'verano'), sunglasses: A('face', 'raro', 'verano'), snorkel: A('face', 'epico', 'verano'),
    lei: A('neck', 'comun', 'verano'), floatie: A('neck', 'raro', 'verano'), surfboard: A('back', 'legendario', 'verano'),
    // Halloween (20 oct – 3 nov)
    pumpkin: A('head', 'epico', 'halloween'), witchhat: A('head', 'raro', 'halloween'), mask: A('face', 'comun', 'halloween'),
    fangs: A('face', 'raro', 'halloween'), spiderweb: A('neck', 'comun', 'halloween'), batwings: A('back', 'legendario', 'halloween'),
  };
})();
