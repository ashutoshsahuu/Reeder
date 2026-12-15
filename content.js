(() => {
  let id, host, ui, launcher, player, position, expanded = false, visible = true, last = 0;
  const videoId = () => location.pathname === '/watch' && new URL(location.href).searchParams.get('v') || '';
  const title = () => document.title.replace(/^\(\d+\)\s*/, '').replace(/\s*- YouTube$/, '') || id;
  function media() {
    const v = document.querySelector('#movie_player video.html5-main-video') || document.querySelector('video');
    if (player !== v) {
      player?.removeEventListener('timeupdate',onTime);
      player = v;
      player?.addEventListener('timeupdate',onTime);
      last = -Infinity;
    }
    return v;
  }
  const ad = () => document.querySelector('#movie_player.ad-showing, #movie_player.ad-interrupting');
  function onTime() {
    if (performance.now() - last < 200 || !expanded || ad()) return;
    last = performance.now();
    ui?.tick(player.currentTime);
  }
  function place() {
    if (!host) return;
    const maxX = Math.max(0,innerWidth - 48), maxY = Math.max(0,innerHeight - 48);
    const x = Math.max(0,Math.min(maxX,position ? maxX * position.x : maxX - 22));
    const y = Math.max(0,Math.min(maxY,position ? maxY * position.y : maxY - 24));
    launcher.style.left = x + 'px';
    launcher.style.top = y + 'px';
    const p = ui.panel;
    // Leave the launcher clickable even when dragged into the middle.
    const available = Math.max(y - 14,innerHeight - y - 62);
    p.style.maxHeight = 'min(70vh,' + Math.max(110,available) + 'px)';
    const w = p.offsetWidth, h = p.offsetHeight;
    p.style.left = Math.max(6,Math.min(innerWidth - w - 6,x + 48 - w)) + 'px';
    const above = y >= h + 14;
    p.style.top = Math.max(6,Math.min(innerHeight - h - 6,above ? y - h - 8 : y + 56)) + 'px';
    p.style.transformOrigin = above ? 'bottom right' : 'top right';
  }
  function toggle(open) {
    if (!host) return;
    expanded = open;
    launcher.hidden = !visible;
    launcher.setAttribute('aria-expanded',String(open));
    ui.panel.inert = !open;
    ui.panel.classList.toggle('open',open);
    place();
    if (open) {
      ui.tick(media()?.currentTime || 0,true);
      ui.focus();
    } else if (visible) launcher.focus({preventScroll:true});
  }
  function drag(b) {
    let down, moved = false;
    function move(x,y) {
      position = {x:Math.max(0,Math.min(1,x/Math.max(1,innerWidth-48))),
                  y:Math.max(0,Math.min(1,y/Math.max(1,innerHeight-48)))};
      place();
    }
    const remember = () => ext.storage.local.set({position});
    b.onpointerdown = e => {
      if (e.button !== 0) return;
      moved = false;
      down = {x:e.clientX,y:e.clientY,left:b.offsetLeft,top:b.offsetTop};
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove = e => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!moved && Math.hypot(dx,dy) < 4) return;
      moved = true;
      move(down.left + dx,down.top + dy);
    };
    b.onpointerup = b.onpointercancel = () => {
      if (down && moved) remember();
      down = null;
    };
    b.onkeydown = e => {
      const delta = {ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];
      if (!delta) return;
      e.stopPropagation();
      e.preventDefault();
      move(b.offsetLeft + delta[0],b.offsetTop + delta[1]);
      remember();
    };
    b.onclick = e => { if (!moved || !e.detail) toggle(!expanded); moved = false; };
  }
  let observer;
  function navigate() {
    const next = videoId();
    if (id === next) {
      if (host) { media(); ui.updateTitle(title()); }
      return;
    }
    const reopen = expanded;
    observer?.disconnect();
    host?.remove();
    player?.removeEventListener('timeupdate',onTime);
    host = ui = player = null;
    expanded = false;
    id = next;
    if (!id) return;
    const target = host = document.createElement('div');
    target.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;z-index:2147483646!important;pointer-events:none!important';
    const root = host.attachShadow({mode:'closed'});
    const css = element('link');
    css.rel = 'stylesheet';
    css.href = ext.runtime.getURL('content.css');
    target.style.setProperty('display','none','important');
    css.onload = () => { target.style.removeProperty('display'); place(); };
    launcher = button('','Toggle TimeJump. Use arrow keys to move.',null,'launcher');
    launcher.setAttribute('aria-expanded','false');
    drag(launcher);
    root.append(css,launcher);
    ui = makePanel(root,{id,title:title()},(command,time) => handle({command,time,id:next}),() => toggle(false));
    ui.panel.inert = true;
    document.documentElement.append(host);
    observer = new ResizeObserver(place);
    observer.observe(ui.panel);
    media();
    place();
    write('touch',{id}).catch(e => ui?.notify(e.message));
    ext.storage.local.get(['showIcon','position']).then(data => {
      if (target !== host) return;
      visible = data.showIcon !== false;
      position = data.position;
      launcher.hidden = !visible;
      place();
    });
    if (reopen) toggle(true);
  }
  async function handle({command,time,id:expected}) {
    navigate();
    if (!id || expected && id !== expected) return {error:'Open a regular YouTube watch video and reopen TimeJump.'};
    if (command === 'toggle') { toggle(!expanded); return {}; }
    if (command === 'state') return {id,title:title(),time:ad() ? undefined : media()?.currentTime};
    if (command === 'next' || command === 'previous') {
      const {videos} = await ext.storage.local.get('videos');
      const entries = parseTimestamps(videos?.find(v => v.id === id)?.raw || '');
      const now = media()?.currentTime || 0;
      const points = [...new Set(entries.map(e => e.seconds))];
      const index = points.findIndex(s => s > now);
      const next = index < 0 ? points.length : index;
      time = points[command === 'next' ? next : next - 2];
      if (time === undefined) return {error:points.length ? 'No more timestamps in that direction.' : 'Paste timestamps first.'};
    }
    const v = media();
    if (id !== videoId() || !v || !Number.isFinite(time) || time < 0 || ad())
      return {error:'Wait for the video or ad to finish loading.'};
    if (!Number.isFinite(v.duration) || document.querySelector('#movie_player.ytp-live'))
      return {error:'Seeking is unavailable for live or loading videos.'};
    if (time > v.duration) return {error:'That timestamp is beyond the video.'};
    try {
      v.currentTime = time;
      ui.tick(time,true);
      if (v.paused) await v.play();
      return {time};
    } catch { return {error:'Press Play on the video and try again.'}; }
  }
  ext.runtime.onMessage.addListener((msg,sender,reply) => {
    if (msg?.type !== 'timejump') return false;
    handle(msg).then(reply,e => reply({error:e.message}));
    return true;
  });
  ext.storage.onChanged.addListener((changes,area) => {
    if (area !== 'local' || !host) return;
    if (changes.videos) ui.load();
    if (changes.showIcon) {
      visible = changes.showIcon.newValue !== false;
      launcher.hidden = !visible;
      ui.load();
      if (!visible) toggle(false);
    }
    if (changes.position) { position = changes.position.newValue; place(); }
  });
  document.addEventListener('keydown',e => {
    if (!host || e.isComposing) return;
    if (e.key === 'Escape' && expanded) { toggle(false); return; }
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const command = {BracketLeft:'previous',BracketRight:'next',KeyT:'toggle'}[e.code];
    if (command) {
      e.preventDefault();
      e.stopPropagation();
      handle({command}).then(r => { if (r.error && expanded) ui.notify(r.error); });
    }
  },true);
  window.addEventListener('resize',place);
  document.addEventListener('yt-navigate-finish',navigate);
  setInterval(navigate,900);
  navigate();
})();
