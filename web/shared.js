import { sharing } from './config.js';
const el = id => document.getElementById(id);
const status = text => { el('sharedStatus').textContent = text; };
if (sharing.enabled) connect().catch(error => {
  status('Sharing could not load. Personal mode is available. ' + error.message);
});
async function connect() {
  const base = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const [{ initializeApp }, authSDK, dbSDK] = await Promise.all([
    import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'),
    import(base + 'firebase-firestore.js')
  ]);
  const app = initializeApp(sharing.firebase);
  const auth = authSDK.getAuth(app);
  const db = dbSDK.getFirestore(app);
  const ref = dbSDK.doc(db, 'trips', sharing.tripId);
  const accessRef = dbSDK.doc(db, 'access', sharing.tripId);
  const personalHandlers = Object.fromEntries(['start','complete','reset'].map(id => [id, el(id).onclick]));
  let unsubscribe, owner = false, ready = false, busy = false, exists = false, revision = 0, generation = 0;
  function permissions() { window.tripApp.editable(owner && ready && exists && !busy && navigator.onLine); }
  window.addEventListener('offline', () => { if (auth.currentUser) { permissions(); status('Offline · showing last received progress. Updates are paused.'); } });
  window.addEventListener('online', () => { if (auth.currentUser) { permissions(); status('Reconnecting to shared trip…'); } });
  async function change(action) {
    if (!owner || !ready || !exists || busy || !navigator.onLine) return;
    if (action === 'reset' && !confirm('Reset the shared trip for everyone?')) return;
    busy = true; permissions();
    const expected = revision;
    try {
      await dbSDK.runTransaction(db, async transaction => {
        const snap = await transaction.get(ref);
        if (!snap.exists() || snap.data().revision !== expected) throw new Error('Progress changed on another device. Review the latest stop and try again.');
        const old = snap.data();
        const next = action === 'reset' ? { started: false, index: 0 } : action === 'start'
          ? { started: true, index: old.index }
          : { started: old.started, index: Math.min(window.tripApp.count, old.index + 1) };
        transaction.set(ref, { ...next, revision: expected + 1, updatedAt: dbSDK.serverTimestamp() });
      });
    } catch (error) { status('Update not saved: ' + error.message); }
    finally { busy = false; permissions(); }
  }
  el('signIn').hidden = false;
  el('signIn').onclick = async () => {
    try { await authSDK.signInWithPopup(auth, new authSDK.GoogleAuthProvider()); }
    catch (error) { status('Sign-in failed: ' + error.message + ' Open in your main browser and allow the sign-in popup.'); }
  };
  el('signOut').onclick = () => authSDK.signOut(auth).catch(error => status(error.message));
  el('createShared').onclick = async () => {
    if (!owner || busy || !navigator.onLine) return;
    busy = true; el('createShared').disabled = true;
    try {
      await dbSDK.runTransaction(db, async transaction => {
        if ((await transaction.get(ref)).exists()) throw new Error('The shared trip already exists.');
        transaction.set(ref, { started: false, index: 0, revision: 0, updatedAt: dbSDK.serverTimestamp() });
      });
    } catch (error) { status('Could not create trip: ' + error.message); }
    finally { busy = false; el('createShared').disabled = false; permissions(); }
  };
  authSDK.onAuthStateChanged(auth, async user => {
    const currentGeneration = ++generation;
    if (unsubscribe) unsubscribe();
    owner = false; ready = false; exists = false;
    el('signIn').hidden = !!user; el('signOut').hidden = !user; el('createShared').hidden = true;
    if (!user) {
      window.tripSharedPermissions = null;
      for (const [id, handler] of Object.entries(personalHandlers)) el(id).onclick = handler;
      window.tripApp.editable(true);
      status('Personal mode · sign in to follow the shared family trip.');
      return;
    }
    window.tripSharedPermissions = permissions;
    for (const id of ['start','complete','reset']) el(id).onclick = () => change(id);
    permissions(); status('Checking family access…');
    try {
      const access = await dbSDK.getDoc(accessRef);
      if (generation !== currentGeneration) return;
      if (!access.exists()) throw new Error('Family access has not been configured.');
      owner = user.email === access.data().ownerEmail;
      unsubscribe = dbSDK.onSnapshot(ref, { includeMetadataChanges: true }, snap => {
        if (generation !== currentGeneration) return;
        ready = !snap.metadata.fromCache; exists = snap.exists();
        el('createShared').hidden = !owner || exists;
        if (exists) {
          const value = snap.data();
          if (typeof value.started !== 'boolean' || !Number.isInteger(value.index) || value.index < 0 || value.index > window.tripApp.count) {
            ready = false; permissions(); status('Shared progress has an invalid format.'); return;
          }
          revision = value.revision;
          window.tripApp.apply(value);
          status((owner ? 'Organiser · you control shared progress.' : 'Family view · following organiser’s progress.') + (ready ? ' Connected.' : ' Showing cached progress; reconnecting…'));
        } else status(owner ? 'Ready · create the shared trip to begin at the first stop.' : 'Waiting for the organiser to create the shared trip.');
        permissions();
      }, error => { ready = false; permissions(); status('Sharing unavailable: ' + error.message); });
    } catch (error) { permissions(); status('No shared access: ' + error.message + ' Sign out to use personal mode.'); }
  });
}
