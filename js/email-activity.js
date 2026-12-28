/* Sponsorship Reporting Portal — js/email-activity.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   EMAIL ACTIVITY — what happened to each email: sent, delivered, opened, bounced, failed
   ======================================================================= */
let EA={status:'',module:'',centre:'',from:'',to:'',q:'',page:0};
const EA_MOD={sponsorship:'Event Sponsorship',zholi:'Jholi Seva',dik:'Donation in Kind',tencents:'10 Cents',shbh:'Small Hands Big Hearts'};
const eaState = e => e.status==='paused'?'paused':e.status!=='sent'?'failed':e.bounced_at?'bounced':['quarantined','filteredAsSpam'].includes(e.delivery_status)?'held':e.complained_at?'spam':e.opened_at?'opened':e.delivered_at?'delivered':'sent';
const EA_ST={sent:['Sent','p-mut'],delivered:['Delivered','p-blue'],opened:['Opened','p-good'],bounced:['Not delivered','p-bad'],held:['Held as spam','p-bad'],spam:['Marked as spam','p-bad'],failed:['Failed','p-bad'],paused:['Paused (testing)','p-warn']};
/* small status pill for an email, used in donor / sponsor / member windows — click for the full detail */
function emPill(e){ if(!e) return ''; const st=eaState(e),[l,c]=EA_ST[st];
  const tip=st==='opened'?`Opened ${eaWhen(e.opened_at)}${e.open_count>1?' · '+e.open_count+' times':''}`:st==='failed'?(e.error||'Not sent'):(st==='bounced'||st==='held')?(e.error||l):st==='delivered'?`Delivered ${eaWhen(e.delivered_at)}, not opened yet`:st==='sent'?'Sent, not opened yet':l;
  return `<span class="pill ${c}" style="cursor:pointer;font-size:11px" title="${esc(tip)}" onclick="event.stopPropagation();eaOpen(${e.id})">${st==='sent'&&S.emailsFull?'Not opened yet':st==='delivered'?'Delivered':l}${st==='opened'&&e.open_count>1?' ×'+e.open_count:''}</span>`; }
const eaWhen = t => t?new Date(t).toLocaleString('en-NZ',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}):'';
function eaRows(){
  const q=EA.q.trim().toLowerCase();
  return S.emails.filter(e=>(!EA.status||eaState(e)===EA.status)&&(!EA.module||e.module===EA.module)&&(!EA.centre||String(e.centre_id)===String(EA.centre))
    &&(!EA.from||String(e.sent_at).slice(0,10)>=EA.from)&&(!EA.to||String(e.sent_at).slice(0,10)<=EA.to)
    &&(!q||[e.to_email,e.to_name,e.subject,e.sent_by_name,kindLabel(e.kind)].join(' ').toLowerCase().includes(q)));
}
function vEmailActivity(v){
  if(!S.emailsFull){ v.innerHTML=`<div class="card muted">Email activity needs the latest database update (51_email_activity.sql).</div>`; return; }
  const rows=eaRows(), cnt=k=>rows.filter(e=>eaState(e)===k).length, sent=rows.filter(e=>e.status==='sent').length;
  const cs=[...new Set(S.emails.map(e=>e.centre_id).filter(Boolean))].map(id=>[id,centreName(id)]).sort((a,b)=>a[1].localeCompare(b[1]));
  const mods=[...new Set(S.emails.map(e=>e.module))].map(m=>[m,EA_MOD[m]||m]);
  const P=50, pages=Math.max(1,Math.ceil(rows.length/P)); EA.page=Math.min(EA.page,pages-1); const show=rows.slice(EA.page*P,EA.page*P+P);
  const tile=(n,l,k,c)=>`<div class="tile${EA.status===k?' on':''}" style="cursor:pointer" onclick="EA.status=EA.status==='${k}'?'':'${k}';EA.page=0;vInvites(el('view'))"><div class="lab">${l}</div><div class="big"${c?` style="color:${c}"`:''}>${n}</div></div>`;
  v.innerHTML=`<div class="tiles" style="margin-bottom:14px">
      ${tile(sent,'Sent','', '')}${tile(cnt('opened'),'Opened'+(sent?' · '+Math.round(cnt('opened')/sent*100)+'%':''),'opened','#2F7D4F')}
      ${S.emails.some(e=>e.delivered_at)?tile(cnt('delivered'),'Delivered, not yet opened','delivered',''):''}${tile(cnt('sent'),'Not opened yet','sent','')}
      ${tile(cnt('bounced')+cnt('held')+cnt('spam'),'Not delivered / held','bounced','#B4580A')}${tile(cnt('failed'),'Failed','failed','#B3261E')}</div>
    <div class="card"><div class="row" style="gap:8px">
      <select style="width:150px" onchange="EA.status=this.value;EA.page=0;vInvites(el('view'))">${opts(Object.entries(EA_ST).map(([k,[l]])=>[k,l]),EA.status,'All statuses')}</select>
      <select style="width:170px" onchange="EA.module=this.value;EA.page=0;vInvites(el('view'))">${opts(mods,EA.module,'All modules')}</select>
      ${cs.length>1?`<select style="width:170px" onchange="EA.centre=this.value;EA.page=0;vInvites(el('view'))">${opts(cs,EA.centre,'All centres')}</select>`:''}
      <input type="date" style="width:150px" value="${EA.from}" onchange="EA.from=this.value;EA.page=0;vInvites(el('view'))" title="From">
      <input type="date" style="width:150px" value="${EA.to}" onchange="EA.to=this.value;EA.page=0;vInvites(el('view'))" title="To">
      <input type="search" placeholder="Search email, name or subject…" style="max-width:240px" value="${esc(EA.q)}" oninput="EA.q=this.value;EA.page=0;clearTimeout(EA.t);EA.t=setTimeout(()=>{vInvites(el('view'));const s=document.querySelector('#invBody input[type=search]');if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);}},300)">
      <div class="row" style="margin-left:auto;gap:8px">${S.deliveryOn?`<span class="muted" style="font-size:12px" id="eaRun">${eaRunText()}</span><button class="btn ghost sm" onclick="eaCheckDelivery(this)">Check delivery now</button>`:''}<button class="btn ghost sm" onclick="eaRefresh()">↻ Refresh</button></div></div></div>
    <div class="twrap tallwrap"><table><thead><tr><th>Sent</th><th>To</th><th>Email</th><th>Centre</th><th>Sent by</th><th>Status</th></tr></thead><tbody>
      ${show.map(e=>{const st=eaState(e),[l,c]=EA_ST[st]; return `<tr style="cursor:pointer" onclick="eaOpen(${e.id})">
        <td style="white-space:nowrap">${eaWhen(e.sent_at)}</td>
        <td>${esc(e.to_name||'')}<div class="muted" style="font-size:12px">${esc(e.to_email)}</div></td>
        <td class="wrap">${esc(kindLabel(e.kind))}<div class="muted" style="font-size:12px">${esc(EA_MOD[e.module]||e.module)}${e.subject?' · '+esc(e.subject):''}</div></td>
        <td>${e.centre_id?esc(centreName(e.centre_id)):'—'}</td><td>${esc(e.sent_by_name||'')}</td>
        <td><span class="pill ${c}">${l}</span>${st==='opened'?`<div class="muted" style="font-size:11.5px;margin-top:3px">${e.open_count>1?e.open_count+' times · ':''}first ${eaWhen(e.opened_at)}</div>`:''}${e.error?`<div style="font-size:11.5px;color:var(--bad);margin-top:3px;max-width:230px;white-space:normal">${esc(e.error.length>90?e.error.slice(0,88)+'…':e.error)}</div>`:''}</td></tr>`;}).join('')
      ||`<tr><td colspan="6" class="muted center" style="padding:24px">No emails match these filters.</td></tr>`}</tbody></table></div>
    ${pages>1?`<div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost sm" ${EA.page?'':'disabled'} onclick="EA.page--;vInvites(el('view'))">‹ Newer</button><span class="muted" style="font-size:13px">Page ${EA.page+1} of ${pages} · ${rows.length} emails</span><button class="btn ghost sm" ${EA.page<pages-1?'':'disabled'} onclick="EA.page++;vInvites(el('view'))">Older ›</button></div>`:''}
    <p class="muted" style="font-size:12px;margin-top:10px">“Opened” is recorded when the email’s images load, so it is a good guide rather than exact: some email apps load images automatically, others block them until the reader allows it.${S.deliveryOn?' Delivery is checked with Microsoft 365 every 15 minutes; “Delivered” means the donor’s email provider accepted it (it may still be in their junk folder).':' Emails that can’t be delivered come back to the noreply mailbox.'}</p>`;
}
let EA_RUN=null;
function eaRunText(){ if(!EA_RUN){ eaLoadRun(); return ''; } return EA_RUN.error?`<span style="color:var(--bad)" title="${esc(EA_RUN.error)}">Last delivery check failed ${eaWhen(EA_RUN.ran_at)}</span>`:`Delivery last checked ${eaWhen(EA_RUN.ran_at)}`; }
async function eaLoadRun(){ const {data}=await sb.from('email_delivery_runs').select('*').order('ran_at',{ascending:false}).limit(1).maybeSingle(); EA_RUN=data||{ran_at:null,none:1}; const x=el('eaRun'); if(x) x.innerHTML=EA_RUN.none?'Delivery not checked yet':eaRunText(); }
async function eaCheckDelivery(btn){
  btn.disabled=true; btn.textContent='Checking…';
  try{
    const {data,error}=await sb.functions.invoke('email-delivery',{body:{}});
    if(error||data?.error){ let m=data?.error; try{ m=m||(await error.context.json()).error; }catch(_){} toast('Delivery check failed: '+(m||error.message)); }
    else toast(`Checked ${data.checked} email${data.checked===1?'':'s'} · ${data.delivered} delivered${data.failed?' · '+data.failed+' not delivered':''}${data.held?' · '+data.held+' held':''}`,'ok');
  } finally { EA_RUN=null; await reloadEmails(); vInvites(el('view')); }
}
async function eaRefresh(){ await reloadEmails(); vInvites(el('view')); toast('Email activity refreshed'); }
async function eaOpen(id){
  const e=S.emails.find(x=>x.id===id); if(!e) return; const st=eaState(e);
  const {data}=await sb.from('email_log').select('body').eq('id',id).maybeSingle();
  const step=(ok,l,t)=>`<div class="row" style="gap:10px;margin:6px 0"><span class="pill ${ok?'p-good':'p-mut'}" style="min-width:94px;text-align:center">${l}</span><span class="muted" style="font-size:13px">${t||'—'}</span></div>`;
  const stack=!!el('scrim');
  modal(e.subject||kindLabel(e.kind),`${esc(e.to_name?e.to_name+' · ':'')}${esc(e.to_email)}`,`
    ${step(e.status==='sent','Sent',e.status==='sent'?eaWhen(e.sent_at)+(e.sent_by_name?' by '+esc(e.sent_by_name):''):'')}
    ${e.status!=='sent'?`<div class="note" style="margin:8px 0">Not sent: ${esc(e.error||(e.status==='paused'?'donor emails were paused for testing':'unknown error'))}</div>`:`
    ${e.delivered_at?step(true,'Delivered',eaWhen(e.delivered_at)):S.deliveryOn&&!e.bounced_at&&!['quarantined','filteredAsSpam'].includes(e.delivery_status)?step(false,'Delivered',e.delivery_status==='pending'?'On its way — Microsoft 365 is still delivering it':'Checking — updated every 15 minutes'):''}
    ${step(!!e.opened_at,'Opened',e.opened_at?eaWhen(e.opened_at)+(e.open_count>1?` · ${e.open_count} times, last ${eaWhen(e.last_open_at)}`:''):'Not opened yet')}
    ${e.bounced_at||e.complained_at||['quarantined','filteredAsSpam'].includes(e.delivery_status)?`<div class="note" style="margin:8px 0">${e.bounced_at?esc(e.error||'Not delivered')+' <span class="muted">('+eaWhen(e.bounced_at)+')</span>':e.complained_at?'Marked as spam by the recipient '+eaWhen(e.complained_at):esc(e.error||'Held by the Microsoft 365 spam filter')}</div>`:''}`}
    ${data&&data.body?`<div class="sect" style="margin-top:14px">The email</div><div style="border:1px solid var(--line);border-radius:10px;padding:14px;max-height:45vh;overflow:auto;background:#fff">${data.body.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<img[^>]*email-track[^>]*>/gi,'')}</div>`:''}`,
    `<button class="btn" data-close>Close</button>`,'wide',stack);
}

