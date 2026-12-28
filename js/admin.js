/* Sponsorship Reporting Portal — js/admin.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   USERS & ROLES  (super admin)
   ======================================================================= */
async function vUsers(v){
  v.innerHTML=`<h1>Users &amp; Roles</h1><div id="uBox" class="card">Loading…</div>`;
  const [{data:profs},{data:ufs},{data:ucs},{data:pend}]=await Promise.all([
    sb.from('profiles').select('*').order('email'), sb.from('user_functions').select('*'), sb.from('user_centres').select('*'), sb.from('pending_access').select('*').order('email')]);
  const {data:reqs}=isSuper()?await sb.from('access_requests').select('*').eq('status','pending').order('created_at'):{data:[]};
  if(!el('uBox')) return;
  S._reqs=reqs||[];
  const byU={}; (ufs||[]).forEach(r=>(byU[r.user_id]=byU[r.user_id]||[]).push({func:r.func,centre_id:r.centre_id,mandal_id:r.mandal_id||null}));
  (ucs||[]).forEach(r=>{(byU[r.user_id]=byU[r.user_id]||[]); if(!byU[r.user_id].some(x=>x.func==='sponsorship'&&(x.centre_id==null||x.centre_id===r.centre_id))) byU[r.user_id].push({func:'sponsorship',centre_id:r.centre_id});});
  S._profs=profs||[]; S._byU=byU; S._pend=pend||[];
  el('uBox').outerHTML=`${uReqCard()}
   <div class="card"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 style="margin:0">Users (${S._profs.length})</h2>
     <span class="row" style="gap:8px"><button class="btn ghost sm hidden" id="u_bulkInv" onclick="uInviteNever()"></button><button class="btn sm" onclick="editAccess(null)">+ Add user</button></span></div></div>
   <div class="twrap" style="margin-bottom:18px"><table><thead><tr><th>User</th><th>Centre</th><th>Role</th><th>Access</th><th></th></tr></thead>
   <tbody>${S._profs.map(p=>`<tr><td><b>${esc(p.full_name||p.email)}</b><br><span class="muted" style="font-size:12px">${esc(p.email)}</span><div class="ustat" data-uid="${p.id}" data-inv="${p.invited_at||''}" style="font-size:11.5px;color:#6D7376"></div></td>
     <td>${p.home_centre_id?esc(centreName(p.home_centre_id)):'<span class="muted">—</span>'}</td><td>${roleBadge(p.role)}</td><td class="wrap">${['national_admin','super_admin'].includes(p.role)?'<span class="muted">Everything</span>':funcSummary(byU[p.id]||[])}</td>
     <td class="right"><button class="btn ghost sm" onclick="editAccess('${p.id}')">Manage</button></td></tr>`).join('')}</tbody></table></div>
   ${S._pend.length?`<div class="card"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><h2 style="margin:0">Access set up, no login yet (${S._pend.length})</h2>${isSuper()?`<span class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" onclick="uInvite(S._pend.map(p=>p.email),'pending')">Email all ${S._pend.length} login links</button><button class="linkish" onclick="bulkLogins()">or create them with temporary passwords</button></span>`:''}</div><div class="twrap"><table><thead><tr><th>Email</th><th>Centre</th><th>Role</th><th>Access</th><th></th></tr></thead>
   <tbody>${S._pend.map(p=>`<tr><td><b>${esc(p.full_name||'')}</b> ${esc(p.email)}</td><td>${p.home_centre_id?esc(centreName(p.home_centre_id)):'<span class="muted">—</span>'}</td><td>${roleBadge(p.role)}</td><td class="wrap">${funcSummary(p.funcs||[])}</td>
     <td class="right" style="white-space:nowrap">${p.invited_at?`<span class="muted" style="font-size:11.5px">Emailed ${fmtDateS(String(p.invited_at).slice(0,10))} </span>`:''}<button class="btn sm" onclick="uInvite(['${esc(p.email)}'],'pending')">Email login link</button> <button class="btn ghost sm" onclick="editAccess(null,'${esc(p.email)}')">Edit / temp password</button> <button class="btn ghost sm" onclick="delPending('${esc(p.email)}')">Remove</button></td></tr>`).join('')}</tbody></table></div></div>`:''}
   <p class="muted" style="font-size:12px">Add a user and the portal emails them a link to choose their password (or give them a temporary password yourself). They can use <b>Forgot password?</b> on the sign-in page any time after that.</p>`;
  if(isSuper()) uLoadStatus();
}
function roleBadge(r){const m={user:['p-mut','Standard'],admin:['p-mut','Standard'],national_admin:['p-good','National admin'],super_admin:['p-good','Super admin']}[r]||['p-mut',r];return `<span class="pill ${m[0]}">${m[1]}</span>`;}
function funcSummary(list){
  const parts=Object.keys(ROLES).map(f=>{const rows=list.filter(x=>x.func===f); if(!rows.length)return null;
    if(f==='para_lead') return `<b>${ROLES[f].label}</b>: ${rows.map(r=>esc((zsMandal(r.mandal_id)||{}).name||'?')+' <span class="muted">('+esc(centreName(r.centre_id))+')</span>').join(', ')}`;
    return rows.some(r=>r.centre_id==null)?`<b>${ROLES[f].label}</b> (all centres)`:`<b>${ROLES[f].label}</b>: ${rows.map(r=>esc(centreName(r.centre_id))).join(', ')}`;}).filter(Boolean);
  return parts.join(' · ')||'<span class="muted">No access</span>';
}
let UREQ=null;
function editAccess(uid,pendEmail,reqId){
  UREQ=reqId||null; const rq=reqId?(S._reqs||[]).find(r=>r.id===reqId):null;
  const p=uid?S._profs.find(x=>x.id===uid):rq?{email:rq.email,full_name:rq.full_name,home_centre_id:rq.centre_id,phone:rq.mobile,role:'user',funcs:uReqFuncs(rq)}:(S._pend.find(x=>x.email===pendEmail)||{email:'',role:'user',funcs:[]});
  const list=uid?(S._byU[uid]||[]):(p.funcs||[]);
  const keys=[...ROLE_KEYS,...(list.some(x=>x.func==='accounts')?['accounts']:[])];
  const block=f=>{const R=ROLES[f], rows=list.filter(x=>x.func===f);
    if(R.para){ const selM=new Set(rows.map(r=>r.mandal_id)), ms=Object.values(S.zsMandals||{}).filter(m=>m.active!==false).sort((a,b)=>centreName(a.centre_id).localeCompare(centreName(b.centre_id))||a.name.localeCompare(b.name));
      return `<div class="fnblock"><div class="row" style="justify-content:space-between"><b>${esc(R.label)}</b>
        <select style="width:250px" id="fm_${f}" onchange="el('fc_${f}').classList.toggle('hidden',this.value!=='lead')">${opts([['none','No'],['lead','Their Parasabha(s)']],rows.length?'lead':'none')}</select></div>
        <div class="muted" style="font-size:12px;margin:4px 0 6px">${esc(R.help)}</div>
        <div class="${rows.length?'':'hidden'}" id="fc_${f}"><div class="cgrid">${ms.map(m=>`<label><input type="checkbox" class="fmb_${f}" value="${m.id}" ${selM.has(m.id)?'checked':''}> ${esc(m.name)} <span class="muted">· ${esc(centreName(m.centre_id))}</span></label>`).join('')||'<span class="muted">No Parasabhas set up yet.</span>'}</div></div></div>`; } const mode=!rows.length?'none':(R.allOnly||rows.some(r=>r.centre_id==null))?'admin':'lead'; const sel=new Set(rows.map(r=>r.centre_id));
    return `<div class="fnblock"><div class="row" style="justify-content:space-between"><b>${esc(R.label)}</b>
      <select style="width:250px" id="fm_${f}" onchange="el('fc_${f}').classList.toggle('hidden',this.value!=='lead');if(this.value==='lead')uHomeTick('${f}')">${opts(R.allOnly?[['none','No'],['admin','Yes — all centres']]:[['none','No'],['lead','Their centre (add more if needed)'],['admin','All centres']],mode)}</select></div>
      <div class="muted" style="font-size:12px;margin:4px 0 6px">${esc(R.help)}</div>
      <div class="${mode==='lead'?'':'hidden'}" id="fc_${f}">${selBar('fcb_'+f)}<div class="cgrid">${S.centres.filter(c=>!AU_ONLY_ROLES.includes(f)||c.country!=='NZ').map(c=>`<label><input type="checkbox" class="fcb_${f}" value="${c.id}" ${sel.has(c.id)?'checked':''}> ${esc(c.name)}</label>`).join('')}</div>${AU_ONLY_ROLES.includes(f)?'<div class="muted" style="font-size:12px;margin-top:4px">Australian centres only — this project is not run in New Zealand.</div>':''}</div></div>`;};
  const cOpts=activeOnly(S.centres).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.id,c.name+(c.country==='NZ'?' (NZ)':'')]);
  modal(uid?'Manage access':rq?'Approve access request':'Add user', uid?(p.full_name||p.email):rq?`${esc(rq.full_name)} asked for ${esc(UREQ_HELPS[rq.helps_with]||'access')}`:'', `
    ${rq?`<div id="pa_at" data-helps="${esc(rq.helps_with||'')}">${uAtCentreHtml(rq.centre_id,true,rq.helps_with)}</div>`:''}
    ${uid?`<div class="muted" style="font-size:12.5px;margin-bottom:8px">${esc(p.email)}</div>
      <div class="f2"><div class="fld"><label>Name *</label><input id="pa_n" value="${esc(p.full_name||'')}"></div>
      <div class="fld"><label>Centre *</label><select id="pa_c" onchange="uHomeChanged()">${opts(cOpts,p.home_centre_id||'','Choose their centre…')}</select></div></div><div class="fld"><label>Phone <span class="muted" style="font-weight:400">· shown to donors in emails if they are the centre’s Accounts Admin (or Lead)</span></label><input id="pa_ph" value="${esc(p.phone||'')}" placeholder="e.g. 0412 345 678"></div>`
    :`<div class="f2"><div class="fld"><label>Name *</label><input id="pa_n" value="${esc(p.full_name||'')}"></div><div class="fld"><label>Email *</label><input id="pa_e" value="${esc(p.email)}" ${pendEmail?'disabled':''}></div></div>
    <div class="fld"><label>Centre *</label><select id="pa_c" onchange="uHomeChanged()">${opts(cOpts,p.home_centre_id||'','Choose their centre…')}</select>
      <div class="muted" style="font-size:12px;margin-top:4px">They get access to this centre for the roles you choose below. Add more centres to a role any time.</div></div><div class="fld"><label>Phone <span class="muted" style="font-weight:400">· shown to donors in emails if they are the centre’s Accounts Admin (or Lead)</span></label><input id="pa_ph" value="${esc(p.phone||'')}" placeholder="e.g. 0412 345 678"></div>
    <div class="fld"><label>How they get in</label>
      <label class="clopt"><input type="radio" name="pa_how" value="email" checked onchange="el('pa_pwbox').classList.add('hidden')"><span><b>Email them a link</b> to choose their own password <span class="muted">(recommended)</span></span></label>
      <label class="clopt" style="margin-top:6px"><input type="radio" name="pa_how" value="pw" onchange="el('pa_pwbox').classList.remove('hidden')"><span>Give them a <b>temporary password</b> myself</span></label></div>
    <div id="pa_pwbox" class="hidden"><div class="fld"><label>Temporary password *</label><div class="row" style="gap:8px;flex-wrap:nowrap"><input id="pa_pw" value="${tempPw()}" autocomplete="off" style="font-family:ui-monospace,Consolas,monospace"><button class="btn ghost sm" type="button" onclick="el('pa_pw').value=tempPw()">New</button></div>
      <div class="muted" style="font-size:12px;margin-top:4px">At least 8 characters. They’ll be asked to choose their own password when they first sign in.</div></div></div>`}
    <div class="fld"><label>Super Admin</label><select id="u_role">${opts([['user','No — use the roles below'],...(p.role==='national_admin'?[['national_admin','National admin (old) — sees and edits everything']]:[]),['super_admin','Yes — all access, including users and centres']],p.role==='admin'?'user':p.role)}</select></div>
    <div class="muted" style="font-size:12.5px;margin:-4px 0 10px">Roles add together. Each one is for their centre (tick more centres if needed) or all centres.</div>
    ${keys.map(block).join('')}`,
    `${uid&&uid!==S.me.id?`<span class="row" style="margin-right:auto;gap:8px"><button class="btn ghost" onclick="closeModal();uInvite(['${esc((p.email||'').toLowerCase())}'],'user')">Email password link</button><button class="btn ghost" onclick="tempPwModal('${uid}')">Set temporary password</button><button class="btn ghost" style="color:var(--bad,#B3261E);border-color:#E7B8B3" onclick="delUserModal('${uid}')">Delete user</button></span>`:''}<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="saveAccess('${uid||''}')">${uid?'Save':'Add user'}</button>`,'wide');
  UHOME_PREV=p.home_centre_id?String(p.home_centre_id):null;
}
/* their own centre is ticked by default for every role set to "Their centre" */
let UHOME_PREV=null;
function uHomeTick(f){ const h=el('pa_c')?.value; if(!h) return; if(AU_ONLY_ROLES.includes(f)&&centreRec(+h).country==='NZ') return; const cb=document.querySelector(`.fcb_${f}[value="${h}"]`); if(cb) cb.checked=true; }
function uHomeChanged(){ const h=el('pa_c').value; if(el('pa_at')&&h) el('pa_at').innerHTML=uAtCentreHtml(+h,true,el('pa_at').dataset.helps);
  Object.keys(ROLES).filter(f=>el('fm_'+f)&&el('fm_'+f).value==='lead').forEach(f=>{
    if(UHOME_PREV){ const old=document.querySelector(`.fcb_${f}[value="${UHOME_PREV}"]`); const n=document.querySelectorAll('.fcb_'+f+':checked').length; if(old&&n===1&&old.checked) old.checked=false; }
    uHomeTick(f); });
  UHOME_PREV=h; }
const AU_ONLY_ROLES=['tc_lead','sh_lead'];
function readFuncs(){
  const out=[];
  Object.keys(ROLES).filter(f=>el('fm_'+f)).forEach(f=>{const m=el('fm_'+f).value;
    if(ROLES[f].para){ if(m==='lead') [...document.querySelectorAll('.fmb_'+f+':checked')].forEach(x=>{const mm=zsMandal(x.value); if(mm) out.push({func:f,centre_id:mm.centre_id,mandal_id:mm.id});}); return; }
    if(m==='admin') out.push({func:f,centre_id:null});
    if(m==='lead'){ const ticked=[...document.querySelectorAll('.fcb_'+f+':checked')].map(x=>+x.value), h=+(el('pa_c')?.value||0);
      (ticked.length?ticked:(h?[h]:[])).filter(c=>!AU_ONLY_ROLES.includes(f)||centreRec(c).country!=='NZ').forEach(c=>out.push({func:f,centre_id:c})); }});
  return out;
}
async function saveAccess(uid){
  const role=el('u_role').value, funcs=readFuncs(), name=(el('pa_n')?.value||'').trim(), phone=(el('pa_ph')?.value||'').trim()||null, home=+(el('pa_c')?.value||0)||null;
  if(!name){toast('Enter their name');return;}
  if(!home&&role!=='super_admin'){toast('Choose their centre');return;}
  if(uid){
    if(uid===S.me.id&&role!=='super_admin'&&!confirm('This removes your own super admin access. Continue?'))return;
    const r1=await sb.from('profiles').update({role,full_name:name,home_centre_id:home,phone}).eq('id',uid); if(r1.error){toast(r1.error.message);return;}
    const r2=await sb.from('user_functions').delete().eq('user_id',uid); if(r2.error){toast(r2.error.message);return;}
    if(funcs.length){ const r3=await sb.from('user_functions').insert(funcs.map(f=>({user_id:uid,...f}))); if(r3.error){toast(r3.error.message);return;} }
    await sb.from('user_centres').delete().eq('user_id',uid);   // retire the old centre list
  } else {
    const email=(el('pa_e').value||'').trim().toLowerCase(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){toast('Enter a valid email');return;}
    if(S._profs.some(p=>(p.email||'').toLowerCase()===email)){toast('That person already has a login — use Manage on their row');return;}
    const how=(document.querySelector('input[name=pa_how]:checked')||{}).value||'pw';
    if(how==='email'){
      const r=await sb.from('pending_access').upsert({email,full_name:name,role,funcs,home_centre_id:home,phone}); if(r.error){toast(r.error.message);return;}
      if(UREQ) await sb.from('access_requests').update({status:'approved',decided_by:S.me.id,decided_at:new Date().toISOString()}).eq('id',UREQ);
      UREQ=null; closeModal(); await uInvite([email],'new',{[email]:uAccessLine(funcs,home)}); return;
    }
    const pw=el('pa_pw').value.trim(); if(pw.length<8){toast('The temporary password must be at least 8 characters');return;}
    try{ await adminUsers({action:'create',email,full_name:name,home_centre_id:home,phone,password:pw,role,funcs}); }catch(e){toast(e.message);return;}
    if(UREQ){ await sb.from('access_requests').update({status:'approved',decided_by:S.me.id,decided_at:new Date().toISOString()}).eq('id',UREQ); UREQ=null; }
    closeModal(); vUsers(el('view')); credsModal(email,pw,true); return;
  }
  closeModal(); toast('Access saved'); vUsers(el('view'));
}
function tempPw(){ const A='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', r=new Uint32Array(12); crypto.getRandomValues(r);
  return [...r].map(x=>A[x%A.length]).join('').replace(/(.{4})(?!$)/g,'$1-'); }
async function adminUsers(body){
  const {data:{session}}=await sb.auth.getSession();
  const res=await fetch(FN+'/admin-users',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:SUPABASE_ANON_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const out=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(out.error||(res.status===404?'The admin-users function isn’t deployed yet':'HTTP '+res.status));
  return out;
}
function tempPwModal(uid){
  const p=S._profs.find(x=>x.id===uid)||{};
  modal('Set temporary password',p.full_name||p.email,`<p style="margin-top:0">Their current password stops working straight away. They’ll choose a new one when they next sign in.</p>
    <div class="fld"><label>Temporary password</label><div class="row" style="gap:8px;flex-wrap:nowrap"><input id="tp_pw" value="${tempPw()}" autocomplete="off" style="font-family:ui-monospace,Consolas,monospace"><button class="btn ghost sm" type="button" onclick="el('tp_pw').value=tempPw()">New</button></div></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="tempPwSave('${uid}')">Set password</button>`,'',true);
}
async function tempPwSave(uid){
  const pw=el('tp_pw').value.trim(); if(pw.length<8){toast('At least 8 characters');return;}
  let out; try{ out=await adminUsers({action:'reset',user_id:uid,password:pw}); }catch(e){toast(e.message);return;}
  closeModal(); credsModal(out.email,pw,false);
}
function credsModal(email,pw,isNew){
  const link=portalBase(), text=`Sponsorship Reporting Portal sign-in\n${link}\nEmail: ${email}\nTemporary password: ${pw}\nYou'll be asked to choose your own password when you sign in.`;
  window._creds=text;
  modal(isNew?'User added':'Temporary password set',email,`<p style="margin-top:0">Share these details with them. You won’t be able to see this password again.</p>
    <div class="twrap"><table><tbody><tr><td class="muted">Sign-in page</td><td><b>${esc(link)}</b></td></tr><tr><td class="muted">Email</td><td><b>${esc(email)}</b></td></tr>
    <tr><td class="muted">Temporary password</td><td><b style="font-family:ui-monospace,Consolas,monospace;font-size:15px">${esc(pw)}</b></td></tr></tbody></table></div>
    <p class="muted" style="font-size:12px">For safety, send the password separately from the link, for example by text message.</p>`,
    `<button class="btn ghost" onclick="(navigator.clipboard?navigator.clipboard.writeText(window._creds):Promise.reject()).then(()=>toast('Copied')).catch(()=>prompt('Copy:',window._creds))">Copy details</button><button class="btn" data-close>Done</button>`);
}
function delUserModal(uid){
  const p=S._profs.find(x=>x.id===uid)||{};
  modal('Delete user',p.full_name||p.email,`<p style="margin-top:0">This removes <b>${esc(p.full_name||p.email)}</b> (${esc(p.email)}) and their access. They won’t be able to sign in.</p>
    <p>Sponsors, sevā, payments, emails and other records they worked on are kept. They’ll just no longer show who made the change.</p>
    <p class="muted" style="font-size:12.5px">This can’t be undone. To give them access again later, add them as a new user.</p>
    <div class="fld"><label>Type <b>DELETE</b> to confirm</label><input id="du_ok" autocomplete="off" style="max-width:200px"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" style="background:#B3261E;border-color:#B3261E" onclick="delUserGo('${uid}')">Delete user</button>`,'',true);
  setTimeout(()=>el('du_ok')?.focus(),50);
}
async function delUserGo(uid){
  if((el('du_ok').value||'').trim().toUpperCase()!=='DELETE'){toast('Type DELETE to confirm');return;}
  let out; try{ out=await adminUsers({action:'delete',user_id:uid}); }catch(e){toast(e.message);return;}
  closeModal(); toast('User deleted'); vUsers(el('view'));
}
async function delPending(email){ if(!confirm('Remove the pre-assigned access for '+email+'?'))return;
  const {error}=await sb.from('pending_access').delete().eq('email',email); if(error){toast(error.message);return;} vUsers(el('view')); }

/* =======================================================================
   CENTRES (super admin)
   ======================================================================= */
function vCentres(v){
  v.innerHTML=`<h1>Centres</h1>
   <div class="card"><button class="btn sm" onclick="editCentre(null)">+ Add centre</button></div>
   <div class="twrap"><table><thead><tr><th>Code</th><th>Name</th><th>State</th><th>Mandir type</th><th>Status</th><th>Sabha day</th><th>Donor link</th><th>Accounts contact</th><th>Payment details</th><th></th></tr></thead>
   <tbody>${[...S.centres].sort((a,b)=>String(a.country||'AU').localeCompare(String(b.country||'AU'))||STATE_ORDER.indexOf(a.state)-STATE_ORDER.indexOf(b.state)||a.name.localeCompare(b.name)).map(c=>`<tr><td><b>${esc(c.code)}</b></td><td>${esc(c.name)}</td><td>${c.country==='NZ'?'<span class="pill p-mut">New Zealand</span>':esc(c.state)}</td>
     <td>${c.mandir_type?`<span class="pill ${c.mandir_type==='C'?'p-mut':'p-good'}">Type ${esc(c.mandir_type)}</span>`:'<span class="pill p-warn">not set</span>'}</td><td>${c.active?'<span class="pill p-good">Active</span>':'<span class="pill p-mut">Inactive</span>'}</td>
     <td>${DAYS[c.sabha_dow||0]}</td>
     <td>${c.zs_listed===false?'<span class="pill p-warn">Own link only</span>':'<span class="pill p-good">Listed</span>'} <span class="muted" style="font-size:12px">?c=${esc(c.code)}</span></td>
     <td>${c.accounts_email||c.accounts_phone?`<span style="font-size:12.5px">${esc([c.accounts_email,c.accounts_phone].filter(Boolean).join(' · '))}</span>`:'<span class="pill p-warn">not set</span>'}</td>
     <td>${c.payment_details?'✓':'<span class="muted">—</span>'}</td>
     <td class="right"><button class="btn ghost sm" onclick="editCentre(${c.id})">Edit</button></td></tr>`).join('')}</tbody></table></div>
   <p class="muted" style="font-size:12px">Donors choose their state and then a listed mandir. <b>Own link only</b> centres open only through their <code>?c=CODE</code> link. Type A &amp; B mandirs share one sevā list; Type C has its own. New Zealand centres use the NZ list and the NZ donor link (<code>/nz</code>), in NZD.</p>
   <h2 style="margin:28px 0 10px">Mandals — Para &amp; Regional Sabhās</h2>
   <div class="card"><div class="row" style="justify-content:space-between"><span class="muted" style="font-size:13px">${Object.keys(S.zsMandals||{}).length} mandals · shown on the mandal donor link (<code>/mandal</code>) under their state; their sevā is managed by the seva centre.</span>
     <button class="btn sm" onclick="editMandal(null)">+ Add mandal</button></div></div>
   <div class="twrap"><table><thead><tr><th>Mandal</th><th>State</th><th>Kind</th><th>Type</th><th>Seva centre</th><th>Status</th><th></th></tr></thead><tbody>
   ${Object.values(S.zsMandals||{}).sort((a,b)=>centreName(a.centre_id).localeCompare(centreName(b.centre_id))||a.name.localeCompare(b.name)).map(m=>`<tr><td><b>${esc(m.name)}</b></td><td>${esc(m.state)}</td><td>${esc(m.kind)}</td><td>Type ${esc(m.mandal_type)}</td><td>${esc(centreName(m.centre_id))}</td>
     <td>${m.active?'<span class="pill p-good">Active</span>':'<span class="pill p-mut">Inactive</span>'}</td><td class="right"><button class="btn ghost sm" onclick="editMandal('${m.id}')">Edit</button></td></tr>`).join('')}
   </tbody></table></div>`;
}
function editMandal(id){
  const m=id?zsMandal(id):{active:true,mandal_type:'D',kind:'Para Sabha'};
  modal(id?'Edit mandal':'Add mandal','',`<div class="f2"><div class="fld"><label>Name *</label><input id="mm_n" value="${esc(m.name)}"></div>
      <div class="fld"><label>Seva centre *</label><select id="mm_c">${opts(activeOnly(S.centres).map(c=>[c.id,c.name]),m.centre_id,'—')}</select></div></div>
    <div class="f3"><div class="fld"><label>State</label><select id="mm_s">${opts(STATE_ORDER,m.state,'—')}</select></div>
      <div class="fld"><label>Kind</label><select id="mm_k">${opts(['Para Sabha','Regional Sabha'],m.kind)}</select></div>
      <div class="fld"><label>Type</label><select id="mm_t">${opts([['D','Type D'],['T','Type T']],m.mandal_type)}</select></div></div>
    <div class="fld"><label>Status</label><select id="mm_a" style="max-width:240px">${opts([['true','Active'],['false','Inactive (hidden from donors)']],String(m.active))}</select></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="saveMandal(${id?`'${id}'`:'null'})">Save</button>`);
}
async function saveMandal(id){
  const rec={name:el('mm_n').value.trim(),centre_id:+el('mm_c').value||null,state:el('mm_s').value||null,kind:el('mm_k').value,mandal_type:el('mm_t').value,active:el('mm_a').value==='true'};
  if(!rec.name||!rec.centre_id){toast('Name and seva centre are required');return;}
  const r=id?await sb.from('zs_mandals').update(rec).eq('id',id):await sb.from('zs_mandals').insert(rec);
  if(r.error){toast(r.error.message);return;}
  await reloadZholi(); closeModal(); renderView(); toast('Saved','ok');
}
function editCentre(id){
  const c=id?S.centres.find(x=>x.id===id):{active:true};
  modal(id?'Edit centre':'Add centre','',`<div class="f3"><div class="fld"><label>Code *</label><input id="ce_c" value="${esc(c.code)}" placeholder="e.g. NWC"></div>
    <div class="fld"><label>Name *</label><input id="ce_n" value="${esc(c.name)}"></div><div class="fld"><label>State <span class="muted" style="font-weight:400">· Australia</span></label><select id="ce_s">${opts(STATE_ORDER,c.state,'—')}</select></div></div>
    <div class="f3"><div class="fld"><label>Country</label><select id="ce_ct">${opts([['NZ','New Zealand (NZD)']],c.country||'NZ')}</select></div>
      <div class="fld"><label>Mandir type</label><select id="ce_t">${opts([['A','Type A'],['B','Type B'],['C','Type C']],c.mandir_type||'C')}</select></div>
      <div class="fld"><label>Status</label><select id="ce_a">${opts([['true','Active'],['false','Inactive']],String(c.active))}</select></div></div>
    <div class="f2"><div class="fld"><label>Weekly sabha day</label><select id="ce_dow">${opts(DAYS.map((d,i)=>[i,d]),c.sabha_dow||0)}</select></div>
      <div class="muted" style="font-size:12.5px;align-self:end;padding-bottom:12px">New Zealand centres use the NZ Jholi Seva list and the NZ donor link.</div></div>
    <div class="fld"><label>Jholi Seva donor link</label><select id="ce_l">${opts([['true','Listed under its state'],['false','Own link only (not listed)']],String(c.zs_listed!==false))}</select></div>
    <div class="fld"><label>Centre address <span class="muted" style="font-weight:400">· shown with the Accounts team contact at the end of every donor email</span></label><textarea id="ce_ad" rows="2" placeholder="e.g. street, suburb, city, postcode">${esc(c.address||'')}</textarea></div>
    <p class="muted" style="font-size:12.5px;margin:0 0 8px">Donor emails show the email and phone of this centre’s <b>Accounts Admin</b> user (or <b>Accounts Lead</b> if there is no Admin) — set their phone on Users &amp; Roles. The two boxes below are used only if the centre has neither.</p>
    <div class="f2"><div class="fld"><label>Fallback accounts email</label><input id="ce_ae" type="email" value="${esc(c.accounts_email)}" placeholder="e.g. accounts.auckland@nz.baps.org"></div>
      <div class="fld"><label>Fallback accounts phone</label><input id="ce_ap" value="${esc(c.accounts_phone)}" placeholder="e.g. 09 000 0000"></div></div>
    <div class="fld"><label>Payment details <span class="muted" style="font-weight:400">· included in Jholi Seva payment reminders</span></label>
      <textarea id="ce_pd" rows="3" placeholder="e.g. Bank transfer to BAPS … Account 00-0000-0000000-00, reference: your name">${esc(c.payment_details)}</textarea></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="saveCentre(${id||'null'})">Save</button>`);
}
async function saveCentre(id){
  const rec={code:el('ce_c').value.trim().toUpperCase(),name:el('ce_n').value.trim(),state:el('ce_s').value.trim()||null,active:el('ce_a').value==='true',
    zs_listed:el('ce_l').value==='true',sabha_dow:+el('ce_dow').value,payment_details:el('ce_pd').value.trim()||null,mandir_type:el('ce_t').value,country:el('ce_ct').value,
    accounts_email:el('ce_ae').value.trim().toLowerCase()||null,accounts_phone:el('ce_ap').value.trim()||null,address:el('ce_ad').value.trim()||null};
  if(rec.accounts_email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rec.accounts_email)){toast('Check the Accounts team email');return;}
  if(!rec.code||!rec.name){toast('Code and name are required');return;}
  if(rec.country==='NZ') rec.state=null;
  const res=id?await sb.from('centres').update(rec).eq('id',id):await sb.from('centres').insert(rec);
  if(res.error){toast(res.error.message);return;}
  const {data}=await sb.from('centres').select('*').order('name'); S.centres=data||[]; closeModal(); renderView(); toast('Centre saved');
}


/* =======================================================================
   MODULES (super admin) — switch whole sections On, Reports only, or Off
   ======================================================================= */
let MODDRAFT=null;
function vModules(v){
  if(!isSuper()){ v.innerHTML='<h1>Modules</h1><div class="card muted">Only the Super Admin can change modules.</div>'; return; }
  MODDRAFT=MODDRAFT||Object.fromEntries(MODULES.map(m=>[m.k,(window.MODSET||{})[m.k]||'on']));
  const changed=MODULES.some(m=>MODDRAFT[m.k]!==((window.MODSET||{})[m.k]||'on'));
  v.innerHTML=`<h1>Modules</h1><div class="pagesub">Switch whole sections of the portal on or off for everyone. Nothing is deleted — switching a module back on brings everything back as it was.</div>
    <div class="card">
      <div class="muted" style="font-size:13px;margin-bottom:12px"><b>On</b> — normal. &nbsp; <b>Reports only</b> — its pages, Home cards and “+ New” items are hidden (no adding or changing), but its figures stay in Reports and the dashboard. &nbsp; <b>Off</b> — hidden everywhere, left out of reports and totals, and its code isn’t loaded.</div>
      <div class="twrap"><table><thead><tr><th>Module</th><th>What it covers</th><th>Setting</th></tr></thead><tbody>
      ${MODULES.map(m=>{ const cur=MODDRAFT[m.k], forced=(m.k==='rts'&&MODDRAFT.jholi==='off')||(m.k==='banners'&&MODDRAFT.events!=='on');
        return `<tr><td><b>${esc(m.label)}</b></td><td class="muted wrap" style="font-size:13px;white-space:normal">${esc(m.note)}${forced?` <span class="pill p-warn">off while ${m.k==='rts'?'Jholi Seva is off':'Event Sponsorship isn’t on'}</span>`:''}</td>
          <td style="white-space:nowrap;width:1%"><span class="seg" style="display:inline-flex;flex-wrap:nowrap">${Object.entries(MOD_STATES).filter(([s])=>s!=='reports'||m.reports.length).map(([s,l])=>`<button type="button" class="${cur===s?'on':''}" onclick="MODDRAFT['${m.k}']='${s}';vModules(el('view'))">${l}</button>`).join('')}</span></td></tr>`; }).join('')}
      </tbody></table></div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn" ${changed?'':'disabled'} onclick="modSave()">Save and reload</button>${changed?`<button class="btn ghost" onclick="MODDRAFT=null;vModules(el('view'))">Undo changes</button><span class="muted" style="font-size:13px">Not saved yet</span>`:''}</div>
    </div>
    <div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap">
      <div><b>Donor emails</b><div class="muted" style="font-size:13px;max-width:640px">Pause while testing: confirmations, invitations, reminders and thank-yous are not sent, only logged as “Paused (testing)”. Staff login emails still go. Switch on when you go live.</div></div>
      <span class="seg" style="display:inline-flex"><button type="button" class="${S.emailPause?'':'on'}" onclick="${S.emailPause?'emailPauseSet(false)':''}">On</button><button type="button" class="${S.emailPause?'on':''}" onclick="${S.emailPause?'':'emailPauseSet(true)'}">Paused</button></span></div></div>
    <div class="muted" style="font-size:12.5px">Sign-in, Home, Donors, Emails, Users &amp; Roles, Centres and Modules are always on. The public donor forms aren’t affected by the module switches above.</div>`;
}
/* Testing mode: pause every email to donors (Jholi confirmations, invitations, reminders, thank-yous). Staff login
   emails still go. Emails made while paused are logged as "Paused (testing)" and are never sent later. */
async function emailPauseSet(on){
  if(!on&&!confirm('Switch donor emails back on? From now on confirmations, invitations and reminders go to donors for real. Emails made while paused are not sent.')) return;
  const {error}=await sb.rpc('set_email_pause',{p_paused:on});
  if(error){ toast(/function|not exist/i.test(error.message)?'Run 85_email_pause.sql in Supabase first':error.message); return; }
  S.emailPause=on; emailPauseBar(); vModules(el('view')); toast(on?'Donor emails paused':'Donor emails are on — they now go to donors','ok');
}
async function modSave(){
  const {error}=await sb.rpc('set_modules',{p_value:MODDRAFT});
  if(error){ toast(/function|not exist/i.test(error.message)?'Run 67_modules.sql in Supabase first':error.message); return; }
  toast('Modules saved — reloading','ok'); setTimeout(()=>location.reload(),600);
}

/* Create every waiting login at once, each with its own temporary password. The passwords are made here in the
   browser and only offered as a download — share each one with its person separately from the portal link. */
let BULK=null;
async function bulkLogins(){
  const list=(S._pend||[]).slice(); if(!list.length) return;
  if(!confirm(`Create ${list.length} logins now? Each gets its own temporary password, which you can download as a file at the end. Nobody is emailed.`)) return;
  BULK={done:[],failed:[]};
  modal('Creating logins',`0 of ${list.length}`,`<div class="muted" id="bl_s">Starting…</div><div style="height:8px;background:#EEE8E0;border-radius:6px;margin-top:10px;overflow:hidden"><div id="bl_bar" style="height:100%;width:0;background:#C9631C;transition:width .2s"></div></div>`,'','',false);
  for(let i=0;i<list.length;i++){
    const p=list[i], pw=tempPw();
    try{ await adminUsers({action:'create',email:p.email,full_name:p.full_name||p.email,home_centre_id:p.home_centre_id,password:pw,role:p.role||'user',funcs:p.funcs||[]});
         BULK.done.push({email:p.email,name:p.full_name||'',centre:p.home_centre_id?centreName(p.home_centre_id):'',pw}); }
    catch(e){ BULK.failed.push({email:p.email,name:p.full_name||'',error:e.message}); }
    const s_=el('bl_s'), b_=el('bl_bar'); if(s_) s_.textContent=`${i+1} of ${list.length} · ${p.email}`; if(b_) b_.style.width=Math.round((i+1)/list.length*100)+'%';
  }
  closeModal(); vUsers(el('view'));
  modal('Logins created',`${BULK.done.length} created${BULK.failed.length?' · '+BULK.failed.length+' not created':''}`,`
    <p style="margin-top:0">Download the temporary passwords now — they aren’t kept anywhere and can’t be shown again. Share each one with its person <b>separately</b> from the portal link. Everyone is asked to choose their own password when they first sign in.</p>
    ${BULK.failed.length?`<div class="note" style="margin:10px 0"><b>Not created:</b><br>${BULK.failed.map(f=>`${esc(f.email)} — ${esc(f.error)}`).join('<br>')}</div>`:''}`,
    `<button class="btn" onclick="bulkCSV()">Download temporary passwords (CSV)</button><button class="btn ghost" data-close>Close</button>`);
}
function bulkCSV(){ if(!BULK) return; dl('portal-logins-'+todayISO()+'.csv',csv([['Name','Email','Centre','Temporary password'],...BULK.done.map(x=>[x.name,x.email,x.centre,x.pw])])); }

/* ---------- login emails (v12.6) ---------- */
async function uInvite(emails,why,given){
  emails=[...new Set(emails.filter(Boolean))]; if(!emails.length) return;
  if(emails.length>1&&!confirm(`Email ${emails.length} people a link to choose their password?`)) return;
  const access={}; emails.forEach(e=>{ const p=(S._pend||[]).find(x=>x.email===e), u=(S._profs||[]).find(x=>(x.email||'').toLowerCase()===e);
    const list=p?(p.funcs||[]):u?(S._byU[u.id]||[]):[]; access[e]=(given&&given[e])||uAccessLine(list, p?p.home_centre_id:u?.home_centre_id); });
  const done=[], failed=[], step=25;
  modal('Sending login emails',`0 of ${emails.length}`,`<div class="muted" id="ui_s">Starting…</div><div style="height:8px;background:#EEE8E0;border-radius:6px;margin-top:10px;overflow:hidden"><div id="ui_bar" style="height:100%;width:0;background:#C9631C;transition:width .2s"></div></div>`,'','',false);
  for(let i=0;i<emails.length;i+=step){
    const part=emails.slice(i,i+step);
    try{ const r=await adminUsers({action:'invite',emails:part,redirect:portalBase()+'?welcome=1',access}); (r.results||[]).forEach(x=>x.ok?done.push(x.email):failed.push(x)); }
    catch(e){ part.forEach(m=>failed.push({email:m,error:e.message})); }
    const n=Math.min(i+step,emails.length); if(el('ui_s')) el('ui_s').textContent=`${n} of ${emails.length}`; if(el('ui_bar')) el('ui_bar').style.width=Math.round(n/emails.length*100)+'%';
  }
  closeModal(); vUsers(el('view'));
  if(!failed.length){ toast(done.length===1?`Login email sent to ${done[0]}`:`${done.length} login emails sent`,'ok'); return; }
  modal('Login emails',`${done.length} sent · ${failed.length} not sent`,`<div class="note">${failed.map(f=>`<div><b>${esc(f.email)}</b> — ${esc(f.error)}</div>`).join('')}</div>`,`<button class="btn" data-close>Close</button>`);
}
function uAccessLine(list,home){
  if(list.some(f=>f.func==='nat_accounts')) return 'National Accounts (all centres)';
  const parts=[]; const by={}; list.forEach(f=>{ const lab=(ROLES[f.func]||{}).label||f.func; (by[lab]=by[lab]||[]).push(f.mandal_id?((zsMandal(f.mandal_id)||{}).name||''):centreName(f.centre_id)); });
  Object.entries(by).forEach(([lab,cs])=>parts.push(`${lab} for ${cs.filter(Boolean).slice(0,4).join(', ')}${cs.length>4?' and '+(cs.length-4)+' more':''}`));
  return parts.join('; ')||(home?centreName(home):'');
}
async function uLoadStatus(){
  let r; try{ r=await adminUsers({action:'status'}); }catch(e){ return; }
  const last={}; (r.users||[]).forEach(u=>last[u.id]=u.last_sign_in_at);
  const never=[];
  document.querySelectorAll('.ustat').forEach(d=>{ const t=last[d.dataset.uid], inv=d.dataset.inv;
    if(t) d.textContent='Last signed in '+fmtDateS(String(t).slice(0,10));
    else { d.innerHTML=(inv?'Login email sent '+fmtDateS(inv.slice(0,10))+' · ':'')+'<b style="color:#8C4A0B">hasn’t signed in yet</b> · <a href="#" onclick="uInvite([\''+esc((S._profs.find(p=>p.id===d.dataset.uid)||{}).email||'')+'\'],\'user\');return false" style="color:#BD5813">email login link</a>'; never.push(d.dataset.uid); } });
  S._never=never; const b=el('u_bulkInv'); if(b&&never.length){ b.textContent=`Email login link to ${never.length} who haven’t signed in`; b.classList.remove('hidden'); }
}
function uInviteNever(){ uInvite((S._never||[]).map(id=>(S._profs.find(p=>p.id===id)||{}).email).filter(Boolean),'user'); }

/* ---------- access requests from the sign-in page ---------- */
const UREQ_HELPS={accounts:'Accounts (receipts, payments)',coordinator:'Mandir coordinator (sponsors, sabhas)',parasabha:'Parasabha lead',sponsorship:'Event sponsorship',other:'Something else'};
function uReqFuncs(r){
  if(r.helps_with==='parasabha'&&r.mandal_id) return [{func:'para_lead',centre_id:r.centre_id,mandal_id:r.mandal_id}];
  const f={accounts:'acc_admin',coordinator:'coordinator',sponsorship:'sponsorship'}[r.helps_with];
  return f?[{func:f,centre_id:r.centre_id}]:[];
}
function uReqCard(){
  const L=S._reqs||[]; if(!L.length) return '';
  return `<div class="card" style="border-color:#C9631C"><h2 style="margin-top:0">Access requests (${L.length})</h2>
    <p class="muted" style="margin-top:-6px;font-size:13px">People who asked for access on the sign-in page. Nothing is granted until you approve: choose their role and centre, and the portal emails them a link to choose their password.</p>
    <div class="twrap"><table><thead><tr><th>Person</th><th>Mandir</th><th>Will help with</th><th>Asked</th><th></th></tr></thead><tbody>
    ${L.map(r=>`<tr><td><b>${esc(r.full_name)}</b><br><span class="muted" style="font-size:12px">${esc(r.email)}${r.mobile?' · '+esc(r.mobile):''}</span>${r.note?`<div style="font-size:12.5px;margin-top:3px">“${esc(r.note)}”</div>`:''}</td>
      <td>${esc(centreName(r.centre_id))}${r.mandal_id?`<br><span class="muted" style="font-size:12px">${esc((zsMandal(r.mandal_id)||{}).name||'')}</span>`:''}${(()=>{const L=uAtCentre(r.centre_id).list, n=L.length, same=L.filter(u=>u.funcs.some(f=>(UREQ_SAME[r.helps_with]||[]).includes(f))).length; return `<br><span style="font-size:12px;font-weight:600;color:${n?'#8C4A0B':'#6D7376'}">${n?n+' already '+(n===1?'has':'have')+' access here'+(same?` · ${same} with the same access`:''):'nobody has access here yet'}</span>`;})()}</td>
      <td>${esc(UREQ_HELPS[r.helps_with]||r.helps_with||'')}</td><td>${fmtDateS(String(r.created_at).slice(0,10))}</td>
      <td class="right" style="white-space:nowrap"><button class="btn sm btn-donor" onclick="editAccess(null,null,'${r.id}')">Approve…</button> <button class="btn ghost sm" onclick="uDecline('${r.id}')">Decline</button></td></tr>`).join('')}
    </tbody></table></div></div>`;
}
function uDecline(id){
  const r=(S._reqs||[]).find(x=>x.id===id); if(!r) return;
  modal('Decline access request',esc(r.full_name)+' · '+esc(r.email),`<div class="fld"><label>Reason <span class="muted" style="font-weight:400">· optional, included in the email</span></label><textarea id="ud_r" rows="3"></textarea></div>
    <label class="clopt"><input type="checkbox" id="ud_n" checked><span>Email them politely to let them know</span></label>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="uDeclineGo('${id}')">Decline</button>`);
}
async function uDeclineGo(id){
  try{ const r=await adminUsers({action:'decline',request_id:id,reason:el('ud_r').value,notify:el('ud_n').checked}); closeModal(); vUsers(el('view')); toast(r.error?'Declined (email not sent: '+r.error+')':'Request declined'+(r.emailed?' and emailed':''),r.error?'':'ok'); }
  catch(e){ toast(e.message); }
}

/* who already has access at a centre — shown before approving a new person there */
const UREQ_SAME={accounts:['acc_admin','acc_lead','accounts','nat_accounts'],coordinator:['coordinator','network'],parasabha:['para_lead'],sponsorship:['sponsorship']};
function uAtCentre(cid){
  const at=(list,home)=>home===cid||(list||[]).some(f=>f.centre_id===cid);
  const lab=f=>((ROLES[f.func]||{}).label||f.func)+(f.mandal_id?' · '+((zsMandal(f.mandal_id)||{}).name||''):'');
  const mk=(name,email,list,login)=>{ const fs=(list||[]).filter(f=>f.centre_id===cid); return {name,email,login,funcs:fs.map(f=>f.func),roles:[...new Set(fs.map(lab))]}; };
  const users=(S._profs||[]).filter(p=>!['super_admin','national_admin'].includes(p.role)&&at(S._byU[p.id],p.home_centre_id)).map(p=>mk(p.full_name||p.email,p.email,S._byU[p.id],true));
  const pend=(S._pend||[]).filter(p=>at(p.funcs,p.home_centre_id)).map(p=>mk(p.full_name||p.email,p.email,p.funcs,false));
  const nat=(S._profs||[]).filter(p=>(S._byU[p.id]||[]).some(f=>f.func==='nat_accounts')).length;
  const rank=u=>u.funcs.some(f=>f!=='para_lead')?0:1;     // centre-wide roles first, then parasabha leads
  return {list:[...users,...pend].sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name)),nat};
}
function uAtCentreHtml(cid,open,helps){
  const {list,nat}=uAtCentre(cid), same=UREQ_SAME[helps]||[];
  if(!list.length) return `<div class="note" style="margin:0 0 12px;font-size:13px">Nobody has access at <b>${esc(centreName(cid))}</b> yet${nat?` (apart from ${nat} National Accounts user${nat===1?'':'s'})`:''}.</div>`;
  const sameN=list.filter(u=>u.funcs.some(f=>same.includes(f))).length, paraN=list.filter(u=>u.funcs.length&&u.funcs.every(f=>f==='para_lead')).length;
  const bits=[sameN&&same.length?`<b>${sameN}</b> with the same kind of access they asked for`:'',paraN?`${paraN} parasabha lead${paraN===1?'':'s'}`:'',nat?`plus ${nat} National Accounts`:''].filter(Boolean).join(' · ');
  return `<details ${open?'open':''} class="note" style="margin:0 0 12px;font-size:13px;background:#FFF8F1;border-color:#F0C9A6"><summary style="cursor:pointer;font-weight:700;color:#8C4A0B">${list.length} ${list.length===1?'person already has':'people already have'} access at ${esc(centreName(cid))}</summary>
    ${bits?`<div style="margin:6px 0 0;color:#4F565B">${bits}</div>`:''}
    <div style="max-height:260px;overflow:auto;margin-top:8px"><table style="width:100%;font-size:12.5px;border-collapse:collapse">${list.map(u=>{const hit=u.funcs.some(f=>same.includes(f));
      return `<tr style="border-top:1px solid #F3E3D3;${hit?'background:#FDEBDC':''}"><td style="padding:5px 6px"><b>${esc(u.name)}</b><br><span class="muted">${esc(u.email)}</span></td><td style="padding:5px 6px">${u.roles.join(', ')||'<span class="muted">home centre only</span>'}${hit?' <span class="pill p-warn" style="font-size:10.5px">same as requested</span>':''}</td><td style="padding:5px 6px;white-space:nowrap" class="muted">${u.login?'':'no login yet'}</td></tr>`;}).join('')}</table></div></details>`;
}
