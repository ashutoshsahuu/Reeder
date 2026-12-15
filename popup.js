(async () => {
  const [tab] = await ext.tabs.query({active:true,currentWindow:true});
  let id;
  const send = (command,time) => ext.tabs.sendMessage(tab.id,{type:'timejump',id,command,time});
  const state = await send('state').catch(() => ({}));
  id = state.id;
  const ui = makePanel(document.body,{
    id,title:state.title || '',message:state.error || 'Open a YouTube video. Refresh tabs opened before installation.'
  },send,() => window.close(),true);
  const label = element('label','preference');
  const check = element('input');
  check.type = 'checkbox';
  label.append(check,' Show floating icon on YouTube');
  document.body.append(label);
  check.checked = (await ext.storage.local.get('showIcon')).showIcon !== false;
  check.onchange = () => ext.storage.local.set({showIcon:check.checked});
  ext.storage.onChanged.addListener((changes,area) => {
    if (area !== 'local') return;
    if (changes.showIcon) check.checked = changes.showIcon.newValue !== false;
    ui.load();
  });
  if (id) {
    await write('touch',{id}).catch(e => ui.notify(e.message));
    ui.tick(state.time || 0);
    setInterval(async () => {
      const update = await send('state').catch(() => ({}));
      if (update.id !== id) return location.reload();
      if (Number.isFinite(update.time)) ui.tick(update.time);
    },400);
  }
})();
