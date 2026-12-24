// GPS distance is an estimate, not a routing engine or Google Maps road ETA.
(() => {
  const el = id => document.getElementById(id);
  let data = { coveredKm: 0, totalKm: 330, sampledAt: 0 }, lastFix, active = false, canEdit = true;
  try { Object.assign(data, JSON.parse(localStorage.getItem('andhraDistance2026') || '{}')); } catch {}
  function render() {
    el('distanceCovered').textContent = Math.floor(data.coveredKm) + ' / ' + Math.round(data.totalKm) + ' km recorded';
    el('distanceRemaining').textContent = Math.max(0, Math.round(data.totalKm - data.coveredKm)) + ' km of planned distance remaining';
    el('distanceUpdated').textContent = data.sampledAt ? 'Last GPS update: ' + new Date(data.sampledAt).toLocaleTimeString() : 'Waiting for organiser GPS after departure.';
    el('totalDistance').value = data.totalKm;
    el('distanceSetup').hidden = !canEdit;
    try { localStorage.setItem('andhraDistance2026', JSON.stringify(data)); } catch {}
    window.familyDashboard?.refresh();
  }
  function announce() { render(); window.onTripDistanceChange?.({ ...data }); }
  function reset() { data.coveredKm = 0; data.sampledAt = 0; lastFix = undefined; render(); }
  function metres(a,b) {
    const r = Math.PI / 180, dLat = (b.latitude-a.latitude)*r, dLon=(b.longitude-a.longitude)*r;
    const x=Math.sin(dLat/2)**2+Math.cos(a.latitude*r)*Math.cos(b.latitude*r)*Math.sin(dLon/2)**2;
    return 6371000*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
  }
  window.distanceTracker = {
    get: () => ({ ...data }),
    reset,
    access(value) { canEdit=value; if(!value)lastFix=undefined; render(); },
    journey(started,index) { const next=started&&index>=1&&index<=4; if(next!==active)lastFix=undefined; active=next; },
    apply(value) {
      if(!Number.isFinite(value.coveredKm)||value.coveredKm<0||value.coveredKm>3000||!Number.isFinite(value.totalKm)||value.totalKm<1||value.totalKm>2000||!Number.isFinite(value.sampledAt))return;
      data={coveredKm:value.coveredKm,totalKm:value.totalKm,sampledAt:value.sampledAt};render();
    },
    fix(position) {
      if(!active||!canEdit)return;
      const c=position.coords, now=position.timestamp;
      if(!Number.isFinite(c.latitude)||!Number.isFinite(c.longitude)||c.accuracy>50||!Number.isFinite(now))return;
      const current={latitude:c.latitude,longitude:c.longitude,accuracy:c.accuracy,time:now};
      if(lastFix){
        const seconds=(now-lastFix.time)/1000, distance=metres(lastFix,current);
        if(seconds<=0)return;
        if(seconds>120){lastFix=current;data.sampledAt=now;announce();return;}
        if(distance/seconds>160/3.6)return;
        if(distance<Math.max(20,c.accuracy,lastFix.accuracy))return;
        data.coveredKm=Math.min(3000,data.coveredKm+distance/1000);
      }
      lastFix=current;data.sampledAt=now;announce();
    },
    pause() {lastFix=undefined;}
  };
  el('saveDistance').onclick=()=>{
    if(!canEdit)return;
    const total=Number(el('totalDistance').value);
    if(!Number.isFinite(total)||total<1||total>2000)return;
    data.totalKm=total;announce();
  };
  render();
})();
