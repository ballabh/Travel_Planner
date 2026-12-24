import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../web/index.html',import.meta.url),'utf8');
const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],{style:{},hidden:false,value:'',textContent:'',innerHTML:''}]));
const window={addEventListener(){}};
// Browsers expose HTML ids as window properties; this caused the blank card.
for(const [id,node] of nodes)window[id]=node;
const context={window,URLSearchParams,location:{search:'',protocol:'http:'},navigator:{onLine:true},Date,Intl,Math,Number,JSON,
 localStorage:{getItem:()=>null,setItem(){}},confirm:()=>true,setTimeout:()=>1,clearTimeout(){},setInterval(){},
 document:{getElementById:id=>{assert.ok(nodes.has(id),'missing HTML element '+id);return nodes.get(id);},querySelectorAll:()=>[],body:{classList:{add(){}}}}};
vm.createContext(context);
for(const file of ['distance.js','app.js','family.js'])vm.runInContext(fs.readFileSync(new URL('../web/'+file,import.meta.url),'utf8'),context,{filename:file});
assert.match(nodes.get('familyMessage').textContent,/not started yet/);
context.window.tripApp.apply({started:true,index:1});
context.window.tripFamilyUI.received();
assert.match(nodes.get('familyMessage').textContent,/started our first milestone/);
assert.equal(nodes.get('familyRoute').textContent,'DSE → RR Grand');
assert.equal(nodes.get('familyGraphic').hidden,false);
assert.match(nodes.get('familyNext').textContent,/Vivera/);
assert.equal(nodes.get('familyCovered').textContent,'0 / 330');
assert.ok(nodes.get('familyMap').href.includes('google.com/maps'));
console.log('PASS: real HTML ids and ordered script startup, pre-journey welcome and started dashboard.');
