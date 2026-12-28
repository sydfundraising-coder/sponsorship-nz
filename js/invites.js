/* Sponsorship Reporting Portal — js/invites.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   EVENT INVITATIONS (sponsorship leads) — sponsors and in-kind donors
   ======================================================================= */
let INV={dik:true,sp:true,program:'',year:'',centre:'',name:'',date:'',details:''};
function invRecipients(){
  const vars={event_name:INV.name,event_date:INV.date?fmtDate(INV.date):'',event_details:INV.details};
  const out=[]; const seen=new Set();
  const okC=cid=>(!INV.centre||String(cid)===String(INV.centre));
  if(INV.dik) S.dikDonors.filter(d=>d.active&&okC(d.centre_id)&&canSendClient('dik','event_invite',d.centre_id)).forEach(d=>{
    const to=firstEmail(d.email); if(to&&seen.has(to.toLowerCase()))return; if(to)seen.add(to.toLowerCase());
    out.push({module:'dik',record_id:d.id,centre_id:d.centre_id,to,name:d.contact_name||d.business_name,label:d.business_name+' (in kind)',vars:{...dikVars(d),...vars}});});
  if(INV.sp) S.sponsors.filter(s=>okC(s.centre_id)&&(!INV.program||s.program===INV.program)&&(!INV.year||String(s.season_year)===INV.year)&&canSendClient('sponsorship','event_invite',s.centre_id)).forEach(s=>{
    const to=firstEmail(s.email); if(to&&seen.has(to.toLowerCase()))return; if(to)seen.add(to.toLowerCase());
    out.push({module:'sponsorship',record_id:s.id,centre_id:s.centre_id,to,name:s.contact_name||s.business_name,label:s.business_name+' ('+PROG[s.program]+')',vars:{...spVars(s),...vars}});});
  return out;
}
/* Email invitations: one tab per module the person can send from */
let INVTAB='';
const invEventCentres = () => activeOnly(S.centres.filter(c=>spFull(c.id)||hasFunc('sponsorship',c.id)));
function vInvites(v){
  const evOn=modUse('events')||modUse('dik'), tabs=[modUse('jholi')&&zsSendCentres().length?['jholi','Jholi Seva donors']:null, evOn&&invEventCentres().length?['event',modUse('events')&&modUse('dik')?'Event Sponsorship and Donation in Kind':modUse('events')?'Event Sponsorship':'Donation in Kind']:null, S.emails.length||zsSendCentres().length||invEventCentres().length?['activity','Email activity']:null].filter(Boolean);
  if(!tabs.length){ v.innerHTML='<h1>Emails</h1><div class="card muted">Nothing to send from your role.</div>'; return; }
  if(!tabs.length){ v.innerHTML='<h1>Emails</h1><div class="card muted">Nothing to send here right now — the modules that send emails are switched off.</div>'; return; }
  if(!tabs.some(t=>t[0]===INVTAB)) INVTAB=tabs[0][0];
  v.innerHTML=`<h1>Emails</h1>
   ${tabs.length>1?`<div class="seg" style="margin-bottom:16px">${tabs.map(([k,l])=>`<button type="button" class="${INVTAB===k?'on':''}" onclick="INVTAB='${k}';vInvites(el('view'))">${l}</button>`).join('')}</div>`:''}
   <div id="invBody"></div>`;
  INVTAB==='jholi'?vInvJholi(el('invBody')):INVTAB==='activity'?vEmailActivity(el('invBody')):vInvEvent(el('invBody'));
}
function vInvEvent(v){
  const cs=invEventCentres();
  const r=invRecipients();
  v.innerHTML=`<div class="card"><h2>1 · The event</h2>
     <div class="f3"><div class="fld"><label>Event name</label><input id="iv_n" value="${esc(INV.name)}" placeholder="e.g. Annakut Darshan 2026"></div>
       <div class="fld"><label>Date</label><input id="iv_d" type="date" value="${esc(INV.date)}"></div>
       ${cs.length>1?`<div class="fld"><label>Centre</label><select id="iv_c">${opts(cs.map(c=>[c.id,c.name]),INV.centre,'All my centres')}</select></div>`:'<div></div>'}</div>
     <div class="fld"><label>Details (time, venue notes, RSVP)</label><textarea id="iv_x" rows="3">${esc(INV.details)}</textarea></div></div>
   <div class="card"><h2>2 · Who to invite</h2>
     <div class="row"><label style="display:flex;gap:6px;align-items:center;font-weight:500;margin:0"><input type="checkbox" id="iv_dik" ${INV.dik?'checked':''}> Donation-in-kind donors (active)</label>
       <label style="display:flex;gap:6px;align-items:center;font-weight:500;margin:0 0 0 14px"><input type="checkbox" id="iv_sp" ${INV.sp?'checked':''}> Sponsors</label>
       <select id="iv_p" style="width:150px">${progOpts(INV.program)}</select><select id="iv_y" style="width:110px">${opts(dashYears(),INV.year,'All years')}</select>
       <button class="btn ghost sm" onclick="invRead();vInvites(el('view'))">Update list</button></div>
     <p class="muted" style="font-size:12.5px;margin-bottom:0">${r.length} people · ${r.filter(x=>x.to).length} with an email address.</p></div>
   <button class="btn" onclick="invRead();invGo()">Next — review &amp; send</button>`;
}

/* ---- Jholi Seva donors: invitation to take part, sabha invitations, sabha reminder, payment reminder */
let JI={type:'jholi',centre:'',year:null,from:'',skip:true,sabha:''};
function jiTypes(){
  const cs=zsSendCentres(), acc=cs.some(c=>hasFunc('accounts',c.id));
  return [['renew',`Invitation for ${JI.year} — last year’s sponsors, with the sevā they did`],
    ['jholi',`Jholi Seva invitation — invite donors to take part in ${JI.year}`],
    ['next','Sabhā invitation / payment reminder — each donor’s next sabhā'],['sabha','Sabhā invitation / payment reminder — a sabhā I choose'],
    acc?['pay','Payment reminder — donors with a balance']:null].filter(Boolean);
}
function jiCentres(){ const cs=zsSendCentres(); return cs.filter(c=>!JI.centre||String(c.id)===String(JI.centre)); }
function jiOkKind(){ return {renew:'zs_renew',jholi:'zs_jholi_invite',next:'zs_invite',sabha:'zs_invite',pay:'zs_payment'}[JI.type]; }
function jiLink(cid){ const c=centreRec(cid); return c.country==='NZ'?nzLinkBase()+'?c='+c.code:donorLinkBase()+'?c='+c.code; }
/* past donors (latest sevā at one of my centres), optionally only those who gave in a year, leaving out anyone already in this year */
function jiDonorTargets(){
  const ids=new Set(jiCentres().filter(c=>canSendClient('zholi','zs_jholi_invite',c.id)).map(c=>c.id)), by={};
  S.zsCommits.filter(c=>zsLive(c)&&ids.has(c.centre_id)).forEach(c=>{ const x=by[c.donor_id]=by[c.donor_id]||{years:new Set(),last:null};
    x.years.add(c.year); if(!x.last||(c.created_at||'')>(x.last.created_at||'')) x.last=c; });
  return Object.entries(by).filter(([did,x])=>(!JI.from||x.years.has(+JI.from))&&!(JI.skip&&x.years.has(JI.year)))
    .map(([did,x])=>({d:zsDonor(did),c:x.last})).sort((a,b)=>String(a.d.full_name||'').localeCompare(String(b.d.full_name||'')));
}
function jiRenewTargets(){
  const ids=new Set(jiCentres().filter(c=>canSendClient('zholi','zs_renew',c.id)).map(c=>c.id)), ly=JI.year-1, by={};
  S.zsCommits.filter(c=>zsLive(c)&&ids.has(c.centre_id)&&c.year===ly).forEach(c=>{(by[c.donor_id]=by[c.donor_id]||[]).push(c);});
  const already=new Set(S.zsCommits.filter(c=>zsLive(c)&&c.year===JI.year).map(c=>c.donor_id));
  return Object.entries(by).filter(([did])=>!(JI.skip&&already.has(did)))
    .map(([did,L])=>({d:zsDonor(did),L:L.sort((a,b)=>zsEff(a).localeCompare(zsEff(b)))})).sort((a,b)=>String(a.d.full_name||'').localeCompare(String(b.d.full_name||'')));
}
function jiUpcomingSabhas(){
  const ids=new Set(jiCentres().map(c=>c.id)), t=todayISO();
  return S.zsSabhas.filter(s=>ids.has(s.centre_id)&&zsFixed(s)&&s.sabha_date>=t&&S.zsCommits.some(c=>c.sabha_id===s.id&&zsLive(c))).sort((a,b)=>a.sabha_date.localeCompare(b.sabha_date));
}
function jiSet(){ const g=id=>el(id); JI={...JI,type:g('ji_t').value,centre:g('ji_c')?.value||'',year:+(g('ji_y')?.value||JI.year),from:g('ji_f')?.value??JI.from,skip:g('ji_s')?g('ji_s').checked:JI.skip,sabha:g('ji_sab')?.value||''}; vInvJholi(el('invBody')); }
function jiCount(){
  const em=L=>L.filter(x=>firstEmail(x)).length;
  if(JI.type==='jholi'){ const L=jiDonorTargets(); return [L.length,em(L.map(x=>x.d.email)),'donors']; }
  if(JI.type==='renew'){ const L=jiRenewTargets(); return [L.length,em(L.map(x=>x.d.email)),`sponsor${L.length===1?'':'s'} from ${JI.year-1}`]; }
  const ids=new Set(jiCentres().map(c=>c.id)), donors=[...new Set(S.zsCommits.filter(c=>zsLive(c)&&ids.has(c.centre_id)).map(c=>c.donor_id))];
  if(JI.type==='next'){ const L=donors.map(zsNextCommit).filter(Boolean); return [L.length,em(L.map(c=>zsDonor(c.donor_id).email)),'donors with an upcoming sabhā']; }
  if(JI.type==='pay'){ const L=donors.filter(did=>zsPayOutstanding(did).some(c=>ids.has(c.centre_id))); return [L.length,em(L.map(did=>zsDonor(did).email)),'donors with a balance']; }
  const L=S.zsCommits.filter(c=>c.sabha_id===JI.sabha&&zsLive(c)); return [L.length,em(L.map(c=>zsDonor(c.donor_id).email)),'sponsors of this sabhā'];
}
function vInvJholi(v){
  const cs=zsSendCentres(); if(JI.year==null) JI.year=S.zsSabhas.some(x=>x.year===THIS_YEAR+1)?THIS_YEAR+1:zsDefaultYear();
  const types=jiTypes(); if(!types.some(t=>t[0]===JI.type)) JI.type=types[0][0];
  const sabs=JI.type==='sabha'?jiUpcomingSabhas():[];
  if(JI.type==='sabha'&&!sabs.some(s=>s.id===JI.sabha)) JI.sabha=(sabs[0]||{}).id||'';
  const yrsGiven=[...new Set(S.zsCommits.map(c=>c.year))].sort((a,b)=>b-a);
  const [n,withEmail,what]=jiCount();
  v.innerHTML=`
   <div class="card"><h2>1 · Which email?</h2>
     <div class="fld"><select id="ji_t" onchange="jiSet()">${opts(types,JI.type)}</select></div>
     ${cs.length>1?`<div class="fld" style="max-width:320px"><label>Centre</label><select id="ji_c" onchange="jiSet()">${opts(cs.map(c=>[c.id,c.name+(c.country==='NZ'?' (NZ)':'')]),JI.centre,'All my centres')}</select></div>`:''}
     ${JI.type==='renew'?`<div class="f3">
        <div class="fld"><label>Inviting for Jholi year</label><select id="ji_y" onchange="jiSet()">${opts(zsYears(),JI.year)}</select></div>
        <div class="fld" style="grid-column:span 2"><label>&nbsp;</label><label style="display:flex;gap:7px;align-items:center;font-weight:500;margin:8px 0 0"><input type="checkbox" id="ji_s" ${JI.skip?'checked':''} onchange="jiSet()"> Leave out sponsors already in ${JI.year}</label></div></div>
        <p class="muted" style="font-size:12.5px;margin:0">Everyone who sponsored in ${JI.year-1} gets a thank-you listing the sevā they did, and an invitation to take part again in ${JI.year}, with their mandir’s link.</p>`:''}
     ${JI.type==='jholi'?`<div class="f3">
        <div class="fld"><label>Inviting for Jholi year</label><select id="ji_y" onchange="jiSet()">${opts(zsYears(),JI.year)}</select></div>
        <div class="fld"><label>Donors who gave in</label><select id="ji_f" onchange="jiSet()">${opts(yrsGiven,JI.from,'Any year')}</select></div>
        <div class="fld"><label>&nbsp;</label><label style="display:flex;gap:7px;align-items:center;font-weight:500;margin:8px 0 0"><input type="checkbox" id="ji_s" ${JI.skip?'checked':''} onchange="jiSet()"> Leave out donors already in ${JI.year}</label></div></div>
        <p class="muted" style="font-size:12.5px;margin:0">Each donor gets the donor link for the mandir where they last gave (New Zealand donors get the NZ link).</p>`:''}
     ${JI.type==='sabha'?`<div class="fld"><label>Sabhā</label>${sabs.length?`<select id="ji_sab" onchange="jiSet()">${opts(sabs.map(s=>[s.id,`${fmtDateS(s.sabha_date)} — ${s.title} · ${centreName(s.centre_id)} (${S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)).length} sponsor${S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)).length===1?'':'s'})`]),JI.sabha)}</select>`:'<div class="muted">No upcoming sabhās with sponsors.</div>'}</div>`:''}
   </div>
   <div class="card"><h2>2 · Who will get it</h2>
     <p style="margin:0"><b>${n}</b> ${what} · <b>${withEmail}</b> with an email address.</p>
     <p class="muted" style="font-size:12.5px;margin-bottom:0">You can untick people and edit the wording on the next screen. Donors without an email can be contacted by WhatsApp from Jholi Seva → Donors.</p></div>
   <button class="btn" onclick="jiGo()" ${n?'':'disabled'}>Next — review &amp; send</button>`;
}
function jiGo(){
  const ids=new Set(jiCentres().map(c=>c.id)), donors=[...new Set(S.zsCommits.filter(c=>zsLive(c)&&ids.has(c.centre_id)).map(c=>c.donor_id))];
  if(JI.type==='renew'){
    const seen=new Set(), rec=[];
    jiRenewTargets().forEach(({d,L})=>{ const to=firstEmail(d.email); if(to){ if(seen.has(to.toLowerCase())) return; seen.add(to.toLowerCase()); }
      const c=L[L.length-1], list=L.map(x=>{const s=zsSabha(x.sabha_id); return `• ${s.title}${zsFixed(s)||x.seva_date?' — '+fmtDate(zsEff(x)):''}`;}).join('\n');
      rec.push({record_id:c.id,centre_id:c.centre_id,to,name:d.full_name,label:`${d.full_name} · ${L.length} sevā in ${JI.year-1}`,
        vars:{name:d.full_name,display_name:d.display_name||d.full_name,centre:centreName(c.centre_id),year:String(JI.year),last_year:String(JI.year-1),
              seva_count:String(L.length),seva_list:list,donor_link:jiLink(c.centre_id)}}); });
    if(!rec.length){toast('No sponsors match');return;}
    REFRESH_HOOK=()=>renderView();
    openComposer({module:'zholi',kind:'zs_renew',title:`Invitation for ${JI.year} — ${rec.length} sponsor${rec.length>1?'s':''} from ${JI.year-1}`,recipients:rec});
    return;
  }
  if(JI.type==='jholi'){
    const seen=new Set(), rec=[];
    jiDonorTargets().forEach(({d,c})=>{ const to=firstEmail(d.email); if(to){ if(seen.has(to.toLowerCase())) return; seen.add(to.toLowerCase()); }
      rec.push({record_id:c.id,centre_id:c.centre_id,to,name:d.full_name,label:`${d.full_name} · ${centreName(c.centre_id)}`,
        vars:{name:d.full_name,display_name:d.display_name||d.full_name,centre:centreName(c.centre_id),year:String(JI.year),donor_link:jiLink(c.centre_id)}}); });
    if(!rec.length){toast('No donors match');return;}
    REFRESH_HOOK=()=>renderView();
    openComposer({module:'zholi',kind:'zs_jholi_invite',title:`Jholi Seva ${JI.year} invitation — ${rec.length} donor${rec.length>1?'s':''}`,recipients:rec});
    return;
  }
  if(JI.type==='next') return zsInviteNext(donors);
  if(JI.type==='pay') return zsPayReminder(donors.filter(did=>zsPayOutstanding(did).some(c=>ids.has(c.centre_id))));
  const s=zsSabha(JI.sabha); if(!s||!s.id){toast('Choose a sabhā');return;}
  const cm=S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c));
  return zsInvite(cm,'Sabhā invitation / payment reminder — '+s.title);
}
function invRead(){ INV={dik:el('iv_dik').checked,sp:el('iv_sp').checked,program:el('iv_p').value,year:el('iv_y').value,centre:el('iv_c')?.value||'',name:el('iv_n').value.trim(),date:el('iv_d').value,details:el('iv_x').value.trim()}; }
function invGo(){
  if(!INV.name){toast('Enter the event name');return;}
  const r=invRecipients(); if(!r.length){toast('No one matches — tick an audience');return;}
  openComposer({module:'dik',kind:'event_invite',title:'Invitation — '+INV.name,recipients:r,subject:TPL.dik.event_invite.subject,body:TPL.dik.event_invite.body});
}

