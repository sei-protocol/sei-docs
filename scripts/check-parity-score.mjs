import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// The score cards on the EVM parity matrix take their counts as props, and the
// overall score is written out in prose, so this recounts the status cells in
// the matrix tables and fails when either one disagrees with them.
const pagePath = 'evm/sei-js/evm-parity.mdx';
const page = await readFile(fileURLToPath(new URL(`../${pagePath}`, import.meta.url)), 'utf8');

const libraries = ['viem', 'wagmi', 'ethers'];
// Verified cells count toward the score with Covered ones. Network-limited and
// Not core cells stay out of it.
const buckets = {
  Verified: 'covered',
  Covered: 'covered',
  Partial: 'partial',
  Planned: 'planned',
  NetworkLimited: null,
  NotCore: null
};

const counted = Object.fromEntries(
  libraries.map((name) => [name, { covered: 0, partial: 0, planned: 0 }])
);
const failures = [];
let rows = 0;
let inMatrix = false;

for (const [index, line] of page.split('\n').entries()) {
  const row = line.trim();
  if (!row.startsWith('|')) {
    inMatrix = false;
    continue;
  }
  const cells = row.replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
  if (cells.join('|') === ['Workflow', ...libraries].join('|')) {
    inMatrix = true;
    continue;
  }
  if (!inMatrix || cells.every((cell) => /^-+$/.test(cell))) continue;

  rows += 1;
  libraries.forEach((name, column) => {
    const component = cells[column + 1]?.match(/^<(\w+)\b/)?.[1];
    if (!(component in buckets)) {
      failures.push(`line ${index + 1}: the ${name} cell of "${cells[0]}" has no status component`);
      return;
    }
    if (buckets[component]) counted[name][buckets[component]] += 1;
  });
}

const declared = Object.fromEntries(
  [...page.matchAll(/\{\s*name:\s*'(\w+)',\s*covered:\s*(\d+),\s*partial:\s*(\d+),\s*planned:\s*(\d+)\s*\}/g)].map(
    ([, name, covered, partial, planned]) => [
      name,
      { covered: Number(covered), partial: Number(partial), planned: Number(planned) }
    ]
  )
);

if (!rows) failures.push(`found no "| Workflow | viem | wagmi | ethers |" tables`);

for (const name of libraries) {
  if (!declared[name]) {
    failures.push(`ParityScore has no entry for ${name}`);
    continue;
  }
  for (const key of ['covered', 'partial', 'planned']) {
    if (declared[name][key] !== counted[name][key]) {
      failures.push(
        `ParityScore gives ${name} ${declared[name][key]} ${key}, but the matrix has ${counted[name][key]}`
      );
    }
  }
}

const covered = libraries.reduce((sum, name) => sum + counted[name].covered, 0);
const scored = libraries.reduce(
  (sum, name) => sum + counted[name].covered + counted[name].partial + counted[name].planned,
  0
);
const percent = Math.round((covered / scored) * 100);
const overall = page.match(/(\d+) of (\d+) scored cells are covered \((\d+)%\)/);
if (!overall) {
  failures.push('found no overall "N of M scored cells are covered (P%)" sentence');
} else if (`${overall[1]} ${overall[2]} ${overall[3]}` !== `${covered} ${scored} ${percent}`) {
  failures.push(
    `the overall score says ${overall[1]} of ${overall[2]} (${overall[3]}%), but the matrix has ${covered} of ${scored} (${percent}%)`
  );
}

if (failures.length) {
  console.error(`The score in ${pagePath} doesn't match its matrix:\n`);
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exit(1);
}

console.log(`Checked ${rows} matrix rows in ${pagePath}; the score cards and overall score match the cells.`);
