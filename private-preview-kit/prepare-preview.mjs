/** Build a review copy of the existing STATIC site, without deployment. Node 22+. */
import { cpSync, existsSync, mkdirSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const out = resolve(process.argv[3] ?? './.homepage-preview-output');
if (out === root || !out.startsWith(root + '/')) throw new Error('Output must be a subdirectory of the source repository');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const bannedDirs = new Set(['.git', '.github', 'node_modules', 'docs', 'tests', 'scripts', 'private-preview-kit', '.homepage-preview-output', '.wrangler', '.cache']);
const bannedFiles = /^(?:README|LICENSE|CHANGELOG|package-lock|package)\b|\.(?:md|mjs|py|sh|yml|yaml|toml|map)$/i;
function copyDir(src, dest) {
  for (const ent of readdirSync(src, {withFileTypes: true})) {
    if (/^(?:sitemap\.xml|CNAME|\.env.*|wrangler(?:\..+)?\.(?:json|toml)|.*(?:credentials|secrets|backup).*\.(?:json|txt))$/i.test(ent.name)) continue;
    if (ent.name.startsWith('.') || bannedDirs.has(ent.name)) continue;
    const source = join(src, ent.name), target = join(dest, ent.name);
    if (ent.isSymbolicLink()) throw new Error('Symlink not allowed in preview: ' + relative(root, source));
    if (ent.isDirectory()) { mkdirSync(target, {recursive: true}); copyDir(source, target); }
    else if (ent.isFile() && !bannedFiles.test(ent.name)) cpSync(source, target);
  }
}
copyDir(root, out);
for (const name of ['index.html', 'content.json', 'vehicle-ids.json']) {
 if (!existsSync(join(out,name))) throw new Error('Required site asset missing: ' + name);
}
writeFileSync(join(out,'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(join(out,'_headers'), '/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Cache-Control: no-store\n');
console.log('Static preview bundle prepared:', out);
console.log('IMPORTANT: The bundle is NOT secured. Deploy ONLY behind verified Cloudflare Access.');
