#!/usr/bin/env node
// Moves docs.json redirects to a newly released version (env VERSION, e.g. v2.1.x).
// Run from the repo root. Writes GITHUB_OUTPUT `changed=true` when it edits.
//
//  1. Unversioned and /latest rules that point at the previous version move to the new one.
//  2. Rules from retired versions (/v1.9.x/:slug* -> /<prev>/:slug*, and /v1.9.x -> /<prev>) move straight to the
//     new version, so visitors never take two hops.
//  3. Rules that point into the pre-release folder (<new>-SNAPSHOT) are renamed to <new>,
//     since that folder becomes the released one.
//  4. Rules that point at /latest (other than /latest itself) point straight at the new
//     version, so no visitor takes the extra /latest hop.
//  5. Page moves local to the previous version (e.g. sdk/* -> api-reference/sdk/*) are
//     copied to the new version when their destination exists there, even if the old
//     source page is gone, so saved links to removed pages keep working.
//  Afterwards flatten-redirects.js adds direct rules so page moves inside the new version
//  never take two hops.
const fs = require('fs');
const nv = process.env.VERSION;
const docs = JSON.parse(fs.readFileSync('docs.json', 'utf8'));
const R = docs.redirects;
const cur = R.find(r => r.source === '/latest/:slug*').destination.match(/\/(v[\d.x]+)\//)[1];
if (cur === nv) { console.log(`Already pointing to ${nv} — nothing to do.`); process.exit(0); }

const versionedSource = /^\/v\d+\.\d+\.x(?:-SNAPSHOT)?(?:\/|$)/;
const snap = `${nv}-SNAPSHOT`;
const stats = { moved: 0, retired: 0, renamed: 0, carried: 0 };

// 3. snapshot -> released (only when the snapshot folder is gone)
if (!fs.existsSync(snap)) {
  for (const r of R) {
    for (const k of ['source', 'destination']) {
      if (r[k].startsWith(`/${snap}/`) || r[k] === `/${snap}`) { r[k] = r[k].replace(`/${snap}`, `/${nv}`); stats.renamed++; }
    }
  }
}

for (const r of R) {
  const fromCur = r.destination === `/${cur}` || r.destination.startsWith(`/${cur}/`);
  if (!fromCur) continue;
  if (!versionedSource.test(r.source)) { r.destination = r.destination.replace(`/${cur}`, `/${nv}`); stats.moved++; }
  // Both the wildcard (/v1.9.x/:slug*) and the bare version root (/v1.9.x).
  else if (/^\/v\d+\.\d+\.x(?:-SNAPSHOT)?(?:\/:slug\*)?$/.test(r.source) && r.source.split('/')[1] !== cur && r.source.split('/')[1] !== nv
           && !fs.existsSync(r.source.split('/')[1])) { r.destination = r.destination.replace(`/${cur}`, `/${nv}`); stats.retired++; }
}

// 4. no rule except /latest/:slug* itself may end on /latest: that is a second hop
for (const r of R) {
  if (r.source !== '/latest/:slug*' && (r.destination === '/latest' || r.destination.startsWith('/latest/'))) {
    r.destination = `/${nv}` + r.destination.slice('/latest'.length); stats.moved++;
  }
}

// 5. carry previous-version page moves to the new version
const pageExists = route => ['.mdx', '.md', '/index.mdx'].some(e => fs.existsSync(route.slice(1) + e));
const have = new Set(R.map(r => r.source));
const carried = [];
for (const r of R) {
  const intra = (r.source === `/${cur}` || r.source.startsWith(`/${cur}/`)) && r.destination.startsWith(`/${cur}/`);
  if (!intra) continue;
  const src = r.source.replace(`/${cur}`, `/${nv}`);
  const dst = r.destination.replace(`/${cur}`, `/${nv}`);
  if (have.has(src)) continue;
  // Carry the rule whenever its destination is real, even if the old source page is
  // gone: removed pages are exactly the ones that need a redirect for saved links.
  const destOk = dst.includes(':slug*') || pageExists(dst.split('#')[0]);
  if (destOk) { carried.push({ source: src, destination: dst }); have.add(src); stats.carried++; }
}
if (carried.length) {
  const i = R.findIndex(r => r.source === '/latest/:slug*');
  R.splice(i < 0 ? R.length : i, 0, ...carried);
}

if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'changed=true\n');
fs.writeFileSync('docs.json', JSON.stringify(docs, null, 2) + '\n');
// Add direct /latest and unversioned rules for the new version's page moves.
require('child_process').execFileSync('node', [`${__dirname}/flatten-redirects.js`], { stdio: 'inherit' });
console.log(`Bumped ${cur} → ${nv}: ${JSON.stringify(stats)}`);
