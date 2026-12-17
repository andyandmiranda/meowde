#!/usr/bin/env node
// Builds native-web/, the folder that Capacitor copies into the iOS app.
// The web site itself is unchanged: this only copies and adapts files.
//   node tools/native/build-native-web.cjs            full build (downloads Python packages)
//   node tools/native/build-native-web.cjs --no-wheels skip numpy/pandas/matplotlib wheels (offline check)
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const https = require('node:https');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'native-web');
const CACHE = path.join(ROOT, '.native-cache', 'pyodide');
const PYODIDE_VERSION = '0.28.0';
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const PYODIDE_LOCAL = '/pyodide/';
// Packages imported by Python Lab content (assets/python-lab-content.json).
const LAB_PACKAGES = ['numpy', 'pandas', 'matplotlib'];
const PYODIDE_CORE = ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
const COPY_DIRS = ['assets', 'icons'];
const TOP_LEVEL_EXT = new Set(['.html', '.js', '.css', '.webmanifest']);
const BOOTSTRAP = 'v412.html';
const APP_SHELL = 'app-shell.html';
const SHELL_SCRIPT = '<script src="/assets/native-shell.js"></script>';

function rm(target) { fs.rmSync(target, { recursive: true, force: true }); }
function copyDir(from, to) { fs.cpSync(from, to, { recursive: true }); }
function sha256(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function replaceOnce(text, find, replacement, label) {
  const count = text.split(find).length - 1;
  if (count !== 1) throw new Error(`${label}: expected one "${find}", found ${count}`);
  return text.replace(find, replacement);
}

function download(url, dest, redirects = 0) {
  return new Promise((resolve, reject) => {
    https.get(url, response => {
      if ([301, 302, 307, 308].includes(response.statusCode) && response.headers.location && redirects < 5) {
        response.resume();
        resolve(download(new URL(response.headers.location, url).href, dest, redirects + 1));
        return;
      }
      if (response.statusCode !== 200) { response.resume(); reject(new Error(`${url}: HTTP ${response.statusCode}`)); return; }
      const tmp = dest + '.part';
      const file = fs.createWriteStream(tmp);
      response.pipe(file);
      file.on('finish', () => file.close(() => { fs.renameSync(tmp, dest); resolve(); }));
      file.on('error', reject);
    }).on('error', reject);
  });
}

function labPackageClosure(lock) {
  const seen = new Set();
  const stack = [...LAB_PACKAGES];
  while (stack.length) {
    const name = stack.pop();
    if (seen.has(name)) continue;
    const entry = lock.packages[name];
    if (!entry) throw new Error(`pyodide-lock.json has no package ${name}`);
    seen.add(name);
    stack.push(...(entry.depends || []));
  }
  return [...seen].sort().map(name => lock.packages[name]);
}

async function bundlePyodide(withWheels) {
  const source = path.join(ROOT, 'node_modules', 'pyodide');
  const pkg = JSON.parse(fs.readFileSync(path.join(source, 'package.json'), 'utf8'));
  if (pkg.version !== PYODIDE_VERSION) throw new Error(`pyodide ${pkg.version} installed, runtime expects ${PYODIDE_VERSION}`);
  const target = path.join(OUT, 'pyodide');
  fs.mkdirSync(target, { recursive: true });
  for (const name of PYODIDE_CORE) fs.copyFileSync(path.join(source, name), path.join(target, name));
  const lock = JSON.parse(fs.readFileSync(path.join(source, 'pyodide-lock.json'), 'utf8'));
  const wheels = labPackageClosure(lock);
  if (!withWheels) return { core: PYODIDE_CORE.length, wheels: 0 };
  fs.mkdirSync(CACHE, { recursive: true });
  for (const entry of wheels) {
    const cached = path.join(CACHE, entry.file_name);
    if (!fs.existsSync(cached) || sha256(cached) !== entry.sha256) {
      await download(PYODIDE_CDN + entry.file_name, cached);
      const actual = sha256(cached);
      if (actual !== entry.sha256) { rm(cached); throw new Error(`${entry.file_name}: sha256 ${actual} does not match pyodide-lock.json`); }
    }
    fs.copyFileSync(cached, path.join(target, entry.file_name));
  }
  return { core: PYODIDE_CORE.length, wheels: wheels.length };
}

function stampBuild(file) {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  let sha = process.env.GITHUB_SHA || '';
  if (!sha) { try { sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (error) { sha = 'LOCAL'; } }
  if (sha !== 'LOCAL' && !/^[a-f0-9]{40}$/.test(sha)) throw new Error('Invalid commit SHA');
  const pattern = /\/\* MEOWDE_BUILD_START \*\/[\s\S]*?\/\* MEOWDE_BUILD_END \*\//g;
  const source = fs.readFileSync(file, 'utf8');
  if ((source.match(pattern) || []).length !== 1) throw new Error('Expected one build identity marker');
  const identity = JSON.stringify({ appVersion: pkg.version, buildSHA: sha, platform: 'ios' });
  fs.writeFileSync(file, source.replace(pattern, '/* MEOWDE_BUILD_START */' + identity + '/* MEOWDE_BUILD_END */'));
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files); else files.push(full);
  }
  return files;
}

async function build({ withWheels }) {
  rm(OUT);
  fs.mkdirSync(OUT, { recursive: true });
  for (const name of fs.readdirSync(ROOT)) {
    const full = path.join(ROOT, name);
    if (fs.statSync(full).isFile() && TOP_LEVEL_EXT.has(path.extname(name))) fs.copyFileSync(full, path.join(OUT, name));
  }
  for (const dir of COPY_DIRS) copyDir(path.join(ROOT, dir), path.join(OUT, dir));
  fs.copyFileSync(path.join(ROOT, 'native', 'native-shell.js'), path.join(OUT, 'assets', 'native-shell.js'));

  // The web serves "/" as the v412 bootstrap through a Vercel rewrite.
  // Capacitor serves "/" as index.html, so the bootstrap becomes index.html
  // and the full app document it loads becomes app-shell.html.
  const shell = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(OUT, APP_SHELL), shell);
  const bootstrap = replaceOnce(fs.readFileSync(path.join(OUT, BOOTSTRAP), 'utf8'), 'fetch("/index.html?v=443"', `fetch("/${APP_SHELL}?v=443"`, BOOTSTRAP);
  fs.writeFileSync(path.join(OUT, 'index.html'), bootstrap);
  fs.writeFileSync(path.join(OUT, BOOTSTRAP), bootstrap);

  let cdnRewrites = 0;
  for (const file of walk(OUT)) {
    if (!/\.(html|js|css)$/.test(file)) continue;
    let text = fs.readFileSync(file, 'utf8');
    const before = text;
    const hits = text.split(PYODIDE_CDN).length - 1;
    if (hits) { text = text.split(PYODIDE_CDN).join(PYODIDE_LOCAL); cdnRewrites += hits; }
    const name = path.relative(OUT, file);
    if (file.endsWith('.html') && !['index.html', BOOTSTRAP].includes(name)) {
      text = text.replace(/<head(\s[^>]*)?>/i, match => match + SHELL_SCRIPT);
      if (!text.includes(SHELL_SCRIPT)) throw new Error(`${name}: no <head> to load native-shell.js`);
    }
    if (text !== before) fs.writeFileSync(file, text);
  }
  if (process.env.MEOWDE_NATIVE_SELFTEST === '1') {
    fs.copyFileSync(path.join(ROOT, 'native', 'native-selftest.js'), path.join(OUT, 'assets', 'native-selftest.js'));
    const appShell = path.join(OUT, APP_SHELL);
    fs.writeFileSync(appShell, replaceOnce(fs.readFileSync(appShell, 'utf8'), SHELL_SCRIPT, SHELL_SCRIPT + '<script src="/assets/native-selftest.js"></script>', APP_SHELL));
  }
  if (cdnRewrites < 3) throw new Error(`Expected at least 3 Pyodide CDN references to rewrite, found ${cdnRewrites}`);
  stampBuild(path.join(OUT, 'assets', 'tester-report.js'));
  const pyodide = await bundlePyodide(withWheels);

  // pyodide/ itself keeps its built-in default URL; every caller passes indexURL explicitly.
  const leftovers = walk(OUT).filter(file => /\.(html|js)$/.test(file) && !path.relative(OUT, file).startsWith('pyodide' + path.sep) && fs.readFileSync(file, 'utf8').includes('cdn.jsdelivr.net/pyodide'));
  if (leftovers.length) throw new Error('Pyodide CDN still referenced: ' + leftovers.map(f => path.relative(OUT, f)).join(', '));
  const bytes = walk(OUT).reduce((sum, file) => sum + fs.statSync(file).size, 0);
  return { cdnRewrites, pyodide, files: walk(OUT).length, megabytes: Math.round(bytes / 1048576 * 10) / 10 };
}

if (require.main === module) {
  build({ withWheels: !process.argv.includes('--no-wheels') })
    .then(result => console.log('native-web ready', JSON.stringify(result)))
    .catch(error => { console.error(error.message); process.exit(1); });
}

module.exports = { build, labPackageClosure, OUT, APP_SHELL, SHELL_SCRIPT, PYODIDE_LOCAL };
