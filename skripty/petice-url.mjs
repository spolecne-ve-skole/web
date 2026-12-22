// Krátká adresa sdílí obsah s původní stránkou; neupravovat kopii ručně.
import { readFile, mkdir, writeFile } from 'node:fs/promises';

const source = new URL('../web/petice.html', import.meta.url);
const destination = new URL('../web/petice/', import.meta.url);
const html = (await readFile(source, 'utf8')).replace(
  /\b(href|src)=(['"])([^'"\s]+)\2/g,
  (match, attribute, quote, value) => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(value)) return match;
    return `${attribute}=${quote}/${value}${quote}`;
  },
);
await mkdir(destination, { recursive: true });
await writeFile(new URL('index.html', destination), html);
console.log('Vygenerováno web/petice/index.html z web/petice.html');
