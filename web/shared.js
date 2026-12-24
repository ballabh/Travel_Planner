import { sharing } from './config.js';
const el = id => document.getElementById(id);
const status = text => { el('sharedStatus').textContent = text; window.tripFamilyUI?.connection(text); };
const organiserPage = new URLSearchParams(location.search).get('organiser') === '1';
if (sharing.enabled) {
  window.tripSharedPermissions = () => window.tripApp.editable(false);
  window.distanceTracker?.access(false);
  window.tripSharedPermissions();
  for (const id of ['start','complete','reset']) el(id).hidden = true;
  status('Connecting to shared trip…');
  connect().catch(error => status('Shared progress unavailable. Updates remain locked. ' + error.message));
}
else status('Personal mode · Google sign-in and shared progress have not been configured.');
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
  const distanceRef = dbSDK.doc(db, 'trips', sharing.tripId, 'telemetry', 'distance');
  let lastDistanceWrite = 0, distanceBusy = false, distanceWrite;
  let unsubscribe, owner = false, ready = false, busy = false, exists = false, revision = 0, generation = 0;
  function permissions() {
    const canEdit = organiserPage && owner;
    const progress = window.tripApp.getState();
    el('start').hidden = !canEdit || progress.started;
    el('complete').hidden = !canEdit || !progress.started || progress.index >= window.tripApp.count;
    el('reset').hidden = !canEdit || !exists || !progress.started;
    window.distanceTracker?.access(canEdit && ready && !busy && navigator.onLine);
    el('createShared').hidden = !canEdit || exists;
    el('createShared').disabled = !ready || busy || !navigator.onLine;
    window.tripApp.editable(canEdit && ready && exists && !busy && navigator.onLine);
  }
  window.tripSharedPermissions = permissions;
  function showStatus() {
    if (!ready) { status('Showing last received progress · reconnecting. Updates are paused.'); return; }
    if (!exists) { status(owner ? 'Organiser · create the shared trip to begin.' : 'Waiting for the organiser to start the shared trip.'); return; }
    if (!window.tripApp.getState().started) {
      status(owner ? 'Journey not started · sharing is stopped. Press Start journey when ready.' : 'Journey not started · progress will appear once the organiser starts sharing.');
      return;
    }
    status((owner ? 'Organiser · only your authorised account can update progress.' : 'View only · following the organiser. No sign-in needed.') + ' Connected.');
  }
  window.addEventListener('offline', () => { ready = false; permissions(); status('Offline · showing last received progress. Updates are paused.'); });
  window.addEventListener('online', () => { permissions(); status('Reconnecting to shared trip…'); });
  async function change(action) {
    if (!owner || !ready || !exists || busy || !navigator.onLine) {
      if (action === 'reset') status('Reset is unavailable. Sign in as the organiser and wait for the connection to finish.');
      return;
    }
    if (action === 'reset' && !confirm('Stop sharing and reset the journey for everyone?')) return;
    busy = true; permissions();
    status(action === 'reset' ? 'Stopping sharing and clearing journey progress…' : 'Saving journey progress…');
    const expected = revision;
    try {
      if (action === 'reset' && distanceWrite) await distanceWrite;
      const saved = await dbSDK.runTransaction(db, async transaction => {
        const snap = await transaction.get(ref);
        if (!snap.exists() || (action !== 'reset' && snap.data().revision !== expected)) throw new Error('Progress changed on another device. Review the latest stop and try again.');
        const old = snap.data();
        const next = action === 'reset' ? { started: false, index: 0 } : action === 'start'
          ? { started: true, index: old.index === 0 ? 1 : old.index }
          : { started: old.started, index: Math.min(window.tripApp.count, old.index + 1) };
        const value = { ...next, revision: old.revision + 1, updatedAt: dbSDK.serverTimestamp() };
        transaction.set(ref, value);
        if (action === 'reset') {
          transaction.set(distanceRef, { coveredKm: 0, totalKm: window.distanceTracker?.get().totalKm || 330, sampledAt: 0, updatedAt: dbSDK.serverTimestamp() });
        }
        return value;
      });
      revision = saved.revision;
      window.tripApp.apply(saved);
      window.tripFamilyUI?.received();
      if (action === 'reset') { window.distanceTracker?.reset(); lastDistanceWrite = 0; }
      showStatus();
    } catch (error) { status((action === 'reset' ? 'Reset failed; journey was not reset. Publish the latest Firestore rules and check your connection. ' : 'Update not saved: ') + error.message); }
    finally { busy = false; permissions(); }
  }
  el('signIn').hidden = !organiserPage;
  el('signIn').onclick = async () => {
    el('signIn').disabled = true;
    status('Opening Google sign-in…');
    try { await authSDK.signInWithPopup(auth, new authSDK.GoogleAuthProvider()); }
    catch (error) {
      const hints = {
        'auth/unauthorized-domain': 'Add this website hostname to Firebase Authentication → Settings → Authorized domains.',
        'auth/operation-not-allowed': 'Enable the Google provider in Firebase Authentication → Sign-in method.',
        'auth/popup-blocked': 'Allow popups for this site and open it in Chrome or Safari.',
        'auth/popup-closed-by-user': 'Sign-in was closed. Tap Sign in to try again.',
        'auth/network-request-failed': 'Check your internet connection and try again.',
        'auth/invalid-api-key': 'Check the Firebase Web app configuration in web/config.js.'
      };
      status('Sign-in failed (' + (error.code || 'unknown') + '). ' + (hints[error.code] || error.message));
    } finally { el('signIn').disabled = false; }
  };
  if (window.distanceTracker) {
    window.onTripDistanceChange = async value => {
      if (!owner || !ready || !exists || busy || !window.tripApp.getState().started || !navigator.onLine || distanceBusy) return;
      const now = Date.now();
      if (value.sampledAt && now-lastDistanceWrite < 30000) return;
      distanceBusy = true;
      try {
        distanceWrite = dbSDK.setDoc(distanceRef, { ...value, updatedAt: dbSDK.serverTimestamp() });
        await distanceWrite;
        lastDistanceWrite = now;
      } catch (error) { status('Distance has not synced: ' + error.message); }
      finally { distanceBusy = false; distanceWrite = undefined; }
    };
    dbSDK.onSnapshot(distanceRef, snap => {
      if (snap.exists() && window.tripApp.getState().started) window.distanceTracker.apply(snap.data());
    }, error => status('Distance sharing unavailable: publish the updated Firestore rules. ' + error.message));
  }
  el('signOut').onclick = () => authSDK.signOut(auth).catch(error => status(error.message));
  el('createShared').onclick = async () => {
    if (!owner || !ready || busy || !navigator.onLine) return;
    busy = true; el('createShared').disabled = true;
    try {
      await dbSDK.runTransaction(db, async transaction => {
        if ((await transaction.get(ref)).exists()) throw new Error('The shared trip already exists.');
        transaction.set(ref, { started: false, index: 0, revision: 0, updatedAt: dbSDK.serverTimestamp() });
      });
    } catch (error) { status('Could not create trip: ' + error.message); }
    finally { busy = false; el('createShared').disabled = false; permissions(); }
  };
  for (const id of ['start','complete','reset']) el(id).onclick = () => change(id);
  // Public read of this one progress document; writes still require the organiser.
  unsubscribe = dbSDK.onSnapshot(ref, { includeMetadataChanges: true }, snap => {
    ready = !snap.metadata.fromCache; exists = snap.exists();
    if (exists) {
      const value = snap.data();
      if (typeof value.started !== 'boolean' || !Number.isInteger(value.index) || value.index < 0 || value.index > window.tripApp.count || !Number.isInteger(value.revision)) {
        ready = false; permissions(); status('Shared progress has an invalid format.'); return;
      }
      revision = value.revision;
      window.tripApp.apply(value);
      window.tripFamilyUI?.received();
    }
    showStatus(); permissions();
  }, error => { ready = false; permissions(); status('Shared progress unavailable: ' + error.message + ' The organiser may need to publish the updated Firestore rules.'); });
  authSDK.onAuthStateChanged(auth, async user => {
    const currentGeneration = ++generation;
    owner = false;
    el('signIn').hidden = !organiserPage || !!user;
    el('signOut').hidden = !organiserPage || !user;
    permissions();
    if (!organiserPage || !user) { showStatus(); return; }
    status('Checking organiser access…');
    try {
      const access = await dbSDK.getDoc(accessRef);
      if (generation !== currentGeneration) return;
      owner = access.exists() && user.emailVerified === true && user.email === access.data().ownerEmail;
      permissions();
      if (owner) showStatus();
      else status('This account cannot update the trip. Only the configured organiser may do so.');
    } catch (error) { permissions(); status('Organiser access denied: ' + error.message); }
  });
}
