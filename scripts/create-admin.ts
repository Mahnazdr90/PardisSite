// Creates an administrator account for the user panel: the first one, or any later one.
//
//   create-admin.cmd                 on this computer: asks for the name, mobile number and password
//   npm run create-admin             anywhere Node.js 24 or later runs
//
// To run without questions (on a server, for example), set ADMIN_NAME, ADMIN_MOBILE and
// ADMIN_PASSWORD. The database is data/pardis.db unless DATABASE_PATH names another, as for the site.
//
// Node.js runs this TypeScript file directly; it uses only the site's database code and Node itself.

import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { AccountError, createUser } from '../src/server/core/accounts.ts';
import { cleanText, normalizeMobile, normalizePassword } from '../src/server/core/text.ts';

/** Reads a line without showing it, printing a star for each character instead. */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    stdout.write(question);
    let value = '';
    const onData = (chunk: string) => {
      for (const character of chunk) {
        if (character === '\r' || character === '\n') {
          stdin.off('data', onData);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write('\n');
          resolve(value);
          return;
        }
        if (character === '\u0003') process.exit(130); // Ctrl+C
        if (character === '\u007f' || character === '\b') {
          if (value) {
            value = value.slice(0, -1);
            stdout.write('\b \b');
          }
          continue;
        }
        value += character;
        stdout.write('*');
      }
    };
    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    stdin.resume();
    stdin.on('data', onData);
  });
}

async function ask(): Promise<{ name: string; mobile: string; password: string }> {
  const { ADMIN_NAME, ADMIN_MOBILE, ADMIN_PASSWORD } = process.env;
  if (ADMIN_NAME && ADMIN_MOBILE && ADMIN_PASSWORD) return { name: ADMIN_NAME, mobile: ADMIN_MOBILE, password: ADMIN_PASSWORD };
  if (!stdin.isTTY) {
    console.error('Set ADMIN_NAME, ADMIN_MOBILE and ADMIN_PASSWORD, or run this in a terminal to be asked for them.');
    process.exit(1);
  }

  console.log('A new administrator for the Pardis Javaherian user panel.\n');
  const lines = createInterface({ input: stdin, output: stdout });
  const name = await lines.question('Full name: ');
  const mobile = await lines.question('Mobile number (09xxxxxxxxx): ');
  lines.close();
  const password = await askHidden('Password (at least 8 characters): ');
  const confirm = await askHidden('Password again: ');
  if (normalizePassword(confirm) !== normalizePassword(password)) {
    console.error('\nThe two passwords differ. Nothing was created.');
    process.exit(1);
  }
  return { name, mobile, password };
}

const answers = await ask();
const fullName = cleanText(answers.name, 80);
const mobile = normalizeMobile(answers.mobile);
const password = normalizePassword(answers.password);

const problems = [
  fullName.length < 2 && 'Give a full name.',
  !mobile && 'Give an Iranian mobile number, such as 09123456789.',
  password.length < 8 && 'Use a password of at least 8 characters.',
].filter(Boolean);
if (problems.length > 0 || !mobile) {
  console.error(`\n${problems.join('\n')}\nNothing was created.`);
  process.exit(1);
}

try {
  const admin = await createUser({ role: 'admin', fullName, mobile, password });
  console.log(`\nAdministrator created. Sign in at /login/ with ${admin.mobile} and the password you chose.`);
} catch (error) {
  if (error instanceof AccountError && error.problem === 'mobile-taken') {
    console.error(`\nAn account with ${mobile} already exists. Nothing was created.`);
    process.exit(1);
  }
  throw error;
}
