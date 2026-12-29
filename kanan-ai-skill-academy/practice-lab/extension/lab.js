// Runs on the lab page. Links this browser to the signed-in learner, with no code to copy.
const say = m => window.postMessage({ source: 'academy-tracker', ...m }, location.origin);
const ready = async () => { const { key, user } = await chrome.storage.local.get(['key', 'user']); say({ type: 'ready', user: key ? user : null }); };
window.addEventListener('message', async e => {
  if (e.source !== window || e.origin !== location.origin || e.data?.source !== 'academy-lab') return;
  if (e.data.type === 'hello') return ready();
  if (e.data.type === 'pair' && typeof e.data.key === 'string' && typeof e.data.user === 'string') { await chrome.storage.local.set({ key: e.data.key, user: e.data.user }); await ready(); }
});
ready();
