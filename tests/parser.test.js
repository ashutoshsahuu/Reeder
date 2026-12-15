const test = require('node:test');
const assert = require('node:assert/strict');
const parse = require('../parser');

test('sample sorts globally, retaining its original heading', () => {
  const section = 'Hours 4 to 6: Advanced Arrays, Strings, and OOP Concepts';
  const items = parse(section + `
     [04:12:30] - Jagged and 3D Array
     [04:18:08] - Drawbacks of Array
     12:45 Intro
     1:02:03 - Outro`);
  assert.deepEqual(items.map(i => [i.seconds,i.title]),[
    [765,'Intro'],[3723,'Outro'],[15150,'Jagged and 3D Array'],[15488,'Drawbacks of Array']
  ]);
  assert.ok(items.every(i => i.section === section));
});
test('bracket alone and a colon in a title', () => {
  assert.deepEqual(parse('[4:12]')[0],{label:'4:12',seconds:252,title:'Untitled',section:''});
  assert.equal(parse('4:12: Lesson: Arrays')[0].title,'Lesson: Arrays');
  assert.equal(parse('Java: Part 1 | [1:02:03]')[0].seconds,3723);
});
test('delimiters and times on either end', () => {
  for (const sep of [' - ',' – ',':','|',' ',' — ']) {
    for (const label of ['04:12','[4:12]','00:04:12','[00:04:12]']) {
      for (const line of [label+sep+'Foo','Foo'+sep+label]) {
        assert.equal(parse(line)[0].title,'Foo',line);
        assert.equal(parse(line)[0].seconds,252,line);
      }
    }
  }
});
test('duplicates preserve paste order and sections after sort', () => {
  const out = parse('A\r\n2:00 end\r\n1:00 alpha\n B \n \n  1:00 beta  ');
  assert.deepEqual(out.map(i => i.section+i.title),['Aalpha','Bbeta','Aend']);
});
test('invalid times, prose and blanks alone create no chapters', () => {
  assert.deepEqual(parse('  \n01:60 Bad\n1:70:23 Bad\nBad 2:01:88\nExample 1:23 here\n[0:00'),[]);
});
test('zero, long minutes and literal markup', () => {
  assert.deepEqual(parse('120:01 end\n0:00 <b>start</b>').map(i => i.seconds),[0,7201]);
  assert.equal(parse('0:00 <b>start</b>')[0].title,'<b>start</b>');
});
