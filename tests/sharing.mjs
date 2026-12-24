import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source = fs.readFileSync(new URL('../web/shared.js', import.meta.url),'utf8')
  .replace("import { sharing } from './config.js';",'const sharing = {enabled:true,tripId:"andhra-dec-2026",firebase:{}};')
  .replace("import(base + 'firebase-app.js')",'Promise.resolve(mock.app)')
  .replace("import(base + 'firebase-auth.js')",'Promise.resolve(mock.auth)')
  .replace("import(base + 'firebase-firestore.js')",'Promise.resolve(mock.db)');
async function fixture(organiser) {
  const nodes = new Map();
  const el = id => { if (!nodes.has(id)) nodes.set(id,{hidden:true,disabled:false,textContent:''}); return nodes.get(id); };
  let listener, authListener, writes=0, editable=false, displayed, savedWrites=[];
  const auth = {currentUser:null};
  const progress = {started:true,index:2,revision:4};
  const mock = {
    app:{initializeApp:()=>({})},
    auth:{getAuth:()=>auth,GoogleAuthProvider:class{},signInWithPopup:async()=>{},signOut:async()=>{auth.currentUser=null;await authListener(null);},onAuthStateChanged:(_,cb)=>{authListener=cb;cb(null);}},
    db:{getFirestore:()=>({}),doc:(_,collection)=>collection,
      getDoc:async()=>({exists:()=>true,data:()=>({ownerEmail:'organiser@example.com'})}),
      onSnapshot:(_,options,cb)=>{listener=cb;return ()=>{};},
      serverTimestamp:()=>123,
      runTransaction:async(_,cb)=>cb({get:async()=>({exists:()=>true,data:()=>progress}),set:(ref,value)=>{writes++;savedWrites.push({ref,value});}})}
  };
  const context = {mock,URLSearchParams,location:{search:organiser?'?organiser=1':''},navigator:{onLine:true},document:{getElementById:el},confirm:()=>true,
    window:{addEventListener(){},tripApp:{getState:()=>displayed||{started:false,index:0},count:18,editable:v=>{editable=v;},apply:v=>{displayed=v;}}}};
  vm.createContext(context);vm.runInContext(source,context);
  await new Promise(resolve=>setImmediate(resolve));
  const publish=()=>listener({exists:()=>true,data:()=>progress,metadata:{fromCache:false}});
  const login=async email=>{auth.currentUser={email,emailVerified:true};await authListener(auth.currentUser);};
  return {el,publish,login,auth,context,savedWrites,get writes(){return writes;},get editable(){return editable;},get displayed(){return displayed;}};
}
const viewer=await fixture(false);viewer.publish();
assert.equal(viewer.displayed.index,2,'viewers receive progress without authentication');
assert.equal(viewer.el('signIn').hidden,true);assert.equal(viewer.el('signOut').hidden,true);
assert.equal(viewer.el('complete').hidden,true);assert.equal(viewer.editable,false);
await viewer.el('complete').onclick();assert.equal(viewer.writes,0,'viewer actions must never write');
const owner=await fixture(true);owner.publish();await owner.login('organiser@example.com');
assert.equal(owner.editable,true);assert.equal(owner.el('signOut').hidden,false);
await owner.el('complete').onclick();assert.equal(owner.writes,1);
await owner.el('signOut').onclick();
assert.equal(owner.editable,false);assert.equal(owner.displayed.index,3,'logout preserves shared progress');
await owner.el('complete').onclick();assert.equal(owner.writes,1,'logout blocks further writes');
const stranger=await fixture(true);stranger.publish();await stranger.login('other@example.com');
assert.equal(stranger.editable,false);await stranger.el('complete').onclick();assert.equal(stranger.writes,0);
console.log('PASS: anonymous viewing, organiser control, logout protection, unauthorised account blocked (mock SDK).');

const resetOwner=await fixture(true);resetOwner.publish();await resetOwner.login('organiser@example.com');
await resetOwner.el('reset').onclick();
assert.equal(resetOwner.displayed.started,false,'reset must stop the shared journey');
assert.equal(resetOwner.displayed.index,0,'reset must clear milestones');
assert.equal(resetOwner.el('start').hidden,false,'start is available again');
assert.equal(resetOwner.el('complete').hidden,true,'no milestone completion after reset');
assert.equal(resetOwner.el('reset').hidden,true,'no reset button for an unstarted, unshared trip');
assert.equal(resetOwner.writes,2,'journey and distance reset in one transaction');
assert.equal(resetOwner.savedWrites[1].value.coveredKm,0);
assert.equal(resetOwner.savedWrites[1].value.sampledAt,0);
assert.match(resetOwner.el('sharedStatus').textContent,/sharing is stopped/);
console.log('PASS: reset stops sharing, clears milestones and distance together, and restores Start.');
