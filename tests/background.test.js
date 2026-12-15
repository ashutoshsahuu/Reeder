const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(require.resolve('../'+name),'utf8');

function fixture() {
  let data = {}, listener;
  const browser = {
    storage:{local:{get: async () => structuredClone(data),set:async value => Object.assign(data,structuredClone(value))}},
    runtime:{onMessage:{addListener:fn => listener = fn}},
    commands:{onCommand:{addListener(){}}}
  };
  const context = vm.createContext({browser});
  vm.runInContext(read('parser.js'),context);
  vm.runInContext(read('background.js'),context);
  function send(op,id,backup) {
    return new Promise(resolve => listener({type:'timejump-write',op,id,title:id,raw:'0:00 start',backup},{},resolve));
  }
  return {send,limit:vm.runInContext('MAX_VIDEOS',context),ids:() => data.videos.map(v => v.id)};
}
test('concurrent tabs, touch, eviction and edits', async () => {
  const {send,ids,limit} = fixture();
  const cap = String(limit);
  await Promise.all(Array.from({length:limit},(_,i) => send('save',String(i))));
  assert.equal(ids().length,limit);
  await send('touch','0');
  assert.equal((await send('save',cap)).removed[0].id,'1');
  await send('save','3');
  assert.equal(ids().length,limit);
  assert.deepEqual(ids().slice(0,3),['3',cap,'0']);
  assert.ok(!ids().includes('1'));
});
test('backup merge, invalid import, delete and clear', async () => {
  const {send,ids} = fixture();
  await send('save','a');
  const row = {id:'b',title:'B',raw:'[4:12]'};
  const restore = videos => send('import',undefined,{version:1,videos});
  for (const bad of [[],[row,row],[{...row,raw:'oops'}],[null]]) {
    assert.ok((await restore(bad)).error);
    assert.deepEqual(ids(),['a']);
  }
  await restore([row]);
  assert.deepEqual(ids(),['b','a']);
  await send('delete','b');
  assert.deepEqual(ids(),['a']);
  await send('clear');
  assert.deepEqual(ids(),[]);
});
test('manifests agree on permissions, files and commands', () => {
  const a = JSON.parse(read('manifest.json')), b = JSON.parse(read('manifest.firefox.json'));
  const {background,...base} = a;
  const {background:ff,browser_specific_settings,...other} = b;
  assert.deepEqual(base,other);
  assert.deepEqual(base.permissions,['storage']);
  assert.deepEqual(base.host_permissions,['*://*.youtube.com/*']);
  assert.ok(browser_specific_settings.gecko.id);
  for (const path of [background.service_worker,...ff.scripts,...base.content_scripts[0].js,
    ...base.web_accessible_resources[0].resources,base.action.default_popup,...Object.values(base.icons)]) assert.ok(read(path));
});
