/* Sponsorship Reporting Portal — js/jholi-sabhas.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   ZHOLI SEVA — SABHAS & SPONSORS
   ======================================================================= */
let ZF={year:null,centre:'',month:'',show:'upcoming',q:'',cat:''};
/* Donor links — its own tab: the general links, plus a direct link for each mandir the person looks after */
function vZsLinks(v){
  const cs=zsCentres(), myC=ctrysIn(cs);
  const lb=u=>`<div class="linkbox"><input readonly value="${esc(u)}" onclick="this.select()"><button class="btn ghost sm" onclick="copyText('${esc(u)}')">Copy</button><a class="btn ghost sm" href="${esc(u)}" target="_blank" rel="noopener">Open</a></div>`;
  const own=cs;
  v.innerHTML=`<h1>Jholi Seva — donor links</h1>
   <p class="muted" style="margin:-4px 0 16px;max-width:70ch">Share these with donors so they can choose and commit to their Jholi Seva. New commitments appear in Sabhas &amp; sponsors by themselves.</p>
   <div class="card"><h2>General links</h2>
     ${myC.includes('AU')?`<div class="muted" style="font-size:12.5px;margin-bottom:6px">Australian mandirs (Type A, B &amp; C) — donors choose their state and mandir</div>${lb(donorLinkBase())}
     <div class="muted" style="font-size:12.5px;margin:14px 0 6px">Para &amp; Regional Sabhās (Type D &amp; T mandals) — share only with those mandals' donors</div>${lb(mandalLinkBase())}`:''}
     ${myC.includes('NZ')?`<div class="muted" style="font-size:12.5px;margin:${myC.includes('AU')?'14px':'0'} 0 6px">New Zealand mandirs · amounts in NZD</div>${lb(nzLinkBase())}`:''}
   </div>
   ${own.length?`<div class="card"><h2>Direct link for each mandir</h2>
     <p class="muted" style="font-size:12.5px;margin:-2px 0 10px">Opens straight to that mandir's sevā, so donors don't need to pick a state or mandir.</p>
     ${own.map(c=>`<div style="margin-bottom:12px"><div style="font-size:13px;font-weight:600;margin-bottom:5px">${esc(c.name)}${c.country==='NZ'?' <span class="muted" style="font-weight:400">· NZ</span>':''}</div>${lb((c.country==='NZ'?nzLinkBase():donorLinkBase())+'?c='+centreCode(c.id))}</div>`).join('')}
   </div>`:''}`;
}
const IC_PAY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4M15 15h3"/></svg>';
const IC_INV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="11" rx="2"/><path d="m2 7 7.5 5L17 7"/><path d="M20.5 12.5a3 3 0 0 1-4.3 2.7L14.5 16l.7-1.6a3 3 0 1 1 5.3-1.9z" fill="currentColor" stroke="none" transform="translate(1 3)"/></svg>';
function vZsSabhas(v){
  if(ZF.year==null) ZF.year=zsDefaultYear();
  const cs=zsCentres(); const acc=zsAccAny();
  const list=zsSabhaFiltered();
  const selC=ZF.centre?ctryOf(ZF.centre):null, myC=ctrysIn(cs);
  const link=donorLinkBase()+(ZF.centre&&selC?'?c='+centreCode(+ZF.centre):'');
  const nzl=nzLinkBase()+(ZF.centre&&selC==='NZ'?'?c='+centreCode(+ZF.centre):'');
  const lb=u=>`<div class="linkbox"><input readonly value="${esc(u)}" onclick="this.select()"><button class="btn ghost sm" onclick="copyText('${esc(u)}')">Copy</button><a class="btn ghost sm" href="${esc(u)}" target="_blank" rel="noopener">Open</a></div>`;
  v.innerHTML=`<h1>Jholi Seva — sabhas &amp; sponsors</h1>
   
   <div class="card"><div class="row" style="justify-content:space-between">
     <div class="row">
       <select style="width:100px" onchange="ZF.year=+this.value;vZsSabhas(el('view'))">${opts(zsYears(),ZF.year)}</select>
       ${cs.length>1?`<select style="width:160px" onchange="ZF.centre=this.value;vZsSabhas(el('view'))">${opts(cs.map(c=>[c.id,c.name]),ZF.centre,'All centres')}</select>`:''}
       ${(()=>{const ms=zsMandalsOf(ZF.centre?[+ZF.centre]:cs.map(c=>c.id)); return ms.length?`<select style="width:180px" onchange="ZF.where=this.value;vZsSabhas(el('view'))">${opts([['mandir','Mandir sabhās only'],['mandals','All mandals'],...ms.map(m=>[m.id,m.name+' mandal'])],ZF.where,'Mandir and mandals')}</select>`:'';})()}
       <select style="width:160px" onchange="ZF.cat=this.value;vZsSabhas(el('view'))">${opts(SEVA_KEYS.filter(k=>S.zsSabhas.some(s=>s.category===k)).map(k=>[k,SEVA[k]]),ZF.cat,'All sevā types')}</select>
       <select style="width:130px" onchange="ZF.month=this.value;vZsSabhas(el('view'))">${opts(MONTHS.map((m,i)=>[i+1,m]),ZF.month,'All months')}</select>
       <select style="width:170px" onchange="ZF.show=this.value;vZsSabhas(el('view'))">${opts([['upcoming','This month onwards'],['all','All dates'],['with','With sponsors'],['without','Without sponsors'],['short','Needs more sponsors'],['notinvited','Not everyone invited/reminded']],ZF.show)}</select>
       <input placeholder="Search sponsor or ref (J1234)…" style="width:210px" value="${esc(ZF.q)}" onchange="ZF.q=this.value;vZsSabhas(el('view'))">
     </div>
     <div class="row">
       ${acc?`<button class="btn ghost sm" onclick="zsSlides(zsSabhaFiltered().map(s=>s.id))">Slides for this list</button>
       <button class="btn ghost sm" onclick="zsDayModal()">Change sabhā day</button>
       <button class="btn ghost sm" onclick="zsPricesModal()">Sevā amounts by type</button>
       <button class="btn ghost sm" onclick="zsSpecialModal()">+ Add sevā</button>
       <button class="btn ghost sm" onclick="zsMandalLoadModal()">Load mandal sevā</button>
       <button class="btn sm" onclick="zsLoadModal()">Load sevā schedule</button>`:''}
     </div></div></div>
   ${list.length?'':`<div class="card center muted">${S.zsSabhas.some(s=>s.year===ZF.year)?'No sabhās or sevās match this filter.':(acc?'Nothing set up for '+ZF.year+' yet — click <b>Load sevā schedule</b> to add the year\'s sabhās and sevās from the Jholi Sevā form.':'Nothing set up for '+ZF.year+' yet.')}</div>`}
   ${list.length&&acc&&list.some(s=>hasFunc('accounts',s.centre_id)&&!S.zsCommits.some(c=>c.sabha_id===s.id))?`<div style="text-align:right;margin:-6px 0 8px"><button class="linkish" onclick="zsBulkDelete()">Remove the unsponsored items in this list</button></div>`:''}
   ${list.some(s=>zsShort(s,S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)).length))?`<p class="muted" style="font-size:12.5px;margin:0 0 8px"><span class="pill p-short">2 of 7</span> Highlighted sabhās need more sponsors. Mahotsav: Type A 10, B 7, C 5. Other sabhās: Type A 7, B 5, C 3.</p>`:''}
   ${list.length?`<div class="twrap tallwrap"><table class="sabtab"><thead><tr><th>Date</th>${cs.length>1?'<th>Centre</th>':''}<th>Sevā type</th><th>Sabhā / sevā</th>${acc?'<th class="right">Sevā amount</th>':''}<th class="right">Sponsors</th><th>Invited/Reminded</th>${acc?'<th class="right">Committed</th><th class="right">Collected</th>':''}</tr></thead>
   <tbody>${(()=>{ const ms=todayISO().slice(0,8)+'01', early=list.filter(s=>zsFixed(s)&&s.sabha_date<ms), rest=list.filter(s=>!early.includes(s)), cols=6+(cs.length>1?1:0)+(acc?3:0);
     const row=s=>{const cm=S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)); const accC=hasFunc('accounts',s.centre_id); const inv=cm.filter(c=>c.invited_at).length;
     return `<tr class="click${zsShort(s,cm.length)?' short':''}" onclick="zsSabhaModal('${s.id}')"><td class="c-date"><b>${zsWhenS(s)}</b></td>${cs.length>1?`<td class="c-centre">${esc(centreName(s.centre_id))}</td>`:''}
     <td class="c-type">${sevaTag(s)}</td><td class="c-title">${esc(s.title)}${mandalTag(s)} ${s.open?'':'<span class="pill p-mut">closed</span>'}</td>
     ${acc?`<td class="right c-price" data-l="Sevā amount">${accC?fmtMoney(s.price):''}</td>`:''}<td class="right c-spon" style="white-space:nowrap">${zsShort(s,cm.length)?shortPill(s,cm.length):(cm.length?`<span class="m-only muted">Sponsors </span>${cm.length}`:'<span class=muted><span class="m-only">Sponsors </span>0</span>')}</td>
     <td class="c-inv">${cm.length?`<span class="pill ${inv===cm.length?'p-good':'p-warn'}" title="Invited/Reminded">${inv}/${cm.length}<span class="m-only"> invited/reminded</span></span>`:''}</td>
     ${acc?(accC?`<td class="right c-com" data-l="Committed">${fmtMoney(sum(cm,c=>zsFin(c).amount))}</td><td class="right c-col" data-l="Collected">${fmtMoney(sum(cm,c=>zsFin(c).collected_amount))}</td>`:'<td class="c-com"></td><td class="c-col"></td>'):''}</tr>`;};
     return rest.map(row).join('')+(early.length?`<tr class="earlier-h" onclick="ZF.past=!ZF.past;vZsSabhas(el('view'))"><td colspan="${cols}">${ZF.past?'▾':'▸'} Earlier sabhās (${early.length}) — ${ZF.past?'hide':'show'}</td></tr>`+(ZF.past?early.slice().reverse().map(row).join(''):''):''); })()}</tbody></table></div>`:''}`;
}
function zsSabhaFiltered(){
  const t=todayISO(); const q=(ZF.q||'').toLowerCase();
  const ok=new Set(zsCentres().map(c=>c.id));
  return S.zsSabhas.filter(s=>{
    if(s.category==='adhoc') return false;
    if(!ok.has(s.centre_id)||s.year!==ZF.year) return false;
    if(ZF.centre&&String(s.centre_id)!==String(ZF.centre)) return false;
    if(ZF.where==='mandir'&&s.mandal_id) return false;
    if(ZF.where==='mandals'&&!s.mandal_id) return false;
    if(ZF.where&&ZF.where!=='mandir'&&ZF.where!=='mandals'&&s.mandal_id!==ZF.where) return false;
    if(ZF.cat&&s.category!==ZF.cat) return false;
    if(ZF.month&&(!zsFixed(s)||+s.sabha_date.slice(5,7)!==+ZF.month)) return false;
    const cm=S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c));
    if(ZF.show==='with'&&!cm.length) return false;
    if(ZF.show==='without'&&cm.length) return false;
    if(ZF.show==='short'&&(!zsShort(s,cm.length)||(zsFixed(s)&&s.sabha_date<t))) return false;
    if(ZF.show==='notinvited'&&!cm.some(c=>!c.invited_at)) return false;
    if(q&&!cm.some(c=>{const d=zsDonor(c.donor_id); return (zsShowName(c)+' '+(d.full_name||'')+' '+(d.ref||'')+' '+(d.email||'')+' '+(d.mobile||'')).toLowerCase().includes(q);})) return false;
    return true;
  }).sort((a,b)=>(zsFixed(a)?0:1)-(zsFixed(b)?0:1)||a.sabha_date.localeCompare(b.sabha_date)||(a.sort_order||0)-(b.sort_order||0)||centreName(a.centre_id).localeCompare(centreName(b.centre_id)));
}
function zsSabhaModal(id){
  const s=zsSabha(id); const acc=hasFunc('accounts',s.centre_id), net=hasFunc('network',s.centre_id);
  const cm=S.zsCommits.filter(c=>c.sabha_id===id&&zsLive(c)).sort((a,b)=>zsShowName(a).localeCompare(zsShowName(b)));
  const inviteTxt=c=>fill(TPL.zholi.zs_invite.body,zsVars(c));
  const cx=S.zsCommits.filter(c=>c.sabha_id===id&&c.status==='cancelled');
  const canLog=c=>hasFunc('accounts',c.centre_id)||hasFunc('network',c.centre_id);
  const body=`
    ${zsSchedView(s,acc,id)}
    ${isSuper()&&ZEDIT===id?`<div class="note" style="margin-bottom:10px">Editing the schedule details (Super Admin). Use “Change date / type” for a sabha that has become an Utsav or Mahotsav (or back).</div><div class="f3">
      <div class="fld"><label>Sevā type</label><select id="zs_cat">${opts(SEVA_KEYS.map(k=>[k,SEVA[k]]),s.category)}</select></div>
      <div class="fld"><label>Date</label><select id="zs_mode" onchange="el('zs_date').disabled=this.value!=='fixed'">${opts(Object.entries(DATE_MODES),s.date_mode||'fixed')}</select></div>
      <div class="fld"><label>&nbsp;</label><input id="zs_date" type="date" value="${s.sabha_date}" ${zsFixed(s)?'':'disabled'}></div></div>
    <div class="f3">
      <div class="fld"><label>Name</label><input id="zs_title" value="${esc(s.title)}"></div>
      <div class="fld"><label>Sevā amount ($)</label><input id="zs_price" type="number" step="0.01" value="${s.price}"></div>
      <div class="fld"><label>On donor link</label><select id="zs_open">${opts([['true','Open'],['false','Closed']],String(s.open))}</select></div></div>
      <div class="f2"><div class="fld"><label>Start time <span class="muted" style="font-weight:400">· shown in invitations</span></label><input id="zs_time" value="${esc(s.start_time)}" placeholder="e.g. 5:00 pm"></div>
      <div class="fld"><label>Notes</label><input id="zs_notes" value="${esc(s.notes)}"></div></div>
      <div class="row" style="margin-bottom:6px"><button class="btn ghost sm" onclick="zsSaveSabha('${id}')">Save</button><button class="btn ghost sm" onclick="ZEDIT=null;closeModal();zsSabhaModal('${id}')">Done</button>
        ${cm.length?'':`<button class="btn ghost sm" style="color:#B42318" onclick="zsDeleteSabha('${id}')">Delete</button>`}
        <span class="muted" style="font-size:12px">Changing the type updates the amount for sponsors who haven’t paid yet (anyone who has paid keeps theirs). Changing only the sevā amount applies to new sponsors.</span></div>`:''}
    <div class="sect" style="display:flex;justify-content:space-between;align-items:center">Sponsors (${cm.length})${cm.length>1?`<span style="text-transform:none;letter-spacing:0;font-weight:500"><button class="linkish" onclick="zsMarkInvited(${esc(JSON.stringify(cm.map(c=>c.id)))},true,'${id}')">Mark all invited/reminded</button> <span class="muted">·</span> <button class="linkish" onclick="zsMarkInvited(${esc(JSON.stringify(cm.map(c=>c.id)))},false,'${id}')">Clear all</button></span>`:''}</div>
    ${cm.length?`<div class="twrap"><table class="zspon"><thead><tr><th>Sponsor</th>${s.date_mode==='pick'?'<th>Date</th>':''}<th>Contact</th><th>Committed</th><th>Invited/Reminded</th>${acc?'<th class="right">Amount</th><th class="right">Collected</th>':''}<th></th></tr></thead>
    <tbody>${cm.map((c,ix)=>{const d=zsDonor(c.donor_id); const f=zsFin(c), nw=zsIsNewDonor(c); const ps=zsPayState(c); return `<tr id="cr_${c.id}" class="${[ix%2?'alt':'',nw?'newdonor':'',ps==='full'?'paidfull':ps==='part'?'paidpart':''].join(' ').trim()}">
      <td style="white-space:normal;min-width:150px"><b data-hlog="${c.donor_id}" style="cursor:help">${esc(d.full_name||zsShowName(c))}</b>${d.ref?` <span class="refno" title="Donor reference — quote it in NZ system">${esc(d.ref)}</span>`:''}${nw?' <span class="pill p-new" title="First Jholi Seva with us">New donor</span>':''}
        <div class="annc">${zsAnnounce(c)?`<span class="muted">Announced as</span> <b>${esc(zsAnnounce(c))}</b>`:`<span class="pill p-warn">No name for announcement</span>`}</div>
        <label class="annchk"><input type="checkbox" ${c.name_provided?'checked':''} onchange="zsNameProvided('${c.id}',this)"> Name for announcement provided</label>${c.occasion?`<div class="muted" style="font-size:12px">On the occasion of ${esc(c.occasion)}</div>`:''}</td>${s.date_mode==='pick'?`<td>${zsWhen(c)}</td>`:''}
      <td style="font-size:12.5px;line-height:1.45">${esc(d.mobile)||'<span class=muted>—</span>'}${d.email?`<div class="muted" style="max-width:190px;overflow:hidden;text-overflow:ellipsis">${esc(d.email)}</div>`:''}</td><td style="white-space:nowrap">${c.created_at?fmtDateS(c.created_at):'—'}</td>
      <td><label style="display:flex;gap:6px;align-items:center;font-weight:500;margin:0"><input type="checkbox" ${c.invited_at?'checked':''} onchange="zsMarkInvited(['${c.id}'],this.checked,'${id}')"> ${c.invited_at?fmtDateS(c.invited_at):''}</label></td>
      ${acc?`<td class="right">${hasFunc('accounts',c.centre_id)?`<button class="linkish" title="Change this sponsor’s amount" onclick="zsAmountModal('${c.id}','sabha:${id}')">${fmtMoney2(f.amount)} ✎</button>`:fmtMoney2(f.amount)}${f.amount_fixed?'<div class="muted" style="font-size:11px">set by Accounts</div>':''}</td><td class="right">${ps==='full'?`${fmtMoney2(f.collected_amount)} <span class="pill p-good">Fully paid</span>${zsShortNote(f)}`:ps==='part'?`${fmtMoney2(f.collected_amount)} <span class="pill p-warn">Part paid</span>`:fmtMoney2(f.collected_amount)}</td>`:''}
      <td class="right" style="white-space:normal;width:1%"><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;min-width:150px;max-width:220px;margin-left:auto;align-items:center">${d.mobile||d.email?`<button class="btn wa sm ibtn" data-hlog="${c.donor_id}" data-hlab="Sabha invitation / payment reminder — click to send by email or WhatsApp" aria-label="Sabha invitation / payment reminder" onclick="zsInvRem('${c.id}')">${IC_INV}<span class="m-lbl">Invite / remind</span></button>`:''} ${canLog(c)?`<button class="btn ghost sm" data-hlog="${c.donor_id}" onclick="zsRowLog('${c.id}')">Log</button> <button class="btn ghost sm" style="color:#B42318" onclick="zsCancelCommit('${c.id}','sabha')">Cancel</button> `:''}<button class="btn ghost sm" onclick="zsEditCommit('${c.id}')">Edit</button></div></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="muted">No sponsors yet.</div>'}
    ${cx.length?`<div class="sect">Cancelled (${cx.length})</div><div class="twrap"><table><thead><tr><th>Donor</th><th>Cancelled on</th><th>Reason</th><th></th></tr></thead><tbody>
      ${cx.map(c=>`<tr style="opacity:.75"><td>${esc(zsDonor(c.donor_id).full_name||zsShowName(c))}</td><td>${c.cancelled_at?fmtDateS(c.cancelled_at):'—'}</td><td class="wrap">${esc(c.cancel_reason)||'—'}</td>
        <td class="right">${hasFunc('accounts',c.centre_id)?`<button class="btn ghost sm" onclick="zsReinstate('${c.id}','sabha')">Reinstate</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:''}`;
  const footer=`
    ${acc?`<button class="btn ghost" style="margin-right:auto" onclick="zsAddSponsorModal('${id}')">+ Add sponsor</button><button class="btn ghost" onclick="zsCounter(null,'${id}')">Counter sevā</button>`:''}
    ${cm.length?`${zsFixed(s)?`<button class="btn" onclick="zsEmail('${id}','zs_invite')">✉ Sabha invitation / payment reminder — email all</button>`:''}
      ${acc?`${zsFixed(s)?`<button class="btn ghost" onclick="slOpen('${id}')">Edit slide names</button><button class="btn navy" onclick="zsSlides(['${id}'])">Download slide</button>`:''}`:''}`:''}
    <button class="btn ghost" data-close>Close</button>`;
  modal((zsFixed(s)?fmtDate(s.sabha_date)+' · ':'')+s.title, (s.mandal_id?sabhaPlace(s)+' ('+centreName(s.centre_id)+')':centreName(s.centre_id))+' · '+(SEVA[s.category]||'Sevā')+(zsFixed(s)||s.mandal_id?'':' · '+zsWhenS(s)), body, footer,'wide');
}
/* first Jholi Seva with us: no earlier-year sevā, and this is their first booking */
function zsIsNewDonor(c){ const L=S.zsCommits.filter(x=>x.donor_id===c.donor_id&&x.status!=='cancelled');
  return !L.some(x=>x.year<c.year) && L.every(x=>x.year===c.year); }
/* communication log under a sponsor's row, for whoever follows up (no Donors access needed) */
/* hover a donor's name, WhatsApp or Log button to preview their latest follow-ups */
const HLOG={}; let HLT=null;
async function hlogFetch(did){ const c=HLOG[did]; if(c&&Date.now()-c.t<60e3) return c.rows;
  const {data}=await sb.from('contact_log').select('method,contact_on,notes,created_by_name').eq('donor_id',did).order('contact_on',{ascending:false}).order('created_at',{ascending:false}).limit(5);
  const em=S.emails.filter(e=>e.module==='zholi'&&S.zsCommits.some(c=>c.id===e.record_id&&c.donor_id===did)).slice(0,3)
    .map(e=>({method:'email',contact_on:String(e.sent_at).slice(0,10),notes:kindLabel(e.kind)+' (portal email)',created_by_name:e.sent_by_name||'',em:e}));
  const allEm=S.emails.filter(e=>e.module==='zholi'&&e.kind==='zs_invite'&&S.zsCommits.some(c=>c.id===e.record_id&&c.donor_id===did));
  (data||[]).forEach(x=>{ if(x.method==='email') x.em=allEm.find(e=>String(e.sent_at).slice(0,10)===String(x.contact_on)); });
  const logged=new Set((data||[]).filter(x=>x.em).map(x=>x.em.id));
  const rows=[...(data||[]),...em.filter(x=>!logged.has(x.em.id))].sort((a,b)=>String(b.contact_on).localeCompare(String(a.contact_on))).slice(0,5);
  HLOG[did]={t:Date.now(),rows}; return rows; }
document.addEventListener('mouseover',e=>{ const t=e.target.closest&&e.target.closest('[data-hlog]'); if(!t||t.contains(e.relatedTarget)) return;
  clearTimeout(HLT); HLT=setTimeout(async()=>{ const did=t.dataset.hlog, rows=await hlogFetch(did); if(!document.body.contains(t)||!t.matches(':hover')) return;
    let tip=el('hlog'); if(!tip){ tip=document.createElement('div'); tip.id='hlog'; document.body.appendChild(tip); }
    tip.innerHTML=`${t.dataset.hlab?`<div class="hl-a">${esc(t.dataset.hlab)}</div>`:''}<div class="hl-h">Communication log — ${esc(zsDonor(did).full_name||'')}</div>${rows.length?rows.map(r=>`<div class="hl-r"><span>${fmtDateS(r.contact_on)} · ${esc((LOG_METHODS.find(z=>z[0]===r.method)||[,r.method])[1])}</span><div>${esc(r.notes)}${r.em?' · '+EA_ST[eaState(r.em)][0]+(eaState(r.em)==='sent'&&S.emailsFull?', not opened yet':''):''}</div>${r.created_by_name?`<small>${esc(r.created_by_name)}</small>`:''}</div>`).join(''):'<div class="hl-r muted">No follow-ups logged yet.</div>'}`;
    const b=t.getBoundingClientRect(), w=320; tip.style.left=Math.max(8,Math.min(window.innerWidth-w-8,b.left))+'px';
    const below=b.bottom+8, h=tip.offsetHeight; tip.style.top=(below+h>window.innerHeight-8?Math.max(8,b.top-h-8):below)+'px'; tip.classList.add('on'); },350); });
document.addEventListener('mouseout',e=>{ const t=e.target.closest&&e.target.closest('[data-hlog]'); if(!t||t.contains(e.relatedTarget)) return; clearTimeout(HLT); el('hlog')?.classList.remove('on'); });
/* hide it on click, on scroll or when a window opens — the hovered button may be gone by then */
function hlogHide(){ clearTimeout(HLT); el('hlog')?.classList.remove('on'); }
document.addEventListener('mousedown',hlogHide,true); document.addEventListener('keydown',hlogHide,true); window.addEventListener('scroll',hlogHide,true);
setInterval(()=>{ const t=el('hlog'); if(t&&t.classList.contains('on')&&!document.querySelector('[data-hlog]:hover')) hlogHide(); },400);
function zsRowLog(cid){
  const old=el('lgrow'); const was=old&&old.dataset.c===cid; if(old) old.remove(); if(was) return;
  const c=S.zsCommits.find(x=>x.id===cid), tr=el('cr_'+cid); if(!tr) return;
  const row=document.createElement('tr'); row.id='lgrow'; row.dataset.c=cid;
  row.innerHTML=`<td colspan="12" style="background:#FBF8FC;white-space:normal;padding:12px 14px"><div style="font-weight:600;margin-bottom:8px">Communication log — ${esc(zsDonor(c.donor_id).full_name)}</div><div id="logBox" class="muted">Loading…</div></td>`;
  tr.after(row); logLoad({donor_id:c.donor_id},c.centre_id);
}
/* every sabha invitation / payment reminder (email or WhatsApp) is marked and logged with who sent it */
async function zsAfterSend(ids,how){
  if(!ids.length) return; const now=new Date().toISOString(), by=(S.profile&&S.profile.full_name)||S.me.email;
  await sb.from('zs_commitments').update({invited_at:now,invited_by:S.me.id}).in('id',ids);
  const rows=ids.map(id=>S.zsCommits.find(c=>c.id===id)).filter(Boolean).map(c=>{const st=zsPayState(c);
    return {donor_id:c.donor_id,centre_id:c.centre_id,method:how,contact_on:todayISO(),created_by:S.me.id,created_by_name:by,
      notes:`Sabha invitation${st==='none'||st==='part'?' and payment reminder':''} sent by ${how==='email'?'email':'WhatsApp'} — ${zsSabha(c.sabha_id).title}, ${zsWhen(c)}`};});
  await sb.from('contact_log').insert(rows); rows.forEach(r=>delete HLOG[r.donor_id]);
  await reloadZholi();
}
async function zsMarkInvited(ids,on,reopen){
  const {error}=await sb.from('zs_commitments').update({invited_at:on?new Date().toISOString():null,invited_by:on?S.me.id:null}).in('id',ids);
  if(error){toast(error.message);return;}
  await reloadZholi(); if(reopen){closeModal(); renderView(); zsSabhaModal(reopen);} toast(on?'Marked as invited/reminded':'Invited/reminded cleared');
}
function zsEmail(sabhaId,kind,back){
  const cm=S.zsCommits.filter(c=>c.sabha_id===sabhaId&&zsLive(c));
  REFRESH_HOOK=back==='home'?()=>renderView():()=>{renderView(); zsSabhaModal(sabhaId);};
  closeModal();
  openComposer({module:'zholi',kind,title:TPL.zholi[kind].label+' — '+fmtDate(zsSabha(sabhaId).sabha_date),recipients:zsRecipients(cm),
    after: kind==='zs_invite' ? async ok=>{ await zsAfterSend(ok,'email'); } : null});
}
const isParaOnly = () => !unscoped() && S.roles.length>0 && S.roles.every(r=>r.func==='para_lead');
const zsChangeMsg = r => `Saved · amount now ${fmtMoney2(r.price)}${r.updated?` · ${r.updated} unpaid sponsor${r.updated>1?'s':''} updated`:''}${r.kept?` · ${r.kept} kept their amount (paid or set by Accounts)`:''}`;
/* Mandir Coordinator / Parasabha Lead: change one sabha's date and type */
/* the schedule details (type, date, name, sevā amount, donor link) are locked to the schedule the Super Admin loaded.
   A sabha that becomes an Utsav / Mahotsav (or back) is changed with "Change date / type"; its sevā amount follows the type. */
let ZEDIT=null;
const zsCanChangeSabha = s => ZS_SABHA_CATS.includes(s.category) && (hasAnyFuncC(['accounts','viewer'],s.centre_id) || zs_paraOK(s));
const zs_paraOK = s => isParaOnly() && !!s.mandal_id;
function zsSchedView(s,acc,id){
  if(isSuper()&&ZEDIT===id) return '';
  const cell=(k,v)=>`<div class="sched-c"><div class="sched-k">${k}</div><div class="sched-v">${v}</div></div>`;
  const ch=s.changed_from&&s.changed_at?`<div class="note" style="margin:0 0 10px;font-size:13px">Changed ${fmtDateS(String(s.changed_at).slice(0,10))} from ${esc(SEVA[s.changed_from.category]||s.changed_from.category)}${s.changed_from.sabha_date&&s.changed_from.sabha_date!==s.sabha_date?' on '+fmtDateS(s.changed_from.sabha_date):''}${acc&&s.changed_from.price!=null&&+s.changed_from.price!==+s.price?` · sevā amount was ${fmtMoney2(s.changed_from.price)}`:''}</div>`:'';
  return `${ch}<div class="sched">${cell('Sevā type',esc(SEVA[s.category]||s.category))}${cell('Date',zsFixed(s)?fmtDateS(s.sabha_date):esc(DATE_MODES[s.date_mode]||''))}${cell('Name',esc(s.title))}${acc?cell('Sevā amount',fmtMoney2(s.price)):''}${cell('On donor link',s.open?'Open':'Closed')}${s.start_time?cell('Start time',esc(s.start_time)):''}</div>
    <div class="row" style="gap:8px;margin:2px 0 12px;flex-wrap:wrap">
      ${zsCanChangeSabha(s)?`<button class="btn ghost sm" onclick="zsChangeModal('${id}')">Change date / type</button>`:''}
      ${acc?`<button class="btn ghost sm" onclick="zsTimeModal('${id}')">Start time &amp; notes</button>`:''}
      ${isSuper()?`<button class="linkish" onclick="ZEDIT='${id}';closeModal();zsSabhaModal('${id}')">Edit schedule details</button>`:''}
      <span class="muted" style="font-size:12px">Set by the schedule. ${zsCanChangeSabha(s)?'If this sabha becomes an Utsav or Mahotsav (or back), use Change date / type.':''}</span></div>`;
}
/* the usual amount and name for a type at this mandir this year (what the server will use) */
function zsTypeDefaults(s,cat){
  const peers=S.zsSabhas.filter(x=>x.centre_id===s.centre_id&&x.year===s.year&&x.category===cat&&(x.mandal_id||null)===(s.mandal_id||null)&&x.id!==s.id);
  const mode=arr=>{const m={}; arr.forEach(v=>m[v]=(m[v]||0)+1); return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]?.[0];};
  const t=peers.length?mode(peers.map(x=>x.title)):null, generic=t&&peers.filter(x=>x.title===t).length>=Math.max(2,peers.length/2);
  return {price:peers.length?+mode(peers.map(x=>+x.price)):null, title:generic?t:(SEVA[cat]||'').replace('sabhā','Sabhā')};
}
function zsChangeModal(id){
  const s=zsSabha(id), acc=hasFunc('accounts',s.centre_id);
  modal('Change date / type',`${esc(s.title)} · ${esc(centreName(s.centre_id))}`,`
    <p class="muted" style="margin-top:0;font-size:13px">Use this when a sabha becomes an Utsav or Mahotsav sabha (or goes back to a Ravi sabha), or moves to another date. The sevā amount follows the type.</p>
    <div class="f2"><div class="fld"><label>Sabha type</label><select id="zc_cat" onchange="zsChangePreview('${id}',true)">${opts(ZS_SABHA_CATS.map(k=>[k,SEVA[k]]),s.category)}</select></div>
      <div class="fld"><label>Date</label><input id="zc_date" type="date" value="${zsFixed(s)?s.sabha_date:''}" onchange="zsChangePreview('${id}')"></div></div>
    <div class="fld"><label>Name</label><input id="zc_title" value="${esc(s.title)}" oninput="this.dataset.typed=1"></div>
    <div id="zc_prev" style="font-size:13.5px"></div>`,
    `<button class="btn ghost" onclick="closeModal(true)">Cancel</button><button class="btn" onclick="zsChangeSabha('${id}')">Save change</button>`,'',true);
  zsChangePreview(id);
}
const zsClashOf = (s,d) => d&&d!==s.sabha_date ? S.zsSabhas.find(x=>x.id!==s.id&&x.centre_id===s.centre_id&&(x.mandal_id||null)===(s.mandal_id||null)&&x.date_mode==='fixed'&&x.sabha_date===d&&ZS_SABHA_CATS.includes(x.category)) : null;
function zsChangePreview(id,typeChanged){
  const s=zsSabha(id), acc=hasFunc('accounts',s.centre_id), cat=el('zc_cat').value, d=el('zc_date').value;
  const def=zsTypeDefaults(s,cat), oldDef=zsTypeDefaults(s,s.category);
  if(typeChanged&&!el('zc_title').dataset.typed) el('zc_title').value=cat===s.category?s.title:(s.title===oldDef.title||s.title===(SEVA[s.category]||'')?def.title:s.title);
  const price=cat===s.category?+s.price:(def.price??+s.price);
  const cm=S.zsCommits.filter(c=>c.sabha_id===id&&zsLive(c));
  const unpaid=cm.filter(c=>!(+zsFin(c).collected_amount>0)&&!zsFin(c).amount_fixed), paid=cm.filter(c=>+zsFin(c).collected_amount>0||zsFin(c).amount_fixed);
  const lines=[];
  if(cat!==s.category){
    lines.push(acc?`Sevā amount: <b>${fmtMoney2(s.price)}</b> → <b>${fmtMoney2(price)}</b>`:`The sevā amount changes to the ${esc(SEVA[cat])} amount.`);
    if(cm.length) lines.push(`${unpaid.length} sponsor${unpaid.length===1?'':'s'} who haven’t paid yet ${unpaid.length===1?'moves':'move'} to the new amount${acc&&unpaid.length?' ('+fmtMoney2(price)+')':''}.`);
    if(paid.length) lines.push(`${paid.length} sponsor${paid.length===1?' has':'s have'} already paid (or had the amount set by Accounts) and ${paid.length===1?'keeps':'keep'} ${paid.length===1?'their':'their'} amount.`);
    if(unpaid.length) lines.push('Their next payment reminder will show the new amount and gently explain the change.');
  }
  if(d&&d!==(zsFixed(s)?s.sabha_date:'')) lines.push(`Date: ${zsFixed(s)?fmtDateS(s.sabha_date):'not set'} → <b>${fmtDateS(d)}</b>`);
  const b=zsClashOf(s,d); let clash='';
  if(b){ const bc=S.zsCommits.filter(c=>c.sabha_id===b.id&&zsLive(c)), bUnpaid=bc.filter(c=>!(+zsFin(c).collected_amount>0)&&!zsFin(c).amount_fixed).length, bPaid=bc.length-bUnpaid;
    const pick=(el('zc_clash')||{}).dataset?.v||'';
    clash=`<div class="note" style="margin-top:10px;background:#FDECEC;border-color:#F3B4B4"><b style="color:#B42318">⚠ ${fmtDateS(d)} already has a sabha:</b> ${esc(b.title)} · ${esc(SEVA[b.category])}${acc?' · '+fmtMoney2(b.price):''} · ${bc.length} sponsor${bc.length===1?'':'s'}. Choose what happens to it:
      <div id="zc_clash" data-v="${pick}" style="margin-top:8px;display:grid;gap:8px">
        <label class="clopt"><input type="radio" name="zc_cl" value="move" ${pick==='move'?'checked':''} onchange="el('zc_clash').dataset.v='move';el('zc_cdate').disabled=false"><span><b>Move ${esc(b.title)} to another date</b> — its sponsors go with it.<br><input id="zc_cdate" type="date" style="margin-top:6px;max-width:200px" ${pick==='move'?'':'disabled'} value="${(el('zc_cdate')||{}).value||''}"></span></label>
        <label class="clopt"><input type="radio" name="zc_cl" value="merge" ${pick==='merge'?'checked':''} onchange="el('zc_clash').dataset.v='merge';el('zc_cdate').disabled=true"><span><b>Cancel ${esc(b.title)}</b> — ${bc.length?`${bc.length===1?'its sponsor becomes a sponsor':`its ${bc.length} sponsors become sponsors`} of this ${esc(SEVA[cat])}${bUnpaid?`; ${bUnpaid} who ${bUnpaid===1?'hasn’t':'haven’t'} paid take${bUnpaid===1?'s':''} its amount${acc?' ('+fmtMoney2(price)+')':''}`:''}${bPaid?`; ${bPaid} who ${bPaid===1?'has':'have'} paid keep${bPaid===1?'s':''} ${bPaid===1?'their':'their'} amount`:''}.`:'it has no sponsors.'}</span></label>
      </div></div>`; }
  el('zc_prev').innerHTML=(lines.length?`<div class="note">${lines.map(l=>`<div style="margin:2px 0">${l}</div>`).join('')}</div>`:'<span class="muted">Choose the new type or date.</span>')+clash;
}
function zsTimeModal(id){
  const s=zsSabha(id);
  modal('Start time & notes',esc(s.title),`<div class="fld"><label>Start time <span class="muted" style="font-weight:400">· shown in invitations</span></label><input id="zt_time" value="${esc(s.start_time||'')}" placeholder="e.g. 5:00 pm"></div>
    <div class="fld"><label>Notes</label><input id="zt_notes" value="${esc(s.notes||'')}"></div>`,
    `<button class="btn ghost" onclick="closeModal(true)">Cancel</button><button class="btn" onclick="zsTimeSave('${id}')">Save</button>`,'',true);
}
async function zsTimeSave(id){
  const {error}=await sb.from('zs_sabhas').update({start_time:el('zt_time').value.trim()||null,notes:el('zt_notes').value.trim()||null}).eq('id',id);
  if(error){toast(error.message);return;} await reloadZholi(); closeModal(true); closeModal(); zsSabhaModal(id); toast('Saved','ok');
}
async function zsChangeSabha(id){
  const s0=zsSabha(id), cat=el('zc_cat').value, d=el('zc_date').value||null, title=(el('zc_title')?.value||'').trim();
  if(cat===s0.category&&d===(zsFixed(s0)?s0.sabha_date:null)&&(!title||title===s0.title)){toast('Nothing has changed');return;}
  const b=zsClashOf(s0,d), how=b?(el('zc_clash')||{dataset:{}}).dataset.v:null, cd=how==='move'?(el('zc_cdate')||{}).value:null;
  if(b&&!how){toast(`${fmtDateS(d)} already has ${b.title} — choose to move it or cancel it`);return;}
  if(how==='move'&&!cd){toast(`Choose the new date for ${b.title}`);return;}
  if(how==='merge'&&!confirm(`Cancel ${b.title} on ${fmtDateS(d)} and move its sponsors to this sabha?`)) return;
  const {data:r,error}=await sb.rpc('zs_change_sabha2',{p_sabha:id,p_date:d,p_category:cat,p_title:title&&title!==s0.title?title:null,p_clash:how||null,p_clash_date:cd||null});
  if(error){ if(/^CLASH:/.test(error.message)){ await reloadZholi(); zsChangePreview(id); toast('That date already has a sabha — choose what happens to it'); return; } toast(error.message.replace(/^CLASH:\S+ · /,''));return;}
  await reloadZholi(); closeModal(true); closeModal(); renderView(); zsSabhaModal(id); toast((cat!==s0.category?zsChangeMsg(r):'Date changed')+(r&&r.clash==='merge'?` · ${r.moved} sponsor${r.moved===1?'':'s'} moved from ${b.title}`:r&&r.clash==='move'?` · ${b.title} moved to ${fmtDateS(cd)}`:''),'ok');
}
/* one sponsor's amount — e.g. they keep the original amount after the sabha became a Mahotsav */
function zsAmountModal(cid,back){
  const c=S.zsCommits.find(x=>x.id===cid), f=zsFin(c), d=zsDonor(c.donor_id), s=zsSabha(c.sabha_id);
  modal('Change amount',(d.full_name||'')+' · '+zsWhen(c)+' · '+s.title,`
    <div class="f2"><div class="fld"><label>Amount for this sponsor ($)</label><input id="am_v" type="number" step="0.01" min="${+f.collected_amount||0}" value="${f.amount}"></div>
      <div class="fld"><label>Usual amount</label><div style="padding-top:9px">${fmtMoney2(s.price)}${+f.collected_amount?` · <span class="muted">${fmtMoney2(f.collected_amount)} received</span>`:''}</div></div></div>
    <div class="muted" style="font-size:12.5px">This sponsor keeps this amount even if the sabha’s type changes later.</div>`,
    `<button class="btn ghost" onclick="closeModal(true)">Cancel</button><button class="btn" onclick="zsAmountSave('${cid}','${back||''}')">Save</button>`,'',true);
}
async function zsAmountSave(cid,back){
  const v=+el('am_v').value; const {error}=await sb.rpc('zs_set_amount',{p_commit:cid,p_amount:v}); if(error){toast(error.message);return;}
  const c=S.zsCommits.find(x=>x.id===cid); closeModal(true); await reloadZholi(); toast('Amount saved','ok');
  if(back.startsWith('sabha:')) zsSabhaModal(back.slice(6)); else if(back==='donor') zsDonorModal(c.donor_id); else renderView();
}
async function zsSaveSabha(id){
  const mode=el('zs_mode').value, s0=zsSabha(id);
  if(el('zs_cat').value!==s0.category&&ZS_SABHA_CATS.includes(el('zs_cat').value)&&ZS_SABHA_CATS.includes(s0.category)){
    const {data:r,error:e1}=await sb.rpc('zs_change_sabha',{p_sabha:id,p_date:mode==='fixed'?el('zs_date').value||null:null,p_category:el('zs_cat').value,p_title:el('zs_title').value.trim()||null});
    if(e1){toast(e1.message);return;}
    const {error:e2}=await sb.from('zs_sabhas').update({open:el('zs_open').value==='true',start_time:el('zs_time').value.trim()||null,notes:el('zs_notes').value.trim()||null}).eq('id',id);
    if(e2){toast(e2.message);return;}
    await reloadZholi(); closeModal(); renderView(); zsSabhaModal(id); toast(zsChangeMsg(r),'ok'); return;
  }
  const d=mode==='fixed'?el('zs_date').value:(s0.date_mode==='fixed'?s0.year+'-12-31':s0.sabha_date); if(!d){toast('Pick a date');return;}
  const {error}=await sb.from('zs_sabhas').update({sabha_date:d,year:mode==='fixed'&&s0.year&&Math.abs(+d.slice(0,4)-s0.year)<=1?s0.year:+d.slice(0,4),category:el('zs_cat').value,date_mode:mode,title:el('zs_title').value.trim()||'Sabha',price:+el('zs_price').value||0,open:el('zs_open').value==='true',start_time:el('zs_time').value.trim()||null,notes:el('zs_notes').value.trim()||null}).eq('id',id);
  if(error){toast(error.message);return;}
  await reloadZholi(); closeModal(); renderView(); zsSabhaModal(id); toast('Sabha saved');
}
async function zsDeleteSabha(id){
  if(!confirm('Delete this sabha?'))return;
  const {error}=await sb.from('zs_sabhas').delete().eq('id',id); if(error){toast(error.message);return;}
  await reloadZholi(); closeModal(); renderView(); toast('Sabha deleted');
}
function zsGenerateModal(){
  const cs=activeOnly(funcCentres('accounts'));
  modal('Generate weekly sabhas','',`
    <p class="muted" style="margin-top:0;font-size:13px">Creates one sabha for every week of the year at each centre you tick. Dates that already exist are skipped, so it's safe to run again.</p>
    <div class="f4">
      <div class="fld"><label>Year</label><input id="g_year" type="number" value="${ZF.year||THIS_YEAR}"></div>
      <div class="fld"><label>Day</label><select id="g_dow">${opts(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((d,i)=>[i,d]),0)}</select></div>
      <div class="fld"><label>Sevā amount per sabha ($)</label><input id="g_price" type="number" step="0.01" placeholder="e.g. 251"></div>
      <div class="fld"><label>Sabha name</label><input id="g_title" value="Weekly Sabha"></div>
    </div>
    <div class="f4"><div class="fld"><label>Start time <span class="muted" style="font-weight:400">· optional</span></label><input id="g_time" placeholder="e.g. 5:00 pm"></div></div>
    <div class="fld"><label>Centres</label>${cs.length>1?selBar('gc'):''}<div class="cgrid">${cs.map(c=>`<label><input type="checkbox" class="gc" value="${c.id}" ${String(c.id)===String(ZF.centre)||cs.length===1?'checked':''}> ${esc(c.name)}</label>`).join('')}</div></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" id="g_go" onclick="zsGenerate()">Generate</button>`);
}
async function zsGenerate(){
  const y=+el('g_year').value, dow=+el('g_dow').value, price=el('g_price').value, title=el('g_title').value.trim()||'Weekly Sabha';
  const ids=[...document.querySelectorAll('.gc:checked')].map(x=>+x.value);
  if(!y||y<2020){toast('Enter a year');return;} if(price===''){toast('Enter the sevā amount per sabha');return;} if(!ids.length){toast('Tick at least one centre');return;}
  el('g_go').disabled=true; let n=0;
  for(const cid of ids){ const {data,error}=await sb.rpc('zs_generate_weekly',{p_centre:cid,p_year:y,p_dow:dow,p_price:+price,p_title:title});
    if(error){toast(centreName(cid)+': '+error.message);} else n+=data||0;
    const tm=el('g_time').value.trim(); if(tm) await sb.from('zs_sabhas').update({start_time:tm}).eq('centre_id',cid).eq('year',y).eq('title',title).is('start_time',null); }
  await reloadZholi(); closeModal(); ZF.year=y; renderView(); toast(`${n} sabhas created`);
}
function zsSpecialModal(){
  const cs=activeOnly(funcCentres('accounts'));
  modal('Add a sabhā or sevā','',`
    <div class="f2"><div class="fld"><label>Centre</label><select id="sp_c">${opts(cs.map(c=>[c.id,c.name]),ZF.centre||cs[0]?.id)}</select></div>
      <div class="fld"><label>Sevā type</label><select id="sp_cat">${opts(SEVA_KEYS.map(k=>[k,SEVA[k]]),'utsav')}</select></div></div>
    <div class="f3"><div class="fld"><label>Date</label><select id="sp_mode" onchange="el('sp_d').disabled=this.value!=='fixed'">${opts(Object.entries(DATE_MODES),'fixed')}</select></div>
      <div class="fld"><label>&nbsp;</label><input id="sp_d" type="date"></div>
      <div class="fld"><label>Jholi year</label><input id="sp_y" type="number" value="${ZF.year||zsDefaultYear()}"></div></div>
    <div class="f2"><div class="fld"><label>Name</label><input id="sp_t" placeholder="e.g. Janmāshtami, Mandir Pātotsav"></div>
      <div class="fld"><label>Sevā amount ($)</label><input id="sp_p" type="number" step="0.01"></div></div>
    <div class="f2"><div class="fld"><label>Start time</label><input id="sp_tm" placeholder="e.g. 5:00 pm"></div><div class="fld"><label>Notes</label><input id="sp_n"></div></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="zsSaveSpecial()">Add</button>`);
}
async function zsSaveSpecial(){
  const mode=el('sp_mode').value, y=+el('sp_y').value, t=el('sp_t').value.trim(), cat=el('sp_cat').value;
  const d=mode==='fixed'?el('sp_d').value:(y?y+'-12-31':'');
  if(!d||!t||!y){toast(mode==='fixed'?'Date and name are required':'Year and name are required');return;}
  const {error}=await sb.from('zs_sabhas').insert({centre_id:+el('sp_c').value,year:y,sabha_date:d,title:t,category:cat,date_mode:mode,kind:cat==='ravi_sabha'?'weekly':'special',
    sort_order:SEVA_KEYS.indexOf(cat)*1000+999,price:+el('sp_p').value||0,start_time:el('sp_tm').value.trim()||null,notes:el('sp_n').value.trim()||null,created_by:S.me.id});
  if(error){toast(error.message.includes('duplicate')?'That already exists on that date':error.message);return;}
  await reloadZholi(); closeModal(); ZF.year=y; renderView(); toast('Added');
}
/* Load the year's schedule (from the Jholi Seva form) into one or more centres */
async function zsLoadModal(){
  const {data,error}=await sb.from('zs_template').select('year,category,price,date_mode,tier');
  if(error){toast('Run 14_seva_schedule.sql first: '+error.message);return;}
  const yrs=[...new Set((data||[]).map(r=>r.year))].sort((a,b)=>b-a);
  if(!yrs.length){toast('No schedule template found');return;}
  const cs=activeOnly(funcCentres('accounts')), hasNZ=cs.some(c=>c.country==='NZ'), hasAU=cs.some(c=>(c.country||'NZ')==='AU');
  const TIERS=[...(hasAU?[['AB','Type A &amp; B'],['C','Type C']]:[]),...(hasNZ?[['NZ','New Zealand (NZD)']]:[])];
  const summary=y=>{const by={}; data.filter(r=>r.year===y).forEach(r=>{const t=r.tier||'AB'; ((by[r.category]=by[r.category]||{})[t]=by[r.category][t]||[]).push(+r.price);});
    const cell=L=>L?`${L.length} · ${fmtMoney([...new Set(L)].length===1?L[0]:Math.min(...L))}${[...new Set(L)].length>1?' +':''}`:'<span class="muted">—</span>';
    return SEVA_KEYS.filter(k=>by[k]&&TIERS.some(([t])=>by[k][t])).map(k=>`<tr><td>${SEVA[k]}</td>${TIERS.map(([t])=>`<td class="right">${cell(by[k][t])}</td>`).join('')}</tr>`).join('');};
  S._tplSummary=summary;
  modal('Load sevā schedule','from the Jholi Sevā form',`
    <p class="muted" style="margin-top:0;font-size:13.5px">Each centre gets the form for its mandir type (Type A &amp; B, or Type C)${hasNZ?'; New Zealand centres get the NZ form':''}. Adds every sabhā and sevā on the form to the centres you tick. Items already there are skipped, so it is safe to run again. Afterwards you can change prices for a centre with <b>Sevā amounts by type</b>, set the dates marked TBA, and add start times.</p>
    <div class="f2"><div class="fld"><label>Jholi year</label><select id="lt_y" onchange="el('lt_sum').innerHTML=S._tplSummary(+this.value)">${opts(yrs,yrs[0])}</select></div><div></div></div>
    <div class="twrap"><table><thead><tr><th>Sevā type</th>${TIERS.map(([,l])=>`<th class="right">${l}</th>`).join('')}</tr></thead><tbody id="lt_sum">${summary(yrs[0])}</tbody></table></div>
    <div class="fld"><label>Load into</label>${cs.length>1?selBar('ltc'):''}<div class="cgrid">${cs.map(c=>`<label><input type="checkbox" class="ltc" value="${c.id}" ${String(c.id)===String(ZF.centre)||cs.length===1?'checked':''}> ${esc(c.name)} <span class="muted">· ${c.country==='NZ'?'NZ':'Type '+esc(c.mandir_type||'?')} · ${centreDay(c.id).slice(0,3)}</span></label>`).join('')}</div></div>
    <div class="fld"><label>Weekly sabha day</label><select id="lt_dow" style="max-width:380px">${opts(DAYS.map((d,i)=>[i,d]),'','Each centre’s own day (set on the Centres page)')}</select>
      <div class="muted" style="font-size:12.5px;margin-top:6px">The form lists Sunday sabhās. For a centre that meets on another day, the Ravi, Utsav and Mahotsav sabhās move to that day of the same week (Thu–Sat before the Sunday, Mon–Wed after). Tithi sabhās and tithi thāl keep their actual dates.</div></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="zsLoad()">Load schedule</button>`);
}
async function zsLoad(){
  const y=+el('lt_y').value, ids=[...document.querySelectorAll('.ltc:checked')].map(x=>+x.value);
  if(!ids.length){toast('Tick at least one centre');return;}
  let n=0;
  const dow=el('lt_dow').value;
  for(const cid of ids){ const args={p_centre:cid,p_year:y}; if(dow!=='') args.p_dow=+dow;
    const {data,error}=await sb.rpc('zs_apply_template',args); if(error){toast(centreName(cid)+': '+error.message);return;} n+=data||0; }
  await reloadZholi(); closeModal(); ZF.year=y; renderView(); toast(`${n} sabhās and sevās added`,'ok');
}

/* Load the Type D & T form into mandals (Para / Regional Sabhās) of the centres this user looks after */
async function zsMandalLoadModal(){
  const {data,error}=await sb.from('zs_template').select('year').eq('tier','DT');
  if(error){toast(error.message);return;}
  const yrs=[...new Set((data||[]).map(r=>r.year))].sort((a,b)=>b-a); if(!yrs.length){toast('No mandal sevā list found');return;}
  const cs=activeOnly(funcCentres('accounts')), ms=zsMandalsOf(cs.map(c=>c.id)).filter(m=>m.active);
  if(!ms.length){toast('No mandals set up for your centres');return;}
  const by={}; ms.forEach(m=>(by[m.centre_id]=by[m.centre_id]||[]).push(m));
  modal('Load mandal sevā','Type D & T form — Para and Regional Sabhās',`
    <p class="muted" style="margin-top:0;font-size:13.5px">Adds the mandal sevā list (Mahotsav ×6 at $151, Utsav 1st &amp; 2nd sabhā of each month at $101) to the mandals you tick. Items already there are skipped.</p>
    <div class="f2"><div class="fld"><label>Jholi year</label><select id="lm_y">${opts(yrs,yrs[0])}</select></div><div></div></div>
    ${ms.length>1?selBar('lmc'):''}
    ${Object.keys(by).map(cid=>`<div class="sect" style="margin-top:10px">${esc(centreName(+cid))}</div><div class="cgrid">${by[cid].map(m=>{const n=S.zsSabhas.filter(x=>x.mandal_id===m.id).length;
      return `<label><input type="checkbox" class="lmc" value="${m.id}" ${n?'':'checked'}> ${esc(m.name)} <span class="muted">· ${m.kind==='Regional Sabha'?'Regional':'Para'} · Type ${esc(m.mandal_type)}${n?' · '+n+' loaded':''}</span></label>`;}).join('')}</div>`).join('')}`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="zsMandalLoad()">Load</button>`,'wide');
}
async function zsMandalLoad(){
  const y=+el('lm_y').value, ids=[...document.querySelectorAll('.lmc:checked')].map(x=>x.value);
  if(!ids.length){toast('Tick at least one mandal');return;}
  let n=0; for(const id of ids){ const {data,error}=await sb.rpc('zs_apply_mandal_template',{p_mandal:id,p_year:y}); if(error){toast((zsMandal(id)||{}).name+': '+error.message);return;} n+=data||0; }
  await reloadZholi(); closeModal(); ZF.year=y; ZF.where='mandals'; renderView(); toast(`${n} mandal sevā added to ${ids.length} mandal${ids.length>1?'s':''}`,'ok');
}
/* Change prices for a whole sevā type at a centre (e.g. regional centres) */
function zsPricesModal(){
  const cs=activeOnly(funcCentres('accounts'));
  modal('Sevā amounts by type','',`
    <p class="muted" style="margin-top:0;font-size:13.5px">Sets the sevā amount for every item of a sevā type at one centre. New amounts apply to new sponsors; amounts already committed don't change.</p>
    <div class="f2"><div class="fld"><label>Centre</label><select id="pr_c" onchange="zsPricesList()">${opts(cs.map(c=>[c.id,c.name]),ZF.centre||cs[0]?.id)}</select></div>
      <div class="fld"><label>Jholi year</label><select id="pr_y" onchange="zsPricesList()">${opts(zsYears(),ZF.year||zsDefaultYear())}</select></div></div>
    <div id="pr_list"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="zsPricesSave()">Save sevā amounts</button>`);
  zsPricesList();
}
function zsPricesList(){
  const cid=+el('pr_c').value, y=+el('pr_y').value;
  const items=S.zsSabhas.filter(s=>s.centre_id===cid&&s.year===y&&s.category!=='adhoc');
  const rows=SEVA_KEYS.map(k=>{const its=items.filter(s=>s.category===k); if(!its.length) return '';
    const ps=[...new Set(its.map(s=>+s.price))];
    return `<tr><td><b>${SEVA[k]}</b><br><span class="muted" style="font-size:12px">${its.length} item${its.length>1?'s':''}${ps.length>1?' · currently '+ps.map(fmtMoney).join(', '):''}</span></td>
      <td style="width:170px"><input class="prc" data-k="${k}" type="number" step="0.01" value="${ps.length===1?ps[0]:''}" placeholder="${ps.length>1?'mixed — leave blank to keep':''}"></td></tr>`;}).join('');
  el('pr_list').innerHTML=rows?`<div class="twrap"><table><thead><tr><th>Sevā type</th><th>Sevā amount ($)</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<div class="muted">Nothing set up for this centre and year yet.</div>';
}
async function zsPricesSave(){
  const cid=+el('pr_c').value, y=+el('pr_y').value; let n=0;
  for(const i of document.querySelectorAll('.prc')){ if(i.value==='') continue;
    const {error,count}=await sb.from('zs_sabhas').update({price:+i.value},{count:'exact'}).eq('centre_id',cid).eq('year',y).eq('category',i.dataset.k).is('mandal_id',null);
    if(error){toast(error.message);return;} n+=count||0; }
  await reloadZholi(); closeModal(); renderView(); toast(`Sevā amounts updated for ${centreName(cid)}`,'ok');
}
function zsDayModal(){
  const cs=activeOnly(funcCentres('accounts')); const c0=ZF.centre||cs[0]?.id;
  modal('Change sabhā day','for one centre',`
    <p class="muted" style="margin-top:0;font-size:13.5px">Moves the centre's weekly sabhās — Ravi sabhās, and Utsav and Mahotsav sabhās that fall on the weekly day — to a new day of the same week. Sponsors stay with their sabhā and see the new date. Tithi sabhās, tithi thāl and other dated sevā don't move.</p>
    <div class="f2"><div class="fld"><label>Centre</label><select id="dy_c" onchange="el('dy_from').value=(S.centres.find(c=>c.id===+this.value)||{}).sabha_dow||0">${opts(cs.map(c=>[c.id,c.name]),c0)}</select></div>
      <div class="fld"><label>Jholi year</label><select id="dy_y">${opts(zsYears(),ZF.year||zsDefaultYear())}</select></div></div>
    <div class="f3"><div class="fld"><label>Sabhās currently on</label><select id="dy_from">${opts(DAYS.map((d,i)=>[i,d]),(S.centres.find(c=>c.id===+c0)||{}).sabha_dow||0)}</select></div>
      <div class="fld"><label>Move to</label><select id="dy_to">${opts(DAYS.map((d,i)=>[i,d]),6)}</select></div>
      <div class="fld"><label>From date</label><input id="dy_d" type="date" value="${todayISO()}"></div></div>
    ${isSuper()?`<label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="dy_save" checked> Also make this the centre's weekly sabhā day for next time</label>`:''}`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="zsMoveDay()">Move sabhās</button>`);
}
async function zsMoveDay(){
  const cid=+el('dy_c').value, y=+el('dy_y').value, from=+el('dy_from').value, to=+el('dy_to').value, d=el('dy_d').value||todayISO();
  if(from===to){toast('Choose a different day to move to');return;}
  if(!confirm(`Move ${centreName(cid)}'s ${DAYS[from]} sabhās from ${fmtDate(d)} to ${DAYS[to]}? Sponsors who were already invited may need a note about the new date.`)) return;
  const {data,error}=await sb.rpc('zs_move_sabha_day',{p_centre:cid,p_year:y,p_from_dow:from,p_to_dow:to,p_from_date:d});
  if(error){toast(error.message);return;}
  if(el('dy_save')?.checked&&isSuper()){ await sb.from('centres').update({sabha_dow:to}).eq('id',cid); const r=await sb.from('centres').select('*').order('name'); S.centres=r.data||S.centres; }
  await reloadZholi(); closeModal(); renderView(); toast(`${data||0} sabhā${data===1?'':'s'} moved to ${DAYS[to]}`,'ok');
}
async function zsBulkDelete(){
  const ids=zsSabhaFiltered().filter(s=>hasFunc('accounts',s.centre_id)&&!S.zsCommits.some(c=>c.sabha_id===s.id)).map(s=>s.id);
  if(!ids.length) return;
  if(!confirm(`Remove ${ids.length} unsponsored item${ids.length>1?'s':''} shown in this list? Items with sponsors are kept.`)) return;
  for(let i=0;i<ids.length;i+=100){ const {error}=await sb.from('zs_sabhas').delete().in('id',ids.slice(i,i+100)); if(error){toast(error.message);return;} }
  await reloadZholi(); renderView(); toast(`${ids.length} removed`,'ok');
}
let ASALL=true;
function asList(sid){ const r=el('as_res'); if(!r) return; const q=(el('as_q')?.value||'').trim(); comboArrow('as_q',ASALL);
  const taken=new Set(S.zsCommits.filter(c=>c.sabha_id===sid&&zsLive(c)).map(c=>c.donor_id));
  if(!q&&!ASALL){ r.innerHTML=comboHint(Object.keys(S.zsDonors).length)+'</div>'; return; }
  const hits=donorFind(q);
  r.innerHTML=hits.slice(0,400).map(d=>`<button type="button" class="ctrow" onclick="asPick('${sid}','${d.id}')"><b>${esc(d.full_name)} <span class="muted" style="font-weight:400">${esc(d.ref||'')}</span>${taken.has(d.id)?' <span class="pill p-mut">already a sponsor here</span>':''}</b><span>${[d.mobile,d.email].filter(Boolean).map(esc).join(' · ')}</span></button>`).join('')
    ||`<div class="muted" style="padding:6px 2px;font-size:13px">No donor found — add them as a new donor below.</div>`; }
function asPick(sid,did){ const d=zsDonor(did); el('as_d').value=did||''; el('as_new').classList.toggle('dim',!!did);
  el('as_pick').innerHTML=did?`<div class="row" style="justify-content:space-between;border:1px solid var(--line);border-radius:10px;padding:10px 12px"><div><b>${esc(d.full_name)}</b> <span class="muted">${esc(d.ref||'')}</span><div class="muted" style="font-size:13px">${[d.mobile,d.email].filter(Boolean).map(esc).join(' · ')}</div></div><button class="linkish" onclick="ASALL=true;asPick('${sid}','')">Change</button></div>`
    :`${comboIn('as_q','Search or pick a donor…','',`asList('${sid}')`,`ASALL=!ASALL;asList('${sid}')`,true,`if(!ASALL){ASALL=true;asList('${sid}')}`)}<div id="as_res" class="ctres"></div>`;
  if(!did) asList(sid); }
function zsAddSponsorModal(sabhaId){ ASALL=true;
  const s=zsSabha(sabhaId);
  const taken=new Set(S.zsCommits.filter(c=>c.sabha_id===sabhaId&&zsLive(c)).map(c=>c.donor_id));
  const donors=Object.values(S.zsDonors).sort((a,b)=>a.full_name.localeCompare(b.full_name));
  closeModal();
  modal('Add sponsor',fmtDate(s.sabha_date)+' · '+centreName(s.centre_id),`
    <div class="fld"><label>Existing donor</label><input type="hidden" id="as_d" value="">
      <div id="as_pick">${comboIn('as_q','Search or pick a donor…','',`asList('${sabhaId}')`,`ASALL=!ASALL;asList('${sabhaId}')`,true,`if(!ASALL){ASALL=true;asList('${sabhaId}')}`)}<div id="as_res" class="ctres"></div></div></div>
    <div id="as_new" class="newbox"><div class="newbox-h"><span class="pill p-new">New donor</span> Not on the list? Add their details instead</div>
    <div class="f2"><div class="fld"><label>Full name</label><input id="as_n"></div><div></div></div>
    <div class="f2"><div class="fld"><label>Mobile</label><input id="as_m"></div><div class="fld"><label>Email</label><input id="as_e"></div></div></div>
    <div class="fld" style="margin-top:12px"><label>Name(s) to announce in the sabha <span class="muted" style="font-weight:400">· leave blank if the donor hasn’t given them yet</span></label>${annFields('as_dn','')}</div>
`,
    `<label class="fopt"><input type="checkbox" id="as_conf" checked><span>Email a Sabha Sponsorship confirmation to the donor <span class="muted">(if they have an email)</span></span></label><button class="btn ghost" onclick="closeModal();zsSabhaModal('${sabhaId}')">Cancel</button><button class="btn" onclick="zsAddSponsor('${sabhaId}')">Add</button>`);
  asList(sabhaId);
}
async function zsNewDonor(rec){
  const {data,error}=await sb.from('zs_donors').insert(rec).select().single();
  if(error) throw error; S.zsDonors[data.id]=data; return data.id;
}
async function zsAddSponsor(sabhaId){
  const s=zsSabha(sabhaId); let did=el('as_d').value;
  try{
    if(!did){ const n=el('as_n').value.trim(); if(!n){toast('Select a donor, or add a new donor’s name');return;}
      did=await zsNewDonor({full_name:n,mobile:el('as_m').value.trim()||null,email:el('as_e').value.trim()||null,home_centre_id:s.centre_id}); }
    const an=annRead('as_dn');
    const {data:ins,error}=await sb.from('zs_commitments').insert({donor_id:did,sabha_id:sabhaId,centre_id:s.centre_id,year:s.year,source:'staff',display_name:an||null,name_provided:!!an}).select('id');
    if(error) throw error; var newIds=(ins||[]).map(x=>x.id);
  }catch(e){ toast(e.message); return; }
  const conf=el('as_conf')?.checked;
  await reloadZholi(); closeModal(); renderView(); zsSabhaModal(sabhaId); toast('Sponsor added');
  if(conf) zsCounterConfirm(newIds,did);
}
/* Correct a commitment: move it to another sabhā/sevā, change date, occasion or name (Accounts + Network);
   amounts, status and payment details are Accounts only. */
function zsInvRem(cid){
  const c=S.zsCommits.find(x=>x.id===cid), d=zsDonor(c.donor_id), s=zsSabha(c.sabha_id), st=zsPayState(c);
  if(el('scrim2')) closeModal(true);
  modal('Sabha invitation / payment reminder',zsShowName(c)+' · '+s.title+' · '+zsWhen(c),`
    <div class="note" style="margin-bottom:12px">${st==='full'?'Paid in full — this sends a thank-you and the sabha invitation.':st==='none'||st==='part'?'Not fully paid — this thanks them for their commitment, invites them, and gently reminds them about the payment.':'Sends the sabha invitation.'}
      ${c.invited_at?`<br><span class="muted">Last invited/reminded ${fmtDateS(c.invited_at)}.</span>`:''}</div>
    <div class="fld"><label>Message <span class="muted" style="font-weight:400">· you can edit it before sending by WhatsApp; the email opens on the next screen</span></label><textarea id="ir_t" rows="16">${esc(fill(tplFor('zholi','zs_invite',c.centre_id).body,zsVars(c)))}</textarea></div>`,
    `<button class="btn ghost" style="margin-right:auto" onclick="closeModal(true)">Back</button>
     ${d.mobile?`<button class="btn wa" onclick="zsInvRemWa('${cid}')">Send by WhatsApp</button>`:''}
     ${d.email?`<button class="btn" onclick="closeModal(true);zsInvite([S.zsCommits.find(x=>x.id==='${cid}')],'Sabha invitation / payment reminder — ${esc(zsShowName(c)).replace(/'/g,'’')}',()=>{renderView();zsSabhaModal('${c.sabha_id}')})">Send by email</button>`:''}
     ${d.email&&['staff','rts'].includes(c.source)&&hasFunc('accounts',c.centre_id)?`<button class="btn ghost" onclick="zsCounterConfirm(['${cid}'],'${c.donor_id}')" title="Thank-you and seva details, worded for a sponsorship made at the mandir">${emailsFor('zholi',cid,'zs_counter_confirmation').length?'Resend':'Send'} Sabha Sponsorship confirmation</button>`:''}
     ${!d.mobile&&!d.email?'<span class="muted">No mobile or email for this donor.</span>':''}`,'wide',true);
}
async function zsInvRemWa(cid){
  const c=S.zsCommits.find(x=>x.id===cid), d=zsDonor(c.donor_id), t=el('ir_t').value.trim(); if(!t) return;
  window.open(waLink(d.mobile,t.replace(/\*\*([^*\n]+)\*\*/g,'*$1*')),'_blank','noopener');   // WhatsApp bold is *text*
  await zsAfterSend([cid],'whatsapp'); closeModal(true); closeModal(); renderView(); zsSabhaModal(c.sabha_id); toast('Marked as invited/reminded and logged','ok');
}
/* up to two names to announce, joined "A & B" (the same as the Jholi form) */
const annSplit = v => { const p=String(v||'').split(/\s+&\s+/); return p.length>2?[p.slice(0,-1).join(' & '),p[p.length-1]]:[p[0]||'',p[1]||'']; };
const annFields = (id,v,onin) => { const [a,b]=annSplit(v); return `<div class="f2" style="gap:8px"><input id="${id}1" placeholder="Name 1 (e.g. Mr Anand Patel)" value="${esc(a)}" ${onin?`oninput="${onin}"`:''}><input id="${id}2" placeholder="Name 2 (optional)" value="${esc(b)}" ${onin?`oninput="${onin}"`:''}></div>`; };
const annRead = id => [el(id+'1')?.value,el(id+'2')?.value].map(x=>(x||'').trim()).filter(Boolean).join(' & ');
/* tick: ask for the name(s) to announce (blank = the donor's full name); untick: nothing is announced for this sevā */
async function zsNameProvided(cid,box){
  const c=S.zsCommits.find(x=>x.id===cid), d=zsDonor(c.donor_id); let upd;
  if(box.checked){ box.checked=false;
    modal('Name(s) to announce',(d.full_name||'')+' · '+zsSabha(c.sabha_id).title+' · '+zsWhen(c),`
      <div class="fld"><label>Up to two names <span class="muted" style="font-weight:400">· leave both blank to announce the donor’s full name (${esc(d.full_name||'')})</span></label>${annFields('np_n',c.display_name)}</div>`,
      `<button class="btn ghost" onclick="closeModal(true)">Cancel</button><button class="btn" onclick="zsNameSave('${cid}')">Save</button>`,'',true);
    setTimeout(()=>el('np_n1')?.focus(),50); return;
  } else upd={name_provided:false};
  const {error}=await sb.from('zs_commitments').update(upd).eq('id',cid);
  if(error){ toast(error.message); box.checked=!box.checked; return; }
  Object.assign(c,upd); toast(upd.name_provided?'Name for announcement saved':'Marked as no name provided','ok');
  if(el('scrim')&&S.zsSabhas.some(s=>s.id===c.sabha_id)&&document.getElementById('cr_'+cid)) zsSabhaModal(c.sabha_id); else renderView();
}
async function zsNameSave(cid){
  const c=S.zsCommits.find(x=>x.id===cid), upd={name_provided:true,display_name:annRead('np_n')||null};
  const {error}=await sb.from('zs_commitments').update(upd).eq('id',cid); if(error){toast(error.message);return;}
  Object.assign(c,upd); closeModal(true); toast('Name for announcement saved','ok');
  if(el('scrim')&&document.getElementById('cr_'+cid)) zsSabhaModal(c.sabha_id); else renderView();
}
function zsEditCommit(cid,back){
  const c=S.zsCommits.find(x=>x.id===cid), f=zsFin(c), s=zsSabha(c.sabha_id), acc=hasFunc('accounts',c.centre_id);
  const mine=new Set(S.zsCommits.filter(x=>x.donor_id===c.donor_id&&zsLive(x)&&x.id!==cid).map(x=>x.sabha_id));
  const pool=S.zsSabhas.filter(x=>x.centre_id===c.centre_id&&x.year>=c.year-1&&x.category!=='adhoc').sort((a,b)=>a.year-b.year||SEVA_KEYS.indexOf(a.category)-SEVA_KEYS.indexOf(b.category)||(a.sort_order||0)-(b.sort_order||0)||a.sabha_date.localeCompare(b.sabha_date));
  const groups={}; pool.forEach(x=>{const k=x.year+' · '+(SEVA[x.category]||'Other'); (groups[k]=groups[k]||[]).push(x);});
  const sel=Object.entries(groups).map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(x=>`<option value="${x.id}" ${x.id===c.sabha_id?'selected':''} >${esc((zsFixed(x)?fmtDateS(x.sabha_date)+' — ':'')+x.title+' · '+fmtMoney(x.price)+(mine.has(x.id)&&x.date_mode!=='pick'?' (they also sponsor this)':''))}</option>`).join('')}</optgroup>`).join('');
  modal('Edit sponsorship',zsShowName(c)+' · '+zsWhen(c),`
    <div class="f2"><div class="fld"><label>Sabhā / sevā</label><select id="ec_s" onchange="ecSabha('${cid}')">${sel}</select></div>
      <div class="fld" id="ec_sdw"><label>Sevā date</label>${zsPickField(zsSabha(c.sabha_id),c.seva_date||'','id="ec_sd"')}</div></div>
    <div id="ec_move" class="note hidden" style="margin-bottom:12px"></div>
    <div class="f2"><div class="fld"><label>On the occasion of</label><input id="ec_o" value="${esc(c.occasion)}"></div>
      <div class="fld"><label>Name(s) to announce in the sabha</label>${annFields('ec_dn',c.display_name,"if(this.value.trim())el('ec_np').checked=true")}
        <label style="display:flex;gap:7px;align-items:center;font-weight:500;margin:6px 0 0"><input type="checkbox" id="ec_np" ${c.name_provided?'checked':''}> Name for announcement provided <span class="muted" style="font-weight:400">(blank name = donor’s full name)</span></label></div></div>
    ${c.status==='cancelled'?`<div class="note" style="margin-bottom:12px;background:#FCEBEB;border-color:#F3C4C4">Cancelled ${c.cancelled_at?fmtDateS(c.cancelled_at):''}${c.cancel_reason?' — '+esc(c.cancel_reason):''}</div>`:''}
    ${acc?`<div class="f3"><div class="fld"><label>Status</label><input value="${c.status==='cancelled'?'Cancelled':'Committed'}" disabled></div>
      <div class="fld"><label>Committed ($)</label><input id="ec_a" type="number" step="0.01" value="${f.amount}" data-orig="${f.amount}"></div>
      <div class="fld"><label>Collected ($)</label><input id="ec_c" type="number" step="0.01" value="${f.collected_amount}"></div></div>
    <div class="f3"><div class="fld"><label>Date collected</label><input id="ec_d" type="date" value="${f.collected_date||''}"></div>
      <div class="fld"><label>Method</label><select id="ec_m">${opts(f.method&&f.method!==PAY_MANUAL?[[f.method,f.method],...PAY_OPTS]:PAY_OPTS,f.method||PAY_MANUAL)}</select></div><div></div></div>
    <div class="fld"><label>Notes</label><input id="ec_n" value="${esc(c.notes)}"></div>`:''}`,
    `${c.status==='cancelled'?(acc?`<button class="btn ghost" style="margin-right:auto" onclick="zsReinstate('${cid}','${back||''}')">Reinstate sevā</button>`:'')
       :`<button class="btn ghost" style="margin-right:auto;color:#B42318;border-color:#F3C4C4" onclick="zsCancelCommit('${cid}','${back||''}')">Cancel this sevā…</button>`}
     <button class="btn ghost" data-close>Close</button><button class="btn" onclick="zsSaveCommit('${cid}','${back||''}')">Save</button>`,'wide',true);
  ecSabha(cid);
}
function ecSabha(cid){
  const c=S.zsCommits.find(x=>x.id===cid), ns=zsSabha(el('ec_s').value), os=zsSabha(c.sabha_id);
  el('ec_sdw').style.visibility=ns.date_mode==='pick'?'visible':'hidden';
  const m=el('ec_move'), moved=ns.id!==os.id;
  m.classList.toggle('hidden',!moved);
  if(moved) m.innerHTML=`Moving from <b>${esc(os.title)}${zsFixed(os)?' ('+fmtDateS(os.sabha_date)+')':''}</b> to <b>${esc(ns.title)}${zsFixed(ns)?' ('+fmtDateS(ns.sabha_date)+')':''}</b>.`+
    (+ns.price!==+os.price?` The amount changes from ${fmtMoney(os.price)} to ${fmtMoney(ns.price)}.`:'');
  const a=el('ec_a'); if(a&&moved&&+a.value===+a.dataset.orig&&+a.dataset.orig===+os.price) a.value=ns.price;
}

const CANCEL_REASONS=['Donor request','Booked the wrong sabhā or date','Duplicate entry','Unable to pay','Sabhā cancelled or rescheduled','Other'];
function zsCancelCommit(cid,back){
  const c=S.zsCommits.find(x=>x.id===cid), s=zsSabha(c.sabha_id);
  const all=S.zsCommits.filter(x=>x.donor_id===c.donor_id&&zsLive(x)&&x.year===c.year&&hasAnyFuncC(['accounts','network'],x.centre_id))
    .sort((a,b)=>(b.id===cid)-(a.id===cid)||zsEff(a).localeCompare(zsEff(b)));
  const paid=x=>hasFunc('accounts',x.centre_id)&&+zsFin(x).collected_amount>0;
  closeModal(true);
  modal('Cancel sponsorship',zsDonor(c.donor_id).full_name+(all.length>1?` · ${all.length} sponsorships in ${c.year}`:' · '+s.title+' · '+zsWhen(c)),`
    ${all.length>1?`<p class="muted" style="margin:0 0 8px;font-size:13px">This donor has ${all.length} sponsorships in ${c.year}. Tick the ones to cancel.</p>${selBar('cxs','')}`:''}
    <div class="reclist" style="max-height:240px;${all.length>1?'':'display:none'}">${all.map(x=>`<label><input type="checkbox" class="cxs" value="${x.id}" ${x.id===cid?'checked':''}> ${zsWhen(x)} · ${esc(zsSabha(x.sabha_id).title)} · ${esc(centreName(x.centre_id))}${paid(x)?` <span class="pill p-warn">${fmtMoney2(zsFin(x).collected_amount)} collected</span>`:''}</label>`).join('')}</div>
    ${all.some(paid)?`<div class="note" style="margin:12px 0">Where money has already been collected, arrange a refund or move it to another sevā (Edit → Sabhā / sevā) instead.</div>`:''}
    <div class="fld"><label>Reason *</label><select id="cx_r"><option value="">Choose a reason…</option>${opts(CANCEL_REASONS)}</select></div>
    <div class="fld"><label>Details <span class="muted" style="font-weight:400">(required for “Other”)</span></label><input id="cx_d" placeholder="e.g. Donor called on 8 Dec — moving overseas"></div>`,
    `<button class="btn ghost" onclick="closeModal(true);${back==='sabha'?`closeModal();zsSabhaModal('${c.sabha_id}')`:`zsEditCommit('${cid}','${back||''}')`}">Back</button><button class="btn" style="background:#B42318;border-color:#B42318" onclick="zsCancelGo('${cid}','${back||''}')">Cancel selected</button>`,'',true);
}
async function zsCancelGo(cid,back){
  const r=el('cx_r').value, d=el('cx_d').value.trim();
  if(!r){toast('Choose a reason');return;} if(r==='Other'&&!d){toast('Add the details for “Other”');return;}
  const c=S.zsCommits.find(x=>x.id===cid), ids=[...document.querySelectorAll('.cxs:checked')].map(x=>x.value);
  if(!ids.length){toast('Tick at least one sponsorship to cancel');return;}
  const {error}=await sb.from('zs_commitments').update({status:'cancelled',cancel_reason:d?r+' — '+d:r,cancelled_at:new Date().toISOString(),cancelled_by:S.me.id}).in('id',ids);
  if(error){toast(error.message);return;}
  await sb.from('contact_log').insert({donor_id:c.donor_id,centre_id:c.centre_id,method:'note',contact_on:todayISO(),created_by:S.me.id,created_by_name:(S.profile&&S.profile.full_name)||S.me.email,
    notes:`Cancelled ${ids.length} sponsorship${ids.length>1?'s':''} (${d?r+' — '+d:r}): `+ids.map(i=>{const x=S.zsCommits.find(y=>y.id===i); return zsSabha(x.sabha_id).title+', '+zsWhen(x);}).join('; ')});
  await reloadZholi(); closeModal(true); closeModal(); renderView();
  if(back==='donor') zsDonorModal(c.donor_id); else zsSabhaModal(c.sabha_id);
  toast(ids.length>1?ids.length+' sponsorships cancelled':'Sponsorship cancelled','ok');
}
async function zsReinstate(cid,back){
  const c=S.zsCommits.find(x=>x.id===cid);
  const {error}=await sb.from('zs_commitments').update({status:'committed',cancel_reason:null,cancelled_at:null,cancelled_by:null}).eq('id',cid);
  if(error){toast(error.message);return;}
  await reloadZholi(); closeModal(true); closeModal(); renderView();
  if(back==='donor') zsDonorModal(c.donor_id); else zsSabhaModal(c.sabha_id);
  toast('Sevā reinstated','ok');
}
async function zsSaveCommit(cid,back){
  const c=S.zsCommits.find(x=>x.id===cid), acc=hasFunc('accounts',c.centre_id), ns=zsSabha(el('ec_s').value), moved=ns.id!==c.sabha_id;
  if(ns.date_mode==='pick'&&!el('ec_sd').value){toast('Choose the sevā date');return;}
  const upd={display_name:annRead('ec_dn')||null,name_provided:el('ec_np').checked,occasion:el('ec_o').value.trim()||null,seva_date:ns.date_mode==='pick'?el('ec_sd').value:null};
  if(moved) upd.sabha_id=ns.id;
  if(acc){ upd.notes=el('ec_n').value.trim()||null; }
  const r1=await sb.from('zs_commitments').update(upd).eq('id',cid);
  if(r1.error){toast(r1.error.message);return;}
  if(acc){
    const col=+el('ec_c').value||0, fin={collected_amount:col,collected_date:el('ec_d').value||(col?todayISO():null),method:col?(el('ec_m').value||PAY_MANUAL):null,updated_by:S.me.id};
    if(!moved||+el('ec_a').value!==+ns.price) fin.amount=+el('ec_a').value||0;   // otherwise the database sets the new price
    const r2=await sb.from('zs_finance').update(fin).eq('commitment_id',cid);
    if(r2.error){toast(r2.error.message);return;}
  }
  if(moved) toast('Moved to '+ns.title,'ok');
  await reloadZholi(); closeModal(true); closeModal(); renderView();
  if(back==='donor') zsDonorModal(c.donor_id); else if(back==='slides'){ vZsSlides(el('view')); } else zsSabhaModal(c.sabha_id);
  toast('Saved');
}

/* ---------------- Sabha slides (format of the Sabha Seva Yajman deck) ----------------
   Standard: marble background, "Sabha Seva Yajman" in Baskerville Old Face 36pt saffron, names in Georgia 22pt navy.
   Diwali:   Diwali background, "Sabha Sponsors" in Arial 36pt bold red, names in Georgia 24pt maroon.
   Backgrounds are the files in slides/ next to index.html. */
const SLIDE_TPL={
  standard:{label:'Standard sabha',bg:'slides/sabha-bg.jpg',title:'Sabha Seva Yajman',
    t:{x:0.82,y:0.50,w:11.69,h:0.90,fontFace:'Baskerville Old Face',fontSize:36,color:'AE5425',bold:false,valign:'middle'},
    n:{x:1.58,y:1.60,w:9.50,h:4.30,fontFace:'Georgia',fontSize:22,color:'0E2841'}},
  diwali:{label:'Diwali (Sabha Sponsors)',bg:'slides/diwali-bg.jpg',title:'Sabha Sponsors',
    t:{x:4.58,y:1.78,w:4.17,h:0.71,fontFace:'Arial',fontSize:36,color:'C00000',bold:true,valign:'middle',shadow:true},
    n:{x:1.67,y:2.65,w:10.0,h:3.60,fontFace:'Georgia',fontSize:24,color:'5A1A12'}}};
/* events with these words use the Diwali template automatically (accents ignored) */
const DIWALI_WORDS=['diwali','laxmi','lakshmi','chopda','annakut','dhanteras','kali chaudas','nutan varsh','new year'];
const plainText=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const autoTpl=title=>DIWALI_WORDS.some(w=>plainText(title).includes(w))?'diwali':'standard';
const BG_CACHE={};
async function slideBg(url){
  if(BG_CACHE[url]) return BG_CACHE[url];
  const r=await fetch(url); if(!r.ok) throw new Error('Slide background missing: '+url+' — upload the slides folder with index.html');
  const blob=await r.blob();
  BG_CACHE[url]=await new Promise((ok,no)=>{const f=new FileReader(); f.onload=()=>ok(f.result); f.onerror=no; f.readAsDataURL(blob);});
  return BG_CACHE[url];
}
const chunk=(a,n)=>{const o=[]; for(let i=0;i<a.length;i+=n) o.push(a.slice(i,i+n)); return o;};
/* sets: [{tpl, names:[{n,o}], per}] → one PowerPoint */
async function buildSlides(sets,fileName,showOcc){
  if(typeof PptxGenJS==='undefined') throw new Error('PowerPoint library did not load — check your connection');
  const p=new PptxGenJS(); p.layout='LAYOUT_WIDE'; p.title='Sabha Seva Yajman';
  for(const set of sets){
    const T=SLIDE_TPL[set.tpl]||SLIDE_TPL.standard, bg=await slideBg(T.bg);
    for(const part of chunk(set.names,Math.max(1,set.per||6))){
      const sl=p.addSlide();
      sl.addImage({data:bg,x:0,y:0,w:13.333,h:7.5});
      sl.addText(T.title,{...T.t,align:'center',isTextBox:true,
        ...(T.t.shadow?{shadow:{type:'outer',blur:3,offset:3,angle:45,color:'000000',opacity:0.43}}:{})});
      const runs=part.flatMap((x,i)=>{const last=i===part.length-1;
        return showOcc&&x.o
          ?[{text:x.n,options:{breakLine:true}},{text:'On the occasion of '+x.o,options:{fontSize:Math.round(T.n.fontSize*0.62),italic:true,breakLine:!last}}]
          :[{text:x.n,options:{breakLine:!last}}];});
      sl.addText(runs,{...T.n,align:'center',valign:'top',wrap:true,lineSpacingMultiple:1.15,isTextBox:true});
    }
  }
  await p.writeFile({fileName});
}
const slideFileName=(s,tpl)=>'Sabha_'+(tpl==='diwali'?'Diwali_':'')+plainText(s.title).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')+'_'+(s.sabha_date||'')+'.pptx';
/* one line per name on a slide — a donor who sponsored the same sabhā twice is shown once (occasions combined) */
const zsSlideNames=s=>{ const m=new Map();
  S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)&&zsAnnounce(c)).forEach(c=>{ const n=zsAnnounce(c), k=n.toLowerCase().replace(/\s+/g,' ');
    const o=(c.occasion||'').trim(); if(!m.has(k)) m.set(k,{n,o:new Set()}); if(o) m.get(k).o.add(o); });
  return [...m.values()].sort((a,b)=>a.n.localeCompare(b.n)).map(x=>({n:x.n,o:[...x.o].join('; ')})); };
/* quick download from lists / sabha panel: each sabha in its own template, 6 names per slide */
async function zsSlides(sabhaIds){
  const sabhas=sabhaIds.map(zsSabha).filter(s=>s.id&&zsFixed(s)).sort((a,b)=>a.sabha_date.localeCompare(b.sabha_date));
  const sets=sabhas.map(s=>({s,tpl:autoTpl(s.title),names:zsSlideNames(s),per:SL.per||6})).filter(x=>x.names.length);
  if(!sets.length){toast('No sponsors on these sabhas yet');return;}
  const f=sets.length===1?slideFileName(sets[0].s,sets[0].tpl):`Sabha_Seva_Yajman_${sets[0].s.sabha_date}_to_${sets[sets.length-1].s.sabha_date}.pptx`;
  try{ await buildSlides(sets,f,false); toast('Slides downloaded','ok'); }catch(e){ toast(e.message,'err'); }
}

/* ---------------- Sabha slides page ---------------- */
let SL={centre:'',sabha:'',tpl:'standard',per:6,names:[],past:false,occ:false};
function slSabhas(){
  const t=todayISO(), ok=new Set(activeOnly(funcCentres('accounts')).map(c=>c.id));
  return S.zsSabhas.filter(s=>ok.has(s.centre_id)&&zsFixed(s)&&(!SL.centre||String(s.centre_id)===String(SL.centre))&&(SL.past||s.sabha_date>=addDays(t,-1)))
    .sort((a,b)=>SL.past?b.sabha_date.localeCompare(a.sabha_date):a.sabha_date.localeCompare(b.sabha_date));
}
function vZsSlides(v){
  const cs=activeOnly(funcCentres('accounts')); if(!SL.centre&&cs.length===1) SL.centre=String(cs[0].id);
  const list=slSabhas();
  // default: the next upcoming sabha (today or later) — set once, or again after the centre changes
  if(!SL.sabha&&!SL.chose){ const t=todayISO(), nx=list.filter(x=>x.sabha_date>=t).sort((a,b)=>a.sabha_date.localeCompare(b.sabha_date))[0]; if(nx){ slPick(nx.id); return; } }
  const cur=SL.sabha?zsSabha(SL.sabha):null;
  v.innerHTML=`<h1>Sabha slides</h1>
   
   <div class="grid2" style="align-items:start">
    <div>
     <div class="card">
      ${cs.length>1?`<div class="fld"><label>Centre</label><select onchange="SL.centre=this.value;SL.sabha='';SL.chose=false;SL.names=[];vZsSlides(el('view'))">${opts(cs.map(c=>[c.id,c.name]),SL.centre,'All my centres')}</select></div>`:''}
      <div class="fld"><label>Sabha</label><select id="sl_s" onchange="SL.chose=!this.value;slPick(this.value)">${opts(list.map(s=>{const n=S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)).length;
        return [s.id,`${s.mandal_id?'':fmtDate(s.sabha_date)+' — '}${s.title}${s.mandal_id?' · '+sabhaPlace(s):''}${cs.length>1&&!SL.centre?' · '+centreName(s.centre_id):''} (${n} sponsor${n===1?'':'s'})`];}),SL.sabha,'Choose a sabha…')}</select>
        <label style="display:flex;gap:7px;align-items:center;font-weight:500;margin-top:8px"><input type="checkbox" ${SL.past?'checked':''} onchange="SL.past=this.checked;vZsSlides(el('view'))"> Include past sabhas</label></div>
      <div class="f2">
        <div class="fld"><label>Slide design</label><select onchange="SL.tpl=this.value;slPreview()">${opts(Object.entries(SLIDE_TPL).map(([k,t])=>[k,t.label]),SL.tpl)}</select></div>
        <div class="fld"><label>Names per slide</label><input type="number" min="1" max="20" value="${SL.per}" oninput="SL.per=Math.max(1,Math.min(20,+this.value||6));slPreview()"></div>
      </div>
      <label style="display:flex;gap:7px;align-items:center;font-weight:500"><input type="checkbox" ${SL.occ?'checked':''} onchange="SL.occ=this.checked;slPreview()"> Show “on the occasion of” under names</label>
     </div>
     <div class="card">
      <h2>Names on the slides <span class="count" id="sl_n">${SL.names.length}</span></h2>
      <div id="sl_list"></div>
      <div class="row" style="margin-top:12px;flex-wrap:nowrap"><input id="sl_add" placeholder="Type a name and press Add" onkeydown="if(event.key==='Enter')slAdd()"><button class="btn sm" style="white-space:nowrap" onclick="slAdd()">+ Add</button></div>
      ${cur?`<div style="margin-top:10px"><button class="linkish" onclick="slPick('${cur.id}')">Reload sponsors for this sabha</button></div>`:''}
     </div>
     ${slMissingCard(cs,cur)}
    </div>
    <div>
     <div class="card slsticky"><h2 style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span>Preview <span class="muted" id="sl_stat" style="font-weight:500;font-size:13px"></span></span>
       <button class="btn" id="sl_go" onclick="slGenerate()">Download PowerPoint</button></h2>
      <div id="sl_prev" class="slgrid"></div></div>
    </div>
   </div>`;
  slRenderList(); slPreview();
}
/* sponsors in the same week (Mon–Sun) who haven't given a name to announce — they are left off the slides */
function slMissingCard(cs,cur){
  const base=new Date(((cur&&zsFixed(cur)&&cur.sabha_date)||todayISO())+'T00:00:00'), dow=(base.getDay()+6)%7;
  const mon=new Date(base); mon.setDate(base.getDate()-dow); const sun=new Date(mon); sun.setDate(mon.getDate()+6);
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'), a=iso(mon), b=iso(sun);
  const ids=new Set((SL.centre?cs.filter(c=>String(c.id)===String(SL.centre)):cs).map(c=>c.id));
  const L=S.zsCommits.filter(c=>zsLive(c)&&ids.has(c.centre_id)&&zsDated(c)&&zsEff(c)>=a&&zsEff(c)<=b&&!zsAnnounce(c))
    .sort((x,y)=>zsEff(x).localeCompare(zsEff(y))||(zsDonor(x.donor_id).full_name||'').localeCompare(zsDonor(y.donor_id).full_name||''));
  const range=fmtDateS(a)+' – '+fmtDateS(b);
  return `<div class="card${L.length?' nmmiss':''}"><h2>${L.length?'⚠ ':''}No name for announcement <span class="count">${L.length}</span></h2>
    <p class="muted" style="font-size:12.5px;margin:-4px 0 10px">Sponsors in the week of ${range} who haven’t given the name(s) to announce. They are not on the slides until a name is added.</p>
    ${L.length?`<div class="twrap"><table><thead><tr><th>Sponsor</th><th>Sabha</th><th>Contact</th><th></th></tr></thead><tbody>${L.map(c=>{const d=zsDonor(c.donor_id), sb_=zsSabha(c.sabha_id);
      return `<tr><td><b>${esc(d.full_name||'—')}</b></td><td>${esc(zsWhen(c))} · ${esc(sb_.title)}${cs.length>1&&!SL.centre?` <span class="muted">· ${esc(centreName(c.centre_id))}</span>`:''}</td>
        <td style="font-size:12.5px">${esc(d.mobile||'')}${d.email?`<div class="muted">${esc(d.email)}</div>`:''}</td>
        <td class="right" style="white-space:nowrap"><button class="btn ghost sm" onclick="zsEditCommit('${c.id}','slides')">Add name</button>${d.mobile||d.email?` <button class="btn wa sm ibtn" title="Sabha invitation / payment reminder (asks for the name)" aria-label="Sabha invitation / payment reminder" onclick="zsInvRem('${c.id}')">${IC_INV}</button>`:''}</td></tr>`;}).join('')}</tbody></table></div>`
      :'<div class="muted" style="font-size:13px">✓ Every sponsor this week has given a name.</div>'}</div>`;
}
function slPick(id){
  SL.sabha=id; const s=zsSabha(id);
  if(!s.id){ SL.names=[]; vZsSlides(el('view')); return; }
  SL.names=zsSlideNames(s); SL.tpl=autoTpl(s.title);
  vZsSlides(el('view'));
}
function slRenderList(){
  const box=el('sl_list'); if(!box) return; el('sl_n').textContent=SL.names.length;
  box.innerHTML=SL.names.length?SL.names.map((x,i)=>`<div class="task slrow" style="padding:7px 0"><div style="display:flex;gap:10px;align-items:center;min-width:0;flex:1">
      <span class="muted" style="width:22px;text-align:right">${i+1}</span>
      <input value="${esc(x.n)}" style="padding:6px 10px" onchange="SL.names[${i}].n=this.value.trim()||SL.names[${i}].n;slPreview()" aria-label="Name ${i+1}"></div>
    <div class="acts" style="flex-wrap:nowrap">
      <button class="btn ghost sm" title="Move up" ${i?'':'disabled'} onclick="slMove(${i},-1)">↑</button>
      <button class="btn ghost sm" title="Move down" ${i<SL.names.length-1?'':'disabled'} onclick="slMove(${i},1)">↓</button>
      <button class="btn ghost sm" title="Remove" style="color:#B42318" onclick="SL.names.splice(${i},1);slRenderList();slPreview()">✕</button></div></div>`).join('')
    :`<div class="muted" style="padding:6px 0">${SL.sabha?(S.zsCommits.some(c=>c.sabha_id===SL.sabha&&zsLive(c))?'None of this sabha’s sponsors has given a name to announce yet — see “No name for announcement” below.':'No sponsors recorded for this sabha yet — add names below.'):'Choose a sabha to load its sponsors, or type names below.'}</div>`;
}
function slMove(i,d){ const j=i+d; if(j<0||j>=SL.names.length) return; [SL.names[i],SL.names[j]]=[SL.names[j],SL.names[i]]; slRenderList(); slPreview(); }
function slAdd(){ const i=el('sl_add'), n=i.value.trim(); if(!n) return;
  if(SL.names.some(x=>x.n.toLowerCase()===n.toLowerCase())){toast('That name is already on the list');return;}
  SL.names.push({n,o:''}); i.value=''; i.focus(); slRenderList(); slPreview(); }
function slPreview(){
  const box=el('sl_prev'); if(!box) return; const T=SLIDE_TPL[SL.tpl]; const parts=chunk(SL.names,SL.per);
  el('sl_stat').textContent=SL.names.length?`· ${SL.names.length} name${SL.names.length===1?'':'s'} on ${parts.length} slide${parts.length===1?'':'s'}`:'';
  el('sl_go').disabled=!SL.names.length;
  const pct=(v,of)=>(v/of*100).toFixed(2)+'%';
  box.innerHTML=parts.length?parts.map((part,i)=>`<div><div class="slcap">Slide ${i+1}</div>
    <div class="slp ${SL.tpl}" style="background-image:url('${T.bg}')">
      <div class="slt" style="left:${pct(T.t.x,13.333)};top:${pct(T.t.y,7.5)};width:${pct(T.t.w,13.333)};height:${pct(T.t.h,7.5)};font-size:${(T.t.fontSize/9.6).toFixed(2)}cqw">${esc(T.title)}</div>
      <div class="sln" style="left:${pct(T.n.x,13.333)};top:${pct(T.n.y,7.5)};width:${pct(T.n.w,13.333)};height:${pct(T.n.h,7.5)};font-size:${(T.n.fontSize/9.6).toFixed(2)}cqw">
        ${part.map(x=>`<div>${esc(x.n)}</div>${SL.occ&&x.o?`<div class="slo">On the occasion of ${esc(x.o)}</div>`:''}`).join('')}</div>
    </div></div>`).join('')
    :'<div class="muted">The preview appears here once there are names.</div>';
}
async function slGenerate(){
  if(!SL.names.length) return;
  const s=SL.sabha?zsSabha(SL.sabha):{title:'Sabha',sabha_date:todayISO()};
  const btn=el('sl_go'); btn.classList.add('busy');
  try{ await buildSlides([{tpl:SL.tpl,names:SL.names,per:SL.per}],slideFileName(s,SL.tpl),SL.occ); toast('Slides downloaded','ok'); }
  catch(e){ toast(e.message,'err'); }
  finally{ btn.classList.remove('busy'); }
}
function slOpen(id){ const s=zsSabha(id); SL.centre=String(s.centre_id); SL.past=s.sabha_date<todayISO(); closeModal(); location.hash='#zs-slides'; setTimeout(()=>slPick(id),60); }

