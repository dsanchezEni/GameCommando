/**
 * Lanceur de toutes les suites de tests headless du dossier tests/.
 *
 * Chaque fichier *-test.mjs est exécuté dans un processus Node séparé ;
 * le lanceur affiche PASS/FAIL par suite et termine en code 1 si l'une échoue.
 *
 * Usage : npm test   (ou : node tests/run-all.mjs)
 */
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));
const suites = readdirSync(dir).filter((f) => f.endsWith('-test.mjs')).sort();

let failed = 0;
for (const suite of suites) {
  const result = spawnSync(process.execPath, [join(dir, suite)], { encoding: 'utf8' });
  const ok = result.status === 0;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${suite}`);
  if (!ok) {
    console.log(result.stdout);
    console.log(result.stderr);
  }
}

console.log(failed === 0 ? `\n${suites.length}/${suites.length} suites OK` : `\n${failed}/${suites.length} suite(s) en ECHEC`);
process.exit(failed === 0 ? 0 : 1);
