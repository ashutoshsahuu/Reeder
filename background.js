if (typeof importScripts === 'function') importScripts('parser.js');
const api = globalThis.browser ?? chrome;
const MAX_VIDEOS = 100;
const valid = item => item && typeof item.id === 'string' && /^[\w-]{1,128}$/.test(item.id)
  && typeof item.title === 'string' && typeof item.raw === 'string'
  && parseTimestamps(item.raw).length > 0;

// Most recently opened first. Serialize mutations so two tabs cannot lose updates.
async function mutate({op, id, title, raw, backup}) {
  const {videos = []} = await api.storage.local.get('videos');
  let next = videos.filter(v => v.id !== id);
  const existing = videos.find(v => v.id === id);
  switch (op) {
    case 'touch':
      if (!existing || existing === videos[0]) return {};
      next.unshift(existing);
      break;
    case 'save':
      if (!valid({id,title,raw})) throw Error('Check the video and timestamps.');
      next.unshift({id,title,raw});
      break;
    case 'delete': break;
    case 'clear': next = []; break;
    case 'import': {
      const rows = backup?.videos;
      if (backup?.version !== 1 || !Array.isArray(rows) || !rows.length ||
          !rows.every(valid) || new Set(rows.map(v => v.id)).size !== rows.length)
        throw Error('Choose a valid, nonempty TimeJump backup.');
      const ids = new Set(rows.map(v => v.id));
      next = rows.map(({id,title,raw}) => ({id,title,raw})).concat(videos.filter(v => !ids.has(v.id)));
      break;
    }
    default: throw Error('Unknown action.');
  }
  const removed = next.splice(MAX_VIDEOS);
  await api.storage.local.set({videos:next});
  return {removed};
}
let queue = Promise.resolve();
api.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.type !== 'timejump-write') return false;
  queue = queue.then(() => mutate(msg)).then(reply, error => reply({error:error.message}));
  return true;
});
api.commands.onCommand.addListener(async command => {
  try {
    const [tab] = await api.tabs.query({active:true,currentWindow:true});
    if (tab) await api.tabs.sendMessage(tab.id, {type:'timejump',command});
  } catch { /* No content script on this tab. */ }
});
