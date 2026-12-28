/* Sponsorship Reporting Portal — js/banners.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   BANNERS  (Canva)
   ======================================================================= */
let CANVA_STATUS={connected:false};
function connectCanva(){ const ret=encodeURIComponent(location.origin+location.pathname); location.href = FN+'/canva-callback?start=1&return='+ret; }
function vArtwork(v){
  v.innerHTML=`<h1>Banners</h1>
   
   <div class="card" id="canvaBar">Checking Canva connection…</div>
   <div class="card"><div class="row">
     <select id="afProg" onchange="renderArtTable()" style="width:160px">${progOpts('')}</select>
     <select id="afStatus" onchange="renderArtTable()" style="width:190px"><option value="">All sponsors</option><option value="todo">No banner yet</option><option value="proof">Proof sent</option><option value="done">Approved / printed</option></select>
     <input id="afq" placeholder="Search business…" oninput="renderArtTable()" style="width:220px">
   </div></div>
   <div class="twrap"><table id="artTable"></table></div>`;
  renderArtTable(); refreshCanvaBar();
}
async function refreshCanvaBar(){
  const bar=el('canvaBar'); if(!bar)return;
  try{ const {data}=await sb.rpc('canva_status'); CANVA_STATUS=data||{connected:false}; } catch(e){ CANVA_STATUS={connected:false}; }
  if(!el('canvaBar')) return;
  if(CANVA_STATUS.connected){
    const when=CANVA_STATUS.connected_at?new Date(CANVA_STATUS.connected_at).toLocaleDateString():'';
    bar.innerHTML=`<div class="row" style="justify-content:space-between;align-items:center"><div><span class="pill p-good">✔ Canva connected</span> <span class="muted" style="font-size:12px">${when?'since '+when:''}</span></div>
      ${isSuper()?`<button class="btn ghost sm" onclick="connectCanva()">Reconnect</button>`:''}</div>`;
  }else{
    bar.innerHTML=`<div class="row" style="justify-content:space-between;align-items:center"><div><span class="pill p-warn">Canva not connected</span>
        <span class="muted" style="font-size:12px">${isSuper()?'Connect the BAPS Canva account once to switch on banner creation.':'Ask a super admin to connect Canva first.'}</span></div>
      ${isSuper()?`<button class="btn" onclick="connectCanva()">Connect Canva</button>`:''}</div>`;
  }
}
function renderArtTable(){
  const showCentre=visibleCentres().length>1;
  const q=(el('afq')?.value||'').toLowerCase(); const f=el('afStatus')?.value||''; const pg=el('afProg')?.value||'';
  const rows=S.sponsors.filter(s=>{
    if(pg && s.program!==pg) return false;
    if(q && !s.business_name.toLowerCase().includes(q))return false;
    const st=s.artwork_status;
    if(f==='todo' && ['approved','printed','proof_sent'].includes(st))return false;
    if(f==='proof'&& st!=='proof_sent')return false;
    if(f==='done' && !['approved','printed'].includes(st))return false;
    return true;
  }).sort((a,b)=>a.business_name.localeCompare(b.business_name));
  el('artTable').innerHTML=`<thead><tr><th>Business</th>${showCentre?'<th>Centre</th>':''}<th>Program</th><th>Tier</th><th>Artwork</th><th class="right">Banner</th></tr></thead>
   <tbody>${rows.map(s=>{
     const a=artForSponsor(s.id); const link=a&&a.canva_edit_url;
     const can=spFull(s.centre_id)||hasFunc('graphic',s.centre_id);
     const actions=(link?`<a class="btn ghost sm" href="${link}" target="_blank" rel="noopener">Open in Canva</a> `:'')+
       (can?`<button class="btn sm" onclick="designInCanva('${s.id}',this)">${link?'Recreate':'Design in Canva'}</button>`:'')+
       (s.email&&canSendClient('sponsorship','artwork_proof',s.centre_id)?` <button class="btn ghost sm" onclick="spProofEmail('${s.id}')">Email proof</button>`:'');
     return `<tr><td><b>${esc(s.business_name)}</b></td>${showCentre?`<td>${centreName(s.centre_id)}</td>`:''}
       <td><span class="tag">${PROG[s.program]||s.program}</span></td><td>${esc(s.tier)||'<span class=muted>—</span>'}</td>
       <td>${statusPill(s.artwork_status,ARTMAP)}</td><td class="right">${actions}</td></tr>`;}).join('')||'<tr><td colspan=6 class="center muted" style="padding:24px">No sponsors.</td></tr>'}</tbody>`;
}
async function designInCanva(sid,btn){
  if(!CANVA_STATUS.connected){ toast('Connect Canva first (button above).'); return; }
  const old=btn?btn.textContent:''; if(btn){btn.disabled=true;btn.textContent='Creating…';}
  try{
    const {data:{session}}=await sb.auth.getSession();
    if(!session){ toast('Session expired — please sign in again'); return; }
    const res=await fetch(FN+'/canva-autofill',{method:'POST',
      headers:{'Authorization':'Bearer '+session.access_token,'Content-Type':'application/json'},
      body:JSON.stringify({sponsor_id:sid,brand_template_id:CANVA_BRAND_TEMPLATE_ID})});
    const out=await res.json().catch(()=>({}));
    if(!res.ok||out.error){
      const e=out.error||('HTTP '+res.status);
      if(e==='NOT_CONNECTED'||e==='RECONNECT_NEEDED'){ toast(isSuper()?'Canva needs to be connected again — click Connect Canva at the top of Banners, sign in to the BAPS Canva account and approve.':'Canva needs to be reconnected by a super admin.'); refreshCanvaBar(); }
      else if(e==='REFRESH_FAILED') toast('Canva didn’t respond — try again in a minute. If it keeps happening, a super admin should click Reconnect on Banners.');
      else if(e==='NO_TEMPLATE') toast('No banner template set yet. Add CANVA_BRAND_TEMPLATE_ID in Supabase secrets.');
      else if(e==='AUTOFILL_FAILED') toast('Canva rejected the autofill — check the template data fields.');
      else toast('Canva error: '+e);
      return;
    }
    await reloadArtworks(); await reloadSponsors(); renderView();
    window.open(out.edit_url,'_blank','noopener');
    toast('Banner created — opening in Canva ✨');
  }catch(err){ toast('Network error: '+(err.message||err)); }
  finally{ if(btn){btn.disabled=false;btn.textContent=old;} }
}
function handleCanvaReturn(){
  const h=location.hash||'';
  if(h.indexOf('canva=connected')>=0){ toast('Canva connected ✔'); history.replaceState(null,'','#artwork'); }
  else if(h.indexOf('canva=error')>=0){ toast('Canva connection failed — please try again'); history.replaceState(null,'','#artwork'); }
}

