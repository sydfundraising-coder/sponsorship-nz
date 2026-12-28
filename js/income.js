/* Sponsorship Reporting Portal — js/income.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   INCOME OVERVIEW (Accounts / admins)
   ======================================================================= */
let OV={year:THIS_YEAR,centre:'',country:null};
function ovStats(year,cid){
  const sp=S.sponsors.filter(s=>s.centre_id===cid&&(s.season_year||2026)===year);
  const z=zsStats(year,[cid])[cid];
  const dik=S.dikDeliv.filter(d=>d.centre_id===cid&&d.status==='received'&&String(d.received_date||d.scheduled_date).slice(0,4)===String(year));
  const spSec=sum(sp,s=>s.amount), spCol=sum(sp.filter(s=>s.payment_status==='paid'),s=>s.amount);
  return {spSec,spCol,zsCom:z.committed,zsCol:z.collected,dik:dik.length,
    committed:spSec+z.committed, collected:spCol+z.collected};
}
/* like-for-like change: only compare streams that have data for the prior year */
function lfl(cur,prev,kind,short){
  const ks=kind==='committed'?['spSec','zsCom']:['spCol','zsCol']; let c=0,p=0;
  ks.forEach(k=>{ if(prev[k]>0){ c+=cur[k]; p+=prev[k]; } });
  if(!p) return short?'—':'<span class="muted">no prior data</span>';
  const d=delta(c,p); return short?d.replace(' vs prior year',''):d;
}
const meter=(a,b,c)=>`<div class="meter ${c||''}"><i style="width:${b?Math.min(100,Math.round(a/b*100)):0}%"></i></div>`;
const prow=(label,val,a,b,c,note)=>`<div class="prow"><div class="t"><span>${label}</span><b>${val}${note?`<em>${note}</em>`:''}</b></div>${meter(a,b,c)}</div>`;
const mtop=(title,ic,cls,href)=>`<div class="mtop"><span class="ic ${cls}">${icon(ic)}</span><h2>${title}</h2>${href?`<a href="#${href}">View</a>`:''}</div>`;
const mstats=list=>`<div class="mstats">${list.map(([v,l,c])=>`<div><b title="${esc(v)}" ${c?`style="color:${c}"`:''}>${v}</b><span>${l}</span></div>`).join('')}</div>`;
const ovPick=list=>list.filter(c=>(!OV.centre||String(c.id)===String(OV.centre))&&(!OV.country||OV.country==='ALL'||(c.country||'NZ')===OV.country));
const ovAllCentres=()=>activeOnly(S.centres.filter(c=>visibleCentres().some(x=>x.id===c.id)||funcCentres(['network','accounts','sponsorship']).some(x=>x.id===c.id)));

/* ---- one card per module; each shows only what the user's roles allow ---- */
function ovSponsorCard(y){
  if(!spAccess()||!modOK('Event Sponsorship')) return ''; const ids=ovPick(activeOnly(visibleCentres())).map(c=>c.id); if(!ids.length) return '';
  const L=S.sponsors.filter(s=>ids.includes(s.centre_id)&&(s.season_year||2026)===y), k=kpi(L);
  const rows=PROGS.map(p=>({p,k:kpi(L.filter(s=>s.program===p))})).filter(r=>r.k.n);
  return `<div class="modcard">${mtop('Event Sponsorship','sponsors','ic-c','dashboard')}
    ${mstats([[k.n,'sponsors'],[fmtMoney(k.secured),'secured'],[fmtMoney(k.collected),'collected']])}
    <div class="mbody">
    <div class="mhead">By programme</div>
    ${rows.length?rows.map(r=>`<div class="mline"><span>${PROG[r.p]}</span><b>${fmtMoney(r.k.secured)}<span style="color:var(--dm);font-weight:400"> · ${r.k.n}</span></b></div>`).join(''):'<div class="empty">No sponsors for '+y+' yet.</div>'}
    ${k.n?`<div class="mhead">Progress</div>
      ${prow('Invoices issued',`${k.invoiced} / ${k.n}`,k.invoiced,k.n,'b')}
      ${prow('Payments received',`${k.paid} / ${k.n}`,k.collected,k.secured,'g',pct(k.collected,k.secured)+' of value')}
      ${prow('Banner artwork approved',`${k.art} / ${k.n}`,k.art,k.n,'')}`:''}
  </div></div>`;
}
function ovZsCard(y){
  if(!zsAccess()||!modOK('Jholi Seva')) return ''; const cs=ovPick(zsCentres()); if(!cs.length) return '';
  const ids=cs.map(c=>c.id), accIds=ids.filter(id=>hasFunc('accounts',id)||hasFunc('viewer',id)), t=todayISO();
  const sab=S.zsSabhas.filter(x=>ids.includes(x.centre_id)&&x.year===y);
  const cm=S.zsCommits.filter(c=>zsLive(c)&&c.year===y&&ids.includes(c.centre_id));
  const taken=new Set(cm.map(c=>c.sabha_id)), fixed=sab.filter(x=>x.date_mode!=='pick');
  const spon=fixed.filter(x=>taken.has(x.id)).length;
  const in4=new Date(Date.now()+28*864e5).toISOString().slice(0,10);
  const soon=fixed.filter(x=>x.date_mode==='fixed'&&x.sabha_date>=t&&x.sabha_date<=in4).sort((a,b)=>a.sabha_date.localeCompare(b.sabha_date)), soonOpen=soon.filter(x=>!taken.has(x.id));
  const fin=accIds.length?zsStats(y,accIds):null, com=fin?sum(Object.values(fin),f=>f.committed):0, col=fin?sum(Object.values(fin),f=>f.collected):0;
  return `<div class="modcard">${mtop('Jholi Seva','zs-sabhas','ic-a','zs-sabhas')}
    ${mstats([[new Set(cm.map(c=>c.donor_id)).size,'donors'],[cm.length,'sevās booked'],fin?[fmtMoney(com),'committed']:[pct(spon,fixed.length),'sponsored']])}
    <div class="mbody">
    <div class="mhead">Progress</div>
    ${prow('Sabhās &amp; sevās sponsored',`${spon} / ${fixed.length}`,spon,fixed.length,'')}
    ${fin?prow('Collected',fmtMoney(col),col,com,'g',pct(col,com))+`<div class="mline"><span>Outstanding</span><b>${fmtMoney(com-col)}</b></div>`:''}
    ${(()=>{const n=S.zsCommits.filter(c=>c.status==='cancelled'&&c.year===y&&ids.includes(c.centre_id)&&zsInPer(zsDateOf(c),y)).length; return n?`<div class="mline"><span>Cancelled</span><b>${n}</b></div>`:'';})()}
    <div class="mhead">Next 4 weeks</div>
    <div class="mline"><span>Sabhās coming up</span><b>${soon.length}</b></div>
    <div class="mline"><span>Without a sponsor</span><b class="${soonOpen.length?'warn':''}">${soonOpen.length}</b></div>
    ${soonOpen.slice(0,3).map(x=>`<div class="mline"><span class="dt">${fmtDateS(x.sabha_date)}</span><span class="nm" title="${esc(x.title)}">${esc(x.title)}${ids.length>1?' · '+esc(centreName(x.centre_id)):''}</span></div>`).join('')}
    ${soonOpen.length>3?`<div class="mline"><span></span><a href="#zs-sabhas" style="font-size:12.5px;color:var(--dm)">+ ${soonOpen.length-3} more</a></div>`:''}
  </div></div>`;
}
function ovDikCard(y){
  if(!dikAccess()||!modOK('Donation in Kind')) return ''; const ids=ovPick(dikCentres()).map(c=>c.id); if(!ids.length) return '';
  const t=todayISO(), in7=new Date(Date.now()+7*864e5).toISOString().slice(0,10);
  const rec=S.dikDeliv.filter(x=>ids.includes(x.centre_id)&&x.status==='received'&&String(x.received_date||x.scheduled_date).slice(0,4)===String(y));
  const sch=S.dikDeliv.filter(x=>ids.includes(x.centre_id)&&x.status==='scheduled');
  const pl=S.dikPledges.filter(p=>ids.includes(p.centre_id)&&p.status==='active');
  const byCat={}; rec.forEach(x=>linesOf(x).forEach(l=>{const c=dikCat(l.cat)||'Other'; byCat[c]=(byCat[c]||0)+1;}));
  const tot=sum(Object.values(byCat),v=>v), od=sch.filter(x=>x.scheduled_date<t).length;
  return `<div class="modcard">${mtop('Donation in Kind','dik-donors','ic-b','dik-donors')}
    ${mstats([[S.dikDonors.filter(d=>ids.includes(d.centre_id)&&d.active).length,'active donors'],[pl.length,'open pledges'],[rec.length,'received in '+y]])}
    <div class="mbody">
    <div class="mhead">Pickups &amp; deliveries</div>
    <div class="mline"><span>Received in ${y}</span><b>${rec.length}</b></div>
    <div class="mline"><span>Due in the next 7 days</span><b>${sch.filter(x=>x.scheduled_date>=t&&x.scheduled_date<=in7).length}</b></div>
    <div class="mline"><span>Overdue</span><b class="${od?'warn':''}">${od}</b></div>
    <div class="mhead">Received by category</div>
    ${tot?DIK_CATS.filter(c=>byCat[c]).map(c=>prow(esc(c),byCat[c]+' item'+(byCat[c]>1?'s':''),byCat[c],tot,'g',pct(byCat[c],tot))).join(''):'<div class="empty">Nothing received in '+y+' yet.</div>'}
  </div></div>`;
}
function ovMailCard(y){
  const ids=ovPick(ovAllCentres()).map(c=>c.id);
  const mine=e=>String(e.sent_at).slice(0,4)===String(y)&&(e.centre_id==null||ids.includes(e.centre_id));
  const E=S.emails.filter(e=>e.status==='sent'&&mine(e)), F=S.emails.filter(e=>e.status!=='sent'&&mine(e));
  const MOD={sponsorship:'Event Sponsorship',zholi:'Jholi Seva',dik:'Donation in Kind',invite:'Email invitations'};
  const KIND=k=>({thank_you:'Thank-yous',payment_reminder:'Payment reminders',zs_invite:'Sabha invitations / payment reminders',zs_jholi_invite:'Jholi Seva invitations',zs_renew:'Next-year invitations',zs_payment:'Payment reminders',zs_reminder:'Sabha reminders',event_invite:'Event invitations',invoice:'Invoices',artwork_request:'Artwork requests',custom:'Other emails'}[k]||String(k||'').replace(/_/g,' ').replace(/^./,c=>c.toUpperCase()));
  const byM={}; E.forEach(e=>{byM[e.module]=(byM[e.module]||0)+1;});
  const byK={}; E.forEach(e=>{const k=KIND(e.kind); byK[k]=(byK[k]||0)+1;});
  return `<div class="modcard">${mtop('Communications','invites','ic-d','')}
    ${mstats([[E.length,'emails sent'],[E.filter(e=>e.kind==='thank_you').length,'thank-yous'],[F.length,'failed',F.length?'#B4580A':'']])}
    <div class="mbody">
    ${E.length?`<div class="mhead">By module</div>${Object.entries(byM).sort((a,b)=>b[1]-a[1]).map(([m,n])=>prow(esc(MOD[m]||m),n,n,E.length,'b')).join('')}
    <div class="mhead">By type</div>${Object.entries(byK).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,n])=>`<div class="mline"><span>${esc(k)}</span><b>${n}</b></div>`).join('')}`
    :`<div class="empty">No emails sent in ${y} yet.</div>`}
  </div></div>`;
}

function vOverview(v){
  const all0=ovAllCentres(), AC=ctrysIn(all0);
  if(!OV.country||(OV.country!=='ALL'&&!AC.includes(OV.country))) OV.country=AC[0]||'NZ';
  const ALL=OV.country==='ALL', all=all0.filter(c=>ALL||(c.country||'NZ')===OV.country);
  if(OV.centre&&!all.some(c=>String(c.id)===String(OV.centre))) OV.centre='';
  const y=+OV.year, acc=ovPick(zsRepCentres());
  const rows=acc.map(c=>({c,ct:c.country||'NZ',cur:ovStats(y,c.id),prev:ovStats(y-1,c.id)}));
  const yrs=[...new Set([THIS_YEAR+1,THIS_YEAR,THIS_YEAR-1,THIS_YEAR-2,...S.zsSabhas.map(s=>s.year),...S.sponsors.map(s=>s.season_year||2026)])].sort((a,b)=>b-a);
  const where=OV.centre?centreName(+OV.centre):ALL?'all countries':(all.length===1?all[0].name:(AC.length>1?COUNTRY[OV.country]+' · ':'')+(all.length+' centres'));
  const filt=`<div class="card"><div class="filters"><div class="row">
     <select style="width:110px" onchange="OV.year=+this.value;renderView()">${opts(yrs,y)}</select>
     ${AC.length>1?`<select style="width:200px" onchange="OV.country=this.value;OV.centre='';renderView()">${opts([...AC.map(c=>[c,COUNTRY[c]+' ('+CURR[c]+')']),['ALL','All countries (consolidated)']],OV.country)}</select>`:''}
     ${all.length>1?`<select style="width:190px" onchange="OV.centre=this.value;renderView()">${opts(all.map(c=>[c.id,c.name+(ALL?' · '+(c.country||'NZ'):'')]),OV.centre,'All centres')}</select>`:''}</div>
     ${acc.length?'<button class="btn ghost sm" onclick="ovCSV()">Export CSV</button>':''}</div></div>`;
  const kpis=(R,ct,lab)=>{const T=k=>sum(R,r=>r.cur[k]), TT={}, PP={}; ['spSec','spCol','zsCom','zsCol','committed','collected'].forEach(k=>{TT[k]=T(k);PP[k]=sum(R,r=>r.prev[k]);});
    const M=v=>moneyC(v,ct);
    return `${lab?`<div class="muted" style="font-weight:700;margin:6px 0 8px">${esc(lab)}</div>`:''}<div class="kpis">
     <div class="kpi"><span class="ic ic-d">${icon('reports')}</span><div class="tx"><div class="lab">Committed</div><div class="big">${M(T('committed'))}</div><div class="foot">${lfl(TT,PP,'committed')}</div></div></div>
     <div class="kpi"><span class="ic ic-b">${icon('overview')}</span><div class="tx"><div class="lab">Collected</div><div class="big">${M(T('collected'))}</div><div class="foot">${lfl(TT,PP,'collected')}</div></div></div>
     <div class="kpi"><span class="ic ic-c">${icon('dashboard')}</span><div class="tx"><div class="lab">Collection rate</div><div class="big">${pct(T('collected'),T('committed'))}</div><div class="foot">${M(T('committed')-T('collected'))} outstanding</div></div></div>
     <div class="kpi"><span class="ic ic-a">${icon('dik-donors')}</span><div class="tx"><div class="lab">Donations in kind</div><div class="big">${T('dik')}</div><div class="foot">pickups &amp; deliveries received</div></div></div>
   </div>`;};
  const tableRows=(R,ct)=>R.map(r=>{const M=x=>moneyC(x,ct); return `<tr><td><b>${esc(r.c.name)}</b></td><td class="right">${M(r.cur.spSec)}</td><td class="right">${M(r.cur.spCol)}</td>
     <td class="right">${M(r.cur.zsCom)}</td><td class="right">${M(r.cur.zsCol)}</td><td class="right"><b>${M(r.cur.collected)}</b></td>
     <td class="right">${M(r.prev.collected)}</td><td class="right">${lfl(r.cur,r.prev,'collected',true)}</td><td class="right">${r.cur.dik||'—'}</td></tr>`;}).join('');
  const totRow=(R,ct,lab)=>{const T=k=>sum(R,r=>r.cur[k]), P=k=>sum(R,r=>r.prev[k]), M=x=>moneyC(x,ct), TT={collected:T('collected')}, PP={collected:P('collected')};
    return `<tr class="tot"><td>${esc(lab)}</td><td class="right">${M(T('spSec'))}</td><td class="right">${M(T('spCol'))}</td><td class="right">${M(T('zsCom'))}</td><td class="right">${M(T('zsCol'))}</td>
     <td class="right">${M(T('collected'))}</td><td class="right">${M(P('collected'))}</td><td class="right">${lfl(TT,PP,'collected',true)}</td><td class="right">${T('dik')||'—'}</td></tr>`;};
  const thead=`<thead><tr><th>Centre</th><th class="right">Event sponsorship secured</th><th class="right">Event sponsorship collected</th>
     <th class="right">Jholi committed</th><th class="right">Jholi collected</th><th class="right">Total collected</th><th class="right">${y-1} collected</th><th class="right">Change</th><th class="right">In kind received</th></tr></thead>`;

  if(ALL){
    const byC=AC.map(ct=>({ct,R:rows.filter(r=>r.ct===ct)})).filter(g=>g.R.length);
    v.innerHTML=`<h1>Dashboard</h1>${filt}<div class="dash">
     <div class="dsec" style="margin-top:4px"><h3>Consolidated income summary · ${y}</h3><span>Each country in its own currency — AUD and NZD are not added together</span></div>
     ${byC.map(g=>kpis(g.R,g.ct,COUNTRY[g.ct]+' · '+CURR[g.ct])).join('')}
     <div class="card"><h2>Income by centre (${y})</h2><div class="twrap"><table>${thead}<tbody>
       ${byC.map(g=>`<tr class="grp"><td colspan="9"><b>${COUNTRY[g.ct]}</b> <span class="muted">· amounts in ${CURR[g.ct]}</span></td></tr>${tableRows(g.R,g.ct)}${totRow(g.R,g.ct,COUNTRY[g.ct]+' total ('+CURR[g.ct]+')')}`).join('')}
     </tbody></table></div></div>
     <p class="muted" style="font-size:12px">Choose a single country above to see module details and charts.</p></div>`;
    return;
  }
  const ct=OV.country, M=x=>moneyC(x,ct), T=k=>sum(rows,r=>r.cur[k]), P=k=>sum(rows,r=>r.prev[k]);
  v.innerHTML=`<h1>Dashboard</h1>${filt}
   <div class="dash">
   ${acc.length?`<div class="dsec" style="margin-top:4px"><h3>Income summary · ${y}</h3><span>Event Sponsorship and Jholi Seva${AC.length>1||ct==='NZ'?' · amounts in '+CURR[ct]:''}</span></div>
   ${kpis(rows,ct)}`:''}
   <div class="dsec"><h3>Modules</h3><span>${esc(where.charAt(0).toUpperCase()+where.slice(1))}${ct==='NZ'?' · amounts in NZD':''}</span></div>
   ${(()=>{const cards=[ovSponsorCard(y),ovZsCard(y),ovDikCard(y),ovMailCard(y)].filter(Boolean); const n=cards.length;
      return `<div class="modgrid c${n}">${cards.join('')}</div>`;})()}
   ${acc.length?`<div class="dsec"><h3>Income detail · ${y}</h3><span></span></div><div class="grid2">
     <div class="card"><h2>Collected by centre and stream (${y})</h2><div class="chartbox"><canvas id="ovBar"></canvas></div></div>
     <div class="card"><h2>Committed vs collected — ${y} and ${y-1}</h2><div class="chartbox"><canvas id="ovYoY"></canvas></div></div>
   </div>
   <div class="card"><h2>Income by centre (${y})</h2><div class="twrap"><table>${thead}
   <tbody>${tableRows(rows,ct)}${rows.length>1?totRow(rows,ct,'Total'):''}</tbody></table></div></div>
   <p class="muted" style="font-size:12px">Event Sponsorship = Calendar, Kids Diwali, Kids Sanskar Carnival and the Diwali Light and Sound Show for that campaign year. Jholi Seva prior years use the totals entered under Jholi Seva → Reports when there's no detailed data. In kind counts the pickups and deliveries received.</p>`:''}
   </div>`;
  if(!acc.length) return;
  const sym=ct==='NZ'?'NZ$':'$';
  const lab=rows.filter(r=>r.cur.collected).map(r=>r.c.name);
  const pick=k=>rows.filter(r=>r.cur.collected).map(r=>r.cur[k]);
  mkChart('ovBar',{type:'bar',data:{labels:lab,datasets:[
    {label:'Event Sponsorship',data:pick('spCol'),backgroundColor:'#6E8FB5'},{label:'Jholi Seva',data:pick('zsCol'),backgroundColor:'#D9770F'}]},
    options:barOpts(sym,true,true)});
  mkChart('ovYoY',{type:'bar',data:{labels:['Event Sponsorship','Jholi Seva'],datasets:[
    {label:(y-1)+' committed',data:[P('spSec'),P('zsCom')],backgroundColor:'#DCD1E3'},{label:(y-1)+' collected',data:[P('spCol'),P('zsCol')],backgroundColor:'#BFDCC9'},
    {label:y+' committed',data:[T('spSec'),T('zsCom')],backgroundColor:'#4A2C55'},{label:y+' collected',data:[T('spCol'),T('zsCol')],backgroundColor:'#3E8E5E'}]},options:barOpts(sym,true)});
}
function ovCSV(){
  const y=+OV.year; const out=[['Country','Currency','Centre','Year','Event sponsorship secured','Event sponsorship collected','Jholi committed','Jholi collected','Total committed','Total collected','In kind received (count)']];
  ovPick(zsRepCentres()).forEach(c=>[y,y-1].forEach(yy=>{const s=ovStats(yy,c.id),ct=c.country||'NZ';out.push([COUNTRY[ct],CURR[ct],c.name,yy,s.spSec,s.spCol,s.zsCom,s.zsCol,s.committed,s.collected,s.dik]);}));
  dl(`dashboard-${y}${OV.country==='ALL'?'-all-countries':'-'+String(OV.country).toLowerCase()}.csv`,csv(out));
}

