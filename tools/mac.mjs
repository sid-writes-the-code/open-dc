// node tools/mac.mjs [arm64|x64 ...]   Mac app in release/, with the static build inside. Default: this computer's chip. Runs on a Mac or on Linux.
import { packager } from '@electron/packager'; import { execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { ROOT } from './build.mjs';
const ELECTRON = '45.8.2', out = ROOT + '/release', arch = process.argv.slice(2), pkg = JSON.parse(fs.readFileSync(ROOT + '/package.json', 'utf8'));
if (!arch.length) arch.push(process.arch); const bad = arch.find(a => !['arm64', 'x64'].includes(a)); if (bad) { console.error('Unknown chip ' + bad + ': use arm64 (Apple) or x64 (Intel)'); process.exit(1); }
const run = (c, ...a) => execFileSync(c, a, { stdio: ['ignore', 'ignore', 'inherit'] });

run(process.execPath, ROOT + '/tools/build.mjs', ROOT + '/dist');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'open-dc-')), src = tmp + '/app', web = tmp + '/web';
try {
  fs.mkdirSync(src); fs.copyFileSync(ROOT + '/desktop/main.mjs', src + '/main.mjs'); fs.writeFileSync(src + '/package.json', JSON.stringify({ name: pkg.name, productName: 'Open DC', version: pkg.version, type: 'module', main: 'main.mjs' }));
  fs.cpSync(ROOT + '/dist', web, { recursive: true });
  const dirs = await packager({ dir: src, name: 'Open DC', platform: 'darwin', arch, electronVersion: ELECTRON, out, overwrite: true, prune: false, asar: true, icon: ROOT + '/desktop/icon.icns', extraResource: [web], appBundleId: 'org.opendc.app', appCategoryType: 'public.app-category.simulation-games' });
  for (const d of dirs) { const a = d + '/Open DC.app';
    // Packaging breaks Electron's own signature, and Apple chips refuse an app whose signature is broken. This one names no developer.
    if (process.platform === 'darwin') run('codesign', '--force', '--deep', '--sign', '-', a); else run(process.env.RCODESIGN || 'rcodesign', 'sign', a);
    console.log(path.relative(process.cwd(), a)); }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
