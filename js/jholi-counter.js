/* Sponsorship Reporting Portal — js/jholi-counter.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   JHOLI SEVA — COUNTER SEVĀ: look up (or add) the donor, pick sevā, take payment — one screen
   ======================================================================= */
let CT={};
function zsCounter(did,sabhaId){
  const cs=activeOnly(funcCentres('accounts')); const s0=sabhaId?zsSabha(sabhaId):null;
  CT={receipt:null,pre:null,did:did||null,isNew:false,q:'',centre:s0?s0.centre_id:(+ZF.centre||+ZD.centre||(cs.find(c=>S.zsSabhas.some(x=>x.centre_id===c.id&&!x.mandal_id))||cs[0]||{}).id),mandal:s0?(s0.mandal_id||''):'',year:s0?s0.year:zsDefaultYear(),sel:new Map(),amtEdited:false,back:sabhaId?'sabha:'+sabhaId:''};
  if(s0) CT.sel.set(s0.id,{date:''});
  closeModal();
  modal('Counter sevā','',`
    <div id="ct_rcpt" class="hidden" style="margin-bottom:12px"></div>
    <div class="sect" style="margin-top:0">1 · Donor</div><div id="ct_donor"></div>
    <div class="sect">2 · Sevā</div>
    <div class="row" style="margin-bottom:8px"><span id="ct_mw"></span>${cs.length>1?`<select id="ct_c" style="width:180px" onchange="CT.centre=+this.value;CT.mandal='';CT.sel.clear();ctList()">${opts(cs.map(c=>[c.id,c.name]),CT.centre)}</select>`:''}
      <select id="ct_y" style="width:100px" onchange="CT.year=+this.value;CT.sel.clear();ctList()">${opts(zsYears(),CT.year)}</select>
      <select id="ct_k" style="width:180px" onchange="CT.kind=this.value;ctList()">${opts(SEVA_KEYS.map(k=>[k,SEVA[k]]),'','All sevā types')}</select>
      <label style="margin:0;display:flex;gap:6px;align-items:center;font-weight:500"><input type="checkbox" id="ct_past" onchange="ctList()"> include past dates</label></div>
    <div id="ct_list"></div>
    <div class="fld" style="margin-top:10px"><label>Name(s) to announce in the sabha <span class="muted" style="font-weight:400">· for the sevā ticked above; leave blank if not given yet</span></label>${annFields('ct_an','')}</div>
    <div class="sect" id="ct_paysect">3 · Payment</div>
    <div id="ct_payinfo" class="muted" style="font-size:13px;line-height:1.55">Issue the receipt in NZ system as usual. The sevā is marked paid automatically when the NZ system receipt reaches the portal (matched by the donor’s reference, mobile, email or name) — nothing to record here, so a payment is never counted twice.</div>
`,
    `<button class="btn ghost" onclick="closeModal();${sabhaId?`zsSabhaModal('${sabhaId}')`:'renderView()'}">Cancel</button>
     <div class="ct-total" id="ct_tot"></div><button class="btn" id="ct_save" onclick="ctSave()">Save sevā</button>`,'wide');
  ctDonor(); ctList();
}
/* NZ system receipt with no sevā yet (e.g. an over-the-counter sponsor): new sponsorship, donor details and amount filled in from NZ system */
function zsCounterFromReceipt(rid,did){
  const x=RT.rows.find(r=>r.id===rid); closeModal(true);
  const dup=did?zsDonor(did):Object.values(S.zsDonors).find(d=>(x.email&&emailsOf(d.email).includes(String(x.email).toLowerCase()))||(x.mobile&&normMob(x.mobile)&&normMob(d.mobile)===normMob(x.mobile)));
  zsCounter(dup?dup.id:null,null);
  CT.receipt=rid; CT.back='rts'; if(x.centre_id&&S.centres.some(c=>c.id===x.centre_id)){ CT.centre=x.centre_id; if(el('ct_c')) el('ct_c').value=x.centre_id; }
  if(!dup){ CT.isNew=true; CT.q=x.payer_name||''; CT.pre={m:x.mobile||'',e:x.email||''}; }
  el('ct_payinfo').classList.add('hidden'); el('ct_paysect')?.classList.add('hidden'); el('ct_rcpt').classList.remove('hidden');
  el('ct_rcpt').innerHTML=`<div class="note">Paid by NZ system receipt ${esc((x.raw||{})._receipt||'')} — <b>${fmtMoney2(x.amount)}</b>${x.paid_on?' on '+fmtDateS(x.paid_on):''}. It is put on the sevā you tick, earliest first; anything over is recorded as a Sabha Sponsorship ad-hoc amount.<div id="ct_rcpt_bal" style="margin-top:6px"></div></div>`; ctTotal();
  CT.amtEdited=true; ctDonor(); ctList();
}
function ctDonor(){
  const box=el('ct_donor'); if(!box) return;
  if(CT.did){ const d=zsDonor(CT.did), past=S.zsCommits.filter(c=>c.donor_id===CT.did&&zsLive(c)).length;
    box.innerHTML=`<div class="ctcard"><div><b>${esc(d.full_name)}</b>${d.display_name&&d.display_name!==d.full_name?` <span class="muted">· shown as ${esc(d.display_name)}</span>`:''}
      <div class="muted" style="font-size:13px">${[d.mobile,d.email,centreName(d.home_centre_id)].filter(x=>x&&x!=='—').map(esc).join(' · ')}${past?` · ${past} sevā on record`:''}</div></div>
      <button class="linkish" onclick="CT.did=null;CT.isNew=false;ctDonor();ctList()">Change</button></div>`; return; }
  if(CT.isNew){ box.innerHTML=`<div class="newbox"><div class="newbox-h"><span class="pill p-new">New donor</span> Adding a donor who isn’t on file yet</div><div class="f2"><div class="fld"><label>Full name *</label><input id="ct_n" value="${esc(CT.q)}"></div><div></div></div>
      <div class="f2"><div class="fld"><label>Mobile</label><input id="ct_m" type="tel" value="${esc((CT.pre||{}).m||'')}"></div><div class="fld"><label>Email</label><input id="ct_e" type="email" value="${esc((CT.pre||{}).e||'')}"></div></div>
      </div><button class="linkish" onclick="CT.isNew=false;ctDonor()">Search existing donors instead</button>`; return; }
  box.innerHTML=`${comboIn('ct_q','Search by name, mobile, email or ref…',CT.q,'CT.q=this.value;ctSearch()','CT.all=!CT.all;ctSearch()',CT.all,'if(!CT.all){CT.all=true;ctSearch()}')}
    <div id="ct_res" class="ctres"></div>`;
  if(CT.all===undefined) CT.all=true; ctSearch(); setTimeout(()=>el('ct_q')?.focus(),50);
}
/* donor look-up shared by Counter sevā, Assign donor and Merge: every donor, A–Z; typing narrows by name, ref, email or mobile */
function donorFind(q,skip){ q=(q||'').trim().toLowerCase(); const qd=q.replace(/\D/g,'');
  return Object.values(S.zsDonors).filter(d=>d.id!==skip&&(!q||(d.full_name+' '+(d.display_name||'')+' '+(d.email||'')+' '+(d.ref||'')).toLowerCase().includes(q)||(qd.length>=3&&[d.mobile,...(d.alt_mobiles||[])].some(m=>normMob(m).includes(qd)))))
    .sort((a,b)=>(a.full_name||'').localeCompare(b.full_name||'')); }
const comboIn=(id,ph,val,oninput,toggle,open,focus)=>`<div class="combo"><input id="${id}" placeholder="${ph}" value="${esc(val||'')}" oninput="${oninput}" ${focus?`onfocus="${focus}" onclick="${focus}"`:''} autocomplete="off"><button type="button" class="combo-arrow${open?' open':''}" title="${open?'Hide':'Show'} all donors" onclick="${toggle}">▾</button></div>`;
const comboArrow=(id,open)=>{ const b=el(id)?.nextElementSibling; if(b){ b.classList.toggle('open',!!open); b.title=(open?'Hide':'Show')+' all donors'; } };
const comboHint=n=>`<div class="muted" style="padding:8px 2px;font-size:13px">Click in the box (or ▾) to pick from all ${n} donors, or type a name, mobile, email or ref.`;
function ctSearch(){
  const r=el('ct_res'); if(!r) return; const q=CT.q.trim(); comboArrow('ct_q',CT.all);
  if(!q&&!CT.all){ r.innerHTML=comboHint(Object.keys(S.zsDonors).length)+` <button class="linkish" onclick="CT.isNew=true;ctDonor()">+ New donor</button></div>`; return; }
  const hits=donorFind(q);
  r.innerHTML=hits.slice(0,400).map(d=>`<button type="button" class="ctrow" onclick="CT.did='${d.id}';ctDonor();ctList()"><b>${esc(d.full_name)} <span class="muted" style="font-weight:400">${esc(d.ref||'')}</span></b><span>${[d.display_name&&d.display_name!==d.full_name?d.display_name:'',d.mobile,d.email].filter(Boolean).map(esc).join(' · ')}</span></button>`).join('')
    +(hits.length>400?`<div class="muted" style="font-size:12px;padding:4px 2px">Showing 400 of ${hits.length} — type to narrow.</div>`:'')+(q&&!hits.length?`<div class="muted" style="padding:4px 2px;font-size:13px">No donor found.</div>`:'')
    +`<button type="button" class="ctrow new" onclick="CT.isNew=true;ctDonor()"><b>+ New donor${q?` “${esc(CT.q.trim())}”`:''}</b><span>Not on file — add their details</span></button>`;
}
function ctList(){
  const box=el('ct_list'); if(!box) return; const t=todayISO(), past=el('ct_past')?.checked;
  const taken=new Set(CT.did?S.zsCommits.filter(c=>c.donor_id===CT.did&&zsLive(c)&&!c.seva_date).map(c=>c.sabha_id):[]);
  const ms=zsMandalsOf([CT.centre]).filter(m=>S.zsSabhas.some(x=>x.mandal_id===m.id));
  el('ct_mw').innerHTML=ms.length?`<select style="width:200px" onchange="CT.mandal=this.value;CT.sel.clear();ctList()">${opts([['',centreName(CT.centre)+' mandir'],...ms.map(m=>[m.id,m.name+' mandal'])],CT.mandal)}</select>`:'';
  if(CT.mandal&&!ms.some(m=>m.id===CT.mandal)) CT.mandal='';
  if(!CT.sel.size&&!S.zsSabhas.some(s=>s.centre_id===CT.centre&&s.year===CT.year)){ const ys=[...new Set(S.zsSabhas.filter(s=>s.centre_id===CT.centre).map(s=>s.year))].sort((a,b)=>b-a); if(ys.length){ CT.year=ys[0]; if(el('ct_y')) el('ct_y').value=CT.year; } }
  const list=S.zsSabhas.filter(s=>s.category!=='adhoc'&&s.centre_id===CT.centre&&(s.mandal_id||'')===CT.mandal&&s.year===CT.year&&(!CT.kind||s.category===CT.kind)&&(past||!zsFixed(s)||s.sabha_date>=t||CT.sel.has(s.id)))
    .sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)||a.sabha_date.localeCompare(b.sabha_date));
  CT.list=list;
  const nSel=CT.sel.size;
  box.innerHTML=!list.length&&!nSel?'<div class="muted">Nothing open for this centre and year — load the sevā schedule first.</div>'
   :`<div class="msel-wrap"><button type="button" class="msel${CT.open?' open':''}" onclick="CT.open=!CT.open;ctList()"><span id="ct_msel_l">${nSel?`${nSel} sevā chosen`:'Choose sabha / sevā…'}</span><span class="msel-arrow">▾</span></button>
     ${CT.open?`<div class="msel-panel"><input id="ct_f" placeholder="Find a sabha or date…" value="${esc(CT.f||'')}" oninput="CT.f=this.value;ctPanel()" autocomplete="off"><div id="ct_panel" class="msel-list"></div>
       <div class="row" style="justify-content:space-between;margin-top:8px"><span class="muted" style="font-size:12.5px">Tick as many as the donor wants.</span><button type="button" class="btn sm" onclick="CT.open=false;ctList()">Done</button></div></div>`:''}</div>
     <div id="ct_chips" class="ct-chips"></div>`;
  if(CT.open){ ctPanel(); setTimeout(()=>el('ct_f')?.focus(),30); }
  ctChips();
  ctTotal();
}
function ctTick(id,on){ if(on) CT.sel.set(id,CT.sel.get(id)||{date:''}); else CT.sel.delete(id); ctChips(); ctTotal(); }
/* the open drop-down: every sevā for the chosen centre/year, grouped by type, with tick boxes */
function ctPanel(){
  const p=el('ct_panel'); if(!p) return; const q=(CT.f||'').trim().toLowerCase(), top=p.scrollTop;
  const list=(CT.list||[]).filter(x=>!q||(x.title+' '+(zsFixed(x)?fmtDateS(x.sabha_date)+' '+fmtDate(x.sabha_date):'')+' '+(SEVA[x.category]||'')).toLowerCase().includes(q));
  p.innerHTML=SEVA_KEYS.map(k=>{const its=list.filter(x=>x.category===k); if(!its.length) return '';
    return `<div class="msel-h">${SEVA[k]} <span class="muted">· ${fmtMoney(its[0].price)}${its.some(x=>+x.price!==+its[0].price)?'+':''}</span></div>${its.map(x=>{
      const on=CT.sel.has(x.id), mineN=CT.did?S.zsCommits.filter(c=>c.sabha_id===x.id&&c.donor_id===CT.did&&zsLive(c)).length:0, n=S.zsCommits.filter(c=>c.sabha_id===x.id&&zsLive(c)).length;
      return `<label class="msel-row"><input type="checkbox" ${on?'checked':''} onchange="ctTick('${x.id}',this.checked)"><span>${zsFixed(x)?`<b>${fmtDateS(x.sabha_date)}</b> · `:''}${esc(x.title)} <span class="muted">${zsFixed(x)?'':(x.date_mode==='pick'?'choose a date · ':zsWhenS(x)+' · ')}${fmtMoney(x.price)}${mineN?` · they already have ${mineN>1?mineN+' of these':'this'}`:n?` · ${n} sponsor${n>1?'s':''}`:''}</span></span></label>`;}).join('')}`;}).join('')
    ||'<div class="muted" style="padding:8px">Nothing matches.</div>';
  p.scrollTop=top;
}
/* what's chosen, as removable chips; a choose-a-date sevā shows its date box here */
function ctChips(){
  const box=el('ct_chips'); if(!box) return; const ids=[...CT.sel.keys()].map(zsSabha).filter(x=>x&&x.id)
    .sort((a,b)=>(a.sabha_date||'').localeCompare(b.sabha_date||''));
  if(el('ct_msel_l')) el('ct_msel_l').textContent=ids.length?`${ids.length} sevā chosen`:'Choose sabha / sevā…';
  box.innerHTML=ids.map(x=>`<span class="ct-chip">${zsFixed(x)?`<b>${fmtDateS(x.sabha_date)}</b> · `:''}${esc(x.title)} <span class="muted">${fmtMoney(x.price)}</span>${x.date_mode==='pick'?` ${zsPickField(x,(CT.sel.get(x.id)||{}).date||'',`style="width:160px;padding:4px 8px;height:auto" onchange="CT.sel.set('${x.id}',{date:this.value})"`)}`:''}<button type="button" title="Remove" onclick="ctTick('${x.id}',false);ctPanel()">×</button></span>`).join('');
}
function ctTotal(){
  const t=sum([...CT.sel.keys()],id=>+zsSabha(id).price||0), n=CT.sel.size;
  const rx=CT.receipt?RT.rows.find(r=>r.id===CT.receipt):null; let rb='';
  if(rx){ const d=Math.round((+rx.amount-t)*100)/100;
    rb=d>0?`<span class="rcpt-bal under" title="This much of the receipt isn’t on a sevā yet — it will be recorded as a Sabha Sponsorship ad-hoc amount">${fmtMoney2(d)} unallocated</span>`
      :d<0?`<span class="rcpt-bal over" title="The sevā ticked cost more than the receipt — the rest stays owing">${fmtMoney2(-d)} over receipt</span>`
      :`<span class="rcpt-bal even">Matches receipt ✓</span>`; }
  el('ct_tot').innerHTML=(n?`<span>${n} sevā</span><b>${fmtMoney2(t)}</b>`:'')+rb;
  const rs=el('ct_rcpt_bal'); if(rs) rs.innerHTML=rb?`${n?`${n} sevā ticked · ${fmtMoney2(t)} — `:'Nothing ticked yet — '}${rb}`:'';

}
async function ctSave(){
  if(!CT.sel.size){toast('Tick at least one sevā');return;}
  const btn=el('ct_save'); btn.disabled=true; const fail=m=>{toast(m);btn.disabled=false;};
  let did=CT.did;
  if(!did){
    if(!CT.isNew) return fail('Choose the donor, or add a new one');
    const n=el('ct_n').value.trim(); if(!n) return fail('Enter the donor\'s name');
    const m=el('ct_m').value.trim(), e=el('ct_e').value.trim();
    const dup=Object.values(S.zsDonors).find(d=>(e&&emailsOf(d.email).includes(e.toLowerCase()))||(m&&normMob(m)&&normMob(d.mobile)===normMob(m)));
    if(dup&&confirm(`${dup.full_name} is already on file with this ${e&&emailsOf(dup.email).includes(e.toLowerCase())?'email':'mobile'}. Use that donor?`)){ did=dup.id; }
    else { const nid=crypto.randomUUID();   // id made here: the new row can't be read back until the statement ends
      const r=await sb.from('zs_donors').insert({id:nid,full_name:n,mobile:m||null,email:e||null,home_centre_id:CT.centre});
      if(r.error) return fail(r.error.message); did=nid; }
  }
  const rows=[];
  const an=annRead('ct_an');
  for(const [id,o] of CT.sel){ const s=zsSabha(id); const r={donor_id:did,sabha_id:id,centre_id:s.centre_id,year:s.year,source:'staff',display_name:an||null,name_provided:!!an};
    if(s.date_mode==='pick'){ if(!o.date) return fail('Choose a date for '+s.title); r.seva_date=o.date; } rows.push(r); }
  const ins=await sb.from('zs_commitments').insert(rows).select('id,sabha_id,seva_date');
  if(ins.error) return fail(ins.error.message);
  let paid=0;
  if(CT.receipt){   // paid by an NZ system receipt: put the receipt on the new sevā, earliest first
    const x=RT.rows.find(r=>r.id===CT.receipt); let left=+x.amount; const alloc=[];
    ins.data.map(c=>({...c,eff:c.seva_date||zsSabha(c.sabha_id).sabha_date,price:+zsSabha(c.sabha_id).price||0})).sort((a,b)=>a.eff.localeCompare(b.eff))
      .forEach(c=>{ const p=Math.min(c.price,left); if(p>0.004){ alloc.push({commitment_id:c.id,amount:Math.round(p*100)/100}); left-=p; } });
    const r=await sb.rpc('rts_assign',{p_row:CT.receipt,p_donor:did,p_alloc:alloc}); if(r.error) return fail(r.error.message);
    paid=sum(alloc,a=>a.amount); await rtLoad();
  }
  await reloadZholi(); closeModal(); renderView();
  if(CT.back.startsWith('sabha:')) zsSabhaModal(CT.back.slice(6)); else if(CT.back==='rts'){} else zsDonorModal(did);
  toast(`${rows.length} sevā recorded${paid?' · '+fmtMoney2(paid)+' received':''}`,'ok');
  ctAskConfirm(ins.data.map(c=>c.id),did,rows.length);
}

/* after a counter sevā is saved: ask whether to email the donor a Sabha Sponsorship confirmation */
let CTC=null;
function ctAskConfirm(ids,did,n){
  const d=zsDonor(did)||{}; const to=emailsOf(d.email||'')[0];
  if(!to){ toast(`${d.full_name||'This donor'} has no email address — no confirmation sent`); return; }
  CTC={ids,did};
  modal('Email a confirmation?','',`<p style="margin:0 0 8px;font-size:15px">Sabha sponsorship recorded for <b>${esc(d.full_name)}</b> (${n} sevā).</p>
    <p style="margin:0">Would you like to email them a <b>Sabha Sponsorship confirmation</b>?</p>
    <div class="muted" style="margin-top:8px">It goes to <b>${esc(to)}</b>.</div>`,
    `<button class="btn ghost" onclick="CTC=null;closeModal(true)">No, don’t email</button><button class="btn" onclick="const c=CTC;CTC=null;closeModal(true);zsCounterConfirm(c.ids,c.did)">Yes, email the donor</button>`,'',true);
}
