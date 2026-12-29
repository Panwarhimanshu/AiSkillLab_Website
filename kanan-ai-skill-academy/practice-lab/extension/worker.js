// The only part that talks to the lab, and only to the address in the manifest.
const LAB = 'http://127.0.0.1:4000';
async function ask(path, body) {
  const { key } = await chrome.storage.local.get('key');
  if (!key) return null;
  try {
    const r = await fetch(LAB + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-academy-tracker': key }, body: JSON.stringify(body) });
    if (r.status === 401) await chrome.storage.local.remove(['key', 'user']);
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return;
  if (m.type === 'status') { ask('/tracker/status', { file: m.file }).then(reply); return true; }
  if (m.type === 'events') { ask('/tracker/events', { file: m.file, events: m.events }).then(reply); return true; }
});
