// Run: npm run test:content — structural checks for every topic pack + curriculum coverage.
import packs from '../src/content/packs/index.js';
import { validatePack } from '../src/content/format.js';
import { SUBJECTS } from '../src/data/constants.js';

let fail = 0;
const ids = new Set();
for (const p of packs) {
  const errs = validatePack(p);
  if (ids.has(p.id)) errs.push('duplicate id');
  ids.add(p.id);
  if (!SUBJECTS.find((s) => s.id === p.subject)) errs.push(`unknown subject ${p.subject}`);
  if (errs.length) { fail++; console.log(`✗ ${p.id}\n   ${errs.join('\n   ')}`); }
}
// every subject must have content for every stage it is offered in
for (const s of SUBJECTS) for (const g of s.grades)
  if (!packs.some((p) => p.subject === s.id && p.grades.includes(g))) { fail++; console.log(`✗ no pack for ${s.label} / ${g}`); }
const tasks = packs.reduce((n, p) => n + p.tasks.length, 0);
console.log(fail ? `\n${fail} problem(s)` : `✓ ${packs.length} packs, ${tasks} tasks, all subjects/stages covered`);
process.exit(fail ? 1 : 0);
