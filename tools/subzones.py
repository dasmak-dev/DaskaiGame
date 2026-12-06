# v5.55: contenido de las MINI ZONAS (fase 3): nombres, mini jefes (especies nuevas) y su botín.
# Escribe las especies nuevas en data/species.json y la lista "subs" de cada zona en data/zones.json.
# Uso: python3 tools/subzones.py && node tools/data.js
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SP = json.load(open(os.path.join(ROOT, 'data', 'species.json'), encoding='utf-8'))
ZN = json.load(open(os.path.join(ROOT, 'data', 'zones.json'), encoding='utf-8'))
MV = json.load(open(os.path.join(ROOT, 'data', 'moves.json'), encoding='utf-8'))

# Reparto de atributos por papel (suman 1)
ROLE = {
  'tank':  dict(hp=.24, mp=.10, atk=.13, matk=.09, def_=.20, mdef=.15, spd=.09),
  'phys':  dict(hp=.19, mp=.09, atk=.22, matk=.08, def_=.14, mdef=.11, spd=.17),
  'mag':   dict(hp=.18, mp=.17, atk=.07, matk=.23, def_=.10, mdef=.15, spd=.10),
  'fast':  dict(hp=.17, mp=.11, atk=.16, matk=.14, def_=.10, mdef=.10, spd=.22),
}
PAS = { 'tank': ['guardia_alta', 'caparazon', 'vitalidad'], 'phys': ['furia', 'instinto', 'rompecorazas'],
        'mag': ['mente_arcana', 'foco_arcano', 'pozo_mana'], 'fast': ['pies_ligeros', 'arranque', 'adrenalina'] }
PIECE = { 'luz': 'polvo_brillante', 'oscuridad': 'esencia_sombria', 'agua': 'gota', 'fuego': 'brasa', 'tierra': 'piedra_runica' }
ESS = { 'pradera': 'tierra', 'bosque': 'oscuridad', 'costa': 'agua', 'cavernas': 'luz', 'volcan': 'fuego', 'templo': 'luz', 'pantano': 'oscuridad', 'abismo': 'agua', 'glaciar': 'agua', 'cumbre': 'fuego' }
GEAR = {  # equipo temático que puede soltar cada zona
  'pradera': ['corazon_musgo', 'pluma_ligera'], 'bosque': ['raiz_maestra', 'colmillo_umbrio'], 'costa': ['perla_marina', 'caracola_marea'],
  'cavernas': ['corazon_roca', 'cristal_vital'], 'volcan': ['anillo_brasas', 'ascua_eterna'], 'templo': ['orbe_solar', 'prisma_juicio'],
  'pantano': ['colmillo_vampiro', 'velo_mistico'], 'abismo': ['caracola_marea', 'pendiente_arcano'], 'glaciar': ['escama_dura', 'sello_equilibrio'],
  'cumbre': ['pluma_huracan', 'botas_viento'],
}
NEUTRAL_P = ['placaje', 'aranazo', 'mordisco', 'embestida', 'golpe_feroz']
SUPPORT = {'luz': ['curacion', 'velo_aurora'], 'oscuridad': ['nana_lunar', 'telarana'], 'agua': ['aguas_curativas'], 'fuego': [], 'tierra': ['muralla', 'polvo_paralizante']}

# zona → [(nombre de la mini zona, mini jefe o None para la 5.ª)]
# mini jefe: (id, nombre, casa, papel, descripción, sprite)
C = {
 'pradera': [
  ('Prado del Rocío', ('rocibrin', 'Rocibrín', 'agua', 'mag', 'Una gota de rocío con dos hojitas. Por las mañanas se esconde en cada brizna del prado.',
     dict(c1='#7dd3fc', c2='#e0f2fe', rx=22, ry=24, body='drop', ears='leaf', tail='none', eyes='big', mark='spots'))),
  ('Campo de Amapolas', ('amapolon', 'Amapolón', 'tierra', 'tank', 'Un torito con una amapola en cada cuerno. Embiste a quien pisa sus flores.',
     dict(c1='#ef4444', c2='#fecaca', rx=27, ry=24, body='round', ears='leaf', tail='leaf', eyes='sleepy', legs='quad', extra=['horn'], mark='spots'))),
  ('Colina del Viento', ('ventolin', 'Ventolín', 'luz', 'fast', 'Pájaro que se deja llevar por el viento de la colina y nunca toca el suelo.',
     dict(c1='#a7f3d0', c2='#f0fdf4', rx=22, ry=22, body='egg', ears='crest', tail='curl', eyes='big', wings=True, extra=['beak'], mark='star'))),
  ('Arboleda Vieja', ('robledo', 'Robledo', 'tierra', 'tank', 'Un tronco viejo que echó patas. Lleva siglos guardando el camino al nido.',
     dict(c1='#78350f', c2='#d6d3d1', rx=28, ry=30, body='block', ears='horns', tail='none', eyes='sleepy', legs='tall', extra=['arms'], mark='stripes'))),
  ('Nido de Hojaral', None)],
 'bosque': [
  ('Linde de Musgo', ('musgarra', 'Musgarra', 'tierra', 'phys', 'Gato montés cubierto de musgo. Sus garras dejan surcos verdes en la corteza.',
     dict(c1='#4d7c0f', c2='#d9f99d', rx=26, ry=24, ears='cat', tail='curl', eyes='sharp', legs='quad', extra=['claws', 'whiskers'], mark='stripes'))),
  ('Sendero de Setas', ('setaruga', 'Setaruga', 'oscuridad', 'tank', 'Caracol con una seta venenosa por concha. Deja un rastro de esporas brillantes.',
     dict(c1='#7c3aed', c2='#ede9fe', rx=26, ry=22, arch='shell', ears='antenna', tail='none', eyes='sleepy', mark='spots'))),
  ('Claro de Luciérnagas', ('lucernia', 'Lucernia', 'luz', 'mag', 'Polilla que reúne a todas las luciérnagas del bosque en su claro.',
     dict(c1='#facc15', c2='#fef9c3', rx=22, ry=24, body='egg', ears='antenna', tail='orb', eyes='glow', wings=True, mark='star'))),
  ('Hondonada Umbría', ('umbralamo', 'Umbrálamo', 'oscuridad', 'phys', 'Ciervo de sombra con astas de rama muerta. Sólo se le ve al anochecer.',
     dict(c1='#312e81', c2='#a5b4fc', rx=28, ry=26, body='long', ears='horns', tail='none', eyes='glow', eyeColor='#a5f3fc', legs='quad', extra=['mane'], mark='moon'))),
  ('Corazón Susurrante', None)],
 'costa': [
  ('Playa de Conchas', ('conchito', 'Conchito', 'agua', 'tank', 'Se esconde en la concha más bonita de la playa y no deja que nadie la coja.',
     dict(c1='#fda4af', c2='#fff1f2', rx=24, ry=22, arch='shell', ears='none', tail='none', eyes='big', mark='spots'))),
  ('Dunas Cálidas', ('dunagarra', 'Dunagarra', 'tierra', 'phys', 'Escorpión de arena que duerme enterrado y salta al menor ruido.',
     dict(c1='#d97706', c2='#fef3c7', rx=26, ry=22, arch='scorpion', ears='none', tail='spike', eyes='sharp', mark='stripes'))),
  ('Pozas de Marea', ('meduson', 'Medusón', 'agua', 'mag', 'Medusa que se queda atrapada en las pozas cuando baja la marea. Pica, y mucho.',
     dict(c1='#67e8f9', c2='#ecfeff', rx=24, ry=26, body='ghost', ears='antenna', tail='none', eyes='sleepy', mark='spots'))),
  ('Acantilado Salado', ('gaviotron', 'Gaviotrón', 'luz', 'fast', 'Gaviota enorme que roba lo que brille. Su nido está lleno de tesoros.',
     dict(c1='#e2e8f0', c2='#ffffff', rx=24, ry=22, body='egg', ears='crest', tail='fin', eyes='sharp', eyeColor='#f59e0b', wings=True, extra=['beak'], mark='star'))),
  ('Arrecife del Cangrejón', None)],
 'cavernas': [
  ('Boca de la Cueva', ('estalactin', 'Estalactín', 'tierra', 'tank', 'Cuelga del techo como una estalactita y cae encima de los despistados.',
     dict(c1='#57534e', c2='#d6d3d1', rx=24, ry=30, body='tall', ears='spikes', tail='spike', eyes='sharp', mark='stripes'))),
  ('Galería de Cristal', ('irisol', 'Irisol', 'luz', 'mag', 'Un cristal vivo que reparte la poca luz de la cueva en mil colores.',
     dict(c1='#c4b5fd', c2='#f5f3ff', rx=24, ry=24, body='block', ears='spikes', tail='orb', eyes='cyclops', extra=['crown'], mark='gem'))),
  ('Lago Subterráneo', ('ciegofin', 'Ciegofín', 'agua', 'fast', 'Pez de las aguas sin luz. No tiene ojos, pero nota cada onda del lago.',
     dict(c1='#94a3b8', c2='#f1f5f9', rx=28, ry=20, body='long', ears='fins', tail='fin', eyes='sleepy', legs='none', mark='spots'))),
  ('Mina Abandonada', ('picomina', 'Picomina', 'tierra', 'phys', 'Topo minero con un farol en la frente. Excava galerías nuevas cada noche.',
     dict(c1='#a16207', c2='#fde68a', rx=26, ry=24, arch='beast', ears='none', tail='none', eyes='glow', extra=['claws', 'cap'], mark='gem'))),
  ('Trono de Gemolito', None)],
 'volcan': [
  ('Faldas de Ceniza', ('ceniciento', 'Ceniciento', 'fuego', 'mag', 'Fantasma de ceniza caliente. Donde pasa, todo se queda gris.',
     dict(c1='#44403c', c2='#f97316', rx=24, ry=26, body='ghost', ears='flame', tail='flame', eyes='glow', eyeColor='#fb923c', mark='spots'))),
  ('Ríos de Lava', ('lavarrana', 'Lavarrana', 'fuego', 'phys', 'Rana que nada en la lava como si fuera agua tibia. Su lengua quema.',
     dict(c1='#ea580c', c2='#fed7aa', rx=27, ry=22, body='squat', ears='none', tail='none', eyes='big', legs='quad', mark='spots'))),
  ('Fumarolas', ('fumarolo', 'Fumarolo', 'agua', 'tank', 'Vive en el vapor de las fumarolas. Al enfadarse suelta chorros hirviendo.',
     dict(c1='#a8a29e', c2='#fafaf9', rx=26, ry=26, body='egg', ears='horns', tail='curl', eyes='sleepy', mark='stripes', extra=['arms']))),
  ('Forja Ígnea', ('yunquear', 'Yunquear', 'tierra', 'tank', 'Su espalda es un yunque. Los herreros del volcán forjaban sobre él.',
     dict(c1='#292524', c2='#fb923c', rx=30, ry=26, body='block', ears='horns', tail='spike', eyes='glow', legs='quad', extra=['arms', 'horn'], mark='stripes'))),
  ('Cráter del Ignisaurio', None)],
 'templo': [
  ('Escalinata Dorada', ('dorabel', 'Dorabel', 'luz', 'phys', 'León dorado que vigila los escalones del templo. Ruge al amanecer.',
     dict(c1='#eab308', c2='#fef9c3', rx=28, ry=26, body='long', ears='cat', tail='orb', eyes='sharp', legs='quad', extra=['mane'], mark='star'))),
  ('Patio de Estatuas', ('estatuin', 'Estatuín', 'tierra', 'tank', 'Parece una estatua más del patio… hasta que te das la vuelta.',
     dict(c1='#a8a29e', c2='#e7e5e4', rx=26, ry=28, body='block', ears='horns', tail='none', eyes='cyclops', legs='tall', mark='gem', extra=['arms']))),
  ('Biblioteca Sellada', ('pergamin', 'Pergamín', 'oscuridad', 'mag', 'Un pergamino maldito que cobró vida. Lee en voz alta conjuros prohibidos.',
     dict(c1='#d6d3d1', c2='#fafaf9', rx=22, ry=28, body='ghost', ears='antenna', tail='curl', eyes='glow', eyeColor='#a855f7', mark='moon'))),
  ('Sala del Oráculo', ('oraculux', 'Oraculux', 'luz', 'mag', 'Ve lo que vas a hacer antes de que lo pienses. Responde a todo con acertijos.',
     dict(c1='#fde047', c2='#ffffff', rx=24, ry=24, body='egg', ears='halo', tail='orb', eyes='cyclops', wings=True, mark='star'))),
  ('Altar de Aurelión', None)],
 'pantano': [
  ('Juncal Brumoso', ('juncador', 'Juncador', 'tierra', 'fast', 'Garza de juncos que pesca sin hacer ruido entre la niebla.',
     dict(c1='#65a30d', c2='#ecfccb', rx=22, ry=26, body='long', ears='crest', tail='leaf', eyes='sharp', legs='tall', extra=['beak'], mark='stripes'))),
  ('Ciénaga Negra', ('lodazor', 'Lodazor', 'oscuridad', 'phys', 'Cocodrilo de lodo negro. Sólo se le ven los ojos sobre el agua.',
     dict(c1='#3f6212', c2='#a3e635', rx=30, ry=22, arch='dino', ears='spikes', tail='spike', eyes='slit', eyeColor='#facc15', extra=['fangs'], mark='spots'))),
  ('Cementerio Hundido', ('farolanima', 'Farolánima', 'oscuridad', 'mag', 'Lleva un farol con las almas perdidas del pantano. No las suelta.',
     dict(c1='#6d28d9', c2='#ddd6fe', rx=22, ry=26, body='ghost', ears='none', tail='orb', eyes='glow', eyeColor='#4ade80', extra=['crown'], mark='moon'))),
  ('Raíces Ahogadas', ('manglaro', 'Manglaro', 'agua', 'tank', 'Árbol de manglar que camina sobre sus raíces y atrapa con ellas.',
     dict(c1='#0f766e', c2='#99f6e4', rx=28, ry=30, body='tall', ears='leaf', tail='none', eyes='sleepy', legs='tall', extra=['arms'], mark='stripes'))),
  ('Guarida del Kraknoir', None)],
 'abismo': [
  ('Fosa Azul', ('linternix', 'Linternix', 'agua', 'mag', 'Pez abisal con un farolillo que atrae a los curiosos… a su boca.',
     dict(c1='#1e3a8a', c2='#93c5fd', rx=26, ry=22, body='long', ears='antenna', tail='fin', eyes='glow', eyeColor='#fde047', legs='none', extra=['fangs'], mark='spots'))),
  ('Bosque de Algas', ('algasombra', 'Algasombra', 'oscuridad', 'fast', 'Serpiente marina de algas negras. Se enreda en las piernas de los buzos.',
     dict(c1='#047857', c2='#a7f3d0', rx=28, ry=20, body='long', ears='fins', tail='curl', eyes='sharp', legs='none', mark='stripes'))),
  ('Restos del Naufragio', ('ancloso', 'Ancloso', 'tierra', 'tank', 'Una vieja ancla con caparazón que se niega a soltar el barco hundido.',
     dict(c1='#57534e', c2='#fbbf24', rx=28, ry=26, arch='shell', ears='horns', tail='spike', eyes='sleepy', extra=['horn'], mark='gem'))),
  ('Corriente Abisal', ('remolinor', 'Remolinor', 'agua', 'mag', 'Un remolino con ojos. Arrastra hacia el fondo todo lo que se acerca.',
     dict(c1='#0e7490', c2='#cffafe', rx=24, ry=26, body='ghost', ears='fins', tail='curl', eyes='glow', mark='spots'))),
  ('Trono del Leviatán', None)],
 'glaciar': [
  ('Campos de Escarcha', ('zorrescarcha', 'Zorrescarcha', 'agua', 'fast', 'Zorrito blanco que corre sobre la escarcha sin dejar huellas.',
     dict(c1='#bae6fd', c2='#ffffff', rx=24, ry=22, ears='cat', tail='curl', eyes='big', legs='quad', extra=['whiskers'], mark='star'))),
  ('Grietas Azules', ('grieton', 'Grietón', 'tierra', 'tank', 'Gólem de hielo y roca que tapona las grietas del glaciar con su cuerpo.',
     dict(c1='#7dd3fc', c2='#e0f2fe', rx=30, ry=28, body='block', ears='spikes', tail='none', eyes='cyclops', legs='tall', extra=['arms'], mark='gem'))),
  ('Lago Helado', ('morsalud', 'Morsalud', 'agua', 'tank', 'Morsa anciana que rompe el hielo del lago con sus colmillos.',
     dict(c1='#94a3b8', c2='#f8fafc', rx=30, ry=24, body='chubby', ears='none', tail='fin', eyes='sleepy', extra=['fangs', 'whiskers'], mark='spots'))),
  ('Aurora Boreal', ('auralis', 'Auralis', 'luz', 'mag', 'Nace de la aurora y desaparece con ella. Sus alas cambian de color sin parar.',
     dict(c1='#a5f3fc', c2='#f0abfc', rx=24, ry=24, body='egg', ears='halo', tail='orb', eyes='glow', wings=True, mark='star'))),
  ('Santuario de Auroris', None)],
 'cumbre': [
  ('Sendas de Nubes', ('tronubio', 'Tronubio', 'agua', 'mag', 'Una nube gruñona. Cuando se enfada, llueve encima de quien tenga delante.',
     dict(c1='#e2e8f0', c2='#ffffff', rx=28, ry=24, body='ghost', ears='none', tail='curl', eyes='sleepy', mark='spots'))),
  ('Picos del Trueno', ('truenix', 'Truenix', 'luz', 'fast', 'Ave del trueno. Su graznido suena justo después del relámpago.',
     dict(c1='#fde047', c2='#1e293b', rx=24, ry=22, body='egg', ears='crest', tail='spike', eyes='sharp', wings=True, extra=['beak'], mark='stripes'))),
  ('Jardín Celeste', ('florastral', 'Florastral', 'tierra', 'mag', 'Una flor que sólo crece donde las nubes tocan la montaña. Huele a estrellas.',
     dict(c1='#86efac', c2='#f0fdf4', rx=24, ry=26, body='egg', ears='leaf', tail='leaf', eyes='big', mark='star', extra=['crown']))),
  ('Mirador del Dragón', ('draquin', 'Draquín', 'fuego', 'phys', 'Cría de dragón que ya se cree el rey de la cumbre. Escupe chispas al hablar.',
     dict(c1='#b91c1c', c2='#fecaca', rx=28, ry=24, arch='dino', ears='horns', tail='flame', eyes='sharp', wings=True, extra=['fangs'], mark='stripes'))),
  ('Nido de Draconyx', None)],
}

def total(k):
    v = SP[k]
    return sum(v['base'].values())
def house_of(k):
    v = SP[k]
    while 'house' not in v: v = SP[v['from']]
    return v['house']

moves_by_house = {}
for mid, m in MV.items(): moves_by_house.setdefault(m.get('house', '-'), []).append(mid)

def learnset(house, role, lmax):
    hm = sorted([m for m in moves_by_house.get(house, []) if MV[m].get('power')], key=lambda m: MV[m]['power'])
    phys = role in ('phys', 'tank')
    # físicos primero para los físicos, mágicos para los mágicos
    pick = sorted(hm, key=lambda m: (0 if (MV[m].get('kind') == 'fisico') == phys else 1, MV[m]['power']))[:4]
    pick = sorted(pick, key=lambda m: MV[m]['power'])
    sup = SUPPORT.get(house, [])[:1] + (['concentracion'] if role == 'mag' else ['coraza'] if role == 'tank' else ['agilidad'] if role == 'fast' else ['rugido'])
    neu = ['placaje', 'mordisco', 'embestida', 'golpe_feroz'] if phys or role == 'fast' else ['placaje']
    seq = [neu[0], pick[0]] + sup + pick[1:2] + neu[1:3] + pick[2:] + neu[3:]
    seq = [m for i, m in enumerate(seq) if m in MV and m not in seq[:i]]
    lv = [1, 1] + [max(2, round(2 + (lmax - 2) * i / max(1, len(seq) - 2))) for i in range(1, len(seq) - 1)]
    return [[lv[i], m] for i, m in enumerate(seq)]

new_species = {}
for zid, subs in C.items():
    z = ZN[zid]
    L0, L1 = z['levels']
    ts = [total(e[0]) for e in z['enemies']]
    lo, hi = min(ts), max(ts)
    out = []
    for i, (name, mini) in enumerate(subs):
        o = {'name': name}
        if mini:
            sid, sname, house, role, desc, sprite = mini
            T = round(lo + (hi - lo) * (0.45 + 0.13 * i) + 6)
            R = ROLE[role]
            base = {k.rstrip('_'): max(6, round(T * f)) for k, f in R.items()}
            base['hp'] = max(base['hp'], 40)
            lvmax = min(100, L1 + 30)
            new_species[sid] = {
                'name': sname, 'house': house, 'base': base, 'exp': round(30 + T * 0.35),
                'drops': [[PIECE[house], 0.5], ['tonico_exp', 0.08], [GEAR[zid][i % 2], 0.04]],
                'passives': PAS[role], 'desc': desc, 'learn': learnset(house, role, lvmax), 'sprite': sprite,
            }
            a = L0 + (i * (L1 - L0 + 1)) // 5
            b = max(a, L0 + ((i + 1) * (L1 - L0 + 1)) // 5 - 1)
            o['boss'] = {
                'species': sid, 'level': b + 2,
                'coins': round(z['boss']['coins'] * (0.25 + 0.1 * i)),
                'drops': [[PIECE[house], 1], [GEAR[zid][i % 2], round(0.14 + 0.03 * i, 2)], ['esencia_' + ESS[zid], round(0.08 + 0.02 * i, 2)],
                          ['tonico_' + {'tank': 'hierro', 'phys': 'fuerza', 'mag': 'magia', 'fast': 'viento'}[role], 0.25], ['superpocion' if L1 < 30 else 'hiperpocion', 0.5]],
                'phases': [{'at': 0.4, 'type': 'enrage'}] if i < 2 else [{'at': 0.6, 'type': 'shield'}, {'at': 0.3, 'type': 'enrage'}] if i < 3 else [{'at': 0.65, 'type': 'shield'}, {'at': 0.35, 'type': 'regen'}, {'at': 0.15, 'type': 'enrage'}],
            }
        out.append(o)
    z['subs'] = out
ORIG = set(SP) - set(new_species) if False else None
for k, v in new_species.items():
    assert k not in SP or SP[k].get('subBoss'), 'la especie ya existe: ' + k
    v['subBoss'] = True
    SP[k] = v
json.dump(SP, open(os.path.join(ROOT, 'data', 'species.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
json.dump(ZN, open(os.path.join(ROOT, 'data', 'zones.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('ok', len(new_species), 'especies nuevas')
