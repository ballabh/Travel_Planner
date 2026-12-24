// Public family dashboard. All updates come from the organiser's shared state.
(() => {
  const $=id=>document.getElementById(id);
  const isFamily=new URLSearchParams(location.search).get('organiser')!=='1';
  if(isFamily)document.body.classList.add('family-mode');
  $('familyDashboard').hidden=!isFamily;
  let received=false, connection='Connecting to family journey…';
  const phases=[
    {number:1,title:'DSE → RR Grand',place:'Vijayawada · hotel-bound',max:4},
    {number:2,title:'Sri Kanaka Durga Temple',place:'Vijayawada · evening darshan',max:5},
    {number:3,title:'Panakala Narasimha Temple',place:'Mangalagiri · morning visit',max:7},
    {number:4,title:'Mangalagiri → Hotel M',place:'Bapatla · check-in and rest',max:9},
    {number:5,title:'Suryalanka Beach',place:'Beach time · family together',max:11},
    {number:6,title:'Bapatla → Attapur',place:'Homeward journey via NH65',max:17}
  ];
  function render(){
    const trip=window.tripApp.getSummary(),distance=window.distanceTracker?.get();
    const hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hour12:false,timeZone:'Asia/Kolkata'}).format(new Date()));
    $('familyGreeting').textContent=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
    const phase=phases.find(p=>trip.index<=p.max);
    const running=received&&trip.started;
    $('familyMessage').textContent=!running?'The journey has not started yet':phase?.number===1?'Great, we’ve started our first milestone!':phase?'On to milestone '+phase.number+'!':'We have completed our trip';
    $('familyIntro').textContent=!running?'Welcome! Progress will appear here once the organiser starts and shares the journey.':'Follow our family journey here. Milestones update automatically; distance appears as GPS updates arrive.';
    for(const id of ['familyRouteCard','familyNextCard','familyGraphic'])$(id).hidden=!running;
    $('familyGraphicFrom').textContent=phase?.number===1?'DSE · Attapur':'Milestone '+(phase?.number||6);
    $('familyGraphicTo').textContent=phase?.number===1?'RR Grand · Vijayawada':phase?.title||'Trip complete';
    const fraction=phase?.number===1&&distance?.sampledAt?Math.min(1,Math.max(0,distance.coveredKm/distance.totalKm)):phase?0:1;
    $('familyCar').style.left=(fraction*90)+'%';
    $('familyPhase').textContent=phase?'Milestone '+phase.number+' of '+phases.length:'All milestones complete';
    $('familyRoute').textContent=phase?.title||'Home, with memories';
    $('familyPlace').textContent=phase?.place||'Thank you for following our journey';
    $('familyNext').textContent=!received?'Fetching the organiser’s update…':!trip.started?'Waiting for the organiser to start':trip.milestone||'Trip completed';
    $('familyConnection').textContent=navigator.onLine===false?'Offline · showing the last received journey status.':connection;
    const outbound=running&&phase?.number===1;
    $('familyDistanceSection').hidden=!outbound;
    $('familyEtaSection').hidden=!outbound;
    const fresh=received&&navigator.onLine!==false&&distance?.sampledAt>0&&Date.now()-distance.sampledAt<180000;
    if(outbound&&distance){
      const covered=Math.floor(distance.coveredKm),total=Math.round(distance.totalKm),remaining=Math.max(0,total-covered);
      $('familyCovered').textContent=received?covered+' / '+total:'—';
      $('familyRemaining').textContent=received?remaining+' km of planned distance to go':'Waiting for distance';
      $('familyDistanceBar').style.width=(Math.min(100,Math.max(0,100*covered/total)))+'%';
      $('familyGpsAge').textContent=distance.sampledAt?'GPS updated '+new Date(distance.sampledAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST'+(fresh?'':' · updates paused / delayed'):'Waiting for organiser’s GPS';
      if(trip.started&&fresh){
        const minutes=Math.ceil(remaining/55*60);
        $('familyEta').textContent=new Date(Date.now()+minutes*60000).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST';
        $('familyEtaNote').textContent='Planning estimate · '+Math.floor(minutes/60)+'h '+minutes%60+'m driving left at assumed 55 km/h. Breaks and live traffic excluded.';
      }else{
        $('familyEta').textContent=trip.started?'Waiting for fresh GPS':'After departure';
        $('familyEtaNote').textContent='Arrival estimate appears when the organiser shares a fresh GPS update.';
      }
    }
    $('familyMap').href=trip.map;
    $('familyMap').hidden=!running||!phase;
    $('familyDisclaimer').hidden=!running;
    $('familyDisclaimer').textContent=outbound?'GPS-recorded travel and planned remaining distance are estimates. Gaps or detours affect accuracy. Use Google Maps for live road distance and traffic.':'The organiser updates milestones. Distance and arrival tracking currently cover only DSE → RR Grand.';
  }
  window.familyDashboard={refresh:render,connection(text){connection=text;render();},received(){received=true;render();}};
  render();
  setInterval(render,30000);
  window.addEventListener('online',render);window.addEventListener('offline',render);
})();
