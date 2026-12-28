/* Sponsorship Reporting Portal — js/donors.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   DONORS — everyone in one list: Jholi Seva / NZ system donors, event sponsors and in-kind donors,
   joined by email or mobile. Super admin and Local Accounts Admin.
   ======================================================================= */
let DN={q:'',centre:'',gives:''};
const dnKey = (email,mobile,fallback) => (firstEmail(email)||'').toLowerCase()||normMob(mobile)||fallback;
function donorPeople(){
  const by={}, add=(key,o)=>{ const p=by[key]=by[key]||{key,name:'',mobile:'',email:'',centres:new Set(),zs:null,rts:false,sp:[],dik:[],jholi:0,com:0,col:0,last:''};
    p.name=p.name||o.name; p.mobile=p.mobile||o.mobile||''; p.email=p.email||firstEmail(o.email)||''; if(o.centre) p.centres.add(o.centre);
    if(o.last&&String(o.last)>p.last) p.last=String(o.last).slice(0,10); return p; };
  if(modSee('jholi')) Object.values(S.zsDonors).forEach(d=>{ const cs=S.zsCommits.filter(c=>c.donor_id===d.id&&zsLive(c));
    const p=add(dnKey(d.email,d.mobile,'zs:'+d.id),{name:d.full_name,mobile:d.mobile,email:d.email,centre:d.home_centre_id||(cs[0]||{}).centre_id,last:cs.map(c=>c.created_at).sort().pop()||d.created_at});
    cs.forEach(c=>p.centres.add(c.centre_id));
    if(!p.zs) p.zs=d; p.rts=p.rts||!!d.rts_id; p.jholi+=cs.length;
    cs.filter(c=>hasFunc('accounts',c.centre_id)).forEach(c=>{ p.com+=+zsFin(c).amount||0; p.col+=+zsFin(c).collected_amount||0; }); });
  if(modSee('events')) S.sponsors.forEach(x=>{ const p=add(dnKey(x.email,x.phone,'sp:'+(x.business_name||x.contact_name||x.id).toLowerCase()),{name:x.contact_name||x.business_name,mobile:x.phone,email:x.email,centre:x.centre_id,last:x.created_at}); p.sp.push(x); });
  if(modSee('dik')) S.dikDonors.forEach(x=>{ const p=add(dnKey(x.email,x.phone||x.mobile,'dik:'+x.id),{name:x.contact_name||x.business_name,mobile:x.phone||x.mobile,email:x.email,centre:x.centre_id,last:x.created_at}); p.dik.push(x); });
  return Object.values(by);
}
function donorRows(){
  const q=DN.q.trim().toLowerCase(), qd=q.replace(/\D/g,'');
  return donorPeople().filter(p=>(!DN.centre||p.centres.has(+DN.centre))
      &&(!DN.gives||(DN.gives==='jholi'&&p.jholi)||(DN.gives==='event'&&p.sp.length)||(DN.gives==='dik'&&p.dik.length)||(DN.gives==='rts'&&p.rts)||(DN.gives==='none'&&!p.jholi&&!p.sp.length&&!p.dik.length))
      &&(!q||[p.name,p.email,p.zs?.ref,...p.sp.map(x=>x.business_name)].join(' ').toLowerCase().includes(q)||(qd.length>=4&&normMob(p.mobile).includes(qd))))
    .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
}
function donorOpen(key){ const p=donorPeople().find(x=>x.key===key); if(!p) return;
  if(p.zs) return zsDonorModal(p.zs.id); if(p.sp.length) return editSponsor(p.sp.sort((a,b)=>(b.season_year||0)-(a.season_year||0))[0].id); if(p.dik.length) return dikDonorModal(p.dik[0].id); }
function dnPop(toggle){ const q=el('dn_q'); if(!q) return;
  comboPop(q,donorRows().map(p=>({label:p.name||'—',tag:p.zs?.ref||'',sub:[p.mobile,p.email,[p.jholi?'Jholi':'',p.sp.length?'Event':'',p.dik.length?'In kind':''].filter(Boolean).join(', ')].filter(Boolean).join(' · '),open:()=>donorOpen(p.key)})),toggle); }
function vDonors(v){
  const cs=activeOnly(S.centres.filter(c=>unscoped()||hasFunc('accounts',c.id))), list=donorRows(), all=donorPeople(), acc=zsAccAny();
  const N=k=>all.filter(k).length;
  v.innerHTML=`<h1>Donors</h1><div class="pagesub">Everyone who gives — Jholi Seva and NZ system donors, event sponsors and Donation in Kind donors — matched by email or mobile.</div>
   <div class="tiles"><div class="tile"><div class="lab">Donors</div><div class="big">${all.length}</div><div class="foot">people and businesses</div></div>
     <div class="tile"><div class="lab">Jholi Seva</div><div class="big">${N(p=>p.jholi)}</div><div class="foot">with sevā on record</div></div>
     <div class="tile"><div class="lab">From NZ system</div><div class="big">${N(p=>p.rts)}</div><div class="foot">linked to an NZ system donor</div></div>
     <div class="tile"><div class="lab">Event Sponsorship and Donation in Kind</div><div class="big">${N(p=>p.sp.length||p.dik.length)}</div><div class="foot">sponsors and in-kind donors</div></div></div>
   <div class="card"><div class="row" style="justify-content:space-between"><div class="row">
     <div class="combo" style="width:280px"><input id="dn_q" style="width:100%" placeholder="Search name, mobile, email, ref…" value="${esc(DN.q)}" onfocus="dnPop()" onclick="dnPop()" oninput="DN.q=this.value;clearTimeout(window._dq);window._dq=setTimeout(()=>{renderView();const i=document.querySelector('#view input[placeholder^=Search]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250)"><button type="button" class="combo-arrow" title="Show all donors" onclick="dnPop(true)">▾</button></div>
     ${cs.length>1?`<select style="width:180px" onchange="DN.centre=this.value;renderView()">${opts(cs.map(c=>[c.id,c.name]),DN.centre,'All mandirs')}</select>`:''}
     <select style="width:170px" onchange="DN.gives=this.value;renderView()">${opts([['jholi','Jholi Seva'],['event','Event sponsors'],['dik','Donation in Kind'],['rts','From NZ system'],['none','No giving recorded yet']],DN.gives,'Everyone')}</select></div>
     <div class="row"><button class="btn ghost sm" onclick="donorCSV()">Export CSV</button>${acc?`<button class="btn sm" onclick="zsDonorEdit(null)">+ Add donor</button>`:''}</div></div></div>
   <div class="card"><div class="twrap"><table><thead><tr><th>Name</th><th>Mobile</th><th>Email</th><th>Mandir</th><th>Gives to</th>${acc?'<th class="right">Jholi committed</th><th class="right">Collected</th>':''}<th>Last activity</th></tr></thead>
   <tbody>${list.slice(0,500).map(p=>`<tr class="click" onclick="donorOpen(${esc(JSON.stringify(p.key))})">
     <td><b>${esc(p.name)}</b>${p.zs?.ref?` <span class="muted">· ${esc(p.zs.ref)}</span>`:''}</td><td>${esc(p.mobile)}</td><td>${esc(p.email)}</td>
     <td>${esc([...p.centres].map(centreName).slice(0,2).join(', '))}${p.centres.size>2?' +'+(p.centres.size-2):''}</td>
     <td>${[p.jholi?`<span class="pill p-good">Jholi ${p.jholi}</span>`:'',p.sp.length?`<span class="pill p-blue">Event ${p.sp.length}</span>`:'',p.dik.length?`<span class="pill p-warn">Donation in Kind</span>`:'',p.rts?'<span class="pill p-mut">NZ system</span>':''].join(' ')||'<span class="muted">—</span>'}</td>
     ${acc?`<td class="right">${p.com?fmtMoney2(p.com):'—'}</td><td class="right">${p.col?fmtMoney2(p.col):'—'}</td>`:''}
     <td>${p.last?fmtDateS(p.last):'—'}</td></tr>`).join('')||'<tr><td colspan="8" class="center muted" style="padding:24px">No donors match.</td></tr>'}</tbody></table></div>
   ${list.length>500?`<p class="muted" style="font-size:12.5px">Showing the first 500 of ${list.length}. Search or filter to narrow the list.</p>`:''}</div>`;
}
function donorCSV(){
  const acc=zsAccAny(), head=['Name','Donor ref','Mobile','Email','Mandir','Jholi sevā','Event sponsorships','Donation in Kind','NZ system linked','Last activity'];
  if(acc) head.push('Jholi committed','Jholi collected');
  dl('donors.csv',csv([head,...donorRows().map(p=>{const r=[p.name,p.zs?.ref||'',p.mobile,p.email,[...p.centres].map(centreName).join('; '),p.jholi,p.sp.length,p.dik.length?'Yes':'',p.rts?'Yes':'',p.last];
    if(acc) r.push(p.com,p.col); return r;})]));
}

