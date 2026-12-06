#!/usr/bin/env python3
"""tools/species.py — Generador de FICHAS de especies (herramienta de desarrollo).

Sólo escribe la ficha fija de cada especie en data/species.json (nombre, casa,
atributos base, ataques, pasivas, botín, evolución) y en qué zonas sale
(data/zones.json). No toca nada de lo que el juego decide al azar mientras se
juega: el aspecto de cada daskai, su nombre, sus rasgos, qué rivales salen, sus
niveles o las variaciones de atributos de cada individuo siguen saliendo
aleatorios exactamente igual.

Cada lote vive en tools/especies/<lote>.py y sólo contiene datos:
  TIPO = 'lineas'      → LINES: líneas evolutivas que salen como rivales en zonas
  TIPO = 'mini_jefes'  → C: mini zonas de cada zona y sus mini jefes

Uso:
  python3 tools/species.py                 lista los lotes y cuántas especies tiene cada uno
  python3 tools/species.py v561            añade las especies del lote que AÚN NO existan
  python3 tools/species.py v561 --rehacer  recalcula y sobrescribe las especies del lote
                                           (se pierden los retoques hechos a mano en ellas)
  python3 tools/species.py v561 --prueba   enseña lo que haría sin escribir nada
Después: node tools/data.js

Para un lote nuevo: copia tools/especies/v561.py, cambia ids, nombres y zonas, y
ejecútalo. Se comprueba que ningún id ni nombre choque con otra especie.
"""
import importlib.util, json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LOTES = os.path.join(ROOT, 'tools', 'especies')
P_SP = os.path.join(ROOT, 'data', 'species.json')
P_ZN = os.path.join(ROOT, 'data', 'zones.json')

# ── Fórmulas comunes ─────────────────────────────────────────────────────────
ROLE = {  # reparto de atributos por papel (suman 1)
  'tank': dict(hp=.24, mp=.10, atk=.13, matk=.09, def_=.20, mdef=.15, spd=.09),
  'phys': dict(hp=.19, mp=.09, atk=.22, matk=.08, def_=.14, mdef=.11, spd=.17),
  'mag':  dict(hp=.18, mp=.17, atk=.07, matk=.23, def_=.10, mdef=.15, spd=.10),
  'fast': dict(hp=.17, mp=.11, atk=.16, matk=.14, def_=.10, mdef=.10, spd=.22),
}
PAS = {'tank': ['guardia_alta', 'caparazon', 'vitalidad', 'espiritu_ferreo'], 'phys': ['furia', 'instinto', 'rompecorazas', 'mirada_fiera'],
       'mag': ['mente_arcana', 'foco_arcano', 'pozo_mana', 'niebla_arcana'], 'fast': ['pies_ligeros', 'arranque', 'adrenalina', 'equilibrio']}
PIECE = {'luz': 'polvo_brillante', 'oscuridad': 'esencia_sombria', 'agua': 'gota', 'fuego': 'brasa', 'tierra': 'piedra_runica'}
PIECE2 = {'luz': 'pluma', 'oscuridad': 'hilo', 'agua': 'coral', 'fuego': 'escama', 'tierra': 'pelaje'}
SUPPORT = {'luz': ['curacion', 'velo_aurora'], 'oscuridad': ['nana_lunar', 'telarana'], 'agua': ['aguas_curativas'], 'fuego': [], 'tierra': ['muralla', 'polvo_paralizante']}
TONICO = {'tank': 'hierro', 'phys': 'fuerza', 'mag': 'magia', 'fast': 'viento'}


def base_stats(T, role):
    b = {k.rstrip('_'): max(6, round(T * f)) for k, f in ROLE[role].items()}
    b['hp'] = max(b['hp'], 40)
    return b


def learnset(MV, house, role, lmax, npick=5):
    by_house = {}
    for mid, m in MV.items(): by_house.setdefault(m.get('house', '-'), []).append(mid)
    hm = sorted([m for m in by_house.get(house, []) if MV[m].get('power')], key=lambda m: MV[m]['power'])
    phys = role in ('phys', 'tank')
    pick = sorted(sorted(hm, key=lambda m: (0 if (MV[m].get('kind') == 'fisico') == phys else 1, MV[m]['power']))[:npick], key=lambda m: MV[m]['power'])
    sup = SUPPORT.get(house, [])[:1] + (['concentracion'] if role == 'mag' else ['coraza'] if role == 'tank' else ['agilidad'] if role == 'fast' else ['rugido'])
    neu = ['placaje', 'mordisco', 'embestida', 'golpe_feroz'] if phys or role == 'fast' else ['placaje']
    seq = [neu[0], pick[0]] + sup + pick[1:2] + neu[1:3] + pick[2:] + neu[3:]
    seq = [m for i, m in enumerate(seq) if m in MV and m not in seq[:i]]
    lv = [1, 1] + [max(2, round(2 + (lmax - 2) * i / max(1, len(seq) - 2))) for i in range(1, len(seq) - 1)]
    return [[lv[i], m] for i, m in enumerate(seq)]


# ── Tipos de lote ────────────────────────────────────────────────────────────
def build_lineas(L, SP, ZN, MV):
    """Devuelve ({id: ficha}, {zona: [[id, peso], …]})."""
    out, zonas = {}, {}
    for house, role, line, zones in L.LINES:
        for i, (sid, name, T, evo, sprite, desc) in enumerate(line):
            o = {'name': name}
            if i == 0: o['house'] = house
            else: o['from'] = line[i - 1][0]
            o.update({'base': base_stats(T, role), 'exp': round(26 + T * 0.3),
                      'drops': [[PIECE[house], 0.45], [PIECE2[house], 0.3], ['pocion' if T < 180 else 'superpocion', 0.15]] + ([['tonico_exp', 0.04]] if i else []),
                      'passives': PAS[role][:3] if i == 0 else PAS[role][1:4], 'desc': desc,
                      'learn': learnset(MV, house, role, min(100, (evo or 60) + 25)), 'sprite': sprite})
            if evo: o['evolves'] = {'to': line[i + 1][0], 'level': evo}
            out[sid] = o
        for z, ws in zones.items():
            assert z in ZN, 'zona desconocida: ' + z
            zonas.setdefault(z, []).extend([[line[i][0], w] for i, w in enumerate(ws) if w])
    return out, zonas


def build_mini_jefes(L, SP, ZN, MV, skip=()):
    """Devuelve ({id: ficha}, {zona: lista 'subs'})."""
    def total(k): return sum(SP[k]['base'].values())
    out, subs_by_zone = {}, {}
    for zid, subs in L.C.items():
        z = ZN[zid]; L0, L1 = z['levels']
        ts = [total(e[0]) for e in z['enemies'] if e[0] not in skip]  # sin los rivales añadidos por lotes de líneas
        lo, hi = min(ts), max(ts)
        res = []
        for i, (name, mini) in enumerate(subs):
            o = {'name': name}
            if mini:
                sid, sname, house, role, desc, sprite = mini
                T = round(lo + (hi - lo) * (0.45 + 0.13 * i) + 6)
                out[sid] = {'name': sname, 'house': house, 'base': base_stats(T, role), 'exp': round(30 + T * 0.35),
                            'drops': [[PIECE[house], 0.5], ['tonico_exp', 0.08], [L.GEAR[zid][i % 2], 0.04]],
                            'passives': PAS[role][:3], 'desc': desc, 'learn': learnset(MV, house, role, min(100, L1 + 30), 4),
                            'sprite': sprite, 'subBoss': True}
                a = L0 + (i * (L1 - L0 + 1)) // 5
                b = max(a, L0 + ((i + 1) * (L1 - L0 + 1)) // 5 - 1)
                o['boss'] = {'species': sid, 'level': b + 2, 'coins': round(z['boss']['coins'] * (0.25 + 0.1 * i)),
                             'drops': [[PIECE[house], 1], [L.GEAR[zid][i % 2], round(0.14 + 0.03 * i, 2)], ['esencia_' + L.ESS[zid], round(0.08 + 0.02 * i, 2)],
                                       ['tonico_' + TONICO[role], 0.25], ['superpocion' if L1 < 30 else 'hiperpocion', 0.5]],
                             'phases': [{'at': 0.4, 'type': 'enrage'}] if i < 2 else [{'at': 0.6, 'type': 'shield'}, {'at': 0.3, 'type': 'enrage'}] if i < 3
                             else [{'at': 0.65, 'type': 'shield'}, {'at': 0.35, 'type': 'regen'}, {'at': 0.15, 'type': 'enrage'}]}
            res.append(o)
        subs_by_zone[zid] = res
    return out, subs_by_zone


# ── Programa ─────────────────────────────────────────────────────────────────
def load(name):
    spec = importlib.util.spec_from_file_location('lote_' + name, os.path.join(LOTES, name + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def main(argv):
    lotes = sorted(f[:-3] for f in os.listdir(LOTES) if f.endswith('.py') and not f.startswith('_'))
    args = [a for a in argv if not a.startswith('--')]
    redo, dry = '--rehacer' in argv, '--prueba' in argv
    SP = json.load(open(P_SP, encoding='utf-8'))
    ZN = json.load(open(P_ZN, encoding='utf-8'))
    MV = json.load(open(os.path.join(ROOT, 'data', 'moves.json'), encoding='utf-8'))
    if not args:
        print(__doc__.split('Uso:')[0].strip().splitlines()[0])
        for n in lotes:
            L = load(n)
            ids = [s[0] for _, _, line, _ in L.LINES for s in line] if L.TIPO == 'lineas' else [m[1][0] for subs in L.C.values() for m in subs if m[1]]
            print(f'  {n:<12} {L.TIPO:<11} {len(ids):>3} especies, {sum(i in SP for i in ids)} ya en species.json')
        return
    name = args[0]
    if name not in lotes: sys.exit('No existe el lote "%s". Lotes: %s' % (name, ', '.join(lotes)))
    L = load(name)
    if L.TIPO == 'lineas': new, zonas = build_lineas(L, SP, ZN, MV)
    elif L.TIPO == 'mini_jefes':
        skip = {s[0] for n in lotes for M in [load(n)] if M.TIPO == 'lineas' for _, _, line, _ in M.LINES for s in line}
        new, zonas = build_mini_jefes(L, SP, ZN, MV, skip)
    else: sys.exit('TIPO desconocido: ' + L.TIPO)

    # Choques: un id del lote no puede ser de otra especie, ni un nombre repetirse.
    other = {k: v for k, v in SP.items() if k not in new}
    names = {v['name'].lower(): k for k, v in other.items()}
    seen = set()
    for sid, o in new.items():
        if sid in SP and bool(SP[sid].get('subBoss')) != bool(o.get('subBoss')):
            sys.exit('El id "%s" ya es de otra especie que no es de este lote.' % sid)
        n = o['name'].lower()
        assert n not in names, 'nombre repetido: %s (ya lo usa %s)' % (o['name'], names[n])
        assert n not in seen, 'nombre repetido dentro del lote: ' + o['name']
        seen.add(n)

    add = [k for k in new if k not in SP]
    upd = [k for k in new if k in SP and redo and SP[k] != new[k]]
    for k in add + upd: SP[k] = new[k]

    zch = []
    if L.TIPO == 'lineas':
        for z, items in zonas.items():
            have = {e[0] for e in ZN[z]['enemies']}
            for sid, w in items:
                if sid not in have:
                    ZN[z]['enemies'].append([sid, w]); zch.append('%s+%s' % (z, sid))
                elif redo:
                    for e in ZN[z]['enemies']:
                        if e[0] == sid and e[1] != w: e[1] = w; zch.append('%s~%s' % (z, sid))
    else:
        for z, subs in zonas.items():
            if 'subs' not in ZN[z] or (redo and ZN[z]['subs'] != subs):
                ZN[z]['subs'] = subs; zch.append(z + ':subs')

    print('Lote %s: %d nuevas, %d rehechas, %d sin tocar; zonas: %s' % (name, len(add), len(upd), len(new) - len(add) - len(upd), ', '.join(zch) or 'sin cambios'))
    if dry: print('(prueba: no se ha escrito nada)'); return
    if add or upd or zch:
        json.dump(SP, open(P_SP, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        json.dump(ZN, open(P_ZN, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        print('Escrito. Ahora: node tools/data.js')


if __name__ == '__main__':
    main(sys.argv[1:])
