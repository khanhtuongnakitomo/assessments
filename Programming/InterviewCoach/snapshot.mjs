// Rebuild the offline source viewer from the adjacent coursework with node snapshot.mjs.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('../Specification-task/', import.meta.url);
const files = {};
for (const part of ['Part A', 'Part B']) {
  for (const rel of readdirSync(new URL(part + '/', root), {recursive: true}).sort()) {
    const file = join(part,rel).replaceAll('\\','/');
    if (/\/out\/|\/lib\//.test(file) || !/\.(java|fxml)$|\/(questions|input)\.txt$/.test(file)) continue;
    files[file] = readFileSync(new URL(file,root),'utf8').replace(/\r/g,'').trimEnd().split('\n');
  }
}
writeFileSync(new URL('content/source.js',import.meta.url),'window.SOURCES = '+JSON.stringify(files,null,1)+';\n');
console.log('Captured',Object.keys(files).length,'source files.');
