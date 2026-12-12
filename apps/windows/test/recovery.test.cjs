'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { attachLoadRecovery } = require('../recovery.cjs');
const { HOME, allowed, isMapUrl } = require('../navigation.cjs');
const MAP = 'https://universal-gaming.github.io/UGN-Project-Extintion-Map/?edition=71';
const settle = () => new Promise(resolve => setImmediate(resolve));
function fixture() {
  const contents = new EventEmitter(), loads = [], prompts = [];
  let destroyed = false, answer;
  contents.isDestroyed = () => destroyed;
  contents.loadURL = async url => { loads.push(url); };
  const window = { webContents: contents, isDestroyed: () => destroyed };
  const dialog = { showMessageBox: async (_window, options) => {
    prompts.push(options);
    return new Promise(resolve => { answer = response => resolve({ response }); });
  } };
  const recovery = attachLoadRecovery({ window, dialog, home: HOME, isAllowed: allowed });
  return { contents, loads, prompts, recovery,
    start: url => contents.emit('did-start-navigation', {}, url, false, true),
    fail: (url = MAP, code = -106, main = true) => contents.emit('did-fail-load', {}, code, 'failed', url, main),
    answer: n => answer(n), destroy: () => { destroyed = true; } };
}
test('network recovery retries the complete URL', async () => {
  const f = fixture(); f.start(MAP); f.fail();
  assert.deepEqual(f.prompts[0].buttons, ['Retry', 'Home', 'Stay here']);
  f.answer(0); await settle(); assert.deepEqual(f.loads, [MAP]);
});
test('subresources and deliberately aborted loads do not interrupt users', () => {
  const f = fixture(); f.start(MAP); f.fail(MAP, -106, false); f.fail(MAP, -3);
  assert.equal(f.prompts.length, 0);
});
test('an old dialog and a late error cannot replace a newer navigation', async () => {
  const f = fixture(); f.start(MAP); f.fail(); f.start(HOME); f.answer(0); await settle();
  assert.deepEqual(f.loads, []); f.fail(MAP); assert.equal(f.prompts.length, 1);
});
test('redirect failures retry the actual final destination', async () => {
  const f = fixture(); f.start(HOME);
  f.contents.emit('did-redirect-navigation', {}, MAP, false, true); f.fail();
  f.answer(0); await settle(); assert.deepEqual(f.loads, [MAP]);
});
test('a newer failed navigation gets recovery after an older dialog closes', async () => {
  const f = fixture(); f.start(MAP); f.fail(); f.start(HOME); f.fail(HOME);
  assert.equal(f.prompts.length, 1); f.answer(0); await settle();
  assert.equal(f.prompts.length, 2); assert.deepEqual(f.loads, []);
  f.answer(0); await settle(); assert.deepEqual(f.loads, [HOME]);
});
test('Home recovery uses the trusted homepage', async () => {
  const f = fixture(); f.start(MAP); f.fail(); f.answer(1); await settle();
  assert.deepEqual(f.loads, [HOME]);
});
test('duplicate errors share a dialog and app closure prevents a reload', async () => {
  const f = fixture(); f.start(MAP); f.fail(); f.fail(); assert.equal(f.prompts.length, 1);
  f.destroy(); f.answer(0); await settle(); assert.deepEqual(f.loads, []);
});
test('HTTP failure and renderer crash provide recovery', async () => {
  const f = fixture(); f.start(MAP); f.contents.emit('did-navigate', {}, MAP, 503);
  assert.equal(f.prompts.length, 1); f.answer(2); await settle();
  f.contents.emit('render-process-gone', {}, { reason: 'crashed' });
  assert.equal(f.prompts.length, 2); f.answer(2); await settle();
});
test('normal renderer shutdown does not show an error', () => {
  const f = fixture(); f.contents.emit('render-process-gone', {}, { reason: 'clean-exit' });
  assert.equal(f.prompts.length, 0);
});
test('rejected load promise is consumed and untrusted targets are rejected', async () => {
  const f = fixture(); let called = 0;
  f.contents.loadURL = async () => { called += 1; throw new Error('offline'); };
  await f.recovery.load(HOME); await f.recovery.load('file:///etc/passwd');
  assert.equal(called, 1); assert.equal(f.prompts.length, 0);
});
test('trusted hosts remain usable and deceptive origins are rejected', () => {
  for (const u of [HOME, MAP, 'https://discord.universalgaming.us/']) assert.equal(allowed(u), true);
  for (const u of ['https://universalgaming.us.evil.test/', 'https://eviluniversalgaming.us/',
    'https://x@universalgaming.us/', 'http://universalgaming.us/', 'javascript:alert(1)',
    'https://universalgaming.us:8443/']) assert.equal(allowed(u), false, u);
  assert.equal(isMapUrl(MAP), true);
  assert.equal(isMapUrl('https://evil.test/UGN-Project-Extintion-Map/'), false);
});
test('the actual entrypoint creates a fresh preview profile before setting userData', () => {
  const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
  const vm = require('node:vm');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'extinction-first-launch-'));
  let profile;
  try {
    const electron = { app: {
      setName() {}, getPath: () => root,
      setPath: (name, value) => { assert.equal(name, 'userData'); assert.ok(fs.statSync(value).isDirectory()); profile = value; },
      setAppUserModelId() {}, whenReady: () => ({ then() {} }), on() {}
    }, nativeImage: { createFromPath: () => ({}) } };
    const entry = path.resolve(__dirname, '../main.cjs');
    vm.runInNewContext(fs.readFileSync(entry, 'utf8'), {
      require: name => name === 'electron' ? electron : name.startsWith('./') ? require(path.resolve(path.dirname(entry), name)) : require(name),
      __dirname: path.dirname(entry)
    }, { filename: entry });
    assert.equal(profile, path.join(root, 'Project Extinction Preview'));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
