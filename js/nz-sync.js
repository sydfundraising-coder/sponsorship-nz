/* Sponsorship Reporting Portal — js/nz-sync.js · New Zealand only.
   "Sent to NZ system": the queue of commitments and new donors going to the NZ receipting system,
   what happened to each, and (Super Admin) the on/off switch and the one-time copy from the Australian portal. */
let NP={rows:null,on:false,show:'',q:'',err:null,limit:200};
const NP_ST={queued:['Waiting to send','p-blue'],waiting_id:['Waiting for NZ donor ID','p-warn'],sent:['Sent','p-good'],failed:['Failed','p-bad'],skipped:['Not needed','p-mut']};
const npName=()=>(window.PORTAL||{}).RECEIPT_SYSTEM||'the NZ system';
const npWhen=t=>t?new Date(t).toLocaleString('en-NZ',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'—';
async function npLoad(){
  const cols='id,kind,entity_id,centre_id,label,status,revision,attempts,next_try_at,external_id,http_status,last_error,deleted,sent_at,created_at,updated_at';
  const rows=[]; let err=null;
  for(let i=0;;i+=1000){ const {data,error}=await sb.from('nz_push').select(cols).order('updated_at',{ascending:false}).order('id').range(i,i+999);
    if(error){ err=error.message; break; } rows.push(...data); if(data.length<1000) break; }
  const s=await sb.from('app_settings').select('value').eq('key','nz_push').maybeSingle();
  NP.rows=rows; NP.err=err; NP.on=s.data?.value==='on';
}
async function vNzSync(v,again){
  if(!again){ if(!NP.rows) v.innerHTML=`<h1>Sent to ${esc(npName())}</h1><div class="muted">Loading…</div>`; await npLoad(); }
  if(route()!=='nz-sync') return;
  if(NP.err){ v.innerHTML=`<h1>Sent to ${esc(npName())}</h1><div class="card muted">This page could not load: ${esc(NP.err)}</div>`; return; }
  const n=s=>NP.rows.filter(r=>r.status===s).length, q=NP.q.trim().toLowerCase();
  const L=NP.rows.filter(r=>(!NP.show||r.status===NP.show)&&(!q||(r.label||'').toLowerCase().includes(q)||(r.external_id||'').toLowerCase().includes(q)));
  const tile=(s,foot)=>`<button type="button" class="tile" style="text-align:left;cursor:pointer;font:inherit" onclick="NP.show='${NP.show===s?'':s}';vNzSync(el('view'),true)"><div class="lab">${NP_ST[s][0]}</div><div class="big">${n(s)}</div><div class="foot">${foot}</div></button>`;
  v.innerHTML=`<h1>Sent to ${esc(npName())}</h1>
   <div class="pagesub">Every Jholi Seva commitment, change and cancellation goes to ${esc(npName())}. A donor who has no NZ donor ID is sent first, then their commitments.</div>
   ${NP.on?'':`<div class="note" style="margin-bottom:12px"><b>Sending is off.</b> Commitments are collected here and will go when the Super Admin switches it on.</div>`}
   <div class="tiles">${tile('queued','go within 5 minutes')}${tile('waiting_id','sent as a new donor')}${tile('failed','need someone to look')}${tile('sent','accepted')}</div>
   ${isSuper()?`<div class="card"><div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap">
      <div><b>Send to ${esc(npName())}</b><div class="muted" style="font-size:13px;max-width:620px">Switch on once ${esc(npName())}'s address and key are saved in Supabase and a test has worked.</div></div>
      <span class="seg" style="display:inline-flex"><button type="button" class="${NP.on?'on':''}" onclick="${NP.on?'':'npSwitch(true)'}">On</button><button type="button" class="${NP.on?'':'on'}" onclick="${NP.on?'npSwitch(false)':''}">Off</button></span></div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn sm" id="np_go" ${NP.on?'':'disabled'} onclick="npSendNow()">Send now</button>
        <button class="btn ghost sm" onclick="npQueueYear()">Add existing commitments…</button><button class="btn ghost sm" onclick="npCopyOpen()">Copy data from the Australian portal…</button></div></div>`:''}
   <div class="card"><div class="row" style="gap:10px;flex-wrap:wrap"><select style="width:220px" aria-label="Status" onchange="NP.show=this.value;vNzSync(el('view'),true)">${opts(Object.entries(NP_ST).map(([k,x])=>[k,x[0]]),NP.show,'All')}</select>
     <input style="max-width:280px" placeholder="Donor, reference or sevā" aria-label="Search" value="${esc(NP.q)}" onchange="NP.q=this.value;vNzSync(el('view'),true)"></div></div>
   <div class="card"><div class="twrap"><table><thead><tr><th>Changed</th><th>What</th><th>Mandir</th><th>Status</th><th>NZ ID</th><th>Reason</th><th></th></tr></thead><tbody>
     ${L.slice(0,NP.limit).map(r=>{const st=NP_ST[r.status]; return `<tr><td>${npWhen(r.updated_at)}</td><td class="wrap" style="white-space:normal"><b>${r.kind==='donor'?'New donor':r.deleted?'Removed commitment':'Commitment'}</b><div class="muted" style="font-size:12.5px">${esc(r.label||'')}</div></td>
       <td>${esc(centreName(r.centre_id)||'—')}</td><td><span class="pill ${st[1]}">${st[0]}</span>${r.sent_at?`<div class="muted" style="font-size:11.5px">sent ${npWhen(r.sent_at)}</div>`:''}</td><td>${esc(r.external_id||'—')}</td>
       <td class="wrap" style="white-space:normal;max-width:320px">${r.last_error?esc(r.last_error)+(r.status==='queued'?` <span class="muted">Next try ${npWhen(r.next_try_at)}.</span>`:''):'<span class="muted">—</span>'}</td>
       <td style="white-space:nowrap"><button class="btn ghost sm" onclick="npOpen('${r.id}')">Details</button>${r.status==='failed'||r.last_error?` <button class="btn sm" onclick="npRetry('${r.id}')">Try again</button>`:''}</td></tr>`;}).join('')||`<tr><td colspan="7" class="center muted" style="padding:24px">${NP.rows.length?'Nothing matches.':'Nothing here yet. New commitments appear here by themselves.'}</td></tr>`}
   </tbody></table></div>${L.length>NP.limit?`<div class="center" style="padding:10px"><button class="btn ghost sm" onclick="NP.limit+=200;vNzSync(el('view'),true)">Show more (${L.length-NP.limit})</button></div>`:''}</div>`;
}
async function npOpen(id){
  const r=NP.rows.find(x=>x.id===id); if(!r) return;
  const {data,error}=await sb.from('nz_push_log').select('*').eq('push_id',id).order('at',{ascending:false}).limit(20);
  if(error){ toast(error.message,'err'); return; }
  modal(r.kind==='donor'?'New donor':'Commitment',r.label||'',`
    <div class="row" style="gap:10px;margin-bottom:10px"><span class="pill ${NP_ST[r.status][1]}">${NP_ST[r.status][0]}</span>${r.external_id?`<span class="muted">NZ ID ${esc(r.external_id)}</span>`:''}</div>
    ${(data||[]).map(l=>`<div class="sect">${npWhen(l.at)} · ${l.ok?'Accepted':'Not accepted'}${l.http_status?' · HTTP '+l.http_status:''}</div>
      ${l.error?`<div class="note" style="margin-bottom:8px">${esc(l.error)}</div>`:''}
      <details><summary class="linkish" style="cursor:pointer">What was sent and the reply</summary><pre style="max-height:240px;overflow:auto;background:#FAF9FB;border:1px solid #ECE8EF;border-radius:10px;padding:10px;font-size:12px;white-space:pre-wrap">${esc(JSON.stringify(l.payload,null,2))}\n\nReply:\n${esc(l.response||'(empty)')}</pre></details>`).join('')||'<div class="muted">Not sent yet.</div>'}`,
    `${r.status!=='sent'&&r.status!=='skipped'?`<button class="btn" onclick="npRetry('${r.id}')">Try again</button>`:''}<button class="btn ghost" data-close>Close</button>`,'wide');
}
async function npRetry(id){ const {error}=await sb.rpc('nz_push_retry',{p_id:id}); if(error){ toast(error.message,'err'); return; }
  closeModal(); toast(NP.on?'It will be sent again within 5 minutes':'It will be sent when sending is on','ok'); vNzSync(el('view')); }
async function npSwitch(on){
  if(on&&!confirm(`Start sending to ${npName()}? ${NP.rows.filter(r=>r.status==='queued').length} waiting item(s) will go now, then every new commitment.`)) return;
  const {error}=await sb.rpc('nz_push_set',{p_on:on}); if(error){ toast(error.message,'err'); return; }
  toast(on?'Sending is on':'Sending is off','ok'); vNzSync(el('view'));
}
async function npCall(fn,body){ const {data,error}=await sb.functions.invoke(fn,{body}); if(!error&&data?.ok) return data;
  let m=data?.error; if(error){ try{ m=(await error.context.json()).error; }catch(_){ m=error.message; } } throw new Error(m||'It did not work. Please try again.'); }
async function npSendNow(){
  const b=el('np_go'); if(b){ b.disabled=true; b.textContent='Sending…'; }
  try{ const d=await npCall('nz-push',{}); toast(d.stopped?d.stopped:`${d.sent} accepted, ${d.failed} not accepted`,d.stopped||d.failed?'err':'ok'); }catch(e){ toast(e.message,'err'); }
  vNzSync(el('view'));
}
async function npQueueYear(){
  const y=prompt('Add every existing commitment of which year to the sending list? Do this once, after the data has been copied, and only if the NZ team wants them.',String(zsDefaultYear())); if(!y) return;
  if(!/^20\d\d$/.test(y.trim())){ toast('Enter a year, such as 2027','err'); return; }
  const {data,error}=await sb.rpc('nz_queue_year',{p_year:+y}); if(error){ toast(error.message,'err'); return; }
  toast(`${data} commitment(s) of ${y} on the list`,'ok'); vNzSync(el('view'));
}
/* ---- one-time copy from the Australian portal ---- */
function npCopyOpen(){
  modal('Copy data from the Australian portal','',`<p style="margin-top:0">Copies the New Zealand mandirs, sabhas, donors, commitments, payments recorded, contact log and staff access. Nothing changes in the Australian portal.</p>
    <p class="muted" style="font-size:13px">Donor IDs from the Australian receipting system are not copied, because NZ uses its own. Press Check first.</p><div id="npc_out"></div>
    <label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:500"><input type="checkbox" id="npc_rep"> Replace what is already here (clears all donors, sabhas and commitments in this portal first)</label>`,
    `<button class="btn ghost" data-close>Close</button><button class="btn ghost" id="npc_chk" onclick="npCopy(true)">Check</button><button class="btn" id="npc_go" disabled onclick="npCopy(false)">Copy now</button>`);
}
async function npCopy(dry){
  const rep=el('npc_rep').checked, out=el('npc_out');
  if(!dry&&rep&&!confirm('Clear all donors, sabhas and commitments in this New Zealand portal and copy them again?')) return;
  ['npc_chk','npc_go'].forEach(i=>el(i).disabled=true); out.innerHTML=`<div class="muted">${dry?'Checking':'Copying'}… this can take a minute.</div>`;
  const LB={centres:'Mandirs',sabhas:'Sabhas and sevā',donors:'Donors',commitments:'Commitments',pledged:'Pledged (NZD)',collected:'Collected (NZD)',contact_log:'Contact log entries',people:'Staff access'};
  try{ const d=await npCall('nz-import',{dry,replace:rep}), c=dry?d.found:d.copied;
    out.innerHTML=`<div class="sect">${dry?'Found in the Australian portal':'Copied'}</div><table><tbody>${Object.entries(LB).filter(([k])=>c[k]!=null).map(([k,l])=>`<tr><td>${l}</td><td class="right"><b>${Number(c[k]).toLocaleString('en-NZ')}</b></td></tr>`).join('')}</tbody></table>
      ${(d.notes||[]).map(x=>`<div class="note" style="margin-top:8px">${esc(x)}</div>`).join('')}`;
    if(!dry){ toast('Copied','ok'); await loadAll(); }
  }catch(e){ out.innerHTML=`<div class="note">${esc(e.message)}</div>`; dry=false; }
  if(el('npc_chk')) el('npc_chk').disabled=false; if(el('npc_go')) el('npc_go').disabled=!dry;
}
