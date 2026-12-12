'use strict';

// Recovery lives outside the page so it also works after a renderer crash.
// A dialog belongs to one navigation; an old answer cannot replace a new page.
function attachLoadRecovery({ window, dialog, home, isAllowed }) {
  const contents = window.webContents;
  let target = home, generation = 0, pending = null, queued = null;
  const alive = () => !window.isDestroyed() && !contents.isDestroyed();
  function load(url) {
    if (!alive() || !isAllowed(url)) return Promise.resolve();
    target = url;
    generation += 1;
    // did-fail-load handles the error; consume the matching rejected promise.
    return contents.loadURL(url).catch(() => {});
  }
  async function recover(url, crashed = false) {
    if (!alive() || !isAllowed(url)) return;
    if (pending) {
      if (pending.generation !== generation) queued = { url, crashed, generation };
      return;
    }
    const token = { generation };
    pending = token;
    let response = 2;
    try {
      ({ response } = await dialog.showMessageBox(window, {
        type: 'warning', title: 'Project: Extinction',
        message: crashed ? 'The page stopped unexpectedly.' : 'This page could not be loaded.',
        detail: crashed ? 'Reload the page to continue, or return to the home page.' :
          'Check your connection and try again, or return to the home page.',
        buttons: ['Retry', 'Home', 'Stay here'], defaultId: 0, cancelId: 2, noLink: true
      }));
    } catch {
      // Closing the app can dismiss the dialog before it returns.
    } finally {
      if (pending === token) pending = null;
    }
    if (!alive()) return;
    if (generation !== token.generation) {
      const next = queued;
      queued = null;
      if (next && next.generation === generation) void recover(next.url, next.crashed);
      return;
    }
    if (response === 0) await load(url);
    else if (response === 1) await load(home);
  }
  function navigation(_event, url, inPlace, mainFrame) {
    if (mainFrame && !inPlace && isAllowed(url)) { target = url; generation += 1; }
  }
  contents.on('did-start-navigation', navigation);
  contents.on('did-redirect-navigation', navigation);
  contents.on('did-fail-load', (_event, code, _description, url, mainFrame) => {
    // ERR_ABORTED (-3) is normal when a new navigation replaces an old one.
    if (mainFrame && code !== -3 && url === target) void recover(url);
  });
  contents.on('did-navigate', (_event, url, statusCode) => {
    if (statusCode >= 400 && url === target) void recover(url);
  });
  contents.on('render-process-gone', (_event, details) => {
    if (details.reason !== 'clean-exit') void recover(target, true);
  });
  return { load };
}
module.exports = { attachLoadRecovery };
