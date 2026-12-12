'use strict';
// Exercise real Electron navigation failures, HTTP errors, and a crashed
// renderer. Test loopback URLs are injected only here, never into the app policy.
const { app, BrowserWindow } = require('electron');
const http = require('node:http');
const assert = require('node:assert/strict');
const { attachLoadRecovery } = require('../recovery.cjs');
app.disableHardwareAcceleration();
let server, win;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(predicate, label) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) { if (predicate()) return; await pause(50); }
  throw new Error(`Timed out: ${label}`);
}
app.whenReady().then(async () => {
  server = http.createServer((request, response) => {
    response.writeHead(request.url === '/unavailable' ? 503 : 200, { 'Content-Type': 'text/html' });
    response.end(`<html><head><title>${request.url === '/unavailable' ? 'Unavailable' : 'Recovered'}</title></head><body>Recovery fixture</body></html>`);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`, home = `${base}/ok`;
  const unused = http.createServer();
  await new Promise(resolve => unused.listen(0, '127.0.0.1', resolve));
  const offline = `http://127.0.0.1:${unused.address().port}/offline`;
  await new Promise(resolve => unused.close(resolve));
  win = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  const wc = win.webContents;
  let prompts = 0, finished = 0, response = 1;
  wc.on('did-finish-load', () => { finished += 1; });
  const recovery = attachLoadRecovery({ window: win, home,
    isAllowed: url => { try { const u = new URL(url); return u.protocol === 'http:' && u.hostname === '127.0.0.1'; } catch { return false; } },
    dialog: { showMessageBox: async (_window, options) => {
      assert.deepEqual(options.buttons, ['Retry', 'Home', 'Stay here']); prompts += 1; return { response };
    } }
  });
  await recovery.load(offline);
  await until(() => prompts === 1 && wc.getURL() === home && wc.getTitle() === 'Recovered' && !wc.isLoading(), 'network failure -> Home');
  const beforeHttp = finished;
  await recovery.load(`${base}/unavailable`);
  await until(() => prompts === 2 && finished > beforeHttp && wc.getURL() === home && wc.getTitle() === 'Recovered' && !wc.isLoading(), 'HTTP 503 -> Home');
  const beforeCrash = finished;
  response = 0;
  wc.forcefullyCrashRenderer();
  await until(() => prompts === 3 && finished > beforeCrash && wc.getURL() === home && wc.getTitle() === 'Recovered' && !wc.isLoading(), 'renderer crash -> Retry');
  console.log('PASS real Electron: network failure, HTTP 503, renderer crash, and successful recovery');
  win.destroy();
  await new Promise(resolve => server.close(resolve));
  app.exit(0);
}).catch(error => {
  console.error(error);
  if (win && !win.isDestroyed()) win.destroy();
  if (server) server.close();
  app.exit(1);
});
