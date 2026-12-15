// Fastest Nested JSON Flattener to Dotted CSV
//
// Strategy (chosen by benchmarking variants on the practice case plus
// synthetic cases shaped like the hidden tests: log, wide-sparse, arrays,
// deep nesting, key order, long values, mixed shapes, numbers, users, text):
//   1. JSON.parse the whole input (a hand-written scanner was slower).
//   2. First pass collects every flattened column name. A cache tree keyed
//      by each path segment remembers, per segment, the full dotted name of
//      a leaf and the child cache node of a nested object, so repeated
//      schemas never rebuild or re-hash dotted names. All maps are
//      null-prototype objects, so keys like __proto__ and constructor are
//      ordinary entries; a separate name set deduplicates a dotted key
//      ("a.b") against the same nested path (a -> b) in other rows.
//   3. Column names are sorted with JavaScript's default sort() (UTF-16
//      code-unit order), and each cached leaf entry is rewritten in place
//      to its sorted column index.
//   4. Second pass writes each row into one reused cells array (filled
//      with empty strings, so missing/null fields need no work), joins it
//      with commas, and flushes the output in ~256 KiB pieces.
// Cells: strings as-is, numbers/booleans via ''+v (identical to
// JSON.stringify for finite numbers), arrays via JSON.stringify, null and
// missing as empty, empty objects contribute no column. A field is quoted
// exactly when it contains a comma, double quote, LF or CR, with inner
// quotes doubled; every line ends with one LF, header included.
import { readdirSync, readFileSync, openSync, writeSync, closeSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;
function esc(s) {
  return NEEDS_QUOTE.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

const names = [];
const entries = []; // flat [leafMap, key, leafMap, key, ...] to rewrite to indices
const seen = Object.create(null);
// Cache node: [leafMap, branchMap, dottedPrefix]
const root = [Object.create(null), Object.create(null), ''];

function collect(obj, node) {
  const leaf = node[0];
  const branch = node[1];
  for (const k in obj) {
    const v = obj[k];
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      let child = branch[k];
      if (child === undefined) {
        child = branch[k] = [Object.create(null), Object.create(null), node[2] + k + '.'];
      }
      collect(v, child);
    } else if (leaf[k] === undefined) {
      const full = node[2] + k;
      leaf[k] = full;
      entries.push(leaf, k);
      if (seen[full] === undefined) {
        seen[full] = 1;
        names.push(full);
      }
    }
  }
}
for (const row of rows) collect(row, root);

names.sort();
const index = Object.create(null);
for (let i = 0; i < names.length; i++) index[names[i]] = i;
for (let i = 0; i < entries.length; i += 2) {
  entries[i][entries[i + 1]] = index[entries[i][entries[i + 1]]];
}

const cells = new Array(names.length);
function fill(obj, node) {
  const leaf = node[0];
  const branch = node[1];
  for (const k in obj) {
    const v = obj[k];
    const t = typeof v;
    if (t === 'object' && v !== null && !Array.isArray(v)) {
      fill(v, branch[k]);
    } else {
      cells[leaf[k]] =
        v === null ? '' : t === 'string' ? esc(v) : t === 'object' ? esc(JSON.stringify(v)) : '' + v;
    }
  }
}

const fd = openSync(outDir + '/' + name.slice(0, -2) + 'out', 'w');
let buf = names.map(esc).join(',') + '\n';
for (const row of rows) {
  cells.fill('');
  fill(row, root);
  buf += cells.join(',') + '\n';
  if (buf.length > 262144) {
    writeSync(fd, buf);
    buf = '';
  }
}
if (buf) writeSync(fd, buf);
closeSync(fd);
