const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('watch navigation, ad guard, player replacement, shortcuts and non-watch cleanup', async () => {
  const location = {pathname:'/watch',href:'https://m.youtube.com/watch?v=abc'};
  let listener, ad = false, active = 0, key, navigate;
  const mockNode = () => ({
    style:{setProperty(){},removeProperty(){}},classList:{toggle(){}},
    attachShadow:mockNode,append(){},setAttribute(){},remove(){active--;},focus(){}
  });
  const makeVideo = () => ({
    paused:true,play(){this.paused = false;},duration:180,currentTime:2,
    addEventListener(){},removeEventListener(){}
  });
  let v = makeVideo();
  const document = {
    title:'Lesson - YouTube',createElement:mockNode,
    documentElement:{append(){active++;}},
    querySelector:s => s.includes('ad-showing') ? ad : s.includes('video') ? v : null,
    addEventListener(name,fn){if (name === 'keydown') key = fn; else navigate = fn;}
  };
  const ext = {
    runtime:{getURL:s => s,onMessage:{addListener:fn => listener = fn}},
    storage:{onChanged:{addListener(){}},local:{get:async () => ({videos:[{id:'abc',raw:'0:00 Start\n0:30 Middle\n1:00 End'}]})}}
  };
  const context = vm.createContext({
    ext,location,document,URL,window:{addEventListener(){}},innerWidth:1200,innerHeight:800,
    setInterval(){},ResizeObserver:class {observe(){} disconnect(){}},
    write:async () => {},button:mockNode,element:mockNode,
    makePanel:() => ({panel:mockNode(),tick(){},focus(){},updateTitle(){}}),
    parseTimestamps:require('../parser')
  });
  vm.runInContext(fs.readFileSync(require.resolve('../content.js'),'utf8'),context);
  const send = (command,time,id) => new Promise(resolve => listener({type:'timejump',command,time,id},{},resolve));
  assert.equal(active,1);
  assert.equal((await send('state')).id,'abc');
  await send('next');
  assert.equal(v.currentTime,30);
  assert.equal(v.paused,false);
  await send('previous');
  assert.equal(v.currentTime,0);
  const old = v;
  v = makeVideo();
  ad = true;
  assert.ok((await send('seek',75)).error);
  assert.equal(v.currentTime,2);
  ad = false;
  await send('seek',75);
  assert.equal(v.currentTime,75);
  assert.equal(old.currentTime,0);
  key({code:'BracketLeft',altKey:true,target:{},preventDefault(){},stopPropagation(){}});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(v.currentTime,30);
  v.duration = Infinity;
  assert.ok((await send('seek',25)).error);
  location.href = 'https://www.youtube.com/watch?v=xyz';
  navigate();
  assert.equal(active,1);
  assert.equal((await send('state')).id,'xyz');
  assert.ok((await send('seek',10,'abc')).error);
  location.pathname = '/shorts/abc';
  navigate();
  assert.equal(active,0);
  assert.ok((await send('state')).error);
});
