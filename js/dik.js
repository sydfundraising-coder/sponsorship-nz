/* Sponsorship Reporting Portal — js/dik.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   DONATION IN KIND
   ======================================================================= */
const dikCentres = () => activeOnly(funcCentres(['sponsorship','accounts','viewer']));
const dikDonor = id => S.dikDonors.find(d=>d.id===id) || {};
const DSTAT={scheduled:['p-warn','Scheduled'],received:['p-good','Received'],missed:['p-bad','Missed'],cancelled:['p-mut','Cancelled']};
const PSTAT={active:['p-good','Active'],paused:['p-warn','Paused'],completed:['p-mut','Completed'],cancelled:['p-mut','Cancelled']};
let DK={centre:'',cat:'',q:'',active:'1'};
function vDikDonors(v){
  const cs=dikCentres(); const q=(DK.q||'').toLowerCase(); const t=todayISO();
  const rows=S.dikDonors.filter(d=>(!DK.centre||String(d.centre_id)===String(DK.centre))&&(!DK.cat||dikCatsOf(d).includes(DK.cat))
    &&(DK.active===''||String(d.active?1:0)===DK.active)&&(!q||(d.business_name+' '+(d.contact_name||'')+' '+(d.mobile||'')).toLowerCase().includes(q)));
  const canAdd=cs.some(c=>hasFunc('sponsorship',c.id));
  v.innerHTML=`<h1>Donation in kind — donors &amp; pledges</h1>
   
   <div class="card"><div class="row" style="justify-content:space-between"><div class="row">
     ${cs.length>1?`<select style="width:160px" onchange="DK.centre=this.value;vDikDonors(el('view'))">${opts(cs.map(c=>[c.id,c.name]),DK.centre,'All centres')}</select>`:''}
     <select style="width:140px" onchange="DK.cat=this.value;vDikDonors(el('view'))">${opts(DIK_CATS,DK.cat,'All categories')}</select>
     <select style="width:120px" onchange="DK.active=this.value;vDikDonors(el('view'))">${opts([['1','Active'],['0','Inactive']],DK.active,'All')}</select>
     <input placeholder="Search…" style="width:200px" value="${esc(DK.q)}" onchange="DK.q=this.value;vDikDonors(el('view'))">
   </div><div class="row"><button class="btn ghost sm" onclick="dikCSV()">Export CSV</button>${canAdd?`<button class="btn sm" onclick="dikDonorEdit(null)">+ Add donor</button>`:''}</div></div></div>
   <div class="twrap"><table><thead><tr><th>Donor</th><th>Contact</th><th>Mobile</th><th>Email</th>${cs.length>1?'<th>Centre</th>':''}<th>Categories</th><th>Logistics</th><th class="right">Active pledges</th><th>Next pickup / delivery</th><th>Last received</th></tr></thead>
   <tbody>${rows.map(d=>{const pl=S.dikPledges.filter(p=>p.donor_id===d.id&&p.status==='active'); const dv=S.dikDeliv.filter(x=>x.donor_id===d.id);
     const next=dv.filter(x=>x.status==='scheduled'&&x.scheduled_date>=t).sort((a,b)=>a.scheduled_date.localeCompare(b.scheduled_date))[0];
     const last=dv.filter(x=>x.status==='received').sort((a,b)=>String(b.received_date||b.scheduled_date).localeCompare(String(a.received_date||a.scheduled_date)))[0];
     return `<tr class="click" onclick="dikDonorModal('${d.id}')"><td><b>${esc(d.business_name)}</b>${d.active?'':' <span class="pill p-mut">inactive</span>'}</td><td>${esc(d.contact_name)}</td><td>${esc(d.mobile)}</td><td>${esc(d.email)}</td>
     ${cs.length>1?`<td>${esc(centreName(d.centre_id))}</td>`:''}<td>${dikCatsOf(d).map(c=>`<span class="tag">${esc(c)}</span>`).join(' ')}</td><td>${d.logistics==='pickup'?'Pickup':'Delivery'}</td>
     <td class="right">${pl.length}</td><td>${next?fmtDateS(next.scheduled_date):'<span class=muted>—</span>'}</td><td>${last?fmtDateS(last.received_date||last.scheduled_date):'<span class=muted>—</span>'}</td></tr>`;}).join('')
     ||`<tr><td colspan="10" class="center muted" style="padding:24px">No donors yet${canAdd?' — click <b>+ Add donor</b>':''}.</td></tr>`}</tbody></table></div>`;
}
function dikCSV(){
  const out=[['Centre','Donor','Contact','Mobile','Email','Address','Pickup address','Categories','Logistics','Active','Pledge category','Items','Received so far','Pledge status']];
  S.dikDonors.forEach(d=>{const pl=S.dikPledges.filter(p=>p.donor_id===d.id); const base=[centreName(d.centre_id),d.business_name,d.contact_name,d.mobile,d.email,d.address,d.pickup_address,(d.categories||[]).join('; '),d.logistics,d.active?'yes':'no'];
    if(!pl.length) out.push(base); pl.forEach(p=>out.push([...base,p.category,p.items,plRemain(p).map(l=>`${l.item}: ${l.byQty?`${+l.rq.toFixed(2)} of ${l.qty}`:l.mon?`${fmtMoney2(l.rq)} of ${fmtMoney2(l.cost)}`:(l.left<=0?'received':'not yet')}`).join('; '),p.status]));});
  dl('donation-in-kind-donors.csv',csv(out));
}
function dikDonorModal(id){
  const d=dikDonor(id); const w=hasFunc('sponsorship',d.centre_id);
  const pl=S.dikPledges.filter(p=>p.donor_id===id).sort((a,b)=>(a.status==='active'?0:1)-(b.status==='active'?0:1));
  const dv=S.dikDeliv.filter(x=>x.donor_id===id).sort((a,b)=>b.scheduled_date.localeCompare(a.scheduled_date));
  const log=S.emails.filter(e=>e.module==='dik'&&e.record_id===id);
  const body=`
    <div class="row" style="gap:22px;margin-bottom:6px"><div><span class="muted">Contact</span><br><b>${esc(d.contact_name)||'—'}</b></div><div><span class="muted">Mobile</span><br><b>${esc(d.mobile)||'—'}</b></div>
      <div><span class="muted">Email</span><br><b>${esc(d.email)||'—'}</b></div><div><span class="muted">${d.logistics==='pickup'?'Pickup from':'Delivers to mandir'}</span><br><b>${esc(d.pickup_address||d.address)||'—'}</b></div></div>
    ${d.notes?`<div class="muted" style="font-size:12.5px">Note: ${esc(d.notes)}</div>`:''}
    ${givingStrip(d.email,d.mobile,d.contact_name||d.business_name)}
    <div class="sect">Pledges</div>
    <div class="twrap"><table><thead><tr><th>Category</th><th>Items · received so far</th><th>Status</th><th></th></tr></thead>
    <tbody>${pl.map(p=>{const last=S.dikDeliv.filter(x=>x.pledge_id===p.id&&x.status==='received').sort((a,b)=>String(b.received_date).localeCompare(String(a.received_date)))[0];
      return `<tr style="vertical-align:top"><td>${catChips(lnCats(linesOf(p)))}</td><td class="wrap">${plProgressHtml(p)}${p.event_name?'<div class="muted"><i>'+esc(p.event_name)+'</i></div>':''}${last?`<div class="muted" style="font-size:12px;margin-top:3px">Last received ${fmtDateS(last.received_date||last.scheduled_date)}</div>`:''}</td>
      <td>${statusPill(p.status,PSTAT)}</td>
      <td class="right" style="white-space:nowrap">${w&&p.status==='active'?`<button class="btn ${p.logistics==='pickup'?'':'ghost '}sm" title="Record what was picked up" onclick="dikReceive('${id}','${p.id}','','pickup')">✓ Picked up</button> <button class="btn ${p.logistics==='pickup'?'ghost ':''}sm" title="Record what the donor delivered" onclick="dikReceive('${id}','${p.id}','','delivery')">✓ Received</button> `:''}${w?`<button class="btn ghost sm" onclick="dikPledgeEdit('${id}','${p.id}')">Edit</button>`:''}${d.email&&canSendClient('dik','pledge_thanks',d.centre_id)?` <button class="btn ghost sm" title="Email a thank-you for this pledge" onclick="dikThankPledge('${id}','${p.id}')">Thank</button>`:''}</td></tr>`;}).join('')||'<tr><td colspan="4" class="muted center">No pledges yet.</td></tr>'}</tbody></table></div>
    <div class="sect">Pickups &amp; deliveries</div>
    <div class="twrap" style="max-height:260px"><table><thead><tr><th>Date</th><th>Type</th><th>Items</th><th>Received by</th><th>Status</th><th></th></tr></thead>
    <tbody>${dv.map(x=>`<tr style="vertical-align:top"><td>${fmtDate(x.received_date||x.scheduled_date)}</td><td>${x.logistics==='pickup'?'Picked up':'Delivered'}${x.assigned_to?`<div class="muted" style="font-size:12px">by ${esc(x.assigned_to)}</div>`:''}</td><td class="wrap">${lnHtml(linesOf(x))}</td><td>${esc(x.received_by)}</td><td>${statusPill(x.status,DSTAT)}</td>
      <td class="right" style="white-space:nowrap">${w&&x.status==='scheduled'?`<button class="btn sm" onclick="dikReceive('${id}','${x.pledge_id||''}','${x.id}','${x.logistics}')">Receive</button> `:''}${w?`<button class="btn ghost sm" onclick="dikDelivEdit('${id}','${x.id}')">Edit</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6" class="muted center">None yet.</td></tr>'}</tbody></table></div>
    <div class="sect">Emails</div>
    ${log.length?log.slice(0,6).map(e=>`<div class="hist"><b>${esc((TPL.dik[e.kind]||{}).label||e.kind)}</b> → ${esc(e.to_email)} <span class="muted">· ${eaWhen(e.sent_at)}</span> ${emPill(e)}</div>`).join(''):'<div class="muted" style="font-size:12px">No emails sent yet.</div>'}`;
  const footer=w?`<button class="btn ghost" style="margin-right:auto" onclick="dikDonorEdit('${id}')">Edit details</button>
    <button class="btn ghost" onclick="dikPledgeEdit('${id}',null)">+ Pledge</button><button class="btn ghost" onclick="dikDelivEdit('${id}',null)">+ Pickup / delivery</button>
    <button class="btn ghost" onclick="dikThank('${id}')">Thank-you email</button>${waBtn(d.mobile,'Jai Swaminarayan 🙏')}
    <button class="btn ghost" data-close>Close</button>`:`<button class="btn ghost" data-close>Close</button>`;
  modal(d.business_name,centreName(d.centre_id)+' · donation in kind',body,footer,'wide');
}
/* ---- line items: [{cat, item, qty, unit, cost}] (cost = estimated $ for that line; monetary lines = amount) ---- */
const lnMon = l => dikCat(l.cat)===DIK_MON;
const lnText = l => lnMon(l) ? (l.item||'Monetary donation')+(l.cost!=null&&l.cost!==''?' — '+fmtMoney2(l.cost):'')
  : l.item + (l.qty!=null&&l.qty!==''?` × ${+l.qty}${l.unit?' '+l.unit:''}`:(l.unit?' ('+l.unit+')':''));
const lnThanks = l => lnMon(l) ? `${l.item&&!/^monetary/i.test(l.item)?l.item+' — ':''}a monetary donation${l.cost?' of '+fmtMoney2(l.cost):''}` : lnText(l);
const lnSummary = lines => (lines||[]).filter(l=>l.item||lnMon(l)).map(lnText).join(', ');
const lnTotal = lines => (lines||[]).reduce((t,l)=>t+(+l.cost||0),0);
const lnHasCost = lines => (lines||[]).some(l=>l.cost!=null&&l.cost!=='');
const linesOf = r => ((r.lines&&r.lines.length)?r.lines:(r.items?[{cat:r.category,item:r.items,qty:null,unit:'',cost:r.est_value}]:[])).map(l=>({...l,cat:dikCat(l.cat||r.category)}));
const lnCats = lines => [...new Set((lines||[]).map(l=>dikCat(l.cat)).filter(Boolean))];
const catChips = cats => cats.map(c=>`<span class="pill p-mut" style="margin:0 3px 3px 0">${esc(c)}</span>`).join('');
const lnHtml = lines => linesOf({lines}).map(l=>`<div>${esc(lnText(l))}</div>`).join('');
const dikCatsOf = d => [...new Set([...(d.categories||[]).map(dikCat),...S.dikPledges.filter(p=>p.donor_id===d.id&&p.status==='active').flatMap(p=>lnCats(linesOf(p)))])];
const DIK_UNITS = `<datalist id="dikUnits"><option>kg</option><option>g</option><option>L</option><option>mL</option><option>crates</option><option>boxes</option><option>bags</option><option>packets</option><option>trays</option><option>dozen</option><option>units</option></datalist>`;
let LN={}, LNO={};
/* opt.pick = show a "received" tick per line (only ticked lines are saved); opt.cat = default category */
function lnEditor(key,lines,opt){
  opt=opt||{}; LNO[key]=opt;
  const blank={on:true,cat:opt.cat||DIK_CATS[0],item:'',qty:'',unit:'',cost:''};
  LN[key]=(lines&&lines.length?lines:[blank]).map(l=>({on:l.on!==false,cat:dikCat(l.cat)||blank.cat,item:l.item||'',other:!!(l.item&&!dikItemOf(l.item)),qty:l.qty??'',unit:l.unit||'',cost:l.cost??'',hint:l.hint||'',uc:l.uc??(+l.qty&&l.cost!==''&&l.cost!=null?+l.cost/+l.qty:null)}));
  return `<div class="fld"><label>${opt.label||'Items *'}</label><div class="twrap" style="margin-bottom:8px"><table class="lntab"><thead><tr>${opt.pick?'<th style="width:34px" title="Received">✓</th>':''}<th style="width:178px">Category</th><th>Item</th><th style="width:110px">Qty</th><th style="width:110px">Unit</th><th style="width:40px"></th></tr></thead>
    <tbody id="ln_${key}"></tbody><tfoot><tr class="tot"><td colspan="${opt.pick?5:4}"><button class="linkish" onclick="lnAdd('${key}')">+ Add item</button>${opt.pick?'':` <span class="muted" style="margin:0 6px">·</span><button class="linkish" onclick="lnList('${key}')">Add from item list</button>`}${opt.pick?` <span class="muted" style="margin:0 6px">·</span><button class="linkish" onclick="LN['${key}'].forEach(l=>l.on=true);lnRender('${key}')">Select all</button> <span class="muted" style="margin:0 6px">·</span><button class="linkish" onclick="LN['${key}'].forEach(l=>l.on=false);lnRender('${key}')">Deselect all</button>`:''}</td><td></td></tr></tfoot></table></div></div>${DIK_UNITS}`;
}
function lnRender(key){
  const tb=el('ln_'+key); if(!tb) return; const pick=LNO[key]?.pick;
  tb.innerHTML=LN[key].map((l,i)=>{const m=lnMon(l), off=pick&&!l.on, L=`LN['${key}'][${i}]`;
    return `<tr style="${off?'opacity:.45':''}">
    ${pick?`<td class="center"><input type="checkbox" style="width:17px;height:17px" ${l.on?'checked':''} onchange="${L}.on=this.checked;lnRender('${key}')"></td>`:''}
    <td><select onchange="${L}.cat=this.value;lnRender('${key}')">${opts(DIK_CATS,l.cat)}</select></td>
    <td>${m?`<input value="${esc(l.item)}" placeholder="e.g. Cash, bank transfer" oninput="${L}.item=this.value">`
      :`<div style="display:flex;flex-direction:column;gap:6px;min-width:0"><select style="width:100%" onchange="lnPick('${key}',${i},this.value)"><option value="">Choose item…</option>${lnItemOpts(l)}</select>${l.other?`<input id="lo_${key}_${i}" style="width:100%;box-sizing:border-box" value="${esc(l.item)}" placeholder="Describe the item" oninput="${L}.item=this.value">`:''}</div>`}${l.hint?`<div class="lnhint">${l.hint}</div>`:''}</td>
    <td>${m?`<input type="number" step="0.01" min="0" value="${esc(l.cost)}" placeholder="Amount $" oninput="${L}.cost=this.value">`
          :`<input type="number" step="any" min="0" value="${esc(l.qty)}" oninput="${L}.qty=this.value">`}</td>
    <td><input value="${m?'':esc(l.unit)}" ${m?'disabled placeholder="$"':'placeholder="kg, L, boxes"'} list="dikUnits" oninput="${L}.unit=this.value"></td>
    <td><button class="x" title="Remove item" onclick="LN['${key}'].splice(${i},1);if(!LN['${key}'].length)lnAdd('${key}');else lnRender('${key}')">×</button></td></tr>`;}).join('');
}
function lnItemOpts(l){
  const cur=dikItemOf(l.item);
  return DIK_CATS.filter(c=>c!==DIK_MON).map(c=>{const xs=DIK_ITEMS.filter(x=>x.cat===c); return xs.length?`<optgroup label="${esc(c)}">${xs.map(x=>`<option value="${esc(x.label)}" ${cur===x?'selected':''}>${esc(x.label)}</option>`).join('')}</optgroup>`:'';}).join('')
    +`<option value="__other" ${l.other?'selected':''}>Other (type below)</option>`;
}
function lnPick(key,i,v){
  const l=LN[key][i];
  if(v==='__other'){ l.other=true; if(dikItemOf(l.item)) l.item=''; lnRender(key); el(`lo_${key}_${i}`)?.focus(); return; }
  l.other=false; l.item=v; const x=dikItemOf(v); if(x) l.cat=x.cat; lnRender(key);
}
/* the whole item list at once, like the paper form: enter a quantity against each item */
function lnList(key){
  const have={}; (LN[key]||[]).forEach(l=>{const x=dikItemOf(l.item); if(x) have[x.label]=l;});
  modal('Add from item list','Enter quantities for the items being pledged',`
    <div class="twrap" style="max-height:62vh"><table class="lntab"><thead><tr><th>Item</th><th>Type / variant</th><th style="width:90px">Qty</th><th style="width:110px">Unit</th></tr></thead><tbody>
    ${DIK_CATS.filter(c=>DIK_ITEMS.some(x=>x.cat===c)).map(c=>`<tr class="grp"><td colspan="4"><b>${esc(c)}</b></td></tr>`+DIK_ITEMS.filter(x=>x.cat===c).map(x=>{const h=have[x.label]||{};
      return `<tr><td>${esc(x.name)}</td><td class="muted">${esc(x.variant)}</td><td><input type="number" min="0" step="any" class="ll_q" data-l="${esc(x.label)}" value="${esc(h.qty??'')}"></td><td><input class="ll_u" list="dikUnits" placeholder="kg, L, boxes" value="${esc(h.unit||'')}"></td></tr>`;}).join('')).join('')}
    </tbody></table></div><p class="muted" style="font-size:12px;margin-bottom:0">For anything not listed, close this and use <b>+ Add item</b> → Other.</p>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" onclick="lnListAdd('${key}')">Add to pledge</button>`,'wide',true);
}
function lnListAdd(key){
  const rows=[...document.querySelectorAll('.ll_q')].map(q=>({label:q.dataset.l,qty:q.value,unit:q.closest('tr').querySelector('.ll_u').value.trim()})).filter(r=>r.qty!==''&&+r.qty>0);
  if(!rows.length){toast('Enter a quantity for at least one item');return;}
  const L=LN[key]=(LN[key]||[]).filter(l=>String(l.item).trim()||l.cost!=='');
  rows.forEach(r=>{const x=dikItemOf(r.label), ex=L.find(l=>dikItemOf(l.item)===x);
    if(ex){ ex.qty=r.qty; if(r.unit) ex.unit=r.unit; }
    else L.push({on:true,cat:x.cat,item:x.label,other:false,qty:r.qty,unit:r.unit,cost:'',hint:'',uc:null});});
  if(!L.length) lnAdd(key);
  closeModal('scrim2'); lnRender(key); toast(`${rows.length} item${rows.length>1?'s':''} added`);
}
function lnQty(){}
function lnLive(key){ return (LN[key]||[]).filter(l=>!LNO[key]?.pick||l.on); }
function lnTot(){}
function lnAdd(key){ const prev=LN[key][LN[key].length-1]; LN[key].push({on:true,cat:prev?.cat||LNO[key]?.cat||DIK_CATS[0],item:'',other:false,qty:'',unit:'',cost:''}); lnRender(key); const tb=el('ln_'+key); tb?.lastElementChild?.querySelector('select:not(:first-child),td:nth-child(2) select,input:not([type=checkbox])')?.focus(); }
function lnRead(key){ return lnLive(key).filter(l=>String(l.item).trim()||(lnMon(l)&&l.cost!=='')).map(l=>{const m=lnMon(l);
  return {cat:l.cat,item:String(l.item).trim()||(m?'Monetary donation':''),qty:m||l.qty===''?null:+l.qty,unit:m?'':String(l.unit||'').trim(),cost:m&&l.cost!==''&&l.cost!=null?+l.cost:null};}); }
/* What's still outstanding on a pledge: received lines are matched to pledged lines by category + item name. */
const lnKey = l => dikCat(l.cat)+'|'+String(l.item||'').trim().toLowerCase();
function plRemain(p){
  const got={}; S.dikDeliv.filter(x=>x.pledge_id===p.id&&x.status==='received').flatMap(linesOf).forEach(l=>{const k=lnKey(l); got[k]=got[k]||{q:0,c:0}; got[k].q+=+l.qty||0; got[k].c+=+l.cost||0;});
  return linesOf(p).map(l=>{const g=got[lnKey(l)]||{q:0,c:0}, byQty=l.qty!=null&&l.qty!==''&&!lnMon(l);
    const mon=lnMon(l), any=!!got[lnKey(l)];
    const rq=byQty?g.q:mon?g.c:(any?1:0), tot=byQty?+l.qty:mon?(+l.cost||0):1, left=r2(tot-rq);
    return {...l,byQty,mon,rq:r2(rq),left,uc:null};});
}
const plDone = p => plRemain(p).every(l=>l.left<=0);
function plProgressHtml(p){
  const any=S.dikDeliv.some(x=>x.pledge_id===p.id&&x.status==='received');
  return plRemain(p).map(l=>{const u=l.unit?' '+l.unit:'';
    const prog=!any?'':l.left<=0?` <span class="pill p-good" style="font-size:11px">${l.left<0?'✓ received '+(l.byQty?+l.rq+u:fmtMoney2(l.rq)):'✓ received'}</span>`
      :l.rq>0?` <span class="pill p-warn" style="font-size:11px">${l.byQty?`${+l.rq} of ${+l.qty}${u} · ${+l.left}${u} to come`:l.mon?`${fmtMoney2(l.rq)} of ${fmtMoney2(l.cost)}`:'part received'}</span>`:` <span class="muted" style="font-size:12px">· none yet</span>`;
    return `<div>${esc(lnText(l))}${prog}</div>`;}).join('');
}
const lnMainCat = lines => { const c=lnCats(lines); return c.length===1?c[0]:(c.length?'Mixed':DIK_CATS[0]); };

const dikVars = (d,extra) => {
  /* thank for what was most recently received; otherwise for their active pledges */
  const rec=S.dikDeliv.filter(x=>x.donor_id===d.id&&x.status==='received').sort((a,b)=>String(b.received_date||b.scheduled_date).localeCompare(String(a.received_date||a.scheduled_date))||String(b.updated_at).localeCompare(String(a.updated_at)))[0];
  const src=rec?linesOf(rec):S.dikPledges.filter(p=>p.donor_id===d.id&&p.status==='active').flatMap(linesOf);
  return {name:d.contact_name||d.business_name, business:d.business_name, centre:centreName(d.centre_id), mandir:mandirOf(d.centre_id),
    items:lnSummary(src)||'goods', items_list:src.length?src.map(l=>'• '+lnThanks(l)).join('\n'):'• your kind donation',
    business_text:d.business_name&&d.business_name!==d.contact_name?d.business_name:'all your loved ones', ...(extra||{})};
};
function dikThankPledge(did,pid){
  const d=dikDonor(did), p=S.dikPledges.find(x=>x.id===pid); if(!d.email){toast('Add an email address for this donor first');return;}
  const L=p?linesOf(p):[];
  REFRESH_HOOK=()=>{renderView(); dikDonorModal(did);}; closeModal();
  openComposer({module:'dik',kind:'pledge_thanks',title:'Thank-you for pledge — '+d.business_name,recipients:[{record_id:d.id,centre_id:d.centre_id,to:firstEmail(d.email),name:d.contact_name||d.business_name,label:d.business_name,
    vars:{...dikVars(d),items:lnSummary(L)||'goods',items_list:L.length?L.map(l=>'• '+lnThanks(l)).join('\n'):'• your kind pledge'}}]});
}
function dikThank(id){
  const d=dikDonor(id); if(!d.email){toast('Add an email address for this donor first');return;}
  REFRESH_HOOK=()=>{renderView(); dikDonorModal(id);}; closeModal();
  openComposer({module:'dik',kind:'thank_you',title:'Thank-you — '+d.business_name,recipients:[{record_id:d.id,centre_id:d.centre_id,to:firstEmail(d.email),name:d.contact_name||d.business_name,label:d.business_name,vars:dikVars(d)}]});
}
function dikDonorEdit(id){
  const d=id?dikDonor(id):{logistics:'pickup',active:true,categories:[]}; const cs=activeOnly(S.centres.filter(c=>hasFunc('sponsorship',c.id)));
  if(id) closeModal();
  modal(id?'Edit donor':'Add donor','donation in kind',`
    <div class="f2"><div class="fld"><label>Business / donor name *</label><input id="kd_b" value="${esc(d.business_name)}"></div>
      <div class="fld"><label>Centre</label><select id="kd_c">${opts(cs.map(c=>[c.id,c.name]),d.centre_id||(DK.centre||cs[0]?.id))}</select></div></div>
    <div class="f3"><div class="fld"><label>Contact name</label><input id="kd_n" value="${esc(d.contact_name)}"></div>
      <div class="fld"><label>Mobile</label><input id="kd_m" value="${esc(d.mobile)}"></div><div class="fld"><label>Email</label><input id="kd_e" value="${esc(d.email)}"></div></div>
    <div class="f2"><div class="fld"><label>Address</label><input id="kd_a" value="${esc(d.address)}"></div>
      <div class="fld"><label>Store / pickup address <span class="muted" style="font-weight:400">· if different</span></label><input id="kd_p" value="${esc(d.pickup_address)}"></div></div>
    <div class="f2"><div class="fld"><label>Donates</label>${selBar('kdc')}<div class="row">${DIK_CATS.map(c=>`<label style="display:flex;gap:5px;align-items:center;font-weight:500;margin:0"><input type="checkbox" class="kdc" value="${c}" ${(d.categories||[]).map(dikCat).includes(c)?'checked':''}> ${c}</label>`).join('')}</div></div>
      <div class="f2"><div class="fld"><label>Usually</label><select id="kd_l">${opts([['pickup','We pick up'],['delivery','They deliver']],d.logistics)}</select></div>
        <div class="fld"><label>Status</label><select id="kd_s">${opts([['true','Active'],['false','Inactive']],String(d.active))}</select></div></div></div>
    <div class="fld"><label>Notes</label><textarea id="kd_x">${esc(d.notes)}</textarea></div>`,
    `<button class="btn ghost" ${id?`onclick="closeModal();dikDonorModal('${id}')"`:'data-close'}>Cancel</button><button class="btn" onclick="dikDonorSave('${id||''}')">Save</button>`);
}
async function dikDonorSave(id){
  const rec={business_name:el('kd_b').value.trim(),centre_id:+el('kd_c').value,contact_name:el('kd_n').value.trim()||null,mobile:el('kd_m').value.trim()||null,email:el('kd_e').value.trim()||null,
    address:el('kd_a').value.trim()||null,pickup_address:el('kd_p').value.trim()||null,categories:[...document.querySelectorAll('.kdc:checked')].map(x=>x.value),
    logistics:el('kd_l').value,active:el('kd_s').value==='true',notes:el('kd_x').value.trim()||null,updated_by:S.me.id};
  if(!rec.business_name){toast('Name is required');return;}
  let res; if(id) res=await sb.from('dik_donors').update(rec).eq('id',id).select().single(); else { rec.created_by=S.me.id; res=await sb.from('dik_donors').insert(rec).select().single(); }
  if(res.error){toast(res.error.message);return;}
  if(id){ await sb.from('dik_pledges').update({donor_id:id}).eq('donor_id',id);     // re-sync centre if the donor moved
          await sb.from('dik_deliveries').update({donor_id:id}).eq('donor_id',id); }
  await reloadDik(); closeModal(); renderView(); dikDonorModal(res.data.id); toast('Donor saved');
}
function dikPledgeEdit(did,pid){
  const d=dikDonor(did); const p=pid?S.dikPledges.find(x=>x.id===pid):{logistics:d.logistics,status:'active'};
  closeModal();
  modal(pid?'Edit pledge':'New pledge',d.business_name,`
    <div class="f2"><div class="fld"><label>Pickup or delivery</label><select id="pl_l">${opts([['pickup','We pick up'],['delivery','They deliver']],p.logistics)}</select></div>
      <div class="fld"><label>Status</label><select id="pl_st">${opts(Object.entries(PSTAT).map(([k,v])=>[k,v[1]]),p.status)}</select></div></div>
    ${lnEditor('pl',pid?linesOf(p):[],{cat:dikCat((d.categories||[])[0])||DIK_CATS[0]})}
    <div class="f2"><div class="fld"><label>For event <span class="muted" style="font-weight:400">· optional</span></label><input id="pl_ev" value="${esc(p.event_name)}" placeholder="e.g. Annakut 2026"></div>
      <div class="fld"><label>Notes</label><input id="pl_n" value="${esc(p.notes)}"></div></div>`,
    `${pid?`<button class="btn ghost" style="color:#B42318;margin-right:auto" onclick="dikPledgeDel('${did}','${pid}')">Delete</button>`:''}<button class="btn ghost" onclick="closeModal();dikDonorModal('${did}')">Cancel</button>${d.email&&canSendClient('dik','pledge_thanks',d.centre_id)?`<button class="btn ghost" onclick="dikPledgeSave('${did}','${pid||''}',true)">Save &amp; thank donor</button>`:''}<button class="btn" onclick="dikPledgeSave('${did}','${pid||''}')">Save</button>`,'wide');
  lnRender('pl');
}
async function dikPledgeSave(did,pid,thank){
  const d=dikDonor(did);
  const lines=lnRead('pl');
  if(!lines.length){toast('Add at least one item');return;}
  const rec={donor_id:did,centre_id:d.centre_id,category:lnMainCat(lines),frequency:'one_off',logistics:el('pl_l').value,lines,items:lnSummary(lines),est_value:lnHasCost(lines)?lnTotal(lines):null,
    status:el('pl_st').value,event_name:el('pl_ev').value.trim()||null,notes:el('pl_n').value.trim()||null};
  let res; if(pid) res=await sb.from('dik_pledges').update(rec).eq('id',pid).select().single(); else { rec.created_by=S.me.id; res=await sb.from('dik_pledges').insert(rec).select().single(); }
  if(res.error){toast(res.error.message);return;}
  const dc=[...new Set([...(d.categories||[]).map(dikCat),...lnCats(lines)])];   // keep the donor's categories in step with what they pledge
  if(dc.length!==(d.categories||[]).length||dc.some(c=>!(d.categories||[]).includes(c))) await sb.from('dik_donors').update({categories:dc}).eq('id',did);
  await reloadDik(); closeModal(); renderView(); toast('Pledge saved');
  if(thank) dikThankPledge(did,res.data.id); else dikDonorModal(did);
}
async function dikPledgeDel(did,pid){ if(!confirm('Delete this pledge? Scheduled pickups stay but are unlinked.'))return;
  const {error}=await sb.from('dik_pledges').delete().eq('id',pid); if(error){toast(error.message);return;}
  await reloadDik(); closeModal(); renderView(); dikDonorModal(did); }
function dikDelivEdit(did,xid,back){
  const d=dikDonor(did); const x=xid?S.dikDeliv.find(y=>y.id===xid):{scheduled_date:todayISO(),logistics:d.logistics,status:'scheduled'};
  const pl=S.dikPledges.filter(p=>p.donor_id===did);
  closeModal();
  modal(xid?'Edit pickup / delivery':'Schedule pickup / delivery',d.business_name,`
    <div class="f3"><div class="fld"><label>Date</label><input id="dv_d" type="date" value="${x.scheduled_date}"></div>
      <div class="fld"><label>Type</label><select id="dv_l">${opts([['pickup','Pickup'],['delivery','Delivery']],x.logistics)}</select></div>
      <div class="fld"><label>Pledge</label><select id="dv_p" onchange="const p=S.dikPledges.find(y=>y.id===this.value);if(p){LN.dv=linesOf(p).map(l=>({...l,other:!!(l.item&&!dikItemOf(l.item)),qty:l.qty??'',cost:l.cost??''}));lnRender('dv');}">${opts(pl.map(p=>[p.id,lnCats(linesOf(p)).join(', ')+' · '+(p.items||'')]),x.pledge_id,'— none —')}</select></div></div>
    ${lnEditor('dv',xid?linesOf(x):[],{cat:dikCat((d.categories||[])[0])})}
    <div class="f2"><div class="fld"><label>Picked up / delivered by</label><input id="dv_a" value="${esc(x.assigned_to)}"></div><div class="fld"><label>Status</label><select id="dv_s">${opts(Object.entries(DSTAT).map(([k,v])=>[k,v[1]]),x.status)}</select></div></div>
    <div class="f2"><div class="fld"><label>Received on</label><input id="dv_rd" type="date" value="${x.received_date||''}"></div><div class="fld"><label>Received by</label><input id="dv_rb" value="${esc(x.received_by)}"></div></div>
    <div class="fld"><label>Notes</label><input id="dv_n" value="${esc(x.notes)}"></div>`,
    `${xid?`<button class="btn ghost" style="color:#B42318;margin-right:auto" onclick="dikDelivDel('${did}','${xid}','${back||''}')">Delete</button>`:''}<button class="btn ghost" onclick="closeModal();${back?'renderView()':`dikDonorModal('${did}')`}">Cancel</button><button class="btn" onclick="dikDelivSave('${did}','${xid||''}','${back||''}')">Save</button>`,'wide');
  lnRender('dv');
}
async function dikDelivSave(did,xid,back){
  const st=el('dv_s').value;
  const lines=lnRead('dv');
  const rec={donor_id:did,centre_id:dikDonor(did).centre_id,scheduled_date:el('dv_d').value,logistics:el('dv_l').value,pledge_id:el('dv_p').value||null,lines,items:lnSummary(lines)||null,
    est_value:lnHasCost(lines)?lnTotal(lines):null,assigned_to:el('dv_a').value.trim()||null,status:st,received_date:el('dv_rd').value||(st==='received'?todayISO():null),received_by:el('dv_rb').value.trim()||null,notes:el('dv_n').value.trim()||null};
  if(!rec.scheduled_date){toast('Pick a date');return;}
  let res; if(xid) res=await sb.from('dik_deliveries').update(rec).eq('id',xid); else { rec.created_by=S.me.id; res=await sb.from('dik_deliveries').insert(rec); }
  if(res.error){toast(res.error.message);return;}
  await reloadDik(); closeModal(); renderView(); if(!back) dikDonorModal(did); toast('Saved');
}
/* Record what actually arrived: opens prefilled with the pledge (or scheduled entry); the user ticks what came,
   adjusts qty/value, says whether it was picked up or delivered and by whom. Updates the due scheduled entry, else adds one. */
let RC={};
function dikReceive(did,pid,xid,how,back){
  const d=dikDonor(did), t=todayISO(), me=S.profile?.full_name||S.me.email;
  const p=pid?S.dikPledges.find(x=>x.id===pid):null;
  const x=xid?S.dikDeliv.find(y=>y.id===xid)
     :(pid?S.dikDeliv.filter(y=>y.pledge_id===pid&&y.status==='scheduled'&&y.scheduled_date<=t).sort((a,b)=>a.scheduled_date.localeCompare(b.scheduled_date))[0]:null);
  how=how||x?.logistics||p?.logistics||d.logistics||'pickup';
  RC={did,pid:pid||x?.pledge_id||'',xid:x?.id||'',back:back||'',
      by:{pickup:x?.logistics==='pickup'&&x?.assigned_to?x.assigned_to:me, delivery:x?.logistics==='delivery'&&x?.assigned_to?x.assigned_to:(d.contact_name||'')}};
  const src=p ? plRemain(p).map(l=>{const u=l.unit?' '+l.unit:'', left=Math.max(l.left,0);
      const hint=l.rq>0?(l.byQty?`Pledged ${+l.qty}${u} · <b>${+l.rq}${u} received</b> · ${l.left>0?+l.left+u+' left':'all received'}`
                                 :l.mon?`Pledged ${fmtMoney2(l.cost)} · <b>${fmtMoney2(l.rq)} received</b> · ${l.left>0?fmtMoney2(l.left)+' left':'all received'}`:'Already received')
                       :(l.byQty?`Pledged ${+l.qty}${u}`:'');
      return {cat:l.cat,item:l.item,unit:l.unit,qty:l.byQty?left:null,cost:l.mon?left:null,on:left>0,hint};})
    : (x?linesOf(x):[]).map(l=>({...l,on:true}));
  closeModal();
  modal('Record items received',d.business_name+(x?` · scheduled ${fmtDateS(x.scheduled_date)}`:''),`
    <div class="seg" id="rc_how" style="margin-bottom:14px">${[['pickup','Picked up by us'],['delivery','Delivered by donor']].map(([k,v])=>`<button type="button" data-k="${k}" class="${k===how?'on':''}" onclick="rcHow('${k}')">${v}</button>`).join('')}</div>
    <div class="f3"><div class="fld"><label>Date received</label><input id="rc_d" type="date" value="${t}" max="${t}"></div>
      <div class="fld"><label id="rc_byl">${how==='pickup'?'Picked up by':'Delivered by'}</label><input id="rc_by" value="${esc(RC.by[how])}" placeholder="${how==='pickup'?'Volunteer name':'Person who dropped it off'}"></div>
      <div class="fld"><label>Received at mandir by</label><input id="rc_rb" value="${esc(me)}"></div></div>
    ${lnEditor('rc',src,{pick:true,cat:dikCat((d.categories||[])[0]),label:'What was received? <span class="muted" style="font-weight:400">· shows what is still to come — untick anything that didn\'t come, change the quantity (more than pledged is fine), or add items</span>'})}
    <div class="fld"><label>Notes</label><input id="rc_n" placeholder="Optional — e.g. 2 crates short, coming next week"></div>`,
    `<button class="btn ghost" onclick="closeModal();${back?'renderView()':`dikDonorModal('${did}')`}">Cancel</button>
     ${d.email&&canSendClient('dik','thank_you',d.centre_id)?`<button class="btn ghost" onclick="rcSave(true)">Save &amp; thank donor</button>`:''}<button class="btn" onclick="rcSave(false)">Save receipt</button>`,'wide');
  lnRender('rc');
}
function rcHow(k){
  const cur=el('rc_by').value, prev=document.querySelector('#rc_how .on')?.dataset.k; if(prev) RC.by[prev]=cur;
  document.querySelectorAll('#rc_how button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  el('rc_byl').textContent=k==='pickup'?'Picked up by':'Delivered by';
  el('rc_by').value=RC.by[k]||''; el('rc_by').placeholder=k==='pickup'?'Volunteer name':'Person who dropped it off';
}
async function rcSave(thank){
  const lines=lnRead('rc'); if(!lines.length){toast('Tick at least one item that was received');return;}
  const how=document.querySelector('#rc_how .on')?.dataset.k||'pickup', d=dikDonor(RC.did), dt=el('rc_d').value||todayISO();
  const rec={status:'received',received_date:dt,logistics:how,assigned_to:el('rc_by').value.trim()||null,received_by:el('rc_rb').value.trim()||null,
    lines,items:lnSummary(lines),est_value:lnHasCost(lines)?lnTotal(lines):null};
  const n=el('rc_n').value.trim(); if(n) rec.notes=n;
  const r=RC.xid ? await sb.from('dik_deliveries').update(rec).eq('id',RC.xid)
                 : await sb.from('dik_deliveries').insert({...rec,donor_id:RC.did,pledge_id:RC.pid||null,centre_id:d.centre_id,scheduled_date:dt,created_by:S.me.id});
  if(r.error){toast(r.error.message);return;}
  await reloadDik();
  const pp=RC.pid&&S.dikPledges.find(z=>z.id===RC.pid), done=pp&&pp.status==='active'&&plDone(pp);
  if(done){ await sb.from('dik_pledges').update({status:'completed'}).eq('id',pp.id); await reloadDik(); }
  closeModal(); renderView();
  toast(`${how==='pickup'?'Picked up':'Received'}${done?' — pledge fully received and marked completed':''} — ${lines.length} item${lines.length>1?'s':''}`,'ok');
  if(thank) dikThank(RC.did); else if(!RC.back) dikDonorModal(RC.did);
}
async function dikDelivDel(did,xid,back){ if(!confirm('Delete this entry?'))return;
  const {error}=await sb.from('dik_deliveries').delete().eq('id',xid); if(error){toast(error.message);return;}
  await reloadDik(); closeModal(); renderView(); if(!back) dikDonorModal(did); }

let DS={centre:'',range:'next14'};
function vDikSchedule(v){
  const cs=dikCentres(); const t=todayISO();
  const r=DS.range; const lo=r==='past30'?addDays(t,-30):(r==='all'?'0000':addDays(t,-60)), hi=r==='next7'?addDays(t,7):r==='next30'?addDays(t,30):r==='past30'?t:(r==='all'?'9999':addDays(t,14));
  const rows=S.dikDeliv.filter(x=>(!DS.centre||String(x.centre_id)===String(DS.centre))&&x.scheduled_date<=hi&&x.scheduled_date>=lo
    &&(r==='past30'||r==='all'||x.status==='scheduled'||x.scheduled_date>=t)).sort((a,b)=>a.scheduled_date.localeCompare(b.scheduled_date));
  const overdue=S.dikDeliv.filter(x=>x.status==='scheduled'&&x.scheduled_date<t&&(!DS.centre||String(x.centre_id)===String(DS.centre))).length;
  v.innerHTML=`<h1>Pickups &amp; deliveries</h1>
   ${overdue?`<div class="pagesub"><span class="pill p-bad">${overdue} overdue</span></div>`:''}
   <div class="card"><div class="row">
     ${cs.length>1?`<select style="width:160px" onchange="DS.centre=this.value;vDikSchedule(el('view'))">${opts(cs.map(c=>[c.id,c.name]),DS.centre,'All centres')}</select>`:''}
     <select style="width:240px" onchange="DS.range=this.value;vDikSchedule(el('view'))">${opts([['next7','Overdue + next 7 days'],['next14','Overdue + next 14 days'],['next30','Overdue + next 30 days'],['past30','Last 30 days (history)'],['all','Everything']],DS.range)}</select>
   </div></div>
   <div class="twrap"><table><thead><tr><th>Date</th><th>Donor</th>${cs.length>1?'<th>Centre</th>':''}<th>Type</th><th>Address</th><th>Items</th><th>Assigned</th><th>Status</th><th></th></tr></thead>
   <tbody>${rows.map(x=>{const d=dikDonor(x.donor_id); const w=hasFunc('sponsorship',x.centre_id); const late=x.status==='scheduled'&&x.scheduled_date<t;
     return `<tr><td><b style="${late?'color:#B42318':''}">${fmtDate(x.scheduled_date)}</b></td><td><a href="javascript:void 0" onclick="dikDonorModal('${d.id}')">${esc(d.business_name)}</a><br><span class="muted" style="font-size:12px">${esc(d.contact_name)} ${esc(d.mobile)}</span></td>
     ${cs.length>1?`<td>${esc(centreName(x.centre_id))}</td>`:''}<td>${x.logistics==='pickup'?'Pickup':'Delivery'}</td><td class="wrap">${x.logistics==='pickup'?esc(d.pickup_address||d.address):'<span class="muted">to mandir</span>'}</td>
     <td class="wrap">${esc(x.items)}</td><td>${esc(x.assigned_to)}</td><td>${statusPill(x.status,DSTAT)}</td>
     <td class="right">${w&&x.status==='scheduled'?`<button class="btn sm" onclick="dikReceive('${d.id}','${x.pledge_id||''}','${x.id}','${x.logistics}','list')">Receive</button> `:''}${w?`<button class="btn ghost sm" onclick="dikDelivEdit('${d.id}','${x.id}','list')">Edit</button> `:''}${waBtn(d.mobile,`Jai Swaminarayan ${d.contact_name||''}, just confirming the ${x.logistics} on ${fmtDate(x.scheduled_date)}: ${x.items||''}. Thank you!`)}</td></tr>`;}).join('')
     ||'<tr><td colspan="9" class="center muted" style="padding:24px">Nothing scheduled in this range.</td></tr>'}</tbody></table></div>`;
}
async function dikReceived(xid){ /* from the schedule list */
  const {error}=await sb.from('dik_deliveries').update({status:'received',received_date:todayISO(),received_by:S.profile?.full_name||S.me.email}).eq('id',xid);
  if(error){toast(error.message);return;} await reloadDik(); renderView(); toast('Marked received');
}
let DR={year:THIS_YEAR,centre:''};
function vDikReports(v){
  const cs=dikCentres().filter(c=>!DR.centre||String(c.id)===String(DR.centre)); const ids=cs.map(c=>c.id); const y=+DR.year;
  const rec=yy=>S.dikDeliv.filter(x=>ids.includes(x.centre_id)&&x.status==='received'&&String(x.received_date||x.scheduled_date).slice(0,4)===String(yy));
  const cur=rec(y), prev=rec(y-1);
  const donors=S.dikDonors.filter(d=>ids.includes(d.centre_id)&&d.active), pl=S.dikPledges.filter(p=>ids.includes(p.centre_id)&&p.status==='active');
  const yrs=[...new Set([THIS_YEAR,y,...S.dikDeliv.map(x=>+String(x.received_date||x.scheduled_date).slice(0,4))])].filter(Boolean).sort((a,b)=>b-a);
  const prevHas=prev.length>0, dl_=(a,b,alt)=>prevHas?delta(a,b):alt;
  const missed=S.dikDeliv.filter(x=>ids.includes(x.centre_id)&&x.status==='missed'&&String(x.scheduled_date).slice(0,4)===String(y)).length;
  const nItems=xs=>sum(xs,x=>linesOf(x).length);
  v.innerHTML=`<h1>Donation in kind — reports</h1>
   
   <div class="card"><div class="row" style="justify-content:space-between"><div class="row">
     <select style="width:100px" onchange="DR.year=+this.value;vDikReports(el('view'))">${opts(yrs,y)}</select>
     ${dikCentres().length>1?`<select style="width:170px" onchange="DR.centre=this.value;vDikReports(el('view'))">${opts(dikCentres().map(c=>[c.id,c.name]),DR.centre,'All centres')}</select>`:''}
   </div><button class="btn ghost sm" onclick="dikRepCSV()">Export CSV</button></div></div>
   <div class="tiles">
     ${tileBtn(`dikDrill('donors')`,'Active donors',donors.length,`${pl.length} active pledges`)}
     ${tileBtn(`dikDrill('received')`,`Received ${y}`,cur.length,`pickups &amp; deliveries${prevHas?' · '+delta(cur.length,prev.length):''}`)}
     ${tileBtn(`dikDrill('received')`,`Items received ${y}`,nItems(cur),dl_(nItems(cur),nItems(prev),'item lines across all receipts'))}
     ${tileBtn(`dikDrill('missed')`,'Missed',missed,`in ${y}`)}
   </div>
   <div class="grid2"><div class="card"><h2>Pickups &amp; deliveries received by centre — ${y}${prevHas?' vs '+(y-1):''}</h2><div class="chartbox"><canvas id="dr1"></canvas></div></div>
     <div class="card"><h2>Items received by category — ${y}</h2><div class="chartbox"><canvas id="dr2"></canvas></div></div></div>
   <div class="twrap"><table><thead><tr><th>Centre</th><th class="right">Active donors</th><th class="right">Active pledges</th><th class="right">Received ${y}</th><th class="right">Items ${y}</th>${prevHas?`<th class="right">Received ${y-1}</th><th class="right">Change</th>`:''}</tr></thead>
   <tbody>${cs.map(c=>{const a=cur.filter(x=>x.centre_id===c.id), b=prev.filter(x=>x.centre_id===c.id); const av=a.length, bv=b.length;
     return `<tr><td><b>${esc(c.name)}</b></td><td class="right">${S.dikDonors.filter(d=>d.centre_id===c.id&&d.active).length}</td><td class="right">${S.dikPledges.filter(p=>p.centre_id===c.id&&p.status==='active').length}</td><td class="right">${a.length}</td><td class="right">${nItems(a)}</td>${prevHas?`<td class="right">${bv}</td><td class="right">${bv?delta(av,bv).replace(' vs prior year',''):'—'}</td>`:''}</tr>`;}).join('')}</tbody></table></div>`;
  const catVal=k=>cur.flatMap(x=>linesOf(x)).filter(l=>dikCat(l.cat)===k).length;
  mkChart('dr1',{type:'bar',data:{labels:cs.map(c=>c.name),datasets:[...(prevHas?[{label:String(y-1),data:cs.map(c=>prev.filter(x=>x.centre_id===c.id).length),backgroundColor:'#DCD1E3',borderRadius:4}]:[]),
    {label:String(y),data:cs.map(c=>cur.filter(x=>x.centre_id===c.id).length),backgroundColor:'#3E8E5E',borderRadius:4}]},options:barOpts('',true)});
  mkChart('dr2',{type:'doughnut',data:{labels:DIK_CATS,datasets:[{data:DIK_CATS.map(catVal),backgroundColor:PALETTE}]},options:dnutOpts('')});
}
function dikDrill(kind){
  const y=+DR.year, ids=dikCentres().filter(c=>!DR.centre||String(c.id)===String(DR.centre)).map(c=>c.id), multi=ids.length>1;
  const nm=d=>d.business_name||d.contact_name||'—';
  if(kind==='donors'){
    const ds=S.dikDonors.filter(d=>ids.includes(d.centre_id)&&d.active).sort((a,b)=>nm(a).localeCompare(nm(b)));
    const rows=ds.map(d=>{const pl=S.dikPledges.filter(p=>p.donor_id===d.id&&p.status==='active').length, rc=S.dikDeliv.filter(x=>x.donor_id===d.id&&x.status==='received'&&String(x.received_date||x.scheduled_date).slice(0,4)===String(y));
      return {click:`dikDonorModal('${d.id}')`,cells:[`<b>${esc(nm(d))}</b>`,esc(d.contact_name||''),esc(d.mobile||''),...(multi?[esc(centreName(d.centre_id))]:[]),pl,rc.length],
        csv:[nm(d),d.contact_name||'',d.mobile||'',...(multi?[centreName(d.centre_id)]:[]),pl,rc.length]};});
    return drill('Active donors','Donation in kind',[{t:'Donor'},{t:'Contact'},{t:'Mobile'},...(multi?[{t:'Centre'}]:[]),{t:'Active pledges',r:1,sum:1,fmt:v=>v},{t:`Received ${y}`,r:1,sum:1,fmt:v=>v}],rows,`dik-active-donors`);
  }
  const miss=kind==='missed';
  const X=S.dikDeliv.filter(x=>ids.includes(x.centre_id)&&(miss?x.status==='missed'&&String(x.scheduled_date).slice(0,4)===String(y):x.status==='received'&&String(x.received_date||x.scheduled_date).slice(0,4)===String(y)))
    .sort((a,b)=>String(b.received_date||b.scheduled_date).localeCompare(String(a.received_date||a.scheduled_date)));
  const items=x=>linesOf(x).map(lnText).filter(Boolean).join(', ')||x.items||'';
  const how=x=>(x.logistics==='delivery'?'Delivered':'Picked up')+((x.received_by||x.assigned_to)?' · '+(x.received_by||x.assigned_to):'');
  const rows=X.map(x=>{const d=dikDonor(x.donor_id), dt=miss?x.scheduled_date:(x.received_date||x.scheduled_date);
    return {click:`dikDonorModal('${x.donor_id}')`,cells:[fmtDate(dt),`<b>${esc(nm(d))}</b>`,...(multi?[esc(centreName(x.centre_id))]:[]),`<span class="wrap">${esc(items(x))}</span>`,esc(how(x))],
      csv:[dt,nm(d),...(multi?[centreName(x.centre_id)]:[]),items(x),how(x)]};});
  drill(miss?'Missed pickups & deliveries':'Received',String(y),[{t:miss?'Scheduled':'Received'},{t:'Donor'},...(multi?[{t:'Centre'}]:[]),{t:'Items'},{t:'Pickup / delivery'}],rows,`dik-${kind}-${y}`);
}
function dikRepCSV(){
  const ids=dikCentres().filter(c=>!DR.centre||String(c.id)===String(DR.centre)).map(c=>c.id);
  const out=[['Centre','Date','Donor','Picked up / delivered','By','Category','Item','Qty','Unit','Amount (monetary only)','Status','Received on','Received at mandir by']];
  S.dikDeliv.filter(x=>ids.includes(x.centre_id)&&String(x.received_date||x.scheduled_date).slice(0,4)===String(DR.year)).forEach(x=>{const L=linesOf(x);
    (L.length?L:[{}]).forEach(l=>out.push([centreName(x.centre_id),x.scheduled_date,dikDonor(x.donor_id).business_name,x.logistics==='pickup'?'Picked up':'Delivered',x.assigned_to,l.cat,l.item,l.qty,l.unit,l.cost,x.status,x.received_date,x.received_by]));});
  dl(`donation-in-kind-${DR.year}.csv`,csv(out));
}

