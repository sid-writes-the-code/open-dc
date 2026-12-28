// Mac app shell: one window that shows the static build from inside the app bundle. Nothing is fetched from the network.
import { app, BrowserWindow, Menu, clipboard, net, protocol, session, shell } from 'electron';
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.resolve(HERE, '../dist');
const HOME = 'app://open-dc/index.html';
const ALLOW = new Set(['pointerLock', 'fullscreen', 'clipboard-sanitized-write']);
let win = null;

// A real origin (not file://), so that fetch, workers and saved settings work as they do on a web host.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu'); // Intel MacBook Pros have two graphics chips

const serve = async q => {
  let f; try { f = path.join(WEB, decodeURIComponent(new URL(q.url).pathname)); } catch { return new Response(null, { status: 400 }); }
  if (!f.startsWith(WEB + path.sep)) return new Response(null, { status: 403 });
  try { return await net.fetch(pathToFileURL(f).href); } catch { return new Response(null, { status: 404 }); }
};

const freeName = (dir, name) => { const { name: n, ext } = path.parse(name); let f = path.join(dir, name); for (let i = 2; fs.existsSync(f); i++) f = path.join(dir, `${n}-${i}${ext}`); return f; };

/** go to a link made with "Copy a link to this spot" */
const goToCopied = async () => { const h = /#@[-\w.,]+/.exec(await clipboard.readText())?.[0]; if (h && win) win.webContents.executeJavaScript(`location.hash = ${JSON.stringify(h)}; 0`); else shell.beep(); };

const menu = () => Menu.buildFromTemplate([
  { role: 'appMenu' },
  { label: 'File', submenu: [{ label: 'Go to Copied Link', accelerator: 'CmdOrCtrl+Shift+V', click: goToCopied }, { type: 'separator' }, { role: 'close' }] },
  { role: 'editMenu' },
  { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }, { type: 'separator' }, { role: 'toggleDevTools' }] },
  { role: 'windowMenu' },
]);

const open = () => {
  win = new BrowserWindow({ width: 1440, height: 900, minWidth: 800, minHeight: 500, show: false, backgroundColor: '#0e1420', title: 'Open DC', webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } });
  win.once('ready-to-show', () => win.show()); win.on('closed', () => { win = null; });
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://open-dc/')) { e.preventDefault(); if (url.startsWith('https://')) shell.openExternal(url); } });
  win.loadURL(HOME);
};

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    const s = session.defaultSession; protocol.handle('app', serve);
    s.setPermissionRequestHandler((_, p, done) => done(ALLOW.has(p))); s.setPermissionCheckHandler((_, p) => ALLOW.has(p));
    s.on('will-download', (_, item) => item.setSavePath(freeName(app.getPath('downloads'), item.getFilename()))); // photos
    Menu.setApplicationMenu(menu()); open();
  });
}
