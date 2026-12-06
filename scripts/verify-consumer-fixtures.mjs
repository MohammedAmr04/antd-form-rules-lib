import { cpSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const packageRoot = resolve(dirname(new URL(import.meta.url).pathname), '..');
const tarballArgument = process.argv[2];
const tarball = resolve(tarballArgument ?? '');

if (!tarballArgument) {
  throw new Error('Pass the package tarball path as the first argument');
}

function prepareFixture(name) {
  const destination = mkdtempSync(resolve(tmpdir(), `antd-form-rules-${name}-`));
  cpSync(resolve(packageRoot, 'fixtures/consumer', name), destination, { recursive: true });
  return destination;
}

const cjs = prepareFixture('cjs');
execFileSync('npm', ['install', '--ignore-scripts', tarball], { cwd: cjs, stdio: 'inherit' });
execFileSync(process.execPath, ['index.cjs'], { cwd: cjs, stdio: 'inherit' });

const esm = prepareFixture('esm');
execFileSync('npm', ['install', '--ignore-scripts', tarball], { cwd: esm, stdio: 'inherit' });
execFileSync(process.execPath, ['index.mjs'], { cwd: esm, stdio: 'inherit' });

const types = prepareFixture('types');
execFileSync('npm', ['install', '--ignore-scripts', 'typescript@5.6.3', tarball], {
  cwd: types,
  stdio: 'inherit',
});
execFileSync(resolve(types, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.json'], {
  cwd: types,
  stdio: 'inherit',
});

console.log('consumer fixtures ok');
