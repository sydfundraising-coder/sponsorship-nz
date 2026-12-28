/* Sponsorship Reporting Portal — js/projects.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   PROJECTS — 10 Cents (can collection) and Small Hands Big Hearts
   Members sign up on join.html (or staff add them); reminders and thank-yous
   go by WhatsApp for 10 Cents and by email for Small Hands Big Hearts.
   ======================================================================= */
const PROJ={
  tencents:{name:'10 Cents', path:'10cents', unitLabel:'Cans', msg:'wa'},
  shbh:{name:'Small Hands Big Hearts', path:'shbh', unitLabel:'Monthly', msg:'email'}};
const PSTATUS={active:['p-good','Active'],paused:['p-warn','Paused'],left:['p-mut','Left']};
/* how often a member gives; a member has "missed" a sevā for every period since their last payment (or since joining) */
const PFREQ={weekly:['Weekly',7],fortnightly:['Fortnightly',14],monthly:['Monthly',30.44],bimonthly:['Every 2 months',60.88],quarterly:['Quarterly',91.31]};
const projFreqs = k => k==='tencents'?['weekly','fortnightly','monthly','quarterly']:['monthly','bimonthly','quarterly'];
const freqLabel = f => (PFREQ[f]||PFREQ.monthly)[0];
function projMissed(m){ if(m.status!=='active') return 0; const from=String(m.last_paid_on||m.created_at||'').slice(0,10); if(!from) return 0;
  const days=(new Date(todayISO()+'T00:00:00')-new Date(from+'T00:00:00'))/864e5; return Math.max(0,Math.floor(days/(PFREQ[m.frequency]||PFREQ.monthly)[1])); }
const projMissing2 = m => projMissed(m)>=2;
let PF={tencents:{centre:'',status:'active',q:''},shbh:{centre:'',status:'active',q:''}};
const projLink = (k,cid) => (onCustomDomain()? LINK_DOMAINS.au+'/' : hereBase())+'join.html?p='+PROJ[k].path+(cid?'&c='+centreCode(+cid):'');
const projMembers = k => (S.proj||[]).filter(m=>m.project===k);
const cansText = n => +n===1?'collection can':`${+n||0} collection cans`;
const andList = a => a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function projList(k){
  const f=PF[k], ok=new Set(projCentres(k).map(c=>c.id)), q=f.q.trim().toLowerCase();
  return projMembers(k).filter(m=>ok.has(m.centre_id)&&(!f.centre||String(m.centre_id)===String(f.centre))&&(!f.status||(f.status==='missed'?projMissing2(m):m.status===f.status))
      &&(!q||[m.full_name,m.child_name,m.mobile,m.email,m.ref].join(' ').toLowerCase().includes(q)))
    .sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
}
/* a Small Hands Big Hearts family = children registered together (or sharing the parent's email / mobile) */
const famKey = m => m.family_id||String(m.email||m.mobile||m.id).toLowerCase();
function projVars(k,ms){
  const m=ms[0], c=S.centres.find(x=>x.id===m.centre_id)||{};
  const v={name:(m.full_name||'').split(' ')[0]||m.full_name, full_name:m.full_name, centre:c.name||'', mandir:mandirOf(m.centre_id), ref:ms.map(x=>x.ref).filter(Boolean).join(', '),
    frequency:freqLabel(m.frequency).toLowerCase(), last_paid:m.last_paid_on?fmtDate(m.last_paid_on):''};
  if(k==='tencents') return {...v, cans:String(m.cans||0), cans_text:cansText(m.cans)};
  return {...v, children:andList(ms.map(x=>x.child_name).filter(Boolean))||'your child', amount:fmtMoney2(sum(ms,x=>x.monthly_amount)),
    payment_details:c.payment_details?'Payment details:\n'+c.payment_details:''};
}
function vProj(v,k){
  const P=PROJ[k], f=PF[k], cs=projCentres(k), multi=cs.length>1, all=projMembers(k).filter(m=>cs.some(c=>c.id===m.centre_id)&&(!f.centre||String(m.centre_id)===String(f.centre)));
  const list=projList(k), act=all.filter(m=>m.status==='active'), mo=todayISO().slice(0,7);
  const tiles = k==='tencents'
    ? [['Members',act.length,`${all.length} registered in total`],['Cans committed',sum(act,m=>m.cans),'by active members'],
       ['Joined this month',all.filter(m=>String(m.created_at).slice(0,7)===mo).length,`${all.filter(m=>m.source==='public').length} signed up online`],
       ['Missed 2+ sevā',act.filter(projMissing2).length,'no can received for 2 or more periods']]
    : [['Children',act.length,`${new Set(act.map(famKey)).size} families`],['Monthly equivalent',fmtMoney(sum(act,m=>(+m.monthly_amount||0)*30.44/(PFREQ[m.frequency]||PFREQ.monthly)[1])),'from active members'],
       ['Joined this month',all.filter(m=>String(m.created_at).slice(0,7)===mo).length,`${all.filter(m=>m.source==='public').length} signed up online`],
       ['Missed 2+ sevā',act.filter(projMissing2).length,'children with no contribution for 2 or more periods']];
  const link=projLink(k,f.centre), W=cs.some(c=>projCanEdit(c.id,k));
  v.innerHTML=`<h1>${P.name}</h1>
   <div class="card"><h2>${k==='tencents'?'10¢ Seva Commitment form link':'Sign-up link'}</h2>
     <div class="row" style="gap:8px;flex-wrap:nowrap"><input readonly value="${esc(link)}" onclick="this.select()"><button class="btn ghost sm" onclick="copyText('${esc(link)}')">Copy</button><a class="btn ghost sm" href="${esc(link)}" target="_blank" rel="noopener">Open</a></div>
     <div class="muted" style="font-size:12.5px;margin-top:6px">Share this so people can join. ${f.centre?'It opens with '+esc(centreName(+f.centre))+' already chosen.':'Choose a centre below to get a link with that mandir already chosen.'}</div></div>
   <div class="card"><div class="row" style="justify-content:space-between"><div class="row">
     ${multi?`<select style="width:170px" onchange="PF.${k}.centre=this.value;renderView()">${opts(cs.map(c=>[c.id,c.name]),f.centre,'All centres')}</select>`:''}
     <select style="width:160px" onchange="PF.${k}.status=this.value;renderView()">${opts([['active','Active'],['missed','Missed 2+ sevā'],['paused','Paused'],['left','Left']],f.status,'All statuses')}</select>
     <input style="width:220px" placeholder="Search name, mobile, ref…" value="${esc(f.q)}" oninput="PF.${k}.q=this.value;clearTimeout(window._pq);window._pq=setTimeout(()=>{renderView();const i=document.querySelector('#view input[placeholder^=Search]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250)">
   </div><div class="row"><button class="btn ghost sm" onclick="projCSV('${k}')">Export CSV</button>${W?`<button class="btn sm" onclick="projEdit('${k}')">+ Add ${k==='shbh'?'child':'member'}</button>`:''}</div></div></div>
   <div class="tiles">${tiles.map(t=>`<div class="tile"><div class="lab">${t[0]}</div><div class="big">${t[1]}</div><div class="foot">${t[2]}</div></div>`).join('')}</div>
   <div class="card">${W?`<div class="row" style="justify-content:space-between;margin-bottom:8px">${list.length?selBar('pm_'+k):'<span></span>'}
     <div class="row">${P.msg==='wa'
       ?`<button class="btn wa sm" onclick="projWaQueue('${k}','wa_reminder')">WhatsApp reminder</button><button class="btn wa sm" onclick="projWaQueue('${k}','wa_thanks')">WhatsApp thank-you</button>`:''}
       <button class="btn ghost sm" onclick="projEmail('${k}','reminder')">Email reminder</button><button class="btn ghost sm" onclick="projEmail('${k}','thank_you')">Email thank-you</button>
       ${all.some(projMissing2)?`<button class="btn sm" onclick="projMissedRemind('${k}')">Remind missed 2+ (${all.filter(projMissing2).length})</button>`:''}</div></div>`:''}
   <div class="twrap"><table><thead><tr><th style="width:34px"></th><th>Ref</th><th>${k==='shbh'?'Child':'Name'}</th>${k==='shbh'?'<th>Parent</th>':''}<th>Mobile</th>${k==='shbh'?'<th>Email</th>':''}${multi?'<th>Centre</th>':''}
     <th class="right">${k==='shbh'?'Amount':'Cans'}</th><th>How often</th><th>${k==='tencents'?'Last deposited':'Last paid'}</th><th>Last reminder</th><th>Last thank-you</th><th>Status</th></tr></thead>
   <tbody>${list.map(m=>`<tr${projCanEdit(m.centre_id,k)?` class="click" onclick="if(event.target.type!=='checkbox')projEdit('${k}','${m.id}')"`:''}>
     <td onclick="event.stopPropagation()">${projCanEdit(m.centre_id,k)?`<input type="checkbox" class="pm_${k}" value="${m.id}" style="width:17px;height:17px">`:''}</td>
     <td class="muted">${esc(m.ref||'')}</td>
     <td><b>${esc(k==='shbh'?(m.child_name||'—'):m.full_name)}</b>${k==='shbh'&&(m.child_age!=null||m.child_gender)?` <span class="muted">· ${[m.child_gender==='boy'?'Boy':m.child_gender==='girl'?'Girl':'',m.child_age??''].filter(x=>x!=='').join(', ')}</span>`:''}</td>
     ${k==='shbh'?`<td>${esc(m.full_name)}</td>`:''}<td>${esc(m.mobile||'')}</td>${k==='shbh'?`<td>${esc(m.email||'')}</td>`:''}${multi?`<td>${esc(centreName(m.centre_id))}</td>`:''}
     <td class="right">${k==='shbh'?fmtMoney2(m.monthly_amount||0):(m.cans??'—')}</td><td>${freqLabel(m.frequency)}</td>
     <td>${m.last_paid_on?fmtDateS(m.last_paid_on):'<span class="muted">—</span>'}${projMissing2(m)?` <span class="pill p-short" title="No ${k==='tencents'?'can':'contribution'} received for ${projMissed(m)} ${freqLabel(m.frequency).toLowerCase()} periods">missed ${projMissed(m)}</span>`:''}</td>
     <td>${m.last_reminded_at?fmtDateS(m.last_reminded_at):'<span class="muted">—</span>'}</td><td>${m.last_thanked_at?fmtDateS(m.last_thanked_at):'<span class="muted">—</span>'}</td>
     <td>${statusPill(m.status,PSTATUS)}</td></tr>`).join('')||`<tr><td colspan="12" class="center muted" style="padding:24px">No ${k==='shbh'?'children':'members'} yet — share the sign-up link or click <b>+ Add ${k==='shbh'?'child':'member'}</b>.</td></tr>`}</tbody></table></div></div>`;
  selCounts();
}
const projPicked = k => [...document.querySelectorAll('input.pm_'+k+':checked')].map(c=>(S.proj||[]).find(m=>m.id===c.value)).filter(Boolean);
function projEmailList(k,m){
  const ids=m.family_id?S.proj.filter(x=>x.family_id===m.family_id).map(x=>x.id):[m.id];
  const log=S.emails.filter(e=>e.module===k&&ids.includes(e.record_id));
  return `<div class="sect">Emails</div>${log.length?log.slice(0,8).map(e=>`<div class="hist"><b>${esc(kindLabel(e.kind))}</b> → ${esc(e.to_email)} <span class="muted">· ${eaWhen(e.sent_at)}${e.sent_by_name?' · '+esc(e.sent_by_name):''}</span> ${emPill(e)}</div>`).join(''):'<div class="muted" style="font-size:12px">No emails sent yet.</div>'}`;
}
function projEdit(k,id){
  const m=id?(S.proj||[]).find(x=>x.id===id):{status:'active',centre_id:+PF[k].centre||(projCentres(k).filter(c=>projCanEdit(c.id,k))[0]||{}).id};
  const cs=projCentres(k).filter(c=>projCanEdit(c.id,k)), sib=id&&k==='shbh'?projMembers(k).filter(x=>x.id!==id&&famKey(x)===famKey(m)):[];
  modal(id?(k==='shbh'?'Edit child':'Edit member'):(k==='shbh'?'Add child':'Add member'),PROJ[k].name+(m.ref?' · '+m.ref:''),`
    <div class="f2"><div class="fld"><label>Centre *</label><select id="pm_c">${opts(cs.map(c=>[c.id,c.name]),m.centre_id)}</select></div>
      <div class="fld"><label>Status</label><select id="pm_st">${opts(Object.entries(PSTATUS).map(([a,b])=>[a,b[1]]),m.status)}</select></div></div>
    ${k==='shbh'?`<div class="f3"><div class="fld"><label>Child's name *</label><input id="pm_cn" value="${esc(m.child_name)}"></div><div class="fld"><label>Age</label><input id="pm_ca" type="number" min="0" max="25" value="${m.child_age??''}"></div>
      <div class="fld"><label>Gender</label><select id="pm_g">${opts([['boy','Boy'],['girl','Girl']],m.child_gender||'','—')}</select></div></div>
      <div class="f3"><div class="fld"><label>Amount each time ($) *</label><input id="pm_amt" type="number" min="0" step="0.01" value="${m.monthly_amount??''}"></div>
      <div class="fld"><label>How often</label><select id="pm_f">${opts(projFreqs(k).map(f=>[f,freqLabel(f)]),m.frequency||'monthly')}</select></div>
      <div class="fld"><label>Donation box from the mandir?</label><select id="pm_box">${opts([['yes','Yes'],['no','No']],m.has_box==null?'':(m.has_box?'yes':'no'),'—')}</select></div></div>`:''}
    <div class="f2"><div class="fld"><label>${k==='shbh'?"Parent's name *":'Full name *'}</label><input id="pm_n" value="${esc(m.full_name)}"></div>
      <div class="fld"><label>Mobile *</label><input id="pm_m" value="${esc(m.mobile)}" placeholder="04xx xxx xxx"></div></div>
    <div class="fld"><label>Email${k==='shbh'?' *':''}</label><input id="pm_e" value="${esc(m.email)}"></div>
    ${k==='tencents'?`<div class="f2"><div class="fld"><label>Number of cans *</label><input id="pm_cans" type="number" min="0" value="${m.cans??1}"></div>
      <div class="fld"><label>How often</label><select id="pm_f">${opts(projFreqs(k).map(f=>[f,freqLabel(f)]),m.frequency||'monthly')}</select></div></div>`:''}
    <div class="fld"><label>Notes</label><input id="pm_no" value="${esc(m.notes)}"></div>
    ${sib.length?`<p class="muted" style="font-size:12.5px">Also in this family: ${sib.map(x=>`<a href="#" onclick="closeModal();projEdit('${k}','${x.id}');return false">${esc(x.child_name||x.ref)}</a>`).join(', ')}</p>`:''}
    ${id?`<p class="muted" style="font-size:12.5px">Joined ${fmtDate(m.created_at)}${m.source==='public'?' on the sign-up page':''}.</p>
    <div class="sect">${k==='tencents'?'Collection received':'Payments received'}</div><div id="ppBox" class="muted">Loading…</div>${projEmailList(k,m)}`:''}`,
    `${id?`<button class="btn ghost" style="color:#B42318;margin-right:auto" onclick="projDel('${k}','${id}')">Delete</button>`:''}
     ${id&&k==='shbh'?`<button class="btn ghost" onclick="projSave('${k}','',${JSON.stringify(m.family_id||'').replace(/"/g,'&quot;')})">Save as new child in family</button>`:''}
     ${id&&k==='tencents'&&m.mobile?`<button class="btn wa" onclick="closeModal();projWaQueue('${k}','wa_thanks',['${id}'])">WhatsApp</button>`:''}
     <button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="projSave('${k}','${id||''}')">Save</button>`);
  if(id) projPayLoad(k,id);
}
/* ---- payments: recording one sends the thank-you email straight away (if there is an email address) */
async function projPayLoad(k,id){
  const m=(S.proj||[]).find(x=>x.id===id), W=projCanEdit(m.centre_id,k);
  const {data,error}=await sb.from('proj_payments').select('*').eq('member_id',id).order('paid_on',{ascending:false});
  const box=el('ppBox'); if(!box) return;
  if(error){ box.innerHTML='<span class="muted">Payments aren’t available yet (run 39_dec_changes.sql).</span>'; return; }
  box.classList.remove('muted');
  box.innerHTML=`${W?`<div class="f3" style="align-items:end"><div class="fld"><label>${k==='tencents'?'Date deposited':'Date received'}</label><input id="pp_d" type="date" value="${todayISO()}"></div>
      ${k==='tencents'?`<div class="fld"><label># of Cans/Bottles</label><input id="pp_c" type="number" min="1" step="1" value="${m.cans??1}"></div><div></div>`
      :`<div class="fld"><label>Amount ($)</label><input id="pp_a" type="number" min="0" step="0.01" value="${m.monthly_amount??''}"></div>
      <div class="fld"><label>Method</label><select id="pp_m">${opts(PAY_OPTS,PAY_MANUAL)}</select></div>`}</div>
    <div class="row" style="margin-bottom:10px"><label style="margin:0;display:flex;gap:7px;align-items:center;font-weight:500"><input type="checkbox" id="pp_ty" ${m.email?'checked':'disabled'}> ${m.email?'Email a thank-you to '+esc(m.email):'No email address — thank them by WhatsApp after saving'}</label>
      <button class="btn sm" style="margin-left:auto" onclick="projPaySave('${k}','${id}')">${k==='tencents'?'Record deposit':'Record payment'}</button></div>`:''}
    ${(data||[]).length?`<div class="twrap"><table><thead><tr><th>Date</th>${k==='tencents'?'<th class="right"># of Cans/Bottles</th>':'<th class="right">Amount</th><th>Method</th>'}${W?'<th></th>':''}</tr></thead><tbody>${data.map(p=>`<tr><td>${fmtDate(p.paid_on)}</td>${k==='tencents'?`<td class="right">${p.cans??'—'}</td>`:`<td class="right">${p.amount!=null?fmtMoney2(p.amount):'—'}</td><td>${esc(p.method||'')}</td>`}${W?`<td class="right"><button class="linkish" onclick="projPayDel('${k}','${id}','${p.id}')">Remove</button></td>`:''}</tr>`).join('')}</tbody></table></div>`
      :`<div class="muted" style="font-size:13px">${k==='tencents'?'No deposits recorded yet.':'No payments recorded yet.'}</div>`}`;
}
async function projPaySave(k,id){
  const m=(S.proj||[]).find(x=>x.id===id), TC=k==='tencents', a=TC?'':el('pp_a').value, c=TC?+el('pp_c').value:null;
  if(TC&&!(Number.isInteger(c)&&c>=1)){ toast('Please enter the number of cans/bottles (at least 1).'); return; }
  const rec={member_id:id,project:k,centre_id:m.centre_id,paid_on:el('pp_d').value||todayISO(),amount:a===''?null:+a,method:TC?null:(el('pp_m').value||null),created_by:S.me.id};
  if(TC) rec.cans=c;
  const {error}=await sb.from('proj_payments').insert(rec); if(error){toast(error.message);return;}
  m.last_paid_on=rec.paid_on>(m.last_paid_on||'')?rec.paid_on:m.last_paid_on;
  let msg='Payment recorded';
  if(el('pp_ty')?.checked&&m.email){
    const t=tplFor(k,'thank_you',m.centre_id), v={...projVars(k,[m]),amount_paid:rec.amount!=null?fmtMoney2(rec.amount):'',paid_on:fmtDate(rec.paid_on),paid_text:' on '+fmtDate(rec.paid_on)+(rec.cans?' ('+rec.cans+' can'+(rec.cans===1?'':'s')+'/bottle'+(rec.cans===1?'':'s')+')':rec.amount!=null?' ('+fmtMoney2(rec.amount)+')':'')};
    try{ const out=await sendEmails([{module:k,kind:'thank_you',record_id:id,to:firstEmail(m.email),name:m.full_name,subject:fill(t.subject,v),html:toHtml(fill(t.body,v))}]);
      if(out.paused) msg+=' · thank-you not sent (emails paused for testing)'; else if(out.sent){ msg+=' · thank-you emailed'; await sb.from('proj_members').update({last_thanked_at:new Date().toISOString()}).eq('id',id); } else msg+=' · thank-you email failed';
    }catch(e){ msg+=' · '+emailErr(e.message); }
    await reloadEmails();
  }
  await reloadProj(); toast(msg,'ok');
  if(!m.email&&m.mobile&&k==='tencents'){ closeModal(); projWaQueue(k,'wa_thanks',[id]); return; }
  projPayLoad(k,id);
}
async function projPayDel(k,id,pid){ if(!confirm(k==='tencents'?'Remove this collection?':'Remove this payment?')) return; const {error}=await sb.from('proj_payments').delete().eq('id',pid); if(error){toast(error.message);return;} await reloadProj(); projPayLoad(k,id); }
/* reminder to everyone who has missed 2 or more sevā (email where there is an address; 10 Cents members without one go to the WhatsApp queue) */
function projMissedRemind(k){
  const ok=new Set(projCentres(k).filter(c=>projCanEdit(c.id,k)).map(c=>c.id));
  const ms=projMembers(k).filter(m=>ok.has(m.centre_id)&&(!PF[k].centre||String(m.centre_id)===String(PF[k].centre))&&projMissing2(m));
  if(!ms.length){toast('Nobody has missed 2 or more');return;}
  const withE=ms.filter(m=>m.email), noE=ms.filter(m=>!m.email&&m.mobile);
  if(!withE.length&&k==='tencents'){ projWaQueue(k,'wa_reminder',noE.map(m=>m.id)); return; }
  const fam={}; withE.forEach(m=>(fam[famKey(m)]=fam[famKey(m)]||[]).push(m));
  const rec=Object.values(fam).map(g=>({record_id:g[0].id,centre_id:g[0].centre_id,to:firstEmail(g[0].email),name:g[0].full_name,label:`${g[0].full_name}${k==='shbh'?' ('+g.map(x=>x.child_name).join(', ')+')':''} · missed ${projMissed(g[0])}`,vars:{...projVars(k,g),missed:String(projMissed(g[0]))},ids:g.map(x=>x.id)}));
  REFRESH_HOOK=()=>{ renderView(); if(k==='tencents'&&noE.length) projWaQueue(k,'wa_reminder',noE.map(m=>m.id)); };
  openComposer({module:k,kind:'reminder',title:`Reminder — missed 2 or more sevā (${rec.length})${noE.length&&k==='tencents'?` · ${noE.length} more by WhatsApp next`:''}`,recipients:rec,
    after:async okIds=>{ const ids=rec.filter(r=>okIds.includes(r.record_id)).flatMap(r=>r.ids); if(ids.length){ await sb.from('proj_members').update({last_reminded_at:new Date().toISOString()}).in('id',ids); await reloadProj(); } }});
}
async function projSave(k,id,fam){
  const g=i=>(el(i)?.value||'').trim();
  const r={project:k,centre_id:+g('pm_c'),status:g('pm_st')||'active',full_name:g('pm_n'),mobile:g('pm_m')||null,email:g('pm_e').toLowerCase()||null,
    frequency:g('pm_f')||'monthly',notes:g('pm_no')||null};
  if(!r.centre_id){toast('Choose a centre');return;}
  if(r.full_name.length<2){toast(k==='shbh'?"Enter the parent's name":'Enter the name');return;}
  if(!r.mobile){toast('Enter a mobile number');return;}
  if(k==='tencents'){ r.cans=g('pm_cans')===''?null:+g('pm_cans'); if(!(r.cans>0)){toast('Enter the number of cans');return;} }
  else { r.child_name=g('pm_cn'); r.child_age=g('pm_ca')===''?null:+g('pm_ca'); r.monthly_amount=g('pm_amt')===''?null:+g('pm_amt');
    r.child_gender=g('pm_g')||null; r.has_box=g('pm_box')===''?null:g('pm_box')==='yes';
    if(!r.child_name){toast("Enter the child's name");return;} if(!(r.monthly_amount>0)){toast('Enter the amount');return;}
    if(!r.email){toast('Enter an email address');return;} }
  if(r.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email)){toast('Check the email address');return;}
  if(!id&&k==='shbh'){ const ex=projMembers(k).find(x=>(x.email&&x.email===r.email)||(x.mobile&&x.mobile===r.mobile)); r.family_id=fam||ex?.family_id||crypto.randomUUID(); }
  let res; if(id) res=await sb.from('proj_members').update(r).eq('id',id); else { r.created_by=S.me.id; r.source='staff'; res=await sb.from('proj_members').insert(r); }
  if(res.error){toast(res.error.message);return;}
  await reloadProj(); closeModal(); renderView(); toast(id?'Saved':(k==='shbh'?'Child added':'Member added'));
}
async function projDel(k,id){ if(!confirm('Delete this record? Use status "Left" instead to keep their history.'))return;
  const {error}=await sb.from('proj_members').delete().eq('id',id); if(error){toast(error.message);return;}
  await reloadProj(); closeModal(); renderView(); toast('Deleted'); }
function projCSV(k){
  const head=k==='shbh'?['Ref','Mandir','Child','Gender','Age','Amount each time','How often','Donation box','Parent','Mobile','Email','Status','Joined','Signed up','Last paid','Missed','Last reminder','Last thank-you','Notes']
                       :['Ref','Mandir','Name','Cans','How often','Mobile','Email','Status','Joined','Signed up','Last deposited','Missed','Last reminder','Last thank-you','Notes'];
  const rows=projList(k).map(m=>k==='shbh'
    ?[m.ref,centreName(m.centre_id),m.child_name,{boy:'Boy',girl:'Girl'}[m.child_gender]||'',m.child_age,m.monthly_amount,freqLabel(m.frequency),m.has_box==null?'':(m.has_box?'Yes':'No'),m.full_name,m.mobile,m.email,m.status,String(m.created_at).slice(0,10),m.source==='public'?'Online':'Staff',m.last_paid_on||'',projMissed(m),String(m.last_reminded_at||'').slice(0,10),String(m.last_thanked_at||'').slice(0,10),m.notes]
    :[m.ref,centreName(m.centre_id),m.full_name,m.cans,freqLabel(m.frequency),m.mobile,m.email,m.status,String(m.created_at).slice(0,10),m.source==='public'?'Online':'Staff',m.last_paid_on||'',projMissed(m),String(m.last_reminded_at||'').slice(0,10),String(m.last_thanked_at||'').slice(0,10),m.notes]);
  dl(`${PROJ[k].path}-members.csv`,csv([head,...rows]));
}
/* WhatsApp can't be sent in bulk, so the queue opens one chat at a time and ticks each off */
let PQ={};
function projWaQueue(k,kind,ids){
  let ms=ids?ids.map(i=>(S.proj||[]).find(m=>m.id===i)).filter(Boolean):projPicked(k);
  if(!ms.length){toast('Tick the members to message first');return;}
  const noMob=ms.filter(m=>!m.mobile); ms=ms.filter(m=>m.mobile);
  const t=tplFor(k,kind,ms[0]?.centre_id);
  PQ={k,kind,ms,body:t.body,done:new Set()};
  modal(TPL[k][kind].label,`${ms.length} member${ms.length===1?'':'s'}`,`
    <div class="fld"><label>Message <span class="muted" style="font-weight:400">· personalised using ${['name','centre','cans_text','ref'].map(x=>'{{'+x+'}}').join(' ')}</span></label>
      <textarea id="pq_t" rows="9" oninput="PQ.body=this.value">${esc(PQ.body)}</textarea></div>
    ${noMob.length?`<div class="note">${noMob.length} without a mobile number will be skipped.</div>`:''}
    <div class="twrap" style="max-height:44vh"><table><tbody>${ms.map((m,i)=>`<tr><td><b>${esc(m.full_name)}</b> <span class="muted">· ${esc(m.mobile)}</span></td><td class="right"><span id="pq_ok_${i}" class="pill p-good hidden">Sent</span> <button class="btn wa sm" onclick="projWaGo(${i})">Open WhatsApp</button></td></tr>`).join('')}</tbody></table></div>
    <p class="muted" style="font-size:12px;margin-bottom:0">Each button opens WhatsApp with the message ready. Press send there, then come back for the next one.</p>`,
    `<button class="btn" onclick="closeModal();renderView()">Done</button>`);
}
async function projWaGo(i){
  const m=PQ.ms[i]; window.open(waLink(m.mobile,fill(PQ.body,projVars(PQ.k,[m]))),'_blank','noopener');
  el('pq_ok_'+i)?.classList.remove('hidden');
  const col=PQ.kind==='wa_thanks'?'last_thanked_at':'last_reminded_at';
  const {error}=await sb.from('proj_members').update({[col]:new Date().toISOString()}).eq('id',m.id);
  if(!error){ m[col]=new Date().toISOString(); }
}
function projEmail(k,kind){
  const ms=projPicked(k); if(!ms.length){toast(k==='shbh'?'Tick the children to email first':'Tick the members to email first');return;}
  const fam={}; ms.forEach(m=>(fam[famKey(m)]=fam[famKey(m)]||[]).push(m));
  const rec=Object.values(fam).map(g=>({record_id:g[0].id,centre_id:g[0].centre_id,to:firstEmail(g[0].email),name:g[0].full_name,label:`${g[0].full_name} (${g.map(x=>x.child_name).join(', ')})`,vars:projVars(k,g),ids:g.map(x=>x.id)}));
  const col=kind==='thank_you'?'last_thanked_at':'last_reminded_at';
  REFRESH_HOOK=()=>renderView(); closeModal();
  openComposer({module:k,kind,title:TPL[k][kind].label+' — '+PROJ[k].name,recipients:rec,
    after:async ok=>{ const ids=rec.filter(r=>ok.includes(r.record_id)).flatMap(r=>r.ids); if(ids.length){ await sb.from('proj_members').update({[col]:new Date().toISOString()}).in('id',ids); await reloadProj(); } }});
}

/* ---- Reports → Projects: members, giving and follow-up for 10 Cents and Small Hands Big Hearts ---- */
let PR={year:THIS_YEAR,centre:''};
async function vProjReports(v){
  const ks=['tencents','shbh'].filter(k=>projCentres(k).length&&canPage(k));
  const cs=activeOnly([...new Map(ks.flatMap(k=>projCentres(k)).map(c=>[c.id,c])).values()]);
  v.innerHTML='<h1>Projects</h1><div class="muted">Loading…</div>';
  const {data:pays}=await sb.from('proj_payments').select('*').gte('paid_on',PR.year+'-01-01').lte('paid_on',PR.year+'-12-31');
  if(route()!=='proj-reports') return;
  const okC=cid=>(!PR.centre||String(cid)===String(PR.centre));
  const mons=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const yrs=[...new Set([THIS_YEAR+1,THIS_YEAR,THIS_YEAR-1,...(S.proj||[]).map(m=>+String(m.created_at).slice(0,4))])].sort((a,b)=>b-a);
  const block=k=>{
    const P=PROJ[k], ids=new Set(projCentres(k).map(c=>c.id)), ms=projMembers(k).filter(m=>ids.has(m.centre_id)&&okC(m.centre_id));
    const act=ms.filter(m=>m.status==='active'), py=(pays||[]).filter(p=>p.project===k&&ids.has(p.centre_id)&&okC(p.centre_id));
    const joined=ms.filter(m=>String(m.created_at).slice(0,4)===String(PR.year)), missed=act.filter(projMissing2);
    const byC=[...new Set(ms.map(m=>m.centre_id))].map(cid=>{const M=ms.filter(m=>m.centre_id===cid), A=M.filter(m=>m.status==='active'), Y=py.filter(p=>p.centre_id===cid);
      return {cid,act:A.length,paused:M.filter(m=>m.status==='paused').length,left:M.filter(m=>m.status==='left').length,joined:M.filter(m=>String(m.created_at).slice(0,4)===String(PR.year)).length,
        units:k==='tencents'?sum(A,m=>m.cans):sum(A,m=>m.monthly_amount),pays:Y.length,amt:k==='tencents'?sum(Y,p=>p.cans):sum(Y,p=>p.amount),missed:A.filter(projMissing2).length};}).sort((a,b)=>centreName(a.cid).localeCompare(centreName(b.cid)));
    const freq=projFreqs(k).map(f=>[freqLabel(f),act.filter(m=>(m.frequency||'monthly')===f).length]);
    return `<div class="dsec"><h3>${P.name}</h3><span>${PR.year}</span></div>
    <div class="tiles"><div class="tile"><div class="lab">${k==='shbh'?'Children':'Members'} (active)</div><div class="big">${act.length}</div><div class="foot">${ms.length} registered · ${joined.length} joined in ${PR.year}</div></div>
      <div class="tile"><div class="lab">${k==='shbh'?'Amount each time':'Cans committed'}</div><div class="big">${k==='shbh'?fmtMoney(sum(act,m=>m.monthly_amount)):sum(act,m=>m.cans)}</div><div class="foot">by active ${k==='shbh'?'children':'members'}</div></div>
      <div class="tile"><div class="lab">${k==='tencents'?'Cans/bottles received':'Received'} in ${PR.year}</div><div class="big">${k==='tencents'?sum(py,p=>p.cans):fmtMoney(sum(py,p=>p.amount))}</div><div class="foot">${py.length} ${k==='tencents'?'collection':'payment'}${py.length===1?'':'s'} recorded</div></div>
      <div class="tile"><div class="lab">Missed 2+ sevā</div><div class="big">${missed.length}</div><div class="foot">active ${k==='shbh'?'children':'members'} to follow up</div></div></div>
    <div class="grid2"><div class="card"><h2>${k==='tencents'?'Cans/bottles received':'Received'} by month (${PR.year})</h2><div class="chartbox"><canvas id="pr_${k}"></canvas></div></div>
      <div class="card"><h2>How often they give</h2><table><tbody>${freq.map(([l,n])=>`<tr><td>${l}</td><td class="right">${n}</td></tr>`).join('')}</tbody></table>
        ${k==='shbh'?`<div class="sect">Donation box from the mandir</div><table><tbody><tr><td>Yes</td><td class="right">${act.filter(m=>m.has_box===true).length}</td></tr><tr><td>No</td><td class="right">${act.filter(m=>m.has_box===false).length}</td></tr><tr><td>Not answered</td><td class="right">${act.filter(m=>m.has_box==null).length}</td></tr></tbody></table>
        <div class="sect">Children</div><table><tbody><tr><td>Boys</td><td class="right">${act.filter(m=>m.child_gender==='boy').length}</td></tr><tr><td>Girls</td><td class="right">${act.filter(m=>m.child_gender==='girl').length}</td></tr></tbody></table>`:''}</div></div>
    <div class="card"><h2>By mandir</h2><div class="twrap"><table><thead><tr><th>Mandir</th><th class="right">Active</th><th class="right">Paused</th><th class="right">Left</th><th class="right">Joined ${PR.year}</th><th class="right">${k==='shbh'?'Amount each time':'Cans'}</th><th class="right">${k==='tencents'?'Collections':'Payments'}</th><th class="right">${k==='tencents'?'Cans/bottles received':'Received'}</th><th class="right">Missed 2+</th></tr></thead>
      <tbody>${byC.map(r=>`<tr><td><b>${esc(centreName(r.cid))}</b></td><td class="right">${r.act}</td><td class="right">${r.paused}</td><td class="right">${r.left}</td><td class="right">${r.joined}</td><td class="right">${k==='shbh'?fmtMoney2(r.units):r.units}</td><td class="right">${r.pays}</td><td class="right">${k==='tencents'?r.amt:fmtMoney2(r.amt)}</td><td class="right">${r.missed||'—'}</td></tr>`).join('')||'<tr><td colspan="9" class="center muted">No members yet.</td></tr>'}</tbody></table></div></div>`;
  };
  v.innerHTML=`<h1>Projects</h1>
    <div class="card"><div class="row"><select style="width:110px" onchange="PR.year=+this.value;renderView()">${opts(yrs,PR.year)}</select>
      ${cs.length>1?`<select style="width:190px" onchange="PR.centre=this.value;renderView()">${opts(cs.map(c=>[c.id,c.name]),PR.centre,'All mandirs')}</select>`:''}</div></div>
    <div class="dash">${ks.map(block).join('')||'<div class="card muted">No project access.</div>'}</div>`;
  ks.forEach(k=>{ const ids=new Set(projCentres(k).map(c=>c.id)), py=(pays||[]).filter(p=>p.project===k&&ids.has(p.centre_id)&&okC(p.centre_id));
    mkChart('pr_'+k,{type:'bar',data:{labels:mons,datasets:[{label:'Received',data:mons.map((_,i)=>sum(py.filter(p=>+String(p.paid_on).slice(5,7)===i+1),p=>k==='tencents'?p.cans:p.amount)),backgroundColor:k==='shbh'?'#3E8E5E':'#D9770F'}]},options:barOpts(k==='tencents'?'':'$')}); });
}

/* =======================================================================
   INSPIRING PRASANGS (10¢ seva) — text, or an audio / video / PDF file in the private "prasangs" bucket
   ======================================================================= */
const PRS_KINDS={text:['Text','✍️'],audio:['Audio','🎧'],video:['Video','🎬'],pdf:['PDF','📄']};
const PRS_ACCEPT={audio:'audio/*',video:'video/*',pdf:'application/pdf,.pdf'};
const PRS_MAX=50*1024*1024;
let PRS={centre:'',kind:'',q:'',rows:null,err:''};
const prsSize=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
async function prsLoad(){
  const {data,error}=await sb.from('proj_prasangs').select('*').eq('project','tencents').order('created_at',{ascending:false});
  PRS.err=error?error.message:''; PRS.rows=data||[];
}
async function vPrasangs(v){
  if(PRS.rows==null){ v.innerHTML='<h1>10 Cents</h1><div class="card muted">Loading…</div>'; await prsLoad(); if(route()!=='tc-prasangs') return; }
  const cs=projCentres('tencents'), W=cs.some(c=>projCanEdit(c.id,'tencents')), q=PRS.q.trim().toLowerCase();
  const rows=PRS.rows.filter(r=>cs.some(c=>c.id===r.centre_id)&&(!PRS.centre||String(r.centre_id)===String(PRS.centre))&&(!PRS.kind||r.kind===PRS.kind)
    &&(!q||[r.title,r.shared_by,r.body,r.file_name,centreName(r.centre_id)].join(' ').toLowerCase().includes(q)));
  v.innerHTML=`<h1>10 Cents</h1><div class="pagesub">Inspiring prasangs of the 10¢ seva — stories, recordings and documents to share and treasure.</div>
   ${PRS.err?`<div class="card muted">Prasangs aren’t available yet (run 46_prasangs.sql). <span style="font-size:12px">${esc(PRS.err)}</span></div>`:''}
   <div class="card"><div class="row">
     ${cs.length>1?`<select style="width:190px" onchange="PRS.centre=this.value;renderView()">${opts(cs.map(c=>[c.id,c.name]),PRS.centre,'All mandirs')}</select>`:''}
     <select style="width:140px" onchange="PRS.kind=this.value;renderView()">${opts(Object.entries(PRS_KINDS).map(([k,[l]])=>[k,l]),PRS.kind,'All types')}</select>
     <input type="search" placeholder="Search prasangs…" style="max-width:240px" value="${esc(PRS.q)}" oninput="PRS.q=this.value;clearTimeout(PRS.t);PRS.t=setTimeout(()=>{renderView();const s=document.querySelector('#view input[type=search]');if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);}},250)">
     ${W?`<button class="btn" style="margin-left:auto" onclick="prsEdit()">+ Add prasang</button>`:''}</div></div>
   <div class="prsgrid">${rows.map(r=>`<div class="card prs" onclick="prsView('${r.id}')">
       <div class="row" style="justify-content:space-between;gap:8px"><span class="pill p-${r.kind==='text'?'blue':r.kind==='pdf'?'mut':'good'}">${PRS_KINDS[r.kind][1]} ${PRS_KINDS[r.kind][0]}</span><span class="muted" style="font-size:12px">${fmtDateS(r.created_at)}</span></div>
       <h3>${esc(r.title)}</h3>
       ${r.body?`<p class="prs-ex">${esc(r.body.length>220?r.body.slice(0,220).trim()+'…':r.body)}</p>`:''}
       <div class="muted" style="font-size:12.5px;margin-top:auto">${esc(centreName(r.centre_id))}${r.shared_by?' · '+esc(r.shared_by):''}${r.file_name?' · '+esc(r.file_name):''}</div></div>`).join('')
     ||`<div class="card muted center" style="padding:28px">${PRS.rows.length?'No prasangs match these filters.':'No prasangs yet.'}${W&&!PRS.rows.length?' Add the first one — a story, a voice recording, a video or a PDF.':''}</div>`}</div>`;
}
function prsEdit(id){
  const r=id?PRS.rows.find(x=>x.id===id):null, cs=projCentres('tencents').filter(c=>projCanEdit(c.id,'tencents'));
  const kind=r?r.kind:'text', cur=r?r.centre_id:(PRS.centre||(cs.length===1?cs[0].id:''));
  modal(r?'Edit prasang':'Add an inspiring prasang','10¢ seva',`
   <div class="f2"><div class="fld"><label>Mandir *</label><select id="pr_c">${opts(cs.map(c=>[c.id,c.name]),cur,cs.length>1?'Choose…':null)}</select></div>
     <div class="fld"><label>Shared by / about <span class="hint">optional</span></label><input id="pr_by" maxlength="120" value="${esc(r?.shared_by||'')}" placeholder="e.g. a devotee’s name, or a family"></div></div>
   <div class="fld"><label>Title *</label><input id="pr_t" maxlength="160" value="${esc(r?.title||'')}" placeholder="A short title for the prasang"></div>
   <div class="fld"><label>Type</label><div class="row" style="gap:6px">${Object.entries(PRS_KINDS).map(([k,[l,i]])=>
     `<label class="chip"><input type="radio" name="pr_k" value="${k}" ${k===kind?'checked':''} ${r&&r.kind!==k?'disabled':''} onchange="prsKind()"> ${i} ${l}</label>`).join('')}</div></div>
   <div id="pr_filebox" class="fld" style="${kind==='text'?'display:none':''}"><label>File *</label>
     ${r&&r.file_path?`<div class="muted" style="font-size:13px">${esc(r.file_name||'File')} (${prsSize(r.file_size||0)}) — to replace it, remove this prasang and add it again.</div>`
       :`<input id="pr_f" type="file" accept="${PRS_ACCEPT[kind]||''}"><div class="hint">Up to 50 MB. For longer videos, share a shortened clip.</div>`}</div>
   <div class="fld"><label id="pr_bl">${kind==='text'?'The prasang *':'Short description <span class="hint">optional</span>'}</label>
     <textarea id="pr_b" rows="${kind==='text'?9:3}" maxlength="20000" placeholder="${kind==='text'?'Write the prasang here…':'A line or two about this recording or document'}">${esc(r?.body||'')}</textarea></div>
   <div id="pr_prog" class="muted" style="font-size:13px"></div>`,
   `${r?`<button class="btn ghost" style="margin-right:auto;color:var(--bad)" onclick="prsDel('${r.id}')">Remove</button>`:''}<button class="btn ghost" data-close>Cancel</button><button class="btn" id="pr_save" onclick="prsSave('${r?r.id:''}')">${r?'Save':'Add prasang'}</button>`);
}
function prsKind(){
  const k=(document.querySelector('input[name=pr_k]:checked')||{}).value||'text', fb=el('pr_filebox'), f=el('pr_f');
  fb.style.display=k==='text'?'none':''; if(f){ f.accept=PRS_ACCEPT[k]||''; f.value=''; }
  el('pr_bl').innerHTML=k==='text'?'The prasang *':'Short description <span class="hint">optional</span>';
  el('pr_b').rows=k==='text'?9:3; el('pr_b').placeholder=k==='text'?'Write the prasang here…':'A line or two about this recording or document';
}
async function prsSave(id){
  const r=id?PRS.rows.find(x=>x.id===id):null, kind=r?r.kind:((document.querySelector('input[name=pr_k]:checked')||{}).value||'text');
  const cid=+el('pr_c').value, title=el('pr_t').value.trim(), body=el('pr_b').value.trim(), by=el('pr_by').value.trim();
  if(!cid) return toast('Please choose the mandir.');
  if(!title) return toast('Please add a title.');
  if(kind==='text'&&!body) return toast('Please write the prasang.');
  const rec={centre_id:cid,title,shared_by:by||null,body:body||null,updated_at:new Date().toISOString()};
  const btn=el('pr_save'); btn.disabled=true;
  try{
    if(r){ if(r.file_path&&r.centre_id!==cid) rec.centre_id=r.centre_id;   // a file stays with the mandir it was uploaded for
      const {error}=await sb.from('proj_prasangs').update(rec).eq('id',id); if(error) throw error; }
    else{
      Object.assign(rec,{project:'tencents',kind,created_by:S.me.id,created_by_name:S.profile?.full_name||S.me.email});
      if(kind!=='text'){
        const file=el('pr_f')?.files?.[0]; if(!file){ btn.disabled=false; return toast('Please choose a file to upload.'); }
        if(file.size>PRS_MAX){ btn.disabled=false; return toast('That file is '+prsSize(file.size)+'. The limit is 50 MB.'); }
        const okType=kind==='pdf'?/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name):file.type.startsWith(kind+'/');
        if(!okType){ btn.disabled=false; return toast('Please choose '+(kind==='pdf'?'a PDF':'an '+kind+' file')+'.'); }
        const safe=file.name.replace(/[^\w.\-]+/g,'_').slice(-80), path=`tencents/${cid}/${crypto.randomUUID()}-${safe}`;
        el('pr_prog').textContent='Uploading '+prsSize(file.size)+'… please keep this window open.';
        const up=await sb.storage.from('prasangs').upload(path,file,{contentType:file.type||(kind==='pdf'?'application/pdf':undefined),upsert:false});
        if(up.error) throw up.error;
        Object.assign(rec,{file_path:path,file_name:file.name,file_size:file.size,mime:file.type||null});
      }
      const {error}=await sb.from('proj_prasangs').insert(rec);
      if(error){ if(rec.file_path) await sb.storage.from('prasangs').remove([rec.file_path]); throw error; }
    }
    closeModal(); toast(r?'Prasang saved':'Prasang added — thank you for sharing'); await prsLoad(); renderView();
  }catch(e){ btn.disabled=false; el('pr_prog').textContent=''; toast('Not saved: '+(e.message||e)); }
}
async function prsView(id){
  const r=PRS.rows.find(x=>x.id===id); if(!r) return; const W=projCanEdit(r.centre_id,'tencents');
  let media='';
  if(r.file_path){
    const {data,error}=await sb.storage.from('prasangs').createSignedUrl(r.file_path,3600);
    const u=data?.signedUrl;
    media=error||!u?`<div class="muted">The file couldn’t be opened: ${esc(error?.message||'')}</div>`
      : r.kind==='audio'?`<audio controls preload="metadata" src="${esc(u)}" style="width:100%"></audio>`
      : r.kind==='video'?`<video controls preload="metadata" src="${esc(u)}" style="width:100%;max-height:60vh;border-radius:10px;background:#000"></video>`
      : `<iframe src="${esc(u)}" title="${esc(r.title)}" style="width:100%;height:60vh;border:1px solid var(--line);border-radius:10px"></iframe>`;
    if(u) media+=`<div class="row" style="margin-top:8px"><a class="btn ghost sm" href="${esc(u)}" target="_blank" rel="noopener">Open in a new tab</a><span class="muted" style="font-size:12px">${esc(r.file_name||'')} · ${prsSize(r.file_size||0)}</span></div>`;
  }
  modal(r.title,`${PRS_KINDS[r.kind][1]} ${PRS_KINDS[r.kind][0]} · ${esc(centreName(r.centre_id))}${r.shared_by?' · '+esc(r.shared_by):''}`,
    `${media}${r.body?`<div class="prs-body">${esc(r.body).replace(/\n/g,'<br>')}</div>`:''}
     <div class="muted" style="font-size:12px;margin-top:12px">Added ${fmtDate(r.created_at)}${r.created_by_name?' by '+esc(r.created_by_name):''}</div>`,
    `${r.kind==='text'?`<button class="btn ghost" onclick="copyText(${esc(JSON.stringify(r.title+'\n\n'+(r.body||'')))})">Copy text</button>`:''}${W?`<button class="btn ghost" onclick="prsEdit('${r.id}')">Edit</button>`:''}<button class="btn" data-close>Close</button>`);
}
async function prsDel(id){
  const r=PRS.rows.find(x=>x.id===id); if(!r||!confirm('Remove this prasang'+(r.file_path?' and its file':'')+'? This can’t be undone.')) return;
  const {error}=await sb.from('proj_prasangs').delete().eq('id',id); if(error) return toast(error.message);
  if(r.file_path) await sb.storage.from('prasangs').remove([r.file_path]);
  closeModal(); toast('Prasang removed'); await prsLoad(); renderView();
}

