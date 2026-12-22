import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {randomUUID} from 'node:crypto';

// Each demo must still work when opened as a single file.
function demo(file, iconTable) {
  const html = readFileSync(new URL('../' + file, import.meta.url), 'utf8').replaceAll('\r\n','\n');
  const code = html.match(/const MenuExchange=[\s\S]*?\/\/ End shared Menu Design JSON v1\./)[0];
  const sync = html.match(/function connectMenus\([\s\S]*?\/\/ End shared menu mode\./)?.[0];
  const archive = html.match(/const MenuArchive=[\s\S]*?\/\/ End complete backup v3\./)[0];
  const factories = html.match(/function orbitExample\(\)[\s\S]*?\/\/ End shared menu mode\./)?.[0]
    ?? html.slice(html.indexOf('function orbitExample(){'),html.indexOf('function dockExample(icons)'));
  const cards = html.slice(html.indexOf('function dockExample(icons)'),html.indexOf('// Complete backup v3.'));
  const icons = html.split('const ' + iconTable + '={')[1].split('\n};')[0];
  return {
    code, sync, archive,
    backup:runInNewContext([code,factories,cards,archive,'MenuArchive'].join('\n'),{URL,crypto:{randomUUID},structuredClone}),
    icons: runInNewContext('({' + icons + '})'),
    codec: runInNewContext(code + '\nMenuExchange', {URL, structuredClone, crypto:{randomUUID}})
  };
}
const orbit = demo('Orbit-FAB.html', 'symbols');
const rail = demo('Stacked-Rail.html', 'paths');
const dock = demo('Stack-Dock.html', 'paths');
const loom = demo('Aurora-Loom.html','paths');
const infinity = demo('Infinity-Dock.html','paths');
const prism = demo('Prism-Gate.html','paths');
const json = value => JSON.parse(JSON.stringify(value));
const read = (demo, value) => json(demo.codec.read(json(value), demo.icons));

const dockHtml=readFileSync(new URL('../Stack-Dock.html',import.meta.url),'utf8');
const operations=dockHtml.match(/function indexDockTree\([\s\S]*?\/\/ End Stack Dock tree operations\./)[0];
const {indexDockTree,moveDockItem,writeDockMenu}=runInNewContext(
  operations+'\n({indexDockTree,moveDockItem,writeDockMenu})',
  {MenuExchange:dock.codec,paths:dock.icons}
);
const motionModel=dockHtml.match(/const phases=\{open:[\s\S]*?\/\/ End Stack Dock motion model\./)[0];
const {motionLibrary,motionSet,resolveMotion,detachProfile}=runInNewContext(
  motionModel+'\n({motionLibrary,motionSet,resolveMotion,detachProfile})'
);

test('Stack Dock maps legacy settings to independent transitions and preserves them on reload',()=>{
  const lib=motionLibrary(null,{motion:'fan',speed:1.6,sparkles:false});
  const settings=resolveMotion(lib,'private',[]);
  for(const name of ['open','close','enter','back']){
    assert.deepEqual(json(settings[name]),{style:'fan',speed:1.6});
  }
  settings.close.speed=0.5;
  settings.enter.style='off';
  assert.equal(settings.open.speed,1.6);
  assert.equal(settings.back.style,'fan');
  assert.equal(settings.sparkles,false);
  assert.equal(resolveMotion(lib,'shared',[]).close.speed,1.6);
  assert.deepEqual(json(motionLibrary(json(lib),{})),json(lib));
});

test('Stack Dock profiles follow category IDs, inherit by path and detach with independent copies',()=>{
  const lib=motionLibrary(null,{});
  const profile={id:'p',name:'Mint',settings:motionSet({back:{style:'slide',speed:2}})};
  lib.profiles.push(profile);
  lib.private.root={profile:'p'};
  lib.private.art={profile:'p'};
  lib.private.code={profile:'p'};
  const resolve=ids=>resolveMotion(lib,'private',ids);
  assert.equal(resolve([]).back.speed,2);
  assert.equal(resolve(['unassigned']).back.speed,2);
  assert.equal(resolveMotion(motionLibrary(json(lib),{}),'private',[]).back.style,'slide');
  assert.equal(resolve(['art','resources']).back.style,'slide');
  assert.equal(resolveMotion(lib,'shared',['art']).back.speed,1);
  lib.shared.art={profile:'p'};
  lib.private.resources={settings:motionSet(resolve(['art','resources']))};
  profile.settings.back.speed=1.5;
  assert.equal(resolve(['code']).back.speed,1.5);
  assert.equal(resolve(['newParent','art']).back.speed,1.5);
  assert.equal(resolve(['art','resources']).back.speed,2);
  detachProfile(lib,profile);
  assert.equal(lib.profiles.length,0);
  resolve(['art']).back.speed=1;
  assert.equal(resolve(['code']).back.speed,1.5);
  assert.equal(resolveMotion(lib,'shared',['art']).back.speed,1.5);
});

test('both motion libraries inherit delays from linked categories and copy them on detach',()=>{
  const infinityHtml=readFileSync(new URL('../Infinity-Dock.html',import.meta.url),'utf8');
  const infinityModel=infinityHtml.match(/const phases=\{open:[\s\S]*?\/\/ End Infinity Dock motion model\./)[0];
  for(const code of [motionModel,infinityModel]){
    const api=runInNewContext(code+'\n({motionLibrary,motionSet,resolveMotion,detachProfile})');
    const old=api.motionLibrary(null,{});
    assert.equal(api.resolveMotion(old,'private',[]).dragHover,undefined);
    const delays={enabled:true,enter:200,back:1250};
    old.profiles.push({id:'p',name:'Quick',settings:api.motionSet({dragHover:delays})});
    old.private.art={profile:'p'};
    old.shared.home={profile:'p'};
    const lib=api.motionLibrary(json(old),{});
    const inherited=api.resolveMotion(lib,'private',['art','child']);
    assert.deepEqual(json(inherited.dragHover),delays);
    inherited.dragHover.enter=300;
    assert.equal(api.resolveMotion(lib,'shared',['home']).dragHover.enter,300);
    lib.private.child={settings:api.motionSet(inherited)};
    lib.private.child.settings.dragHover.enabled=false;
    assert.equal(api.resolveMotion(lib,'private',['art','child']).dragHover.enabled,false);
    assert.equal(inherited.dragHover.enabled,true);
    api.detachProfile(lib,lib.profiles[0]);
    lib.private.art.settings.dragHover.back=600;
    assert.equal(lib.shared.home.settings.dragHover.back,1250);
    assert.equal(lib.private.child.settings.dragHover.back,1250);
  }
});

test('batch copies use independent settings and preserve profile and parent links for delays alone',()=>{
  const infinityHtml=readFileSync(new URL('../Infinity-Dock.html',import.meta.url),'utf8');
  const infinityModel=infinityHtml.match(/const phases=\{open:[\s\S]*?\/\/ End Infinity Dock motion model\./)[0];
  for(const code of [motionModel,infinityModel]){
    const api=runInNewContext(code+'\n({motionLibrary,motionSet,resolveMotion,detachProfile,copyMotionTargets})');
    let lib=api.motionLibrary(null,{});
    const delays={enabled:false,enter:250,back:1250},defaults={enabled:true,enter:600,back:850};
    const categories=new Map([['root',{ids:[]}],['source',{ids:['source']}],['art',{ids:['art']}],
      ['sub',{ids:['art','sub']}],['child',{ids:['art','sub','child']}],['other',{ids:['other']}]]);
    const resolve=id=>api.resolveMotion(lib,'private',categories.get(id).ids);
    const copy=(mode,targets)=>api.copyMotionTargets(lib,'private',categories,'source',targets,mode,defaults);
    lib.profiles.push({id:'mint',name:'Mint',settings:api.motionSet({enter:{style:'slide',speed:2}})});
    lib.private.source={settings:api.motionSet({dragHover:delays,enter:{style:'fade',speed:.8},sparkles:false})};
    lib.private.art={profile:'mint'};
    lib.shared.art={profile:'mint'};
    lib.private.other={settings:api.motionSet({back:{style:'slide',speed:1.6}})};
    assert.equal(copy('delays',['root','source','art','sub','other','missing','other']),3);
    assert.equal(lib.private.art.profile,'mint');
    assert.equal(lib.private.sub.settings,undefined);
    assert.equal(lib.shared.art.dragOverride,undefined);
    assert.equal(resolve('other').back.speed,1.6);
    assert.equal(resolve('root').dragHover,undefined);
    lib=api.motionLibrary(json(lib),{});
    lib.profiles[0].settings.enter.speed=1.5;
    for(const id of ['art','sub','child']){
      assert.equal(resolve(id).enter.speed,1.5);
      assert.deepEqual(json(resolve(id).dragHover),delays);
    }
    api.detachProfile(lib,lib.profiles[0]);
    assert.deepEqual(json(resolve('art').dragHover),delays);
    assert.equal(copy('full',['art','other']),2);
    assert.deepEqual(json(resolve('art')),json(resolve('source')));
    resolve('art').enter.speed=1;
    resolve('art').dragHover.back=900;
    assert.equal(resolve('other').enter.speed,.8);
    assert.equal(resolve('source').dragHover.back,1250);
    delete lib.private.source.settings.dragHover;
    copy('delays',['other']);
    assert.deepEqual(json(resolve('other').dragHover),defaults);
  }
});

test('animation-only copies preserve each delay source and expand subtrees once in both docks',()=>{
  const infinityHtml=readFileSync(new URL('../Infinity-Dock.html',import.meta.url),'utf8');
  const infinityModel=infinityHtml.match(/const phases=\{open:[\s\S]*?\/\/ End Infinity Dock motion model\./)[0];
  const categories=new Map([['root',{ids:[]}],['source',{ids:['source']}],['group',{ids:['group']}],
    ['blue',{ids:['group','blue']}],['inner',{ids:['group','blue','inner']}],
    ['deep',{ids:['group','blue','inner','deep']}],['other',{ids:['other']}]]);
  const defaults={enabled:true,enter:600,back:600};
  for(const code of [motionModel,infinityModel]){
    const api=runInNewContext(code+'\n({motionLibrary,motionSet,resolveMotion,detachProfile,copyMotionTargets})');
    let lib=api.motionLibrary(null,{});
    const resolve=id=>api.resolveMotion(lib,'private',categories.get(id).ids);
    const copy=(mode,children,ids=['group'])=>api.copyMotionTargets(lib,'private',categories,'source',ids,mode,defaults,children);
    lib.private.source={settings:api.motionSet({sparkles:false,enter:{style:'fade',speed:1.5},
      dragHover:{enabled:true,enter:100,back:3000}})};
    lib.private.group={settings:api.motionSet({dragHover:{enabled:false,enter:500,back:750}})};
    lib.profiles.push({id:'mint',settings:api.motionSet({enter:{style:'slide',speed:2},
      dragHover:{enabled:true,enter:850,back:1200}})});
    lib.private.blue={profile:'mint'};
    lib.private.deep={dragOverride:'dock'};
    lib.shared.blue={profile:'mint'};
    const before=json(lib);
    assert.equal(copy('animations',false),1);
    assert.equal(resolve('blue').enter.style,'slide');
    assert.equal(copy('animations',true,['group','blue','group','root','source','missing']),4);
    lib=api.motionLibrary(json(lib),{});
    for(const id of ['group','blue','inner','deep']){
      const settings=resolve(id);
      assert.deepEqual(json(settings.enter),{style:'fade',speed:1.5});
      if('sparkles' in settings)assert.equal(settings.sparkles,false);
    }
    assert.deepEqual(json(resolve('group').dragHover),before.private.group.settings.dragHover);
    assert.equal(lib.private.blue.profile,'mint');
    assert.equal(resolve('deep').dragHover,undefined);
    assert.deepEqual(json(lib.profiles),before.profiles);
    assert.deepEqual(json(lib.shared),before.shared);
    assert.equal(lib.private.other,undefined);
    lib.profiles[0].settings.dragHover.back=900;
    assert.equal(resolve('inner').dragHover.back,900);
    resolve('blue').enter.speed=.5;
    assert.equal(resolve('inner').enter.speed,1.5);
    assert.equal(copy('delays',true),4);
    assert.equal(resolve('deep').dragHover.enter,100);
    assert.equal(resolve('blue').enter.speed,.5);
    api.detachProfile(lib,lib.profiles[0]);
    assert.equal(resolve('blue').enter.speed,.5);
    assert.equal(resolve('blue').dragHover.back,3000);
    assert.equal(copy('full',true),4);
    for(const id of ['group','blue','inner','deep'])assert.deepEqual(json(lib.private[id]),json(lib.private.source));
  }
});

test('opening and closing can be copied without taking over other phases or delays',()=>{
  const inf=readFileSync(new URL('../Infinity-Dock.html',import.meta.url),'utf8');
  for(const code of [motionModel,inf.match(/const phases=\{open:[\s\S]*?\/\/ End Infinity Dock motion model\./)[0]]){
    const api=runInNewContext(code+'\n({motionLibrary,motionSet,resolveMotion,copyMotionTargets})');
    let lib=api.motionLibrary(null,{});
    const categories=new Map([['root',{ids:[]}],['a',{ids:['a']}],['b',{ids:['a','b']}]]);
    const source=lib.private.root.settings;
    source.open={style:'slide',speed:2};source.close={style:'fade',speed:.8};
    source.dragHover={enabled:true,enter:100,back:100};
    const target=api.motionSet({enter:{style:'off',speed:1.9},dragHover:{enabled:false,enter:800,back:500}});
    lib.profiles.push({id:'target',name:'Track',settings:target});
    lib.private.a={profile:'target'};
    const copy=(mode,keys)=>api.copyMotionTargets(lib,'private',categories,'root',['a'],mode,{},true,keys);
    assert.equal(copy('animations',[]),0);
    assert.equal(copy('animations',['open','close']),2);
    lib=api.motionLibrary(json(lib),{});
    lib.profiles[0].settings.back.speed=1.6;
    const value=()=>api.resolveMotion(lib,'private',['a','b']);
    assert.deepEqual(json(value().open),json(source.open));
    assert.deepEqual(json(value().close),json(source.close));
    assert.equal(value().back.speed,1.6);
    assert.equal(value().enter.style,'off');
    assert.equal(value().dragHover.enabled,false);
    assert.equal(copy('full',['close']),2);
    assert.equal(value().dragHover.enter,100);
    assert.equal(value().back.speed,1.6);
  }
});

test('all standalone demos use the same portable menu contract and icons', () => {
  const treeOperations=operations.replaceAll('indexDockTree','indexMenuTree')
    .replaceAll('moveDockItem','moveMenuItem').replaceAll('writeDockMenu','writeMenuDocument')
    .split('// End Stack Dock tree operations.')[0];
  for(const name of ['Aurora-Loom','Infinity-Dock','Prism-Gate']){
    const html=readFileSync(new URL('../'+name+'.html',import.meta.url),'utf8').replaceAll('\r\n','\n');
    assert.ok(html.includes(dock.code));
    assert.ok(html.includes(treeOperations));
    const icons=runInNewContext('({'+html.split('const paths={')[1].split('\n};')[0]+'})');
    assert.deepEqual(Object.keys(icons).sort(),Object.keys(dock.icons).sort());
  }
  assert.ok(orbit.sync);
  assert.equal(orbit.code, dock.code);
  assert.equal(orbit.archive, dock.archive);
  assert.equal(orbit.archive, rail.archive);
  assert.equal(orbit.archive, loom.archive);
  assert.equal(orbit.archive, prism.archive);
  assert.equal(orbit.archive, infinity.archive);
  assert.deepEqual(Object.keys(orbit.icons).sort(), Object.keys(dock.icons).sort());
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

function archiveFixture() {
  const values=new Map();
  const storage={
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,value),
    removeItem:key=>values.delete(key)
  };
  const {keys}=dock.backup;
  const motion=motionLibrary(null,{speed:1.2,motion:'slide'});
  const settings=motionSet({enter:{style:'flip',speed:2},back:{style:'off',speed:0.6},sparkles:false});
  motion.profiles.push({id:'mint',name:'Mint',settings},{id:'free',name:'Unused',settings:motionSet()});
  motion.private.resources={profile:'mint'};
  motion.private.studio={settings};
  motion.private.deleted={profile:'free'};
  motion.shared.n1={profile:'mint'};
  const doc=read(rail,legacyRail);
  storage.setItem(keys.shared,JSON.stringify({active:true,data:doc}));
  storage.setItem(keys.motion,JSON.stringify(motion));
  storage.setItem(keys.layout,JSON.stringify({right:true,closed:true,level:.32,pins:['resources','deleted'],sharedPins:['n1']}));
  storage.setItem(keys.language,'de');
  storage.setItem(keys.bar,'true');
  const file=json(orbit.backup.snapshot(storage,orbit.icons,'orbit',doc,true));
  return {file,storage,values,keys};
}

test('one file restores six private trees, sharing, layout, motion links and unused profiles in any demo',()=>{
  const {file}=archiveFixture();
  const {stackDock:sd}=file.workspace;
  assert.deepEqual(sd.layout.pins,['resources']);
  assert.deepEqual(sd.layout.sharedPins,['n1']);
  assert.equal(sd.shared.n1.profile,sd.private.resources.profile);
  assert.ok(!sd.private.deleted);
  assert.equal(sd.profiles.length,2);
  assert.deepEqual(read(dock,file),read(rail,legacyRail));
  for(const demo of [orbit,rail,dock,loom,infinity,prism]){
    const {storage,values,keys}=archiveFixture();
    values.clear();
    const {restore,snapshot,signature}=demo.backup;
    restore(storage,file,demo.icons,signature(storage));
    const shared=JSON.parse(values.get(keys.shared));
    assert.ok(shared.active);
    assert.equal(JSON.parse(values.get(keys.layout)).level,.32);
    assert.equal(JSON.parse(values.get(keys.motion)).private.studio.settings.enter.style,'flip');
    assert.equal(values.get(keys.language),'de');
    assert.equal(values.get(keys.bar),'true');
    assert.deepEqual(json(snapshot(storage,demo.icons,'dock',shared.data,true)),file);
    assert.equal(read(orbit,JSON.parse(values.get(keys.dock))).menu.tree[0].id,'studio');
  }
});

test('a v1 workspace never overwrites newer private trees, display settings or sharing preferences',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const w=file.workspace;
  w.version=1;
  delete w.menus.loom;delete w.menus.infinity;
  delete w.auroraLoom;delete w.infinityDock;
  const existing={
    loom:read(loom,legacyOrbit),infinity:read(infinity,legacyRail),
    loomMode:true,infinityMode:false,loomVisual:{palette:2,paused:true},
    infinityVisual:{sky:1,motion:'flip',zoom:2,speed:1.5,lights:false,enabled:true}
  };
  for(const [k,v] of Object.entries(existing))storage.setItem(keys[k],JSON.stringify(v));
  const {restore,signature}=loom.backup;
  restore(storage,file,loom.icons,signature(storage));
  for(const [k,v] of Object.entries(existing))assert.equal(values.get(keys[k]),JSON.stringify(v));
});

test('Prism Gate round-trips in v3, restores selectively and survives a v2 restore',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,snapshot,signature}=prism.backup;
  const custom=read(prism,legacyRail);
  storage.setItem(keys.prismMode,'true');
  storage.setItem(keys.prismVisual,JSON.stringify({palette:2,paused:true}));
  const full=json(snapshot(storage,prism.icons,'prism',custom,false));
  assert.equal(full.workspace.source,'prism');
  assert.deepEqual(full.workspace.prismGate,{palette:2,paused:true,privateOnly:true});
  values.clear();
  restore(storage,full,prism.icons,signature(storage));
  assert.deepEqual(JSON.parse(values.get(keys.prism)),custom);
  const older=json(file);
  older.workspace.version=2;
  delete older.workspace.menus.prism;
  delete older.workspace.prismGate;
  restore(storage,older,prism.icons,signature(storage));
  assert.deepEqual(JSON.parse(values.get(keys.prism)),custom);
  assert.deepEqual(JSON.parse(values.get(keys.prismVisual)),{palette:2,paused:true});
  restore(storage,file,prism.icons,signature(storage),{mode:'replace',settings:[],
    prism:{tree:false,profiles:[],settings:['palette']}});
  assert.deepEqual(JSON.parse(values.get(keys.prismVisual)),{palette:0,paused:true});
  assert.deepEqual(JSON.parse(values.get(keys.prism)),custom);
  assert.equal(values.get(keys.prismMode),'true');
});

test('Prism Gate transitions inherit by category and detach from profiles independently',()=>{
  const html=readFileSync(new URL('../Prism-Gate.html',import.meta.url),'utf8');
  const code=html.match(/const phases=\{open:[\s\S]*?\/\/ End Prism Gate motion model\./)[0];
  const api=runInNewContext(code+'\n({motionLibrary,motionSet,resolveMotion,detachProfile})');
  const timings={open:{style:'iris',speed:2},close:{style:'split',speed:.5},
    enter:{style:'pulse',speed:1.6},back:{style:'veil',speed:.9}};
  const lib=api.motionLibrary({profiles:[{id:'p',name:'Gem',settings:timings}],
    private:{art:{profile:'p'},other:{profile:'p'}},shared:{root:{profile:'p'}}});
  const read=(id,group='private')=>api.resolveMotion(lib,group,id);
  assert.deepEqual(json(read(['art','child'])),timings);
  assert.equal(read(['art']).open.speed,2);
  assert.equal(read([]).open.speed,1);
  read(['art']).enter.speed=1.1;
  assert.equal(read(['other']).enter.speed,1.1);
  assert.equal(read([],'shared').enter.speed,1.1);
  api.detachProfile(lib,lib.profiles[0]);
  read(['art']).close.style='off';
  assert.equal(read(['other']).close.style,'split');
  assert.equal(read([],'shared').close.style,'split');
  assert.deepEqual(json(api.motionLibrary(json(lib))),json(lib));
});

test('Prism Gate copies selected phases to unique descendants, preserving links and untouched phases',()=>{
  const html=readFileSync(new URL('../Prism-Gate.html',import.meta.url),'utf8');
  const code=html.match(/const phases=\{open:[\s\S]*?\/\/ End Prism Gate motion model\./)[0];
  const api=runInNewContext(code+'\n({motionLibrary,motionSet,resolveMotion,copyMotionTargets,detachProfile})');
  const categories=new Map([['root',{ids:[]}],['source',{ids:['source']}],['group',{ids:['group']}],
    ['child',{ids:['group','child']}],['leaf',{ids:['group','child','leaf']}],['other',{ids:['other']}]]);
  const source=api.motionSet({open:{style:'off',speed:1.9},close:{style:'split',speed:1.5}});
  const profile=api.motionSet({enter:{style:'pulse',speed:1.1},back:{style:'iris',speed:.9}});
  let lib=api.motionLibrary({profiles:[{id:'p',name:'Gold',settings:profile}],
    private:{source:{settings:source},child:{profile:'p'},other:{profile:'p'}},shared:{child:{profile:'p'}}});
  const resolve=id=>api.resolveMotion(lib,'private',categories.get(id).ids);
  const copy=(parts,nested)=>api.copyMotionTargets(lib,'private',categories,'source',
    ['group','child','source','root','missing','group'],parts,nested);
  assert.equal(copy([],true),0);
  assert.equal(copy(['open'],false),2);
  assert.equal(lib.private.leaf,undefined);
  assert.equal(copy(['close'],true),3);
  assert.deepEqual(Object.keys(lib.private.leaf.animationOverride),['close']);
  assert.equal(lib.private.child.profile,'p');
  assert.equal(lib.shared.child.animationOverride,undefined);
  assert.deepEqual(json(resolve('other')),json(profile));
  lib=api.motionLibrary(json(lib));
  lib.profiles[0].settings.enter.speed=1.8;
  assert.equal(resolve('leaf').enter.speed,1.8);
  assert.equal(resolve('leaf').open.style,'off');
  assert.equal(resolve('leaf').close.speed,1.5);
  resolve('child').close.speed=.6;
  assert.equal(resolve('source').close.speed,1.5);
  assert.equal(resolve('leaf').close.speed,1.5);
  api.detachProfile(lib,lib.profiles[0]);
  assert.equal(resolve('child').close.speed,.6);
  assert.equal(resolve('child').back.style,'iris');
});

test('Prism Gate animates all shortcuts in place with zero stagger and respects pause',()=>{
  const html=readFileSync(new URL('../Prism-Gate.html',import.meta.url),'utf8').replaceAll('\r\n','\n');
  const code=html.slice(html.indexOf('function gateFrames('),html.indexOf('function crumb('));
  const env={stopped:false};
  const play=runInNewContext(code+'\ngateAnimation',env);
  const tile={animate:(frames,options)=>({frames,options})};
  for(const phase of ['open','close','enter','back']){
    for(const style of ['shine','iris','split','veil','pulse','fade']){
      const {frames,options}=play(tile,phase,{style,speed:2});
      assert.equal(options.delay??0,0);
      assert.equal(options.duration,play(tile,phase,{style,speed:1}).options.duration/2);
      for(const frame of frames){
        assert.ok(Object.keys(frame).every(k=>['opacity','filter','clipPath','offset'].includes(k)));
      }
    }
    assert.equal(play(tile,phase,{style:'off',speed:1}),undefined);
  }
  env.stopped=true;
  assert.equal(play(tile,'enter',{style:'fade',speed:1}),undefined);
});

test('Prism Gate profiles survive full and selective restore, including remapped profile IDs',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {snapshot,restore,signature,unpack}=prism.backup;
  const w=file.workspace,library=w.prismMotion;
  const settings={open:{style:'pulse',speed:2},close:{style:'off',speed:1},
    enter:{style:'split',speed:.7},back:{style:'iris',speed:1.5}};
  const id=w.menus.prism.menu.tree[0].id;
  library.profiles.push({id:'sapphire',name:'Sapphire',settings});
  library.private[id]={profile:'sapphire',animationOverride:{open:{style:'veil',speed:1.3}}};
  library.shared.n1={profile:'sapphire',animationOverride:{close:{style:'split',speed:.6}}};
  library.shared.n2={animationOverride:{enter:{style:'shine',speed:1.6}}};
  for(const demo of [prism,orbit,rail,dock,infinity,loom]){
    assert.deepEqual(json(demo.backup.unpack(file,demo.icons).prismMotion),library);
  }
  restore(storage,file,prism.icons,signature(storage));
  assert.deepEqual(json(snapshot(storage,prism.icons)).workspace.prismMotion,library);
  const local=json(library);local.profiles[0].settings.enter.style='fade';delete local.shared.n1;
  storage.setItem(keys.prismMotion,JSON.stringify(local));
  restore(storage,file,prism.icons,signature(storage),{mode:'merge',settings:[],prismMotion:['sapphire'],
    shared:{tree:false,profiles:[],settings:['prismBindings']}});
  const merged=JSON.parse(values.get(keys.prismMotion));
  assert.equal(merged.profiles.length,2);
  assert.equal(merged.shared.n1.profile,merged.profiles[1].id);
  assert.deepEqual(merged.shared.n1.animationOverride,library.shared.n1.animationOverride);
  assert.equal(merged.private[id].profile,'sapphire');
  const prior=values.get(keys.prismMotion);
  library.shared.n2.animationOverride={};
  assert.throws(()=>unpack(file,prism.icons));
  library.shared.n2.animationOverride={enter:{style:'invalid',speed:1}};
  assert.throws(()=>unpack(file,prism.icons));
  delete library.shared.n2;
  settings.back.style='unknown';
  assert.throws(()=>unpack(file,prism.icons));
  delete w.prismMotion;
  restore(storage,file,prism.icons,signature(storage));
  assert.equal(values.get(keys.prismMotion),prior);
});

test('editing a personal tree while sharing preserves all six trees, visuals and menu choices',()=>{
  const {storage,values,keys}=archiveFixture();
  const {restore,snapshot,signature}=infinity.backup;
  storage.setItem(keys.loomMode,'true');
  storage.setItem(keys.infinityMode,'true');
  storage.setItem(keys.loomVisual,JSON.stringify({palette:2,paused:true}));
  storage.setItem(keys.infinityVisual,JSON.stringify({sky:2,motion:'bloom',zoom:1.7,speed:1.4,lights:false,enabled:false}));
  storage.setItem(keys.loom,JSON.stringify(read(loom,legacyRail)));
  const draft=read(infinity,legacyOrbit);
  draft.menu.tree[0].name='Unsaved folder';
  const file=json(snapshot(storage,infinity.icons,'infinity',draft,false));
  assert.equal(file.workspace.version,3);
  assert.equal(file.workspace.source,'infinity');
  assert.equal(file.menu.tree[0].name,'Unsaved folder');
  assert.ok(file.workspace.active);
  assert.ok(file.workspace.auroraLoom.privateOnly);
  assert.equal(file.workspace.auroraLoom.palette,2);
  assert.equal(file.workspace.infinityDock.zoom,1.7);
  values.clear();
  restore(storage,file,infinity.icons,signature(storage));
  assert.deepEqual(json(snapshot(storage,infinity.icons,'infinity',JSON.parse(values.get(keys.infinity)),false)),file);
});

test('choose visual settings without replacing either new tree or unrelated display settings',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,signature}=loom.backup;
  file.workspace.auroraLoom.palette=1;
  file.workspace.auroraLoom.paused=true;
  file.workspace.infinityDock.sky=2;
  file.workspace.infinityDock.zoom=2;
  const before=new Map(values);
  restore(storage,file,loom.icons,signature(storage),{mode:'replace',motion:[],settings:[],
    loom:{tree:false,profiles:[],settings:['palette']},
    infinity:{tree:false,profiles:[],settings:['zoom']}});
  assert.deepEqual(JSON.parse(values.get(keys.loomVisual)),{palette:1,paused:false});
  assert.deepEqual(JSON.parse(values.get(keys.infinityVisual)),{sky:0,motion:'wave',zoom:2,speed:1,lights:true,enabled:true,idle:30,
    dragHover:{enabled:true,enter:600,back:600}});
  for(const key of [keys.revision,keys.loomVisual,keys.infinityVisual])values.delete(key);
  assert.deepEqual(values,before);
});

test('drag navigation delays restore independently and old backups keep the 600 ms default',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,snapshot,signature,unpack}=loom.backup;
  const w=file.workspace;
  delete w.stackDock.layout.dragHover;
  delete w.infinityDock.dragHover;
  const legacy=unpack(file,loom.icons);
  for(const settings of [legacy.stackDock.layout,legacy.infinityDock]){
    assert.deepEqual(json(settings.dragHover),{enabled:true,enter:600,back:600});
  }
  const dockDelay=w.stackDock.layout.dragHover={enabled:false,enter:100,back:950};
  const infinityDelay=w.infinityDock.dragHover={enabled:true,enter:3000,back:150};
  const before=values.get(keys.layout);
  restore(storage,file,loom.icons,signature(storage),{mode:'replace',motion:[],settings:[],
    infinity:{tree:false,profiles:[],settings:['dragHover']}});
  assert.equal(values.get(keys.layout),before);
  assert.deepEqual(JSON.parse(values.get(keys.infinityVisual)).dragHover,infinityDelay);
  restore(storage,file,loom.icons,signature(storage),{mode:'merge',motion:[],settings:[],
    dock:{tree:false,profiles:[],settings:['dragHover']}});
  const exported=json(snapshot(storage,loom.icons)).workspace;
  assert.deepEqual(exported.stackDock.layout.dragHover,dockDelay);
  assert.deepEqual(exported.infinityDock.dragHover,infinityDelay);
  for(const invalid of [{enabled:1},{back:3050},{enter:0},{enter:152}]){
    w.stackDock.layout.dragHover={...dockDelay,...invalid};
    assert.throws(()=>unpack(file,loom.icons));
  }
});

test('Infinity Dock only reserves visible navigation controls and keeps the parent page after resizing',()=>{
  const html=readFileSync(new URL('../Infinity-Dock.html',import.meta.url),'utf8');
  const source=html.slice(html.indexOf('function pageSize('),html.indexOf('function sourceLabel('));
  const tree=Array.from({length:8},(_,i)=>({id:i,children:Array(5).fill({})}));
  const trail=[],stage={clientWidth:390,clientHeight:780};
  const state={stage,trail,doc:{},rootItems:()=>tree,capacity:8,page:0,size:0,gap:0,rim:0,step:0,
    currentItems:()=>trail.at(-1)?.node.children||tree,
    pageCount:()=>Math.max(1,Math.ceil(state.currentItems().length/state.capacity)),
    clamp:(n,min,max)=>Math.max(min,Math.min(max,n))};
  const fit=runInNewContext(source+'\ndimensions',state);
  fit();
  assert.equal(state.capacity,5);
  trail.push({node:tree[4],page:0});fit();
  assert.equal(state.pageCount(),1);
  stage.clientWidth=320;fit(true);
  assert.equal(trail[0].page,1);
  assert.equal(state.pageCount(),2);
  stage.clientWidth=1200;fit(true);
  assert.equal(trail[0].page,0);
  assert.equal(state.pageCount(),1);
});

test('Infinity Dock migrates legacy preferences to four independent timings',()=>{
  const {file}=archiveFixture();
  const w=file.workspace;
  delete w.infinityMotion;
  delete w.infinityDock.idle;
  w.infinityDock.motion='flip';w.infinityDock.speed=1.6;
  const restored=infinity.backup.unpack(file,infinity.icons);
  const {private:own,shared}=restored.infinityMotion;
  for(const name of ['open','close','enter','back']){
    assert.deepEqual(json(own.root.settings[name]),{style:'flip',speed:1.6});
  }
  own.root.settings.open.speed=2;
  assert.equal(own.root.settings.close.speed,1.6);
  assert.equal(shared.root.settings.open.speed,1.6);
  assert.equal(restored.infinityDock.idle,30);
});

test('Infinity Dock motion profiles and idle preference round-trip independently of Stack Dock',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,snapshot,signature}=orbit.backup;
  const w=file.workspace,library=w.infinityMotion;
  const id=w.menus.infinity.menu.tree[0].id;
  const settings={open:{style:'spring',speed:.5},close:{style:'comet',speed:.8},
    enter:{style:'vortex',speed:1.4},back:{style:'bloom',speed:2},dragHover:{enabled:true,enter:150,back:1350}};
  w.stackDock.profiles[0].settings.dragHover={enabled:false,enter:500,back:700};
  w.stackDock.private.root.settings.dragHover={enabled:true,enter:250,back:600};
  library.profiles.push({id:'mint',name:'Mint',settings});
  library.private[id]={profile:'mint'};
  library.shared.n1={profile:'mint'};
  w.infinityDock.idle=60;
  restore(storage,file,orbit.icons,signature(storage));
  assert.deepEqual(JSON.parse(values.get(keys.infinityMotion)),library);
  assert.equal(JSON.parse(values.get(keys.motion)).profiles[0].settings.enter.style,'flip');
  const shared=JSON.parse(values.get(keys.shared)).data;
  assert.deepEqual(json(snapshot(storage,infinity.icons,'infinity',shared,true)),file);
  const local=json(library);local.profiles[0].settings.open.style='fade';
  local.shared={root:local.shared.root};
  storage.setItem(keys.infinityMotion,JSON.stringify(local));
  restore(storage,file,dock.icons,signature(storage),{mode:'merge',infinityMotion:['mint'],settings:[],
    shared:{tree:false,profiles:[],settings:['infinityBindings']}});
  const merged=JSON.parse(values.get(keys.infinityMotion));
  assert.equal(merged.profiles.length,2);
  assert.equal(merged.profiles[1].name,'Mint (2)');
  assert.deepEqual(merged.profiles[1].settings.dragHover,settings.dragHover);
  assert.equal(merged.shared.n1.profile,merged.profiles[1].id);
  assert.equal(merged.private[id].profile,'mint');
});

test('partial copies round-trip and follow remapped profile IDs in selective restores',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,snapshot,signature}=dock.backup;
  const w=file.workspace,delays={enabled:true,enter:450,back:900};
  w.stackDock.shared.n1.dragOverride=delays;
  const animation={enter:{style:'slide',speed:1.8}};
  w.stackDock.shared.n1.animationOverride=animation;
  w.stackDock.shared.n2={dragOverride:'dock',animationOverride:animation};
  w.infinityMotion.shared.n1={animationOverride:json(w.infinityMotion.shared.root.settings)};
  w.infinityMotion.shared.n2={dragOverride:delays};
  for(const demo of [orbit,rail,dock,loom,infinity,prism]){
    const parsed=demo.backup.unpack(file,demo.icons);
    assert.deepEqual(json(parsed.stackDock.shared.n1.dragOverride),delays);
    assert.deepEqual(json(parsed.stackDock.shared.n2.animationOverride),animation);
    assert.deepEqual(json(parsed.infinityMotion.shared.n1),w.infinityMotion.shared.n1);
    assert.deepEqual(json(parsed.infinityMotion.shared.n2.dragOverride),delays);
    assert.equal(parsed.stackDock.shared.n2.dragOverride,'dock');
  }
  restore(storage,file,dock.icons,signature(storage));
  assert.deepEqual(json(snapshot(storage,dock.icons)).workspace.stackDock.shared,w.stackDock.shared);
  const motion=JSON.parse(values.get(keys.motion));
  motion.profiles[0].settings.back.speed=1.8;
  delete motion.shared.n1;
  storage.setItem(keys.motion,JSON.stringify(motion));
  restore(storage,file,dock.icons,signature(storage),{mode:'merge',motion:['mint'],settings:[],
    shared:{tree:false,profiles:[],settings:['motion']}});
  const merged=JSON.parse(values.get(keys.motion));
  assert.notEqual(merged.shared.n1.profile,'mint');
  assert.deepEqual(merged.shared.n1.dragOverride,delays);
  assert.deepEqual(merged.shared.n1.animationOverride,animation);
  w.stackDock.shared.n1.animationOverride={...animation,dragHover:delays};
  assert.throws(()=>dock.backup.unpack(file,dock.icons));
  w.stackDock.shared.n1.animationOverride=animation;
  w.stackDock.shared.n1.dragOverride={...delays,enter:-50};
  assert.throws(()=>dock.backup.unpack(file,dock.icons));
});

test('both new trees merge without overwriting local shortcuts and settings',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,signature,plan}=infinity.backup;
  const pick={mode:'merge',motion:[],settings:[]};
  for(const slot of ['loom','infinity']){
    const doc=file.workspace.menus[slot];
    storage.setItem(keys[slot],JSON.stringify(doc));
    doc.menu.tree.push({name:'New shortcut',icon:'link',url:'https://example.org/',sample:false,id:'new-link'});
    pick[slot]={tree:true,profiles:[],settings:[]};
  }
  restore(storage,file,infinity.icons,signature(storage),pick);
  for(const slot of ['loom','infinity']){
    const tree=JSON.parse(values.get(keys[slot])).menu.tree;
    assert.equal(tree.at(-1).id,'new-link');
    assert.equal(tree.length,file.workspace.menus[slot].menu.tree.length);
  }
  assert.equal(plan(storage,file,infinity.icons,pick).changed.size,0);
});

test('badges aggregate once across nested categories and round-trip in all six demos',()=>{
  const doc=read(loom,legacyRail);
  const [folder,other]=doc.menu.tree;
  const count={type:'count',color:'rose',pulse:true,value:80};
  folder.children[0].badge=count;
  folder.children[1].badge={...count,value:35};
  other.children[0].badge={type:'text',value:'Yeni',color:'green',pulse:false};
  for(const demo of [orbit,rail,dock,loom,infinity,prism]){
    const root={children:doc.menu.tree};
    assert.equal(demo.codec.badgeFor(root).value,115);
    assert.equal(demo.codec.badgeFor(other).type,'dot');
    assert.equal(demo.codec.badgeFor({...folder,badge:{type:'off'}}),null);
    assert.equal(demo.codec.badgeFor({...folder,badge:count}).value,80);
    assert.deepEqual(read(demo,doc),doc);
  }
  assert.deepEqual(read(orbit,orbit.codec.toOrbit(doc)),doc);
  assert.deepEqual(read(rail,rail.codec.toRail(doc)),doc);
  const {storage}=archiveFixture();
  const full=loom.backup.snapshot(storage,loom.icons,'loom',doc,false);
  assert.deepEqual(json(infinity.backup.unpack(full,infinity.icons).menus.loom),doc);
  for(const invalid of [{...count,value:0},{...count,value:1.2},{...count,color:'other'},
    {...count,type:'text',value:'123456789'},{...count,type:'html'},{...count,pulse:'true'}]){
    folder.badge=invalid;
    assert.throws(()=>read(dock,doc));
  }
});

test('per-link API settings and reset flags survive every menu and full backups',()=>{
  const doc=read(loom,legacyRail);
  const folder=doc.menu.tree[0],link=folder.children[0];
  const badge={type:'api',endpoint:'https://example.org/counter',interval:60,path:'mail.unseen',color:'blue',pulse:false,reset:true,
    attention:'swing',sound:'chime',volume:42};
  link.badge=badge;
  folder.children[1].badge={type:'count',value:4,color:'rose',pulse:true,reset:true};
  for(const demo of [orbit,rail,dock,loom,infinity,prism]){
    assert.deepEqual(read(demo,doc),doc);
    assert.equal(demo.codec.badgeFor(folder).value,4);
    const resolve=(_,b)=>b.type==='api'?{...b,type:'count',value:8}:b;
    assert.equal(demo.codec.badgeFor(folder,resolve).value,12);
  }
  assert.deepEqual(read(orbit,orbit.codec.toOrbit(doc)),doc);
  assert.deepEqual(read(rail,rail.codec.toRail(doc)),doc);
  const {storage}=archiveFixture();
  const full=loom.backup.snapshot(storage,loom.icons,'loom',doc,false);
  assert.deepEqual(json(infinity.backup.unpack(full,infinity.icons).menus.loom),doc);
  folder.badge=badge;
  assert.throws(()=>read(dock,doc));
  delete folder.badge;
  for(const invalid of [{endpoint:'file:///data'},{endpoint:'https://user:pass@example.org'},
    {endpoint:'/relative'},{interval:4},{interval:86401},{interval:5.5},{path:'a..b'},{reset:'on'},
    {attention:'unknown'},{sound:'https://example.org/sound'},{volume:0},{volume:101},{volume:3.5}]){
    link.badge={...badge,...invalid};
    assert.throws(()=>read(dock,doc));
  }
});

test('legacy API badges stay portable and each link keeps independent alert choices',()=>{
  const api={type:'api',endpoint:'https://example.org/counter',interval:30,path:'',color:'blue',pulse:false};
  const doc=read(loom,legacyRail);
  const [a,b]=doc.menu.tree[0].children;
  for(const [attention,sound] of [['off','bell'],['bounce','off'],['swing','drop'],['glow','sparkle'],['spin','chime']]){
    a.badge={...api,attention,sound,volume:15};
    b.badge=api;
    for(const demo of [orbit,rail,dock,loom,infinity,prism])assert.deepEqual(read(demo,doc),doc);
  }
});

test('badge APIs accept zero, common JSON shapes and explicit own fields only',()=>{
  const {apiCount,badgeDelta}=orbit.codec;
  for(const payload of [8,'8',{count:8},{unread:'8'},{data:{unread_count:8}}]){
    assert.equal(apiCount(payload),8);
  }
  assert.equal(apiCount({count:0,total:9}),0);
  assert.equal(apiCount({inbox:[{new:2}],total:40},'inbox.0.new'),2);
  for(const payload of [false,null,{},[],1.2,-1,Infinity,'',Number.MAX_SAFE_INTEGER+1,{unread:'3x'}]){
    assert.throws(()=>apiCount(payload));
  }
  assert.throws(()=>apiCount(Object.create({count:1})));
  assert.throws(()=>apiCount({count:8},'missing'));
  let seen=8;
  for(const [total,unread] of [[8,0],[10,2],[5,0],[7,2],[0,0],[1,1]]){
    const result=badgeDelta(total,seen);
    assert.equal(result.unread,unread);
    seen=result.read;
  }
});

test('live badges require local opt-in, poll on schedule and retain read state on errors', async()=>{
  const runtime=dockHtml.replaceAll('\r\n','\n').match(/async function fetchBadgeCount\([\s\S]*?function initBadgeEditor/)[0].split('function initBadgeEditor')[0];
  for(const name of ['Orbit-FAB','Stacked-Rail','Aurora-Loom','Infinity-Dock','Prism-Gate']){
    assert.ok(readFileSync(new URL('../'+name+'.html',import.meta.url),'utf8').replaceAll('\r\n','\n').includes(runtime));
  }
  const badge={type:'api',endpoint:'https://example.org/counter',interval:30,path:'',color:'blue',pulse:false,reset:true,
    attention:'off',sound:'bell',volume:24};
  const node={id:'link',url:'https://example.org/',badge};
  const events=new EventTarget(),store=new Map(),timers=new Map(),requests=[];
  let now=100000,count=8;
  const live=runInNewContext(runtime+'\ncreateLiveBadges()',{
    MenuExchange:dock.codec,window:events,document:events,navigator:{},AbortController,queueMicrotask,
    localStorage:{getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)},
    badgeSource:()=>({tree:[{children:[node]}],scope:'shared'}),
    Date:{now:()=>now},setTimeout:(fn,ms)=>timers.set(fn,now+ms)&&fn,clearTimeout:fn=>timers.delete(fn),
    fetch:async(url,options)=>{
      requests.push({url,options});
      return {ok:true,json:async()=>({count})};
    }
  });
  async function advance(seconds=0){
    now+=seconds*1000;
    for(const [fn,time] of timers)if(time<=now){timers.delete(fn);fn()}
    await new Promise(resolve=>setImmediate(resolve));
  }
  const sounds=[];
  live.player.ready=()=>true;
  live.player.play=(tone,volume)=>{sounds.push([tone,volume]);return true};
  live.start(events);
  await advance();
  assert.equal(requests.length,0);
  live.pending.set(node.id,badge.endpoint);
  live.commit();
  await advance();
  assert.equal(requests[0].url,badge.endpoint);
  assert.equal(requests[0].options.credentials,'omit');
  assert.equal(live.resolve(node,badge).value,8);
  live.reset(node);
  assert.equal(live.resolve(node,badge),null);
  assert.deepEqual(sounds,[]);
  count=10;
  await advance(29);
  assert.equal(requests.length,1);
  await advance(1);
  assert.equal(live.resolve(node,badge).value,2);
  assert.deepEqual(sounds,[['bell',24]]);
  count=-1;
  await advance(30);
  assert.equal(live.resolve(node,badge).value,2);
  events.hidden=true;
  events.dispatchEvent(new Event('visibilitychange'));
  await advance(60);
  assert.equal(requests.length,3);
  events.hidden=false;
  count=0;
  events.dispatchEvent(new Event('visibilitychange'));
  await advance();
  assert.equal(requests.length,4);
  assert.equal(live.resolve(node,badge),null);
  count=4;
  await advance(30);
  await advance(30);
  count=2;
  await advance(30);
  assert.deepEqual(sounds,[['bell',24],['bell',24]]);
  badge.sound='off';
  count=12;
  await advance(30);
  assert.equal(live.resolve(node,badge).value,12);
  assert.equal(sounds.length,2);
  live.pending.set(node.id,null);
  live.commit();
  await advance(30);
  assert.equal(requests.length,8);
});

test('a settings-only restore leaves all unrelated keys untouched',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,signature}=dock.backup;
  storage.setItem(keys.language,'tr');
  const before=new Map(values);
  restore(storage,file,dock.icons,signature(storage),{mode:'replace',settings:['language'],motion:[]});
  before.set(keys.language,'de');before.set(keys.revision,values.get(keys.revision));
  assert.deepEqual(values,before);
});

test('selected libraries and individual settings can be imported without replacing a tree',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,signature}=dock.backup;
  values.clear();
  const pick={mode:'replace',settings:[],motion:['mint'],rail:{tree:false,profiles:[],settings:['rail']}};
  file.workspace.menus.rail.menu.rail.railWidth=18;
  restore(storage,file,dock.icons,signature(storage),pick);
  assert.deepEqual(JSON.parse(values.get(keys.motion)).profiles.map(p=>p.name),['Mint']);
  assert.equal(JSON.parse(values.get(keys.rail)).categories.root.settings.railWidth,18);
  assert.equal(values.has(keys.dock),false);
  assert.equal(values.has(keys.orbit),false);
  assert.equal(values.has(keys.shared),false);
});

test('partial replacement skips unselected profile links and preserves unrelated trees',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,signature}=dock.backup;
  values.clear();
  restore(storage,file,dock.icons,signature(storage),{mode:'replace',motion:[],settings:[],
    shared:{tree:true,profiles:['p3'],settings:['bindings','motion','pins']}});
  const {active,data}=JSON.parse(values.get(keys.shared));
  assert.equal(active,false);
  assert.equal(data.menu.tree[0].profileId,undefined);
  assert.deepEqual(data.profiles.map(p=>p.id),['p3']);
  assert.equal(JSON.parse(values.get(keys.motion)).shared.n1,undefined);
  assert.deepEqual(JSON.parse(values.get(keys.layout)).sharedPins,['n1']);
  assert.equal(values.has(keys.rail),false);
});

test('merge keeps existing links and profile assignments, remaps new references and is repeatable',()=>{
  const {storage,values,file,keys}=archiveFixture();
  const {restore,signature,plan}=dock.backup;
  const local=JSON.parse(values.get(keys.shared));
  local.data.menu.tree[0].children[0].url='https://local.example/';
  local.data.profiles[0].rail.railWidth=22;
  storage.setItem(keys.shared,JSON.stringify(local));
  const motion=JSON.parse(values.get(keys.motion));
  motion.profiles[0].settings.back.style='slide';
  storage.setItem(keys.motion,JSON.stringify(motion));
  file.menu.tree.push({id:'l0',name:'Extra',icon:'folder',sample:false,children:[],profileId:'p2'});
  file.menu.tree[0].children[0].id='from-backup';
  file.workspace.stackDock.shared.l0={profile:'mint'};
  file.workspace.stackDock.layout.sharedPins.push('l0');
  const pick={mode:'merge',settings:[],motion:['mint'],shared:{tree:true,profiles:['p2'],settings:['bindings','motion','pins']}};
  restore(storage,file,dock.icons,signature(storage),pick);
  const {data}=JSON.parse(values.get(keys.shared));
  const first=data.menu.tree[0],last=data.menu.tree.at(-1);
  assert.equal(first.children[0].url,'https://local.example/');
  assert.equal(first.children.at(-1).name,'Link 0 (2)');
  assert.equal(first.profileId,'p2');
  assert.notEqual(last.id,'l0');
  assert.equal(data.profiles.find(p=>p.id===last.profileId).name,'Shared (2)');
  const library=JSON.parse(values.get(keys.motion));
  assert.equal(library.shared.n1.profile,'mint');
  assert.equal(library.profiles.find(p=>p.id===library.shared[last.id].profile).name,'Mint (2)');
  assert.ok(JSON.parse(values.get(keys.layout)).sharedPins.includes(last.id));
  assert.equal(plan(storage,file,dock.icons,pick).changed.size,0);
});

test('restore separate menus without retaining a previous shared tree on the destination',()=>{
  const {storage,keys,values}=archiveFixture();
  const {restore,snapshot,signature}=dock.backup;
  values.clear();
  const file=json(snapshot(storage,dock.icons,'dock',read(dock,legacyOrbit),false));
  assert.equal(file.workspace.menus.shared,null);
  storage.setItem(keys.shared,JSON.stringify({active:true,data:read(rail,legacyRail)}));
  restore(storage,file,dock.icons,signature(storage));
  assert.equal(storage.getItem(keys.shared),null);
  assert.deepEqual(JSON.parse(values.get(keys.dock)),read(dock,legacyOrbit));
  assert.equal(file.workspace.stackDock.private.root.settings.open.style,'spring');
});

test('invalid motion data, missing trees and stale confirmations cannot change saved menus',()=>{
  const {storage,values,file}=archiveFixture();
  const {restore,signature}=rail.backup;
  const before=signature(storage);
  for(const change of [
    w=>{w.version=4},w=>{delete w.menus.prism},w=>{w.prismGate.palette=9},w=>{delete w.menus.orbit},w=>{w.menus.dock.menu.tree[0].icon='invalid'},
    w=>{delete w.menus.loom},w=>{delete w.menus.infinity},w=>{w.auroraLoom.palette=3},
    w=>{w.auroraLoom.paused='yes'},w=>{w.infinityDock.speed=3},w=>{w.infinityDock.zoom=0},
    w=>{w.infinityDock.sky=-1},w=>{w.infinityDock.motion='other'},w=>{w.infinityDock.privateOnly=null},
    w=>{w.infinityDock.idle=-1},w=>{w.infinityMotion.private.root.settings.enter.style='bogus'},
    w=>{w.infinityMotion.private.root.settings.dragHover={enabled:true,enter:0,back:600}},
    w=>{w.stackDock.profiles[0].settings.dragHover={enabled:true,enter:500,back:3100}},
    w=>{w.infinityMotion.shared.n1={profile:'missing'}},w=>{w.infinityMotion.shared.root.settings.back.speed=4},
    w=>{w.stackDock.shared.n1.profile='missing'},w=>{w.stackDock.shared.l2={profile:'mint'}},
    w=>{w.stackDock.profiles[0].settings.enter.speed=5},w=>{w.stackDock.profiles[0].settings.close.style='unknown'},
    w=>{w.stackDock.profiles[1].name='MINT'},w=>{w.stackDock.layout.sharedPins=['missing']},
    w=>{w.stackDock.layout.level=-1},w=>{w.language='unknown'}
  ]){
    const invalid=json(file);change(invalid.workspace);
    assert.throws(()=>restore(storage,invalid,rail.icons,before));
    assert.equal(signature(storage),before);
  }
  values.clear();
  assert.throws(()=>restore(storage,file,rail.icons,before));
  assert.equal(values.size,0);
});

test('a storage error halfway through a complete restore rolls back every written key',()=>{
  const {storage,values,file}=archiveFixture();
  const previous=new Map(values);
  let count=0;
  const failing={...storage,setItem(key,value){
    if(++count===4)throw Error('quota');
    storage.setItem(key,value);
  }};
  assert.throws(()=>orbit.backup.restore(failing,file,orbit.icons,orbit.backup.signature(storage)),/quota/);
  assert.deepEqual(values,previous);
});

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

test('merge combines names within a parent, remaps collisions and preserves native settings', () => {
  const a=read(orbit,legacyOrbit), b=read(rail,legacyRail);
  const folder=a.menu.tree[0];
  const item={id:'link',name:'Docs',sample:false,icon:'link',url:'https://example.org/a'};
  folder.children.push(item);
  b.menu.tree[0].name=folder.name;
  b.menu.tree[0].children=[item,{...item,id:'link2',url:'https://example.org/b'}];
  b.menu.tree[1].id=folder.id;
  const original=json([a,b]);
  const merge=(first,second)=>json(orbit.codec.mergeMenus(first,second,'orbit',orbit.icons,s=>s));
  const result=merge(a,b);
  assert.equal(result.menu.tree.length,2);
  const [combined,other]=result.menu.tree;
  assert.deepEqual(combined.children.map(n=>n.name),['Two','Docs','Docs (2)']);
  assert.equal(combined.profileId,'p1');
  assert.notEqual(other.id,folder.id);
  assert.equal(result.profiles.find(p=>p.id===other.profileId).name,'Shared (2)');
  assert.deepEqual(json([a,b]),original);
  assert.deepEqual(merge(result,b),result);

  const split=json(a);
  split.profiles[0].rail.railWidth=18;
  a.profiles[0].orbit.radius=182;
  const rejoined=merge(a,split);
  assert.equal(rejoined.profiles.length,1);
  assert.equal(rejoined.profiles[0].rail.railWidth,18);
  assert.equal(rejoined.profiles[0].orbit.radius,182);
});

test('reviewing the two trees preserves inputs and applies choices to nested links and profiles', () => {
  const a=read(orbit,legacyRail), b=json(a);
  b.profiles[0].rail.railWidth=18;
  b.menu.tree[0].children[0].url='https://other.example/';
  b.menu.tree[1].name='Different group';
  const original=json([a,b]);
  const rows=[], decisions=new Map();
  function preview(){
    rows.length=0;
    return json(orbit.codec.mergeMenus(a,b,'orbit',orbit.icons,s=>s,decisions,rows));
  }
  const pick=(kind,choice)=>decisions.set(rows.find(row=>row.kind===kind).id,choice);
  preview();
  assert.deepEqual(rows.map(row=>row.kind),['profile','category','link']);
  pick('profile','both');
  pick('link','rail');
  const merged=preview();
  assert.equal(merged.menu.tree[0].children[0].url,'https://other.example/');
  assert.equal(merged.menu.tree[0].children.length,15);
  const other=merged.menu.tree[2].profileId;
  assert.notEqual(other,merged.menu.tree[0].profileId);
  assert.equal(merged.profiles.find(p=>p.id===other).rail.railWidth,18);
  assert.deepEqual(read(dock,merged),merged);
  pick('category','both');
  const split=preview();
  assert.deepEqual(rows.map(row=>row.kind),['profile','category']);
  assert.equal(split.menu.tree[2].name,'Group (2)');
  assert.equal(split.menu.tree[2].profileId,other);
  assert.notEqual(split.menu.tree[0].children[0].id,split.menu.tree[2].children[0].id);
  pick('category','rail');
  pick('profile','orbit');
  const railOnly=preview();
  assert.equal(railOnly.menu.tree[0].children[0].url,'https://other.example/');
  assert.equal(railOnly.profiles[0].rail.railWidth,0);
  pick('profile','rail');
  pick('category','orbit');
  const orbitOnly=preview();
  assert.equal(orbitOnly.menu.tree[0].children[0].url,'https://example.org/0');
  assert.equal(orbitOnly.profiles[0].rail.railWidth,18);
  assert.deepEqual(json([a,b]),original);
});

test('identical items are skipped and a folder colliding with a link can be kept separately', () => {
  const a=read(rail,legacyRail), b=json(a);
  const rows=[], decisions=new Map();
  const merge=()=>json(rail.codec.mergeMenus(a,b,'rail',rail.icons,s=>s,decisions,rows));
  assert.deepEqual(merge(),a);
  assert.equal(rows.length,0);
  b.menu.tree[0]={id:'n1',name:'Group',sample:false,icon:'link',url:'https://example.net/'};
  assert.equal(merge().menu.tree[2].name,'Group (2)');
  assert.equal(rows[0].kind,'mixed');
  decisions.set(rows[0].id,'orbit');
  assert.equal(merge().menu.tree[0].url,'https://example.net/');
});

test('both live docks distinguish insertion edges, folder centers and link order',()=>{
  const script=dockHtml.replaceAll('\r\n','\n').match(/function dockDrop\([\s\S]*?\n\}/)[0];
  assert.ok(readFileSync(new URL('../Infinity-Dock.html',import.meta.url),'utf8').replaceAll('\r\n','\n').includes(script));
  const drop=runInNewContext(script+'\ndockDrop');
  const {tree}=read(dock,legacyRail).menu;
  const index=indexDockTree(tree);
  assert.equal(drop(index,'n1','n1',.5),null);
  assert.equal(drop(index,'n1','missing',.5),null);
  assert.deepEqual(json(drop(index,'n1','n2',.5)),{parent:'n2'});
  assert.deepEqual(json(drop(index,'n1','n2',.13)),{parent:'root',anchor:'n2',after:false});
  assert.deepEqual(json(drop(index,'n1','n2',.85)),{parent:'root',anchor:'n2',after:true});
  assert.equal(drop(index,'l0','l1',.5).after,true);
  assert.equal(drop(index,'l1','l0',.5).after,false);
});

test('drag hover visits nested folders and Back without moving the item until release',()=>{
  const script=dockHtml.replaceAll('\r\n','\n').match(/function dockDrop\([\s\S]*?\n\}\n(?=installDockSort\()/)[0];
  assert.ok(readFileSync(new URL('../Infinity-Dock.html',import.meta.url),'utf8').replaceAll('\r\n','\n').includes(script));
  const tree=[{id:'one',url:''},{id:'group',children:[{id:'nested',children:[]}]}];
  const data={menu:{tree}},timers=new Map(),saved=[];
  let parent='root',hit;
  const noop=()=>{};
  function element(id){
    return {
      id,dataset:{id},isConnected:true,style:{},lastChild:{},
      addEventListener(name,fn){this[name]=fn},
      closest(selector){return selector==='.tile'||(id==='back'&&selector.startsWith('#back,'))?this:null},
      getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),
      append:noop,remove:noop,setAttribute:noop,classList:{add:noop,remove:noop,toggle:noop}
    };
  }
  const document={...element(),body:element(),createElement:element,createElementNS:element,elementFromPoint:()=>hit};
  const list={...element(),querySelectorAll:()=>[],contains:()=>true,setPointerCapture:noop,hasPointerCapture:()=>false};
  const install=runInNewContext(operations+'\n'+script+'\ninstallDockSort',{
    document,window:element(),$:element,icon:noop,text:n=>n.id,innerWidth:600,alertMotionPaused:()=>true,
    setTimeout(fn,ms){timers.set(fn,ms);return fn},clearTimeout:fn=>timers.delete(fn),
    structuredClone,archive:{current:noop},localStorage:{},privateKey:'local',flipPositions:noop,settlePositions:noop,t:s=>s
  });
  const delays={enabled:true,enter:250,back:1100};
  install({list,selector:'.tile',horizontal:true,indexTree:indexDockTree,moveItem:moveDockItem,hover:delays,
    settingsFor:ids=>ids.at(-1)==='nested'?{dragHover:{enabled:true,enter:150,back:850}}:{},
    snapshot:()=>({data,parent,up:parent==='nested'?'group':'root'}),
    browse:id=>{parent=id},saveView:()=>()=>{parent='root'},pause:noop,redraw:noop,report:noop,
    write(storage,key,original,next){saved.push(next);return true}
  });
  const event={isPrimary:true,button:0,pointerId:1,clientX:0,clientY:0,target:element('one')};
  function hover(id,x){
    hit=element(id);event.clientX=x;document.pointermove(event);
    assert.equal(timers.size,1);
    const [[fn,wait]]=timers;
    assert.equal(wait,{group:250,nested:150,back:850}[id]);timers.delete(fn);fn();
    document.pointermove(event);
    assert.equal(timers.size,0);
  }
  list.pointerdown(event);
  hover('group',40);assert.equal(parent,'group');
  hover('nested',60);assert.equal(parent,'nested');
  hover('back',40);assert.equal(parent,'group');
  assert.equal(saved.length,0);
  document.pointercancel(event);assert.equal(parent,'root');
  list.pointerdown(event);
  hover('group',60);hover('nested',40);
  document.pointerup(event);
  assert.equal(saved.length,1);
  assert.equal(indexDockTree(saved[0].menu.tree).get('one').parent,'nested');
  assert.equal(indexDockTree(tree).get('one').parent,'root');
  parent='root';delays.enabled=false;
  list.pointerdown(event);
  hit=element('group');event.clientX=60;document.pointermove(event);
  assert.equal(timers.size,0);
  document.pointerup(event);
  assert.equal(indexDockTree(saved[1].menu.tree).get('one').parent,'group');
});

test('Prism Gate keeps a drag through nested categories and a single crystal return, saving only on drop',()=>{
  const html=readFileSync(new URL('../Prism-Gate.html',import.meta.url),'utf8');
  const treeOps=html.slice(html.indexOf('function indexMenuTree('),html.indexOf('function writeMenuDocument('));
  const drag=html.slice(html.indexOf('let rayDrag='),html.indexOf("const motionBox=$('motionBox')"));
  const tree=[{id:'one',url:'/'},{id:'group',children:[{id:'nested',children:[]}]}];
  const timers=new Map(),saved=[],phases=[];
  const noop=()=>{};
  let hit;
  function element(id){
    return {
      id,dataset:{id},style:{},lastChild:{},children:[],classList:{add:noop,remove:noop,toggle:noop},
      addEventListener(name,fn){this[name]=fn},setAttribute:noop,removeAttribute:noop,append:noop,remove:noop,
      closest(selector){return selector===(id==='core'?'#core':'.ray')?this:null},
      getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})
    };
  }
  const document={...element(),body:element(),elementFromPoint:()=>hit,createElement:element};
  const branches={...element(),setPointerCapture:noop,hasPointerCapture:()=>false};
  const core=element('core');
  const env={document,branches,core,stage:element(),window:element(),$:element,innerWidth:600,stopped:true,
    aim:null,shared:false,lastPrivate:null,privateKey:'local',localStorage:{},doc:{menu:{tree}},trail:[],page:0,
    icon:noop,label:n=>n.id,t:s=>s,highlight:noop,gateHover:noop,showHint:noop,notifyUser:noop,
    currentMotion:()=>({back:{}}),render(phase){phases.push(phase)},refreshTree:noop,
    setTimeout(fn,ms){timers.set(fn,ms);return fn},clearTimeout:fn=>timers.delete(fn),
    structuredClone,archive:{current:noop},writeMenuDocument(storage,key,original,next){saved.push(next);return true}
  };
  runInNewContext(treeOps+'\n'+drag,env);
  const event={target:element('one'),pointerId:1,isPrimary:true,button:0,clientX:0,clientY:50};
  function point(target,x,y=50){
    hit=target;event.clientX=x;event.clientY=y;document.pointermove(event);
  }
  function dwell(target,x){
    point(target,x);
    assert.equal(timers.size,1);
    const [[fn,wait]]=timers;
    assert.equal(wait,600);timers.delete(fn);fn();
    document.pointermove(event);
    assert.equal(timers.size,0);
  }
  const group=element('group'),nested=element('nested');
  branches.onpointerdown(event);
  point(group,30);assert.equal(timers.size,1);
  point(group,30,5);assert.equal(timers.size,0);
  dwell(group,30);dwell(nested,90);dwell(core,60);
  point(core,70);assert.equal(timers.size,0);
  assert.deepEqual(phases,['enter','enter','back']);
  assert.equal(env.trail.at(-1).node.id,'group');
  document.pointercancel(event);
  assert.equal(env.trail.length,0);
  assert.equal(saved.length,0);
  branches.onpointerdown(event);
  dwell(group,30);dwell(nested,90);
  assert.equal(saved.length,0);
  document.pointerup(event);
  assert.equal(saved.length,1);
  assert.equal(indexDockTree(saved[0].menu.tree).get('one').parent,'nested');
  assert.equal(indexDockTree(tree).get('one').parent,'root');
});

test('Stack Dock reorders siblings and reparents branches without losing IDs, settings or profiles',()=>{
  const doc=read(dock,legacyRail);
  const {tree}=doc.menu;
  const move=(...args)=>moveDockItem(tree,indexDockTree(tree),...args);
  const initial=json(tree);
  assert.equal(move('n1','n1'),false);
  assert.equal(move('n1','root','missing',true),false);
  assert.deepEqual(tree,initial);
  assert.ok(move('n2','root','n1',false));
  assert.equal(tree[0].id,'n2');
  assert.ok(move('l0','n1','l2',true));
  assert.deepEqual(tree[1].children.slice(0,3).map(n=>n.id),['l1','l2','l0']);
  assert.ok(move('n1','n2'));
  assert.equal(move('n2','n1'),false);
  assert.equal(tree[0].children[1].profileId,'p2');
  assert.deepEqual(read(orbit,dock.codec.toOrbit(doc)),doc);
  assert.deepEqual(read(rail,dock.codec.toRail(doc)),doc);
});

test('Stack Dock allows links in level four but rejects deeper categories',()=>{
  const {tree}=read(dock,legacyOrbit).menu;
  const fourth=tree[0].children[0].children[0].children[0];
  tree.push({id:'extra',children:[]},{id:'link'});
  const move=id=>moveDockItem(tree,indexDockTree(tree),id,fourth.id);
  assert.equal(move('extra'),false);
  assert.ok(move('link'));
  assert.equal(fourth.children.at(-1).id,'link');
});

test('Stack Dock keeps private edits separate and rejects stale or invalid shared saves',()=>{
  const store=new Map();
  const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  const doc=read(dock,legacyOrbit);
  assert.ok(writeDockMenu(storage,'own',null,doc,false));
  assert.ok(writeDockMenu(storage,'shared',null,doc,true));
  const initial=store.get('shared');
  doc.menu.tree[0].name='Updated';
  assert.ok(writeDockMenu(storage,'shared',initial,doc,true));
  assert.equal(JSON.parse(store.get('own')).menu.tree[0].name,'One');
  assert.deepEqual(JSON.parse(store.get('shared')),{active:true,copied:false,data:doc});
  const current=store.get('shared');
  assert.equal(writeDockMenu(storage,'shared',initial,doc,true),false);
  doc.menu.tree.push({id:'bad',sample:false,name:'Broken',icon:'link',url:'file:///example'});
  assert.throws(()=>writeDockMenu(storage,'shared',current,doc,true));
  assert.equal(store.get('shared'),current);
});

function sharingFixture() {
  const store = new Map();
  const localStorage = {
    getItem:key=>store.get(key)??null,
    setItem:(key,value)=>store.set(key,value),
    removeItem:key=>store.delete(key)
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
    const toggle=(enabled,choice)=>{
      $('sharingButton').onclick();
      $(enabled?'modeShared':'modeSeparate').onclick();
      if(choice){
        const select=$(enabled?'sharingSource':'sharingSplit');
        select.value=choice;
        select.onchange();
      }
      $('sharingForm').onsubmit({preventDefault(){}});
    };
    return {state,editor,sync,toggle,$};
  }
  const a=read(orbit,legacyOrbit), b=read(rail,legacyRail);
  const first=tab('orbit',orbit,a), second=tab('rail',rail,b);
  return {a,b,first,second,store,localStorage};
}

test('shared changes propagate, guard a draft, and leave the separate menus intact', () => {
  const {a,b,first,second,store}=sharingFixture();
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

test('merge and separate into two persistent copies, rolling back a failed write', () => {
  const {first,second,store,localStorage}=sharingFixture();
  first.toggle(true,'merge');
  second.sync.checkRemote();
  const merged=json(second.state.current);
  assert.equal(merged.menu.tree.length,8);
  const previous=new Map(store);
  const write=localStorage.setItem;
  localStorage.setItem=(key,value)=>{
    if(key==='menu-samples.stacked-rail.v1')throw new Error('Storage full');
    write(key,value);
  };
  second.toggle(false,'copy');
  assert.equal(second.sync.active,true);
  assert.deepEqual(store,previous);
  assert.equal(second.$('sharingError').hidden,false);
  localStorage.setItem=write;
  second.toggle(false,'copy');
  first.sync.checkRemote();
  assert.equal(first.sync.active,false);
  assert.deepEqual(json(first.state.current),merged);
  assert.deepEqual(json(second.state.current),merged);
  first.state.current.menu.tree[0].name='Changed in Orbit';
  assert.deepEqual(json(second.state.current),merged);
  assert.equal(store.size,4);
});
