import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

// Only rewrite the Pages artifact. Standalone HTML files keep their local links.
const sha = process.env.GITHUB_SHA;
if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('Missing GitHub commit SHA');
const revision = sha.slice(0, 12);
for (const file of readdirSync('_site').filter(name => name.endsWith('.html'))) {
  const path = '_site/' + file;
  const html = readFileSync(path, 'utf8')
    .replace(/\b(href|src)="([\w-]+\.html|assets\/[\w-]+\.(?:png|jpg))"/g, (_, attr, target) => {
      if (!existsSync('_site/' + target)) throw new Error(`Missing ${target} in ${file}`);
      return `${attr}="${target}?v=${revision}"`;
    })
    .replace('<!-- pages-revision -->',
      `<a href="https://github.com/ersinkoc/menu-design/commit/${sha}">${revision}</a>`);
  writeFileSync(path, html);
}
