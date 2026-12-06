/* =============================================================
 * systems/names.js — Nombre propio de cada daskai (DK.names, v4.54).
 *
 * Cada daskai nace con un nombre suyo, sacado de su aspecto
 * (systems/looks.js) con sílabas que encajan entre sí:
 *
 *   [inicio de su CASA] + [sílaba de un RASGO llamativo] + [final de su CUERPO]
 *      Lu (luz)        +   ste (ojos de estrella)       +   bo (cuerpo redondo)  → «Lustebo»
 *
 *   · El rasgo se elige entre ojos, orejas, marca, boca y pelo; los raros
 *     ganan casi siempre (y siempre salen). Los corrientes, sólo a veces.
 *   · El tamaño cambia el final: pequeñito → «-ín», enorme → «-ón».
 *   · Es estable: sale de la semilla del aspecto, no cambia al evolucionar,
 *     y se guarda en d.gname la primera vez.
 *   · El apodo (d.nickname) manda sobre él; los jefes y los daskai sin
 *     aspecto usan el nombre de su especie.
 *
 * DK.names.of(d) → nombre propio o null · DK.names.make(ind) → nombre de un aspecto.
 * ============================================================= */
(function () {
  const D = DK.data;

  // Sílabas de inicio de cada casa (acaban en vocal)
  const HOUSE = {
    // v5.30: el doble de sílabas por casa (más nombres distintos)
    luz: ['Lu', 'So', 'Au', 'Cla', 'Fe', 'Bri', 'Ce', 'Ra', 'Seli', 'Albi', 'Iri', 'Dora', 'Lumi', 'Ste', 'Ala', 'Aure', 'Bea', 'Che', 'Ele', 'Fula', 'Gla', 'Ilu', 'Ori', 'Zefi'],
    oscuridad: ['No', 'Ve', 'Ny', 'Mo', 'Za', 'Gri', 'Ume', 'Sa', 'Noxi', 'Mala', 'Escu', 'Vela', 'Mor', 'Lili', 'Tene', 'Abi', 'Cu', 'Dre', 'Grima', 'Haze', 'Ka', 'Luto', 'Ske', 'Vanta'],
    fuego: ['Py', 'Bra', 'Fla', 'Ca', 'Ru', 'Vo', 'Che', 'Ti', 'Igna', 'Cha', 'Ascu', 'Pyra', 'Ar', 'Bla', 'Cine', 'Ego', 'Fogo', 'Hel', 'Ki', 'Mag', 'Scor', 'Sul', 'Tizo', 'Vulca'],
    agua: ['Ma', 'Ne', 'Co', 'Hi', 'Bu', 'Na', 'Ri', 'Oa', 'Mare', 'Ondi', 'Peli', 'Aqua', 'Ba', 'Cora', 'Del', 'Espu', 'Gla', 'Lagu', 'Mizu', 'Nau', 'Perla', 'Sire', 'Ti', 'Yaku'],
    tierra: ['Te', 'Ro', 'Gle', 'Mu', 'Ba', 'Tu', 'Gra', 'Bo', 'Gea', 'Rupi', 'Musgo', 'Tro', 'Ar', 'Bru', 'Ce', 'Fo', 'Gru', 'Hu', 'Li', 'Pe', 'Rai', 'Sau', 'Tal', 'Ver'],
  };
  // v4.62: prefijos que a veces van delante (por un rasgo de carácter) y sufijos que a veces cierran el nombre
  const PREFIX = { arms: { pincer: 'Kra', long: 'Lan', noodle: 'Fi', mitten: 'Pom', stubby: 'Pi', tentacle: 'Pul', leaf: 'Ho', wingarm: 'Ala', talon: 'Gar', crystal: 'Cris' }, final: { cape: 'Sir', flowercrown: 'Flor', goggles: 'Avi', collar: 'Bru', bandana: 'Ban', crown: 'Rey', halo: 'Sa', tophat: 'Don', wizard: 'Mago', headphones: 'Dj', beanie: 'Go', hood: 'Fray', bonehelm: 'Osa', candles: 'Cirio', lantern: 'Fa', eyepatch: 'Tuer', laurel: 'Lau', pirate: 'Bar', chain: 'Gol', sash: 'Ca' } };
  const SUFFIX = { luz: ['el', 'ia', 'ino', 'iel', 'ara', 'eo'], oscuridad: ['ix', 'os', 'ra', 'oth', 'ael', 'ul'], fuego: ['ax', 'or', 'ito', 'ar', 'eon', 'us'], agua: ['ina', 'eo', 'is', 'ela', 'ún', 'ea'], tierra: ['ok', 'ur', 'ote', 'arn', 'ul', 'ón'] };
  // v5.30: a veces (pocas) sale un nombre «de leyenda» de su casa en vez del compuesto
  const WHOLE = {
    luz: ['Alba', 'Aurelio', 'Candela', 'Celeste', 'Destello', 'Estrella', 'Faro', 'Fulgor', 'Lucero', 'Nimbo', 'Oriel', 'Solano', 'Vela', 'Zafiro', 'Albor', 'Brillo'],
    oscuridad: ['Abismo', 'Azrael', 'Belcebú', 'Ceniza', 'Cuervo', 'Eclipse', 'Grimorio', 'Lamento', 'Lilith', 'Mortaja', 'Nocturno', 'Penumbra', 'Réquiem', 'Sombra', 'Umbra', 'Vigilia'],
    fuego: ['Ascua', 'Azufre', 'Brasa', 'Centella', 'Chispa', 'Fénix', 'Fragua', 'Hoguera', 'Ígneo', 'Lava', 'Magma', 'Pira', 'Rescoldo', 'Tizón', 'Volcán', 'Yesca'],
    agua: ['Abisal', 'Bruma', 'Coral', 'Delta', 'Espuma', 'Galerna', 'Marea', 'Náyade', 'Oleaje', 'Perla', 'Rocío', 'Sirena', 'Tifón', 'Ondina', 'Glaciar', 'Nácar'],
    tierra: ['Basalto', 'Bosque', 'Cantil', 'Cuarzo', 'Encina', 'Granito', 'Helecho', 'Liquen', 'Menhir', 'Obsidiana', 'Roble', 'Sílex', 'Tótem', 'Musgo', 'Raíz', 'Terrón'],
  };
  // v5.58: más sílabas y nombres «de leyenda» (sólo para los aspectos nuevos: los nombres de antes no cambian)
  const HOUSE2 = {
    luz: ['Ama', 'Bel', 'Cira', 'Fosfo', 'Halo', 'Iva', 'Navi', 'Prisma', 'Sela', 'Vela'],
    oscuridad: ['Bru', 'Corvi', 'Erebo', 'Fanta', 'Morga', 'Nebu', 'Ravi', 'Sombri', 'Tarta', 'Zor'],
    fuego: ['Ardi', 'Bengo', 'Calo', 'Faro', 'Flami', 'Igni', 'Lumbre', 'Pimi', 'Soca', 'Tosta'],
    agua: ['Algo', 'Brisa', 'Calo', 'Dina', 'Escar', 'Lluvi', 'Neva', 'Oleo', 'Rema', 'Tidi'],
    tierra: ['Bello', 'Coli', 'Dune', 'Ferro', 'Gemi', 'Hongo', 'Moro', 'Pino', 'Seto', 'Zarza'],
  };
  const WHOLE2 = {
    luz: ['Belén', 'Copito', 'Escarcha', 'Estelar', 'Fulgencio', 'Guirnalda', 'Lucía', 'Nevado', 'Oropel', 'Turrón'],
    oscuridad: ['Azabache', 'Carbón', 'Krampus', 'Medianoche', 'Murciélago', 'Nicto', 'Ónix', 'Pesadilla', 'Ruina', 'Tiniebla'],
    fuego: ['Bengala', 'Brasero', 'Castaña', 'Chimenea', 'Hornilla', 'Mecha', 'Pimentón', 'Polvorón', 'Rubí', 'Vela'],
    agua: ['Aguanieve', 'Carámbano', 'Cristal', 'Granizo', 'Iceberg', 'Lluvia', 'Nevisca', 'Riachuelo', 'Témpano', 'Ventisca'],
    tierra: ['Abeto', 'Acebo', 'Bellota', 'Castaño', 'Jengibre', 'Muérdago', 'Piña', 'Ramillete', 'Seta', 'Trufa'],
  };
  const isNew11 = (i) => [0xad, 0xae].includes((i.seed >>> 0) & 0xff); // (v5.60: y NEW12)
  // Sílaba de un rasgo (empiezan por consonante)
  const TRAIT = {
    eyes: { big: 'mi', sharp: 'ri', slit: 'si', sleepy: 'mu', happy: 'pi', glow: 'lu', dot: 'ti', angry: 'gru', star: 'ste', button: 'bo', uneven: 'tu', cyclops: 'mon', three: 'tri', visor: 'vi', spiral: 'gi', heart: 'cor', wink: 'gui', anime: 'ki', halflid: 'pa', sparkle: 'chis', crescent: 'lu', squint: 'gui', bug: 'zum', ringed: 'ri', crosseye: 'cru', teary: 'la', robot: 'tron', lashes: 'pes', diamond: 'dia', shades: 'gu', monocle: 'mon', xeyes: 'ka', blank: 'ni', bags: 'mo', compound: 'zum', ember: 'bra', galaxy: 'ga', sad: 'llo', kawaii: 'kai', target: 'dia', lashclose: 'ses', flowereye: 'flo', mooneye: 'lu', gear: 'gra', eclipse: 'clip', determined: 'fir' },
    ears: { cat: 'mi', bunny: 'co', bear: 'bo', droopy: 'do', horns: 'cor', unicorn: 'ni', antenna: 'te', crest: 'cre', sprout: 'bro', fins: 'ma', spikes: 'pu', tuft: 'pe', antlers: 'cer', ram: 'ca', mushroom: 'se', flower: 'flo', mohawk: 'cres', elf: 'le', mouse: 'ra', headwings: 've', trihorn: 'tri', lynx: 'lin', leafy: 'fo', plume: 'plu', devil: 'dia', bow: 'la', crystals: 'cris', curved: 'cur', nubs: 'nu', feelers: 'an', fan: 'aba', fox: 'zo', owl: 'bu', gills: 'bran', dish: 'pla', lop: 'ga', flameears: 'lla', shellears: 'con', horn4: 'cuer', koala: 'ko', starantenna: 'stel', jester: 'bu', icicles: 'ham' },
    mark: { star: 'sta', moon: 'lu', heart: 'co', spots: 'pin', stripes: 'ra', zigzag: 'zi', gem: 'ge', freckles: 'pe', patch: 'pa', band: 'ba', swirl: 'ri', blaze: 'fla', bolt: 'zas', chevron: 'ga', ring: 'ro', bloom: 'flo', triad: 'tri', dapple: 'mo', saddlemark: 'lo', mask: 'an', tribal: 'tri', socks: 'cal' },
    mouth: { fangs: 'dra', tusks: 'co', beak: 'pi', tongue: 'le', mustache: 'bi', sabre: 'sa', grin: 'ri', jagged: 'cra', bubble: 'bu', buck: 'ro', oh: 'lo', biggrin: 'ji', stitch: 'co', toothy: 'dien', gaptooth: 'me', drool: 'ba', whistle: 'fi', vampire: 'vam', zipper: 'zip', catmouth: 'mia', lips: 'bes', frown: 'gru', snout: 'chan', gum: 'chi', grit: 'gra', mask: 'nin', kiss: 'mua', hook: 'rap', trunk: 'trom', mandible: 'man', lick: 'lam', muzzle: 'gua', maw: 'fau', fishlips: 'pez', zigzag: 'zag', bigtongue: 'len', handlebar: 'bi', triangle: 'tri', duckbill: 'pa' },
    hair: { spiky: 'pu', curl: 'ri', beard: 'bar', ponytail: 'co', fringe: 'fle', cheektufts: 'pe', bun: 'mo', afro: 'fro', swoop: 'tu', braids: 'tren', quiff: 'co' },
  };
  // Final según la forma del cuerpo (dos opciones)
  const BODY = {
    round: ['bo', 'bi'], chubby: ['pon', 'chi'], egg: ['vo', 'vi'], bean: ['jin', 'ji'], block: ['rok', 'tok'], tall: ['ris', 'tal'],
    blob: ['gel', 'lup'], drop: ['gu', 'dro'], squat: ['tuk', 'pa'], ghost: ['mbra', 'fan'], long: ['sio', 'lio'],
    cloud: ['nim', 'fu'], pear: ['pe', 'ra'], mound: ['mon', 'du'],
    wide: ['plas', 'ancho'], tower: ['lon', 'tor'], topheavy: ['gor', 'cabo'], bubble: ['bur', 'pop'], lumpy: ['gru', 'mo'],
    saddle: ['sel', 'mon'], pill: ['pil', 'cap'], spiky: ['pin', 'riz'], acorn: ['bel', 'yo'], potato: ['pa', 'tu'],
    loaf: ['ga', 'pan'], hunch: ['gor', 'jo'], hourglass: ['re', 'lo'], peanut: ['ca', 'nu'], shield: ['es', 'cu'], pyramid: ['pi', 'ra'], hex: ['hex', 'sa'], crag: ['ro', 'ka'], tiltegg: ['lin', 'ka'], comet: ['co', 'me'], camel: ['ca', 'mel'], brute: ['bru', 'tox'],
    dino: ['rex', 'saur'], scorpion: ['cor', 'pión'], beast: ['bes', 'tar'], shellb: ['con', 'cha'], heart: ['cor', 'zón'], star5: ['tel', 'sta'], mushroom: ['seta', 'fun'], barrel: ['bar', 'ril'], kite: ['co', 'me'],
    gourd: ['ba', 'zo'], gem: ['dax', 'tis'], puff: ['fus', 'mi'], bell: ['lin', 'dan'], bulb: ['bul', 'tre'],
    snowman: ['ve', 'nie'], muffin: ['fin', 'co'], flame: ['ma', 'llo'], rhombus: ['bo', 'dia'], lantern: ['far', 'li'], // v5.58
  };
  const RARE = { eyes: ['star', 'button', 'uneven', 'cyclops', 'three', 'visor', 'spiral'], ears: ['unicorn', 'mushroom'], mouth: ['beak', 'sabre', 'bubble', 'stitch'], mark: [], hair: [] };
  const VOW = /[aeiouyáéíóú]$/i;

  const rng = (seed) => DK.looks.rng(seed); // el mismo generador que los aspectos (no cambiar: cambiaría los nombres)
  const pickOf = (arr, R) => arr[Math.floor(R() * arr.length)];

  /** Une dos trozos sin grupos de consonantes imposibles. */
  function join(a, b) {
    if (!a) return b;
    const endC = !VOW.test(a), startC = !/^[aeiouy]/i.test(b);
    if (endC && startC) {
      // n/r/l/s + una consonante y vocal se lee bien («Lin-bo», «Cor-tal»); si no, fuera la consonante
      const ok = /[nrls]$/i.test(a) && /^[^aeiouy][aeiouy]/i.test(b) && !(/n$/i.test(a) && /^[bp]/i.test(b));
      if (!ok) a = a.slice(0, -1);
      else if (/n$/i.test(a) && /^[bp]/i.test(b)) a = a.slice(0, -1) + 'm';
    }
    if (!endC && !startC) b = b.slice(1);
    return a + b;
  }
  /** Final con el tamaño: pequeñito → -ín, enorme → -ón. */
  function sized(end, size) {
    const stem = end.replace(/[aeiouy]+[^aeiouy]*$/i, '') || end.charAt(0);
    if (size < 0.86) return stem + 'ín';
    if (size > 1.15) return stem + 'ón';
    return end;
  }

  /** Nombre a partir de un aspecto (DK.looks.ind / roll). */
  function make(i) {
    if (!i) return null;
    const R = rng((i.seed >>> 0) ^ 0x6e616d65);
    const start = pickOf(isNew11(i) ? (HOUSE[i.house] || HOUSE.luz).concat(HOUSE2[i.house] || []) : (HOUSE[i.house] || HOUSE.luz), R);
    // Rasgo llamativo: los raros primero; si no, uno corriente a veces
    const cands = Object.keys(TRAIT).filter((cat) => TRAIT[cat][i[cat]]).map((cat) => ({ cat, key: i[cat], rare: RARE[cat].includes(i[cat]) }));
    const rares = cands.filter((c) => c.rare);
    const pool = rares.length ? rares : cands;
    const c = pool.length ? pool[Math.floor(R() * pool.length)] : null;
    let mid = c && (rares.length || R() < 0.55) ? TRAIT[c.cat][c.key] : '';
    const end = sized(pickOf(BODY[i.body0 || i.body] || BODY.round, R), i.size || 1);
    const s2 = (x) => x.toLowerCase().slice(0, 2);
    if (mid && (s2(end) === s2(mid) || start.toLowerCase().endsWith(s2(mid)))) mid = ''; // «Monmon», «Lulu»
    let name = join(join(start, mid), end);
    if (name.length > 9 && mid) name = join(start, end); // sin rasgo si queda demasiado largo
    // v4.62: sufijo de la casa (a veces) y prefijo por brazos o adorno (pocas veces). Azar aparte:
    // los nombres que ya salían antes no cambian por esto (y además se guardan en d.gname).
    const R2 = rng((i.seed >>> 0) ^ 0x5f3759df);
    { const R3 = rng((i.seed >>> 0) ^ 0x7a11ce55); if (R3() < (isNew11(i) ? 0.1 : 0.07)) return pickOf(isNew11(i) ? (WHOLE[i.house] || WHOLE.luz).concat(WHOLE2[i.house] || []) : (WHOLE[i.house] || WHOLE.luz), R3); }
    if (R2() < 0.22 && name.length <= 7 && !/[íó]n$/i.test(name)) { const suf = pickOf(SUFFIX[i.house] || SUFFIX.luz, R2); name = name.replace(/[aeiouyáéíóú]+$/i, '') + suf; }
    const preTable = (i.arms && PREFIX.arms[i.arms]) || (i.final && PREFIX.final[i.final]);
    if (preTable && R2() < 0.18 && name.length <= 6) name = preTable + name.charAt(0).toLowerCase() + name.slice(1);
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  }

  /** Nombre propio de un daskai (se guarda en d.gname); null si no tiene. */
  function of(d) {
    if (!d || d.boss || !D.species[d.species] || !DK.looks) return null;
    if (d.gname) return d.gname;
    const lk = DK.looks.of(d); if (!lk) return null;
    const n = make(DK.looks.ind(d.species, lk));
    if (n) d.gname = n;
    return n;
  }

  DK.names = { of, make };
})();
