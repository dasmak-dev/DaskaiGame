#!/usr/bin/env node
/* =============================================================
 * tools/admin-files.js — v5.50: copia en js/admin/admin.js la lista de estilos y scripts de index.html.
 *
 * El panel de admin carga el juego (sin arrancarlo) para dibujar daskai, iconos y objetos. Abierto desde el
 * disco (file://) el navegador no le deja leer index.html, así que lleva su propia lista entre las marcas
 * «GAME_FILES». Ejecútalo después de añadir un .css o un .js a index.html (tools/check.js avisa si hace falta):
 *
 *   node tools/admin-files.js          → actualiza la lista
 *   node tools/admin-files.js --check  → sólo comprueba (sale con error si no coincide)
 * ============================================================= */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(css\/[^"]+)"/g)].map((m) => m[1]);
const js = [...html.matchAll(/<script[^>]+src="(js\/[^"]+)"/g)].map((m) => m[1]).filter((s) => !/main\.js$/.test(s));
const block = '  // GAME_FILES:begin (lo escribe tools/admin-files.js a partir de index.html: no lo edites a mano)\n' +
  '  const GAME_FILES = ' + JSON.stringify({ css, js }) + ';\n  // GAME_FILES:end';
const file = path.join(ROOT, 'js', 'admin', 'admin.js');
const src = fs.readFileSync(file, 'utf8');
const re = /  \/\/ GAME_FILES:begin[\s\S]*?\/\/ GAME_FILES:end/;
if (!re.test(src)) { console.log('✗ admin.js no tiene las marcas GAME_FILES'); process.exit(1); }
const cur = src.match(re)[0];
if (process.argv.includes('--check')) { if (cur !== block) { console.log('✗ La lista de archivos del panel de admin no coincide con index.html: ejecuta node tools/admin-files.js'); process.exit(1); } process.exit(0); }
if (cur === block) { console.log('✓ La lista del panel ya estaba al día (' + css.length + ' estilos, ' + js.length + ' scripts).'); process.exit(0); }
fs.writeFileSync(file, src.replace(re, block));
console.log('✓ Lista del panel actualizada: ' + css.length + ' estilos, ' + js.length + ' scripts.');
