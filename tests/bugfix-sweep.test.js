// @vitest-environment happy-dom
import { createSender } from '../src/background/sender.js';
import { createLeetCodeClient } from '../src/leetcode/client.js';
import { isEditorEdit } from '../src/neetcode/page-adapter.js';
import { restoreFromLog } from '../src/neetcode/panel-logic.js';

const tick = () => new Promise((r) => setTimeout(r, 0));
function slowStorage() {
  let log = {};
  return {
    storage: {
      getLog: async () => { await tick(); return log; },
      setLog: async (l) => { await tick(); log = l; },
      getUserMappings: async () => ({}), setUserMappings: async () => {},
    },
    getLog: () => log,
  };
}
const accepted = (slug, at) => ({ type: 'ACCEPTED', neetcodeSlug: slug, title: slug, lang: 'python', code: 'c', acceptedAt: at });

test('two ACCEPTED messages at once both reach the log', async () => {
  const { storage, getLog } = slowStorage();
  const sender = createSender({ client: {}, storage, table: {}, now: () => 0 });
  await Promise.all([sender.handle(accepted('a', 1)), sender.handle(accepted('b', 2))]);
  expect(Object.keys(getLog()).sort()).toEqual(['a::python', 'b::python']);
});

test('GET_ENTRY returns the latest accepted entry for a problem, or null', async () => {
  const { storage } = slowStorage();
  const sender = createSender({ client: {}, storage, table: {}, now: () => 0 });
  await sender.handle({ ...accepted('a', 1), lang: 'java' });
  await sender.handle({ ...accepted('a', 5), lang: 'python' });
  expect((await sender.handle({ type: 'GET_ENTRY', neetcodeSlug: 'a' })).entry).toMatchObject({ lang: 'python', acceptedAt: 5 });
  expect((await sender.handle({ type: 'GET_ENTRY', neetcodeSlug: 'zzz' })).entry).toBeNull();
});

test('waitForVerdict stops on wall-clock time even when each poll is slow', async () => {
  let t = 0;
  const calls = [];
  const fetch = async () => { calls.push(t); t += 5000; return { ok: true, json: async () => ({ state: 'PENDING' }) }; };
  const client = createLeetCodeClient({ fetch, getCsrfToken: async () => 'x', sleep: async (ms) => { t += ms; }, now: () => t, pollIntervalMs: 1000, pollTimeoutMs: 3000 });
  expect((await client.waitForVerdict('1')).verdictUnknown).toBe(true);
  expect(calls.length).toBeLessThanOrEqual(2);
});

test('Tab and Alt+Up/Down change the code, so they count as edits', () => {
  document.body.innerHTML = '<div class="monaco-editor"><textarea id="t"></textarea></div>';
  const t = document.getElementById('t');
  const ev = (init) => ({ type: 'keydown', target: t, ctrlKey: false, metaKey: false, altKey: false, ...init });
  expect(isEditorEdit(ev({ key: 'Tab' }))).toBe(true);
  expect(isEditorEdit(ev({ key: 'ArrowUp', altKey: true }))).toBe(true);
  expect(isEditorEdit(ev({ key: 'ArrowDown', altKey: true }))).toBe(true);
  expect(isEditorEdit(ev({ key: 'ArrowUp' }))).toBe(false);
});

test('restoreFromLog brings back an earlier Accepted after a page reload', () => {
  const send = { at: 9, statusMsg: 'Accepted', runtime: null, verdictUnknown: false };
  expect(restoreFromLog({ code: 'c', lang: 'java', send })).toEqual({ accepted: { code: 'c', lang: 'java' }, lastSend: send, restored: true });
  expect(restoreFromLog(null)).toBeNull();
});
