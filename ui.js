const ext = globalThis.browser ?? chrome;
function element(tag, cls = '', text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function button(text, label, action, cls = '') {
  const b = element('button',cls,text);
  b.title = label;
  b.setAttribute('aria-label',label);
  b.onclick = action;
  return b;
}
const paths = {
  back:'M20 12H4m7-7-7 7 7 7',
  edit:'M4 20l4.6-1 11-11a2.9 2.9 0 0 0-4.1-4.1l-11 11L4 20Zm9-13.5 4.1 4.1',
  settings:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm6 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  minimize:'M5 12h14', close:'M6 6l12 12M6 18 18 6',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 21 21',
  previous:'M6 5v14M18 5l-9 7 9 7Z', next:'M18 5v14M6 5l9 7-9 7Z',
  plus:'M5 12h14M12 5v14',
  list:'M9 6h12M9 12h9M9 18h6M3 6h.5M3 12h.5M3 18h.5',
  save:'M4 12l5 5L20 6',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v2q0 2 2 2h12q2 0 2-2v-2',
  upload:'M12 15V3m-5 5 5-5 5 5M4 16v2q0 2 2 2h12q2 0 2-2v-2',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6'
};
function glyph(key) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  const path = document.createElementNS(ns,'path');
  path.setAttribute('d',paths[key]);
  svg.append(path);
  return svg;
}
function control(key,label,action,text = '',cls = 'icon') {
  const b = button(text,label,action,cls);
  b.prepend(glyph(key));
  return b;
}
async function write(op, fields = {}) {
  const result = await ext.runtime.sendMessage({type:'timejump-write',op,...fields});
  if (!result || result.error) throw Error(result?.error || 'Reload the page and try again.');
  return result.removed || [];
}
function makePanel(root, video, send, close, popup = false) {
  const panel = element('section','panel');
  panel.setAttribute('aria-label','TimeJump');
  const head = element('header'), body = element('div','body'), foot = element('footer');
  const status = element('div','status');
  status.setAttribute('role','status');
  const subtitle = element('div','subtitle');
  panel.append(head,subtitle,body,status,foot);
  root.append(panel);
  let entries = [], raw = '', mode, current = -1, seconds = 0, query = '', shown = true;
  let rows = new Map(), list, timer, revision = 0;
  const notify = text => {
    clearTimeout(timer);
    status.textContent = text;
    timer = setTimeout(() => status.textContent = '',6500);
  };
  const fail = e => notify(e.message || 'Could not complete that action.');
  const focus = () => (panel.querySelector('textarea,input[type=search]') || panel.querySelector('button'))?.focus({preventScroll:true});
  function view(name, title) {
    mode = name;
    body.replaceChildren();
    foot.replaceChildren();
    head.replaceChildren();
    rows.clear();
    current = -1;
    notify('');
    if (name !== 'list') head.append(control('back','Back to timestamps',back));
    head.append(element('strong','',title));
    if (name === 'list') {
      if (video.id) head.append(control('edit','Edit timestamps',edit));
      head.append(control('settings','Settings',settings));
    }
    head.append(control(popup ? 'close' : 'minimize',popup ? 'Close popup' : 'Minimize',close));
    subtitle.textContent = video.title;
    subtitle.title = video.title;
  }
  function tick(time, force = false) {
    seconds = time;
    if (mode !== 'list') return;
    let lo = 0, hi = entries.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (entries[mid].seconds <= time) lo = mid + 1;
      else hi = mid;
    }
    if (!force && current === lo - 1) return;
    rows.get(current)?.removeAttribute('aria-current');
    current = lo - 1;
    const row = rows.get(current);
    if (!row) return;
    row.setAttribute('aria-current','true');
    const y = row.offsetTop;
    if (y < list.scrollTop || y + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = Math.max(0,y - list.clientHeight / 3);
  }
  async function jump(command, time) {
    try {
      const reply = await send(command,time);
      if (reply.error) notify(reply.error);
      else tick(reply.time,true);
    } catch { notify('Refresh this YouTube tab and reopen TimeJump.'); }
  }
  function renderRows() {
    list.replaceChildren();
    rows.clear();
    let group;
    const filter = query.trim().toLowerCase();
    entries.forEach(({label,title,section,seconds},i) => {
      if (![label,title,section].join(' ').toLowerCase().includes(filter)) return;
      if (section && group !== section) list.append(element('h3','',section));
      group = section;
      const row = button('',label + ' ' + title,() => jump('seek',seconds),'row');
      row.append(element('span','time',label),element('span','name',title));
      rows.set(i,row);
      list.append(row);
    });
    if (!rows.size) list.append(element('p','empty','No matching timestamps.'));
    tick(seconds,true);
  }
  function home() {
    view('list','TimeJump');
    head.prepend(element('span','brand'));
    if (!video.id || !entries.length) {
      const empty = element('div','empty');
      empty.append(glyph('list'),element('h2','',video.id ? 'No timestamps yet' : 'Open a video'),
        element('p','',video.id ? 'Paste timestamps from the comments to jump between chapters.' : video.message));
      if (video.id) empty.append(control('plus','Paste timestamps',edit,'Paste timestamps','primary'));
      body.append(empty);
      return;
    }
    const search = element('input');
    search.type = 'search';
    search.placeholder = 'Search timestamps…';
    search.setAttribute('aria-label','Search timestamps');
    search.value = query;
    search.oninput = () => { query = search.value; renderRows(); };
    list = element('div','list');
    const field = element('div','search');
    field.append(glyph('search'),search);
    body.append(field,list);
    foot.append(control('previous','Previous timestamp',() => jump('previous')),
      control('plus','Add timestamps',edit,'Add timestamps','accent'),
      control('next','Next timestamp',() => jump('next')));
    renderRows();
  }
  function back() { home(); focus(); }
  async function load() {
    const token = ++revision;
    try {
      const data = await ext.storage.local.get(['videos','showIcon']);
      if (token !== revision) return;
      shown = data.showIcon !== false;
      const value = data.videos?.find(v => v.id === video.id)?.raw || '';
      const changed = raw !== value;
      raw = value;
      entries = parseTimestamps(raw);
      if (!mode || (changed && mode === 'list')) home();
      if (mode === 'settings') panel.querySelector('input[type=checkbox]').checked = shown;
    } catch (e) { fail(e); }
  }
  async function commit(op, fields) {
    try {
      const removed = await write(op,fields);
      query = '';
      await load();
      back();
      if (removed.length) notify('Video limit reached. Removed ' + removed.map(v => v.title || v.id).join(', '));
      else notify(({save:'Timestamps saved.',delete:'List deleted.',clear:'All lists cleared.',import:'Backup imported.'})[op]);
    } catch (e) { fail(e); }
  }
  function edit() {
    view('edit','Paste timestamps');
    const input = element('textarea');
    input.value = raw;
    input.placeholder = 'Chapter one\n0:00 Introduction\n[4:12] – First example';
    input.setAttribute('aria-label','Paste or edit timestamps');
    const count = element('div','count');
    count.setAttribute('aria-live','polite');
    const save = control('save','Save timestamps',() => commit('save',{id:video.id,title:video.title,raw:input.value}),'Save','primary');
    input.oninput = () => {
      const parsed = parseTimestamps(input.value);
      const groups = new Set(parsed.map(e => e.section).filter(Boolean)).size;
      count.textContent = (parsed.length ? '✓ ' : '') + parsed.length + ' timestamp' + (parsed.length === 1 ? '' : 's') +
        ' found, ' + groups + ' section' + (groups === 1 ? '' : 's');
      save.disabled = !parsed.length;
    };
    body.append(input,count);
    foot.append(button('Cancel','Cancel editing',back),save);
    input.oninput();
    input.focus();
    input.setSelectionRange(raw.length,raw.length);
  }
  function settings() {
    view('settings','Settings');
    const box = element('div','options');
    const label = element('label'), check = element('input');
    label.hidden = popup;
    check.type = 'checkbox';
    check.checked = shown;
    check.onchange = () => ext.storage.local.set({showIcon:check.checked}).catch(fail);
    label.append(check,' Show floating icon on YouTube');
    const file = element('input');
    file.type = 'file';
    file.accept = '.json,application/json';
    file.hidden = true;
    const confirm = (message,op,fields) => {
      if (mode !== 'settings') return;
      box.inert = true;
      const cancel = button('Cancel','Cancel',settings);
      foot.replaceChildren(cancel,button('Confirm','Confirm',() => commit(op,fields),'danger'));
      status.textContent = message;
      clearTimeout(timer);
      cancel.focus();
    };
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      try {
        if (f.size > 64 * 1024 * 1024) throw Error();
        const backup = JSON.parse(await f.text());
        confirm('Merge backup? Imported lists replace matching videos and may evict older lists.','import',{backup});
      } catch { notify('Choose a valid JSON file under 64 MB.'); }
      file.value = '';
    };
    async function download() {
      try {
        const {videos = []} = await ext.storage.local.get('videos');
        if (!videos.length) return notify('No saved lists to export.');
        const a = element('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify({version:1,videos},null,2)],{type:'application/json'}));
        a.download = 'timejump.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href),30000);
      } catch (e) { fail(e); }
    }
    box.append(label,file,control('download','Export JSON',download,'Export JSON','option'),control('upload','Import JSON',() => file.click(),'Import JSON','option'));
    if (raw) box.append(control('trash','Delete current list',() => confirm('Delete this video’s timestamps?','delete',{id:video.id}),"Delete this video's list",'option danger'));
    box.append(control('trash','Clear all saved lists',() => confirm('Delete all saved timestamp lists?','clear'),'Clear all','option danger'));
    body.append(box);
    focus();
  }
  panel.addEventListener('keydown',e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  load();
  return {panel,load,tick,focus,notify,updateTitle(t){if (t !== video.title) subtitle.title = subtitle.textContent = video.title = t;}};
}
