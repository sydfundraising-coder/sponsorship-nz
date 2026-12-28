/* Sponsorship Reporting Portal — js/jholi-reports.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   ZHOLI SEVA — REPORTS (Accounts)
   ======================================================================= */
/* ---- month / week filters (by the sabhā's date; ISO week numbers, Monday to Sunday) ---- */
const isoDate = d => d.toISOString().slice(0,10);
function isoWeekOf(ds){ const d=new Date(String(ds).slice(0,10)+'T00:00:00Z'); const t=new Date(d); t.setUTCDate(d.getUTCDate()+3-(d.getUTCDay()+6)%7);
  const w1=new Date(Date.UTC(t.getUTCFullYear(),0,4)); return {year:t.getUTCFullYear(),week:1+Math.round(((t-w1)/864e5-3+(w1.getUTCDay()+6)%7)/7)}; }
function isoWeekStart(year,week){ const w1=new Date(Date.UTC(year,0,4)); const m=new Date(w1); m.setUTCDate(w1.getUTCDate()-((w1.getUTCDay()+6)%7)+7*(week-1)); return isoDate(m); }
const weeksIn = y => isoWeekOf(y+'-12-28').week;
const wkRange = ds => { const e=addDays(ds,6); return `${fmtDateS(ds)} – ${fmtDateS(e)}`; };
/* the date a sevā falls on: its own date, else its sabhā's (undated annual / TBA sevā have none) */
const zsDateOf = c => { const s=zsSabha(c.sabha_id); return c.seva_date || (zsFixed(s)?s.sabha_date:'') || ''; };
/* report weeks run Monday–Sunday inside the year; week 1 is the (possibly short) week holding 1 January */
const rwOff = y => (new Date(Date.UTC(y,0,1)).getUTCDay()+6)%7;
const rwOf = ds => { const y=+ds.slice(0,4), doy=Math.round((Date.UTC(y,+ds.slice(5,7)-1,+ds.slice(8,10))-Date.UTC(y,0,1))/864e5); return Math.floor((doy+rwOff(y))/7)+1; };
const rwStart = (y,w) => { const d=addDays(y+'-01-01',(w-1)*7-rwOff(y)); return d<y+'-01-01'?y+'-01-01':d; };
const rwEnd = (y,w) => { const d=addDays(y+'-01-01',w*7-1-rwOff(y)); return d>y+'-12-31'?y+'-12-31':d; };
const rwCount = y => rwOf(y+'-12-31');
const rwRange = (y,w) => `${fmtDateS(rwStart(y,w))} – ${fmtDateS(rwEnd(y,w))}`;
/* report period: any number of months, and any number of weeks (weeks are limited to the chosen months) */
const zsPer = () => !!(ZR.months.length||ZR.weeks.length);
function zsInPer(ds,y){ if(!zsPer()) return true; if(!ds||+ds.slice(0,4)!==y) return false;
  if(ZR.weeks.length) return ZR.weeks.includes(rwOf(ds))&&(!ZR.months.length||ZR.months.includes(+ds.slice(5,7)));
  return ZR.months.includes(+ds.slice(5,7)); }
/* weeks (Mon–Sun) that fall in the chosen months, or all weeks of the year */
function zsWeekOpts(y){ const out=[]; for(let w=1;w<=rwCount(y);w++){ const a=rwStart(y,w), e=rwEnd(y,w);
    if(ZR.months.length&&!ZR.months.some(m=>{const ms=`${y}-${String(m).padStart(2,'0')}-01`, me=addDays(m===12?`${y+1}-01-01`:`${y}-${String(m+1).padStart(2,'0')}-01`,-1); return a<=me&&e>=ms;})) continue;
    out.push([w,`Week ${w} · ${rwRange(y,w)}`]); } return out; }
const zsPerLabel = y => { if(!zsPer()) return String(y);
  const m=ZR.months.length?ZR.months.slice().sort((a,b)=>a-b).map(i=>MONTHS[i-1].slice(0,3)).join(', '):'';
  const w=ZR.weeks.length?(ZR.weeks.length===1?`week ${ZR.weeks[0]} (${rwRange(y,ZR.weeks[0])})`:`weeks ${ZR.weeks.slice().sort((a,b)=>a-b).join(', ')}`):'';
  return [m,w].filter(Boolean).join(' · ')+' '+y; };
/* multi-select dropdown (checkbox list); key = 'months' or 'weeks' */
let ZR_OPEN='';
function mselHTML(key,label,optsList,sel,allTxt){
  const txt=!sel.length?allTxt:sel.length<=3?optsList.filter(o=>sel.includes(o[0])).map(o=>String(o[1]).split(' · ')[0]).join(', '):`${sel.length} selected`;
  return `<details class="msel" ${ZR_OPEN===key?'open':''} ontoggle="if(this.open)ZR_OPEN='${key}';else if(ZR_OPEN==='${key}')ZR_OPEN=''"><summary title="${esc(label)}">${esc(txt)}</summary><div class="msel-p">
    <div class="msel-a"><button class="linkish" onclick="ZR.${key}=[];zsRepRender()">All</button>${key==='months'?`<button class="linkish" onclick="ZR.months=[${new Date().getMonth()+1}];ZR.weeks=[];zsRepRender()">This month</button>`:`<button class="linkish" onclick="ZR.weeks=+todayISO().slice(0,4)===ZR.year?[rwOf(todayISO())]:[];zsRepRender()">This week</button>`}</div>
    ${optsList.map(([v,l])=>`<label><input type="checkbox" ${sel.includes(v)?'checked':''} onchange="zsMselTick('${key}',${v},this.checked)"> ${esc(l)}</label>`).join('')||'<div class="muted" style="padding:6px">None</div>'}</div></details>`;
}
function zsMselTick(key,v,on){ const a=new Set(ZR[key]); on?a.add(v):a.delete(v); ZR[key]=[...a].sort((x,y)=>x-y);
  if(key==='months'){ const ok=new Set(zsWeekOpts(ZR.year).map(o=>o[0])); ZR.weeks=ZR.weeks.filter(w=>ok.has(w)); }
  zsRepRender(); }
document.addEventListener('click',e=>{ document.querySelectorAll('details.msel[open]').forEach(d=>{ if(!d.contains(e.target)){ d.open=false; ZR_OPEN=''; } }); });
function zsRepRender(){ const sx=window.scrollY; vZsReports(el('view')); window.scrollTo(0,sx); }

function vZsReports(v){
  if(ZR.year==null) ZR.year=zsDefaultYear();
  const cs=zsRepC().filter(c=>!ZR.centre||String(c.id)===String(ZR.centre)), AC=[...new Set(zsRepCentres().map(c=>c.country||'NZ'))];
  const ids=cs.map(c=>c.id); const y=ZR.year;
  const per=zsPer(), inP=c=>zsInPer(zsDateOf(c),y), P=zsPerLabel(y);
  const cur=per?zsStats(y,ids,inP):zsStats(y,ids), prev=zsStats(y-1,ids);
  const T=(st,k)=>sum(ids,i=>st[i][k]);
  const liveY=S.zsCommits.filter(c=>zsLive(c)&&c.year===y&&ids.includes(c.centre_id)&&(!per||inP(c)));
  const distinctDonors=new Set(liveY.map(c=>c.donor_id)).size+sum(ids.filter(i=>cur[i].src==='history'),i=>cur[i].sponsors);
  const prevDonors=new Set(S.zsCommits.filter(c=>zsLive(c)&&c.year===y-1&&ids.includes(c.centre_id)).map(c=>c.donor_id)).size+sum(ids.filter(i=>prev[i].src==='history'),i=>prev[i].sponsors);
  const sabhas=S.zsSabhas.filter(s=>s.year===y&&ids.includes(s.centre_id)&&(!per||zsInPer(zsFixed(s)?s.sabha_date:'',y))).sort((a,b)=>(zsFixed(a)?0:1)-(zsFixed(b)?0:1)||a.sabha_date.localeCompare(b.sabha_date)||(a.sort_order||0)-(b.sort_order||0)||a.centre_id-b.centre_id);
  const sponsored=sabhas.filter(s=>liveY.some(c=>c.sabha_id===s.id)).length;
  const hasD=st=>ids.some(i=>st[i].src!=='none'), prevHas=!per&&hasD(prev);
  const yrs=per?[y]:[y-2,y-1,y].filter(yy=>yy===y||hasD(zsStats(yy,ids))); const yrStats=yrs.map(yy=>zsStats(yy,ids));
  const dl_=(a,b,alt)=>prevHas?delta(a,b):alt;
  const out_=T(cur,'committed')-T(cur,'collected');
  v.innerHTML=`<h1>Jholi Seva reports</h1>
   
   <div class="card"><div class="row" style="justify-content:space-between"><div class="row">
     <select style="width:100px" onchange="ZR.year=+this.value;ZR.weeks=[];vZsReports(el('view'))">${opts(zsRepYears(y),y)}</select>
     ${AC.length>1?`<select style="width:190px" onchange="ZR.country=this.value;ZR.centre='';vZsReports(el('view'))">${opts(AC.map(c=>[c,COUNTRY[c]+' ('+CURR[c]+')']),ZR.country)}</select>`:''}
     ${zsRepC().length>1?`<select style="width:170px" onchange="ZR.centre=this.value;vZsReports(el('view'))">${opts(zsRepC().map(c=>[c.id,c.name]),ZR.centre,'All centres')}</select>`:''}
     ${mselHTML('months','Months',MONTHS.map((m,i)=>[i+1,m]),ZR.months,'All months')}
     ${mselHTML('weeks','Weeks',zsWeekOpts(y),ZR.weeks,ZR.months.length?'All weeks in '+(ZR.months.length===1?MONTHS[ZR.months[0]-1]:'these months'):'All weeks')}
     ${per?`<button class="linkish" onclick="ZR.months=[];ZR.weeks=[];zsRepRender()">Clear</button>`:''}
   </div><div class="row"><button class="btn ghost sm" onclick="zsHistModal()">Prior-year figures</button><button class="btn ghost sm" onclick="zsRepCSV()">Export CSV</button>
     <button class="btn navy sm" onclick="zsSlides(S.zsSabhas.filter(s=>s.year===${y}&&zsFixed(s)&&s.sabha_date>=todayISO()&&${JSON.stringify(ids)}.includes(s.centre_id)).slice(0,60).map(s=>s.id))">Slides — upcoming sabhas</button></div></div></div>
   ${ZR.country==='NZ'?`<p class="muted" style="margin:-6px 0 14px;font-size:12.5px">New Zealand · all amounts in <b>NZD</b></p>`:''}
   <p class="muted" style="margin:-4px 0 14px;font-size:13px">Showing <b>${esc(cs.length===1?cs[0].name:cs.length+' centres')}</b> · <b>${esc(P)}</b>${per?' · by sabhā date (whole-year and date-to-be-confirmed sevā are left out)':''}. Click any box to see the list behind it.</p>
   <div class="tiles">
     ${tileBtn(`zsDrill('sponsors')`,'Sponsors',distinctDonors,dl_(distinctDonors,prevDonors,'View donors'))}
     ${tileBtn(`zsDrill('sabhas')`,'Sabhas sponsored',`${sponsored}<span style="font-size:15px;color:var(--muted)"> / ${sabhas.length}</span>`,`${liveY.length} sponsorships in total`)}
     ${tileBtn(`zsDrill('committed')`,'Total committed',fmtMoney(T(cur,'committed')),dl_(T(cur,'committed'),T(prev,'committed'),ids.some(i=>cur[i].src==='history')?'entered totals':`${liveY.length} sevā booked`))}
     ${tileBtn(`zsDrill('collected')`,'Total collected',fmtMoney(T(cur,'collected')),dl_(T(cur,'collected'),T(prev,'collected'),ids.some(i=>cur[i].src==='history')?'entered totals':`${liveY.filter(c=>(+zsFin(c).collected_amount||0)>=(+zsFin(c).amount||0)&&+zsFin(c).amount).length} sevā paid in full`))}
     ${tileBtn(`zsDrill('outstanding')`,'Still to collect',fmtMoney(out_),`${liveY.filter(c=>(+zsFin(c).amount||0)>(+zsFin(c).collected_amount||0)).length} sevā not fully paid · ${pct(T(cur,'collected'),T(cur,'committed'))} collected`)}
     ${(()=>{const L=liveY.filter(c=>c.adhoc_receipt||zsSabha(c.sabha_id).category==='adhoc'); return L.length?tileBtn(`zsDrill('adhoc')`,'Ad-hoc amounts',fmtMoney(sum(L,c=>zsFin(c).collected_amount)),`${L.length} paid over the committed sevā`):'';})()}
   </div>
   <div class="${(cs.length>1||yrs.length>1)?'grid2':''}">
     <div class="card"><h2>Committed vs collected — ${ZR.months.length&&!ZR.weeks.length?'by week':ZR.weeks.length?'by week':'by month'}</h2><div class="chartbox"><canvas id="zr3"></canvas></div></div>
     ${cs.length>1?`<div class="card"><h2>By centre — ${esc(P)}</h2><div class="chartbox"><canvas id="zr1"></canvas></div></div>`
       :yrs.length>1?`<div class="card"><h2>Year on year — ${yrs.join(', ')}</h2><div class="chartbox"><canvas id="zr2"></canvas></div></div>`:''}
   </div>
   ${cs.length>1?'':'<!--'}<div class="card"><h2>By centre</h2><div class="twrap"><table><thead><tr><th>Centre</th><th class="right">Sponsors</th><th class="right">Sabhas</th><th class="right">Committed</th><th class="right">Collected</th><th class="right">Outstanding</th><th class="right">% collected</th>
     ${prevHas?`<th class="right">${y-1} committed</th><th class="right">${y-1} collected</th><th class="right">Committed vs ${y-1}</th><th class="right">Collected vs ${y-1}</th>`:''}</tr></thead>
   <tbody>${cs.map(c=>{const a=cur[c.id],b=prev[c.id]; return `<tr><td><b>${esc(c.name)}</b>${a.src==='history'?' <span class="pill p-mut">entered totals</span>':''}</td><td class="right">${a.sponsors}</td><td class="right">${a.sabhas??'—'}</td>
     <td class="right">${fmtMoney(a.committed)}</td><td class="right">${fmtMoney(a.collected)}</td><td class="right">${fmtMoney(a.committed-a.collected)}</td><td class="right">${pct(a.collected,a.committed)}</td>
     ${prevHas?`<td class="right">${fmtMoney(b.committed)}</td><td class="right">${fmtMoney(b.collected)}</td><td class="right">${b.committed?delta(a.committed,b.committed).replace(' vs prior year',''):'—'}</td><td class="right">${b.collected?delta(a.collected,b.collected).replace(' vs prior year',''):'—'}</td>`:''}</tr>`;}).join('')}
   <tr class="tot"><td>Total</td><td class="right">${distinctDonors}</td><td class="right">${liveY.length}</td><td class="right">${fmtMoney(T(cur,'committed'))}</td><td class="right">${fmtMoney(T(cur,'collected'))}</td><td class="right">${fmtMoney(T(cur,'committed')-T(cur,'collected'))}</td><td class="right">${pct(T(cur,'collected'),T(cur,'committed'))}</td>
     ${prevHas?`<td class="right">${fmtMoney(T(prev,'committed'))}</td><td class="right">${fmtMoney(T(prev,'collected'))}</td><td class="right">${T(prev,'committed')?delta(T(cur,'committed'),T(prev,'committed')).replace(' vs prior year',''):'—'}</td><td class="right">${T(prev,'collected')?delta(T(cur,'collected'),T(prev,'collected')).replace(' vs prior year',''):'—'}</td>`:''}</tr>
   </tbody></table></div></div>
   ${cs.length>1?'':'-->'}
   <div class="card"><h2>By sevā type — ${esc(P)}</h2><div class="twrap"><table><thead><tr><th>Sevā type</th><th class="right">Items offered</th><th class="right">Sponsored</th><th class="right">Sponsorships</th><th class="right">Committed</th><th class="right">Collected</th><th class="right">% collected</th></tr></thead>
   <tbody>${SEVA_KEYS.map(k=>{const its=sabhas.filter(s=>s.category===k); if(!its.length) return ''; const cm=liveY.filter(c=>zsSabha(c.sabha_id).category===k);
     const com=sum(cm,c=>zsFin(c).amount), col=sum(cm,c=>zsFin(c).collected_amount);
     return `<tr><td><b>${SEVA[k]}</b></td><td class="right">${its.length}</td><td class="right">${its.filter(s=>cm.some(c=>c.sabha_id===s.id)).length}</td><td class="right">${cm.length}</td><td class="right">${fmtMoney(com)}</td><td class="right">${fmtMoney(col)}</td><td class="right">${pct(col,com)}</td></tr>`;}).join('')}</tbody></table></div></div>
   ${per?'':zsMandalReport(y,ids,cs.length>1)}
   ${zsCancelReport(y,ids,cs.length>1)}
   <div class="card"><h2>Sponsorship by sabhā and sevā — ${esc(P)}</h2><div class="twrap" style="max-height:520px"><table><thead><tr><th>Date</th>${cs.length>1?'<th>Centre</th>':''}<th>Sevā type</th><th>Sabhā / sevā</th><th class="right">Sponsors</th><th class="right">Committed</th><th class="right">Collected</th><th>Names</th></tr></thead>
   <tbody>${sabhas.map(s=>{const cm=liveY.filter(c=>c.sabha_id===s.id); return `<tr class="click${zsShort(s,cm.length)?' short':''}" onclick="zsSabhaModal('${s.id}')"><td>${zsWhenS(s)}</td>${cs.length>1?`<td>${esc(centreName(s.centre_id))}</td>`:''}<td>${esc(SEVA[s.category]||'')}</td><td>${esc(s.title)}</td>
     <td class="right" style="white-space:nowrap">${zsShort(s,cm.length)?shortPill(s,cm.length):(cm.length||'<span class="muted">0</span>')}</td><td class="right">${fmtMoney(sum(cm,c=>zsFin(c).amount))}</td><td class="right">${fmtMoney(sum(cm,c=>zsFin(c).collected_amount))}</td><td class="wrap">${cm.map(zsShowName).join(', ')}</td></tr>`;}).join('')||`<tr><td colspan="7" class="center muted">No sabhas ${per?'in this period':'set up for this year'}.</td></tr>`}</tbody></table></div></div>`;
  { // time chart: by week when months or weeks are chosen, otherwise by month
    const byWeek=per, buckets=byWeek?(ZR.weeks.length?ZR.weeks.map(w=>[w,'Wk '+w]):zsWeekOpts(y).map(o=>[o[0],'Wk '+o[0]])):MONTHS.map((m,i)=>[i+1,m.slice(0,3)]);
    const key=c=>{const d=zsDateOf(c); if(!d) return null; return byWeek?rwOf(d):+d.slice(5,7);};
    mkChart('zr3',{type:'bar',data:{labels:buckets.map(b=>b[1]),datasets:[
      {label:'Committed',data:buckets.map(([k])=>sum(liveY.filter(c=>key(c)===k),c=>zsFin(c).amount)),backgroundColor:'#4A2C55',borderRadius:4},
      {label:'Collected',data:buckets.map(([k])=>sum(liveY.filter(c=>key(c)===k),c=>zsFin(c).collected_amount)),backgroundColor:'#3E8E5E',borderRadius:4}]},options:barOpts('$',true)}); }
  const lab=cs.filter(c=>cur[c.id].committed).map(c=>c.name);
  if(cs.length>1) mkChart('zr1',{type:'bar',data:{labels:lab,datasets:[{label:'Committed',data:cs.filter(c=>cur[c.id].committed).map(c=>cur[c.id].committed),backgroundColor:'#4A2C55',borderRadius:4},
    {label:'Collected',data:cs.filter(c=>cur[c.id].committed).map(c=>cur[c.id].collected),backgroundColor:'#3E8E5E',borderRadius:4}]},options:barOpts('$',true)});
  if(cs.length<=1&&yrs.length>1) mkChart('zr2',{type:'bar',data:{labels:yrs.map(String),datasets:[{label:'Committed',data:yrStats.map(st=>T(st,'committed')),backgroundColor:'#4A2C55',borderRadius:4},
    {label:'Collected',data:yrStats.map(st=>T(st,'collected')),backgroundColor:'#3E8E5E',borderRadius:4}]},options:barOpts('$',true)});
}

/* years a Jholi report can show: only years with sabhas, sevā or entered totals */
function zsRepYears(y){ const ys=new Set([y]); S.zsSabhas.forEach(s=>ys.add(s.year)); S.zsCommits.forEach(c=>ys.add(c.year)); (S.zsHist||[]).forEach(h=>ys.add(h.year)); return [...ys].filter(Boolean).sort((a,b)=>b-a); }
/* ---- quick weekly report: sabhās in a Monday–Sunday week, who has paid and who hasn't ---- */
const zsWkStart = () => ZR.wk || (ZR.wk=isoWeekStart(isoWeekOf(todayISO()).year,isoWeekOf(todayISO()).week));
function zsWeekCard(ids,multi){
  const ws=zsWkStart(), we=addDays(ws,6), wn=isoWeekOf(ws);
  const live=S.zsCommits.filter(c=>zsLive(c)&&ids.includes(c.centre_id)&&(d=>d>=ws&&d<=we)(zsDateOf(c)));
  const sab=new Set(live.map(c=>c.sabha_id)).size;
  const sabAll=S.zsSabhas.filter(s=>ids.includes(s.centre_id)&&zsFixed(s)&&s.sabha_date>=ws&&s.sabha_date<=we).length;
  const paidUp=c=>(+zsFin(c).collected_amount||0)>=(+zsFin(c).amount||0);
  const P=live.filter(paidUp), U=live.filter(c=>!paidUp(c));
  const owe=sum(U,c=>(+zsFin(c).amount||0)-(+zsFin(c).collected_amount||0));
  const go=d=>`ZR.wk='${addDays(ws,d)}';vZsReports(el('view'))`;
  const byC=multi?ids.map(id=>{const cs=live.filter(c=>c.centre_id===id); if(!cs.length) return '';
      const p=cs.filter(paidUp); return `<tr><td>${esc(centreName(id))}</td><td class="right">${cs.length}</td><td class="right">${p.length}</td><td class="right">${cs.length-p.length}</td><td class="right">${fmtMoney(sum(cs,c=>zsFin(c).collected_amount))}</td><td class="right">${fmtMoney(sum(cs,c=>(+zsFin(c).amount||0)-(+zsFin(c).collected_amount||0)))}</td></tr>`;}).join(''):'';
  return `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">Weekly report</h2>
     <div class="row" style="gap:6px"><button class="btn ghost sm" onclick="${go(-7)}" title="Previous week">‹</button>
       <b style="min-width:190px;text-align:center">Week ${wn.week} · ${wkRange(ws)} ${wn.year}</b>
       <button class="btn ghost sm" onclick="${go(7)}" title="Next week">›</button>
       <button class="linkish" onclick="ZR.wk=null;vZsReports(el('view'))">This week</button></div></div>
   <div class="tiles" style="margin-bottom:${byC?'12px':'0'}">
     ${tileBtn(`zsDrill('wk_all')`,'Sabhas this week',`${sab}<span style="font-size:15px;color:var(--muted)"> / ${sabAll}</span>`,`${live.length} sevā · ${new Set(live.map(c=>c.donor_id)).size} sponsors`)}
     ${tileBtn(`zsDrill('wk_all')`,'Committed',fmtMoney(sum(live,c=>zsFin(c).amount)),'this week')}
     ${tileBtn(`zsDrill('wk_paid')`,'Paid',`${P.length}<span style="font-size:15px;color:var(--muted)"> sevā</span>`,`${fmtMoney(sum(live,c=>zsFin(c).collected_amount))} collected`)}
     ${tileBtn(`zsDrill('wk_unpaid')`,'Not paid yet',`${U.length}<span style="font-size:15px;color:var(--muted)"> sevā</span>`,`${fmtMoney(owe)} outstanding`)}
   </div>
   ${byC?`<div class="twrap"><table><thead><tr><th>Centre</th><th class="right">Sevā</th><th class="right">Paid</th><th class="right">Not paid yet</th><th class="right">Collected</th><th class="right">Outstanding</th></tr></thead><tbody>${byC}</tbody></table></div>`:''}
   </div>`;
}
function zsDrill(kind){
  const y=ZR.year, ids=zsRepC().filter(c=>!ZR.centre||String(c.id)===String(ZR.centre)).map(c=>c.id), multi=ids.length>1;
  const wk=kind.startsWith('wk_'), ws=zsWkStart(), we=addDays(ws,6);
  const live=wk?S.zsCommits.filter(c=>zsLive(c)&&ids.includes(c.centre_id)&&(d=>d>=ws&&d<=we)(zsDateOf(c)))
               :S.zsCommits.filter(c=>zsLive(c)&&c.year===y&&ids.includes(c.centre_id)&&zsInPer(zsDateOf(c),y));
  const sub=wk?`Week ${isoWeekOf(ws).week} · ${wkRange(ws)}`:zsPerLabel(y);
  const place=c=>{const s=zsSabha(c.sabha_id); return s.mandal_id?sabhaPlace(s):centreName(c.centre_id);};
  const byDate=(a,b)=>String(zsEff(a)).localeCompare(String(zsEff(b)));
  const cHead=[{t:'Donor'},{t:'Mobile'},{t:'Date'},{t:'Sabhā / sevā'},...(multi?[{t:'Centre'}]:[]),{t:'Committed on'},{t:'Committed',...M$},{t:'Collected',...M$},{t:'Outstanding',...M$}];
  const cRow=c=>{const d=zsDonor(c.donor_id),s=zsSabha(c.sabha_id),f=zsFin(c),a=+f.amount||0,b=+f.collected_amount||0;
    return {click:c.adhoc_receipt?`zsAdhocOpen('${c.id}')`:`zsDonorModal('${c.donor_id}')`,cells:[`<b>${esc(d.full_name||zsShowName(c))}</b>`,esc(d.mobile||''),zsWhen(c),esc(s.title||''),...(multi?[esc(place(c))]:[]),c.created_at?fmtDateS(c.created_at):'—',fmtMoney2(a),b?fmtMoney2(b):'—',a-b>0?fmtMoney2(a-b):'—'],
      csv:[d.full_name||zsShowName(c),d.mobile||'',zsEff(c),s.title||'',...(multi?[place(c)]:[]),String(c.created_at||'').slice(0,10),a,b,a-b]};};
  if(kind==='adhoc'){
    const L=live.filter(c=>c.adhoc_receipt||zsSabha(c.sabha_id).category==='adhoc').sort(byDate);
    return drill('Sabha Sponsorship ad-hoc amounts',sub+' · paid over the committed sevā · click a row to see the receipt, or move the amount to another sponsorship',cHead,L.map(cRow),`jholi-adhoc-${y}`);
  }
  if(kind==='sponsors'){
    const g={}; live.forEach(c=>{(g[c.donor_id]=g[c.donor_id]||[]).push(c);});
    const rows=Object.entries(g).map(([did,cs])=>{const d=zsDonor(did),a=sum(cs,c=>zsFin(c).amount),b=sum(cs,c=>zsFin(c).collected_amount);
      return {click:`zsDonorModal('${did}')`,cells:[`<b>${esc(d.full_name||zsShowName(cs[0]))}</b>`,esc(d.mobile||''),esc(d.email||''),cs.length,fmtMoney2(a),b?fmtMoney2(b):'—',a-b>0?fmtMoney2(a-b):'—'],
        csv:[d.full_name||'',d.mobile||'',d.email||'',cs.length,a,b,a-b]};}).sort((p,q)=>q.csv[4]-p.csv[4]);
    const hist=ids.filter(i=>zsStats(y,[i])[i].src==='history').length;
    return drill('Sponsors',sub,[{t:'Donor'},{t:'Mobile'},{t:'Email'},{t:'Sevā',r:1,sum:1,fmt:v=>v},{t:'Committed',...M$},{t:'Collected',...M$},{t:'Outstanding',...M$}],rows,`jholi-sponsors-${y}`,hist?`${hist} centre${hist>1?'s':''} with entered totals only are not itemised`:'');
  }
  if(kind==='sabhas'){
    const sab=S.zsSabhas.filter(s=>s.year===y&&ids.includes(s.centre_id)&&live.some(c=>c.sabha_id===s.id)).sort((a,b)=>String(a.sabha_date||'9').localeCompare(String(b.sabha_date||'9'))||(a.sort_order||0)-(b.sort_order||0));
    const rows=sab.map(s=>{const cm=live.filter(c=>c.sabha_id===s.id),a=sum(cm,c=>zsFin(c).amount),b=sum(cm,c=>zsFin(c).collected_amount);
      return {click:`zsSabhaModal('${s.id}')`,cells:[zsWhenS(s),...(multi?[esc(sabhaPlace(s))]:[]),esc(SEVA[s.category]||''),`<b>${esc(s.title)}</b>`,cm.length,fmtMoney2(a),b?fmtMoney2(b):'—'],
        csv:[s.sabha_date||zsWhenS(s),...(multi?[sabhaPlace(s)]:[]),SEVA[s.category]||'',s.title,cm.length,a,b]};});
    return drill('Sabhas sponsored',sub,[{t:'Date'},...(multi?[{t:'Centre'}]:[]),{t:'Sevā type'},{t:'Sabhā / sevā'},{t:'Sponsors',r:1,sum:1,fmt:v=>v},{t:'Committed',...M$},{t:'Collected',...M$}],rows,`jholi-sabhas-sponsored-${y}`);
  }
  const paidUp=c=>(+zsFin(c).collected_amount||0)>=(+zsFin(c).amount||0);
  if(kind==='wk_all') return drill('Sevā this week',sub,cHead,live.sort(byDate).map(cRow),`jholi-week-${ws}`);
  if(kind==='wk_paid') return drill('Paid',sub,cHead,live.filter(paidUp).sort(byDate).map(cRow),`jholi-week-${ws}-paid`,'paid in full');
  if(kind==='wk_unpaid') return drill('Not paid yet',sub,cHead,live.filter(c=>!paidUp(c)).sort(byDate).map(cRow),`jholi-week-${ws}-not-paid`,'includes part-paid sevā');
  if(kind==='committed') return drill('Sevā committed',sub,cHead,live.sort(byDate).map(cRow),`jholi-committed-${y}`);
  if(kind==='collected') return drill('Payments collected',sub,cHead,live.filter(c=>+zsFin(c).collected_amount).sort(byDate).map(cRow),`jholi-collected-${y}`);
  if(kind==='outstanding') return drill('Outstanding sevā',sub,cHead,live.filter(c=>(+zsFin(c).amount||0)>(+zsFin(c).collected_amount||0)).sort(byDate).map(cRow),`jholi-outstanding-${y}`,'committed but not yet fully paid');
  if(kind==='cancelled'||kind==='refund'){
    let X=S.zsCommits.filter(c=>c.status==='cancelled'&&c.year===y&&ids.includes(c.centre_id)&&zsInPer(zsDateOf(c),y));
    if(kind==='refund') X=X.filter(c=>+zsFin(c).collected_amount);
    X.sort((a,b)=>String(b.cancelled_at||'').localeCompare(String(a.cancelled_at||'')));
    const rows=X.map(c=>{const d=zsDonor(c.donor_id),s=zsSabha(c.sabha_id),f=zsFin(c);
      return {click:`zsDonorModal('${c.donor_id}')`,cells:[c.cancelled_at?fmtDateS(c.cancelled_at):'—',`<b>${esc(d.full_name||'')}</b>`,`${zsWhen(c)} · ${esc(s.title||'')}`,...(multi?[esc(place(c))]:[]),esc(c.cancel_reason||'—'),fmtMoney2(+f.amount||0),+f.collected_amount?fmtMoney2(f.collected_amount):'—'],
        csv:[String(c.cancelled_at||'').slice(0,10),d.full_name||'',s.title||'',...(multi?[place(c)]:[]),c.cancel_reason||'',+f.amount||0,+f.collected_amount||0]};});
    return drill(kind==='refund'?'Collected before cancelling':'Sevā cancelled',sub,[{t:'Cancelled'},{t:'Donor'},{t:'Sabhā / sevā'},...(multi?[{t:'Centre'}]:[]),{t:'Reason'},{t:'Amount',...M$},{t:'Collected',...M$}],rows,`jholi-${kind}-${y}`,kind==='refund'?'check whether a refund is due':'');
  }
}

function zsMandalReport(y,ids,multi){
  const ms=zsMandalsOf(ids).filter(m=>S.zsSabhas.some(s=>s.mandal_id===m.id&&s.year===y)); if(!ms.length) return '';
  const rows=ms.map(m=>{const sab=S.zsSabhas.filter(s=>s.mandal_id===m.id&&s.year===y), cm=S.zsCommits.filter(c=>zsLive(c)&&sab.some(s=>s.id===c.sabha_id));
    return {m,n:sab.length,spon:new Set(cm.map(c=>c.sabha_id)).size,donors:new Set(cm.map(c=>c.donor_id)).size,com:sum(cm,c=>zsFin(c).amount),col:sum(cm,c=>zsFin(c).collected_amount)};});
  const T=k=>sum(rows,r=>r[k]);
  return `<div class="card"><h2>Mandals (Para &amp; Regional Sabhās) — ${y}</h2>
    <div class="twrap"><table><thead><tr><th>Mandal</th>${multi?'<th>Seva centre</th>':''}<th>Type</th><th class="right">Sabhās sponsored</th><th class="right">Donors</th><th class="right">Committed</th><th class="right">Collected</th><th class="right">Outstanding</th></tr></thead><tbody>
    ${rows.map(r=>`<tr class="click" onclick="ZF.year=${y};ZF.centre='${r.m.centre_id}';ZF.where='${r.m.id}';location.hash='#zs-sabhas'"><td><b>${esc(r.m.name)}</b> <span class="muted" style="font-size:12px">${r.m.kind==='Regional Sabha'?'Regional':'Para'}</span></td>${multi?`<td>${esc(centreName(r.m.centre_id))}</td>`:''}<td>Type ${esc(r.m.mandal_type)}</td>
      <td class="right">${r.spon} / ${r.n}</td><td class="right">${r.donors}</td><td class="right">${fmtMoney(r.com)}</td><td class="right">${fmtMoney(r.col)}</td><td class="right">${fmtMoney(r.com-r.col)}</td></tr>`).join('')}
    ${rows.length>1?`<tr class="tot"><td>Total</td>${multi?'<td></td>':''}<td></td><td class="right">${T('spon')} / ${T('n')}</td><td class="right">${T('donors')}</td><td class="right">${fmtMoney(T('com'))}</td><td class="right">${fmtMoney(T('col'))}</td><td class="right">${fmtMoney(T('com')-T('col'))}</td></tr>`:''}
    </tbody></table></div></div>`;
}
function zsCancelReport(y,ids,multi){
  const X=S.zsCommits.filter(c=>c.status==='cancelled'&&c.year===y&&ids.includes(c.centre_id)&&zsInPer(zsDateOf(c),y)).sort((a,b)=>String(b.cancelled_at||b.created_at).localeCompare(String(a.cancelled_at||a.created_at)));
  const live=S.zsCommits.filter(c=>zsLive(c)&&c.year===y&&ids.includes(c.centre_id)&&zsInPer(zsDateOf(c),y)).length;
  const why={}; X.forEach(c=>{const k=String(c.cancel_reason||'No reason recorded').split(' — ')[0]; why[k]=(why[k]||0)+1;});
  const byC={}; X.forEach(c=>{byC[c.centre_id]=(byC[c.centre_id]||0)+1;});
  return `<div class="card"><h2 style="display:flex;justify-content:space-between;align-items:center">Cancellations — ${esc(zsPerLabel(y))} <span class="row" style="gap:8px">${X.length?`<button class="btn ghost sm" onclick="zsCancelCSV(${y})">Export CSV</button>`:''}</span></h2>
    ${X.length?`<div class="tiles" style="margin-bottom:14px">
      ${tileBtn(`zsDrill('cancelled')`,'Sevā cancelled',X.length,`${pct(X.length,X.length+live)} of all bookings`)}
      ${tileBtn(`zsDrill('cancelled')`,'Value cancelled',fmtMoney(sum(X,c=>zsFin(c).amount)),`${new Set(X.map(c=>c.donor_id)).size} donor${new Set(X.map(c=>c.donor_id)).size>1?'s':''}`)}
      ${tileBtn(`zsDrill('refund')`,'Collected before cancelling',fmtMoney(sum(X,c=>zsFin(c).collected_amount)),'check for refunds')}</div>
    <div class="grid2" style="margin-bottom:14px"><div><div class="sect" style="margin-top:0">By reason</div>${Object.entries(why).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>${esc(k)}</span><b>${n}</b></div>`).join('')}</div>
      ${multi?`<div><div class="sect" style="margin-top:0">By centre</div>${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>${esc(centreName(+k))}</span><b>${n}</b></div>`).join('')}</div>`:'<div></div>'}</div>
    <div class="twrap" style="max-height:360px"><table><thead><tr><th>Cancelled</th><th>Donor</th><th>Sabhā / sevā</th>${multi?'<th>Centre</th>':''}<th>Reason</th><th class="right">Amount</th><th class="right">Collected</th></tr></thead><tbody>
      ${X.map(c=>{const s=zsSabha(c.sabha_id),f=zsFin(c); return `<tr class="click" onclick="zsDonorModal('${c.donor_id}')"><td>${c.cancelled_at?fmtDateS(c.cancelled_at):'<span class="muted">—</span>'}</td><td><b>${esc(zsDonor(c.donor_id).full_name)}</b></td>
        <td>${zsWhen(c)} · ${esc(s.title)}</td>${multi?`<td>${esc(centreName(c.centre_id))}</td>`:''}<td class="wrap">${esc(c.cancel_reason)||'<span class="muted">—</span>'}</td><td class="right">${fmtMoney2(f.amount)}</td><td class="right">${+f.collected_amount?fmtMoney2(f.collected_amount):'—'}</td></tr>`;}).join('')}
    </tbody></table></div>`:`<div class="muted">No sevā cancelled in ${y}.</div>`}</div>`;
}
function zsCancelCSV(y){
  const ids=activeOnly(funcCentres('accounts')).filter(c=>!ZR.centre||String(c.id)===String(ZR.centre)).map(c=>c.id);
  const out=[['Cancelled on','Donor','Mobile','Email','Centre','Sabha / seva','Date','Reason','Amount','Collected']];
  S.zsCommits.filter(c=>c.status==='cancelled'&&c.year===y&&ids.includes(c.centre_id)&&zsInPer(zsDateOf(c),y)).forEach(c=>{const d=zsDonor(c.donor_id),s=zsSabha(c.sabha_id),f=zsFin(c);
    out.push([String(c.cancelled_at||'').slice(0,10),d.full_name,d.mobile,d.email,centreName(c.centre_id),s.title,zsEff(c),c.cancel_reason,f.amount,f.collected_amount]);});
  dl(`jholi-cancellations-${y}.csv`,csv(out));
}
function zsRepCSV(){
  const y=ZR.year; const cs=zsRepC().filter(c=>!ZR.centre||String(c.id)===String(ZR.centre));
  const out=[['Centre','Year','Sponsors','Sabhas sponsored','Committed','Collected','Outstanding','Source']];
  [y,y-1,y-2].forEach(yy=>{const st=zsStats(yy,cs.map(c=>c.id)); cs.forEach(c=>{const a=st[c.id]; out.push([c.name,yy,a.sponsors,a.sabhas??'',a.committed,a.collected,a.committed-a.collected,a.src]);});});
  dl(`zholi-seva-report-${y}.csv`,csv(out));
}
function zsHistModal(){
  const cs=activeOnly(funcCentres('accounts')); const y=ZR.year||THIS_YEAR; const yrs=[y-1,y-2,y-3];
  const h=(cid,yy)=>S.zsHist.find(x=>x.centre_id===cid&&x.year===yy)||{};
  modal('Prior-year figures','used when a year has no detailed data in the portal',`
    <p class="muted" style="margin-top:0;font-size:13px">Enter last years' Jholi Seva totals per centre so the reports can compare year on year. Once a year's sponsorships are entered in detail, the detailed figures are used instead.</p>
    <div class="twrap"><table><thead><tr><th>Centre</th>${yrs.map(yy=>`<th>${yy} sponsors</th><th>${yy} committed</th><th>${yy} collected</th>`).join('')}</tr></thead>
    <tbody>${cs.map(c=>`<tr><td><b>${esc(c.name)}</b></td>${yrs.map(yy=>{const r=h(c.id,yy);return `<td><input class="hi" data-c="${c.id}" data-y="${yy}" data-k="sponsors" type="number" style="width:80px" value="${r.sponsors??''}"></td>
      <td><input class="hi" data-c="${c.id}" data-y="${yy}" data-k="committed" type="number" style="width:110px" value="${r.committed??''}"></td><td><input class="hi" data-c="${c.id}" data-y="${yy}" data-k="collected" type="number" style="width:110px" value="${r.collected??''}"></td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="zsHistSave()">Save</button>`,'wide');
}
async function zsHistSave(){
  const map={};
  document.querySelectorAll('.hi').forEach(i=>{const k=i.dataset.c+'|'+i.dataset.y; map[k]=map[k]||{centre_id:+i.dataset.c,year:+i.dataset.y}; map[k][i.dataset.k]=i.value===''?null:+i.value;});
  const rows=Object.values(map).filter(r=>r.sponsors!=null||r.committed!=null||r.collected!=null);
  if(rows.length){ const {error}=await sb.from('zs_history').upsert(rows,{onConflict:'centre_id,year'}); if(error){toast(error.message);return;} }
  await reloadZholi(); closeModal(); renderView(); toast('Prior-year figures saved');
}


/* an ad-hoc amount: open the NZ system receipt it came from (Change split moves it to another sponsorship) */
async function zsAdhocOpen(cid){
  const c=S.zsCommits.find(x=>x.id===cid); if(!c) return;
  if(c.adhoc_receipt&&typeof rtReceipt==='function'&&modUse('rts')){ if(!RT.loaded) await rtLoad(); closeModal(); rtReceipt(c.adhoc_receipt); }
  else { closeModal(); zsDonorModal(c.donor_id); }
}
