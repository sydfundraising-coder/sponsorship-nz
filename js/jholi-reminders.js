/* Sponsorship Reporting Portal — js/jholi-reminders.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   ZHOLI SEVA — payment reminders (one email per donor) & invitations
   ======================================================================= */
const zsOut = c => Math.max(0,(+zsFin(c).amount||0)-(+zsFin(c).collected_amount||0));
function zsPayOutstanding(did,until){
  return S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&hasFunc('accounts',c.centre_id)&&zsOut(c)>0.005&&(!until||zsEff(c)<=until))
    .sort((a,b)=>zsEff(a).localeCompare(zsEff(b)));
}
function zsPayVars(did,until){
  const d=zsDonor(did), out=zsPayOutstanding(did,until), c0=out[0]||{};
  return {name:d.full_name, display_name:d.display_name||d.full_name, centre:centreName(c0.centre_id), mandir:mandirOf(c0.centre_id), donor_ref:d.ref||'',
    year:[...new Set(out.map(c=>c.year))].join(' & '), outstanding:fmtMoney2(sum(out,zsOut)), sabha_count:String(out.length),
    sabha_list:out.map(c=>{const s=zsSabha(c.sabha_id); return `• ${zsWhen(c)} — ${s.title}, ${centreName(c.centre_id)} · ${fmtMoney2(zsOut(c))}`;}).join('\n'),
    payment_details:(centreRec(c0.centre_id).payment_details||''),
    sabha_change:out.map(zsChangeNote).filter(Boolean).filter((v,i,A)=>A.indexOf(v)===i).join('\n\n')};
}
function zsPayReminder(dids,back,until){
  const rec=dids.map(did=>{const out=zsPayOutstanding(did,until); if(!out.length) return null; const d=zsDonor(did);
    return {record_id:out[0].id,centre_id:out[0].centre_id,to:firstEmail(d.email),name:d.full_name,label:d.full_name+' · '+fmtMoney2(sum(out,zsOut)),vars:zsPayVars(did,until)};}).filter(Boolean);
  if(!rec.length){toast('Nothing outstanding for these donors');return;}
  REFRESH_HOOK=back||(()=>renderView());
  openComposer({module:'zholi',kind:'zs_payment',title:'Payment reminder'+(rec.length>1?` — ${rec.length} donors`:' — '+rec[0].name),recipients:rec});
}
function zsNextCommit(did){
  const t=todayISO();
  return S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&zsFixed(zsSabha(c.sabha_id))&&zsEff(c)>=t&&zsCentres().some(x=>x.id===c.centre_id))
    .sort((a,b)=>zsEff(a).localeCompare(zsEff(b)))[0];
}
function zsInviteNext(dids){
  const cm=dids.map(zsNextCommit).filter(Boolean);
  if(!cm.length){toast('No upcoming sabhas for these donors');return;}
  zsInvite(cm,'Invite to their next sabha');
}
/* sabhās a donor sponsors that can be invited to (dated sevās, this user's centres) */
function zsInviteable(did,past){
  const t=todayISO();
  return S.zsCommits.filter(c=>c.donor_id===did&&zsLive(c)&&zsFixed(zsSabha(c.sabha_id))&&zsCentres().some(x=>x.id===c.centre_id)&&(past||zsEff(c)>=t))
    .sort((a,b)=>past?zsEff(b).localeCompare(zsEff(a)):zsEff(a).localeCompare(zsEff(b)));
}
/* One place to contact a donor: choose invitation (and which sabhā) or payment reminder, then email or WhatsApp. */
let ZC={};
function zsContact(did,mode){
  const d=zsDonor(did), pay=zsPayOutstanding(did), inv=zsInviteable(did,ZC.past&&ZC.did===did);
  if(ZC.did!==did) ZC={did,past:false,cid:''};
  ZC.mode=mode||ZC.mode||(inv.length?'invite':'pay'); if(ZC.mode==='pay'&&!pay.length) ZC.mode='invite'; if(ZC.mode==='invite'&&!inv.length&&pay.length&&!ZC.past) ZC.mode='pay';
  if(!inv.some(c=>c.id===ZC.cid)) ZC.cid=(inv[0]||{}).id||'';
  closeModal();
  modal('Invite / remind',d.full_name,`
    <div class="seg" style="margin-bottom:16px">${[['invite','Invitation to a sabhā'],pay.length?['pay','Payment reminder']:null].filter(Boolean)
      .map(([k,v])=>`<button type="button" class="${ZC.mode===k?'on':''}" onclick="zsContact('${did}','${k}')">${v}</button>`).join('')}</div>
    ${ZC.mode==='invite'?`<div class="fld"><label>Which sabhā are you inviting them to?</label>
        ${inv.length?`<select id="zc_c" onchange="ZC.cid=this.value;zcText()">${opts(inv.map(c=>{const s=zsSabha(c.sabha_id); return [c.id,`${zsWhen(c)} — ${s.title} · ${centreName(c.centre_id)}${c.invited_at?' (invited '+fmtDateS(c.invited_at)+')':''}`];}),ZC.cid)}</select>`
          :'<div class="muted">No upcoming sabhā sponsored by this donor.</div>'}
        <label style="display:flex;gap:7px;align-items:center;font-weight:500;margin-top:8px"><input type="checkbox" ${ZC.past?'checked':''} onchange="ZC.past=this.checked;zsContact('${did}','invite')"> Include past sabhās</label></div>`
      :`<div class="note" style="margin-bottom:14px">Outstanding <b>${fmtMoney2(sum(pay,zsOut))}</b> across ${pay.length} sevā${pay.length>1?'s':''}.</div>`}
    <div class="fld"><label>Message <span class="muted" style="font-weight:400">· used for WhatsApp; the email draft opens on the next screen</span></label>
      <textarea id="zc_t" rows="15"></textarea></div>`,
    `<button class="btn ghost" style="margin-right:auto" onclick="closeModal();zsDonorModal('${did}')">Back</button>
     ${d.mobile?`<button class="btn wa" onclick="zcWa()">WhatsApp</button>`:''}
     ${d.email?`<button class="btn" onclick="zcEmail()">Draft email</button>`:''}`,'wide');
  zcText();
}
function zcText(){
  const box=el('zc_t'); if(!box) return;
  if(ZC.mode==='pay'){ const pay=zsPayOutstanding(ZC.did); box.value=pay.length?fill(tplFor('zholi','zs_payment',pay[0].centre_id).body,zsPayVars(ZC.did)):''; return; }
  const c=S.zsCommits.find(x=>x.id===ZC.cid); box.value=c?fill(tplFor('zholi','zs_invite',c.centre_id).body,zsVars(c)):'';
}
function zcEmail(){
  const did=ZC.did, back=()=>{renderView();zsDonorModal(did);};
  if(ZC.mode==='pay'){ closeModal(); zsPayReminder([did],back); return; }
  const c=S.zsCommits.find(x=>x.id===ZC.cid); if(!c){toast('Choose a sabhā');return;}
  zsInvite([c],'Sabhā invitation — '+zsSabha(c.sabha_id).title,back);
}
async function zcWa(){
  const d=zsDonor(ZC.did), txt=el('zc_t').value.trim(); if(!txt){toast('Choose a sabhā first');return;}
  window.open(waLink(d.mobile,txt),'_blank','noopener');
  if(ZC.mode==='invite'&&ZC.cid){ await zsAfterSend([ZC.cid],'whatsapp'); }
}
function zsInvite(cm,title,back){
  REFRESH_HOOK=back||(()=>renderView()); closeModal();
  openComposer({module:'zholi',kind:'zs_invite',title:title||'Sabhā invitation',recipients:zsRecipients(cm),
    after:async ok=>{ await zsAfterSend(ok,'email'); }});
}
function zsDonorEmailChooser(){
  const rows=zsDonorRows(); const acc=zsAccAny();
  const o=[['invite','Invitation — each donor\'s next sabhā'],['sabha','Invitation — a sabhā I choose']]; if(acc) o.unshift(['pay','Payment reminder (donors with a balance)']);
  const ids=new Set(rows.map(r=>r.d.id)), t=todayISO();
  const sabs=S.zsSabhas.filter(s=>zsFixed(s)&&s.sabha_date>=t&&S.zsCommits.some(c=>c.sabha_id===s.id&&zsLive(c)&&ids.has(c.donor_id))).sort((a,b)=>a.sabha_date.localeCompare(b.sabha_date));
  modal('Email donors',`${rows.length} in the current list`,
    `<div class="fld"><label>Which email?</label><select id="dek" onchange="el('dek_s').classList.toggle('hidden',this.value!=='sabha')">${opts(o)}</select></div>
     <div class="fld hidden" id="dek_s"><label>Sabhā</label><select id="dek_sab">${opts(sabs.map(s=>[s.id,`${fmtDateS(s.sabha_date)} — ${s.title} · ${centreName(s.centre_id)} (${S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)&&ids.has(c.donor_id)).length} sponsor${S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)&&ids.has(c.donor_id)).length>1?'s':''})`]))}</select>
       <div class="muted" style="font-size:12px;margin-top:4px">Invites everyone in the list who sponsors this sabhā.</div></div>
     <p class="muted" style="font-size:12.5px">Filter the donor list first (centre, payment status, search). You can untick people on the next screen, and edit the wording before sending.</p>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="zsBulkGo()">Next</button>`);
}
function zsBulkGo(){
  const k=el('dek').value, ids=zsDonorRows().map(r=>r.d.id);
  if(k==='sabha'){ const sid=el('dek_sab').value; if(!sid){toast('No upcoming sabhās for these donors');return;}
    const cm=S.zsCommits.filter(c=>c.sabha_id===sid&&zsLive(c)&&ids.includes(c.donor_id)); closeModal(); zsInvite(cm,'Sabhā invitation — '+zsSabha(sid).title); return; }
  closeModal(); k==='pay'?zsPayReminder(ids):zsInviteNext(ids);
}

