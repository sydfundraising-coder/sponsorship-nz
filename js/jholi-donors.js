/* Sponsorship Reporting Portal — js/jholi-donors.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   ZHOLI SEVA — DONORS
   ======================================================================= */
let ZD={year:null,centre:'',q:'',status:''};
function zsDonorRows(){
  const ok=new Set(zsCentres().map(c=>c.id)); const q=(ZD.q||'').toLowerCase();
  if(ZD.status==='file'){ const has=new Set(S.zsCommits.filter(c=>zsLive(c)&&c.year===ZD.year).map(c=>c.donor_id));
    return Object.values(S.zsDonors).filter(d=>!has.has(d.id)&&(!ZD.centre||String(d.home_centre_id)===String(ZD.centre)))
      .filter(d=>!q||(d.full_name+' '+(d.display_name||'')+' '+(d.mobile||'')+' '+(d.email||'')+' '+(d.ref||'')).toLowerCase().includes(q))
      .sort((a,b)=>a.full_name.localeCompare(b.full_name)).slice(0,500)
      .map(d=>({d,cs:[],committed:0,collected:0,out:0,next:null,centres:centreName(d.home_centre_id)})); }
  const by={};
  S.zsCommits.filter(c=>zsLive(c)&&c.year===ZD.year&&ok.has(c.centre_id)&&(!ZD.centre||String(c.centre_id)===String(ZD.centre)))
    .forEach(c=>(by[c.donor_id]=by[c.donor_id]||[]).push(c));
  return Object.entries(by).map(([did,cs])=>{const d=zsDonor(did); const accCs=cs.filter(c=>hasFunc('accounts',c.centre_id));
    const committed=sum(accCs,c=>zsFin(c).amount), collected=sum(accCs,c=>zsFin(c).collected_amount);
    const next=cs.filter(zsDated).map(zsEff).filter(x=>x>=todayISO()).sort()[0];
    const when=cs.map(c=>String(c.created_at||'')).filter(Boolean).sort();
    return {d,cs,committed,collected,out:committed-collected,next,first:when[0]||null,last:when[when.length-1]||null,centres:[...new Set(cs.map(c=>centreName(c.centre_id)))].join(', ')};})
    .filter(r=>!q||(r.d.full_name+' '+(r.d.display_name||'')+' '+(r.d.mobile||'')+' '+(r.d.email||'')+' '+(r.d.ref||'')).toLowerCase().includes(q))
    .filter(r=>!ZD.status||(ZD.status==='out'?r.out>0.005:r.out<=0.005))
    .sort((a,b)=>(a.d.full_name||'').localeCompare(b.d.full_name||''));
}
function vZsDonors(v){
  if(ZD.year==null) ZD.year=zsDefaultYear();
  const cs=zsCentres(), acc=zsAccAny(); const rows=zsDonorRows();
  v.innerHTML=`<h1>Jholi Seva — donors</h1>
   <div class="pagesub">${rows.length} donor${rows.length===1?"":"s"} · ${ZD.year}</div>
   <div class="card"><div class="row" style="justify-content:space-between"><div class="row">
     <select style="width:100px" onchange="ZD.year=+this.value;vZsDonors(el('view'))">${opts(zsYears(),ZD.year)}</select>
     ${cs.length>1?`<select style="width:160px" onchange="ZD.centre=this.value;vZsDonors(el('view'))">${opts(cs.map(c=>[c.id,c.name]),ZD.centre,'All centres')}</select>`:''}
     ${acc?`<select style="width:170px" onchange="ZD.status=this.value;vZsDonors(el('view'))">${opts([['out','Balance outstanding'],['paid','Fully collected'],['file','On file — no sevā this year']],ZD.status,'Any payment status')}</select>`:''}
     <div class="combo" style="width:280px"><input id="zd_q" placeholder="Search name, mobile, email, ref…" style="width:100%" value="${esc(ZD.q)}" onfocus="zdPop()" onclick="zdPop()" oninput="zdPop()" onchange="ZD.q=this.value;vZsDonors(el('view'))"><button type="button" class="combo-arrow" title="Show all donors" onclick="zdPop(true)">▾</button></div>
   </div><div class="row"><button class="btn ghost sm" onclick="zsDonorEmailChooser()">Email…</button><button class="btn ghost sm" onclick="zsExportChooser()">Export CSV</button>${acc?`<button class="btn ghost sm" onclick="zsImportModal()">Import donors</button><button class="btn ghost sm" onclick="zsDonorEdit(null)">+ Add donor</button><button class="btn sm" onclick="zsCounter()">Counter sevā</button>`:''}</div></div></div>
   <div class="twrap"><table><thead><tr><th>Donor</th><th>Ref</th>${acc?'<th class="right">Committed</th><th class="right">Collected</th><th class="right">Outstanding</th>':''}<th class="right">Sabhas</th><th>Committed on</th><th>Mobile</th><th>Email</th><th>Shown as</th><th>Committed via</th><th>Next sabha</th></tr></thead>
   <tbody>${rows.map(r=>`<tr class="click" onclick="zsDonorModal('${r.d.id}')"><td><b>${esc(r.d.full_name)}</b>${zsDupes(r.d).length?' <span class="pill p-warn" title="Another donor has the same mobile or email">Possible duplicate</span>':''}</td><td>${r.d.ref?`<span class="refno" style="margin:0">${esc(r.d.ref)}</span>`:'<span class="muted">—</span>'}</td>
     ${acc?`<td class="right">${fmtMoney(r.committed)}</td><td class="right">${fmtMoney(r.collected)}</td><td class="right">${!r.cs.length?'<span class="muted">—</span>':r.out>0.005?`<b>${fmtMoney(r.out)}</b>`:'<span class="pill p-good">Paid</span>'}</td>`:''}
     <td class="right">${r.cs.length}</td>
     <td style="white-space:nowrap">${r.last?fmtDateS(r.last)+(r.first&&r.first.slice(0,10)!==r.last.slice(0,10)?`<div class="muted" style="font-size:11.5px">first ${fmtDateS(r.first)}</div>`:''):'<span class="muted">—</span>'}</td>
     <td>${esc(r.d.mobile)}</td><td>${esc(r.d.email)}</td><td>${esc(r.d.display_name)}</td>
     <td class="wrap" style="font-size:13px">${esc(zsVia(r.cs))||`<span class="muted">${esc(r.centres||'—')}</span>`}</td><td>${r.next?fmtDateS(r.next):'<span class=muted>—</span>'}</td></tr>`).join('')
     ||`<tr><td colspan="12" class="center muted" style="padding:24px">No donors for this filter.</td></tr>`}</tbody></table></div>`;
}
function zsExportChooser(){
  const rows=zsDonorRows(), n=sum(rows,r=>r.cs.length);
  modal('Export CSV',`Jholi Seva · ${ZD.year}`,`<p style="margin-top:0">Uses the filters on this page.</p>
    <div class="twrap"><table><tbody>
      <tr class="click" onclick="closeModal();zsDonorCSV()"><td><b>Each sevā</b><div class="muted" style="font-size:12.5px">One row per commitment, with the date it was committed, the sabhā, amount and payment</div></td><td class="right muted">${n} row${n===1?'':'s'}</td></tr>
      <tr class="click" onclick="closeModal();zsDonorSummaryCSV()"><td><b>One row per donor</b><div class="muted" style="font-size:12.5px">Totals for each donor: sevā count, committed, collected, outstanding</div></td><td class="right muted">${rows.length} row${rows.length===1?'':'s'}</td></tr>
    </tbody></table></div>`,`<button class="btn ghost" data-close>Cancel</button>`);
}
function zsDonorSummaryCSV(){
  const acc=zsAccAny(); const head=['Donor','Ref','Shown as','Mobile','Email','Sevā','First committed on','Last committed on','Next sabha','Committed via'];
  if(acc) head.push('Committed','Collected','Outstanding');
  const out=[head];
  zsDonorRows().forEach(r=>{const row=[r.d.full_name,r.d.ref||'',r.d.display_name||'',r.d.mobile||'',r.d.email||'',r.cs.length,
      r.first?String(r.first).slice(0,10):'',r.last?String(r.last).slice(0,10):'',r.next||'',zsVia(r.cs)||r.centres||''];
    if(acc) row.push(r.committed,r.collected,r.out); out.push(row);});
  dl(`jholi-seva-donors-summary-${ZD.year}.csv`,csv(out));
}
function zsDonorCSV(){
  const acc=zsAccAny(); const head=['Committed on','Donor','Ref','Shown as','Mobile','Email','Centre','Mandal','Link','Seva type','Date','Sabha / seva','Occasion','Invited'];
  if(acc) head.push('Committed','Collected','Collected date','Method','Receipt');
  const out=[head];
  zsDonorRows().forEach(r=>r.cs.forEach(c=>{const s=zsSabha(c.sabha_id),f=zsFin(c);
    const row=[String(c.created_at||'').slice(0,10),r.d.full_name,r.d.ref||'',zsShowName(c),r.d.mobile,r.d.email,centreName(c.centre_id),s.mandal_id?(zsMandal(s.mandal_id)||{}).name:'',{donor_link:'Mandir link',mandal_link:'Mandal link',nz_link:'NZ link',staff:'Staff'}[c.source]||'',SEVA[s.category]||'',zsFixed(s)||c.seva_date?zsEff(c):zsWhenS(s),s.title,c.occasion||'',c.invited_at?'yes':''];
    if(acc) row.push(...(hasFunc('accounts',c.centre_id)?[f.amount,f.collected_amount,f.collected_date,f.method,f.receipt_no]:['','','','','']));
    out.push(row);}));
  dl(`jholi-seva-each-seva-${ZD.year}.csv`,csv(out));
}
let ZDY={did:null,year:''};
/* ---------- duplicate donors ---------- */
const zsMobs = d => [d.mobile,...(d.alt_mobiles||[])].map(normMob).filter(x=>x&&x.length>=8);
const zsEms  = d => [...emailsOf(d.email||''),...(d.alt_emails||[]).map(x=>String(x).toLowerCase())].filter(Boolean);
/* other donors sharing a mobile or an email with this one */
function zsDupes(d){
  if(!S._dupIdx||S._dupIdx.src!==S.zsDonors){ const m={},e={};
    Object.values(S.zsDonors).forEach(x=>{ zsMobs(x).forEach(k=>(m[k]=m[k]||[]).push(x.id)); zsEms(x).forEach(k=>(e[k]=e[k]||[]).push(x.id)); });
    S._dupIdx={src:S.zsDonors,m,e}; }
  const ids=new Set(); zsMobs(d).forEach(k=>(S._dupIdx.m[k]||[]).forEach(i=>ids.add(i))); zsEms(d).forEach(k=>(S._dupIdx.e[k]||[]).forEach(i=>ids.add(i)));
  ids.delete(d.id); return [...ids].map(i=>S.zsDonors[i]).filter(Boolean);
}
function zsMergeModal(did,oid){ MGALL=false;
  const a=zsDonor(did), dup=zsDupes(a), b=oid?zsDonor(oid):dup[0]||null;
  const facts=d=>{ const cs=S.zsCommits.filter(c=>c.donor_id===d.id), live=cs.filter(zsLive);
    return `${live.length} sevā${cs.length>live.length?` (+${cs.length-live.length} cancelled)`:''}${zsAccAny()?` · ${fmtMoney2(sum(live,c=>+zsFin(c).collected_amount||0))} received`:''} · ${[...new Set(cs.map(c=>centreName(c.centre_id)))].join(', ')||'no sevā here'}`; };
  const pick=(f,lab,va,vb)=>`<tr><td class="muted">${lab}</td><td><label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:left;font-weight:500;margin:0"><input type="radio" name="mg_${f}" value="keep" ${va||!vb?'checked':''}> ${esc(va)||'<span class="muted">—</span>'}</label></td>
    <td><label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:left;font-weight:500;margin:0"><input type="radio" name="mg_${f}" value="drop" ${!va&&vb?'checked':''}> ${esc(vb)||'<span class="muted">—</span>'}</label></td></tr>`;
  const others=[...dup.map(d=>[d.id,`${d.full_name} ${d.ref||''} · ${[d.mobile,d.email].filter(Boolean).join(' · ')} (possible duplicate)`]),...(b&&!dup.some(x=>x.id===b.id)?[[b.id,`${b.full_name} ${b.ref||''}`]]:[])];
  modal('Merge donors',a.full_name,`
    <div class="fld"><label>Merge which donor into ${esc(a.full_name)} ${a.ref?`(${esc(a.ref)})`:''}?</label>
      ${others.length?`<select id="mg_o" onchange="closeModal(true);zsMergeModal('${did}',this.value)">${opts(others,b?b.id:'','Choose…')}</select>`:''}
      <div style="margin-top:6px">${comboIn('mg_q','Search any donor by name, mobile, email or ref','',`zsMergeSearch('${did}',this.value)`,`MGALL=!MGALL;zsMergeSearch('${did}',el('mg_q').value)`,false,`if(!MGALL){MGALL=true;zsMergeSearch('${did}',this.value)}`)}</div><div id="mg_res" class="ctres"></div></div>
    ${b?`<div class="twrap"><table><thead><tr><th></th><th>Keep: ${esc(a.full_name)} <span class="refno">${esc(a.ref||'')}</span></th><th>Merging in: ${esc(b.full_name)} <span class="refno">${esc(b.ref||'')}</span></th></tr></thead><tbody>
      ${pick('full_name','Name',a.full_name,b.full_name)}${pick('mobile','Mobile',a.mobile,b.mobile)}${pick('email','Email',a.email,b.email)}
      ${pick('home_centre_id','Home mandir',a.home_centre_id?centreName(a.home_centre_id):'',b.home_centre_id?centreName(b.home_centre_id):'')}
      <tr><td class="muted">Sevā</td><td style="font-size:12.5px">${facts(a)}</td><td style="font-size:12.5px">${facts(b)}</td></tr></tbody></table></div>
    <div class="muted" style="font-size:12px;margin-top:4px">Choose which name, mobile, email and home mandir to keep. The other mobile and email are kept as extra contact details.</div>
    <div class="note" style="margin-top:10px">Everything of <b>${esc(b.full_name)}</b> moves to <b>${esc(a.full_name)}</b> (${esc(a.ref||'')}): sevā at every mandir, payments, NZ system receipts, communication log and form submissions. ${esc(b.ref||'Their reference')} will still find this donor. This can’t be undone.</div>`:''}`,
    `<button class="btn ghost" onclick="closeModal(true)">Cancel</button>${b?`<button class="btn" onclick="zsMergeSave('${did}','${b.id}')">Merge donors</button>`:''}`,'wide',true);
}
let MGALL=false;
function zsMergeSearch(did,q){ q=(q||'').trim(); const r=el('mg_res'); if(!r) return; comboArrow('mg_q',MGALL);
  const hits=(!q&&!MGALL)?[]:donorFind(q,did).slice(0,400);
  r.innerHTML=hits.map(d=>`<button type="button" class="ctrow" onclick="closeModal(true);zsMergeModal('${did}','${d.id}')"><b>${esc(d.full_name)} <span class="muted" style="font-weight:400">${esc(d.ref||'')}</span></b><span>${[d.mobile,d.email].filter(Boolean).map(esc).join(' · ')}</span></button>`).join(''); }
async function zsMergeSave(keep,drop){
  const g=f=>(document.querySelector(`input[name=mg_${f}]:checked`)||{}).value||'keep';
  const {data:r,error}=await sb.rpc('zs_merge_donors',{p_keep:keep,p_drop:drop,p_pick:{full_name:g('full_name'),mobile:g('mobile'),email:g('email'),home_centre_id:g('home_centre_id')}});
  if(error){toast(error.message);return;}
  closeModal(true); closeModal(); await reloadZholi(); renderView(); zsDonorModal(keep);
  toast(`Merged · ${r.sevas} sevā, ${r.receipts} receipt${r.receipts===1?'':'s'} and ${r.logs} log entr${r.logs===1?'y':'ies'} moved`,'ok');
}
/* move money put on the wrong sabha to another of the same donor's sabhas (keeps NZ system receipts in step) */
function zsMovePayModal(did){
  const L=S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&hasFunc('accounts',c.centre_id)).sort((a,b)=>zsEff(a).localeCompare(zsEff(b)));
  const lab=c=>`${zsWhen(c)} · ${zsSabha(c.sabha_id).title} (${fmtMoney2(zsFin(c).collected_amount)} of ${fmtMoney2(zsFin(c).amount)})`;
  modal('Move a payment',zsDonor(did).full_name,`
    <div class="fld"><label>From (has the payment)</label><select id="mp_f" onchange="el('mp_a').value=(+(S.zsFin[this.value]||{}).collected_amount||0).toFixed(2)">${opts(L.filter(c=>+zsFin(c).collected_amount>0).map(c=>[c.id,lab(c)]))}</select></div>
    <div class="fld"><label>To (should have it)</label><select id="mp_t">${opts(L.filter(c=>+zsFin(c).collected_amount<+zsFin(c).amount).map(c=>[c.id,lab(c)]))}</select></div>
    <div class="fld"><label>Amount to move ($)</label><input id="mp_a" type="number" step="0.01" min="0" value="${(+zsFin(L.find(c=>+zsFin(c).collected_amount>0)||{}).collected_amount||0).toFixed(2)}"></div>`,
    `<button class="btn ghost" onclick="closeModal(true)">Cancel</button><button class="btn" onclick="zsMovePaySave('${did}')">Move payment</button>`,'',true);
}
async function zsMovePaySave(did){
  const a=el('mp_f').value, b=el('mp_t').value, amt=+el('mp_a').value; if(!a||!b||a===b){toast('Choose two different sabhas');return;}
  const {error}=await sb.rpc('zs_move_payment',{p_from:a,p_to:b,p_amount:amt}); if(error){toast(error.message);return;}
  const ca=S.zsCommits.find(x=>x.id===a), cb=S.zsCommits.find(x=>x.id===b);
  await sb.from('contact_log').insert({donor_id:did,centre_id:cb.centre_id,method:'note',contact_on:todayISO(),created_by:S.me.id,created_by_name:(S.profile&&S.profile.full_name)||S.me.email,
    notes:`Payment of ${fmtMoney2(amt)} moved from ${zsWhen(ca)} ${zsSabha(ca.sabha_id).title} to ${zsWhen(cb)} ${zsSabha(cb.sabha_id).title}`});
  closeModal(true); await reloadZholi(); renderView(); zsDonorModal(did); toast('Payment moved','ok');
}
/* the donor now belongs to another mandir: their unpaid sabhas still to come move there; paid and past ones stay for reporting */
function zsMoveDonorModal(did){
  const d=zsDonor(did), cs=activeOnly(S.centres).filter(c=>c.id!==d.home_centre_id).sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.id,c.name+(c.country==='NZ'?' (NZ)':'')]);
  const t=todayISO(), up=S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&(!zsDated(c)||zsEff(c)>=t));
  const unpaid=up.filter(c=>!(+zsFin(c).collected_amount>0)).length, paid=up.length-unpaid;
  modal('Move to another mandir',d.full_name,`
    <div class="fld"><label>New mandir</label><select id="md_c">${opts(cs,'','Choose…')}</select></div>
    <div class="muted" style="font-size:13px;line-height:1.55">${unpaid} unpaid sabha${unpaid===1?'':'s'} still to come will move to the same sabha (same type and date) at the new mandir, at its amount.
      ${paid?`${paid} that ${paid===1?'has':'have'} been paid (in full or part) stay with the current mandir, so its reports stay correct. `:''}Past sabhas stay where they are. Their home mandir changes to the new one.</div>`,
    `<button class="btn ghost" onclick="closeModal(true)">Cancel</button><button class="btn" onclick="zsMoveDonorSave('${did}')">Move donor</button>`,'',true);
}
async function zsMoveDonorSave(did){
  const c=+el('md_c').value; if(!c){toast('Choose the new mandir');return;}
  const {data:r,error}=await sb.rpc('zs_move_donor',{p_donor:did,p_centre:c}); if(error){toast(error.message);return;}
  await sb.from('contact_log').insert({donor_id:did,centre_id:c,method:'note',contact_on:todayISO(),created_by:S.me.id,created_by_name:(S.profile&&S.profile.full_name)||S.me.email,
    notes:`Moved to ${centreName(c)}: ${r.moved} unpaid sabha(s) moved${r.kept_paid?', '+r.kept_paid+' paid stayed':''}${(r.no_match||[]).length?', '+r.no_match.length+' had no matching sabha there':''}`});
  closeModal(true); await reloadZholi(); renderView(); zsDonorModal(did);
  toast(`${r.moved} sabha${r.moved===1?'':'s'} moved to ${centreName(c)}${(r.no_match||[]).length?` · ${r.no_match.length} had no matching sabha there and stayed — add them by hand`:''}`,'ok');
}
function zsDonorModal(did){
  const d=zsDonor(did); const ok=new Set(zsCentres().map(c=>c.id));
  const allC=S.zsCommits.filter(c=>c.donor_id===did&&ok.has(c.centre_id)), dys=[...new Set(allC.map(c=>c.year))].sort((a,b)=>b-a);
  if(ZDY.did!==did) ZDY={did,year:''};
  const cs=allC.filter(c=>!ZDY.year||c.year===+ZDY.year).sort((a,b)=>b.year-a.year||zsEff(a).localeCompare(zsEff(b)));
  const acc=cs.some(c=>hasFunc('accounts',c.centre_id))||(d.home_centre_id&&hasFunc('accounts',d.home_centre_id));
  const live=cs.filter(zsLive);
  const tot=sum(live.filter(c=>hasFunc('accounts',c.centre_id)),c=>zsFin(c).amount), col=sum(live.filter(c=>hasFunc('accounts',c.centre_id)),c=>zsFin(c).collected_amount);
  const body=`
    ${zsDupes(d).length?`<div class="note" style="margin-bottom:10px">⚠ Possible duplicate: ${zsDupes(d).map(x=>`<b>${esc(x.full_name)}</b> ${esc(x.ref||'')}`).join(', ')} ${zsDupes(d).length>1?'have':'has'} the same mobile or email.${zsAccAny()?` <button class="linkish" onclick="zsMergeModal('${did}')">Merge…</button>`:''}</div>`:''}
    <div class="row" style="gap:22px;margin-bottom:6px">${d.ref?`<div><span class="muted">Reference</span><br><b class="refno" style="font-size:13px;margin:0">${esc(d.ref)}</b></div>`:''}<div><span class="muted">Mobile</span><br><b>${esc(d.mobile)||'—'}</b>${(d.alt_mobiles||[]).length?`<div class="muted" style="font-size:12px">also ${d.alt_mobiles.map(esc).join(', ')}</div>`:''}</div><div><span class="muted">Email</span><br><b>${esc(d.email)||'—'}</b></div>
      <div><span class="muted">Shown as</span><br><b>${esc(d.display_name||d.full_name)}</b></div>${d.spouse_name?`<div><span class="muted">Spouse</span><br><b>${esc(d.spouse_name)}</b></div>`:''}<div><span class="muted">Home mandir</span><br><b>${esc(centreName(d.home_centre_id))}</b></div>
      ${acc?`<div><span class="muted">Jholi committed / collected${ZDY.year?' ('+ZDY.year+')':''}</span><br><b>${fmtMoney2(tot)} / ${fmtMoney2(col)}</b></div>`:''}</div>
    ${d.notes?`<div class="muted" style="font-size:12.5px">Note: ${esc(d.notes)}</div>`:''}
    ${givingStrip(d.email,d.mobile,d.full_name)}
    <div class="sect" style="display:flex;justify-content:space-between;align-items:center;gap:10px">Jholi Seva — ${ZDY.year||'all years'} (${live.length})
      ${dys.length>1?`<select style="width:130px;text-transform:none;letter-spacing:0" onchange="ZDY.year=this.value;zsDonorModal('${did}')">${opts(dys,ZDY.year,'All years')}</select>`:''}</div>
    <div class="twrap"><table><thead><tr><th>Date</th><th>Centre</th><th>Sabhā / sevā</th><th>Committed on</th><th>Invited</th>${acc?'<th class="right">Amount</th><th class="right">Collected</th><th>Method</th>':''}<th></th></tr></thead>
    <tbody>${cs.map(c=>{const s=zsSabha(c.sabha_id), f=zsFin(c), a=hasFunc('accounts',c.centre_id); return `<tr style="${zsLive(c)?'':'opacity:.5'}">
      <td>${zsWhen(c)}${+String(zsEff(c)).slice(0,4)!==c.year?`<div class="muted" style="font-size:11.5px">${c.year} sevā</div>`:''}</td><td>${esc(centreName(c.centre_id))}${zsSabha(c.sabha_id).mandal_id?`<div class="muted" style="font-size:12px">${esc((zsMandal(zsSabha(c.sabha_id).mandal_id)||{}).name)} mandal</div>`:''}</td><td class="wrap">${esc(s.title)} ${sevaTag(s)} ${zsLive(c)?'':`<span class="pill p-bad">cancelled</span>${c.cancel_reason?`<br><span class="muted" style="font-size:12px">${esc(c.cancel_reason)}${c.cancelled_at?' · '+fmtDateS(c.cancelled_at):''}</span>`:''}`}${c.occasion?`<br><span class="muted" style="font-size:12.5px">On the occasion of ${esc(c.occasion)}</span>`:''}</td><td style="white-space:nowrap">${c.created_at?fmtDateS(c.created_at):'—'}<div class="muted" style="font-size:11.5px">${{donor_link:'Donor link',mandal_link:'Mandal link',nz_link:'NZ link',staff:'By staff'}[c.source]||''}</div></td><td>${c.invited_at?'✓':''}</td>
      ${acc?(a?`<td class="right">${zsLive(c)?`<button class="linkish" title="Change this sponsor’s amount" onclick="zsAmountModal('${c.id}','donor')">${fmtMoney2(f.amount)} ✎</button>`:fmtMoney2(f.amount)}</td><td class="right">${fmtMoney2(f.collected_amount)}</td><td>${esc(f.method)}</td>`:'<td></td><td></td><td></td>'):''}
      <td class="right"><button class="btn ghost sm" onclick="zsEditCommit('${c.id}','donor')">Edit</button></td></tr>`;}).join('')||'<tr><td colspan="9" class="muted center">No sevā recorded.</td></tr>'}</tbody></table></div>
    <div class="sect">NZ system receipts${d.rts_id?` <span class="muted" style="font-weight:500">· linked to NZ system donor ${esc(d.rts_id)}</span>`:''}</div><div id="rtsBox" class="muted">Loading…</div>
    <div class="sect">Communication log</div><div id="logBox" class="muted">Loading…</div>`;
  const footer=`${acc?`<button class="btn ghost" style="margin-right:auto" onclick="zsDonorEdit('${did}')">Edit details</button>
      <button class="btn ghost" onclick="zsAddSabhasModal('${did}')">+ Add sevā</button>

      ${live.filter(c=>hasFunc('accounts',c.centre_id)).length>1&&live.some(c=>+zsFin(c).collected_amount>0)?`<button class="btn ghost" title="Move money that was put on the wrong sabha" onclick="zsMovePayModal('${did}')">Move a payment</button>`:''}
      <button class="btn ghost" title="The donor now belongs to another mandir" onclick="zsMoveDonorModal('${did}')">Move to another mandir</button>
      <button class="btn ghost" title="Combine this donor with a duplicate record" onclick="zsMergeModal('${did}')">Merge…</button>`:''}
    ${(d.email||d.mobile)&&(zsInviteable(did).length||zsPayOutstanding(did).length)?`<button class="btn ghost" onclick="zsContact('${did}')">Invite / remind</button>`:''}
    <button class="btn ghost" data-close>Close</button>`;
  modal(d.full_name,'Jholi Seva donor'+(d.ref?' · Ref '+d.ref:''),body,footer,'wide');
  const lc=(allC.find(c=>hasAnyFuncC(['accounts','network'],c.centre_id))||{}).centre_id||(hasAnyFuncC(['accounts','network'],d.home_centre_id)?d.home_centre_id:null);
  logLoad({donor_id:did},lc);
  donorReceipts(did);
}
async function donorReceipts(did){
  const box=el('rtsBox'); if(!box) return;
  const {data,error}=await sb.from('rts_payments').select('paid_on,amount,reference,status,raw,applied,unallocated,created_at,processed_at,matched_by').eq('donor_id',did).order('paid_on',{ascending:false}).limit(50);
  if(!el('rtsBox')) return;
  if(error||!(data||[]).length){ box.innerHTML='<span class="muted" style="font-size:13px">No NZ system receipts linked to this donor yet.</span>'; return; }
  box.classList.remove('muted');
  const ts=x=>x?new Date(x).toLocaleString('en-NZ',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}):'—';
  const paidTo=r=>(r.applied||[]).map(a=>{const c=S.zsCommits.find(x=>x.id===a.commitment_id); return c?`${esc(zsSabha(c.sabha_id).title)}, ${zsWhen(c)} ${fmtMoney2(a.amount)}`:fmtMoney2(a.amount);}).join('<br>');
  box.innerHTML=`<div class="twrap"><table><thead><tr><th>Paid on</th><th>Receipt</th><th class="right">Amount</th><th>Received from NZ system</th><th>Processed</th><th>Applied to</th><th>Status</th></tr></thead><tbody>${data.map(r=>`<tr><td>${r.paid_on?fmtDate(r.paid_on):'—'}</td>
    <td class="muted">${esc((r.raw&&(r.raw._receipt||r.raw.receipt_no||r.raw.receipt_id))||r.reference||'')}${r.raw&&r.raw._source==='rts-api'?'<div style="font-size:11.5px">NZ system push</div>':'<div style="font-size:11.5px">NZ system sheet</div>'}</td><td class="right">${fmtMoney2(r.amount)}</td>
    <td style="white-space:nowrap">${ts(r.created_at)}</td><td style="white-space:nowrap">${ts(r.processed_at)}${r.matched_by?`<div class="muted" style="font-size:11.5px">matched by ${esc(r.matched_by)}</div>`:''}</td>
    <td class="wrap" style="font-size:12.5px">${paidTo(r)||'<span class="muted">—</span>'}${r.raw&&r.raw._on_the_spot?'<div><span class="pill p-new">On-the-spot sevā</span></div>':''}</td>
    <td>${r.status==='applied'?'<span class="pill p-good">Applied</span>':'<span class="pill p-warn">'+esc(r.status||'To review')+'</span>'}${+r.unallocated>0?` <span class="muted">· ${fmtMoney2(r.unallocated)} waiting for a mandir</span>`:''}</td></tr>`).join('')}</tbody></table></div>`;
}
function zsDonorEdit(did){
  const d=did?zsDonor(did):{}; const cs=activeOnly(funcCentres('accounts'));
  if(did) closeModal();
  modal(did?'Edit donor':'Add donor','',`
    <div class="f2"><div class="fld"><label>Full name *</label><input id="dn_n" value="${esc(d.full_name)}"></div><div class="fld"><label>Name to display in sabha</label><input id="dn_d" value="${esc(d.display_name)}"></div></div>
    <div class="f3"><div class="fld"><label>Spouse name</label><input id="dn_s" value="${esc(d.spouse_name)}"></div><div class="fld"><label>Mobile</label><input id="dn_m" value="${esc(d.mobile)}"></div><div class="fld"><label>Email</label><input id="dn_e" value="${esc(d.email)}"></div></div>
    <div class="f2"><div class="fld"><label>Home mandir</label><select id="dn_h">${opts(S.centres.map(c=>[c.id,c.name]),d.home_centre_id||cs[0]?.id,'—')}</select></div><div></div></div>
    <div class="fld"><label>Notes</label><input id="dn_x" value="${esc(d.notes)}"></div>`,
    `<button class="btn ghost" ${did?`onclick="closeModal();zsDonorModal('${did}')"`:'data-close'}>Cancel</button><button class="btn" onclick="zsDonorSave('${did||''}')">Save</button>`);
}
async function zsDonorSave(did){
  const rec={full_name:el('dn_n').value.trim(),display_name:el('dn_d').value.trim()||null,spouse_name:el('dn_s').value.trim()||null,mobile:el('dn_m').value.trim()||null,email:el('dn_e').value.trim()||null,
    home_centre_id:+el('dn_h').value||null,notes:el('dn_x').value.trim()||null};
  if(!rec.full_name){toast('Name is required');return;}
  let id=did;
  try{ if(did){ const {error}=await sb.from('zs_donors').update(rec).eq('id',did); if(error) throw error; } else id=await zsNewDonor(rec); }
  catch(e){toast(e.message);return;}
  await reloadZholi(); closeModal(); renderView();
  if(did) zsDonorModal(id); else zsAddSabhasModal(id);
  toast('Donor saved');
}
function zsAddSabhasModal(did){
  closeModal();
  const cs=activeOnly(funcCentres('accounts')); const y=ZD.year||zsDefaultYear();
  modal('Add sevā',zsDonor(did).full_name,`
    <div class="row" style="margin-bottom:10px"><select id="ab_c" style="width:180px" onchange="zsAddSabhasList('${did}')">${opts(cs.map(c=>[c.id,c.name]),zsDonor(did).home_centre_id&&cs.some(c=>c.id===zsDonor(did).home_centre_id)?zsDonor(did).home_centre_id:cs[0]?.id)}</select>
      <select id="ab_y" style="width:100px" onchange="zsAddSabhasList('${did}')">${opts(zsYears(),y)}</select>
      <label style="margin:0;display:flex;gap:6px;align-items:center;font-weight:500"><input type="checkbox" id="ab_past" onchange="zsAddSabhasList('${did}')"> include past dates</label></div>
    <div id="ab_list"></div>`,
    `<input id="ab_an1" placeholder="Name 1 to announce (optional)" style="max-width:190px"><input id="ab_an2" placeholder="Name 2 (optional)" style="max-width:150px;margin-right:6px"><label style="margin:0 auto 0 0;display:flex;gap:8px;align-items:center;font-weight:500;font-size:13px"><input type="checkbox" id="ab_conf" checked> Email a Sabha Sponsorship confirmation</label><button class="btn ghost" onclick="closeModal();zsDonorModal('${did}')">Cancel</button><button class="btn" onclick="zsAddSabhas('${did}')">Add selected</button>`,'wide');
  zsAddSabhasList(did);
}
function zsAddSabhasList(did){
  const cid=+el('ab_c').value, y=+el('ab_y').value, past=el('ab_past').checked, t=todayISO();
  const taken=new Set(S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&!c.seva_date).map(c=>c.sabha_id));
  const list=S.zsSabhas.filter(s=>s.category!=='adhoc'&&s.centre_id===cid&&s.year===y&&(past||!zsFixed(s)||s.sabha_date>=t))
    .sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)||a.sabha_date.localeCompare(b.sabha_date));
  el('ab_list').innerHTML=SEVA_KEYS.map(k=>{const its=list.filter(s=>s.category===k); if(!its.length) return '';
    const fx=its.filter(s=>s.date_mode!=='pick').length;
    return `<div class="sect" style="margin-top:12px">${SEVA[k]}</div>${fx>1?selBar('abs_'+k):''}<div class="cgrid" style="max-height:none">${its.map(s=>s.date_mode==='pick'
      ?`<label style="grid-column:1/-1"><input type="checkbox" class="abs" value="${s.id}"> ${esc(s.title)} <span class="muted">${fmtMoney(s.price)} a day — date</span> ${zsPickField(s,'',`class="abd" data-id="${s.id}" style="width:170px" onchange="this.parentNode.querySelector('.abs').checked=!!this.value"`)}</label>`
      :`<label><input type="checkbox" class="abs abs_${k}" value="${s.id}"> ${zsFixed(s)?fmtDateS(s.sabha_date)+' · ':''}${esc(s.title)} <span class="muted">${zsFixed(s)?'':zsWhenS(s)+' · '}${fmtMoney(s.price)}</span></label>`).join('')}</div>`;}).join('')
    ||'<div class="muted">Nothing available — load the sevā schedule on the Sabhas page first.</div>';
  selCounts();
}
async function zsAddSabhas(did){
  const ids=[...document.querySelectorAll('.abs:checked')].map(x=>x.value);
  if(!ids.length){toast('Tick at least one sevā');return;}
  const rows=[];
  const an=annRead('ab_an');
  for(const id of ids){ const s=zsSabha(id); const r={donor_id:did,sabha_id:id,centre_id:s.centre_id,year:s.year,source:'staff',display_name:an||null,name_provided:!!an};
    if(s.date_mode==='pick'){ const d=document.querySelector(`.abd[data-id="${id}"]`)?.value; if(!d){toast('Choose a date for '+s.title);return;} r.seva_date=d; }
    rows.push(r); }
  const {data:ins,error}=await sb.from('zs_commitments').insert(rows).select('id'); if(error){toast(error.message.includes('duplicate')?'This donor already has one of those sevā':error.message);return;}
  const conf=el('ab_conf')?.checked;
  await reloadZholi(); closeModal(); renderView(); zsDonorModal(did); toast(`${rows.length} added`,'ok');
  if(conf) zsCounterConfirm((ins||[]).map(x=>x.id),did);
}
/* Sabha Sponsorship confirmation (over-the-counter sponsors) — same as the Jholi Seva confirmation, worded for a sponsorship */
async function zsCounterConfirm(ids,did){
  if(!ids||!ids.length) return;
  if(did&&!zsDonor(did).email){ toast('No email address for this donor, so no confirmation was sent'); return; }
  const {data,error}=await sb.functions.invoke('send-email',{body:{mode:'zs_counter_confirm',commitment_ids:ids}});
  if(error||data?.error) toast('The confirmation email could not be sent. You can send it again from the sponsor’s invitation window.');
  else if(data?.skipped) toast('No email address for this donor, so no confirmation was sent');
  else if(data?.paused) toast('Emails are paused for testing, so the confirmation was not sent');
  else toast('Sabha Sponsorship confirmation emailed','ok');
  try{ await reloadEmails(); }catch(_){}
}
let PMB=null;
const pmBack=()=>{ const b=PMB; PMB=null; if(b&&b.back&&b.back.startsWith('sabha:')) zsSabhaModal(b.back.slice(6)); else zsDonorModal(b?b.did:null); };
function zsPaymentModal(did,only,back){
  PMB={did,back:back||''};
  const cs=S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&hasFunc('accounts',c.centre_id)&&+zsFin(c).collected_amount<+zsFin(c).amount)
    .sort((a,b)=>zsEff(a).localeCompare(zsEff(b))||String(a.created_at).localeCompare(String(b.created_at)));
  // opened from one sabha: tick just that one; otherwise tick them all. The amount follows what is ticked.
  const pick=only&&cs.some(c=>c.id===only)?[only]:cs.map(c=>c.id), def=sum(cs.filter(c=>pick.includes(c.id)),zsOut);
  closeModal();
  modal('Record manual payment',zsDonor(did).full_name,`
    <p class="muted" style="margin-top:0;font-size:13px">${cs.length>1?'Tick the sabha(s) this payment is for. The amount is applied to the earliest first — or type how much goes to each sabha.':'The payment is applied to this sabha.'}</p>
    <div class="f2"><div class="fld"><label>Amount received ($)</label><input id="pm_a" type="number" min="0" step="0.01" value="${def.toFixed(2)}" oninput="PMB.manual=null;zsPayTotal()"></div>
      <div class="fld"><label>Date received</label><input id="pm_d" type="date" value="${todayISO()}"></div></div>
    <div class="twrap"><table><thead><tr>${cs.length>1?'<th style="width:1%"><input type="checkbox" id="pm_all" title="Select all" onchange="zsPayPickAll(this.checked)"></th>':''}<th>Sabha</th><th class="right">Due</th><th class="right">This payment</th></tr></thead><tbody id="pm_rows"></tbody></table></div>
    <div id="pm_t" style="margin-top:8px;font-size:13px"></div>`,
    `<button class="btn ghost" onclick="closeModal();pmBack()">Cancel</button><button class="btn" onclick="zsSavePayment('${did}')">Record manual payment</button>`);
  PMB.cs=cs.map(c=>c.id); PMB.sel=new Set(pick); PMB.multi=cs.length>1; zsPayTotal();
}
function zsPayPick(id,on){ on?PMB.sel.add(id):PMB.sel.delete(id); zsPayDefault(); }
function zsPayPickAll(on){ PMB.sel=new Set(on?PMB.cs:[]); zsPayDefault(); }
function zsPayDefault(){ el('pm_a').value=sum(PMB.cs.filter(id=>PMB.sel.has(id)).map(id=>S.zsCommits.find(x=>x.id===id)),zsOut).toFixed(2); zsPayTotal(); }
/* the split: typed per sabha (PMB.manual), or the amount received applied earliest first across the ticked sabhas */
function zsPayAlloc(){
  if(PMB.manual){ return PMB.cs.map(id=>{const c=S.zsCommits.find(x=>x.id===id), due=zsOut(c), pay=PMB.sel.has(id)?Math.round(Math.max(0,PMB.manual.get(id)||0)*100)/100:0; return {c,due,pay};})
    .concat([{extra:PMB.cs.reduce((t,id)=>{const c=S.zsCommits.find(x=>x.id===id); const v=PMB.sel.has(id)?Math.max(0,PMB.manual.get(id)||0):0; return t+Math.max(0,v-zsOut(c));},0)}]); }
  let left=Math.max(0,+(el('pm_a')||{}).value||0); return PMB.cs.map(id=>{const c=S.zsCommits.find(x=>x.id===id), due=zsOut(c), pay=PMB.sel.has(id)?Math.min(due,left):0; left=Math.round((left-pay)*100)/100; return {c,due,pay};}).concat([{extra:left}]); }
function zsPaySplit(id,v){ if(!PMB.manual) PMB.manual=new Map(zsPayAlloc().slice(0,-1).map(x=>[x.c.id,x.pay]));
  PMB.manual.set(id,+v||0); if(+v>0) PMB.sel.add(id);
  el('pm_a').value=[...PMB.manual].filter(([k])=>PMB.sel.has(k)).reduce((t,[,x])=>t+(+x||0),0).toFixed(2); zsPayTotal(); }
function zsPayTotal(){ const A=zsPayAlloc(), extra=A.pop().extra;
  el('pm_rows').innerHTML=A.map(({c,due,pay})=>`<tr class="${pay>=due-Math.min(ZS_TOL,due-0.01)&&pay>0?'paidfull':pay>0?'paidpart':''}">${PMB.multi?`<td><input type="checkbox" ${PMB.sel.has(c.id)?'checked':''} onchange="zsPayPick('${c.id}',this.checked)" aria-label="Include this sabha"></td>`:''}<td>${zsWhen(c)} · ${esc(zsSabha(c.sabha_id).title)} <span class="muted">· ${esc(centreName(c.centre_id))}</span></td><td class="right">${fmtMoney2(due)}</td><td class="right" style="white-space:nowrap"><input type="number" min="0" step="0.01" value="${pay?pay.toFixed(2):''}" placeholder="0.00" style="width:96px;text-align:right" aria-label="Amount for this sabha" onchange="zsPaySplit('${c.id}',this.value)">${pay>0?(pay>=due-Math.min(ZS_TOL,due-0.01)?' <span class="pill p-good">Fully paid</span>':' <span class="pill p-warn">Part paid</span>'):''}</td></tr>`).join('');
  if(el('pm_all')){ el('pm_all').checked=PMB.sel.size===PMB.cs.length; el('pm_all').indeterminate=PMB.sel.size>0&&PMB.sel.size<PMB.cs.length; }
  el('pm_t').innerHTML=!PMB.sel.size?`<span class="muted">Tick at least one sabha.</span>`:extra>0.005?`<span style="color:var(--bad)">${fmtMoney2(extra)} is more than what is due on the ticked sabha(s) — reduce the amount, or tick another sabha.</span>`:''; }
async function zsSavePayment(did){
  const A=zsPayAlloc(), extra=A.pop().extra, use=A.filter(x=>x.pay>0);
  if(!PMB.sel.size){toast('Tick the sabha this payment is for');return;}
  if(!use.length){toast('Enter the amount received');return;}
  if(extra>0.005){toast('The amount is more than what is due on the ticked sabha(s)');return;}
  const dt=el('pm_d').value||todayISO();
  for(const {c,pay} of use){ const f=zsFin(c);
    const {error}=await sb.from('zs_finance').update({collected_amount:Math.round((+f.collected_amount+pay)*100)/100,collected_date:dt,method:PAY_MANUAL,updated_by:S.me.id}).eq('commitment_id',c.id);
    if(error){toast(error.message);return;} }
  await sb.from('contact_log').insert({donor_id:did,centre_id:use[0].c.centre_id,method:'note',contact_on:dt,created_by:S.me.id,created_by_name:(S.profile&&S.profile.full_name)||S.me.email,
    notes:`Manual payment of ${fmtMoney2(sum(use,x=>x.pay))} recorded: `+use.map(x=>`${zsSabha(x.c.sabha_id).title}, ${zsWhen(x.c)} ${fmtMoney2(x.pay)}`).join('; ')});
  delete HLOG[did]; await reloadZholi(); closeModal(); renderView(); pmBack(); toast('Manual payment recorded','ok');
}
function zdPop(toggle){ const q=el('zd_q'); if(!q) return;
  comboPop(q,donorFind(q.value).map(d=>({label:d.full_name||'—',tag:d.ref||'',sub:[d.mobile,d.email].filter(Boolean).join(' · '),open:()=>zsDonorModal(d.id)})),toggle); }
