/* Sponsorship Reporting Portal — js/jholi-import.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   JHOLI SEVA — IMPORT DONORS from the existing database (CSV or Excel)
   ======================================================================= */
let IMP=null;
const IMP_COLS={full_name:['full name','name','donor','donor name','devotee','devotee name'],first:['first name','firstname','given name'],last:['last name','lastname','surname','family name'],
  display_name:['shown as','display name','name to announce','announce as','sabha name'],mobile:['mobile','mobile number','phone','phone number','contact number','cell'],
  email:['email','e-mail','email address'],suburb:['suburb','city','town'],postcode:['postcode','post code','postal code','zip'],centre:['centre','center','mandir','home mandir','home centre'],notes:['notes','note','comments']};
function zsImportModal(){
  const cs=activeOnly(funcCentres('accounts')); IMP=null;
  modal('Import donors','',`
    <div class="fld"><label>File (Excel .xlsx or .csv)</label><input type="file" id="im_f" accept=".csv,.xlsx,.xls" onchange="impRead(this.files[0])"></div>
    <div class="fld"><label>Home mandir for rows without a centre column</label><select id="im_c">${opts(cs.map(c=>[c.id,c.name]),+ZD.centre||(cs[0]||{}).id)}</select></div>
    <div class="muted" style="font-size:12.5px">Columns are recognised by their heading: Name (or First name + Last name), Shown as, Mobile, Email, Suburb, Postcode, Centre, Notes. Donors already on file with the same email or mobile are skipped.</div>
    <div id="im_prev" style="margin-top:12px"></div>`,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" id="im_go" onclick="impGo()" disabled>Import</button>`,'wide');
}
function loadXLSX(){ return window.XLSX?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement('script'); sc.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'; sc.onload=ok; sc.onerror=()=>no(new Error('Could not load the Excel reader')); document.head.appendChild(sc);}); }
async function impRead(f){
  if(!f) return; el('im_prev').innerHTML='<div class="muted">Reading…</div>';
  try{ await loadXLSX(); const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}); const ws=wb.Sheets[wb.SheetNames[0]];
    const raw=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:false}).filter(r=>r.some(x=>String(x).trim()));
    if(raw.length<2) throw new Error('No rows found');
    const head=raw[0].map(h=>String(h).trim().toLowerCase()), col={};
    Object.entries(IMP_COLS).forEach(([k,names])=>{const i=head.findIndex(h=>names.includes(h)); if(i>=0) col[k]=i;});
    if(col.full_name==null&&col.first==null) throw new Error('No “Name” column found');
    const g=(r,k)=>col[k]!=null?String(r[col[k]]||'').trim():'';
    const seenE=new Set(), seenM=new Set(); Object.values(S.zsDonors).forEach(d=>{emailsOf(d.email).forEach(x=>seenE.add(x)); const m=normMob(d.mobile); if(m) seenM.add(m);});
    const rows=[], dup=[], bad=[];
    raw.slice(1).forEach((r,i)=>{ const name=g(r,'full_name')||[g(r,'first'),g(r,'last')].filter(Boolean).join(' ');
      if(!name){bad.push(i+2);return;}
      const email=emailsOf(g(r,'email'))[0]||'', mob=g(r,'mobile'), nm=normMob(mob), cName=g(r,'centre').toLowerCase();
      if((email&&seenE.has(email))||(nm&&seenM.has(nm))){dup.push(name);return;}
      if(email) seenE.add(email); if(nm) seenM.add(nm);
      const c=cName?S.centres.find(x=>x.name.toLowerCase()===cName||String(x.code||'').toLowerCase()===cName):null;
      rows.push({full_name:name,display_name:g(r,'display_name')||null,mobile:mob||null,email:email||null,suburb:g(r,'suburb')||null,postcode:g(r,'postcode')||null,notes:g(r,'notes')||null,_centre:c?c.id:null}); });
    IMP={rows,dup,bad};
    el('im_prev').innerHTML=`<div class="note" style="margin-bottom:10px"><b>${rows.length}</b> new donor${rows.length===1?'':'s'} to import · ${dup.length} already on file (skipped)${bad.length?` · ${bad.length} row${bad.length>1?'s':''} without a name (skipped)`:''}</div>
      <div class="twrap" style="max-height:280px;overflow:auto"><table><thead><tr><th>Name</th><th>Shown as</th><th>Mobile</th><th>Email</th><th>Suburb</th><th>Centre</th></tr></thead><tbody>
      ${rows.slice(0,50).map(r=>`<tr><td>${esc(r.full_name)}</td><td>${esc(r.display_name)}</td><td>${esc(r.mobile)}</td><td>${esc(r.email)}</td><td>${esc([r.suburb,r.postcode].filter(Boolean).join(' '))}</td><td>${r._centre?esc(centreName(r._centre)):'<span class="muted">default</span>'}</td></tr>`).join('')}
      </tbody></table></div>${rows.length>50?`<div class="muted" style="font-size:12px;margin-top:4px">Showing the first 50.</div>`:''}`;
    el('im_go').disabled=!rows.length;
  }catch(e){ el('im_prev').innerHTML=`<div class="err" style="color:#B42318">${esc(e.message||e)}</div>`; el('im_go').disabled=true; }
}
async function impGo(){
  if(!IMP||!IMP.rows.length) return; const b=el('im_go'); b.disabled=true;
  const def=+el('im_c').value, ok=new Set(funcCentres('accounts').map(c=>c.id));
  const recs=IMP.rows.map(({_centre,...r})=>({...r,home_centre_id:_centre&&ok.has(_centre)?_centre:def}));
  for(let i=0;i<recs.length;i+=200){ b.textContent=`Importing ${Math.min(i+200,recs.length)} / ${recs.length}…`;
    const {error}=await sb.from('zs_donors').insert(recs.slice(i,i+200)); if(error){toast(error.message);b.disabled=false;b.textContent='Import';return;} }
  await reloadZholi(); closeModal(); ZD.status='file'; renderView(); toast(`${recs.length} donors imported`,'ok');
}


