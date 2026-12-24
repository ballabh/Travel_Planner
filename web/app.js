
const days=[
{title:'Friday · Hyderabad to Vijayawada',items:[
['Leave Delhi School of Excellence, Attapur','5:30am','Open the full hotel-bound route once. Start near Delhi School of Excellence, Pillar 143, Hyderguda, Attapur. Keep Google Maps running through the breaks.','Delhi School of Excellence Attapur Pillar 143 Hyderabad'],
['Breakfast · Hotel Vivera, Narketpally','First comfort break','Use the Hyderabad-to-Vijayawada branch on the left; the chain has a separate return-side branch. Allow 30–40 minutes. This can exceed 100 km from Attapur via ORR: take an earlier safe left-side break if needed.','Hotel Vivera Hyderabad Vijayawada Highway Narketpally'],
['Washroom & tea · 7 Food Court, Rayangudem','Second comfort break','Near Suryapet, reported on the left towards Vijayawada. Take 15–20 minutes. Keep the existing hotel-bound navigation; continue after the waypoint. If access needs a U-turn or detour, skip this stop.','7 Food Court Rayangudem Suryapet'],
['Optional comfort break · Kodad / Garikapadu stretch','After another 80–100 km, or sooner','Choose an open restaurant with washrooms and a safe entrance on your left. No unverified restaurant is forced into navigation here. Stay on NH65; skip any entrance requiring a U-turn.',''],
['Check in · FabHotel RR Grand','Around 12:30–2pm','Continue on the same route to FabHotel RR Grand near Trendset Mall, Benz Circle. Lunch and rest after check-in; arrival depends on stops and traffic.','FabHotel RR Grand Vijayawada Trendset Mall'],
['Sri Kanaka Durga Temple','Leave hotel around 4pm','Allow city-traffic and darshan time. Check same-day temple access arrangements; choose the least strenuous access for your mother. Return to RR Grand for the night.','Sri Kanaka Durga Temple Vijayawada']
]},
{title:'Saturday · Mangalagiri and Suryalanka',items:[
['Breakfast & check out · RR Grand','7:30–8am departure','Have breakfast and load luggage. Leave enough time for the morning temple visit.','FabHotel RR Grand Vijayawada'],
['Sri Panakala Lakshmi Narasimha Swamy Temple','Morning visit','Mangalagiri: allow 40–60 minutes driving from the hotel and 1½–2 hours for the visit. Confirm that day’s opening hours and vehicle access.','Panakala Lakshmi Narasimha Swamy Temple Mangalagiri'],
['Drive to Bapatla · short comfort break','Late morning','Continue via Guntur and Ponnur. Allow approximately 2½–3 hours to Hotel M including a short restaurant / washroom break. Choose a suitable open restaurant before anyone becomes uncomfortable.','Hotel M Suryalanka Bapatla'],
['Check in · Hotel M','Around 1–2pm','Notify the hotel of the revised arrival time. Lunch and rest. One four-bed AC room with an extra person is booked.','Hotel M Suryalanka Bapatla'],
['Suryalanka Beach','Around 4pm','Approximately 5½–6 km / 15–20 minutes from the hotel, subject to its exact entrance. Enjoy the beach and return to Hotel M for the night. Follow local swimming warnings.','Suryalanka Beach Bapatla']
]},
{title:'Sunday · Return to Attapur',items:[
['Optional sunrise & breakfast','Early morning','Visit the beach only if everyone is comfortable with the early start. Have breakfast and pack.','Suryalanka Beach Bapatla'],
['Check out · Hotel M','By 10am','Begin the return with fuel and water. Allow approximately 9–11 hours with breaks on the longer route via Vijayawada.','Hotel M Suryalanka Bapatla'],
['Return via Guntur & Vijayawada','Morning / midday','Take Bapatla → Guntur → Vijayawada, then join NH65 towards Hyderabad. Take a suitable restaurant break after 80–100 km or earlier as needed.','Vijayawada'],
['Break · Mid-Land, Anumanchipalli','As needed','Use a safe entrance on your direction of travel. Take 20–40 minutes for food and washrooms.','Mid Land Restaurant Anumanchipalli'],
['Break · Highway Seven, Suryapet','As needed','Plan breaks roughly every 80–100 km or 90 minutes; stop sooner if tired. Take 15–30 minutes.','Highway Seven Rayangudem Suryapet'],
['Break · Chityal / Narketpally','As needed','Choose 7 Midway Plaza or Hotel Vivera with safe access from your carriageway. Take 15–30 minutes before the final leg.','7 Midway Plaza Chityal'],
['Home · Attapur','Evening, traffic dependent','Continue NH65 → Pedda Amberpet ORR → Shamshabad → Attapur. If tired, take another safe break before entering the city.','Attapur Hyderabad']
]}];
const flat=days.flatMap((d,di)=>d.items.map((v,ii)=>({v,di,ii})));let state={started:false,index:0,day:0};try{Object.assign(state,JSON.parse(localStorage.getItem('andhraTrip2026')||'{}'))}catch(e){}state.index=Math.max(0,Math.min(flat.length,Number(state.index)||0));state.day=Math.max(0,Math.min(2,Number(state.day)||0));let timer,watch;
const outboundRoute = {
 origin: 'Delhi School of Excellence, Pillar No 143, Hyderguda, Attapur, Hyderabad',
 destination: 'FabHotel RR Grand Next to Trendset Mall Acharya Ranga Nagar Benz Circle Vijayawada',
 waypoints: ['Shamshabad ORR Interchange Hyderabad', 'Hotel Vivera Hyderabad Vijayawada Highway Narketpally 6568+GR7', '7 Food Court Rayangudem Suryapet 17.1506494,79.5769862']
};
function fullRouteUrl() {
 const params = new URLSearchParams({api:'1', origin:outboundRoute.origin, destination:outboundRoute.destination, travelmode:'driving', waypoints:outboundRoute.waypoints.join('|')});
 return 'https://www.google.com/maps/dir/?'+params;
}
function routeButton() { return '<a class="btn" target="_blank" rel="noopener" href="'+fullRouteUrl()+'">Open full route to Vijayawada hotel</a>'; }
const $=id=>document.getElementById(id);const maps=q=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q)+'&travelmode=driving';
function save(){try{localStorage.setItem('andhraTrip2026',JSON.stringify(state))}catch(e){$('gps').textContent='Storage unavailable: keep this page open to retain progress.'}}
function remind(){clearTimeout(timer);timer=setTimeout(()=>{$('toast').textContent='Time for a comfort check: consider a safe restaurant / washroom break. Stop only where it is safe.';$('toast').style.display='block'},90*60*1000)}
function render(){const current=flat[state.index];$('nextTitle').textContent=state.started?(current?'In progress: '+current.v[0]:'Trip completed'):'Ready for the road';$('nextInfo').textContent=state.started?(current?current.v[1]+' · '+current.v[2]:'All planned stops are complete.'): 'Start on Friday 25 December. Mark each stop completed to show the next one.';$('bar').style.width=(state.index/flat.length*100)+'%';$('start').hidden=state.started;$('reset').hidden=!state.started;$('complete').hidden=!state.started||!current;window.distanceTracker?.journey(state.started,state.index);$('complete').disabled=!state.started||!current;$('nextMap').innerHTML=current?(state.index<=4?routeButton():'<a class="btn" target="_blank" rel="noopener" href="'+maps(current.v[3])+'">Navigate to next destination</a>'):'';
$('days').innerHTML=days.map((d,di)=>'<section class="day" style="display:'+(di===state.day?'block':'none')+'"><h2>'+d.title+'</h2>'+d.items.map((v,ii)=>{let ix=flat.findIndex(f=>f.di===di&&f.ii===ii);return '<article class="card '+(ix===state.index&&state.started?'active':'')+' '+(ix<state.index?'done':'')+'"><div class="eyebrow">'+v[1]+(ix<state.index?' · completed':'')+'</div><h2>'+v[0]+'</h2><p>'+v[2]+'</p>'+(di===0&&ii<=4?'<p class="muted">'+(ii===0?'Use the full route above.':ii===3?'Optional stop · no forced map detour.':'Included in the same journey · keep navigation running.')+'</p>':'<div class="mapbuttons"><a class="btn secondary" target="_blank" rel="noopener" href="'+maps(v[3])+'">Google Maps</a></div>')+'</article>'}).join('')+'</section>').join('');document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('selected',+b.dataset.day===state.day));save();window.tripSharedPermissions?.();window.tripFamilyUI?.refresh()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{state.day=+b.dataset.day;render()});$('start').onclick=()=>{state.started=true;if(state.index===0)state.index=1;state.day=flat[state.index]?.di||0;remind();render()};$('complete').onclick=()=>{if(state.index<flat.length)state.index++;state.day=flat[state.index]?.di??2;$('toast').style.display='none';if(state.index<flat.length)remind();else clearTimeout(timer);render()};$('reset').onclick=()=>{if(confirm('Reset all journey progress?')){state={started:false,index:0,day:0};window.distanceTracker?.reset();clearTimeout(timer);$('toast').style.display='none';render()}};
$('locate').onclick=()=>{if(!navigator.geolocation){$('gps').textContent='Location is unavailable in this browser. Use the Google Maps buttons.';return}if(watch!==undefined){navigator.geolocation.clearWatch(watch);watch=undefined;window.distanceTracker?.pause();$('locate').textContent='Enable location';$('gps').textContent='Location turned off.';return}watch=navigator.geolocation.watchPosition(p=>{window.distanceTracker?.fix(p);$('gps').textContent='Location active · accuracy about '+Math.round(p.coords.accuracy)+' m. Google Maps will use your current location when navigation opens.';$('locate').textContent='Turn off location'},e=>{$('gps').textContent='Location unavailable. Open over HTTPS and allow location, or use the Maps buttons.';if(watch!==undefined)navigator.geolocation.clearWatch(watch);watch=undefined},{enableHighAccuracy:true,maximumAge:30000,timeout:20000})};render();if(state.started&&state.index<flat.length)remind();

window.tripApp = {
  fullRouteUrl,
  getSummary: () => ({started:state.started,index:state.index,milestone:flat[state.index]?.v[0],map:state.index<=4?fullRouteUrl():maps(flat[state.index]?.v[3]||'Attapur Hyderabad')}),
  count: flat.length,
  getState: () => ({ started: state.started, index: state.index }),
  apply: value => {
    const changed = state.index !== value.index || state.started !== value.started;
    if (!value.started && value.index===0) window.distanceTracker?.reset();
    state.started = value.started;
    state.index = value.index;
    if (changed) state.day = flat[value.index]?.di ?? 2;
    render();
    if (changed) {
      if (state.started && state.index < flat.length) remind();
      else clearTimeout(timer);
    }
  },
  editable: enabled => {
    $('start').disabled = !enabled;
    $('complete').disabled = !enabled || !state.started || state.index >= flat.length;
    $('reset').disabled = !enabled;
  }
};
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
