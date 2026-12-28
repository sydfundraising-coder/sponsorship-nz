/* Sponsorship Reporting Portal — js/app.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   SEARCH (Ctrl+K) · REFRESH · KEYBOARD · DOUBLE-CLICK PROTECTION
   ======================================================================= */
let GRES=[], GSEL=0;
function zsDonorYear(did){ const ys=S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)).map(c=>c.year); const t=zsDefaultYear(); return ys.includes(t)?t:(ys.sort((a,b)=>b-a)[0]||t); }
function gSearch(){
  const q=(el('gq').value||'').trim().toLowerCase(), box=el('gres');
  if(q.length<2){ box.classList.add('hidden'); GRES=[]; return; }
  const has=(...f)=>f.filter(Boolean).join(' ').toLowerCase().includes(q);
  const r=[];
  S.sponsors.forEach(s=>{ if(has(s.business_name,s.contact_name,s.email,s.phone)) r.push({t:s.business_name,s:`${PROG[s.program]||s.program} ${s.season_year||''} · ${centreName(s.centre_id)}${s.contact_name?' · '+s.contact_name:''}`,tag:'Sponsor',go:()=>editSponsor(s.id)}); });
  Object.values(S.zsDonors).forEach(d=>{ if(has(d.full_name,d.display_name,d.email,d.mobile,d.ref)) r.push({t:d.full_name,s:[d.ref,d.mobile,d.email].filter(Boolean).join(' · '),tag:'Jholi Seva',go:()=>zsDonorModal(d.id)}); });
  Object.values(S.zsMerged||{}).forEach(m=>{ if(m.ref&&m.ref.toLowerCase()===q){ const k=zsDonor(m.merged_into); if(k&&k.id) r.unshift({t:k.full_name,s:[k.ref,'(was '+m.ref+')'],tag:'Jholi Seva',go:()=>zsDonorModal(k.id)}); } });
  if(/^j\d{3,}$/.test(q)) r.sort((a,b)=>(b.tag==='Jholi Seva')-(a.tag==='Jholi Seva'));
  S.dikDonors.forEach(d=>{ if(has(d.business_name,d.contact_name,d.mobile,d.email)) r.push({t:d.business_name,s:`${centreName(d.centre_id)}${d.contact_name?' · '+d.contact_name:''}${d.mobile?' · '+d.mobile:''}`,tag:'In kind',go:()=>dikDonorModal(d.id)}); });
  GRES=r.slice(0,20); GSEL=0; renderG();
}
function renderG(){
  const box=el('gres');
  box.innerHTML=GRES.length?GRES.map((x,i)=>`<div class="gi ${i===GSEL?'on':''}" onmousedown="event.preventDefault();gOpen(${i})"><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div><span class="tag">${x.tag}</span></div>`).join('')
    :'<div class="muted" style="padding:10px 12px">No matches</div>';
  box.classList.remove('hidden');
}
function gOpen(i){ const x=GRES[i]; if(!x) return; el('gres').classList.add('hidden'); el('gq').blur(); closeModal(); x.go(); }
function gKey(e){
  if(e.key==='ArrowDown'){ GSEL=Math.min(GSEL+1,GRES.length-1); renderG(); e.preventDefault(); }
  else if(e.key==='ArrowUp'){ GSEL=Math.max(GSEL-1,0); renderG(); e.preventDefault(); }
  else if(e.key==='Enter'){ gOpen(GSEL); }
  else if(e.key==='Escape'){ el('gres').classList.add('hidden'); el('gq').blur(); }
}
async function refreshAll(btn){
  if(btn) btn.classList.add('busy');
  try{ await loadAll(); renderNav(); if(!el('scrim')&&!el('scrim2')) renderView(); if(btn) toast('Up to date','ok'); }
  catch(e){ toast('Could not refresh — check your connection','err'); }
  finally{ if(btn) btn.classList.remove('busy'); }
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); const q=el('gq'); if(q){q.focus(); q.select();} return; }
  if(e.key==='Escape'&&document.activeElement!==el('gq')){ if(el('scrim2')) closeModal(true); else if(el('scrim')) closeModal(); }
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.gsearch')) el('gres')?.classList.add('hidden');
  if(!e.target.closest('.newwrap')) el('newmenu')?.classList.add('hidden');
  // stop accidental double-clicks on save / send buttons inside dialogs
  const b=e.target.closest('.modal footer .btn');
  if(b&&!b.hasAttribute('data-close')&&b.id!=='c_send'&&!b.classList.contains('wa')&&!/^(Cancel|Close)$/.test(b.textContent.trim())){
    setTimeout(()=>{ b.classList.add('busy'); setTimeout(()=>{ if(document.body.contains(b)) b.classList.remove('busy'); },2500); },0);
  }
});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&BOOTED&&LAST_LOAD&&Date.now()-LAST_LOAD>5*60e3&&!el('scrim')&&!el('scrim2')) refreshAll(); });

/* ---------------- modal plumbing (supports one stacked modal) ----------------
   MHIST remembers the windows opened one after another, so Back returns to the previous one. */
let MHIST=[], MCUR=null, MBACK=false;
function modal(title,sub,body,footer,cls,stack){
  if(!stack){
    if(MCUR&&!MBACK&&MCUR[0]!==title) MHIST.push(MCUR);
    if(MHIST.length>20) MHIST.shift();
    MCUR=[title,sub,body,footer,cls];
  }
  if(!stack) closeModal(false,true);
  const scrim=document.createElement('div'); scrim.id=stack?'scrim2':'scrim'; if(stack) scrim.className='s2';
  scrim.style.cssText=stack?'position:fixed;inset:0;display:flex;align-items:flex-start;justify-content:center;padding:34px 16px;overflow:auto;z-index:60;background:rgba(20,16,10,.3)':'';
  scrim.innerHTML=`<div class="modal ${cls||''}"><header>${stack?'<button class="mback" onclick="closeModal(true)" title="Back" aria-label="Back">←</button>':MHIST.length?'<button class="mback" onclick="modalBack()" title="Back to '+esc(MHIST[MHIST.length-1][0])+'" aria-label="Back">←</button>':''}<h3>${esc(title)} ${sub?`<span class="muted" style="font-weight:400;font-size:13px">· ${esc(sub)}</span>`:''}</h3><button class="x" data-close>×</button></header><div class="body">${body}</div><footer>${footer}</footer></div>`;
  document.body.appendChild(scrim);
  scrim.addEventListener('click',e=>{ if(e.target.hasAttribute('data-close')) closeModal(!!stack); });
  setTimeout(selCounts,0);
}
function closeModal(stacked,keep){
  if(stacked){ const s2=el('scrim2'); if(s2){s2.remove();return;} }
  const s2=el('scrim2'); if(s2) s2.remove();
  const s=el('scrim'); if(s) s.remove();
  if(!keep) setTimeout(()=>{ if(!el('scrim')){ MHIST=[]; MCUR=null; } },0);   // window closed for good: forget the trail
}
function modalBack(){ const prev=MHIST.pop(); if(!prev){ closeModal(); return; } MBACK=true; try{ modal(...prev); } finally { MBACK=false; } }
/* Back: closes an overlay, returns to the previous window, or to the previous page */
function goBack(){
  if(el('scrim2')){ closeModal(true); return; }
  if(el('scrim')){ if(MHIST.length) modalBack(); else closeModal(); return; }
  if(history.length>1) history.back(); else location.hash='home';
}
document.addEventListener('keydown',e=>{ if(e.altKey&&e.key==='ArrowLeft'){ e.preventDefault(); goBack(); }
  if(e.key==='Escape'&&(el('scrim')||el('scrim2'))&&!e.target.closest?.('input,textarea,select')){ el('scrim2')?closeModal(true):closeModal(); } });

/* ---------------- boot ---------------- */
window.addEventListener('hashchange',()=>{ closeModal(); toggleNav(false); el('gres')?.classList.add('hidden'); renderView(); window.scrollTo(0,0); });
/* ---------------- page registry ----------------
   Built after every module has loaded. A module that failed to load (missing file or an error in it)
   only takes its own pages down: they show "This section couldn't load" and everything else keeps working. */
const VIEW_FILE={"home": "home", "donors": "donors", "dashboard": "events", "sponsors": "events", "sponsor-list": "events", "artwork": "banners", "reports": "events", "zs-sabhas": "jholi-sabhas", "zs-links": "jholi-sabhas", "zs-donors": "jholi-donors", "zs-slides": "jholi-sabhas", "zs-rts": "rts", "zs-reports": "jholi-reports", "dik-donors": "dik", "dik-schedule": "dik", "dik-reports": "dik", "invites": "invites", "users": "admin", "centres": "admin", "tencents": "projects", "tc-prasangs": "projects", "shbh": "projects", "proj-reports": "projects", "rts-log": "rts", "rts-maint": "rts", "nz-sync": "nz-sync", "modules": "admin"};
const VIEW_FNS={
  'home':"vHome",
  'donors':"vDonors",
  'dashboard':"vDashboard",
  'sponsors':"vSponsors",
  'sponsor-list':"vSponsorList",
  'artwork':"vArtwork",
  'reports':"vReports",
  'zs-sabhas':"vZsSabhas",
  'zs-links':"vZsLinks",
  'zs-donors':"vZsDonors",
  'zs-slides':"vZsSlides",
  'zs-rts':"vZsRts",
  'zs-reports':"vZsReports",
  'dik-donors':"vDikDonors",
  'dik-schedule':"vDikSchedule",
  'dik-reports':"vDikReports",
  'invites':"vInvites",
  'users':"vUsers",
  'centres':"vCentres",
  'tencents':["vProj", "tencents"],
  'tc-prasangs':"vPrasangs",
  'shbh':["vProj", "shbh"],
  'proj-reports':"vProjReports",
  'rts-log':"vRtsLog",
  'rts-maint':"vRtsMaint",
  'nz-sync':"vNzSync",
  'modules':"vModules"
};
const VIEWS={};
Object.entries(VIEW_FNS).forEach(([k,n])=>{
  const fn=Array.isArray(n)?(typeof window[n[0]]==='function'?(v=>window[n[0]](v,n[1])):null):(typeof window[n]==='function'?window[n]:null);
  if(fn){ VIEWS[k]=fn; if(!Array.isArray(n)) Object.defineProperty(fn,'name',{value:n}); }
});
const MOD_FAILED=Object.keys(VIEW_FNS).filter(k=>!VIEWS[k]);
if(MOD_FAILED.length) console.warn('Pages not available (module did not load):',MOD_FAILED.join(', '));
let BOOTED=false;
async function boot(){
  const {data:{session}} = await sb.auth.getSession();
  if(PW_MODE==='invite'){ showPwForm(); return; }
  if(!session){ el('login').classList.remove('hidden'); if(AUTH_ERR) toast(decodeURIComponent(AUTH_ERR[1].replace(/\+/g,' '))+' — request a new link'); return; }
  if(PW_MODE || session.user?.user_metadata?.must_change_password){ if(!PW_MODE) PW_MODE='first'; showPwForm(); return; }
  if(BOOTED) return; BOOTED=true;
  el('login').classList.add('hidden');
  el('app').classList.remove('hidden');
  if(!configured()){ el('view').innerHTML='<h1>Setup needed</h1><p class="pagesub">Set <b>SUPABASE_URL</b> and <b>SUPABASE_ANON_KEY</b> in config.js, then redeploy.</p>'; return; }
  el('view').innerHTML='<div class="loader">Loading your data…</div>';
  try{ await loadAll(); }catch(e){ el('view').innerHTML=`<h1>Couldn't load</h1><div class="pagesub">${esc(e.message||e)}</div><button class="btn" onclick="location.reload()">Try again</button>`; return; }
  await emailPauseLoad();
  wrapViews(); try{ if(typeof handleCanvaReturn==='function') handleCanvaReturn(); }catch(e){ console.error(e); } renderNav(); renderView();
  liveStart();
}
/* =======================================================================
   LIVE UPDATES — new commitments, payments, sponsors and pledges appear without pressing Refresh.
   Supabase Realtime tells the portal when a row changes (only rows this user may see); a quiet refresh
   follows a few seconds later. It waits while a window is open or someone is typing, and also refreshes
   every 15 minutes in case the live connection drops.
   ======================================================================= */
const LIVE={t:null,pending:false,news:{},busy:false,on:false};
const LIVE_LABEL={rts_payments:['NZ system receipt','NZ system receipts'],zs_commitments:['Jholi Seva commitment','Jholi Seva commitments'],proj_members:['project sign-up','project sign-ups'],sponsors:['event sponsorship','event sponsorships'],dik_pledges:['Donation in Kind pledge','Donation in Kind pledges']};
function liveStart(){
  try{
    const ch=sb.channel('hub-live');
    ['zs_commitments','zs_finance','proj_members','proj_payments','sponsors','dik_pledges','dik_donors','rts_payments']
      .forEach(t=>ch.on('postgres_changes',{event:'*',schema:'public',table:t},p=>liveHit(t,p)));
    ch.subscribe(st=>{ LIVE.on=st==='SUBSCRIBED'; });
  }catch(e){ console.warn('live updates off:',e); }
  setInterval(()=>{ if(!document.hidden) liveRefresh(); },15*60e3);      // every 15 minutes, as a safety net
  setInterval(()=>{ if(LIVE.pending&&!document.hidden) liveRefresh(); },10e3);   // catch up after a window closes
}
function liveHit(t,p){
  if(p&&p.eventType==='INSERT'&&LIVE_LABEL[t]) LIVE.news[t]=(LIVE.news[t]||0)+1;
  // busy days (e.g. Jholi launch): reload at most once every 30 s, however many forms come in
  clearTimeout(LIVE.t); LIVE.t=setTimeout(liveRefresh,Math.max(2500,(LIVE.last||0)+30e3-Date.now()));
}
function liveBusyUser(){ const a=document.activeElement; return el('scrim')||el('scrim2')||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.id!=='gq'&&(a.value||'')!==''); }
async function liveRefresh(){
  if(LIVE.busy) return;
  if(liveBusyUser()){ LIVE.pending=true; return; }
  LIVE.busy=true; LIVE.pending=false; LIVE.last=Date.now();
  const y=window.scrollY, news=LIVE.news; LIVE.news={};
  try{
    await loadAll(); if(typeof rtLoad==='function'&&(['zs-rts','rts-maint'].includes(route())||RT.loaded)) await rtLoad(); renderNav();
    if(!liveBusyUser()){ renderView(); window.scrollTo(0,y); }
    const msg=Object.entries(news).map(([t,n])=>`${n} new ${LIVE_LABEL[t][n>1?1:0]}`).join(' · ');
    if(msg) toast(msg+' — added to the list','ok');
  }catch(e){ LIVE.pending=true; }
  finally{ LIVE.busy=false; }
}
sb.auth.onAuthStateChange((ev,session)=>{
  if(ev==='SIGNED_OUT'){ if(PW_MODE==='invite') return; location.reload(); return; }
  if(ev==='PASSWORD_RECOVERY'){ PW_MODE='recovery'; showPwForm(); return; }
  if(session && el('app').classList.contains('hidden')) boot();
});
boot();
