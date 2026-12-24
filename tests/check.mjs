import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
for (const file of ['app.js','distance.js','family.js','shared.js','config.js','sw.js']) {
  const result = spawnSync(process.execPath, ['--input-type=module','--check'], { input: fs.readFileSync(root + 'web/' + file, 'utf8'), encoding: 'utf8' });
  assert.equal(result.status, 0, file + ': ' + result.stderr);
}
const storage = new Map();
function load() {
  const nodes = new Map();
  const get = id => {
    if (!nodes.has(id)) nodes.set(id, { textContent:'', innerHTML:'', style:{}, hidden:false, disabled:false });
    return nodes.get(id);
  };
  const nav = [0,1,2].map(day => ({ dataset:{day}, classList:{toggle(){}} }));
  const context = { URLSearchParams, document:{getElementById:get,querySelectorAll:()=>nav}, window:{}, navigator:{},
    localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},
    setTimeout:()=>1, clearTimeout(){}, confirm:()=>true, location:{protocol:'http:'} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(root+'web/app.js','utf8'),context);
  return {context,get,nav};
}
let page = load();
assert.equal(page.context.window.tripApp.count,18);
const route = new URL(page.context.window.tripApp.fullRouteUrl());
assert.match(route.searchParams.get('origin'), /Delhi School of Excellence/);
assert.match(route.searchParams.get('destination'), /FabHotel RR Grand/);
assert.equal(route.searchParams.get('waypoints').split('|').length,3);
assert.doesNotMatch(route.searchParams.get('waypoints'), /Mid.Land/);
assert.match(route.searchParams.get('waypoints'), /LB Nagar/);
assert.doesNotMatch(route.searchParams.get('waypoints'), /Shamshabad/);
assert.equal(page.get('complete').disabled,true);
assert.equal(page.get('reset').hidden,true,'reset is hidden before departure');
page.get('start').onclick();
assert.equal(page.get('reset').hidden,false,'reset is available during the journey');
assert.equal(page.context.window.tripApp.getState().started,true);
assert.equal(page.get('start').hidden,true);
assert.equal(page.get('complete').hidden,false);
assert.equal(page.context.window.tripApp.getState().index,1);
assert.match(page.get('nextTitle').textContent,/Breakfast/);
const unchangedRoute = page.get('nextMap').innerHTML;
page.get('complete').onclick();
assert.equal(page.get('nextMap').innerHTML,unchangedRoute,'outbound checklist must keep one hotel-bound route');
page.context.window.tripApp.apply({started:true,index:1});
page = load();
assert.equal(page.context.window.tripApp.getState().index,1,'progress persists after reload');
page.nav[2].onclick();
assert.equal(page.context.window.tripApp.getState().index,1,'browsing a day must not advance journey');
for(let i=1;i<18;i++) page.get('complete').onclick();
assert.equal(page.get('nextTitle').textContent,'Trip completed');
assert.equal(page.get('complete').disabled,true);
page.get('reset').onclick();
assert.equal(page.context.window.tripApp.getState().index,0);
assert.equal(page.context.window.tripApp.getState().started,false);
assert.equal(page.get('reset').hidden,true,'reset disappears once the journey is reset');
page.context.window.tripApp.apply({started:true,index:7});
page.context.window.tripApp.editable(false);
assert.equal(page.get('complete').disabled,true);
assert.equal(page.get('reset').disabled,true);
page.context.window.tripSharedPermissions = () => page.context.window.tripApp.editable(false);
page.nav[0].onclick();
assert.equal(page.get('complete').disabled,true,'viewers stay read-only after changing day');
const manifest = JSON.parse(fs.readFileSync(root+'web/manifest.webmanifest','utf8'));
assert.equal(manifest.start_url,'./');
const html = fs.readFileSync(root+'web/index.html','utf8');
assert.match(fs.readFileSync(root+'web/styles.css','utf8'), /\[hidden\]\s*\{\s*display:\s*none\s*!important\s*\}/, 'hidden sign-in controls must stay hidden despite button display styling');
for(const match of html.matchAll(/(?:src|href)="\.\/([^"?#]+)"/g)) assert.ok(fs.existsSync(root+'web/'+match[1]),'missing asset '+match[1]);
assert.equal([...html.matchAll(/id="([^"]+)"/g)].length,new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1])).size,'duplicate element IDs');
console.log('PASS: syntax, 18 steps, controls, persistence, reset, viewer controls, asset references.');
await import('./sharing.mjs');

await import('./distance.mjs');

await import('./family.mjs');
await import('./startup.mjs');
