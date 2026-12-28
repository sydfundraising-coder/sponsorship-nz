/* Sponsorship Reporting Portal — js/home.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   HOME — what needs doing today, for each person's role
   ======================================================================= */
function hcard(prog,title,count,inner,link,action){
  const html=`<div class="card hcard"><h2><span>${title} ${count?`<span class="count">${count}</span>`:''}</span>
    <span class="row" style="gap:12px">${action||''}${link?`<a class="linkish" href="${link}">View all</a>`:''}</span></h2>${inner}</div>`;
  return {prog,html,toString(){return html;}};
}
function homeGroups(cards){
  const g=[]; cards.forEach(c=>{let x=g.find(y=>y.p===c.prog); if(!x){x={p:c.prog,items:[]}; g.push(x);} x.items.push(c.html);});
  return g.map(x=>`<section class="hsec"><h2>${x.p}</h2><div class="hgrid">${x.items.join('')}</div></section>`).join('');
}
const htile=(l,b,f)=>`<div class="tile"><div class="lab">${l}</div><div class="big">${b}</div><div class="foot">${f}</div></div>`;
function spGo(st){ FILTER={program:'',centre:'',tier:'',status:st,year:String(dashYears()[0]),q:''}; location.hash='#sponsors'; }
function vHome(v){
  const t=todayISO(), soon=addDays(t,14), past=addDays(t,-21);
  const first=String(S.profile?.full_name||'').split(' ')[0];
  const hr=new Date().getHours(); const greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  const cards=[], tiles=[]; let homeDash=false; try{ homeDash=canPage('overview')&&(spAccess()||zsAccess()||dikAccess()||projAccess()); }catch(e){}

  if(zsAccess()&&canPage('zs-sabhas')){
    try{
    const y=zsDefaultYear(), ok=new Set(zsCentres().map(c=>c.id));
    if(zsAccAny()){ const ids=activeOnly(funcCentres('accounts')).map(c=>c.id), st=zsStats(y,ids);
      const com=sum(ids,i=>st[i].committed), col=sum(ids,i=>st[i].collected);
      tiles.push(htile('Jholi Seva '+y,fmtMoney(com),`${fmtMoney(col)} collected · ${pct(col,com)}`)); }
    else { const n=S.zsCommits.filter(c=>zsLive(c)&&c.year===y&&ok.has(c.centre_id));
      tiles.push(htile('Jholi Seva '+y,new Set(n.map(c=>c.donor_id)).size+' sponsors',n.length+' sabha sponsorships')); }

    const up=S.zsSabhas.filter(s=>ok.has(s.centre_id)&&zsFixed(s)&&s.sabha_date>=t&&s.sabha_date<=soon)
      .sort((a,b)=>a.sabha_date.localeCompare(b.sabha_date)||centreName(a.centre_id).localeCompare(centreName(b.centre_id)));
    const toInvite=up.reduce((n,s)=>n+S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)&&!c.invited_at).length,0);
    const rows=up.map(s=>{const cm=S.zsCommits.filter(c=>c.sabha_id===s.id&&zsLive(c)), un=cm.filter(c=>!c.invited_at), acc=hasFunc('accounts',s.centre_id);
      return `<div class="task"><div><div class="t1">${fmtDate(s.sabha_date)}${s.start_time?' · '+esc(s.start_time):''} <span class="muted" style="font-weight:500">· ${esc(centreName(s.centre_id))}</span></div>
        <div class="t2">${cm.length?esc(cm.map(zsShowName).join(', ')):'<span class="muted">No sponsor yet</span>'}${cm.length?` · <span class="pill ${un.length?'p-warn':'p-good'}">${cm.length-un.length}/${cm.length} invited/reminded</span>`:''}</div></div>
        <div class="acts">${un.length?`<button class="btn sm" onclick="zsEmail('${s.id}','zs_invite','home')">Invite / remind</button>`:''}
          ${acc&&cm.length?`<button class="btn ghost sm" onclick="zsSlides(['${s.id}'])">Slide</button>`:''}
          <button class="btn ghost sm" onclick="zsSabhaModal('${s.id}')">Open</button></div></div>`;}).join('');
    cards.push(hcard('Jholi Seva','Sabhas in the next 2 weeks',toInvite?toInvite+' to invite':0,rows||'<div class="allclear">✓ No sabhas in the next two weeks.</div>','#zs-sabhas'));
      }catch(e){ console.error('Home card skipped:',e); }
  }
  if(zsAccAny()&&(canPage('zs-donors')||canPage('zs-rts'))){
    try{
    const owe={}; S.zsCommits.forEach(c=>{ if(zsLive(c)&&hasFunc('accounts',c.centre_id)&&zsOut(c)>0.005&&zsEff(c)&&zsEff(c)<=soon) (owe[c.donor_id]=owe[c.donor_id]||[]).push(c); });
    const dids=Object.keys(owe).sort((a,b)=>sum(owe[b],zsOut)-sum(owe[a],zsOut));
    const total=sum(dids,d=>sum(owe[d],zsOut));
    const rows=dids.slice(0,6).map(did=>{const d=zsDonor(did); return `<div class="task"><div><div class="t1">${esc(d.full_name)}</div>
      <div class="t2">${owe[did].length} sabha${owe[did].length>1?'s':''} · <b>${fmtMoney2(sum(owe[did],zsOut))}</b> due${d.email?'':' · <span class="muted">no email</span>'}</div></div>
      <div class="acts">${d.email?`<button class="btn ghost sm" onclick="zsPayReminder(['${did}'],null,'${soon}')">Remind</button>`:''}${waBtn(d.mobile,fill(tplFor('zholi','zs_payment',owe[did][0].centre_id).body,zsPayVars(did,soon)))}</div></div>`;}).join('');
    cards.push(hcard('Jholi Seva','Payments due',dids.length,
      (rows?`<div class="muted" style="font-size:12.5px;margin-bottom:4px">${fmtMoney2(total)} outstanding for sabhas up to ${fmtDateS(soon)}${dids.length>6?` · showing the largest 6 of ${dids.length}`:''}</div>`+rows:'<div class="allclear">✓ All sabha contributions are up to date.</div>'),
      '#zs-donors', dids.length?`<button class="btn sm" onclick="zsPayReminder(${esc(JSON.stringify(dids))},null,'${soon}')">Remind all</button>`:''));
      }catch(e){ console.error('Home card skipped:',e); }
  }
  if(spAccess()&&modUse('events')&&(canPage('sponsors')||canPage('artwork'))){
    try{
    const yr=String(dashYears()[0]); const cur=S.sponsors.filter(s=>String(s.season_year||2026)===yr);
    const k=kpi(cur); tiles.push(htile('Event Sponsorship '+yr,fmtMoney(k.secured),`${fmtMoney(k.collected)} collected · ${k.n} sponsors`));
    const nt=cur.filter(s=>s.payment_status==='paid'&&!emailsFor('sponsorship',s.id,'thank_you').length&&canSendClient('sponsorship','thank_you',s.centre_id));
    const up=cur.filter(s=>s.payment_status!=='paid'&&canSendClient('sponsorship','payment_reminder',s.centre_id));
    const art=cur.filter(s=>!['approved','printed','na'].includes(s.artwork_status));
    const line=(t1,t2,acts)=>`<div class="task"><div><div class="t1">${t1}</div><div class="t2">${t2}</div></div><div class="acts">${acts}</div></div>`;
    S._homeSp={nt,up};
    const rows=[
      nt.length?line(`<span class="count">${nt.length}</span> paid, not yet thanked`,'Send a thank-you email',`<button class="btn sm" onclick="openComposer({module:'sponsorship',kind:'thank_you',title:'Thank-you emails',recipients:spRecipients(S._homeSp.nt,'thank_you')})">Send thank-yous</button><button class="btn ghost sm" onclick="spGo('thank0')">View</button>`):'',
      up.length?line(`<span class="count">${up.length}</span> not yet paid`,`${fmtMoney(sum(up,s=>s.amount))} outstanding`,`<button class="btn ghost sm" onclick="openComposer({module:'sponsorship',kind:'payment_reminder',title:'Payment reminders',recipients:spRecipients(S._homeSp.up,'payment_reminder')})">Payment reminders</button><button class="btn ghost sm" onclick="spGo('pay0')">View</button>`):'',
      art.length?line(`<span class="count">${art.length}</span> artwork not yet approved`,'Chase logos and details, or design the banner',`<button class="btn ghost sm" onclick="spGo('art0')">View</button><a class="btn ghost sm" href="#artwork">Banners</a>`):'',
    ].join('');
    cards.push(hcard('Event Sponsorship',`${yr} sponsors — to do`,0,rows||'<div class="allclear">✓ Everything is up to date.</div>','#sponsors'));
      }catch(e){ console.error('Home card skipped:',e); }
  }
  if(dikAccess()&&canPage('dik-schedule')){
    try{
    const ok=new Set(dikCentres().map(c=>c.id)), m=t.slice(0,7);
    const rcv=S.dikDeliv.filter(x=>ok.has(x.centre_id)&&x.status==='received'&&String(x.received_date||x.scheduled_date).slice(0,7)===m);
    tiles.push(htile('Donation in Kind this month',rcv.length,'pickups & deliveries received'));
    const due=S.dikDeliv.filter(x=>ok.has(x.centre_id)&&x.status==='scheduled'&&x.scheduled_date<=addDays(t,2)).sort((a,b)=>a.scheduled_date.localeCompare(b.scheduled_date));
    cards.push(hcard('Donation in Kind','Pickups & deliveries — overdue and next 2 days',due.length,
      due.slice(0,8).map(x=>{const d=dikDonor(x.donor_id), late=x.scheduled_date<t, w=hasFunc('sponsorship',x.centre_id);
        return `<div class="task"><div><div class="t1" style="${late?'color:#B42318':''}">${late?'Overdue · ':''}${fmtDate(x.scheduled_date)} · ${x.logistics==='pickup'?'Pickup':'Delivery'}</div>
          <div class="t2"><b>${esc(d.business_name)}</b> · ${esc(x.items||'')}${x.logistics==='pickup'&&(d.pickup_address||d.address)?' · '+esc(d.pickup_address||d.address):''}</div></div>
          <div class="acts">${w?`<button class="btn sm" onclick="dikReceive('${d.id}','${x.pledge_id||''}','${x.id}','${x.logistics}','home')">Receive</button>`:''}${waBtn(d.mobile,`Jai Swaminarayan ${d.contact_name||''}, just confirming the ${x.logistics} on ${fmtDate(x.scheduled_date)}: ${x.items||''}. Thank you!`)}</div></div>`;}).join('')
      ||'<div class="allclear">✓ Nothing due.</div>','#dik-schedule'));
      }catch(e){ console.error('Home card skipped:',e); }
  }
  v.innerHTML=`<div style="margin-bottom:18px"><p class="hello">${greet}${first?', '+esc(first):''}</p>
      <div class="pagesub" style="margin:4px 0 0">${cards.length?'Here’s what needs attention today':'Welcome to the Sponsorship Reporting Portal'} — ${new Date(t+'T00:00:00').toLocaleDateString('en-NZ',{weekday:'long',day:'numeric',month:'long'})}</div></div>
    <div id="homeReqs"></div>
    ${tiles.length&&!homeDash?`<div class="tiles">${tiles.join('')}</div>`:''}
    ${cards.length?homeGroups(cards):(homeDash?'':`<div class="card">You're signed in, but no access has been assigned to you yet. Please ask the super admin to give you a role — for example <b>Accounts lead</b> or <b>Event Sponsorship lead</b> for your centre — then sign in again.</div>`)}
    ${homeDash?'<div class="sect" style="margin-top:26px;font-size:13px">Dashboard</div><div id="homeDash"></div>':''}`;
  if(isSuper()) sb.from('access_requests').select('id').eq('status','pending').limit(200).then(({data})=>{ const count=(data||[]).length; const b=el('homeReqs'); if(b&&count) b.innerHTML=`<div class="card" style="border-color:#C9631C;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><b>${count} access request${count===1?'':'s'} waiting</b><div class="muted" style="font-size:13px">People asked for a login on the sign-in page. Approve them with their role and centre.</div></div><button class="btn sm" onclick="location.hash='#users'">Review requests</button></div>`; });
  if(homeDash){
    try{ const d=el('homeDash'); vOverview(d); d.querySelector('h1')?.remove();     }catch(e){ console.error('Home card skipped:',e); }
  }
}



