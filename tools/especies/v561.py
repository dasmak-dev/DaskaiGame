# Lote v5.61: 14 líneas nuevas (32 especies) repartidas por las zonas como rivales.
# Se aplica con: python3 tools/species.py v561
TIPO = 'lineas'
# Cada línea: casa, papel, [(id, nombre, total de atributos, nivel al que evoluciona o None, sprite, descripción)], {zona: peso por etapa}
LINES = [
 ('luz', 'mag', [
   ('cascabin', 'Cascabín', 140, 18, dict(c1='#fde68a', c2='#fffbeb', rx=24, ry=24, body='round', ears='bunny', tail='orb', eyes='big', mark='star', extra=['whiskers']), 'Conejito con un cascabel en la cola. Suena cada vez que salta.'),
   ('campanor', 'Campanor', 196, 40, dict(c1='#facc15', c2='#fef9c3', rx=26, ry=27, body='egg', ears='bunny', tail='orb', eyes='glow', mark='star', extra=['crown']), 'Su campanada se oye en todo el valle y espanta a las sombras.'),
   ('carillonix', 'Carillonix', 256, None, dict(c1='#eab308', c2='#fffbeb', rx=29, ry=30, body='tall', ears='halo', tail='orb', eyes='glow', mark='gem', wings=True, extra=['crown']), 'Repica al amanecer con mil campanas de luz. Dicen que despierta al sol.')],
   {'pradera': [3, 0, 0], 'bosque': [2, 0, 0], 'cavernas': [0, 1, 0], 'templo': [0, 1, 0], 'cumbre': [0, 0, 1]}),
 ('tierra', 'tank', [
   ('trebolin', 'Trebolín', 132, 16, dict(c1='#4ade80', c2='#f0fdf4', rx=22, ry=22, body='round', ears='leaf', tail='leaf', eyes='happy', mark='spots'), 'Lleva un trébol de tres hojas en la cabeza. Si encuentras uno de cuatro, es su jefe.'),
   ('trebolon', 'Trebolón', 186, None, dict(c1='#16a34a', c2='#dcfce7', rx=27, ry=26, body='chubby', ears='leaf', tail='leaf', eyes='sleepy', mark='spots', extra=['arms']), 'Un trebolón de cuatro hojas. Da buena suerte a quien lo trata bien.')],
   {'pradera': [3, 0], 'bosque': [0, 1]}),
 ('tierra', 'phys', [
   ('acornito', 'Bellotín', 138, 22, dict(c1='#a16207', c2='#fef3c7', rx=23, ry=25, body='acorn', ears='none', tail='none', eyes='big', mark='stripes', extra=['cap']), 'Una bellota con patas que se esconde bajo la hojarasca.'),
   ('roblanto', 'Roblanto', 198, None, dict(c1='#78350f', c2='#d6d3d1', rx=28, ry=30, body='tower', ears='antlers', tail='leaf', eyes='sharp', mark='stripes', legs='tall', extra=['arms']), 'Un roble joven que camina. Sus raíces agarran a quien se acerca demasiado.')],
   {'bosque': [3, 0], 'pantano': [0, 1]}),
 ('agua', 'mag', [
   ('burbujin', 'Burbujín', 138, 20, dict(c1='#7dd3fc', c2='#f0f9ff', rx=22, ry=22, body='bubble', ears='fins', tail='fin', eyes='big', mark='spots'), 'Pececito que vive dentro de una burbuja. Si la pinchas, hace otra.'),
   ('burbujon', 'Burbujón', 194, 44, dict(c1='#38bdf8', c2='#e0f2fe', rx=26, ry=24, body='bubble', ears='fins', tail='fin', eyes='glow', mark='spots', legs='none'), 'Flota en una burbuja enorme y lanza otras más pequeñas como proyectiles.'),
   ('marejadon', 'Marejadón', 254, None, dict(c1='#0369a1', c2='#bae6fd', rx=30, ry=27, body='long', ears='fins', tail='fin', eyes='sharp', mark='stripes', legs='none', extra=['fangs']), 'Cuando se enfada, el mar entero se encrespa con él.')],
   {'costa': [3, 0, 0], 'abismo': [0, 2, 1]}),
 ('tierra', 'tank', [
   ('arenita', 'Arenita', 142, 26, dict(c1='#fbbf24', c2='#fef3c7', rx=24, ry=20, arch='shell', ears='antenna', tail='none', eyes='dot', mark='spots'), 'Cangrejito de arena que construye castillos para dormir dentro.'),
   ('dunarqueo', 'Dunarqueo', 200, None, dict(c1='#d97706', c2='#fef3c7', rx=29, ry=24, arch='shell', ears='horns', tail='spike', eyes='sharp', mark='stripes', extra=['claws']), 'Arrastra dunas enteras con sus pinzas. Su caparazón es puro cuarzo.')],
   {'costa': [3, 0], 'volcan': [0, 1]}),
 ('luz', 'fast', [
   ('murcilux', 'Murcilux', 150, 30, dict(c1='#fde047', c2='#fefce8', rx=22, ry=22, body='round', ears='cat', tail='none', eyes='glow', wings=True, mark='star', extra=['fangs']), 'Murciélago que brilla en la oscuridad. Ilumina las cuevas a los perdidos.'),
   ('murcisolar', 'Murcisolar', 206, None, dict(c1='#f59e0b', c2='#fef3c7', rx=26, ry=24, body='egg', ears='cat', tail='orb', eyes='glow', wings=True, mark='star', extra=['fangs', 'crown']), 'Guarda un pedacito de sol entre las alas. De noche, la cueva parece de día.')],
   {'cavernas': [3, 0], 'templo': [0, 1]}),
 ('fuego', 'phys', [
   ('chispalet', 'Chispalet', 145, 26, dict(c1='#fb923c', c2='#ffedd5', rx=24, ry=20, body='long', ears='crest', tail='flame', eyes='big', mark='spots', legs='quad'), 'Lagartija que suelta chispas al correr. Le encanta dormir en brasas.'),
   ('brasalet', 'Brasalet', 200, 46, dict(c1='#ea580c', c2='#fed7aa', rx=27, ry=22, body='long', ears='crest', tail='flame', eyes='sharp', mark='stripes', legs='quad', extra=['fangs']), 'Su piel echa humo. Cava túneles en la roca caliente.'),
   ('magmalet', 'Magmalet', 258, None, dict(c1='#b91c1c', c2='#fdba74', rx=31, ry=25, arch='dino', ears='horns', tail='flame', eyes='glow', mark='stripes', extra=['fangs', 'horn']), 'Nada en la lava como en un río. Su rugido hace temblar el volcán.')],
   {'cavernas': [2, 0, 0], 'volcan': [2, 2, 0], 'vacio': [0, 0, 1]}),
 ('oscuridad', 'tank', [
   ('momiel', 'Momiel', 176, 44, dict(c1='#d6d3d1', c2='#fafaf9', rx=24, ry=26, body='pill', ears='none', tail='none', eyes='glow', eyeColor='#22c55e', mark='stripes', extra=['arms']), 'Envuelto en vendas desde hace siglos. Nadie sabe qué hay debajo.'),
   ('faraomia', 'Faraomia', 238, None, dict(c1='#a8a29e', c2='#fde68a', rx=27, ry=29, body='tall', ears='crest', tail='none', eyes='glow', eyeColor='#facc15', mark='gem', extra=['arms', 'crown']), 'El rey del templo, que se niega a descansar. Su corona aún brilla.')],
   {'templo': [3, 0], 'averno': [0, 1]}),
 ('luz', 'mag', [
   ('solcito', 'Solcito', 180, 40, dict(c1='#fbbf24', c2='#fffbeb', rx=22, ry=22, body='star5', ears='halo', tail='none', eyes='happy', mark='star'), 'Un pedacito de sol que se escapó. Calienta todo lo que toca.'),
   ('solemne', 'Solemne', 240, None, dict(c1='#f59e0b', c2='#fef3c7', rx=27, ry=27, body='star5', ears='halo', tail='orb', eyes='glow', mark='star', extra=['crown']), 'Brilla tanto que hay que mirarlo con los ojos entornados.')],
   {'templo': [3, 0], 'cumbre': [0, 1]}),
 ('agua', 'fast', [
   ('renacuajin', 'Renacuajín', 172, 44, dict(c1='#4d7c0f', c2='#ecfccb', rx=20, ry=18, body='drop', ears='none', tail='fin', eyes='big', mark='spots', legs='none'), 'Renacuajo que nada en los charcos del pantano. Muy, muy rápido.'),
   ('ranaciega', 'Ranaciega', 226, 58, dict(c1='#3f6212', c2='#d9f99d', rx=26, ry=22, body='squat', ears='none', tail='none', eyes='sleepy', mark='spots', legs='quad'), 'No ve nada, pero oye un mosquito a cien pasos.'),
   ('croacoloso', 'Croacoloso', 280, None, dict(c1='#14532d', c2='#bbf7d0', rx=31, ry=26, body='squat', ears='none', tail='none', eyes='glow', eyeColor='#facc15', mark='spots', legs='quad', extra=['crown']), 'El rey del pantano. Cuando croa, llueve.')],
   {'pantano': [3, 2, 0], 'glaciar': [0, 1, 0], 'averno': [0, 0, 1]}),
 ('agua', 'tank', [
   ('perlito', 'Perlito', 190, 58, dict(c1='#e0f2fe', c2='#ffffff', rx=24, ry=20, arch='shell', ears='none', tail='none', eyes='big', mark='gem'), 'Ostra que guarda una perla en la boca. Si se la quitas, llora.'),
   ('nacarion', 'Nacarión', 248, None, dict(c1='#c4b5fd', c2='#faf5ff', rx=29, ry=24, arch='shell', ears='crest', tail='fin', eyes='glow', mark='gem', extra=['crown']), 'Su concha de nácar refleja todos los colores del fondo del mar.')],
   {'abismo': [3, 0], 'vacio': [0, 1]}),
 ('agua', 'phys', [
   ('pinguilo', 'Pingüilo', 196, 70, dict(c1='#1e293b', c2='#f8fafc', rx=22, ry=26, body='egg', ears='none', tail='none', eyes='big', mark='none', extra=['beak']), 'Se desliza sobre la barriga por el hielo. Nunca se cansa de jugar.'),
   ('pinguinor', 'Pingüinor', 252, None, dict(c1='#0f172a', c2='#f8fafc', rx=27, ry=31, body='tall', ears='crest', tail='none', eyes='sharp', mark='none', extra=['beak', 'crown']), 'Emperador del hielo. Su pico corta los témpanos como mantequilla.')],
   {'glaciar': [3, 0], 'cumbre': [0, 1]}),
 ('tierra', 'phys', [
   ('yetin', 'Yetín', 200, 80, dict(c1='#f1f5f9', c2='#cbd5e1', rx=25, ry=25, body='chubby', ears='tuft', tail='none', eyes='dot', mark='none', extra=['arms', 'fangs']), 'Cría de yeti, peludo y torpe. Deja huellas enormes para su tamaño.'),
   ('yetiron', 'Yetirón', 262, None, dict(c1='#e2e8f0', c2='#94a3b8', rx=31, ry=31, body='brute', ears='tuft', tail='none', eyes='angry', mark='none', extra=['arms', 'fangs', 'claws']), 'El terror de la montaña. Su grito provoca avalanchas.')],
   {'glaciar': [2, 0], 'cumbre': [0, 1]}),
 ('luz', 'fast', [
   ('cometin', 'Cometín', 206, 84, dict(c1='#a5f3fc', c2='#ecfeff', rx=22, ry=20, body='comet', ears='none', tail='flame', eyes='glow', mark='star'), 'Una estrella fugaz que se quedó a vivir en la cumbre.'),
   ('cometarca', 'Cometarca', 266, None, dict(c1='#38bdf8', c2='#f0f9ff', rx=28, ry=24, body='comet', ears='halo', tail='flame', eyes='glow', mark='star', wings=True, extra=['crown']), 'Cruza el cielo de una punta a otra en un parpadeo, dejando estela de luz.')],
   {'cumbre': [3, 0], 'averno': [0, 1]}),
]
