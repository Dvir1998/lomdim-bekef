// Compact authoring format for topic packs (easy for a teacher to read and extend).
//
//   ## כותרת קטע            → a lesson chunk heading; following lines are its body (**bold** allowed)
//   > שורה אחת               → key takeaway
//   q: שאלה | *נכונה ;; שגויה ;; שגויה | רמז | הסבר            (multiple choice, * marks the right one)
//   tf: טענה | T|F | רמז | הסבר                                (true / false)
//   fix: משפט עם טעות | *תיקון נכון ;; תיקון שגוי | רמז | הסבר   (fix the mistake)
//   blank: משפט עם ___ | *השלמה ;; שגויה ;; שגויה | רמז | הסבר   (fill the blank)
//   match: הוראה | מושג => הסבר ;; מושג => הסבר ;; ... | רמז | הסבר
//   order: הוראה | ראשון ;; שני ;; שלישי ;; ... | רמז | הסבר   (written in the correct order)
//   sort: הוראה | קבוצה א :: פריט ;; פריט // קבוצה ב :: פריט ;; פריט | רמז | הסבר
//
// Every pack has exactly 10 tasks in this order, so each level gets a mix of games:
//   1 q · 2 match · 3 tf · 4 blank · 5 q · 6 order · 7 fix · 8 sort · 9 q · 10 tf (q/fix/tf may vary)

const split = (s, sep) => s.split(sep).map((x) => x.trim()).filter(Boolean);

function parseChoice(type, prompt, raw) {
  const opts = split(raw, ';;');
  const correctIndex = opts.findIndex((o) => o.startsWith('*'));
  return { type, prompt, options: opts.map((o) => o.replace(/^\*/, '').trim()), correctIndex };
}

export function parseTask(line) {
  const m = line.match(/^(q|tf|fix|blank|match|order|sort):\s*(.*)$/);
  if (!m) throw new Error(`Bad task line: ${line}`);
  const [kind, rest] = [m[1], m[2]];
  const f = rest.split(' | ').map((x) => x.trim());
  if (f.length !== 4) throw new Error(`Task needs 4 fields (prompt | answer | hint | explanation): ${line}`);
  const [prompt, ans, hint, explanation] = f;
  let t;
  if (kind === 'q') t = parseChoice('mcq', prompt, ans);
  else if (kind === 'fix' || kind === 'blank') t = parseChoice(kind, prompt, ans);
  else if (kind === 'tf') t = { type: 'tf', prompt, options: ['נכון', 'לא נכון'], correctIndex: ans === 'T' ? 0 : ans === 'F' ? 1 : -1 };
  else if (kind === 'match') t = { type: 'match', prompt, pairs: split(ans, ';;').map((p) => { const [left, right] = p.split('=>').map((x) => x.trim()); return { left, right }; }) };
  else if (kind === 'order') t = { type: 'order', prompt, items: split(ans, ';;') };
  else if (kind === 'sort') {
    const groups = [], sortItems = [];
    split(ans, '//').forEach((g, gi) => {
      const [name, items] = g.split('::').map((x) => x.trim());
      groups.push(name);
      split(items || '', ';;').forEach((text) => sortItems.push({ text, group: gi }));
    });
    t = { type: 'sort', prompt, groups, sortItems };
  }
  return { ...t, hint, explanation };
}

export function pack(meta, src) {
  const chunks = [], tasks = [];
  let takeaway = '', cur = null;
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) { cur = { heading: line.slice(3).trim(), body: '' }; chunks.push(cur); }
    else if (line.startsWith('> ')) takeaway = line.slice(2).trim();
    else if (/^(q|tf|fix|blank|match|order|sort):/.test(line)) tasks.push(parseTask(line));
    else if (cur) cur.body += (cur.body ? ' ' : '') + line;
  }
  return { ...meta, chunks, takeaway, tasks };
}

// Structural checks – used by tests and in dev. Returns a list of problems (empty = OK).
export function validatePack(p) {
  const errs = [];
  const uniq = (a) => new Set(a).size === a.length;
  if (!p.id || !p.subject || !p.title || !p.grades?.length) errs.push('missing meta');
  if (p.chunks.length < 2) errs.push('needs ≥2 lesson chunks');
  if (!p.takeaway) errs.push('missing takeaway');
  if (p.tasks.length !== 10) errs.push(`needs 10 tasks, has ${p.tasks.length}`);
  const types = new Set(p.tasks.map((t) => t.type));
  ['match', 'order', 'blank', 'sort'].forEach((g) => !types.has(g) && errs.push(`missing game: ${g}`));
  p.tasks.forEach((t, i) => {
    const w = (m) => errs.push(`task ${i + 1} (${t.type}): ${m}`);
    if (!t.prompt || !t.hint || !t.explanation) w('missing prompt/hint/explanation');
    if (['mcq', 'fix', 'blank'].includes(t.type)) {
      if (t.options.length < 2 || t.options.length > 5) w('2-5 options');
      if (t.options.filter((_, k) => k === t.correctIndex).length !== 1 || t.correctIndex < 0) w('exactly one * answer');
      if (!uniq(t.options)) w('duplicate options');
    }
    if (t.type === 'blank' && !t.prompt.includes('___')) w('blank needs ___');
    if (t.type === 'tf' && t.correctIndex < 0) w('tf answer must be T or F');
    if (t.type === 'match' && (t.pairs.length < 3 || t.pairs.some((p) => !p.left || !p.right) || !uniq(t.pairs.map((p) => p.left)) || !uniq(t.pairs.map((p) => p.right)))) w('3+ unique pairs');
    if (t.type === 'order' && (t.items.length < 3 || !uniq(t.items))) w('3+ unique items');
    if (t.type === 'sort' && (t.groups.length !== 2 || t.sortItems.length < 4 || !t.sortItems.some((x) => x.group === 0) || !t.sortItems.some((x) => x.group === 1) || !uniq(t.sortItems.map((x) => x.text)))) w('2 groups, 4+ unique items, both groups used');
  });
  return errs;
}
