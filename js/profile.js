/* Sponsorship Reporting Portal — js/profile.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   DONOR GIVING PROFILE — everything one person/business has given, across all streams.
   Records are matched by email address or mobile number. To add a new donation stream,
   add one entry to GIVING_STREAMS that returns rows for the matched contact.
   ======================================================================= */
const normMob = m => { let n=String(m||'').replace(/\D/g,''); if(n.startsWith('61')) n='0'+n.slice(2); if(n.length===9&&n[0]==='4') n='0'+n; return n.length>=8?n:''; };
const emailsOf = e => String(e||'').toLowerCase().split(/[;,\s]+/).map(x=>x.trim()).filter(x=>x.includes('@'));
function gMatch(emails,mobiles){ const E=new Set(emailsOf([].concat(emails).join(','))), M=new Set([].concat(mobiles).map(normMob).filter(Boolean));
  return {E,M,hit:(em,mo)=>emailsOf(em).some(x=>E.has(x))||[].concat(mo).some(x=>{const n=normMob(x); return n&&M.has(n);})}; }
const GIVING_STREAMS=[
  {key:'sponsorship', name:'Event Sponsorship', unit:'',
   rows:m=>{ const ok=new Set(visibleCentres().map(c=>c.id));
     return S.sponsors.filter(x=>ok.has(x.centre_id)&&m.hit(x.email,x.phone)).map(x=>({year:x.season_year||THIS_YEAR,date:x.payment_date||'',centre:x.centre_id,
       who:x.business_name,what:(PROG[x.program]||x.program)+(x.tier?' · '+x.tier:''),committed:+x.amount||0,received:x.payment_status==='paid'?(+x.amount||0):0,
       status:x.payment_status==='paid'?'Paid':'Unpaid',amt:true,open:`editSponsor('${x.id}')`})); }},
  {key:'jholi', name:'Jholi Seva', unit:'',
   rows:m=>{ const ok=new Set(zsCentres().map(c=>c.id)); const ds=Object.values(S.zsDonors).filter(d=>m.hit(d.email,d.mobile)).map(d=>d.id);
     return S.zsCommits.filter(c=>zsLive(c)&&ds.includes(c.donor_id)&&ok.has(c.centre_id)).map(c=>{const sb_=zsSabha(c.sabha_id), f=zsFin(c), a=hasFunc('accounts',c.centre_id);
       return {year:c.year,date:zsEff(c),centre:c.centre_id,who:zsShowName(c),what:sb_.title+(c.seva_date&&sb_.date_mode==='pick'?' · '+fmtDateS(c.seva_date):sb_.date_mode==='fixed'?' · '+fmtDateS(sb_.sabha_date):''),
         committed:a?+f.amount||0:null,received:a?+f.collected_amount||0:null,status:a?(+f.collected_amount>=+f.amount&&+f.amount>0?'Paid':+f.collected_amount>0?'Part paid':'Unpaid'):'',amt:a,open:`zsDonorModal('${c.donor_id}')`};}); }},
  {key:'dik', name:'Donation in Kind', unit:'', noAmt:true,
   rows:m=>{ const ok=new Set(dikCentres().map(c=>c.id)); const ds=S.dikDonors.filter(d=>ok.has(d.centre_id)&&m.hit(d.email,d.mobile)); const ids=ds.map(d=>d.id), out=[];
     S.dikPledges.filter(p=>ids.includes(p.donor_id)&&p.status!=='cancelled').forEach(p=>{const rec=S.dikDeliv.filter(x=>x.pledge_id===p.id&&x.status==='received');
       out.push({year:+String(p.created_at||p.start_date||todayISO()).slice(0,4),date:String(p.created_at||'').slice(0,10),centre:p.centre_id,who:dikDonor(p.donor_id).business_name,what:'Pledge · '+(p.items||lnSummary(linesOf(p))),
         committed:0,received:0,status:p.status==='completed'?'Received':rec.length?'Part received':'Pledged',amt:false,open:`dikDonorModal('${p.donor_id}')`});});
     S.dikDeliv.filter(x=>ids.includes(x.donor_id)&&!x.pledge_id&&x.status==='received').forEach(x=>out.push({year:+String(x.received_date||x.scheduled_date).slice(0,4),date:x.received_date||x.scheduled_date,centre:x.centre_id,
       who:dikDonor(x.donor_id).business_name,what:'Donation · '+(x.items||lnSummary(linesOf(x))),committed:0,received:0,status:'Received',amt:false,open:`dikDonorModal('${x.donor_id}')`}));
     return out; }},
];
/* widen the match: any record that shares an email or mobile brings in its other contact details too */
function gContacts(){ return [...S.sponsors.map(x=>[x.email,x.phone]),...Object.values(S.zsDonors).map(d=>[d.email,d.mobile]),...S.dikDonors.map(d=>[d.email,d.mobile])]; }
function giving(emails,mobiles){
  let E=[].concat(emails).filter(Boolean), M=[].concat(mobiles).filter(Boolean);
  for(let i=0;i<3;i++){ const m0=gMatch(E,M); const add=gContacts().filter(([e,mo])=>m0.hit(e,mo)); const n=E.length+M.length;
    add.forEach(([e,mo])=>{ if(e) E.push(e); if(mo) M.push(mo); }); E=[...new Set(E)]; M=[...new Set(M)]; if(E.length+M.length===n) break; }
  const m=gMatch(E,M); if(!m.E.size&&!m.M.size) return {streams:[],rows:[]};
  const streams=GIVING_STREAMS.filter(st=>modSee({sponsorship:'events',jholi:'jholi',dik:'dik'}[st.key])).map(st=>{const rows=st.rows(m).map(r=>({...r,stream:st.name,unit:st.unit})); const a=rows.filter(r=>r.amt);
    return {...st,rows,n:rows.length,committed:sum(a,r=>r.committed),received:sum(a,r=>r.received),hidden:rows.some(r=>!r.amt)};}).filter(x=>x.n);
  return {streams,rows:streams.flatMap(x=>x.rows)};
}
/* compact strip shown inside each donor/sponsor panel */
function givingStrip(emails,mobiles,name){
  const g=giving(emails,mobiles); if(!g.rows.length) return '';
  const tc=sum(g.streams,x=>x.committed), tr=sum(g.streams,x=>x.received), many=g.streams.length>1;
  GP_CTX={emails,mobiles,name};
  return `<div class="gstrip"><div class="gs-h"><b>All giving</b><span class="muted">all years · matched by email or mobile</span><button class="linkish" style="margin-left:auto" onclick="givingModal()">View full history</button></div>
    <div class="gs-row">${g.streams.map(x=>`<div><span>${x.name}</span><b>${x.noAmt?x.n+' item'+(x.n>1?'s':''):x.hidden&&!x.committed?x.n+' sevā':fmtMoney(x.committed)}</b><small>${x.noAmt?'pledges &amp; donations':x.hidden&&!x.committed?'amounts with Accounts':`${fmtMoney(x.received)} received${x.unit}`}</small></div>`).join('')}
    ${many?`<div class="tot"><span>Total</span><b>${fmtMoney(tc)}</b><small>${fmtMoney(tr)} received</small></div>`:''}</div></div>`;
}
let GP_CTX=null, GP_YEAR='';
function givingModal(){
  const {emails,mobiles,name}=GP_CTX||{}; const g=giving(emails,mobiles);
  const years=[...new Set(g.rows.map(r=>r.year))].sort((a,b)=>b-a);
  const rows=g.rows.filter(r=>!GP_YEAR||r.year===+GP_YEAR).sort((a,b)=>b.year-a.year||String(b.date).localeCompare(String(a.date)));
  const st=g.streams.map(x=>{const r=rows.filter(y=>y.stream===x.name&&y.amt); return {...x,c:sum(r,y=>y.committed),rc:sum(r,y=>y.received),k:rows.filter(y=>y.stream===x.name).length};}).filter(x=>x.k);
  const byY={}; rows.forEach(r=>(byY[r.year]=byY[r.year]||[]).push(r));
  const who=[...new Set(g.rows.map(r=>r.who).filter(Boolean))];
  modal('Giving history',name||'',`
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><div class="muted" style="font-size:13px">${esc(who.slice(0,4).join(' · '))}${who.length>4?' …':''}</div>
      <div class="row"><select style="width:130px" onchange="GP_YEAR=this.value;closeModal(true);givingModal()">${opts(years,GP_YEAR,'All years')}</select><button class="btn ghost sm" onclick="givingCSV()">Export CSV</button></div></div>
    <div class="tiles" style="margin-bottom:16px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">${st.map(x=>`<div class="tile" style="padding:12px 14px"><div class="lab">${x.name}</div><div class="big" style="font-size:20px">${x.noAmt||x.hidden&&!x.c?x.k+' item'+(x.k>1?'s':''):fmtMoney(x.c)}</div><div class="foot">${x.noAmt?'pledges &amp; donations':x.hidden&&!x.c?'amounts held by Accounts':`${fmtMoney(x.rc)} received${x.unit} · ${x.k} item${x.k>1?'s':''}`}</div></div>`).join('')}
      ${st.length>1?`<div class="tile" style="background:#FFF8F0;padding:12px 14px"><div class="lab">Total</div><div class="big" style="font-size:20px">${fmtMoney(sum(st,x=>x.c))}</div><div class="foot">${fmtMoney(sum(st,x=>x.rc))} received</div></div>`:''}</div>
    <div class="twrap"><table><thead><tr><th>Stream</th><th>Details</th><th>Centre</th><th class="right">Committed</th><th class="right">Received</th><th>Status</th><th></th></tr></thead><tbody>
    ${Object.keys(byY).sort((a,b)=>b-a).map(y=>{const L=byY[y], A=L.filter(r=>r.amt);
      return `<tr class="ghead"><td colspan="3"><b>${y}</b> <span class="muted">· ${L.length} item${L.length>1?'s':''}</span></td><td class="right"><b>${fmtMoney(sum(A,r=>r.committed))}</b></td><td class="right"><b>${fmtMoney(sum(A,r=>r.received))}</b></td><td colspan="2"></td></tr>`+
      L.map(r=>`<tr><td>${esc(r.stream)}</td><td class="wrap">${esc(r.what)}${r.who&&who.length>1?`<div class="muted" style="font-size:12px">${esc(r.who)}</div>`:''}</td><td>${esc(centreName(r.centre))}</td>
        <td class="right">${r.amt?fmtMoney2(r.committed):'<span class="muted">—</span>'}</td><td class="right">${r.amt?fmtMoney2(r.received):'<span class="muted">—</span>'}</td><td>${esc(r.status)}</td>
        <td class="right" style="white-space:nowrap;padding-right:12px"><button class="btn ghost sm" onclick="closeModal(true);closeModal();${r.open}">Open</button></td></tr>`).join('');}).join('')||'<tr><td colspan="7" class="muted center">Nothing recorded.</td></tr>'}
    </tbody></table></div>
    <p class="muted" style="font-size:12px;margin-bottom:0">Records are matched across Event Sponsorship, Jholi Seva and Donation in Kind by the same email address or mobile number. You only see the centres and amounts your role allows.</p>`,
    `<button class="btn ghost" data-close>Close</button>`,'wide gwide',true);
}
function givingCSV(){
  const {emails,mobiles,name}=GP_CTX||{}; const g=giving(emails,mobiles);
  const out=[['Year','Stream','Name','Details','Centre','Committed','Received','Status']];
  g.rows.sort((a,b)=>b.year-a.year).forEach(r=>out.push([r.year,r.stream,r.who,r.what,centreName(r.centre),r.amt?r.committed:'',r.amt?r.received:'',r.status]));
  dl(`giving-${String(name||'donor').replace(/[^a-z0-9]+/gi,'-').toLowerCase()}.csv`,csv(out));
}

