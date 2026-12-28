/* Sponsorship Reporting Portal — js/events.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   SPONSORSHIP — DASHBOARD
   ======================================================================= */
let DFILTER={program:'',year:'',centre:''};
function spFilter(F){
  return S.sponsors.filter(s=>{
    if(F.program && s.program!==F.program) return false;
    if(F.year && String(s.season_year||2026)!==F.year) return false;
    if(F.centre && String(s.centre_id)!==F.centre) return false;
    return true;
  });
}
function dashApply(){ DFILTER={program:el('dProg')?.value||'',year:el('dYear')?.value||'',centre:el('dCentre')?.value||''}; destroyCharts(); vDashboard(el('view')); }
function dashClear(){ DFILTER={program:'',year:'',centre:''}; destroyCharts(); vDashboard(el('view')); }

function vDashboard(v){
  const all=spFilter(DFILTER);
  const K={}; PROGS.forEach(p=>K[p]=kpi(all.filter(s=>s.program===p)));
  const T=kpi(all);
  const centreOpts=opts(visibleCentres().map(c=>[c.id,c.name]),DFILTER.centre,'All centres');
  v.innerHTML=`
   <h1>Event Sponsorship summary</h1>
   <div class="pagesub">${unscoped()?'All centres':visibleCentres().map(c=>c.name).join(', ')||'No centre assigned'} · ${all.length} sponsors${DFILTER.year?' · '+DFILTER.year:''}</div>
   <div class="card"><div class="row">
       <select id="dProg" style="width:160px" onchange="dashApply()">${progOpts(DFILTER.program)}</select>
       <select id="dYear" style="width:130px" onchange="dashApply()">${opts(dashYears(),DFILTER.year,'All years')}</select>
       ${visibleCentres().length>1?`<select id="dCentre" style="width:170px" onchange="dashApply()">${centreOpts}</select>`:''}
       <button class="btn ghost sm" onclick="dashClear()">Clear</button>
   </div></div>
   <div class="tiles">
     <div class="tile"><div class="lab">Sponsors</div><div class="big">${T.n}</div><div class="foot">${PROGS.map(p=>K[p].n+' '+PROG[p].toLowerCase()).join(' · ')}</div></div>
     <div class="tile"><div class="lab">Secured</div><div class="big">${fmtMoney(T.secured)}</div><div class="foot">total pledged</div></div>
     <div class="tile"><div class="lab">Invoiced</div><div class="big">${T.invoiced}</div><div class="foot">${pct(T.invoiced,T.n)} of sponsors</div></div>
     <div class="tile"><div class="lab">Paid</div><div class="big">${T.paid}</div><div class="foot">${pct(T.paid,T.n)} of sponsors</div></div>
     <div class="tile"><div class="lab">Collected</div><div class="big">${fmtMoney(T.collected)}</div><div class="foot">${pct(T.collected,T.secured)} of secured</div></div>
     <div class="tile"><div class="lab">Artwork ready</div><div class="big">${T.art}</div><div class="foot">approved or printed</div></div>
   </div>
   <div class="grid2">
     <div class="card"><h2>Secured by centre ($)</h2><div class="chartbox"><canvas id="cBar"></canvas></div></div>
     <div class="card"><h2>Secured vs collected by centre ($)</h2><div class="chartbox"><canvas id="cSC"></canvas></div></div>
     <div class="card"><h2>Pipeline — sponsors to paid</h2><div class="chartbox"><canvas id="cFun"></canvas></div></div>
     <div class="card"><h2>Secured by program ($)</h2><div class="chartbox"><canvas id="cProg"></canvas></div></div>
     <div class="card"><h2>Payment status</h2><div class="chartbox"><canvas id="cPay"></canvas></div></div>
     <div class="card"><h2>Sponsors by tier</h2><div class="chartbox"><canvas id="cTier"></canvas></div></div>
   </div>
   <div class="card"><h2>By program</h2>
     <div class="twrap"><table><thead><tr><th>Program</th><th class="right">Sponsors</th><th class="right">Secured</th><th class="right">Invoiced</th><th class="right">Paid</th><th class="right">Collected</th></tr></thead>
     <tbody>${PROGS.map(p=>progRow(PROG[p],K[p])).join('')}
       <tr class="tot"><td>Total</td><td class="right">${T.n}</td><td class="right">${fmtMoney(T.secured)}</td><td class="right">${T.invoiced}</td><td class="right">${T.paid}</td><td class="right">${fmtMoney(T.collected)}</td></tr>
     </tbody></table></div></div>`;
  const centreList = DFILTER.centre ? visibleCentres().filter(c=>String(c.id)===DFILTER.centre) : visibleCentres();
  const secByC={}, colByC={};
  centreList.forEach(c=>{secByC[c.name]=0;colByC[c.name]=0;});
  all.forEach(s=>{const nm=centreName(s.centre_id); if(!(nm in secByC)) return;
    secByC[nm]+=(+s.amount||0); if(s.payment_status==='paid') colByC[nm]+=(+s.amount||0);});
  const ent=Object.keys(secByC).filter(nm=>secByC[nm]>0).sort((a,b)=>secByC[b]-secByC[a]);
  mkChart('cBar',{type:'bar',data:{labels:ent,datasets:[{data:ent.map(nm=>secByC[nm]),backgroundColor:'#6E8FB5',borderRadius:5}]},options:barOpts('$')});
  mkChart('cSC',{type:'bar',data:{labels:ent,datasets:[
      {label:'Secured',data:ent.map(nm=>secByC[nm]),backgroundColor:'#4A2C55',borderRadius:4},
      {label:'Collected',data:ent.map(nm=>colByC[nm]),backgroundColor:'#3E8E5E',borderRadius:4}]},options:barOpts('$',true)});
  mkChart('cFun',{type:'bar',data:{labels:['Sponsors','Invoiced','Paid'],datasets:[{data:[T.n,T.invoiced,T.paid],backgroundColor:['#4A2C55','#6E8FB5','#3E8E5E'],borderRadius:5}]},options:barOpts('')});
  mkChart('cProg',{type:'doughnut',data:{labels:PROGS.map(p=>PROG[p]),datasets:[{data:PROGS.map(p=>K[p].secured),backgroundColor:['#6E8FB5','#D9770F','#3E8E5E','#8E5BA8']}]},options:dnutOpts('$')});
  mkChart('cPay',{type:'doughnut',data:{labels:['Paid','Unpaid'],datasets:[{data:[T.paid,Math.max(0,T.n-T.paid)],backgroundColor:['#3E8E5E','#E2B04A']}]},options:dnutOpts('')});
  mkChart('cTier',{type:'bar',data:{labels:TIERS,datasets:TIER_PROGS.map((p,i)=>({label:PROG[p],
    data:TIERS.map(t=>all.filter(s=>s.program===p&&s.tier===t).length),backgroundColor:['#D9770F','#3E8E5E'][i],borderRadius:5}))},options:barOpts('',true)});
}
function progRow(name,k){return `<tr><td>${name}</td><td class="right">${k.n}</td><td class="right">${fmtMoney(k.secured)}</td><td class="right">${k.invoiced}</td><td class="right">${k.paid}</td><td class="right">${fmtMoney(k.collected)}</td></tr>`;}

/* =======================================================================
   SPONSORSHIP — SPONSORS
   ======================================================================= */
let FILTER={program:'',centre:'',tier:'',status:'',year:'',q:''};
/* ---- Sponsors: the people and businesses behind the sponsorships (one row each, not one per sponsorship) ---- */
let SPL={q:'',centre:'',prog:''};
const spKey = s => String(s.business_name||'').trim().toLowerCase().replace(/\s+/g,' ')+'|'+(s.centre_id||'');
function sponsorPeople(){
  const ok=new Set(visibleCentres().map(c=>c.id)), g={};
  (S.sponsors||[]).filter(s=>ok.has(s.centre_id)).forEach(s=>(g[spKey(s)]=g[spKey(s)]||[]).push(s));
  return Object.values(g).map(L=>{
    L.sort((a,b)=>(b.season_year||0)-(a.season_year||0)||String(b.updated_at||'').localeCompare(String(a.updated_at||'')));
    const last=L[0], pick=f=>(L.find(x=>x[f])||{})[f]||'';
    const byProg={}; L.forEach(x=>(byProg[x.program]=byProg[x.program]||new Set()).add(x.season_year||''));
    const progs=Object.entries(byProg).sort((a,b)=>b[1].size-a[1].size).map(([p,ys])=>({p,years:[...ys].filter(Boolean).sort()}));
    return {last,L,name:pick('contact_name'),company:last.business_name||'',mobile:pick('phone'),email:pick('email'),centre_id:last.centre_id,progs,
      years:[...new Set(L.map(x=>x.season_year).filter(Boolean))].sort(), total:sum(L,x=>x.amount)};
  });
}
function sponsorPeopleList(){
  const q=SPL.q.trim().toLowerCase();
  return sponsorPeople().filter(r=>(!SPL.centre||String(r.centre_id)===String(SPL.centre))&&(!SPL.prog||r.progs.some(x=>x.p===SPL.prog))
      &&(!q||[r.name,r.company,r.mobile,r.email].join(' ').toLowerCase().includes(q)))
    .sort((a,b)=>a.company.localeCompare(b.company));
}
const usually = r => r.progs.map(x=>`${PROG[x.p]||x.p}${x.years.length?' ('+x.years.join(', ')+')':''}`).join(' · ');
function vSponsorList(v){
  const cs=visibleCentres(), multi=cs.length>1, list=sponsorPeopleList();
  v.innerHTML=`<h1>Sponsors</h1>
   <div class="card"><div class="row" style="justify-content:space-between"><div class="row">
     ${multi?`<select style="width:170px" onchange="SPL.centre=this.value;renderView()">${opts(cs.map(c=>[c.id,c.name]),SPL.centre,'All centres')}</select>`:''}
     <select style="width:190px" onchange="SPL.prog=this.value;renderView()">${opts(Object.entries(PROG),SPL.prog,'All sponsorships')}</select>
     <input style="width:240px" placeholder="Search name, company, mobile…" value="${esc(SPL.q)}" oninput="SPL.q=this.value;clearTimeout(window._spq);window._spq=setTimeout(()=>{renderView();const i=document.querySelector('#view input[placeholder^=Search]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250)">
   </div><button class="btn ghost sm" onclick="sponsorListCSV()">Export CSV</button></div></div>
   <div class="twrap"><table><thead><tr><th>Name</th><th>Company</th><th>Mobile</th><th>Email</th>${multi?'<th>Centre</th>':''}<th>Usually sponsors</th><th class="right">Times</th></tr></thead>
   <tbody>${list.map(r=>`<tr class="click" onclick="editSponsor('${r.last.id}')" title="Open their latest sponsorship">
     <td><b>${esc(r.name||'—')}</b></td><td>${esc(r.company)}</td><td>${esc(r.mobile)}</td><td>${esc(r.email)}</td>${multi?`<td>${esc(centreName(r.centre_id))}</td>`:''}
     <td class="wrap" style="font-size:13px">${esc(usually(r))}</td><td class="right">${r.L.length}</td></tr>`).join('')
     ||`<tr><td colspan="7" class="center muted" style="padding:24px">No sponsors for this filter.</td></tr>`}</tbody></table></div>
   <p class="muted" style="font-size:12.5px">${list.length} sponsor${list.length===1?'':'s'}. Each sponsor appears once, however many sponsorships they've taken. Click a row to open their latest sponsorship.</p>`;
}
function sponsorListCSV(){
  dl('event-sponsors.csv',csv([['Name','Company','Mobile','Email','Centre','Usually sponsors','Years','Times sponsored'],
    ...sponsorPeopleList().map(r=>[r.name,r.company,r.mobile,r.email,centreName(r.centre_id),r.progs.map(x=>PROG[x.p]||x.p).join('; '),r.years.join('; '),r.L.length])]));
}
function vSponsors(v){
  v.innerHTML=`
   <h1>Sponsorships</h1>
   
   <div class="card">
     <div class="row" style="justify-content:space-between">
       <div class="row">
         <select id="fProg" style="width:150px" onchange="applyFilter()">${progOpts(FILTER.program)}</select>
         <select id="fYear" style="width:110px" onchange="applyFilter()">${opts(dashYears(),FILTER.year,'All years')}</select>
         ${visibleCentres().length>1?`<select id="fCentre" style="width:160px" onchange="applyFilter()">${opts(visibleCentres().map(c=>[c.id,c.name]),FILTER.centre,'All centres')}</select>`:''}
         <select id="fTier" style="width:120px" onchange="applyFilter()">${opts(TIERS,FILTER.tier,'All tiers')}</select>
         <select id="fStatus" style="width:180px" onchange="applyFilter()">${opts([['inv0','Not invoiced'],['inv1','Invoiced'],['pay0','Unpaid'],['pay1','Paid'],['thank0','Paid · not yet thanked'],['art0','Artwork pending']],FILTER.status,'Any status')}</select>
         <input id="fq" placeholder="Search business or contact…" style="width:200px" value="${esc(FILTER.q)}" oninput="applyFilter()">
         <button class="btn ghost sm" onclick="clearFilters()">Clear</button>
       </div>
       <div class="row">
         <button class="btn ghost" onclick="spEmailChooser()">Email…</button>
         ${spFullAny()?`<button class="btn" onclick="editSponsor(null)">+ Add sponsor</button>`:''}
       </div>
     </div>
   </div>
   <div class="muted" id="spCount" style="font-size:12px;margin:0 2px 8px"></div>
   <div class="twrap"><table id="spTable"></table></div>`;
  renderSponsorTable();
}
function applyFilter(){
  FILTER={program:el('fProg')?.value||'',year:el('fYear')?.value||'',centre:el('fCentre')?.value||'',tier:el('fTier')?.value||'',status:el('fStatus')?.value||'',q:(el('fq')?.value||'').toLowerCase()};
  renderSponsorTable();
}
function clearFilters(){ FILTER={program:'',centre:'',tier:'',status:'',year:'',q:''}; vSponsors(el('view')); }
function filtered(){
  return S.sponsors.filter(s=>{
    if(FILTER.program && s.program!==FILTER.program) return false;
    if(FILTER.year && String(s.season_year||2026)!==FILTER.year) return false;
    if(FILTER.centre && String(s.centre_id)!==FILTER.centre) return false;
    if(FILTER.tier && s.tier!==FILTER.tier) return false;
    if(FILTER.q){const h=(s.business_name+' '+(s.contact_name||'')).toLowerCase(); if(!h.includes(FILTER.q))return false;}
    const f=FILTER.status;
    if(f==='inv0'&&s.invoice_status==='issued')return false;
    if(f==='inv1'&&s.invoice_status!=='issued')return false;
    if(f==='pay0'&&s.payment_status==='paid')return false;
    if(f==='pay1'&&s.payment_status!=='paid')return false;
    if(f==='thank0'&&(s.payment_status!=='paid'||emailsFor('sponsorship',s.id,'thank_you').length))return false;
    if(f==='art0'&&['approved','printed'].includes(s.artwork_status))return false;
    return true;
  });
}
const INVMAP={issued:['p-good','Issued'],not_raised:['p-warn','Not raised'],na:['p-mut','N/A']};
const PAYMAP={paid:['p-good','Paid'],unpaid:['p-warn','Unpaid']};
const ARTMAP={not_started:['p-mut','Not started'],submitted:['p-warn','Submitted'],routed:['p-warn','Routed'],proof_sent:['p-warn','Proof sent'],approved:['p-good','Approved'],printed:['p-good','Printed'],na:['p-mut','N/A']};
function renderSponsorTable(){
  const rows=filtered();
  const showCentre = visibleCentres().length>1;
  const cnt=el('spCount'); if(cnt){const sec=sum(rows,s=>s.amount);
    cnt.textContent=`Showing ${rows.length} of ${S.sponsors.length} sponsors`+(sec?` · ${fmtMoney(sec)} secured`:'');}
  el('spTable').innerHTML=`
    <thead><tr><th>Business</th><th>Contact</th>${showCentre?'<th>Centre</th>':''}<th>Program</th><th>Tier / Qty</th><th class="right">Amount</th><th>Invoice</th><th>Payment</th><th>Artwork</th><th>Thanked</th></tr></thead>
    <tbody>${rows.map(s=>`
      <tr class="click" onclick="editSponsor('${s.id}')">
        <td><b>${esc(s.business_name)}</b></td>
        <td>${esc(s.contact_name)||'<span class=muted>—</span>'}</td>
        ${showCentre?`<td>${centreName(s.centre_id)}</td>`:''}
        <td><span class="tag">${PROG[s.program]||s.program}</span> <span class="muted">${s.season_year||''}</span></td>
        <td>${TIER_PROGS.includes(s.program)?(esc(s.tier)||'<span class=muted>TBC</span>'):(s.calendars_qty?s.calendars_qty+' cal':'<span class=muted>—</span>')}</td>
        <td class="right">${s.amount!=null?fmtMoney(s.amount):'<span class=muted>—</span>'}</td>
        <td>${statusPill(s.invoice_status,INVMAP)}</td>
        <td>${statusPill(s.payment_status,PAYMAP)}</td>
        <td>${statusPill(s.artwork_status,ARTMAP)}</td>
        <td>${emailsFor('sponsorship',s.id,'thank_you').length?'<span class="pill p-good">✓</span>':'<span class="muted">—</span>'}</td>
      </tr>`).join('')||`<tr><td colspan="10" class="center muted" style="padding:26px">No sponsors match.</td></tr>`}
    </tbody>`;
}
const spVars = s => { const a=(typeof artForSponsor==='function'&&artForSponsor(s.id))||{};
  return {name:s.contact_name||s.business_name, business:s.business_name, centre:centreName(s.centre_id), mandir:mandirOf(s.centre_id),
  program:PROG[s.program]||s.program, year:s.season_year||'', amount:s.amount!=null?fmtMoney2(s.amount):'',
  proof_link:a.canva_view_url||'[paste the link to the proof here]',
  sender_name:(S.profile?.full_name||'our team').split(' ')[0], sender_contact:[S.profile?.email||S.me?.email,S.profile?.phone].filter(Boolean).join(' · '),
  proof_due:fmtDate(addDays(todayISO(),7))}; };
function spRecipients(list,kind){
  return list.filter(s=>canSendClient('sponsorship',kind,s.centre_id)).map(s=>({record_id:s.id,centre_id:s.centre_id,to:firstEmail(s.email),name:s.contact_name||s.business_name,
    label:s.business_name,vars:spVars(s)}));
}
function spEmailChooser(){
  const list=filtered();
  const kinds=['thank_you','payment_reminder','artwork_request','artwork_proof'].filter(k=>list.some(s=>canSendClient('sponsorship',k,s.centre_id)));
  if(!kinds.length){toast('Your role cannot email these sponsors');return;}
  modal('Email sponsors',`${list.length} in the current filter`,
    `<div class="fld"><label>Which email?</label><select id="ek">${opts(kinds.map(k=>[k,TPL.sponsorship[k].label]))}</select></div>
     <p class="muted" style="font-size:12.5px">Tip: filter the list first — e.g. <b>Paid · not yet thanked</b> for thank-yous, or <b>Unpaid</b> for payment reminders. You can untick people on the next screen.</p>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="const k=el('ek').value;closeModal();openComposer({module:'sponsorship',kind:k,title:TPL.sponsorship[k].label+' email',recipients:spRecipients(filtered(),k)})">Next</button>`);
}

/* ---------------- add / edit sponsor ---------------- */
const SP_ACC_FIELDS=['e_inv','e_pay','e_notes'];
const SP_GFX_FIELDS=['e_art','e_artnotes','e_tagline','e_services','e_website'];
function editSponsor(id){
  const s = id ? S.sponsors.find(x=>x.id===id) : {program:'kids_diwali',centre_id:(S.centres.find(c=>spFull(c.id))||{}).id,season_year:THIS_YEAR,
    jotform_status:'pending',invoice_status:'not_raised',payment_status:'unpaid',artwork_status:'not_started'};
  const full = !id || spFull(s.centre_id);
  const centreOpts = opts((id?visibleCentres():S.centres.filter(c=>spFull(c.id))).map(c=>[c.id,c.name]), s.centre_id);
  const sel=(cur,o)=>opts(o,cur);
  const body=`
    ${full?'':`<div class="note">Your role can update ${[hasFunc('accounts',s.centre_id)?'invoice &amp; payment':null,hasFunc('graphic',s.centre_id)?'artwork':null].filter(Boolean).join(' and ')||'nothing'} for this sponsor. Other details are view-only.</div>`}
    <div class="f3">
      <div class="fld"><label>Program</label><select id="e_program" onchange="toggleProg()">${opts(PROGS.map(p=>[p,PROG[p]]),s.program)}</select></div>
      <div class="fld"><label>Centre</label><select id="e_centre">${centreOpts}</select></div>
      <div class="fld"><label>Year</label><input id="e_year" type="number" value="${s.season_year||THIS_YEAR}"></div>
    </div>
    <div class="f2">
      <div class="fld"><label>Business name *</label><input id="e_business" value="${esc(s.business_name)}"></div>
      <div class="fld"><label>Contact name</label><input id="e_contact" value="${esc(s.contact_name)}"></div>
    </div>
    <div class="f3">
      <div class="fld"><label>Phone</label><input id="e_phone" value="${esc(s.phone)}"></div>
      <div class="fld"><label>Email</label><input id="e_email" value="${esc(s.email)}"></div>
      <div class="fld"><label>ABN</label><input id="e_abn" value="${esc(s.abn)}"></div>
    </div>
    <div class="fld"><label>Address</label><input id="e_address" value="${esc(s.address)}"></div>
    <div class="f3">
      <div class="fld"><label>Tagline <span class="muted" style="font-weight:400">· banner</span></label><input id="e_tagline" value="${esc(s.tagline)}" placeholder="e.g. Your trusted local broker"></div>
      <div class="fld"><label>Services <span class="muted" style="font-weight:400">· banner</span></label><input id="e_services" value="${esc(s.services)}" placeholder="e.g. Home loans · Refinancing"></div>
      <div class="fld"><label>Website <span class="muted" style="font-weight:400">· banner</span></label><input id="e_website" value="${esc(s.website)}" placeholder="www.example.com.au"></div>
    </div>
    <div class="f3">
      <div class="fld" id="wrapTier"><label>Tier</label><select id="e_tier">${opts(TIERS,s.tier,'—')}</select></div>
      <div class="fld" id="wrapCal"><label>Calendars (qty)</label><input id="e_cal" type="number" value="${s.calendars_qty??''}"></div>
      <div class="fld"><label>Amount ($)</label><input id="e_amount" type="number" step="0.01" value="${s.amount??''}"></div>
    </div>
    <div class="f3">
      <div class="fld"><label>Jotform</label><select id="e_jot">${sel(s.jotform_status,[['pending','Pending'],['received','Received'],['na','N/A']])}</select></div>
      <div class="fld"><label>Sampark karyakar</label><input id="e_sampark" value="${esc(s.sampark_karyakar)}"></div>
      <div class="fld"></div>
    </div>
    <div class="f3">
      <div class="fld"><label>Invoice</label><select id="e_inv">${sel(s.invoice_status,[['not_raised','Not raised'],['issued','Issued'],['na','N/A']])}</select></div>
      <div class="fld"><label>Payment</label><select id="e_pay">${sel(s.payment_status,[['unpaid','Unpaid'],['paid','Paid']])}</select></div>
      <div class="fld"><label>Artwork</label><select id="e_art">${sel(s.artwork_status,[['not_started','Not started'],['submitted','Submitted'],['routed','Routed'],['proof_sent','Proof sent'],['approved','Approved'],['printed','Printed'],['na','N/A']])}</select></div>
    </div>
    <div class="fld"><label>Artwork notes</label><textarea id="e_artnotes">${esc(s.artwork_notes)}</textarea></div>
    <div class="fld"><label>Notes</label><textarea id="e_notes">${esc(s.notes)}</textarea></div>
    ${id?givingStrip(s.email,s.phone,s.contact_name||s.business_name):''}
    ${id?spEmailBlock(s):''}
    ${id?`<div class="card" style="background:#faf8f5;margin:4px 0 0"><h2 style="margin-bottom:8px">Communication log</h2><div id="logBox" class="muted">Loading…</div></div>
    <div class="card" style="background:#faf8f5;margin:4px 0 0"><h2 style="margin-bottom:8px">History</h2><div id="histBox" class="muted">Loading…</div></div>`:''}`;
  const footer=`${id&&unscoped()?'<button class="btn ghost" style="color:#B42318;margin-right:auto" onclick="delSponsor(\''+id+'\')">Delete</button>':''}
    <button class="btn ghost" data-close>Close</button>
    <button class="btn" onclick="saveSponsor('${id||''}')">${id?'Save changes':'Add sponsor'}</button>`;
  modal(id?'Edit sponsor':'Add sponsor', s.business_name?centreName(s.centre_id):'', body, footer);
  if(!full){
    const allowed=new Set([...(hasFunc('accounts',s.centre_id)?SP_ACC_FIELDS:[]),...(hasFunc('graphic',s.centre_id)?SP_GFX_FIELDS:[])]);
    document.querySelectorAll('.modal [id^=e_]').forEach(x=>{ if(!allowed.has(x.id)) x.disabled=true; });
  }
  toggleProg();
  if(id){ loadHistory(id); logLoad({sponsor_id:id},s.centre_id); }
}
function spEmailBlock(s){
  const kinds=['thank_you','payment_reminder','artwork_request','artwork_proof'].filter(k=>canSendClient('sponsorship',k,s.centre_id));
  const log=S.emails.filter(e=>e.module==='sponsorship'&&e.record_id===s.id);
  return `<div class="sect">Emails</div>
    <div class="row" style="margin-bottom:8px">${kinds.map(k=>`<button class="btn ghost sm" onclick="spEmailOne('${s.id}','${k}')">${TPL.sponsorship[k].label}</button>`).join('')}
      ${s.phone?waBtn(s.phone,'Jai Swaminarayan 🙏'):''}</div>
    ${log.length?log.slice(0,8).map(e=>`<div class="hist"><b>${esc((TPL.sponsorship[e.kind]||{}).label||e.kind)}</b> → ${esc(e.to_email)} <span class="muted">· ${eaWhen(e.sent_at)}</span> ${emPill(e)}</div>`).join(''):'<div class="muted" style="font-size:12px">No emails sent yet.</div>'}`;
}
function spEmailOne(id,kind){
  const s=S.sponsors.find(x=>x.id===id); if(!s.email){toast('Add an email address for this sponsor first');return;}
  REFRESH_HOOK=()=>{renderView(); editSponsor(id);};
  closeModal();
  openComposer({module:'sponsorship',kind,title:TPL.sponsorship[kind].label+' — '+s.business_name,recipients:spRecipients([s],kind),
    after:kind==='artwork_proof'?(async ok=>{ if(ok.includes(s.id)&&!['approved','printed'].includes(s.artwork_status)){
      const {error}=await sb.from('sponsors').update({artwork_status:'proof_sent'}).eq('id',s.id); if(!error) s.artwork_status='proof_sent'; } }):null});
}
function spProofEmail(id){ const s=S.sponsors.find(x=>x.id===id); if(!s?.email){toast('Add an email address for this sponsor first');return;}
  REFRESH_HOOK=()=>renderView(); spEmailOne(id,'artwork_proof'); REFRESH_HOOK=()=>renderView(); }
function toggleProg(){
  const p=el('e_program').value;
  el('wrapTier').style.display = TIER_PROGS.includes(p)?'block':'none';
  el('wrapCal').style.display  = p==='calendar'?'block':'none';
}

async function loadHistory(id){
  const {data}=await sb.from('sponsor_history').select('*').eq('sponsor_id',id).order('changed_at',{ascending:false}).limit(20);
  const box=el('histBox'); if(!box)return;
  if(!data||!data.length){box.innerHTML='<span class="muted">No changes logged yet.</span>';return;}
  box.innerHTML=data.map(h=>`<div class="hist"><b>${h.field.replace('_',' ')}</b>: ${esc(h.old_value)||'—'} → ${esc(h.new_value)||'—'} <span class="muted">· ${new Date(h.changed_at).toLocaleDateString()}</span></div>`).join('');
}
async function saveSponsor(id){
  const g=x=>el(x).value;
  const num=x=>{const v=g(x);return v===''?null:Number(v);};
  const prog=g('e_program');
  let rec={
    program:prog, centre_id:+g('e_centre'), season_year:+g('e_year')||THIS_YEAR,
    business_name:g('e_business').trim(), contact_name:g('e_contact').trim()||null,
    phone:g('e_phone').trim()||null, email:g('e_email').trim()||null, abn:g('e_abn').trim()||null,
    address:g('e_address').trim()||null,
    tagline:g('e_tagline').trim()||null, services:g('e_services').trim()||null, website:g('e_website').trim()||null,
    tier:TIER_PROGS.includes(prog)?(g('e_tier')||null):null,
    calendars_qty:prog==='calendar'?num('e_cal'):null,
    amount:num('e_amount'), sampark_karyakar:g('e_sampark').trim()||null,
    jotform_status:g('e_jot'), invoice_status:g('e_inv'), payment_status:g('e_pay'),
    artwork_status:g('e_art'), artwork_notes:g('e_artnotes').trim()||null, notes:g('e_notes').trim()||null,
    updated_by:S.me.id,
  };
  if(!rec.business_name){toast('Business name is required');return;}
  if(id){
    const old=S.sponsors.find(x=>x.id===id);
    if(!spFull(old.centre_id)){        // send only the fields this role may change
      const keep={updated_by:S.me.id};
      if(hasFunc('accounts',old.centre_id)){ keep.invoice_status=rec.invoice_status; keep.payment_status=rec.payment_status; keep.notes=rec.notes;
        if(rec.payment_status==='paid'&&old.payment_status!=='paid') keep.payment_date=todayISO();
        if(rec.invoice_status==='issued'&&old.invoice_status!=='issued') keep.invoice_date=todayISO(); }
      if(hasFunc('graphic',old.centre_id)){ ['artwork_status','artwork_notes','tagline','services','website'].forEach(k=>keep[k]=rec[k]); }
      rec=keep;
    } else {
      if(rec.payment_status==='paid'&&old.payment_status!=='paid'&&!old.payment_date) rec.payment_date=todayISO();
      if(rec.invoice_status==='issued'&&old.invoice_status!=='issued'&&!old.invoice_date) rec.invoice_date=todayISO();
    }
  }
  let res;
  if(id){ res=await sb.from('sponsors').update(rec).eq('id',id); }
  else  { rec.created_by=S.me.id; res=await sb.from('sponsors').insert(rec); }
  if(res.error){toast(res.error.message);return;}
  closeModal(); await reloadSponsors(); renderView(); toast(id?'Sponsor updated':'Sponsor added');
}
async function delSponsor(id){
  if(!confirm('Delete this sponsor? This cannot be undone.'))return;
  const {error}=await sb.from('sponsors').delete().eq('id',id);
  if(error){toast(error.message);return;}
  closeModal(); await reloadSponsors(); renderView(); toast('Sponsor deleted');
}

/* =======================================================================
   SPONSORSHIP — REPORTS
   ======================================================================= */
let RFILTER={program:'',year:'',centre:''};
function repApply(){ RFILTER={program:el('rProg')?.value||'',year:el('rYear')?.value||'',centre:el('rCentre')?.value||''}; vReports(el('view')); }
function repClear(){ RFILTER={program:'',year:'',centre:''}; vReports(el('view')); }
function vReports(v){
  const data=spFilter(RFILTER);
  const progs = RFILTER.program ? [RFILTER.program] : PROGS;
  const rows=[];
  visibleCentres().forEach(c=>{
    if(RFILTER.centre && String(c.id)!==RFILTER.centre) return;
    progs.forEach(p=>{ const list=data.filter(s=>s.centre_id===c.id&&s.program===p); if(list.length) rows.push({centre:c.name,program:PROG[p],...kpi(list)}); });
  });
  const tot=kpi(data);
  // year-on-year by program
  const ys=dashYears().slice(0,3).reverse();
  const yoy=PROGS.map(p=>({p,vals:ys.map(y=>kpi(spFilter({program:p,year:String(y),centre:RFILTER.centre})))}));
  v.innerHTML=`
   <h1>Event Sponsorship reports</h1>
   
   <div class="card"><div class="row" style="justify-content:space-between">
     <div class="row">
       <select id="rProg" style="width:160px" onchange="repApply()">${progOpts(RFILTER.program)}</select>
       <select id="rYear" style="width:130px" onchange="repApply()">${opts(dashYears(),RFILTER.year,'All years')}</select>
       ${visibleCentres().length>1?`<select id="rCentre" style="width:170px" onchange="repApply()">${opts(visibleCentres().map(c=>[c.id,c.name]),RFILTER.centre,'All centres')}</select>`:''}
       <button class="btn ghost sm" onclick="repClear()">Clear</button>
     </div>
     <button class="btn ghost sm" onclick="exportCSV()">Export CSV</button>
   </div></div>
   <div class="twrap" style="margin-bottom:18px"><table>
     <thead><tr><th>Centre</th><th>Program</th><th class="right">Sponsors</th><th class="right">Secured</th><th class="right">Invoiced</th><th class="right">Paid</th><th class="right">% paid</th><th class="right">Collected</th><th class="right">Artwork ready</th></tr></thead>
     <tbody>${rows.map(r=>`<tr><td><b>${r.centre}</b></td><td>${r.program}</td><td class="right">${r.n}</td><td class="right">${fmtMoney(r.secured)}</td><td class="right">${r.invoiced}</td><td class="right">${r.paid}</td><td class="right">${pct(r.paid,r.n)}</td><td class="right">${fmtMoney(r.collected)}</td><td class="right">${r.art}</td></tr>`).join('')||'<tr><td colspan=9 class="center muted" style="padding:24px">No data for this filter.</td></tr>'}
     ${rows.length?`<tr class="tot"><td>Total</td><td></td><td class="right">${tot.n}</td><td class="right">${fmtMoney(tot.secured)}</td><td class="right">${tot.invoiced}</td><td class="right">${tot.paid}</td><td class="right">${pct(tot.paid,tot.n)}</td><td class="right">${fmtMoney(tot.collected)}</td><td class="right">${tot.art}</td></tr>`:''}
     </tbody></table></div>
   <div class="card"><h2>Year on year${RFILTER.centre?' — '+centreName(+RFILTER.centre):''}</h2>
     <div class="twrap"><table><thead><tr><th>Program</th>${ys.map(y=>`<th class="right">${y} sponsors</th><th class="right">${y} secured</th><th class="right">${y} collected</th>`).join('')}</tr></thead>
     <tbody>${yoy.map(r=>`<tr><td><b>${PROG[r.p]}</b></td>${r.vals.map(k=>`<td class="right">${k.n}</td><td class="right">${fmtMoney(k.secured)}</td><td class="right">${fmtMoney(k.collected)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
function exportCSV(){
  const out=[['Centre','Program','Year','Business','Contact','Email','Phone','Tier','Calendars','Amount','Jotform','Invoice','Payment','Artwork','Thanked']];
  spFilter(RFILTER).forEach(s=>out.push([centreName(s.centre_id),PROG[s.program],s.season_year||2026,s.business_name,s.contact_name,s.email,s.phone,s.tier,s.calendars_qty,s.amount,s.jotform_status,s.invoice_status,s.payment_status,s.artwork_status,emailsFor('sponsorship',s.id,'thank_you').length?'yes':'']));
  dl('sponsor-report.csv',csv(out));
}

