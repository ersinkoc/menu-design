import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {randomUUID} from 'node:crypto';

// Each demo must still work when opened as a single file.
function demo(file, iconTable) {
  const html = readFileSync(new URL('../' + file, import.meta.url), 'utf8').replaceAll('\r\n','\n');
  const code = html.match(/const MenuExchange=[\s\S]*?\/\/ End shared Menu Design JSON v1\./)[0];
  const sync = html.match(/function connectMenus\([\s\S]*?\/\/ End shared menu mode\./)[0];
  const icons = html.split('const ' + iconTable + '={')[1].split('\n};')[0];
  return {
    code, sync,
    icons: runInNewContext('({' + icons + '})'),
    codec: runInNewContext(code + '\nMenuExchange', {URL, crypto:{randomUUID}})
  };
}
const orbit = demo('Orbit-FAB.html', 'symbols');
const rail = demo('Stacked-Rail.html', 'paths');
const json = value => JSON.parse(JSON.stringify(value));
const read = (demo, value) => json(demo.codec.read(json(value), demo.icons));

test('both standalone files implement the same contract and icon keys', () => {
  assert.equal(orbit.code, rail.code);
  assert.equal(orbit.sync, rail.sync);
  assert.deepEqual(Object.keys(orbit.icons).sort(), Object.keys(rail.icons).sort());
});

const orbitProfile = {...orbit.codec.orbitDefaults, direction:-1, exitStyle:'wave'};
const railProfile = {...rail.codec.railDefaults, railWidth:0, railOpenEffect:'fold'};
const legacyOrbit = {
  format:'orbit-menu-backup', version:1,
  profiles:[{id:'p1', name:'Shared', appearance:orbitProfile}],
  menu:{
    blank:false, night:true, anchor:{x:0.8,y:0.35}, appearance:orbitProfile, profileId:'p1',
    tree:[{name:'One', symbol:'work', sample:false, profileId:'p1', color:'#7182ff',
      children:[{name:'Two', symbol:'folder', appearance:{spin:false},
        children:[{name:'Three', symbol:'folder',
          children:[{name:'Four', symbol:'folder', profileId:'p1',
            children:[{name:'Example', symbol:'git', url:'https://example.org/'}]}]}]}]}]
  }
};
const legacyRail = {
  format:'stacked-rail-backup', version:1,
  profiles:[{id:'p2', name:'Shared', settings:railProfile},
    {id:'p3', name:'Unused', settings:rail.codec.railDefaults}],
  categories:{root:{settings:rail.codec.railDefaults}, n1:{profileId:'p2'}, n2:{profileId:'p2'}},
  menu:[
    {id:'n1', name:'Group', icon:'cart', custom:true, children:Array.from({length:15}, (_,i) =>
      ({id:'l'+i, name:'Link '+i, icon:'truck', url:'https://example.org/'+i, newTab:i%2===0}))},
    {id:'n2', name:'Other', icon:'store', children:[{id:'n3',name:'Sample',icon:'ticket'}]}
  ]
};

test('legacy Orbit to Rail and back preserves four levels, profile links and overrides', () => {
  const file = read(rail, legacyOrbit);
  assert.equal(file.format,'menu-design');
  assert.equal(file.version,1);
  const native = rail.codec.toRail(file);
  assert.equal(native.categories.root.profileId,'p1');
  assert.equal(native.categories[native.menu[0].id].profileId,'p1');
  assert.deepEqual(json(native.profiles[0].orbit),json(orbitProfile));
  assert.deepEqual(read(orbit,rail.codec.fromRail(native)),file);
});

test('legacy Rail to Orbit and back preserves long lists, sample items and unused profiles', () => {
  const file = read(orbit, legacyRail);
  const native = orbit.codec.toOrbit(file);
  assert.equal(native.menu.tree[0].children.length,15);
  assert.equal(native.menu.tree[1].children[0].url,'');
  assert.equal(native.profiles.length,2);
  assert.deepEqual(json(native.profiles[0].rail),json(railProfile));
  assert.deepEqual(read(rail,orbit.codec.fromOrbit(native)),file);
});

test('reject invalid links, settings, duplicate IDs and missing profiles in both demos', () => {
  for (const change of [
    b => {b.menu.tree[0].children[0].url='file:///example';},
    b => {b.profiles[0].rail.railWidth=-1;},
    b => {b.menu.orbit.speed=100;},
    b => {b.menu.tree[0].id=b.menu.tree[1].id;},
    b => {b.menu.tree[1].profileId='missing';},
    b => {b.version=2;}
  ]) {
    const invalid=read(orbit,legacyRail);
    change(invalid);
    for (const demo of [orbit,rail]) assert.throws(()=>read(demo,invalid));
  }
});

test('shared changes propagate, guard a draft, and leave the separate menus intact', () => {
  const store = new Map();
  const localStorage = {
    getItem:key=>store.get(key)??null,
    setItem:(key,value)=>store.set(key,value)
  };
  function tab(app,demo,original) {
    const controls = new Map();
    const $ = id => {
      if (!controls.has(id)) controls.set(id,{
        dataset:{}, hidden:true, setAttribute(){}, scrollIntoView(){},
        replaceChildren(){this.value=''}, add(option){this.value ||= option.value},
        showModal(){this.open=true}, close(){this.open=false}
      });
      return controls.get(id);
    };
    const editor = {open:false,addEventListener(){}};
    const events = {addEventListener(){},querySelectorAll:()=>[editor]};
    const make = runInNewContext(demo.sync+'\nconnectMenus',{
      $,t:key=>key,MenuExchange:demo.codec,localStorage,structuredClone,
      window:events,document:events,location:{protocol:'https:'},
      Option:class {constructor(label,value){this.value=value}}
    });
    const state = {current:original,draft:null};
    const sync=make(app,demo.icons,editor,()=>state.current,
      doc=>{state.current=doc},()=>state.draft);
    const toggle=enabled=>{
      $('sharingButton').onclick();
      $(enabled?'modeShared':'modeSeparate').onclick();
      $('sharingForm').onsubmit({preventDefault(){}});
    };
    return {state,editor,sync,toggle,$};
  }
  const a=read(orbit,legacyOrbit), b=read(rail,legacyRail);
  const first=tab('orbit',orbit,a), second=tab('rail',rail,b);
  first.toggle(true);
  second.sync.checkRemote();
  assert.deepEqual(json(second.state.current),a);
  second.editor.open=true;
  second.sync.markEditor();
  second.state.draft={unsaved:true};
  const updated=json(a);
  updated.menu.tree[0].name='Updated';
  first.sync.commit(updated);
  second.sync.checkRemote();
  assert.equal(second.$('sharingWarning').hidden,false);
  assert.throws(()=>second.sync.commit(b));
  second.editor.open=false;
  second.sync.checkRemote();
  assert.deepEqual(json(second.state.current),updated);
  second.toggle(false);
  first.sync.checkRemote();
  assert.deepEqual(json(first.state.current),a);
  assert.deepEqual(json(second.state.current),b);
  second.toggle(true);
  first.sync.checkRemote();
  assert.deepEqual(json(first.state.current),updated);
  assert.deepEqual([...store.keys()],['menu-samples.shared.v1']);
});
