// Sets the admin code that opens the chapter after the course (five clicks on the logo).
// Usage: node scripts/set-admin-code.mjs   then type the code. Only its hash is written.
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const code = (await rl.question('New admin code (at least 8 characters): ')).trim();
rl.close();
if (code.length < 8) {
  console.error('Too short: the hash is public, so a short code can be guessed.');
  process.exit(1);
}

const iterations = 600000;
const salt = randomBytes(16);
const hash = pbkdf2Sync(code, salt, iterations, 32, 'sha256').toString('hex');
writeFileSync(
  new URL('../src/lib/adminCode.ts', import.meta.url),
  `// Written by scripts/set-admin-code.mjs. Holds a hash, never the code itself.
export const ADMIN_CODE = {
  salt: '${salt.toString('hex')}',
  iterations: ${iterations},
  hash: '${hash}',
};
`,
);
console.log('Saved. Rebuild the site to use the new code.');
