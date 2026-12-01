#!/usr/bin/env node
// Adds shortcut rules to docs.json so no old URL takes more than one redirect.
// Run from the repo root. Safe to run repeatedly: it only adds rules that are missing.
//
//  1. Page moves inside the current version (/vX/a -> /vX/b) get matching /latest/a and
//     unversioned /a rules that go straight to /vX/b, instead of /latest/a -> /vX/a -> /vX/b.
//  2. Every unversioned wildcard rule (/x/:slug* -> /vX/x/:slug*) gets an exact /x rule.
//     Without it the bare section URL is sent to /vX/x/ and then redirected again to drop
//     the trailing slash.
const fs = require('fs');
const docs = JSON.parse(fs.readFileSync('docs.json', 'utf8'));
const R = docs.redirects;
const latest = R.find(r => r.source === '/latest/:slug*');
if (!latest) { console.log('No /latest rule: nothing to flatten.'); process.exit(0); }
const cur = latest.destination.match(/^\/(v[\d.x]+)\//)[1];
const inCur = p => p === `/${cur}` || p.startsWith(`/${cur}/`);
const have = new Set(R.map(r => r.source));
const exact = new Map(R.filter(r => !r.source.includes(':')).map(r => [r.source, r.destination]));

// Follow exact rules to the final destination (bounded, so a loop cannot hang the run).
const finalDest = d => { for (let i = 0; i < 5 && exact.has(d); i++) d = exact.get(d); return d; };

const added = [];
const add = (source, destination) => {
  if (have.has(source) || source === destination) return;
  have.add(source); added.push({ source, destination });
};

for (const r of R) {
  if (inCur(r.source) && inCur(r.destination)) {
    const tail = r.source.slice(`/${cur}`.length);
    const dest = finalDest(r.destination);
    add(`/latest${tail}`, dest);
    add(tail, dest);
  }
}
for (const r of R) {
  const m = r.source.match(/^(\/[^/:]+)\/:slug\*$/);
  if (m && r.destination === `/${cur}${m[1]}/:slug*`) add(m[1], `/${cur}${m[1]}`);
}

R.unshift(...added);
if (added.length) fs.writeFileSync('docs.json', JSON.stringify(docs, null, 2) + '\n');
console.log(`Added ${added.length} shortcut rule(s) for ${cur}.`);
