/* Sponsorship Reporting Portal — js/rts.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   JHOLI SEVA — PAYMENT COLLECTION (NZ system): daily read of the collection Google Sheet
   ======================================================================= */
let RT={when:'',rows:[],runs:[],url:'',show:'review',loaded:false,locs:[],q:'',purps:[],centre:''};
/* every receipt, read 1000 at a time — Supabase returns at most 1000 rows per request, so one request missed older receipts once the files added thousands of other-purpose rows */
async function rtAllRows(){
  const r=await fetchKeyset(()=>sb.from('rts_payments').select('*'));
  if(r.data) r.data.sort((a,b)=>String(b.paid_on||'').localeCompare(String(a.paid_on||''))||String(b.created_at||'').localeCompare(String(a.created_at||'')));
  return r;
}
async function rtLoad(){
  const [r,u,s,lc,pp]=await Promise.all([
    rtAllRows(),
    sb.from('rts_runs').select('*').order('ran_at',{ascending:false}).limit(5),
    sb.from('app_settings').select('value').eq('key','rts_sheet_url').maybeSingle(),
    sb.from('rts_locations').select('*').order('location'),
    sb.from('rts_purposes').select('*').order('purpose')]);
  RT.locs=lc.data||[]; RT.purps=pp.data||[]; RT.rows=r.data||[]; RT.runs=u.data||[]; RT.url=(s.data||{}).value||''; RT.loaded=true;
}
async function vZsRts(v){
  if(!RT.loaded){ v.innerHTML='<h1>Payment allocation</h1><div class="card muted">Loading…</div>'; await rtLoad(); if(route()!=='zs-rts') return; }
  const inC=x=>!RT.centre||(RT.centre==='none'?!x.centre_id:String(x.centre_id)===String(RT.centre));
  const run=RT.runs[0], rv=RT.rows.filter(x=>x.status==='unmatched'&&inC(x)), ap=RT.rows.filter(x=>x.status==='applied'&&inC(x));
  const t=todayISO(), wk=new Date(Date.now()-7*864e5).toISOString().slice(0,10);
  const q=(RT.q||'').trim().toLowerCase();
  const sup=isSuper();
  const whenOk=x=>!RT.when||(RT.when==='week'?String(x.processed_at).slice(0,10)>=wk:RT.when==='today'?String(x.processed_at).slice(0,10)===t:RT.when==='adhoc'?(rtAdhocAmt(x)>0||+x.unallocated>0):true);
  const list=RT.rows.filter(x=>whenOk(x)&&(RT.show==='all'?x.status!=='other_purpose':(RT.show==='review'?x.status==='unmatched':x.status===RT.show))
    &&inC(x)
    &&(!q||[x.payer_name,x.reference,x.mobile,x.email,x.purpose,(x.raw||{})._receipt,x.rts_location,x.donor_id&&zsDonor(x.donor_id).full_name,x.donor_id&&zsDonor(x.donor_id).ref].filter(Boolean).join(' ').toLowerCase().includes(q)));
  const unmapped=RT.locs.filter(l=>!l.centre_id), natl=unscoped()||S.roles.some(r=>r.func==='nat_accounts');
  const appliedTo=x=>(x.applied||[]).map(a=>{const c=S.zsCommits.find(y=>y.id===a.commitment_id); return c?`${zsWhen(c)} · ${esc(zsSabha(c.sabha_id).title)} <span class="muted">${fmtMoney2(a.amount)}</span>`:fmtMoney2(a.amount);}).join('<br>');
  v.innerHTML=`<div class="row" style="justify-content:space-between;align-items:center"><h1>Payment allocation</h1>
     <span class="row"><span class="muted" style="font-size:12px">${LIVE.on?'● Live — new receipts appear by themselves':''}</span><button class="btn sm" id="rt_now" onclick="rtSyncNow()" title="Check for new receipts now and match any waiting">↻ Check for new receipts</button></span></div>
   ${run?`<div class="pagesub">Last read ${new Date(run.ran_at).toLocaleString('en-NZ',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}${run.rows_read!=null?` · ${run.rows_new} new · ${run.applied} applied · ${run.unmatched} to review`:''}${run.error?` · <span style="color:#B42318">${esc(rtErr(run.error))}</span>`:''}</div>`:''}
   ${natl&&unmapped.length?`<div class="note" style="margin-bottom:12px">⚠ ${unmapped.length} NZ system location${unmapped.length>1?'s are':' is'} not mapped to a mandir yet — receipts from ${unmapped.length>1?'them':'it'} are seen by National Accounts only. ${canPage('rts-maint')?`<button class="linkish" onclick="location.hash='#rts-maint'">Map in NZ system Maintenance</button>`:''}</div>`:''}
   <div class="tiles">
     <div class="tile click${RT.when==='review-'?' on':''}" role="button" tabindex="0" title="Show these receipts" onclick="rtTile('review','')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();rtTile('review','')}"><div class="lab">To review</div><div class="big" style="color:${rv.length?'#B4580A':'inherit'}">${rv.length}</div><div class="foot">${fmtMoney2(sum(rv,x=>x.amount))} not yet matched${ap.some(x=>x.note)?` · <b style="color:#B42318">${ap.filter(x=>x.note).length} reversed in NZ system</b>`:''}</div></div>
     <div class="tile click${RT.when==='week'?' on':''}" role="button" tabindex="0" title="Show these receipts" onclick="rtTile('applied','week')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();rtTile('applied','week')}"><div class="lab">Applied this week</div><div class="big">${fmtMoney(sum(ap.filter(x=>String(x.processed_at).slice(0,10)>=wk),x=>x.amount))}</div><div class="foot">${ap.filter(x=>String(x.processed_at).slice(0,10)>=wk).length} payments</div></div>
     <div class="tile click${RT.when==='today'?' on':''}" role="button" tabindex="0" title="Show these receipts" onclick="rtTile('applied','today')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();rtTile('applied','today')}"><div class="lab">Applied today</div><div class="big">${fmtMoney(sum(ap.filter(x=>String(x.processed_at).slice(0,10)===t),x=>x.amount))}</div><div class="foot">${ap.filter(x=>String(x.processed_at).slice(0,10)===t).length} payments</div></div>
     <div class="tile click${RT.when==='adhoc'?' on':''}" role="button" tabindex="0" title="Show these receipts" onclick="rtTile('applied','adhoc')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();rtTile('applied','adhoc')}"><div class="lab">Ad-hoc amounts (paid over the sevā)</div><div class="big">${fmtMoney2(sum(ap,x=>rtAdhocAmt(x)+(+x.unallocated||0)))}</div><div class="foot">${ap.filter(x=>rtAdhocAmt(x)>0||+x.unallocated>0).length} receipts${ap.some(x=>+x.unallocated>0)?` · <b style="color:#B42318">${fmtMoney2(sum(ap,x=>+x.unallocated))} waiting for a mandir</b>`:''}</div></div></div>
   <div class="card"><div class="row" style="justify-content:space-between"><span class="seg">${[['review',`To review (${rv.length})`],['applied','Applied'],['cancelled','Cancelled in NZ system'],['ignored','Ignored'],['all','All'],...(sup?[['other_purpose',`Other purposes (${RT.rows.filter(x=>x.status==='other_purpose').length})`]]:[])].map(([k,l])=>`<button class="${RT.show===k?'on':''}" onclick="RT.show='${k}';RT.when='';renderView()">${l}</button>`).join('')}</span>
     <span class="row">${natl?`<select style="width:180px" onchange="RT.centre=this.value;renderView()">${opts([...activeOnly(S.centres).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.id,c.name]),['none','Not mapped yet']],RT.centre,'All centres')}</select>`:''}<input type="search" placeholder="Search name, receipt or ref…" style="width:220px" value="${esc(RT.q)}" onchange="RT.q=this.value;renderView()"><button class="btn ghost sm" onclick="rtCSV()">Export CSV</button></span></div></div>
   ${(()=>{ if(!RT.centre||RT.centre==='none'||RT.show!=='review') return ''; const nm=RT.rows.filter(x=>x.status==='unmatched'&&!x.centre_id).length;
     return nm?`<div class="note" style="margin:0 0 10px">${nm} more receipt${nm>1?'s are':' is'} waiting for review with no mandir, because ${nm>1?'their':'its'} NZ system location isn’t mapped yet. Some may be this mandir’s. <button class="linkish" onclick="RT.centre='none';renderView()">Show them</button>${canPage('rts-maint')?` · <button class="linkish" onclick="location.hash='#rts-maint'">Map locations</button>`:''}</div>`:''; })()}
   ${RT.when?`<div class="note" style="margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;gap:10px"><span>Showing ${({week:'receipts applied this week',today:'receipts applied today',adhoc:'receipts with an ad-hoc amount (paid over the committed sevā)'})[RT.when]} · ${list.length}</span><button class="btn ghost sm" onclick="RT.when='';renderView()">Show all applied</button></div>`:''}
   <div class="twrap"><table><thead><tr><th>Paid on</th><th class="right">Amount</th><th>From the sheet</th><th>Donor</th><th>Applied to</th><th>Received / updated</th><th></th></tr></thead><tbody>
   ${list.map(x=>{const d=x.donor_id?zsDonor(x.donor_id):null; return `<tr style="vertical-align:top"><td>${x.paid_on?fmtDateS(x.paid_on):'—'}${x.purpose?`<div style="font-size:11.5px;color:#5E5163">${esc(x.purpose)}</div>`:''}<div style="font-size:11.5px"><a class="linkish" href="javascript:void 0" title="Open this receipt" onclick="rtReceipt('${x.id}')">${(x.raw||{})._source==='rts-api'?'NZ system · '+esc((x.raw||{})._receipt||''):'File receipt'} ›</a></div><div class="muted" style="font-size:11.5px">${x.centre_id?esc(centreName(x.centre_id))+(x.mandal_id?' · '+esc((zsMandal(x.mandal_id)||{}).name||''):''):x.rts_location?esc(x.rts_location)+' <span class="pill p-warn">not mapped</span>':''}</div></td><td class="right"><a href="javascript:void 0" style="color:inherit;text-decoration:none" title="Open this receipt" onclick="rtReceipt('${x.id}')"><b>${fmtMoney2(x.amount)}</b></a></td>
     <td class="wrap" title="${esc((x.raw||{})._file||'')}">${esc(x.payer_name||'')}${[x.reference,x.mobile,x.email].filter(Boolean).length?`<div class="muted" style="font-size:12px">${[x.reference,x.mobile,x.email].filter(Boolean).map(esc).join(' · ')}</div>`:''}</td>
     <td>${d&&d.id?`<a class="linkish" href="javascript:void 0" onclick="zsDonorModal('${d.id}')">${esc(d.full_name)}</a><div class="muted" style="font-size:12px">${x.status==='unmatched'?'suggested · ':''}by ${esc(x.matched_by||'staff')}</div>${x.status==='unmatched'?(()=>{const ow=rtOwing(d.id); if(!ow.length) return `<div style="font-size:12px;color:#23455C;font-weight:600">No sevā recorded yet — use New sponsorship</div>`; return ow.length>1?`<div style="font-size:12px;color:#8C4A0B;font-weight:600">${ow.length} sevā owing · ${fmtMoney2(sum(ow,zsOut))} — choose which this pays</div>`:'';})():''}`:x.status==='ignored'?`<span class="pill p-mut">ignored</span>${x.note?`<div class="muted" style="font-size:12px">${esc(x.note)}</div>`:''}`:'<span class="pill p-warn">not matched</span>'}</td>
     <td style="font-size:13px">${appliedTo(x)||(x.status==='applied'?'<span class="muted">nothing was owing</span>':x.status==='cancelled'?'<span class="muted">—</span>':'')}${+x.unallocated>0?`<div class="muted" style="font-size:12px">+ ${fmtMoney2(x.unallocated)} waiting for a mandir</div>`:''}</td>
     <td style="font-size:12.5px;min-width:170px">${rtWhen(x.created_at)?`<div><span class="muted">Received</span> ${rtWhen(x.created_at)}</div>`:''}${x.rts_updated_at?`<div style="margin-top:3px"><b style="color:${x.status==='cancelled'?'var(--bad)':'#8C4A0B'}">${x.status==='cancelled'?'Cancelled':'Updated'} in NZ system</b> ${rtWhen(x.rts_updated_at)}</div>`:''}
       ${x.note&&x.status!=='ignored'?`<div class="pill ${x.rts_updated_at?'p-warn':'p-bad'}" style="white-space:normal;margin-top:4px">${esc(x.note)}</div>`:''}</td>
     <td class="right" style="white-space:nowrap">${x.status==='unmatched'?rtReviewBtns(x,true)+` <button class="btn ghost sm" onclick="rtIgnore('${x.id}')">Ignore</button>`
       :x.status==='applied'?`<button class="btn ghost sm" title="Choose which sabha(s) this receipt pays" onclick="rtSplit('${x.id}','${x.donor_id}')">Change split</button> <button class="btn ghost sm" title="Take it off the sevā and send it back to review" onclick="rtUndo('${x.id}')">Undo</button>`:''}</td></tr>`;}).join('')
     ||`<tr><td colspan="7" class="muted center">${RT.show==='review'?'Nothing to review.':'No payments yet.'}</td></tr>`}
   </tbody></table></div>`;
}
function rtAppliedTo(x){ return (x.applied||[]).map(a=>{const c=S.zsCommits.find(y=>y.id===a.commitment_id); return c?`${zsWhen(c)} · ${esc(zsSabha(c.sabha_id).title)} <span class="muted">${fmtMoney2(a.amount)}</span>`:fmtMoney2(a.amount);}).join('<br>'); }
/* one receipt, everything NZ system sent */
function rtReceipt(id){
  const x=RT.rows.find(r=>r.id===id); if(!x) return; const raw=x.raw||{}, d=x.donor_id?zsDonor(x.donor_id):null;
  const ST={unmatched:['To review','p-warn'],pending:['Waiting','p-warn'],applied:['Applied','p-ok'],cancelled:['Cancelled in NZ system','p-bad'],ignored:['Ignored','p-mut'],other_purpose:['Other purpose (hidden)','p-mut']}[x.status]||[x.status,'p-mut'];
  const row=(k,v)=>v?`<tr><td class="muted" style="width:38%;padding:6px 8px;border-top:1px solid #EEE8F0">${k}</td><td style="padding:6px 8px;border-top:1px solid #EEE8F0">${v}</td></tr>`:'';
  const isUrl=v=>/^https?:\/\//i.test(String(v||''));
  const val=v=>isUrl(v)?`<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>`:esc(String(v??''));
  const extra=Object.entries(raw).filter(([k,v])=>!k.startsWith('_')&&String(v??'').trim()!=='');
  const link=Object.entries(raw).find(([k,v])=>isUrl(v)&&/receipt|pdf|url|link|view/i.test(k));
  modal(`Receipt${raw._receipt?' '+esc(raw._receipt):''}`,`${fmtMoney2(x.amount)}${x.paid_on?' · paid '+fmtDateS(x.paid_on):''}`,`
    <div class="row" style="gap:8px;margin-bottom:10px"><span class="pill ${ST[1]}">${ST[0]}</span>${x.purpose?`<span class="pill p-mut">${esc(x.purpose)}</span>`:''}${link?`<a class="btn ghost sm" href="${esc(link[1])}" target="_blank" rel="noopener">Open in NZ system ↗</a>`:''}</div>
    <table style="width:100%;border-collapse:collapse;font-size:13.5px"><tbody>
      ${row('Receipt number',esc(raw._receipt||''))}${row('Source',raw._source==='rts-api'?'NZ system (live connection)':esc(raw._file||'NZ system file'))}
      ${row('Paid on',x.paid_on?fmtDateS(x.paid_on):'')}${row('Amount',`<b>${fmtMoney2(x.amount)}</b>`)}${row('Purpose',esc(x.purpose||''))}
      ${row('NZ system location',esc(x.rts_location||''))}${row('Mandir',x.centre_id?esc(centreName(x.centre_id))+(x.mandal_id?' · '+esc((zsMandal(x.mandal_id)||{}).name||''):''):x.rts_location?'<span class="pill p-warn">not mapped</span>':'')}
      ${row('Name on receipt',esc(x.payer_name||''))}${row('Reference',esc(x.reference||''))}${row('Mobile',esc(x.mobile||''))}${row('Email',esc(x.email||''))}
      ${row('Donor',d&&d.id?`<a class="linkish" href="javascript:void 0" onclick="zsDonorModal('${d.id}')">${esc(d.full_name)}</a>${d.ref?' · '+esc(d.ref):''} <span class="muted">(${x.status==='unmatched'?'suggested, ':''}by ${esc(x.matched_by||'staff')})</span>`:'<span class="pill p-warn">not matched</span>')}
      ${row('Applied to',rtAppliedTo(x))}${row('Not yet recorded',+x.unallocated>0?fmtMoney2(x.unallocated)+' — becomes an ad-hoc amount once the NZ system location is mapped to a mandir':'')}
      ${row('Received',rtWhen(x.created_at))}${row(x.status==='cancelled'?'Cancelled in NZ system':'Updated in NZ system',x.rts_updated_at?rtWhen(x.rts_updated_at):'')}${row('Note',esc(x.note||''))}
    </tbody></table>
    ${extra.length?`<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Everything NZ system sent (${extra.length} fields)</summary>
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:6px"><tbody>${extra.map(([k,v])=>`<tr><td class="muted" style="width:38%;padding:4px 8px;border-top:1px solid #EEE8F0">${esc(k)}</td><td style="padding:4px 8px;border-top:1px solid #EEE8F0;word-break:break-word">${typeof v==='object'?esc(JSON.stringify(v)):val(v)}</td></tr>`).join('')}</tbody></table></details>`:''}`,
    `${x.status==='unmatched'?rtReviewBtns(x,false)
      :x.status==='applied'?`<button class="btn ghost" onclick="closeModal();rtSplit('${x.id}','${x.donor_id}')">Change split</button><button class="btn ghost" onclick="closeModal();rtUndo('${x.id}')">Undo</button>`:''}<button class="btn ghost" data-close>Close</button>`,'wide');
}
/* Donors pulled from NZ system (rts-donor-pull edge function): new and changed donors, or all of them */
function dpullCard(){
  const p=RT.dpull||{}, r=p.last_result;
  const res=r?`${r.error?`<span class="pill p-bad">Stopped: ${esc(r.error)}</span> `:r.done?'':'<span class="pill p-warn">Part done — pull again to carry on</span> '}${r.received} from NZ system · <b>${r.created}</b> new · <b>${r.updated}</b> updated · ${r.unchanged} unchanged${r.skipped_inactive?` · ${r.skipped_inactive} inactive skipped`:''}${r.rejected?` · <span class="pill p-warn">${r.rejected} refused</span>`:''}${r.errors?` · <span class="pill p-bad">${r.errors} errors</span>`:''}`:'';
  return `<div class="card"><h2>Donors from NZ system</h2>
    <div class="muted" style="font-size:13px;margin-bottom:10px">The portal fetches the donor list from NZ system and adds new donors or updates existing ones (matched by NZ system donor id, then reference, mobile or email). It never deletes a donor. ${p.last_complete?`Last complete pull: <b>${rtWhen(p.last_complete)}</b>.`:'Not pulled yet.'}</div>
    ${p.last_run?`<div style="font-size:13px;margin-bottom:10px">Last run ${rtWhen(p.last_run)} (${p.last_trigger==='cron'?'scheduled':'by hand'}${r&&r.full?', all donors':''}): ${res}</div>`:''}
    <div class="row" style="gap:8px"><button class="btn sm" id="dp_go" onclick="dpullRun(false)">${p.since?'Pull new &amp; changed donors':'Pull all donors'}</button>${p.since?`<button class="btn ghost sm" onclick="dpullRun(true)" title="Fetch every donor again and re-check them all">Pull all donors</button>`:''}
      <button class="btn ghost sm" onclick="location.hash='#rts-log'">See log</button></div></div>`;
}
async function dpullRun(full){
  const b=el('dp_go'); if(b){ b.disabled=true; b.textContent='Pulling from NZ system…'; }
  const {data,error}=await sb.functions.invoke('rts-donor-pull',{body:{full:!!full}});
  let msg=data?.message||data?.error; if(error){ try{ const j=await error.context.json(); msg=j.message||j.error; }catch(_){ msg=error.message; } }
  if(error||!data?.ok){ toast(msg||'Pull failed'); }
  else toast(`${data.created} new and ${data.updated} updated donor${data.updated===1?'':'s'} from NZ system${data.finished?'':' — part done, pull again to carry on'}`,'ok');
  if(data&&(data.created||data.updated)) await reloadZholi();
  renderView();
}
/* NZ system Maintenance (Admin): where receipts come from (Dropbox files, NZ system API), which purposes count as Jholi Seva, and which mandir each NZ system location belongs to */
async function vRtsMaint(v){
  if(!RT.loaded){ v.innerHTML='<h1>NZ system Maintenance</h1><div class="card muted">Loading…</div>'; await rtLoad(); }
  { const {data}=await sb.from('app_settings').select('value').eq('key','rts_donor_pull').maybeSingle(); try{ RT.dpull=JSON.parse(data?.value||'{}'); }catch(_){ RT.dpull={}; } }
  if(route()!=='rts-maint') return;
  const sup=isSuper(), unmapped=RT.locs.filter(l=>!l.centre_id), natl=unscoped()||S.roles.some(r=>r.func==='nat_accounts');
  v.innerHTML=`<h1>NZ system Maintenance</h1><div class="pagesub">How receipts reach the portal, and how they are sorted. Receipts themselves are allocated on <b>Jholi Seva → Payment allocation</b>.</div>
   <div class="card"><h2>NZ system connection (API)</h2>
     <div class="linkbox"><input readonly value="${esc(FN+'/nz-receipts')}" onclick="this.select()"><button class="btn ghost sm" onclick="copyText('${esc(FN+'/nz-receipts')}')">Copy</button></div>
     <div class="muted" style="font-size:12px;margin-top:6px">NZ system sends each receipt to this address with the API key (stored in Supabase as <code>NZ_INBOUND_KEYS</code>). ${(()=>{const a=RT.runs.find(r=>r.trigger==='api'); return a?'Last receipt from NZ system: '+new Date(a.ran_at).toLocaleString('en-NZ',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+'.':'No receipts received from NZ system yet.';})()} Guide for the NZ system team: <b>NZ-API-GUIDE.md</b>.</div></div>
   ${sup?(()=>{ const cnt=p=>RT.rows.filter(x=>(x.purpose||'')===p).length, newP=RT.purps.filter(p=>!p.visible&&cnt(p.purpose)&&RT.rows.some(x=>(x.purpose||'')===p.purpose&&x.status==='other_purpose'));
     return `<div class="card"><h2>NZ system purposes <span class="count">${RT.purps.filter(p=>p.visible).length} shown</span></h2>
     <p class="muted" style="font-size:12.5px;margin:-4px 0 10px">Only receipts for the ticked purposes appear in the portal and are applied to Jholi Seva. Receipts for other purposes are kept aside (Super Admin only) and never applied. New purposes from NZ system appear here unticked.</p>
     <div class="twrap" style="max-height:320px;overflow:auto"><table><thead><tr><th style="width:1%">Show</th><th>NZ system purpose</th><th class="right">Receipts</th></tr></thead><tbody>${RT.purps.map(p=>`<tr><td><input type="checkbox" ${p.visible?'checked':''} onchange="rtPurpose(this.dataset.p,this.checked)" data-p="${esc(p.purpose)}"></td>
       <td>${p.purpose?esc(p.purpose):'<span class="muted">(no purpose given)</span>'}</td><td class="right">${cnt(p.purpose)||'<span class="muted">0</span>'}</td></tr>`).join('')}</tbody></table></div>
     <details style="margin-top:8px"><summary class="linkish" style="cursor:pointer">Add purposes</summary>
       <div class="muted" style="font-size:12px;margin:6px 0">One per line, exactly as NZ system names them. They are added ticked (shown).</div>
       <textarea id="rt_np" rows="4" style="width:100%;max-width:520px"></textarea><div><button class="btn ghost sm" onclick="rtAddPurposes()">Add and show</button></div></details>
     ${newP.length?`<div class="note" style="margin-top:8px">${newP.length} purpose${newP.length>1?'s have':' has'} receipts set aside — tick it if it is a Jholi Seva purpose.</div>`:''}</div>`; })():''}
   ${natl?`<div class="card${unmapped.length?' nmmiss':''}"><h2>${unmapped.length?'⚠ ':''}NZ system locations <span class="count">${RT.locs.length}</span></h2>
     <p class="muted" style="font-size:12.5px;margin:-4px 0 10px">Each NZ system location belongs to a mandir (or Parasabha), so every centre sees only its own receipts. Receipts from a location that isn’t mapped yet are seen by National Accounts only.</p>
     ${RT.locs.length?`<div class="twrap"><table><thead><tr><th>NZ system location</th><th>Portal mandir</th><th>Parasabha <span class="muted" style="font-weight:400">(optional)</span></th><th class="right">Receipts</th></tr></thead><tbody>${RT.locs.map(l=>`<tr><td><b>${esc(l.location)}</b></td>
       <td><select onchange="rtMap('${esc(l.location).replace(/'/g,"\\'")}',this.value,'')">${opts(activeOnly(S.centres).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.id,c.name]),l.centre_id||'','Not mapped yet…')}</select></td>
       <td>${l.centre_id&&zsMandalsOf([l.centre_id]).length?`<select onchange="rtMap('${esc(l.location).replace(/'/g,"\\'")}',${l.centre_id},this.value)">${opts(zsMandalsOf([l.centre_id]).map(m=>[m.id,m.name]),l.mandal_id||'','— the mandir itself —')}</select>`:'<span class="muted">—</span>'}</td>
       <td class="right">${RT.rows.filter(x=>x.rts_location===l.location).length}</td></tr>`).join('')}</tbody></table></div>`:'<div class="muted" style="font-size:13px">Locations appear here as soon as NZ system sends a receipt with its location.</div>'}
     <div class="row" style="margin-top:8px"><input id="rt_nl" placeholder="Add an NZ system location by name…" style="max-width:260px"><button class="btn ghost sm" onclick="rtAddLoc()">Add</button></div></div>`:''}
`;
}
const rtErr=e=>({NO_SHEET:'No link saved',SHEET_NOT_SHARED:'The link can’t be opened — in Dropbox use Share → Copy link (anyone with the link can view)',NO_FILES:'No Excel or CSV files found in the folder',NO_AMOUNT_COLUMN:'No “Amount” column found'}[e]||String(e).replace(/NO_AMOUNT_COLUMN/g,'no Amount column'));
async function rtSaveUrl(){
  const u=el('rt_url').value.trim(); if(u&&!/dropbox\.com\/|docs\.google\.com\/spreadsheets/.test(u)){toast('Paste a Dropbox share link (or a Google Sheet link)');return;}
  const {error}=await sb.from('app_settings').upsert({key:'rts_sheet_url',value:u,updated_by:S.me.id,updated_at:new Date().toISOString()});
  if(error){toast(error.message);return;} RT.url=u; renderView(); toast('Link saved','ok');
}
/* Sync with NZ system: NZ system sends receipts to the portal as they are made; this reads the Dropbox files too (if set up),
   matches anything waiting, and reloads the list. */
async function rtSyncNow(){
  const b=el('rt_now'); if(b){ b.disabled=true; b.textContent='Syncing…'; }
  try{
    let msg='';
    if(RT.url){ const {data:{session}}=await sb.auth.getSession();
      const r=await fetch(FN+'/rts-sync',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:SUPABASE_ANON_KEY,'Content-Type':'application/json'},body:'{}'});
      const o=await r.json().catch(()=>({})); if(r.ok) msg=`${o.rows_new||0} new from files · `; }
    const n0=RT.rows.length; const {data:p}=await sb.rpc('rts_sync_now');
    await Promise.all([rtLoad(),reloadZholi()]); renderView();
    toast(`${msg}${Math.max(0,RT.rows.length-n0)} new receipt${RT.rows.length-n0===1?'':'s'}${p&&p.applied?` · ${p.applied} applied`:''}${p&&p.unmatched?` · ${p.unmatched} to review`:''}`,'ok');
  }catch(e){ toast(e.message); }
  finally{ const b2=el('rt_now'); if(b2){ b2.disabled=false; b2.textContent='↻ Check for new receipts'; } }
}
async function rtSync(){
  const b=el('rt_go'); b.disabled=true; b.textContent='Reading…';
  try{ const {data:{session}}=await sb.auth.getSession();
    const r=await fetch(FN+'/rts-sync',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:SUPABASE_ANON_KEY,'Content-Type':'application/json'},body:'{}'});
    const o=await r.json().catch(()=>({})); if(!r.ok) throw new Error(rtErr(o.error||('HTTP '+r.status)));
    await Promise.all([rtLoad(),reloadZholi()]); renderView();
    toast(`${o.files?o.files+' file'+(o.files>1?'s':'')+' · ':''}${o.rows_new} new · ${o.applied} applied · ${o.unmatched} to review`,'ok');
  }catch(e){ toast(e.message); b.disabled=false; b.textContent='Sync now'; }
}
function rtAssign(id){
  const x=RT.rows.find(r=>r.id===id); RTA={id,q:x.payer_name||x.mobile||''};
  modal('Assign payment',`${fmtMoney2(x.amount)}${x.paid_on?' · '+fmtDateS(x.paid_on):''}`,`
    <div class="muted" style="font-size:13px;margin-bottom:10px">${[x.payer_name,x.reference,x.mobile,x.email].filter(Boolean).map(esc).join(' · ')}</div>
    ${comboIn('ra_q','Search donor by name, mobile, email or reference…',RTA.q,'RTA.q=this.value;raList()','RTA.all=!RTA.all;raList()',RTA.all,'if(!RTA.all){RTA.all=true;raList()}')}
    <div id="ra_res" class="ctres"></div>
    <div class="muted" style="font-size:12px;margin-top:8px">Click a donor to choose which sabha(s) it pays (oldest first is filled in), or “New sponsorship” if they sponsored a sabha that isn’t recorded yet. The donor list is shared by every mandir.</div>`,
    `<button class="btn ghost" style="margin-right:auto" title="New donor and new sponsorship, filled in from this receipt" onclick="zsCounterFromReceipt(RTA.id)">New donor &amp; sponsorship</button><button class="btn ghost" data-close>Cancel</button>`,'',true);
  raList();
}
let RTA={all:false};
function raList(){
  const q=RTA.q.trim(), r=el('ra_res'); if(!r) return; comboArrow('ra_q',RTA.all);
  if(!q&&!RTA.all){ r.innerHTML=comboHint(Object.keys(S.zsDonors).length)+'</div>'; return; }
  const hits=donorFind(q).slice(0,400);
  r.innerHTML=hits.map(d=>{const owe=sum(zsPayOutstanding(d.id),zsOut); return `<div class="row" style="gap:6px;align-items:stretch"><button type="button" class="ctrow" style="flex:1" onclick="rtApply('${d.id}')" title="Put this payment on their sabha(s)"><b>${esc(d.full_name)} <span class="muted" style="font-weight:400">${esc(d.ref||'')}</span></b><span>${[d.mobile,d.email].filter(Boolean).map(esc).join(' · ')} · ${owe?fmtMoney2(owe)+' owing':'nothing owing'}</span></button>
      <button type="button" class="btn ghost sm" style="align-self:center" title="Add a new sabha sponsorship for this donor, paid by this receipt" onclick="zsCounterFromReceipt(RTA.id,'${d.id}')">New sponsorship</button></div>`;}).join('')
    ||`<div class="muted" style="padding:6px 2px;font-size:13px">No donor found.</div>`;
}
async function rtApply(did){ closeModal(true); rtSplit(RTA.id,did); }
/* choose how a receipt is split across the donor's sabhas (oldest first is filled in) */
function rtSplit(rid,did){
  const x=RT.rows.find(r=>r.id===rid), d=zsDonor(did), cur=new Map(); (x.applied||[]).filter(a=>!a.adhoc).forEach(a=>cur.set(a.commitment_id,(cur.get(a.commitment_id)||0)+(+a.amount)));
  const L=S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&!c.adhoc_receipt&&hasFunc('accounts',c.centre_id)&&(zsOut(c)>0.004||cur.has(c.id))).sort((a,b)=>zsEff(a).localeCompare(zsEff(b)));
  let left=+x.amount; const def=new Map(); if(cur.size) cur.forEach((v,k)=>def.set(k,v)); else L.forEach(c=>{const p=Math.min(zsOut(c),left); if(p>0.004){def.set(c.id,p); left-=p;}});
  RTS_={rid,did,amt:+x.amount};
  modal(x.status==='applied'?'Change split':'Apply payment',`${d.full_name} · ${fmtMoney2(x.amount)}${x.paid_on?' · '+fmtDateS(x.paid_on):''}`,`
    ${L.length?`<div class="twrap"><table><thead><tr><th>Sabha / sevā</th><th class="right">Due</th><th class="right">From this receipt</th></tr></thead><tbody>${L.map(c=>`<tr><td>${zsWhen(c)} · ${esc(zsSabha(c.sabha_id).title)} <span class="muted">· ${esc(centreName(c.centre_id))}</span></td>
      <td class="right">${fmtMoney2(zsOut(c)+(cur.get(c.id)||0)+(cur.has(c.id)?(+zsFin(c).short_waived||0):0))}</td><td class="right"><input class="rs_a" data-id="${c.id}" type="number" min="0" step="0.01" style="width:100px;text-align:right" value="${def.get(c.id)?(+def.get(c.id)).toFixed(2):''}" placeholder="0.00" oninput="rtSplitTot()"></td></tr>`).join('')}</tbody></table></div>`
      :'<div class="muted">This donor has nothing outstanding. The whole receipt is recorded as a Sabha Sponsorship ad-hoc amount — or add the sponsorship it is for first (Add sponsor in the sabha), then come back to Change split.</div>'}
    <div id="rs_t" style="margin-top:8px;font-size:13px"></div>`,
    `<button class="btn ghost" onclick="closeModal(true)">Cancel</button><button class="btn" onclick="rtSplitSave()">Save</button>`,'wide',true);
  rtSplitTot();
}
let RTS_={};
function rtSplitTot(){ const t=[...document.querySelectorAll('.rs_a')].reduce((a,i)=>a+(+i.value||0),0), left=Math.round((RTS_.amt-t)*100)/100;
  el('rs_t').innerHTML=left<-0.004?`<span style="color:var(--bad)">That is ${fmtMoney2(-left)} more than the receipt.</span>`:`Allocated ${fmtMoney2(t)} of ${fmtMoney2(RTS_.amt)}${left>0.004?` · <b>${fmtMoney2(left)}</b> becomes a Sabha Sponsorship ad-hoc amount`:''}`; }
async function rtSplitSave(){
  const alloc=[...document.querySelectorAll('.rs_a')].map(i=>({commitment_id:i.dataset.id,amount:Math.round((+i.value||0)*100)/100})).filter(a=>a.amount>0);
  const x=RT.rows.find(r=>r.id===RTS_.rid);
  const {error}=x.status==='applied'?await sb.rpc('rts_allocate',{p_row:RTS_.rid,p_alloc:alloc}):await sb.rpc('rts_assign',{p_row:RTS_.rid,p_donor:RTS_.did,p_alloc:alloc});
  if(error){toast(error.message);return;}
  closeModal(true); await Promise.all([rtLoad(),reloadZholi()]); renderView(); toast('Payment applied','ok');
}
async function rtUndo(id){
  if(!confirm('Take this receipt off the sevā it paid and send it back to “To review”?')) return;
  const {error}=await sb.rpc('rts_unapply',{p_row:id,p_status:'unmatched',p_note:'Undone by '+((S.profile&&S.profile.full_name)||S.me.email)+' on '+todayISO()});
  if(error){toast(error.message);return;} await Promise.all([rtLoad(),reloadZholi()]); renderView(); toast('Receipt sent back to review','ok');
}
const rtWhen = t => t?new Date(t).toLocaleString('en-NZ',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}):'';
async function rtPurpose(p,on){
  const {data:r,error}=await sb.rpc('rts_set_purpose',{p_purpose:p,p_visible:on}); if(error){toast(error.message);renderView();return;}
  await Promise.all([rtLoad(),reloadZholi()]); renderView();
  toast(`${p||'(no purpose)'} ${on?'shown':'hidden'}${r&&r.receipts?` · ${r.receipts} receipt${r.receipts>1?'s':''} ${on?'checked against donors':'set aside'}`:''}`,'ok');
}
async function rtAddPurposes(){
  const L=[...new Set((el('rt_np').value||'').split(/\n/).map(x=>x.trim()).filter(Boolean))]; if(!L.length) return;
  for(const p of L){ const {error}=await sb.rpc('rts_set_purpose',{p_purpose:p,p_visible:true}); if(error){toast(error.message);return;} }
  await Promise.all([rtLoad(),reloadZholi()]); renderView(); toast(`${L.length} purpose${L.length>1?'s':''} added and shown`,'ok');
}
async function rtMap(loc,cid,mid){
  const {data:n,error}=await sb.rpc('rts_map_location',{p_location:loc,p_centre:cid?+cid:null,p_mandal:mid||null}); if(error){toast(error.message);return;}
  await rtLoad(); renderView(); toast(`${loc} → ${cid?centreName(+cid):'not mapped'}${n?' · '+n+' receipt'+(n>1?'s':'')+' updated':''}`,'ok');
}
async function rtAddLoc(){ const v=(el('rt_nl').value||'').trim(); if(!v) return; const {error}=await sb.from('rts_locations').insert({location:v}); if(error){toast(error.message);return;} await rtLoad(); renderView(); }
async function rtIgnore(id){
  const n=prompt('Why ignore this payment? (e.g. not a Jholi Seva payment)'); if(n===null) return;
  const {error}=await sb.rpc('rts_ignore',{p_row:id,p_note:n.trim()||null}); if(error){toast(error.message);return;}
  await rtLoad(); renderView();
}
function rtCSV(){
  const out=[['Paid on','Amount','Name (sheet)','Reference','Mobile','Email','Status','Donor','Donor ref','Matched by','Applied','Credit','Note']];
  RT.rows.forEach(x=>{const d=x.donor_id?zsDonor(x.donor_id):{}; out.push([x.paid_on,x.amount,x.payer_name,x.reference,x.mobile,x.email,x.status,d.full_name||'',d.ref||'',x.matched_by||'',sum(x.applied||[],a=>+a.amount),x.unallocated,x.note||'']);});
  dl(`jholi-payment-collection-${todayISO()}.csv`,csv(out));
}

/* ---- NZ system log: every call NZ system made to the portal API, plus the sheet sync runs ---- */
let RL={kind:'',problems:false,rows:null,runs:null};
const RL_KIND={connection_test:'Connection test',receipts:'Receipts',donors:'Donors',donors_and_receipts:'Donors and receipts',unauthorised:'Refused — wrong key',bad_request:'Refused — bad request',error:'Server error',donor_pull:'Donor pull (portal ← NZ system)',other:'Other'};
async function vRtsLog(v){
  v.innerHTML='<h1>Received from NZ system</h1><div class="muted">Loading…</div>';
  const [a,b]=await Promise.all([sb.from('rts_api_log').select('*').order('called_at',{ascending:false}).limit(300),
                                 sb.from('rts_runs').select('*').order('ran_at',{ascending:false}).limit(50)]);
  if(route()!=='rts-log') return;
  if(a.error){ v.innerHTML='<h1>Received from NZ system</h1><div class="card muted">The NZ system log isn’t set up yet (run 41_rts_log.sql).</div>'; return; }
  RL.rows=a.data||[]; RL.runs=b.data||[];
  const L=RL.rows.filter(r=>(!RL.kind||r.kind===RL.kind)&&(!RL.problems||!r.ok||(r.problems||[]).length));
  const last=RL.rows[0], bad7=RL.rows.filter(r=>!r.ok&&Date.now()-new Date(r.called_at)<7*864e5).length;
  const S2=r=>r.summary||{};
  v.innerHTML=`<h1>Received from NZ system</h1><div class="pagesub">Every call NZ system makes to the portal: what was sent, what happened to each donor and receipt, and the reason for anything refused.</div>
   <div class="tiles"><div class="tile"><div class="lab">Last call from NZ system</div><div class="big" style="font-size:20px">${last?new Date(last.called_at).toLocaleString('en-NZ',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'—'}</div><div class="foot">${last?esc(RL_KIND[last.kind]||last.kind)+' · HTTP '+last.http_status:'No calls yet'}</div></div>
     <div class="tile"><div class="lab">Calls with problems (7 days)</div><div class="big">${bad7}</div><div class="foot">refused calls or rejected items</div></div>
     <div class="tile"><div class="lab">Receipts received (latest 300 calls)</div><div class="big">${sum(RL.rows,r=>r.receipts_in||0)}</div><div class="foot">${sum(RL.rows,r=>S2(r).applied||0)} applied · ${sum(RL.rows,r=>S2(r).needs_review||0)} to review</div></div>
     <div class="tile"><div class="lab">Donors received</div><div class="big">${sum(RL.rows,r=>r.donors_in||0)}</div><div class="foot">${sum(RL.rows,r=>S2(r).donors_created||0)} new · ${sum(RL.rows,r=>S2(r).donors_updated||0)} updated</div></div></div>
   <div class="card"><div class="row"><select style="width:220px" onchange="RL.kind=this.value;renderView()">${opts(Object.entries(RL_KIND),RL.kind,'All calls')}</select>
     <label style="margin:0;display:flex;gap:7px;align-items:center;font-weight:500"><input type="checkbox" ${RL.problems?'checked':''} onchange="RL.problems=this.checked;renderView()"> Only calls with problems</label></div></div>
   <div class="card"><div class="twrap"><table><thead><tr><th>When</th><th>Call</th><th>Result</th><th class="right">Receipts</th><th class="right">Applied</th><th class="right">To review</th><th class="right">Donors</th><th>Problems / reason</th></tr></thead><tbody>
     ${L.map(r=>{const p=r.problems||[]; return `<tr class="click" onclick="rtsLogOpen('${r.id}')"><td>${new Date(r.called_at).toLocaleString('en-NZ',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit'})}</td>
       <td>${esc(RL_KIND[r.kind]||r.kind)}</td><td>${r.http_status>=400?`<span class="pill p-bad">HTTP ${r.http_status}</span>`:p.some(x=>['rejected','error'].includes(x.status))?'<span class="pill p-warn">Partly refused</span>':'<span class="pill p-good">OK</span>'}</td>
       <td class="right">${r.receipts_in||'—'}</td><td class="right">${S2(r).applied??'—'}</td><td class="right">${S2(r).needs_review||'—'}</td><td class="right">${r.donors_in||'—'}</td>
       <td class="wrap" style="max-width:340px;white-space:normal">${esc(r.message||'')}${p.length?`${r.message?'<br>':''}<span class="muted">${p.length} item${p.length>1?'s':''}: ${esc(p.slice(0,2).map(x=>(x.id||'?')+' — '+(x.reason||x.status)).join('; '))}${p.length>2?'…':''}</span>`:''}${!r.message&&!p.length?'<span class="muted">—</span>':''}</td></tr>`;}).join('')||'<tr><td colspan="8" class="center muted" style="padding:24px">No calls from NZ system yet.</td></tr>'}
   </tbody></table></div></div>
   <div class="card"><h2>Sheet sync runs</h2><div class="twrap"><table><thead><tr><th>When</th><th>How</th><th class="right">Rows read</th><th class="right">New</th><th class="right">Applied</th><th class="right">To review</th><th>Error</th></tr></thead><tbody>
     ${RL.runs.map(r=>`<tr><td>${new Date(r.ran_at).toLocaleString('en-NZ',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</td><td>${esc({api:'NZ system API',schedule:'Scheduled sync',manual:'Sync now',upload:'File upload'}[r.trigger]||r.trigger||'')}</td><td class="right">${r.rows_read??'—'}</td><td class="right">${r.rows_new??'—'}</td><td class="right">${r.applied??'—'}</td><td class="right">${r.unmatched??'—'}</td><td class="wrap">${r.error?`<span style="color:#B42318">${esc(r.error)}</span>`:'<span class="muted">—</span>'}</td></tr>`).join('')||'<tr><td colspan="7" class="center muted">No sync runs yet.</td></tr>'}
   </tbody></table></div></div>`;
}
function rtsLogOpen(id){
  const r=(RL.rows||[]).find(x=>x.id===id); if(!r) return; const p=r.problems||[], sm=r.summary||{}, res=r.results||{};
  modal('NZ system call — '+(RL_KIND[r.kind]||r.kind), new Date(r.called_at).toLocaleString('en-NZ'),`
    <div class="row" style="gap:24px;margin-bottom:10px"><div><span class="muted">Result</span><br><b>HTTP ${r.http_status}${r.ok?' · OK':''}</b></div><div><span class="muted">Took</span><br><b>${r.duration_ms??'—'} ms</b></div>
      <div><span class="muted">From</span><br><b>${esc(r.source_ip||'—')}</b></div><div><span class="muted">Receipts / donors sent</span><br><b>${r.receipts_in||0} / ${r.donors_in||0}</b></div></div>
    ${r.message?`<div class="note" style="margin-bottom:12px">${esc(r.message)}</div>`:''}
    ${r.summary?`<div class="row" style="gap:18px;font-size:13px;margin-bottom:6px">${[['New receipts',sm.new],['Applied',sm.applied],['To review',sm.needs_review],['Duplicates',sm.duplicates],['Refused',sm.rejected],['Donors added',sm.donors_created],['Donors updated',sm.donors_updated]].map(([l,n])=>`<span>${l}: <b>${n??0}</b></span>`).join('')}</div>`:''}
    <div class="sect">Problems (${p.length})</div>
    ${p.length?`<div class="twrap"><table><thead><tr><th>Type</th><th>NZ system id</th><th>Status</th><th>Reason</th></tr></thead><tbody>${p.map(x=>`<tr><td>${x.type==='donor'?'Donor':'Receipt'}</td><td>${esc(x.id||'—')}</td><td>${esc(x.status)}</td><td class="wrap">${esc(x.reason||'')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="muted" style="font-size:13px">None.</div>'}
    ${(res.receipts||[]).length?`<div class="sect">Every receipt</div><div class="twrap" style="max-height:260px"><table><thead><tr><th>Receipt</th><th>Status</th><th>Matched by</th><th>Donor</th><th class="right">Sevā paid</th><th class="right">Credit</th></tr></thead><tbody>${res.receipts.map(x=>`<tr><td>${esc(x.receipt_id||'—')}</td><td>${esc(x.status)}</td><td>${esc(x.matched_by||'—')}</td><td>${esc([x.donor_ref,x.donor_name].filter(Boolean).join(' · ')||'—')}</td><td class="right">${x.sevas_paid??'—'}</td><td class="right">${x.credit?fmtMoney2(x.credit):'—'}</td></tr>`).join('')}</tbody></table></div>`:''}
    ${(res.donors||[]).length?`<div class="sect">Every donor</div><div class="twrap" style="max-height:220px"><table><thead><tr><th>NZ system donor id</th><th>Status</th><th>Matched by</th><th>Portal ref</th></tr></thead><tbody>${res.donors.map(x=>`<tr><td>${esc(x.donor_id||'—')}</td><td>${esc(x.status)}</td><td>${esc(x.matched_by||'—')}</td><td>${esc(x.donor_ref||'—')}</td></tr>`).join('')}</tbody></table></div>`:''}
    ${r.payload?`<div class="sect">What NZ system sent</div><pre style="max-height:260px;overflow:auto;background:#FAF9FB;border:1px solid #ECE8EF;border-radius:10px;padding:10px;font-size:12px;white-space:pre-wrap">${esc(JSON.stringify(r.payload,null,2).slice(0,20000))}</pre>`:''}`,
    `<button class="btn ghost" data-close>Close</button>`,'wide');
}


/* tiles on Payment allocation open the receipts behind the number */
function rtTile(show,when){ RT.show=show; RT.when=when; RT.q=''; renderView(); setTimeout(()=>{ const t=document.querySelector('#view .twrap'); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); },60); }

const rtAdhocAmt = x => sum((x.applied||[]).filter(a=>a.adhoc),a=>+a.amount||0);

/* a receipt waiting for review: the right next step first.
   Donor found with sevā owing → green "Apply to donor". Donor found, nothing owing → blue "New sponsorship". */
const rtOwing = did => S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&!c.adhoc_receipt&&hasFunc('accounts',c.centre_id)&&+zsFin(c).collected_amount<+zsFin(c).amount);
function rtReviewBtns(x,small){
  const sm=small?' sm':'', close=small?'':'closeModal();', owing=x.donor_id?rtOwing(x.donor_id).length:0;
  const apply=`<button class="btn${sm} btn-donor" title="Donor found — choose which of their sabha(s) it pays" onclick="${close}rtSplit('${x.id}','${x.donor_id}')">Apply to donor</button>`;
  const newSp=primary=>`<button class="btn${sm} ${primary?'btn-newsp':'ghost'}" title="Record the sevā this receipt is for (e.g. sponsored at the counter) — the receipt pays it" onclick="${close}zsCounterFromReceipt('${x.id}')">New sponsorship</button>`;
  const other=`<button class="btn${sm} ghost" onclick="${close}rtAssign('${x.id}')">${x.donor_id?'Other donor':'Assign donor'}</button>`;
  if(x.donor_id&&owing) return `${apply} ${newSp(false)} ${other}`;
  if(x.donor_id) return `${newSp(true)} ${other}`;
  return `<button class="btn${sm}" onclick="${close}rtAssign('${x.id}')">Assign donor</button> ${newSp(false)}`;
}
