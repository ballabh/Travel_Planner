import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const nodes=new Map();const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{}});return nodes.get(id);};
let trip={started:false,index:0,milestone:'Leave DSE',map:'https://www.google.com/maps/dir/?api=1'};
let distance={coveredKm:50,totalKm:300,sampledAt:Date.now()};
const context={URLSearchParams,location:{search:''},navigator:{onLine:true},Date,Intl,Math,Number,setInterval(){},
  document:{getElementById:el,body:{classList:{add(){}}}},
  window:{addEventListener(){},tripApp:{getSummary:()=>trip},distanceTracker:{get:()=>distance}}};
vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('../web/family.js',import.meta.url),'utf8'),context);
assert.match(el('familyMessage').textContent,/not started yet/);
assert.equal(el('familyDistanceSection').hidden,true);
assert.equal(el('familyRouteCard').hidden,true);
context.window.familyDashboard.received();
assert.match(el('familyMessage').textContent,/not started yet/);
assert.equal(el('familyMap').hidden,true);
trip.started=true;trip.index=1;trip.milestone='Breakfast · Vivera';context.window.familyDashboard.refresh();
assert.match(el('familyMessage').textContent,/started our first milestone/);
assert.equal(el('familyRouteCard').hidden,false);assert.equal(el('familyGraphic').hidden,false);
assert.equal(el('familyCovered').textContent,'50 / 300');assert.match(el('familyRemaining').textContent,/250 km/);
assert.match(el('familyPhase').textContent,/Milestone 1/);assert.match(el('familyNext').textContent,/Vivera/);
assert.match(el('familyEtaNote').textContent,/55 km\/h/);
distance.sampledAt=Date.now()-600000;context.window.familyDashboard.refresh();
assert.equal(el('familyEta').textContent,'Waiting for fresh GPS');
trip.index=7;context.window.familyDashboard.refresh();assert.equal(el('familyDistanceSection').hidden,true);
assert.match(el('familyRoute').textContent,/Narasimha/);
trip.index=18;context.window.familyDashboard.refresh();assert.equal(el('familyMap').hidden,true);
console.log('PASS: family dashboard, milestone phases, counter, stale GPS arrival suppression and completion.');

trip.started=false;trip.index=0;context.window.familyDashboard.refresh();assert.equal(el('familyGraphic').hidden,true);assert.equal(el('familyEtaSection').hidden,true);
