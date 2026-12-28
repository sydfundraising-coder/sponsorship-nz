/* Sponsorship Reporting Portal — js/core.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* ============================================================
   CONFIG — set in config.js (New Zealand portal)
   ============================================================ */
const SUPABASE_URL = window.PORTAL.SUPABASE_URL;
const SUPABASE_ANON_KEY = window.PORTAL.SUPABASE_ANON_KEY;

/* a password-reset link lands here with #…type=recovery — note it before supabase-js reads and clears the address */
let PW_MODE = /type=recovery/.test(location.hash) ? 'recovery' : null;
/* a login email from the portal lands here with #invite=<token>&e=<email>; the token is only used when they save a password */
const INVITE = (()=>{ const m=/[#&]invite=([^&]+)/.exec(location.hash||''); if(!m) return null; const e=/[#&]e=([^&]+)/.exec(location.hash);
  const v={token:decodeURIComponent(m[1]),email:e?decodeURIComponent(e[1]):''}; history.replaceState(null,'',location.pathname+location.search); return v; })();
if(INVITE) PW_MODE='invite';
const AUTH_ERR = /error_description=([^&]+)/.exec(location.hash||'');
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const FN = SUPABASE_URL + "/functions/v1";   // edge functions (Canva, email)
const CANVA_BRAND_TEMPLATE_ID = "EAHZ7mFbero";   // Canva Brand Template for sponsor banners

/* ---------------- global state ---------------- */
const S = { me:null, role:'user', profile:null, centres:[], userCentres:[], funcs:[], sponsors:[], artworks:[], charts:[],
  zsSabhas:[], zsCommits:[], zsFin:{}, zsDonors:{}, zsHist:[], dikDonors:[], dikPledges:[], dikDeliv:[], emails:[] };
const PROG = { calendar:'Calendar', kids_diwali:'Kids Diwali', kids_carnival:'Kids Sanskar Carnival', light_show:'Diwali Light and Sound Show' };
const PROGS = Object.keys(PROG);
const TIER_PROGS = ['kids_diwali','kids_carnival','light_show'];
const TIERS = ['Diamond','Platinum','Gold','Silver'];
/* ---- roles: each is held for one centre or all centres; a person's roles add together ----
   caps  = what the database lets the role do (see 32_roles.sql)
   pages = what the role sees in the menu. Super admin sees everything.                       */
const ES_ALL=['dashboard','sponsors','sponsor-list','artwork','reports'], ZS_ALL=['zs-sabhas','zs-donors','zs-slides','zs-rts','zs-reports'],
      DIK_ALL=['dik-donors','dik-schedule','dik-reports'], PROJ_ALL=['tencents','shbh'];
const ROLES = {
  nat_accounts:{label:'National Accounts Team', caps:['accounts'], allOnly:true, help:'All centres: Event Sponsorship, Jholi Seva (not Donors), Projects, Reports and the Home dashboard.',
    pages:['overview',...ES_ALL.filter(p=>p!=='sponsor-list'),...ZS_ALL.filter(p=>p!=='zs-donors'),...PROJ_ALL,'rts-log']},
  acc_admin:{label:'Local Accounts Admin', caps:['accounts'], help:'Donors, Event Sponsorship (Sponsorships, Reports), Jholi Seva, Projects, Emails, Reports and the Home dashboard.',
    pages:['overview','donors','dashboard','sponsors','sponsor-list','reports',...ZS_ALL,...PROJ_ALL,'invites','rts-log']},
  coordinator:{label:'Mandir Coordinator', caps:['viewer'], help:'View only: Reports (Event Sponsorship, Jholi Seva, Donation in Kind), Projects and the Home dashboard. Can change a sabha’s date or type.',
    pages:['overview','reports','zs-reports','dik-reports','zs-sabhas',...PROJ_ALL]},
  acc_lead:{label:'Local Accounts Lead', caps:['accounts'], help:'Donors, Jholi Seva (Sabhas & sponsors, Payment allocation, Sabha slides), Event reports, and Emails.',
    pages:['donors','zs-donors','dashboard','reports','zs-sabhas','zs-slides','zs-rts','invites']},
  para_lead:{label:'Parasabha Lead', caps:['accounts'], para:true, help:'Jholi Seva for their Parasabha only: sponsors and amounts, payments, invitations and reminders, and sabha slides.',
    pages:['zs-sabhas','zs-slides','zs-rts','invites']},
  network:{label:'Network Admin', caps:['network'], help:'Jholi Seva Sabhas & sponsors (names, no amounts), Emails and the Home dashboard.',
    pages:['overview','zs-sabhas','invites']},
  sponsorship:{label:'Sponsorship Lead', caps:['sponsorship'], help:'Event Sponsorship (Sponsorships, Banners incl. Canva designs and proof emails, Sponsor directory), Donation in Kind, Emails, Reports and the Home dashboard.',
    pages:['overview',...ES_ALL,...DIK_ALL,'invites']},
  tc_lead:{label:'10 Cents Lead', caps:['proj_tc'], help:'The 10 Cents project only: members, sign-up link, WhatsApp reminders and thank-yous.',
    pages:['tencents']},
  sh_lead:{label:'Small Hands Big Hearts Lead', caps:['proj_sh'], help:'The Small Hands Big Hearts project only: children, sign-up link, reminder and thank-you emails.',
    pages:['shbh']},
  graphic:{label:'Graphic Designer', caps:['graphic'], help:'Event Sponsorship banners only, including artwork proof emails.',
    pages:['artwork']},
  accounts:{label:'Accounts (old access)', caps:['accounts'], legacy:true, help:'The access used before roles were introduced. Change this person to one of the roles above.',
    pages:['overview',...ES_ALL,...ZS_ALL,...DIK_ALL,...PROJ_ALL,'invites']},
};
const ROLE_KEYS = ['nat_accounts','acc_admin','coordinator','acc_lead','para_lead','network','sponsorship','graphic','tc_lead','sh_lead'];
const FUNCS = Object.fromEntries(Object.entries(ROLES).map(([k,v])=>[k,v.label]));
/* the menu item the person may open (Home is for everyone) */
/* ---- module switches (Admin → Modules). Each module is On, Reports only (pages hidden, reports kept) or Off ---- */
const MODULES=[
  {k:'jholi',    label:'Jholi Seva',            note:'Sabhas & sponsors, donor links, Jholi donors, sabha slides, counter sevā, reminders', files:['jholi-sabhas','jholi-donors','jholi-reports','jholi-reminders','jholi-counter','jholi-import'],
   pages:['zs-sabhas','zs-links','zs-donors','zs-slides'], reports:['zs-reports']},
  {k:'rts',      label:'Payment allocation (NZ system)', note:'NZ system receipts, NZ system log and NZ system Maintenance — needs Jholi Seva', files:['rts','nz-sync'], pages:['zs-rts','rts-log','nz-sync','rts-maint'], reports:[]},
  {k:'events',   label:'Event Sponsorship',     note:'Sponsorships and sponsor directory', files:['events'], pages:['sponsors','sponsor-list'], reports:['dashboard','reports']},
  {k:'banners',  label:'Banners (Canva)',       note:'Sponsor banners and artwork — needs Event Sponsorship on', files:['banners'], pages:['artwork'], reports:[]},
  {k:'dik',      label:'Donation in Kind',      note:'In-kind donors, pledges, pickups and deliveries', files:['dik'], pages:['dik-donors','dik-schedule'], reports:['dik-reports']},
  {k:'projects', label:'Projects',              note:'10 Cents, Small Hands Big Hearts and inspiring prasangs', files:['projects'], pages:['tencents','tc-prasangs','shbh'], reports:['proj-reports']}];
const MOD_STATES={on:'On',reports:'Reports only',off:'Off'};
const ROUTE_MOD={}; MODULES.forEach(m=>{ m.pages.forEach(p=>ROUTE_MOD[p]=[m.k,false]); m.reports.forEach(p=>ROUTE_MOD[p]=[m.k,true]); });
function modState(k){ const M=window.MODSET||{}; if(k==='rts'&&modState('jholi')==='off') return 'off'; if(k==='banners'&&modState('events')!=='on') return 'off';
  const s=M[k]; return MOD_STATES[s]?s:'on'; }
const modUse = k => modState(k)==='on';           // pages, adding and changing
const modSee = k => modState(k)!=='off';          // data and reports
function modBlocks(id){ const m=ROUTE_MOD[id]; if(!m) return false; const s=modState(m[0]); return s==='off'||(s==='reports'&&!m[1]); }
function canPage(id,anyMod){
  if(id==='home') return true;
  if(!anyMod&&modBlocks(id)) return false;                  // switched off in Admin → Modules (applies to everyone)
  if(id==='modules') return S.role==='super_admin';
  if(S.role==='super_admin'||S.role==='national_admin') return true;
  if(id==='rts-maint') return (S.roles||[]).some(r=>r.func==='nat_accounts');
  if(id==='nz-sync'||id==='rts-log') return S.role==='super_admin'||(S.roles||[]).some(r=>['nat_accounts','acc_admin'].includes(r.func));
  if(id==='proj-reports') return canPage('tencents',true)||canPage('shbh',true);
  if(id==='tc-prasangs') return canPage('tencents',anyMod);
  if(id==='zs-links') return canPage('zs-sabhas',anyMod);
  if(id==='donors') return (S.roles||[]).some(r=>(ROLES[r.func]?.pages||[]).includes('donors'));   // Donors: super admin and Local Accounts Admin
  if(!(S.roles||[]).length && S.userCentres.length && [...ES_ALL,...DIK_ALL,'invites','overview'].includes(id)) return true;   // old centre access, only for people not yet given a role
  return (S.roles||[]).some(r=>(ROLES[r.func]?.pages||[]).includes(id));
}
const modOK = name => (MODS.find(m=>m.name===name)?.pages||[]).some(p=>canPage(p,true));   // role check only — the module switch is applied by spAccess / zsAccess / dikAccess / projAccess
const DIK_CATS = ['Grocery','Fruits & Veg','Dairy','Disposables','Consumables','Monetary Donation'];
/* Commonly used items we ask donors for (from "Commonly used Items.xlsx"). Anything else is entered as Other. */
const DIK_ITEMS = [["Cooking Oil", "Sunflower Oil", "Grocery"], ["Rice", "Basmati", "Grocery"], ["Wheat Flour", "Rotli Atta", "Grocery"], ["Salt", "", "Grocery"], ["Yogurt", "", "Dairy"], ["Paneer", "", "Dairy"], ["Chhole", "", "Grocery"], ["Desi Chana", "", "Grocery"], ["Sugar", "White", "Grocery"], ["Besan", "Fine, Coarse", "Grocery"], ["Tuver Dal", "Without Moya", "Grocery"], ["Moong Dal", "", "Grocery"], ["Chilli Powder", "", "Grocery"], ["Turmeric Powder", "", "Grocery"], ["Coriander Cumin Powder", "", "Grocery"], ["Moong", "Whole Moong Beans", "Grocery"], ["Rajma", "", "Grocery"], ["Mustard Seeds", "", "Grocery"], ["Cumin Seeds", "", "Grocery"], ["Ghee", "", "Dairy"], ["Kesar", "", "Grocery"], ["Cardamom", "", "Grocery"], ["Poha", "", "Grocery"], ["Mamra", "", "Grocery"], ["Kashmiri Chilli Powder", "", "Grocery"], ["Jaggery", "White", "Grocery"], ["Tea", "Vagh Bakri / Taj", "Grocery"], ["8 Compartment Plates", "Sugar Cane", "Disposables"], ["6 Compartment Plates", "Sugar Cane", "Disposables"], ["3 Compartment Plates", "Sugar Cane", "Disposables"], ["9inch Disposable Plate", "Sugar Cane", "Disposables"], ["7inch Disposable Plate", "Sugar Cane", "Disposables"], ["Disposable Spoons", "Wood or Sugar Cane", "Disposables"], ["4oz Plain Single Wall Cup", "Paper", "Disposables"], ["6oz Plain Single Wall Cup", "Paper", "Disposables"], ["8oz Plain Single Wall Cup", "Paper", "Disposables"], ["Dishwashing Liquid", "", "Consumables"], ["Food Grade Floor Cleaner", "", "Consumables"], ["Cling Wrap", "", "Consumables"], ["Aluminium Foil", "", "Consumables"]].map(([name,variant,cat])=>({name,variant,cat,label:name+(variant?' ('+variant+')':'')}));
const DIK_ITEM = Object.fromEntries(DIK_ITEMS.map(x=>[x.label.toLowerCase(),x]));
const dikItemOf = item => DIK_ITEM[String(item||'').trim().toLowerCase()];
const DIK_MON = 'Monetary Donation';
const DIK_OLD = {Groceries:'Grocery',Vegetables:'Fruits & Veg',Fruits:'Fruits & Veg',Other:'Consumables'};
const dikCat = c => DIK_OLD[c]||c||'';
const FREQ = { one_off:'One-off', weekly:'Weekly', fortnightly:'Fortnightly', monthly:'Monthly', event:'For an event' };
/* shown at the bottom of the portal — bump on every release */
const APP_VERSION='NZ v1.0', APP_DATE = '28 Dec 2026';
document.addEventListener('DOMContentLoaded',()=>{ const t=`Sponsorship Reporting Portal ${APP_VERSION} · ${APP_DATE}`; ['appVer','appVer2','appVer3'].forEach(i=>{ const e=document.getElementById(i); if(e) e.textContent=t; }); });
const PAY_METHODS = ['RTS - Manual','RTS Upload'];
const PAY_OPTS = [['RTS - Manual','Manual']];   // recording a payment by hand is always Manual; RTS Upload is set by the NZ system link
const STATE_ORDER = ['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'];
const PAY_MANUAL = 'RTS - Manual';
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmtMoney = n => '$'+Math.round(n||0).toLocaleString();
const fmtMoney2 = n => '$'+Number(n||0).toLocaleString('en-NZ',{maximumFractionDigits:2});
const esc = s => (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const el = id => document.getElementById(id);
const sum = (a,f) => a.reduce((s,x)=>s+(+f(x)||0),0);
const todayISO = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const addDays = (iso,n) => { const d=new Date(iso+'T00:00:00'); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const fmtDate = d => d ? new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('en-NZ',{weekday:'short',day:'numeric',month:'short',year:'numeric'}) : '—';
const fmtDateS = d => d ? new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('en-NZ',{day:'numeric',month:'short'}) : '—';
const THIS_YEAR = new Date().getFullYear();
const pct=(a,b)=> b? Math.round(a/b*100)+'%':'—';
function delta(cur,prev){ if(!prev) return '<span class="muted">no prior data</span>'; const d=Math.round((cur-prev)/prev*100); return `<span class="${d>=0?'up':'down'}">${d>=0?'▲':'▼'} ${Math.abs(d)}%</span> vs prior year`; }
function toast(m,type){
  if(!type) type=/error|fail|denied|violat|not allowed|required|cannot|can only|invalid|expired|enter |choose |tick |pick |add an /i.test(m)?'err':'';
  document.querySelectorAll('.toast').forEach(x=>x.remove());
  const t=document.createElement('div');t.className='toast '+type;t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),type==='err'?5000:3200);}
function dl(name,text,type){const isCsv=!type||/csv/.test(type)||/\.csv$/i.test(name);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([isCsv?'\ufeff'+text:text],{type:isCsv?'text/csv;charset=utf-8':type}));a.download=name;a.click();}
/* Select all / Deselect all for any list of checkboxes sharing a class. after = function name to call afterwards. */
function selBar(cls,after,scope){ return `<div class="selbar" data-cls="${cls}"><button type="button" class="linkish" onclick="selAll('${cls}',true,'${after||''}')">Select all</button><span class="dot">·</span><button type="button" class="linkish" onclick="selAll('${cls}',false,'${after||''}')">Deselect all</button><span class="muted" id="sc_${cls}"></span></div>`; }
function selAll(cls,on,after){ document.querySelectorAll('input.'+cls+':not(:disabled)').forEach(c=>{c.checked=on;}); if(after&&typeof window[after]==='function') window[after](); selCount(cls); }
function selCount(cls){ const o=el('sc_'+cls); if(!o) return; const all=document.querySelectorAll('input.'+cls), n=[...all].filter(c=>c.checked).length; o.textContent=`${n} of ${all.length} selected`; }
document.addEventListener('change',e=>{ const t=e.target; if(t&&t.type==='checkbox') t.classList.forEach(c=>{ if(el('sc_'+c)) selCount(c); }); });
function selCounts(){ document.querySelectorAll('.selbar').forEach(b=>selCount(b.dataset.cls)); }
function csv(rows){return rows.map(r=>r.map(x=>`"${String(x==null?'':x).replace(/"/g,'""')}"`).join(',')).join('\n');}
function opts(list,cur,blank){return (blank!=null?`<option value="">${blank}</option>`:'')+list.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(cur??'')?'selected':''}>${esc(l)}</option>`;}).join('');}

/* ---------------- auth ---------------- */
function configured(){ return !SUPABASE_URL.includes('YOUR-PROJECT') && !SUPABASE_ANON_KEY.includes('YOUR-ANON'); }
async function signInPassword(){
  if(!configured()){toast('App not set up yet: add the Supabase URL and anon key in config.js, then redeploy.');return;}
  const email=(el('loginEmail').value||'').trim();
  const password=el('loginPass').value||'';
  if(!email||!password){toast('Enter your email and password');return;}
  const {error}=await sb.auth.signInWithPassword({email,password});
  if(error){toast(error.message);return;}
}
async function forgotPass(){
  if(!configured()){toast('App not set up yet: add the Supabase URL and anon key in config.js, then redeploy.');return;}
  const email=(el('loginEmail').value||'').trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){toast('Enter your email above, then click Forgot password');el('loginEmail').focus();return;}
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:portalBase()});
  if(error){toast(error.message);return;}
  el('loginSentMsg').innerHTML=`If <b>${esc(email)}</b> has a login, a link to reset your password is on its way. Open it on this device. The link works once and expires after an hour.`;
  el('loginForm').classList.add('hidden'); el('loginSent').classList.remove('hidden');
}
function backToLogin(){ ['loginSent','reqForm'].forEach(i=>el(i)&&el(i).classList.add('hidden')); el('loginForm').classList.remove('hidden'); }
/* "Request access" on the sign-in page (v12.6): only records the request; the Super Admin approves it */
let REQ_DATA=null;
async function showReqForm(){
  el('loginForm').classList.add('hidden'); el('reqForm').classList.remove('hidden');
  const em=(el('loginEmail').value||'').trim(); if(em&&!el('rq_e').value) el('rq_e').value=em;
  if(!REQ_DATA){ const {data,error}=await sb.rpc('public_access_choices'); if(error){toast('Could not load the mandir list — please try again');return;}
    REQ_DATA={c:data?.centres||[], m:data?.mandals||[]};
    el('rq_c').innerHTML='<option value="">Choose…</option>'+REQ_DATA.c.map(x=>`<option value="${x.id}">${esc(x.name)}${x.country==='NZ'?' (NZ)':''}</option>`).join(''); }
  setTimeout(()=>el('rq_n').focus(),50);
}
function reqMandals(){
  const c=+el('rq_c').value, para=el('rq_h').value==='parasabha', ms=(REQ_DATA?.m||[]).filter(m=>m.centre_id===c);
  el('rq_pbox').classList.toggle('hidden',!(para&&ms.length));
  el('rq_p').innerHTML='<option value="">Choose…</option>'+ms.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('');
}
async function sendReq(){
  const v=i=>(el(i).value||'').trim();
  if(v('rq_n').length<2){toast('Enter your full name');return;}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('rq_e'))){toast('Enter a valid email');return;}
  if(!v('rq_c')){toast('Choose your mandir');return;}
  if(!v('rq_h')){toast('Choose what you will help with');return;}
  const {data,error}=await sb.rpc('request_portal_access',{p_name:v('rq_n'),p_email:v('rq_e'),p_mobile:v('rq_m'),p_centre:+v('rq_c'),p_mandal:v('rq_p')||null,p_helps:v('rq_h'),p_note:v('rq_note')});
  if(error){toast(error.message);return;}
  el('loginSentMsg').innerHTML = data&&data.already==='login' ? `<b>${esc(v('rq_e'))}</b> already has a login. Use <b>Forgot password?</b> on the sign-in page to set a new password.`
    : data&&data.already==='pending' ? `We already have your request. You’ll get an email at <b>${esc(v('rq_e'))}</b> once it’s approved.`
    : `Thank you, ${esc(v('rq_n').split(' ')[0])}. Your request has been sent. Once it’s approved you’ll get an email at <b>${esc(v('rq_e'))}</b> with a link to choose your password.`;
  el('reqForm').classList.add('hidden'); el('loginSent').classList.remove('hidden');
}
function showPwForm(){
  el('app').classList.add('hidden'); el('login').classList.remove('hidden');
  ['loginForm','loginSent'].forEach(i=>el(i).classList.add('hidden')); el('pwForm').classList.remove('hidden');
  const welcome=/[?&]welcome=1/.test(location.search);
  el('pwTitle').textContent = welcome ? 'Welcome — choose your password' : (PW_MODE==='recovery'||PW_MODE==='invite') ? 'Set a new password' : 'Choose your password';
  el('pwSub').textContent = welcome ? 'You’ll use this with your email address to sign in to the portal.' : (PW_MODE==='recovery'||PW_MODE==='invite') ? 'Enter a new password for your account.' : 'You signed in with a temporary password. Choose your own to continue.';
  ['reqForm'].forEach(i=>el(i)&&el(i).classList.add('hidden'));
  setTimeout(()=>el('pw1').focus(),50);
}
async function savePw(){
  const a=el('pw1').value, b=el('pw2').value;
  if(a.length<8){toast('Use at least 8 characters');return;}
  if(a!==b){toast('The two passwords don’t match');return;}
  if(PW_MODE==='invite'&&INVITE){
    const cur=(await sb.auth.getSession()).data.session;
    if(!cur||String(cur.user?.email||'').toLowerCase()!==INVITE.email.toLowerCase()){
      if(cur) await sb.auth.signOut({scope:'local'});
      const {data:vd,error:ve}=await sb.auth.verifyOtp({token_hash:INVITE.token,type:'recovery'});
      if(ve||!vd?.session){ toast('This link has expired or was already used. Enter your email on the sign-in page and click “Forgot password?” to get a new one.'); PW_MODE=null; el('pwForm').classList.add('hidden'); el('loginForm').classList.remove('hidden'); if(INVITE.email) el('loginEmail').value=INVITE.email; return; }
    }
  } else if(!(await sb.auth.getSession()).data.session){
    toast('This link has expired or was already used. Click “Forgot password?” to get a new one.'); PW_MODE=null; el('pwForm').classList.add('hidden'); el('loginForm').classList.remove('hidden'); return;
  }
  const {error}=await sb.auth.updateUser({password:a,data:{must_change_password:false}});
  if(error){toast(/different from the old/i.test(error.message)?'Choose a password different from the temporary one':error.message);return;}
  PW_MODE=null; el('pw1').value=el('pw2').value=''; el('pwForm').classList.add('hidden'); el('loginForm').classList.remove('hidden');
  history.replaceState(null,'',location.pathname+location.search.replace(/[?&]welcome=1/,'').replace(/^&/,'?'));
  toast('Password saved'); BOOTED=false; boot();
}
async function signOut(){ await sb.auth.signOut(); location.reload(); }

/* =======================================================================
   ACCESS — global role + functions per centre
   Lead = function for chosen centres · Admin = function for all centres
   (the database enforces all of this; the screens just follow it)
   ======================================================================= */
const unscoped = ()=> S.role==='national_admin'||S.role==='super_admin';
const isSuper  = ()=> S.role==='super_admin';
function hasFunc(f,cid){ return unscoped() || S.funcs.some(x=>x.func===f && (x.centre_id==null || x.centre_id===cid)); }
function hasFuncAny(f){ return unscoped() || S.funcs.some(x=>x.func===f); }
function funcCentres(fs){ fs=[].concat(fs); return S.centres.filter(c=>fs.some(f=>hasFunc(f,c.id))); }
function spFull(cid){ return hasFunc('sponsorship',cid) || S.userCentres.some(u=>u.centre_id===cid); }
function visibleCentres(){ return S.centres.filter(c=>spFull(c.id)||hasFunc('accounts',c.id)||hasFunc('graphic',c.id)||hasFunc('viewer',c.id)); }
function myCentreIds(){ return visibleCentres().map(c=>c.id); }
const centreName = id => (S.centres.find(c=>c.id===id)||{}).name || '—';
const centreCode = id => (S.centres.find(c=>c.id===id)||{}).code || '';
const activeOnly = list => list.filter(c=>c.active!==false);
const spAccess  = ()=> modSee('events')&&visibleCentres().length>0;
const spFullAny = ()=> modUse('events')&&S.centres.some(c=>spFull(c.id));
const zsAccess  = ()=> modSee('jholi')&&funcCentres(['network','accounts','viewer']).length>0;
const zsRepCentres = () => modSee('jholi')?activeOnly(funcCentres(['accounts','viewer'])):[];
/* Jholi reports never mix currencies: someone with Australian and NZ centres picks a country */
const zsRepC = () => { const all=zsRepCentres(), AC=[...new Set(all.map(c=>c.country||'NZ'))];
  if(!ZR.country||!AC.includes(ZR.country)) ZR.country=AC[0]||'NZ';
  return all.filter(c=>(c.country||'NZ')===ZR.country); };   // centres whose Jholi reports (with amounts) can be read
const zsAccAny  = ()=> modUse('jholi')&&funcCentres('accounts').length>0;
const dikAccess = ()=> modSee('dik')&&funcCentres(['sponsorship','accounts','viewer']).length>0;
/* projects: Accounts roles edit both; the Coordinator views both; a project lead works on their own project */
const PROJ_CAP = {tencents:'proj_tc', shbh:'proj_sh'};
/* 10 Cents and Small Hands Big Hearts run in Australia only */
const projCentres = k => activeOnly(funcCentres(k?['accounts','viewer',PROJ_CAP[k]]:['accounts','viewer','proj_tc','proj_sh'])).filter(c=>c.country!=='NZ');
const projCanEdit = (cid,k) => centreRec(cid).country!=='NZ' && (hasFunc('accounts',cid) || (!!k && hasFunc(PROJ_CAP[k],cid)));
const projAccess = () => modSee('projects')&&projCentres().length>0;
const ZS_NET_KINDS=['zs_invite','zs_jholi_invite','zs_renew'];   // Jholi emails a Network Admin may send
function canSendClient(module,kind,cid){
  if(module==='sponsorship') return spFull(cid) || (hasFunc('accounts',cid)&&['payment_reminder','thank_you','custom'].includes(kind)) || (hasFunc('graphic',cid)&&['artwork_request','artwork_proof','custom'].includes(kind));
  if(module==='zholi') return hasFunc('accounts',cid) || (hasFunc('network',cid)&&ZS_NET_KINDS.includes(kind));
  if(module==='dik') return hasFunc('sponsorship',cid);
  if(module==='tencents'||module==='shbh') return projCanEdit(cid,module);
  return false;
}
function roleLabel(){
  if(S.role==='super_admin') return 'Super admin'; if(S.role==='national_admin') return 'National admin';
  const parts=Object.keys(ROLES).map(f=>{const rows=(S.roles||[]).filter(x=>x.func===f); if(!rows.length)return null;
    return ROLES[f].label+(ROLES[f].allOnly||rows.some(r=>r.centre_id==null)?'':' · '+rows.map(r=>centreName(r.centre_id)).join(', '));}).filter(Boolean);
  if(S.userCentres.length && !parts.length) parts.push('Sponsorship Lead');
  return parts.join(' · ') || 'No access assigned yet';
}

/* ---------------- data loading ---------------- */
/* big tables (donors, receipts): page by id instead of offset — each page costs the same, so 20,000+ rows load in seconds */
async function fetchKeyset(make, key='id'){
  let out=[], last=null;
  for(;;){
    let q=make().order(key).limit(1000); if(last!=null) q=q.gt(key,last);
    const {data,error}=await q;
    if(error){ console.warn(error.message); return {data:out.length?out:null,error}; }
    out=out.concat(data||[]);
    if(!data||data.length<1000) break;
    last=data[data.length-1][key];
  }
  return {data:out};
}
async function fetchAll(make){
  let out=[], from=0;
  for(;;){
    const {data,error}=await make().range(from,from+999);
    if(error){ console.warn(error.message); break; }
    out=out.concat(data||[]);
    if(!data || data.length<1000) break;
    from+=1000;
  }
  return out;
}
const minYear = THIS_YEAR-3;
async function loadAll(){
  const {data:{user}} = await sb.auth.getUser();
  S.me = user;
  const [prof, cen, uc, uf] = await Promise.all([
    sb.from('profiles').select('*').eq('id',user.id).single(),
    sb.from('centres').select('*').order('name'),
    sb.from('user_centres').select('*').eq('user_id',user.id),
    sb.from('user_functions').select('*').eq('user_id',user.id),
  ]);
  S.profile = prof.data; S.role = prof.data?.role || 'user';
  S.centres = cen.data||[];
  S.userCentres = uc.data||[];
  S.roles = uf.data||[];
  S.funcs = S.roles.flatMap(r=>(ROLES[r.func]?.caps||[r.func]).map(c=>({...r,func:c,role:r.func})));
  el('meName').textContent = prof.data?.full_name || user.email;
  el('meRole').textContent = roleLabel();
  await Promise.all([
    spAccess()  ? Promise.all([reloadSponsors(), reloadArtworks()]) : null,
    zsAccess()  ? reloadZholi() : null,
    dikAccess() ? reloadDik() : null,
    projAccess() ? reloadProj() : null,
    reloadEmails(),
    reloadTemplates(),
  ]);
  LAST_LOAD=Date.now();
}
let LAST_LOAD=0;
async function reloadTemplates(){ const {data}=await sb.from('email_templates').select('*'); S.templates=data||[]; }
async function reloadSponsors(){ S.sponsors = await fetchAll(()=>sb.from('sponsors').select('*').order('business_name').order('id')); }
async function reloadArtworks(){ S.artworks = await fetchAll(()=>sb.from('artworks').select('*').order('id')); }
async function reloadZholi(){
  const [sab,com,fin,don,hist,man]=await Promise.all([
    fetchAll(()=>sb.from('zs_sabhas').select('*').gte('year',minYear).order('sabha_date').order('id')),
    fetchAll(()=>sb.from('zs_commitments').select('*').gte('year',minYear).order('created_at').order('id')),
    zsRepCentres().length?fetchAll(()=>sb.from('zs_finance').select('*').order('commitment_id')):[],
    fetchKeyset(()=>sb.from('zs_donors').select('*')).then(r=>(r.data||[]).sort((a,b)=>String(a.full_name||'').localeCompare(String(b.full_name||''))||String(a.id).localeCompare(String(b.id)))),
    zsRepCentres().length?fetchAll(()=>sb.from('zs_history').select('*').order('year').order('centre_id')):[],
    sb.from('zs_mandals').select('*').order('name').then(r=>r.data||[]),
  ]);
  S.zsMandals={}; man.forEach(m=>S.zsMandals[m.id]=m);
  S.zsSabhas=sab; S.zsCommits=com; S.zsFin={}; fin.forEach(f=>S.zsFin[f.commitment_id]=f);
  S.zsDonors={}; S.zsMerged={}; don.forEach(d=>{ if(d.merged_into) S.zsMerged[d.id]=d; else S.zsDonors[d.id]=d; }); S.zsHist=hist;
}
async function reloadProj(){ S.proj=await fetchAll(()=>sb.from('proj_members').select('*').order('created_at').order('id')); }
async function reloadDik(){
  const [d,p,v]=await Promise.all([
    fetchAll(()=>sb.from('dik_donors').select('*').order('business_name').order('id')),
    fetchAll(()=>sb.from('dik_pledges').select('*').order('created_at').order('id')),
    fetchAll(()=>sb.from('dik_deliveries').select('*').order('scheduled_date').order('id')),
  ]);
  S.dikDonors=d; S.dikPledges=p; S.dikDeliv=v;
}
async function reloadEmails(){
  const q=cols=>()=>sb.from('email_log').select(cols).gte('sent_at', (THIS_YEAR-2)+'-01-01').order('sent_at',{ascending:false}).order('id');
  const base='id,module,kind,record_id,centre_id,to_email,status,error,sent_at';
  const probe=await sb.from('email_log').select('opened_at').limit(1);
  S.emailsFull=!probe.error;
  const probe2=S.emailsFull?await sb.from('email_log').select('delivery_status').limit(1):{error:1};
  S.deliveryOn=!probe2.error;
  S.emails = await fetchAll(q(S.emailsFull?base+',to_name,subject,provider_id,sent_by_name,opened_at,last_open_at,open_count,delivered_at,bounced_at,complained_at'+(S.deliveryOn?',delivery_status,delivery_checked_at':''):base));
}
const artForSponsor = sid => S.artworks.find(a=>a.sponsor_id===sid);
const emailsFor = (module,rid,kind) => S.emails.filter(e=>e.module===module && e.record_id===rid && (!kind||e.kind===kind) && e.status==='sent');

/* ---------------- nav ---------------- */
/* Menu (option B): one item per job; screens that belong together open as tabs on one page */
const NAV=[
  {sec:'', items:[{id:'home', label:'Home', show:()=>true},
    {id:'donors', label:'Donors', routes:['donors','zs-donors','sponsor-list'], show:()=>canPage('donors')}]},
  {sec:'Jholi Seva', items:[
    {id:'zs',         label:'Sabhas & sponsors',  routes:['zs-sabhas','zs-links'], show:zsAccess},
    {id:'payments',   label:'Payment allocation', routes:['zs-rts','rts-log','nz-sync'], show:()=>modUse('rts')},
    {id:'zs-slides',  label:'Sabha slides',       show:zsAccAny}]},
  {sec:'Event Sponsorship', items:[
    {id:'sponsors',  label:'Sponsorships', show:spAccess},
    {id:'artwork',   label:'Banners',      show:spAccess},
    {id:'sponsor-list', label:'Sponsor directory', show:()=>spAccess()&&!canPage('donors')}]},
  {sec:'Donation in Kind', items:[
    {id:'dik', label:'Pledges and pickups', routes:['dik-donors','dik-schedule'], show:dikAccess}]},
  {sec:'Projects', items:[
    {id:'tencents', label:'10 Cents', routes:['tencents','tc-prasangs'], show:()=>projCentres('tencents').length>0},
    {id:'shbh',     label:'Small Hands Big Hearts', show:()=>projCentres('shbh').length>0}]},
  {sec:'Communicate and report', items:[
    {id:'invites', label:'Emails', show:()=>spFullAny()||hasFuncAny('sponsorship')||hasFuncAny('accounts')||hasFuncAny('network')},
    {id:'reports-all', label:'Reports', routes:['dashboard','reports','zs-reports','dik-reports','proj-reports'], show:()=>true}]},
  {sec:'Admin', items:[
    {id:'users',   label:'Users & Roles', show:isSuper},
    {id:'centres', label:'Centres',       show:isSuper},
    {id:'rts-maint', label:'NZ system Maintenance', show:()=>canPage('rts-maint')},
    {id:'modules', label:'Modules', show:isSuper}]},
];
/* tabs on a grouped page, and who may see each tab */
const TABS={
  donors:[['donors','All donors',()=>true],['zs-donors','Jholi Seva donors',zsAccess],['sponsor-list','Event sponsors',spAccess]],
  zs:[['zs-sabhas','Sabhas & sponsors',()=>true],['zs-links','Donor links',()=>true]],
  payments:[['zs-rts','Payment allocation',zsAccAny],['rts-log','Received from NZ system',()=>true],['nz-sync','Sent to NZ system',()=>true]],
  tencents:[['tencents','Members',()=>true],['tc-prasangs','Inspiring prasangs',()=>true]],
  dik:[['dik-donors','Donors and pledges',dikAccess],['dik-schedule','Pickups and deliveries',dikAccess]],
  'reports-all':[['dashboard','Event summary',spAccess],['reports','Event details',spAccess],['zs-reports','Jholi Seva',()=>zsRepCentres().length>0],['dik-reports','Donation in Kind',dikAccess],['proj-reports','Projects',()=>projCentres().length>0]]};
const tabsOf = id => (TABS[id]||[]).filter(([r,,sh])=>canPage(r)&&sh());
const itemRoutes = i => i.routes ? tabsOf(i.id).map(t=>t[0]) : [i.id];
const groupOf = r => navItems().find(i=>i.routes&&itemRoutes(i).includes(r));
const navItems = () => NAV.flatMap(s=>s.items).filter(i=>i.routes?(i.show()&&itemRoutes(i).length>0):(canPage(i.id)&&i.show()));
const ICO={home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',overview:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  'sponsor-list':'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2.2"/><path d="M5.5 16c.6-1.8 2-2.8 3.5-2.8s2.9 1 3.5 2.8M14 9h4M14 13h4"/>',
  sponsors:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.8.7 3 2.5 3.5 5.4"/>',
  artwork:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  reports:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 17v-3M12 17v-5M16 17v-2"/>',
  'zs-sabhas':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  zs:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'zs-slides':'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4M8 21h8M7 9h10M9 12.5h6"/>',
  'zs-donors':'<path d="M12 21s-7-4.4-9.3-9A5.3 5.3 0 0 1 12 6.6 5.3 5.3 0 0 1 21.3 12C19 16.6 12 21 12 21z"/>',
  'zs-rts':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  'zs-reports':'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 17v-3M12 17v-5M16 17v-2"/>',
  'dik-donors':'<path d="M3 7h18l-2 12H5z"/><path d="M8 7a4 4 0 0 1 8 0"/>',
  'dik-schedule':'<path d="M1 6h13v10H1zM14 10h4l3 3v3h-7"/><circle cx="5.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  'dik-reports':'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 17v-3M12 17v-5M16 17v-2"/>',
  invites:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  donors:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.8.7 3 2.5 3.5 5.4"/>',
  dik:'<path d="M3 7h18l-2 12H5z"/><path d="M8 7a4 4 0 0 1 8 0"/>',
  payments:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  'reports-all':'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  tencents:'<path d="M7 4h10v3H7z"/><path d="M6 7h12l-1 13H7z"/><path d="M10 11h4"/>',
  shbh:'<path d="M12 20s-6.5-4-8.4-8A4.6 4.6 0 0 1 12 7.4 4.6 4.6 0 0 1 20.4 12c-1.9 4-8.4 8-8.4 8z"/><path d="M9.5 12.5h5M12 10v5"/>',
  users:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  centres:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  modules:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/>',
  'rts-maint':'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>'};
const icon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICO[id]||''}</svg>`;
function renderNav(){
  let first=true;
  el('nav').innerHTML = NAV.map(s=>{const its=navItems().filter(i=>s.items.includes(i)); if(!its.length)return '';
    const head=s.sec?`<div class="sec${first?' first':''}">${s.sec}</div>`:''; first=false;
    return head+its.map(n=>`<a href="#${itemRoutes(n)[0]}" data-route="${n.id}" onclick="toggleNav(false)">${icon(n.id)}${n.label}</a>`).join('');}).join('');
  setActive();
  el('newwrap').classList.toggle('hidden',!newItems().length);
}
function toggleNav(on){ document.body.classList.toggle('navopen', on===undefined?!document.body.classList.contains('navopen'):on); }
function setActive(){ const r=route(), g=groupOf(r); document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('active',a.dataset.route===(g?g.id:r))); }
const OLD_ROUTES={overview:'home'};
const route = ()=> { let h=location.hash.replace('#','').split('&')[0]; h=OLD_ROUTES[h]||h; const ok=navItems().flatMap(itemRoutes); return ok.includes(h)?h:(ok[0]||''); };

/* ---------------- router ---------------- */
/* the page registry (VIEWS) is built in app.js, after every module has loaded */
/* mark tables wider than their box (see .twrap.hscroll and #hsbar) */
function markHScroll(){ document.querySelectorAll('.twrap').forEach(w=>{ const t=w.querySelector(':scope>table'); w.classList.toggle('hscroll',!!t&&getComputedStyle(t).display==='table'&&t.offsetWidth>w.clientWidth+4); }); }
/* the sideways scroll bar of a wide table whose own bottom is off screen is copied to the bottom of the screen */
let HSW=null;
function hsBar(){
  let bar=el('hsbar'); if(!bar){ bar=document.createElement('div'); bar.id='hsbar'; bar.innerHTML='<div></div>'; document.body.appendChild(bar);
    bar.addEventListener('scroll',()=>{ if(HSW&&Math.abs(HSW.scrollLeft-bar.scrollLeft)>1) HSW.scrollLeft=bar.scrollLeft; }); }
  const H=innerHeight, scope=el('scrim2')||el('scrim')||document;
  const w=[...scope.querySelectorAll('.twrap.hscroll')].find(x=>{const r=x.getBoundingClientRect(); return r.top<H-60&&r.bottom>H&&r.width>0;});
  if(HSW&&HSW!==w) HSW.removeEventListener('scroll',hsFromBox);
  HSW=w||null; if(!w){ bar.style.display='none'; return; }
  w.addEventListener('scroll',hsFromBox);
  const r=w.getBoundingClientRect(); bar.style.display='block'; bar.style.left=r.left+'px'; bar.style.width=r.width+'px';
  bar.firstChild.style.width=w.scrollWidth+'px'; if(Math.abs(bar.scrollLeft-w.scrollLeft)>1) bar.scrollLeft=w.scrollLeft;
}
function hsFromBox(){ const bar=el('hsbar'); if(bar&&HSW&&Math.abs(bar.scrollLeft-HSW.scrollLeft)>1) bar.scrollLeft=HSW.scrollLeft; }
let _hsq=0; const _hs=()=>{ if(_hsq) return; _hsq=requestAnimationFrame(()=>{ _hsq=0; markHScroll(); hsBar(); }); };
addEventListener('scroll',_hs,true);
new MutationObserver(ms=>{ if(ms.some(m=>m.type==='childList'||m.target.tagName==='TABLE')) _hs(); }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
addEventListener('resize',_hs);
function renderView(){
  destroyCharts(); setActive();
  const r=route(); const v=el('view');
  { const want=location.hash.replace('#','').split('&')[0]; if(want&&want!==r&&modBlocks(want)){ const m=MODULES.find(x=>x.k===ROUTE_MOD[want][0]);
    v.innerHTML=`<h1>${esc(m.label)} is switched off</h1><div class="card"><p style="margin:0">${modState(m.k)==='reports'?'Only its reports are available (Communicate and report → Reports).':'This section has been switched off by the Super Admin.'} Its information is kept and comes back when it is switched on again.</p>${isSuper()?`<p style="margin:12px 0 0"><a class="linkish" href="#modules">Admin → Modules</a></p>`:''}</div>`; return; } }
  if(!r){ v.innerHTML=`<h1>Welcome</h1><div class="pagesub">You're signed in, but no access has been assigned to you yet.</div>
    <div class="card">Please ask the super admin (${esc('fundraising@au.baps.org')}) to give you a role — for example <b>Accounts lead</b> or <b>Event Sponsorship lead</b> for your centre — then sign in again.</div>`; return; }
  const f=VIEWS[r]; if(!f){ modMissing(v,r); return; }
  try{ const out=f(v); if(out&&out.catch) out.catch(e=>pageFailed(v,r,e)); }catch(e){ pageFailed(v,r,e); }
}
function pageFailed(v,r,e){ console.error('Page '+r+' failed:',e);
  v.innerHTML=`<h1>Something went wrong on this page</h1><div class="card"><p style="margin-top:0">This page hit a problem, but the rest of the portal is working — you can use the menu as normal.</p>
    <div class="muted" style="font-size:13px;margin-bottom:12px">${esc(String(e&&e.message||e))}</div><button class="btn" onclick="location.reload()">Reload</button></div>`; }
function modMissing(v,r){ const f=VIEW_FILE[r]||'';
  v.innerHTML=`<h1>This section couldn’t load</h1><div class="card"><p style="margin-top:0">This part of the portal${f?` (<b>js/${esc(f)}.js</b>)`:''} didn’t load, so it can’t be shown right now. Everything else is working.</p>
    <div class="muted" style="font-size:13px;margin-bottom:12px">Reload to try again. If it keeps happening, the file may be missing or broken on the server.</div><button class="btn" onclick="location.reload()">Reload</button></div>`; }
const MODS=[{name:'Event Sponsorship',pages:['dashboard','sponsors','sponsor-list','artwork','reports']},
  {name:'Jholi Seva',pages:['zs-sabhas','zs-donors','zs-slides','zs-rts','zs-reports']},
  {name:'Donation in Kind',pages:['dik-donors','dik-schedule','dik-reports']},
  {name:'Projects',pages:['tencents','tc-prasangs','shbh']}];
function decorate(v,r){
  const h1=v.querySelector(':scope > h1'); if(!h1) return;
  const sub=h1.nextElementSibling&&h1.nextElementSibling.classList.contains('pagesub')?h1.nextElementSibling:null;
  const head=document.createElement('div'); head.className='phead'; h1.before(head); head.appendChild(h1); if(sub) head.appendChild(sub);
  const g=groupOf(r);
  if(g) h1.textContent=g.label==='Pledges and pickups'?'Donation in Kind':g.label;
  if(g){ const vis=tabsOf(g.id);
    if(vis.length>1){ const t=document.createElement('nav'); t.className='modtabs'; t.setAttribute('aria-label',g.label);
      t.innerHTML=vis.map(([id,l])=>`<a href="#${id}" class="${id===r?'on':''}">${l}</a>`).join(''); head.appendChild(t);} }
  // plain filter / action rows become a light toolbar instead of a boxed card
  v.querySelectorAll(':scope > .card').forEach(c=>{ if(!c.id&&!c.querySelector('h2,table,canvas')) c.classList.add('toolbar'); });
}
/* phones: every table (except the sabha list, which has its own layout) stacks into cards;
   each cell gets its column name as a label */
function stackTables(root){
  (root||document).querySelectorAll('table:not([data-st]):not(.sabtab)').forEach(t=>{
    const hs=[...t.querySelectorAll('thead th')].map(th=>th.textContent.trim()); t.dataset.st='1'; if(!hs.length) return;
    t.classList.add('mstack');
    t.querySelectorAll('tbody tr').forEach(tr=>{ let i=0; [...tr.children].forEach((td,j)=>{ const span=+td.getAttribute('colspan')||1;
      if(span>1) td.classList.add('mfull'); else if(j===0) td.classList.add('mtitle'); else if(hs[i]) td.dataset.l=hs[i];
      if(/^[—–-]?$/.test(td.textContent.trim())&&!td.querySelector('input,button,select')) td.classList.add('mempty'); i+=span; }); });
  });
}
new MutationObserver(()=>{ clearTimeout(window._stT); window._stT=setTimeout(()=>stackTables(),30); }).observe(document.documentElement,{childList:true,subtree:true});
function wrapViews(){
  Object.keys(VIEWS).forEach(k=>{ const f=VIEWS[k]; if(f._wrapped) return;
    const w=function(){ const out=f.apply(this,arguments); const done=()=>decorate(el('view'),k); if(out&&out.then) out.then(done); else done(); return out; };
    w._wrapped=true; VIEWS[k]=w; window[f.name]=w; });
}
function newItems(){
  const it=[];
  if(spFullAny()) it.push(['Event Sponsorship','Sponsor',"location.hash='#sponsors';setTimeout(()=>editSponsor(null),120)"]);
  if(zsAccAny()){ it.push(['Jholi Seva','Counter sevā (with payment)','zsCounter()']); it.push(['Jholi Seva','Jholi Seva donor','zsDonorEdit(null)']); it.push(['Jholi Seva','Load the year\'s sevā schedule','zsLoadModal()']); it.push(['Jholi Seva','Sabhā or sevā','zsSpecialModal()']); }
  if(modUse('dik')&&hasFuncAny('sponsorship')) it.push(['Donation in Kind','In-kind donor','dikDonorEdit(null)']);
  if(modUse('events')&&(spFullAny()||hasFuncAny('sponsorship'))) it.push(['Communications','Event invitation',"INVTAB='event';location.hash='#invites'"]);
  if(modUse('jholi')&&zsSendCentres().length) it.push(['Communications','Jholi donor invitation / reminder',"INVTAB='jholi';location.hash='#invites'"]);
  return it;
}
function toggleNew(e){
  e.stopPropagation(); const m=el('newmenu');
  if(!m.classList.contains('hidden')){ m.classList.add('hidden'); return; }
  let last=''; m.innerHTML=newItems().map(([g,l,fn])=>{const h=g!==last?`<div class="grp">${g}</div>`:''; last=g; return h+`<button role="menuitem" onclick="el('newmenu').classList.add('hidden');closeModal();${esc(fn)}">${l}</button>`;}).join('');
  m.classList.remove('hidden');
}
function destroyCharts(){ S.charts.forEach(c=>{try{c.destroy()}catch(e){}}); S.charts=[]; }
function barOpts(unit,legend,stacked){return {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:!!legend,position:'bottom'},tooltip:{callbacks:{label:c=>(c.dataset.label?c.dataset.label+': ':'')+(unit==='$'?fmtMoney(c.parsed.y):c.parsed.y)}}},
  scales:{x:{stacked:!!stacked,grid:{display:false}},y:{stacked:!!stacked,beginAtZero:true,ticks:{callback:v=>unit==='$'?'$'+(v>=1000?(v/1000)+'k':v):v}}}};}
function dnutOpts(unit){return {responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:c=>c.label+': '+(unit==='$'?fmtMoney(c.parsed):c.parsed)}}}};}
function mkChart(id,cfg){const c=el(id); if(!c)return; S.charts.push(new Chart(c,cfg));}
const PALETTE=['#4A2C55','#D9770F','#3E8E5E','#6E8FB5','#C9A24A','#8E5B9A','#8a8a86','#B5546B'];

/* =======================================================================
   ZHOLI SEVA — helpers
   ======================================================================= */
const zsDonor = id => S.zsDonors[id] || {};
/* The name(s) announced in the sabha for one sevā — only when the donor has given them (never guessed from another form) */
const zsAnnounce = c => c&&c.name_provided ? ((c.display_name||'').trim()||(zsDonor(c.donor_id).full_name||'').trim()) : '';
/* everyday label for a sponsor in lists: the announced name if given, otherwise the donor's own name */
const zsShowName = c => { const d=zsDonor(c.donor_id); return zsAnnounce(c)||d.full_name||'—'; };
const zsLive = c => c.status==='committed';
const zsFin = c => S.zsFin[c.id] || {amount:0,collected_amount:0};
const zsSabha = id => S.zsSabhas.find(s=>s.id===id) || {};
const zsCentres = () => activeOnly(funcCentres(['network','accounts','viewer']));
const zsYears = () => [...new Set([THIS_YEAR,THIS_YEAR+1,...S.zsSabhas.map(s=>s.year)])].sort((a,b)=>b-a);
function zsDefaultYear(){ const has=y=>S.zsSabhas.some(s=>s.year===y); if(new Date().getMonth()>=9&&has(THIS_YEAR+1)) return THIS_YEAR+1; return has(THIS_YEAR)?THIS_YEAR:(has(THIS_YEAR+1)?THIS_YEAR+1:THIS_YEAR); }
const centreRec = id => S.centres.find(c=>c.id===id) || {};
/* seva types, as on the Jholi Seva form */
const SEVA={mahotsav:'Mahotsav sabhā',utsav:'Utsav sabhā',ravi_sabha:'Ravi sabhā',tithi_sabha:'Tithi sabhā',tithi_thal:'Tithi thāl',thal_day:'Thākorji thāl',haar:'Thākorji hār',abhishek:'Abhishek',mahila_samaiya:'Mahilā samaiyā',mahapuja:'Mahāpujā',annual_thal:'Annual thāl',hindola:'Hindolā',special_sabha:'Special occasion sabhā',other:'Other sevā',adhoc:'Sabha Sponsorship ad-hoc amount'};
const SEVA_KEYS=Object.keys(SEVA).filter(k=>k!=='adhoc');
/* minimum sponsors a mandir sabhā should have, by mandir type — fewer than this and it's highlighted */
const ZS_MIN={mahotsav:{A:10,B:7,C:5}, sabha:{A:7,B:5,C:3}};
const ZS_SABHA_CATS=['mahotsav','utsav','ravi_sabha','tithi_sabha'];
function zsTarget(s){ if(!s||s.mandal_id||!ZS_SABHA_CATS.includes(s.category)) return 0;
  const t=String((S.centres.find(c=>c.id===s.centre_id)||{}).mandir_type||'').toUpperCase();
  return ZS_MIN[s.category==='mahotsav'?'mahotsav':'sabha'][t]||0; }
const zsShort = (s,n) => { const t=zsTarget(s); return t&&n<t ? t-n : 0; };
const shortPill = (s,n) => zsShort(s,n) ? ` <span class="pill p-short" title="Needs at least ${zsTarget(s)} sponsors">${n} of ${zsTarget(s)}</span>` : '';
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const centreDay = id => DAYS[(S.centres.find(c=>c.id===id)||{}).sabha_dow||0];
const DATE_MODES={fixed:'On a set date',tba:'Date to be announced',annual:'Whole year (no date)',pick:'Donor chooses the date'};
const zsFixed = s => !s.date_mode || s.date_mode==='fixed';
/* date field for a "donor picks the date" sevā; Thākorji hār is Sundays only, so it gets a list of Sundays */
function zsPickField(s,val,attrs){
  if(s.category!=='haar') return `<input type="date" value="${esc(val||'')}" ${attrs}>`;
  const o=[], d=new Date(s.year,0,1); while(d.getDay()!==0) d.setDate(d.getDate()+1);
  for(;d.getFullYear()===s.year;d.setDate(d.getDate()+7)){ const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    o.push(`<option value="${iso}" ${iso===val?'selected':''}>${fmtDateS(iso)}</option>`); }
  return `<select ${attrs}><option value="">Choose a Sunday…</option>${o.join('')}</select>`;
}
const zsWhenS = s => s.date_mode==='annual'?'Whole year':s.date_mode==='tba'?(s.mandal_id?'Mandal sevā':'Date TBA'):s.date_mode==='pick'?'Donor picks date':fmtDate(s.sabha_date);
const zsWhen = c => c.seva_date?fmtDate(c.seva_date):zsWhenS(zsSabha(c.sabha_id));
/* the date a commitment "happens" — used for upcoming, due and next-sabha */
const zsEff = c => { const s=zsSabha(c.sabha_id); return c.seva_date || (s.date_mode==='annual'?s.year+'-01-01':s.sabha_date) || ''; };
const zsDated = c => zsFixed(zsSabha(c.sabha_id)) || !!c.seva_date;
const sevaTag = s => `<span class="tag">${esc(SEVA[s.category]||'Sevā')}</span>`;
/* Testing mode banner — while donor emails are paused (Admin → Modules) every page says so */
async function emailPauseLoad(){ try{ const {data}=await sb.from('app_settings').select('value').eq('key','email_pause').maybeSingle(); S.emailPause=data?.value==='on'; }catch(_){ S.emailPause=false; } emailPauseBar(); }
function emailPauseBar(){
  let b=el('pauseBar'); if(!S.emailPause){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('div'); b.id='pauseBar'; b.style.cssText='background:#FCEBD7;color:#7A3E06;border:1px solid #F0C48E;border-radius:10px;padding:8px 14px;margin:0 0 14px;font-size:13.5px;font-weight:600'; const v=el('view'); v.parentNode.insertBefore(b,v); }
  b.innerHTML='Testing mode: emails to donors are paused — nothing is sent.'+(isSuper()?' <a href="#modules" style="color:inherit">Switch on at go-live</a>':'');
}
/* a sevā up to ZS_TOL short counts as fully paid (cash in round amounts) — the database brings the amount down and keeps the shortfall in short_waived */
const ZS_TOL=10;
const zsShortNote = f => +f.short_waived>0.004?`<div class="muted" style="font-size:11px">${fmtMoney2(f.short_waived)} short accepted</div>`:'';
function zsPayState(c){ if(!hasFunc('accounts',c.centre_id)) return ''; const f=zsFin(c), a=+f.amount||0, p=+f.collected_amount||0;
  return a<=0?'':p>=a-0.005?'full':p>0.005?'part':'none'; }
function zsInvParts(c){
  const s=zsSabha(c.sabha_id), st=zsPayState(c), f=zsFin(c), t=s.title||'sabha', m=mandirOf(c.centre_id), pd=(centreRec(c.centre_id).payment_details||'').trim();
  if(st==='full') return {opening:`Thank you most sincerely for sponsoring the ${t} through Jholi Seva. We are pleased to let you know that your contribution has been received, and we are deeply grateful for your generosity.`,payment_note:''};
  if(st==='none'||st==='part'){ const due=fmtMoney2((+f.amount||0)-(+f.collected_amount||0));
    return {opening:`Thank you most sincerely for your kind commitment to sponsor the ${t} through Jholi Seva. Your seva means a great deal to us and to the whole community.`,
      payment_note:`As a gentle reminder, our records show that ${st==='part'?'the remaining contribution of '+due+' (of '+fmtMoney2(f.amount)+')':'the contribution of '+due} for this sabha is yet to be received.${pd?'\n\nPayment details:\n'+pd:''}\n\nYou are also most welcome to make your contribution to the Accounts team at ${m}, before or after the sabha. If you have already made the payment, we sincerely thank you, and please accept our apologies for this reminder. We would be grateful if you could let our Accounts team know (contact details below) so that we can update our records.`}; }
  return {opening:`Thank you most sincerely for sponsoring the ${t} through Jholi Seva.`,payment_note:''};
}

/* a gentle note when the sabha changed type or date after the donor committed (v12.0) */
function zsChangeNote(c){
  const s=zsSabha(c.sabha_id);
  // a sponsor moved here from a cancelled sabha compares with what they sponsored; others with this sabha's own change
  const ch=c.moved_from||s.changed_from, at=c.moved_from?c.moved_at:s.changed_at; if(!ch||!at) return '';
  if(!c.moved_from&&c.created_at&&String(c.created_at)>String(at)) return '';      // committed after the change: nothing to explain
  const f=zsFin(c), acc=hasFunc('accounts',c.centre_id), paid=+f.collected_amount>0||f.amount_fixed;
  const typeCh=ch.category&&ch.category!==s.category, dateCh=ch.sabha_date&&ch.sabha_date!==s.sabha_date&&zsFixed(s);
  if(!typeCh&&!dateCh) return '';
  const was=`${typeCh?'a '+(SEVA[ch.category]||ch.category):'the sabha'}${dateCh?' on '+fmtDate(ch.sabha_date):''}`;
  const now=`${typeCh?'a '+(SEVA[s.category]||s.category):''}${typeCh&&dateCh?' ':''}${dateCh?'on '+fmtDate(s.sabha_date):''}`;
  let t=`We would also like to gently let you know that the sabha you kindly sponsored, originally planned as ${was}, will now be held as ${now||'planned'}.`;
  if(typeCh&&acc){
    if(paid) t+=` Your contribution remains exactly as it was, and nothing further is needed from you — thank you.`;
    else if(+f.amount!==+ch.price) t+=` As a result, the Jholi Seva amount for this sabha is now ${fmtMoney2(f.amount)} (previously ${fmtMoney2(ch.price)}).`;
  }
  return t+` We are truly grateful for your understanding and continued support, and we hope to see you and your family there.`;
}
function zsVars(c){ const s=zsSabha(c.sabha_id), d=zsDonor(c.donor_id);
  return {...zsInvParts(c), name:d.full_name||zsShowName(c), display_name:zsAnnounce(c),
    name_request:zsAnnounce(c)?'':'**We have not yet received the name(s) you would like announced during the sabha. Please contact your local Accounts team with the name(s), so that we can include them in the announcement.**', sabha_title:s.title||'sabha', sabha_date:zsWhen(c), seva_type:SEVA[s.category]||'', occasion:c.occasion||'',
    sabha_time_text:s.start_time?' at '+s.start_time:'', centre:centreName(c.centre_id), mandir:mandirOf(c.centre_id),
    sabha_change:zsChangeNote(c),
    ...(hasFunc('accounts',c.centre_id)?{amount:fmtMoney2(zsFin(c).amount)}:{})}; }
function zsRecipients(commits){ return commits.map(c=>{const d=zsDonor(c.donor_id); return {record_id:c.id,centre_id:c.centre_id,to:firstEmail(d.email),name:d.full_name,label:zsShowName(c)+' · '+zsWhen(c),vars:zsVars(c)};}); }
function zsStats(year,cids,flt){
  const out={};
  cids.forEach(cid=>{
    const cs=S.zsCommits.filter(c=>zsLive(c)&&c.year===year&&c.centre_id===cid&&(!flt||flt(c)));
    if(flt){ out[cid]={sponsors:new Set(cs.map(c=>c.donor_id)).size,sabhas:cs.length,committed:sum(cs,c=>zsFin(c).amount),collected:sum(cs,c=>zsFin(c).collected_amount),src:cs.length?'system':'none'}; return; }
    if(cs.length){ out[cid]={sponsors:new Set(cs.map(c=>c.donor_id)).size,sabhas:cs.length,committed:sum(cs,c=>zsFin(c).amount),collected:sum(cs,c=>zsFin(c).collected_amount),src:'system'}; return; }
    const h=S.zsHist.find(h=>h.centre_id===cid&&h.year===year);
    out[cid]=h?{sponsors:h.sponsors||0,sabhas:null,committed:+h.committed||0,collected:+h.collected||0,src:'history'}:{sponsors:0,sabhas:0,committed:0,collected:0,src:'none'};
  });
  return out;
}
/* ---- countries: Australian centres are in AUD, New Zealand centres in NZD; the two are never added together ---- */
const COUNTRY={AU:'Australia',NZ:'New Zealand'}, CURR={AU:'AUD',NZ:'NZD'};
const ctryOf = cid => ((S.centres.find(c=>c.id===+cid)||{}).country)||'NZ';
const ctrysIn = cs => [...new Set(cs.map(c=>c.country||'NZ'))].sort();
const moneyC = (v,ctry) => (ctry==='NZ'?'NZ':'')+fmtMoney(v);
/* Custom domains. Used once the portal itself is opened on the custom domain (until then links use the current address). */
const PADDR=String(window.PORTAL.PORTAL_ADDRESS||'').replace(/\/+$/,''), DADDR=String(window.PORTAL.DONOR_ADDRESS||'').replace(/\/+$/,'');
function hereBase(){ return location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,''); }
const isLocal = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||location.protocol==='file:';
function donorLinkBase(){ return DADDR&&!isLocal() ? DADDR : location.origin+'/nz'; }
function nzLinkBase(){ return donorLinkBase(); }
function mandalLinkBase(){ return donorLinkBase(); }
/* links in emails (login, password) use the official portal address once it is set in config.js */
function portalBase(){ return PADDR&&!isLocal() ? PADDR+'/' : hereBase(); }
/* mandals (Type D & T Para / Regional Sabhas) belong to a seva centre; their sabhās carry mandal_id */
const zsMandal = id => (S.zsMandals||{})[id]||null;
const zsMandalsOf = ids => Object.values(S.zsMandals||{}).filter(m=>ids.includes(m.centre_id)).sort((a,b)=>a.name.localeCompare(b.name));
const sabhaPlace = s => s&&s.mandal_id ? (zsMandal(s.mandal_id)||{}).name+' mandal' : centreName(s.centre_id);
const mandalTag = s => s&&s.mandal_id ? ` <span class="pill p-mut" title="${esc((zsMandal(s.mandal_id)||{}).kind||'Mandal')}">${esc((zsMandal(s.mandal_id)||{}).name||'Mandal')}</span>` : '';
/* where a donor has committed: "Sydney mandir", "Blacktown mandal" (and whether via the mandir or mandal link) */
const zsVia = cs => [...new Set(cs.map(c=>sabhaPlace(zsSabha(c.sabha_id)).replace(/^(?!.* mandal$)(.*)$/,'$1 mandir')))].join(', ');
function copyText(t){ (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Link copied')).catch(()=>prompt('Copy this link:',t)); }

/* shared by Home, New menu and Jholi reports */
let ZR={year:null,centre:'',months:[],weeks:[],wk:null,country:null};
const zsSendCentres = () => activeOnly(funcCentres(['network','accounts']));
const firstEmail = s => (s||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean)[0]||'';
const mandirOf = cid => { const n=String(centreName(cid)||'').replace(/\s+Mandir$/i,''); return n?'BAPS Shri Swaminarayan Mandir, '+n:'BAPS Shri Swaminarayan Mandir'; };

/* drop-down list under a search box (Donors pages): every match, A–Z; clicking one opens it */
function comboPop(inp,items,toggle){
  const old=el('cpop'); if(old){ const same=old._inp===inp; old.remove(); if(toggle&&same) return; }
  if(!inp) return; const wrap=inp.closest('.combo')||inp.parentElement;
  const p=document.createElement('div'); p.id='cpop'; p.className='combo-pop'; p._inp=inp;
  p.innerHTML=items.length?items.slice(0,300).map((x,i)=>`<button type="button" class="ctrow" data-i="${i}"><b>${esc(x.label)}${x.tag?` <span class="muted" style="font-weight:400">${esc(x.tag)}</span>`:''}</b><span>${esc(x.sub||'')}</span></button>`).join('')
    +(items.length>300?`<div class="muted" style="font-size:12px;padding:6px 8px">Showing 300 of ${items.length} — type to narrow.</div>`:'')
    :'<div class="muted" style="padding:10px 8px;font-size:13px">No donor found.</div>';
  p.addEventListener('mousedown',e=>e.preventDefault());
  p.addEventListener('click',e=>{ const b=e.target.closest('[data-i]'); if(!b) return; const x=items[+b.dataset.i]; p.remove(); x.open(); });
  wrap.appendChild(p);
  setTimeout(()=>{ const off=e=>{ if(!p.contains(e.target)&&!wrap.contains(e.target)){ p.remove(); document.removeEventListener('mousedown',off); } }; document.addEventListener('mousedown',off); },0);
}

/* ---- shared helpers moved here in v11.6 so every module works when another is switched off ---- */
function kpi(list){
  const n=list.length;
  const secured=sum(list,x=>x.amount);
  const invoiced=list.filter(x=>x.invoice_status==='issued').length;
  const paid=list.filter(x=>x.payment_status==='paid').length;
  const collected=sum(list.filter(x=>x.payment_status==='paid'),x=>x.amount);
  const art=list.filter(x=>['approved','printed'].includes(x.artwork_status)).length;
  return {n,secured,invoiced,paid,collected,art};
}
function dashYears(){ const ys=[...new Set(S.sponsors.map(s=>s.season_year||2026))].sort((a,b)=>b-a); return ys.length?ys:[THIS_YEAR]; }
const progOpts = cur => opts(PROGS.map(p=>[p,PROG[p]]),cur,'All programs');
function statusPill(v,map){const m=map[v]||['p-mut',v]; return `<span class="pill ${m[0]}">${m[1]}</span>`;}
/* ---- Communication log: follow-ups (call, email, WhatsApp…) on a Jholi donor or an event sponsor, seen by everyone who works with them */
const LOG_METHODS=[['call','Phone call'],['email','Email'],['whatsapp','WhatsApp'],['sms','SMS'],['in_person','In person'],['note','Note']];
const hasAnyFuncC=(fs,cid)=>cid!=null&&fs.some(f=>hasFunc(f,cid));
let LOGCTX=null;
async function logLoad(ref,centreId){
  LOGCTX={ref,centreId};
  const k=Object.keys(ref)[0];
  const {data,error}=await sb.from('contact_log').select('*').eq(k,ref[k]).order('contact_on',{ascending:false}).order('created_at',{ascending:false});
  const box=el('logBox'); if(!box) return;
  if(error){ box.innerHTML='<span class="muted">The communication log isn’t available yet (run 39_dec_changes.sql).</span>'; return; }
  const sent=k==='donor_id'?S.emails.filter(e=>e.module==='zholi'&&S.zsCommits.some(c=>c.id===e.record_id&&c.donor_id===ref.donor_id))
                           :S.emails.filter(e=>e.module==='sponsorship'&&e.record_id===ref.sponsor_id);
  const logged=new Set((data||[]).filter(x=>x.method==='email').map(x=>x.contact_on));
  const invOn=d=>sent.filter(e=>e.kind==='zs_invite'&&String(e.sent_at).slice(0,10)===String(d));
  const rows=[...(data||[]).map(x=>({em:x.method==='email'?invOn(x.contact_on):[],d:x.contact_on,ts:String(x.created_at||'').slice(0,10)===String(x.contact_on)?x.created_at:null,m:(LOG_METHODS.find(z=>z[0]===x.method)||[,x.method])[1],t:x.notes,by:x.created_by_name,id:x.id,mine:x.created_by===S.me.id||S.role==='super_admin'})),
    ...sent.filter(e=>!(e.kind==='zs_invite'&&logged.has(String(e.sent_at).slice(0,10)))).map(e=>({d:String(e.sent_at).slice(0,10),ts:e.sent_at,m:'Email (portal)',t:kindLabel(e.kind)+(e.subject?' — '+e.subject:''),em:[e],by:e.sent_by_name||''}))]
    .sort((a,b)=>String(b.d).localeCompare(String(a.d)));
  const cset=new Set((data||[]).map(x=>x.centre_id).filter(x=>x!=null)); sent.forEach(e=>e.centre_id!=null&&cset.add(e.centre_id));
  if(k==='donor_id'&&cset.size>1){ const ctr={}; (data||[]).forEach(x=>ctr[x.id]=x.centre_id);
    rows.forEach(r=>{ const cid=r.id?ctr[r.id]:(r.em&&r.em[0]?.centre_id); if(cid!=null) r.m+=' · '+centreName(cid); }); }
  const canAdd=centreId!=null||k==='sponsor_id';
  box.classList.remove('muted');
  box.innerHTML=`${canAdd?`<div class="f3" style="align-items:end"><div class="fld"><label>How</label><select id="lg_m">${opts(LOG_METHODS,'call')}</select></div>
      <div class="fld"><label>Date</label><input id="lg_d" type="date" value="${todayISO()}"></div><div class="fld"><label>&nbsp;</label><button class="btn sm" onclick="logAdd()">Add to log</button></div></div>
      <div class="fld"><textarea id="lg_t" rows="2" placeholder="What was discussed or agreed, e.g. Called, will pay at the mandir on Sunday"></textarea></div>`:''}
    ${rows.length?`<div class="twrap"><table><thead><tr><th style="width:110px">Date</th><th style="width:120px">How</th><th>Notes</th><th style="width:120px">Email status</th><th style="width:120px">By</th><th style="width:40px"></th></tr></thead><tbody>
      ${rows.map(r=>`<tr><td>${fmtDate(r.d)}${r.ts?`<div class="muted" style="font-size:11.5px">${new Date(r.ts).toLocaleTimeString('en-NZ',{hour:'numeric',minute:'2-digit'})}</div>`:''}</td><td>${esc(r.m)}</td><td style="white-space:pre-wrap">${esc(r.t)}</td><td>${(r.em||[]).map(emPill).join(' ')}</td><td class="muted">${esc(r.by||'')}</td><td>${r.mine?`<button class="linkish" title="Delete" onclick="logDel('${r.id}')">×</button>`:''}</td></tr>`).join('')}
    </tbody></table></div>`:'<div class="muted" style="font-size:13px">No follow-ups logged yet.</div>'}`;
}
async function logAdd(){
  const t=el('lg_t').value.trim(); if(!t){toast('Write a note first');return;}
  const rec={...LOGCTX.ref,centre_id:LOGCTX.centreId,method:el('lg_m').value,contact_on:el('lg_d').value||todayISO(),notes:t,created_by:S.me.id,created_by_name:(S.profile&&S.profile.full_name)||S.me.email};
  const {error}=await sb.from('contact_log').insert(rec); if(error){toast(error.message);return;}
  toast('Added to the log','ok'); logLoad(LOGCTX.ref,LOGCTX.centreId);
}
async function logDel(id){ if(!confirm('Delete this log entry?')) return; const {error}=await sb.from('contact_log').delete().eq('id',id); if(error){toast(error.message);return;} logLoad(LOGCTX.ref,LOGCTX.centreId); }
/* ---- report tiles: click to see the records behind the number ---- */
const tileBtn=(js,lab,big,foot)=>`<div class="tile click" role="button" tabindex="0" title="View the list" onclick="${js}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${js}}"><div class="lab">${lab}</div><div class="big">${big}</div><div class="foot">${foot}</div></div>`;
let DRILL=null;
function drill(title,sub,head,rows,file,note){
  DRILL={head,rows,file};
  const R=i=>head[i].r?' class="right"':'';
  modal(title,sub,`<div class="muted" style="margin-bottom:10px">${rows.length} record${rows.length===1?'':'s'}${note?' · '+note:''}</div>
    <div class="twrap" style="max-height:62vh"><table><thead><tr>${head.map((h,i)=>`<th${R(i)}>${esc(h.t)}</th>`).join('')}</tr></thead><tbody>
    ${rows.map(r=>`<tr${r.click?` class="click" onclick="${r.click}"`:''}>${r.cells.map((c,i)=>`<td${R(i)}>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}" class="center muted" style="padding:22px">Nothing to show.</td></tr>`}
    ${rows.length>1&&head.some(h=>h.sum)?`<tr class="tot">${head.map((h,i)=>`<td${R(i)}>${i===0?'Total':h.sum?h.fmt(sum(rows,r=>+r.csv[i]||0)):''}</td>`).join('')}</tr>`:''}
    </tbody></table></div>`,
    `${rows.length?'<button class="btn ghost" onclick="drillCSV()">Export CSV</button>':''}<button class="btn" data-close>Close</button>`,'wide');
}
function drillCSV(){ if(DRILL) dl(DRILL.file+'.csv',csv([DRILL.head.map(h=>h.t),...DRILL.rows.map(r=>r.csv)])); }
const M$={r:1,sum:1,fmt:v=>fmtMoney2(v)};
const r2 = n => Math.round(n*100)/100;
