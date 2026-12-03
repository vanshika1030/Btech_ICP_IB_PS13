import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createConnection } from 'node:net';
import { randomBytes } from 'node:crypto';

const root = path.resolve(import.meta.dirname, '..');
process.chdir(root);
await fs.mkdir('.data', { recursive: true });
try {
  await fs.access('.env');
} catch {
  const example = await fs.readFile('.env.example', 'utf8');
  await fs.writeFile(
    '.env',
    example.replace('JWT_SECRET=\n', `JWT_SECRET=${randomBytes(48).toString('hex')}\n`),
  );
}
await import('dotenv/config');
const children = [];
const running = (port) =>
  new Promise((resolve) => {
    const s = createConnection({ host: '127.0.0.1', port });
    s.on('connect', () => {
      s.destroy();
      resolve(true);
    });
    s.on('error', () => resolve(false));
    s.setTimeout(800, () => {
      s.destroy();
      resolve(false);
    });
  });
function launch(command, args, env = {}) {
  const child = spawn(command, args, {
    stdio: 'inherit',
    cwd: root,
    env: { ...process.env, ...env },
    windowsHide: true,
  });
  children.push(child);
  child.on('error', (error) => {
    console.error(error.message);
    shutdown(1);
  });
  return child;
}
const localUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dearly';
if (localUri.includes('127.0.0.1:27017') && !(await running(27017))) {
  await fs.mkdir('.data/mongodb', { recursive: true });
  let mongod = process.env.MONGOD_PATH || 'mongod';
  if (process.platform === 'win32' && !process.env.MONGOD_PATH) {
    const found = spawnSync('where.exe', ['mongod'], { encoding: 'utf8', windowsHide: true });
    if (found.status === 0) mongod = found.stdout.trim().split(/\r?\n/)[0];
    else {
      const base = 'C:/Program Files/MongoDB/Server';
      const versions = await fs.readdir(base).catch(() => []);
      if (versions.length) mongod = path.join(base, versions.sort().reverse()[0], 'bin/mongod.exe');
    }
  }
  console.log('Starting your local MongoDB database…');
  launch(mongod, [
    '--dbpath',
    path.join(root, '.data/mongodb'),
    '--bind_ip',
    '127.0.0.1',
    '--port',
    '27017',
    '--logpath',
    path.join(root, '.data/mongodb.log'),
    '--logappend',
  ]);
  for (let i = 0; i < 40 && !(await running(27017)); i++)
    await new Promise((r) => setTimeout(r, 250));
  if (!(await running(27017))) {
    console.error('MongoDB did not start. Set MONGO_URI or install MongoDB Community Server.');
    shutdown(1);
  }
}
const { seed } = await import('../server/seed.js');
await seed();
const production = process.argv.includes('--production');
launch(
  process.execPath,
  [...(production ? [] : ['--watch']), 'server/index.js'],
  production
    ? { NODE_ENV: 'production', APP_URL: `http://127.0.0.1:${process.env.PORT || 4000}` }
    : {},
);
if (!production) launch(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1']);
console.log(
  `\nDearly is opening at http://127.0.0.1:${production ? process.env.PORT || 4000 : 5173}\nCreator: arjun@dearly.local / Dearly@123\nAdmin: admin@dearly.local / Admin@123\nLocal only. No commits or deployments.\n`,
);
function shutdown(code = 0) {
  for (const child of children) child.kill();
  process.exit(code);
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => shutdown());
process.on('exit', () => {
  for (const child of children) child.kill();
});
