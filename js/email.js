/* Sponsorship Reporting Portal — js/email.js · loaded by index.html (see the list there). Part of one app: functions are shared globally. */
/* =======================================================================
   EMAIL — composer + send (through the send-email edge function)
   ======================================================================= */
const TPL = {
  sponsorship:{
    thank_you:{label:"Thank-you", subject:"With heartfelt thanks for sponsoring {{program}} {{year}}",
      body:"Jai Swaminarayan 🙏\n\nOn behalf of everyone at {{mandir}}, we would like to thank you most sincerely for sponsoring {{program}} {{year}} through {{business}}.\n\nEvents like this are only possible because of the kindness of supporters like you. Your sponsorship helps us bring families, children and the wider community together, and it allows us to offer far more than we could on our own. We are truly grateful to have you alongside us.\n\nIn appreciation of your seva, Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being, happiness and success of you, your family and your business.\n\nThank you once again for your generosity. We look forward to welcoming you at the event.\n\nWith warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
    payment_reminder:{label:"Payment reminder", subject:"{{program}} {{year}} sponsorship — a gentle reminder",
      body:"Jai Swaminarayan 🙏\n\nThank you once again for sponsoring {{program}} {{year}} through {{business}}. Your support means a great deal to us, and we are very much looking forward to the event.\n\nWhile updating our records, we noticed that the sponsorship contribution of {{amount}} has not yet been received, so we thought we would send you a gentle reminder.\n\nIf you have already made the payment, we sincerely thank you, and please accept our apologies for this note. It would be very helpful if you could let our Accounts team know, using the contact details below, so that we can update our records. They will also be happy to resend the invoice or our payment details if you need them.\n\nThank you for your kind understanding and your continued support.\n\nWith warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
    artwork_proof:{label:"Artwork proof to check", subject:"Your sponsor artwork is ready to check — {{program}} {{year}}",
      body:"Jai Swaminarayan 🙏\n\nThank you for sponsoring {{program}} {{year}}. We are pleased to let you know that the sponsor artwork for {{business}} is now ready for you to review.\n\nYou can view the proof here:\n{{proof_link}}\n\nWhen you have a moment, we would be grateful if you could look carefully over the business name, logo, phone number, email, website and any other details. Once the artwork has gone to print we are unfortunately unable to make changes, so it is well worth a second look now.\n\nAfter you have reviewed it, please let {{sender_name}} know whether you are happy to approve it, or if there is anything you would like us to change:\n{{sender_contact}}\n\nTo keep everything on schedule for printing, if we have not heard from you by {{proof_due}}, we will go ahead with the artwork as shown.\n\nThank you again for your support.\n\nWith warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
    artwork_request:{label:"Request artwork details", subject:"{{program}} {{year}} — details for your sponsor artwork",
      body:"Jai Swaminarayan 🙏\n\nThank you for sponsoring {{program}} {{year}}. We are now preparing the sponsor artwork, and we would love to make sure your business is presented just the way you would like.\n\nTo help us with this, could you please share the following details:\n\n• Your logo (a high-resolution PNG, PDF or AI file)\n• Your business name exactly as it should appear\n• A short tagline or the services you offer (optional)\n• The phone number, email and website you would like shown\n\nAs this email address is not monitored, please send these details directly to {{sender_name}}, who will be looking after your artwork and will be glad to help with any questions:\n{{sender_contact}}\n\nThank you again for your kind support.\n\nWith warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
    event_invite:{label:"Event invitation", subject:"You are warmly invited — {{event_name}}",
      body:"Jai Swaminarayan 🙏\n\nIt would be our great pleasure to welcome you, your family and friends to {{event_name}} on {{event_date}} at {{mandir}}.\n\n{{event_details}}\n\nYour support means so much to the mandir and the wider community, and it would be lovely to celebrate this occasion together with you. We do hope you are able to join us, and we look forward to seeing you there.\n\nWith warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
  },
  zholi:{
    zs_renew:{label:"Invitation for next year (last year’s sponsors)", subject:"Thank you for your Jholi Seva in {{last_year}} — join us again in {{year}}",
      body:"Jai Swaminarayan 🙏\n\nWe would like to begin by thanking you from the bottom of our hearts for your Jholi Seva in {{last_year}} at {{mandir}}. Last year you kindly sponsored:\n\n{{seva_list}}\n\nThrough your seva, our sabhas were able to continue week after week, bringing satsang, joy and inspiration to so many families. Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being, happiness and progress of you and your family.\n\nIn that same spirit, we are delighted to share that Jholi Seva {{year}} is now open. We would be truly happy to have you with us again this year, whether you would like to sponsor the same sabhas or choose new ones, and your family and friends are most welcome to share in this seva with you.\n\nYou can choose your seva for {{year}} here:\n{{donor_link}}\n\nThank you once again for your devotion and continued support.\n\nWith gratitude and warm regards,\n{{centre}} Accounts Team\nBAPS Swaminarayan Sanstha"},
    zs_jholi_invite:{label:"Jholi Seva invitation", subject:"Jholi Seva {{year}} — you, your family and friends are warmly invited",
      body:"Jai Swaminarayan 🙏\n\nMakar Sankranti is the festival of Jholi, a time when we joyfully offer our seva into Bhagwan’s jholi. In this spirit, we are delighted to share that Jholi Seva {{year}} is now open at {{mandir}}.\n\nWe are deeply grateful for the Jholi Seva you have offered in the past, and we would love for you to be part of it again this year. You may wish to sponsor a Mahotsav, Utsav or Ravi sabha, or any other seva that is close to your heart, and your family and friends are most welcome to join you.\n\nYou can choose your seva here:\n{{donor_link}}\n\nAs always, Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being, happiness and progress of you and your family.\n\nThank you for your continued support. We look forward to welcoming you at the mandir.\n\nWith warm regards,\n{{centre}} Accounts Team\nBAPS Swaminarayan Sanstha"},
    zs_invite:{label:"Sabha invitation / payment reminder", subject:"You are warmly invited — {{sabha_title}}, {{sabha_date}}",
      body:"Jai Swaminarayan 🙏\n\n{{opening}}\n\nIt gives us great joy to invite you, together with your family and friends, to the {{sabha_title}} at {{mandir}} on {{sabha_date}}{{sabha_time_text}}.\n\n{{sabha_change}}\n\nThis sabha is being held with the support of your Jholi Seva, and your name will be remembered with gratitude during the sabha. When your name is announced, we warmly invite you and your family to come forward to the front row for the Aarti labh. Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of you and your family.\n\nIt would mean a great deal to have you with us on the day, and your family and friends are most warmly welcome to come along and share in the joy of the sabha with you.\n\n{{payment_note}}\n\n{{name_request}}\n\nWe look forward to seeing you there.\n\nWith warm regards,\n{{centre}} Accounts Team\nBAPS Swaminarayan Sanstha"},
    zs_payment:{label:"Payment reminder", subject:"Your Jholi Seva — with gratitude, and a gentle reminder",
      body:"Jai Swaminarayan 🙏\n\nThank you once again for your generous Jholi Seva. Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being, happiness and progress of you and your family.\n\nWhile updating our records, we noticed that the contribution for the following sabha(s) has not yet been received, so we wanted to send you a gentle reminder:\n\n{{sabha_list}}\n\nTotal: {{outstanding}}\n\n{{sabha_change}}\n\n{{payment_details}}\n\nIf it is more convenient, you are also most welcome to make your contribution to the Accounts team on your next visit to {{mandir}}.\n\nIf you have already made the payment, we sincerely thank you, and please accept our apologies for this note. It would be very helpful if you could let our Accounts team know, using the contact details below, so that we can update our records and make the appropriate arrangements for your sabha.\n\nThank you for your kindness and understanding.\n\nWith warm regards,\n{{centre}} Accounts Team\nBAPS Swaminarayan Sanstha"},
  },
  tencents:{
    thank_you:{label:"Thank-you", subject:"Thank you for your 10 Cents seva",
      body:"Jai Swaminarayan 🙏\n\nThank you so much for your 10 Cents seva. We have received your collection can{{paid_text}}, and we are truly grateful.\n\nIt is wonderful to see how a few coins set aside each day can add up to something so meaningful for the mandir and the community. Your care and consistency are a lovely example for all of us, and Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of you and your family.\n\nThank you once again. We look forward to receiving your next can whenever it is ready.\n\nWith gratitude and warm regards,\n{{centre}} 10 Cents Team\nBAPS Swaminarayan Sanstha"},
    reminder:{label:"Reminder", subject:"Your 10 Cents seva — a gentle reminder",
      body:"Jai Swaminarayan 🙏\n\nThank you for being part of the 10 Cents seva. Your little-by-little giving truly makes a difference, and we are grateful to have you with us.\n\nWe noticed that we have not received your collection can for a little while, so we thought we would send a gentle reminder. Whenever it is convenient, please bring your can along on your next visit to {{mandir}} and hand it to the Accounts team.\n\nIf you have already handed it in, we sincerely thank you, and please let our team know using the contact details below so that we can update our records.\n\nWith gratitude for your seva, Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of you and your family.\n\nWith warm regards,\n{{centre}} 10 Cents Team\nBAPS Swaminarayan Sanstha"},
    wa_reminder:{label:"Reminder (WhatsApp)", subject:"",
      body:"Jai Swaminarayan 🙏\n\nThank you for being part of the 10 Cents seva. We noticed we haven’t received your {{cans_text}} for a little while, so this is just a gentle reminder.\n\nWhenever it’s convenient, please bring your can on your next visit to {{mandir}} and hand it to the Accounts team. Every coin, added little by little, becomes a beautiful offering for the mandir.\n\nPujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of you and your family.\n\n{{centre}} 10 Cents Team"},
    wa_thanks:{label:"Thank-you (WhatsApp)", subject:"",
      body:"Jai Swaminarayan 🙏\n\nThank you so much for your 10 Cents seva. Your little-by-little giving makes a real difference to the mandir and the community, and we are truly grateful.\n\nPujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of you and your family.\n\nWith gratitude,\n{{centre}} 10 Cents Team"},
  },
  shbh:{
    reminder:{label:"Reminder", subject:"Small Hands Big Hearts — a gentle reminder",
      body:"Jai Swaminarayan 🙏\n\nThank you for enrolling {{children}} in Small Hands Big Hearts. It is truly wonderful to see young hearts learning the joy of giving, and we are so glad to have your family as part of it.\n\nWe noticed that the {{frequency}} contribution of {{amount}} has not been received for a little while, so we wanted to send you a gentle reminder.\n\n{{payment_details}}\n\nIf it is easier, you are also most welcome to give it to the Accounts team on your next visit to {{mandir}}. Please quote the reference {{ref}} so that we can match it correctly.\n\nIf you have already made the contribution, we sincerely thank you, and please let our team know using the contact details below so that we can update our records.\n\nWith gratitude, Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of {{children}} and your whole family.\n\nWith warm regards,\n{{centre}} Small Hands Big Hearts Team\nBAPS Swaminarayan Sanstha"},
    thank_you:{label:"Thank-you", subject:"Thank you — Small Hands Big Hearts",
      body:"Jai Swaminarayan 🙏\n\nA heartfelt thank you to {{children}} for being part of Small Hands Big Hearts. We have received the contribution{{paid_text}}, and we are truly grateful.\n\nIt is so heartening to see young children discovering the joy of giving, and it shows beautifully that even small hands can make a big difference. Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of {{children}} and your whole family.\n\nThank you for nurturing this lovely seva at home. We look forward to seeing you at the mandir.\n\nWith gratitude and warm regards,\n{{centre}} Small Hands Big Hearts Team\nBAPS Swaminarayan Sanstha"},
  },
  dik:{
    pledge_thanks:{label:"Thank-you for pledge", subject:"Thank you for your kind pledge to {{mandir}}",
      body:"Jai Swaminarayan 🙏\n\nOn behalf of everyone at {{mandir}}, thank you for so kindly pledging:\n\n{{items_list}}\n\nYour generosity will help us serve prasad and care for everyone who comes to the mandir, and we are deeply grateful for your thoughtfulness. Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being and happiness of you and {{business_text}}.\n\nOur team will be in touch shortly to arrange the pickup or delivery at a time that suits you. In the meantime, please feel free to contact us using the details below if you have any questions.\n\nWith warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
    thank_you:{label:"Thank-you (received)", subject:"With heartfelt thanks for your generous gift to {{mandir}}",
      body:"Jai Swaminarayan 🙏\n\nOn behalf of everyone at {{mandir}}, please accept our heartfelt thanks for your generous gift of:\n\n{{items_list}}\n\nYour kindness reaches far beyond our kitchen. Everything you have given becomes prasad and meals shared with devotees, families, children and visitors, and each of them is touched by your generosity.\n\nIn appreciation of your seva, Pujya Santo have prayed to Bhagwan Shri Swaminarayan, Param Pujya Pramukh Swami Maharaj and Pragat Guruhari Param Pujya Mahant Swami Maharaj for the well-being, happiness and success of you and {{business_text}}.\n\nThank you once again for thinking of the mandir so kindly.\n\nWith gratitude and warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
    event_invite:{label:"Event invitation", subject:"You are warmly invited — {{event_name}}",
      body:"Jai Swaminarayan 🙏\n\nIt would be our great pleasure to welcome you, your family and friends to {{event_name}} on {{event_date}} at {{mandir}}.\n\n{{event_details}}\n\nYour support means so much to the mandir and the wider community, and it would be lovely to celebrate this occasion together with you. We do hope you are able to join us, and we look forward to seeing you there.\n\nWith warm regards,\n{{centre}} Sponsorship Team\nBAPS Swaminarayan Sanstha"},
  },
};
const OLD_KINDS={zs_reminder:'Sabha reminder',zs_thank_you:'Thank-you',zs_confirmation:'Jholi Seva confirmation',zs_counter_confirmation:'Sabha Sponsorship confirmation',signup_confirmation:'Sign-up confirmation'};
const kindLabel = k => (Object.values(TPL).map(m=>m[k]).find(Boolean)||{label:OLD_KINDS[k]||k}).label;
const fill = (t,v) => String(t||'').replace(/\{\{(\w+)\}\}/g,(m,k)=> v[k]!=null && v[k]!=='' ? v[k] : '').replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,'\n\n');
const toHtml = t => esc(t).replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');

let COMP=null;
/* o = {module, kind, title, recipients:[{module?, record_id, to, name, label, vars}], subject?, body?, after?(okIds)} */
const withNameReq = b => /\{\{name_request\}\}/.test(b||'') ? b : String(b||'').replace('{{payment_note}}','{{payment_note}}\n\n{{name_request}}');
/* the polite sabha-change note goes in every Jholi invitation / reminder, even a template saved before it existed */
const withChange = (b,before) => /\{\{sabha_change\}\}/.test(b||'') ? b : String(b||'').includes(before) ? String(b).replace(before,'{{sabha_change}}\n\n'+before) : String(b||'').replace(/\n\n(With warm regards|With regards|Warm regards)/,'\n\n{{sabha_change}}\n\n$1');
function tplFor(module,kind,cid){
  const T=S.templates||[];
  const t = T.find(x=>x.module===module&&x.kind===kind&&x.centre_id===cid) || T.find(x=>x.module===module&&x.kind===kind&&x.centre_id==null) || (TPL[module]||{})[kind] || {subject:'',body:''};
  if(kind==='zs_invite') return {...t, body:withChange(withNameReq(t.body),'{{payment_note}}')};
  if(kind==='zs_payment') return {...t, body:withChange(t.body,'{{payment_details}}')};
  return t;
}
function canEditTpl(module,kind,cid){
  if(module==='tencents'||module==='shbh') return ['network','accounts','sponsorship'].some(f=>hasFunc(f,cid));
  if(module==='zholi') return hasFunc('accounts',cid)||(ZS_NET_KINDS.includes(kind)&&hasFunc('network',cid));
  return hasFunc('sponsorship',cid);
}
const isAdminFor = (module,kind) => unscoped() || S.funcs.some(f=>f.centre_id==null && (module==='tencents'||module==='shbh'?['network','accounts','sponsorship'].includes(f.func):module==='zholi'?(f.func==='accounts'||(ZS_NET_KINDS.includes(kind)&&f.func==='network')):f.func==='sponsorship'));
/* "BAPS Shri Swaminarayan Mandir, Sydney" for any centre (a trailing "Mandir" in the centre's name is not repeated) */
function openComposer(o){
  (o.recipients||[]).forEach(r=>{ r.vars=r.vars||{}; if(r.vars.mandir==null&&r.centre_id!=null) r.vars.mandir=mandirOf(r.centre_id); });
  const cid=o.centre_id ?? (o.recipients[0]||{}).centre_id ?? null;
  const t=tplFor(o.module,o.kind,cid);
  COMP={...o, centre_id:cid, subject:o.subject??t.subject, body:o.body??t.body};
  const withE=COMP.recipients.filter(r=>r.to), noE=COMP.recipients.filter(r=>!r.to);
  COMP.list=withE;
  const keys=Object.keys((withE[0]||COMP.recipients[0]||{vars:{}}).vars||{});
  const body=`
    ${withE.length?'':'<div class="note">None of these people has an email address on record. Add emails, or use WhatsApp instead.</div>'}
    ${t.id&&o.subject==null&&o.body==null?`<div class="note" id="c_saved">This uses wording saved earlier${t.centre_id!=null?' for '+esc(centreName(t.centre_id)):' for all centres'}. <button class="linkish" onclick="compStd()">Use the standard wording instead</button></div>`:''}
    <div class="fld"><label>Subject</label><input id="c_sub" value="${esc(COMP.subject)}" oninput="compPreview()"></div>
    <div class="fld"><label>Message <span class="muted" style="font-weight:400">· personalised for each person using ${keys.map(k=>'{{'+k+'}}').join(' ')}</span></label>
      <textarea id="c_body" rows="11" oninput="compPreview()">${esc(COMP.body)}</textarea></div>
    <div class="fld"><label>Send to (${withE.length})</label>
      ${withE.length>1?selBar('crec'):''}<div class="reclist">${withE.map((r,i)=>`<label><input type="checkbox" class="crec" data-i="${i}" checked> ${esc(r.label||r.name)} <span class="muted">· ${esc(r.to)}</span></label>`).join('')||'<span class="muted">—</span>'}</div>
      ${noE.length?`<div class="muted" style="font-size:12px;margin-top:6px">${noE.length} without an email address will be skipped: ${noE.slice(0,6).map(r=>esc(r.label||r.name)).join(', ')}${noE.length>6?'…':''}</div>`:''}</div>
    ${saveTplOpts()}
    <div class="sect">Preview — ${esc((withE[0]||{}).label||(withE[0]||{}).name||'')}</div>
    <div class="preview" id="c_prev"></div>`;
  modal(COMP.title||'Send email','',body,
    `<button class="btn ghost" data-close>Cancel</button><button class="btn" id="c_send" onclick="compSend()" ${withE.length?'':'disabled'}>Send</button>`,'',true);
  compPreview();
}
function compStd(){
  const d=(TPL[COMP.module]||{})[COMP.kind]||{subject:'',body:''};
  el('c_sub').value=d.subject; el('c_body').value=d.body; compPreview();
  const sv=el('c_save'), t=tplFor(COMP.module,COMP.kind,COMP.centre_id);
  const can=t.centre_id!=null?canEditTpl(COMP.module,COMP.kind,t.centre_id):isAdminFor(COMP.module,COMP.kind);
  if(sv&&can){ if(![...sv.options].some(o=>o.value==='reset')) sv.insertAdjacentHTML('beforeend','<option value="reset">Go back to the standard wording from now on</option>'); sv.value='reset'; }
  el('c_saved').innerHTML='Standard wording loaded.'+(can?' It will replace the saved wording when you send.':'');
}
function saveTplOpts(){
  const o=[]; const cid=COMP.centre_id;
  if(cid!=null&&canEditTpl(COMP.module,COMP.kind,cid)) o.push(['centre','Save this wording as the '+centreName(cid)+' template']);
  if(isAdminFor(COMP.module,COMP.kind)) o.push(['all','Save this wording as the template for all centres']);
  if(!o.length) return '';
  return `<div class="fld"><select id="c_save" style="max-width:460px">${opts(o,'','Use for this send only')}</select></div>`;
}
async function saveTemplate(){
  const v=el('c_save')?.value; if(!v) return;
  if(v==='reset'){ const t=tplFor(COMP.module,COMP.kind,COMP.centre_id); if(t.id){ const r=await sb.from('email_templates').delete().eq('id',t.id); if(r.error) toast('Saved wording not removed: '+r.error.message); else await reloadTemplates(); } return; }
  const cid=v==='all'?null:COMP.centre_id;
  const rec={module:COMP.module,kind:COMP.kind,centre_id:cid,subject:el('c_sub').value,body:el('c_body').value,updated_by:S.me.id,updated_at:new Date().toISOString()};
  const ex=(S.templates||[]).find(x=>x.module===rec.module&&x.kind===rec.kind&&x.centre_id===cid);
  const r=ex?await sb.from('email_templates').update(rec).eq('id',ex.id):await sb.from('email_templates').insert(rec);
  if(r.error) toast('Template not saved: '+r.error.message); else await reloadTemplates();
}
const ACC_CT={};
function compPreview(){
  const r=COMP.list[0]; if(!r){el('c_prev').innerHTML='<span class="muted">No recipients.</span>';return;}
  const cc=S.centres.find(x=>x.id===r.centre_id)||{};
  if(!(r.centre_id in ACC_CT)){ ACC_CT[r.centre_id]=null; sb.rpc('accounts_contact',{cid:r.centre_id}).then(({data})=>{ ACC_CT[r.centre_id]=data||{}; if(el('c_prev')) compPreview(); }); }
  const ac=ACC_CT[r.centre_id]||{}, bits=[ac.mandir?`<b>${esc(ac.mandir)}</b> — Accounts team`:'',ac.address?esc(ac.address).replace(/\n/g,'<br>'):'',[ac.email,ac.phone].filter(Boolean).map(esc).join(' · ')].filter(Boolean).join('<br>');
  el('c_prev').innerHTML=`<b>${esc(fill(el('c_sub').value,r.vars))}</b><br><br>${toHtml(fill(el('c_body').value,r.vars))}
    <div style="margin-top:16px;padding:12px 14px;background:#FFF4E5;border:1px solid #F1C48C;border-radius:8px;color:#4A3520;font-size:12.5px;line-height:1.6"><div style="font-weight:600;color:#8C4A0B;margin-bottom:3px">Please note: this is a no-reply email</div>This message was sent from an automated address that isn’t monitored, so a reply won’t reach us. We would be very happy to help with any question about your seva — please get in touch with ${bits?'your local Accounts team:<br>'+bits:'the Accounts team at your local mandir.'}</div>
    <div style="color:#8a8a86;font-size:11px;line-height:1.5;margin-top:10px"><b>Confidentiality notice:</b> This email is confidential and intended solely for the named recipient(s). If you are not the intended recipient, please do not read, copy, forward or act on it; kindly let the Accounts team know and delete it… <i>(full notice is added when sent)</i></div>
    ${ACC_CT[r.centre_id]&&!(ac.email||ac.phone)?`<div class="note" style="margin-top:8px">${esc(cc.name||'This centre')} has no Accounts Admin or Lead with contact details, and no fallback on the Centres page.</div>`:''}`;
}
async function compSend(){
  const sub=el('c_sub').value, body=el('c_body').value;
  const chosen=[...document.querySelectorAll('.crec:checked')].map(x=>COMP.list[+x.dataset.i]);
  if(!chosen.length){toast('Tick at least one recipient');return;}
  if(!sub.trim()){toast('Add a subject');return;}
  const btn=el('c_send'); btn.disabled=true; btn.textContent='Sending…';
  await saveTemplate();
  const messages=chosen.map(r=>({module:r.module||COMP.module, kind:COMP.kind, record_id:r.record_id, to:r.to, name:r.name,
    subject:fill(sub,r.vars), html:toHtml(fill(body,r.vars))}));
  try{
    const out=await sendEmails(messages);
    const okIds=(out.results||[]).filter(x=>x.ok).map(x=>x.record_id);
    closeModal(true);
    if(out.paused) toast(`Emails are paused for testing — ${out.paused} email${out.paused===1?' was':'s were'} not sent (shown as Paused on the Emails page)`+(out.failed?` · ${out.failed} failed`:''));
    else toast(`Sent ${out.sent} email${out.sent===1?'':'s'}`+(out.failed?` · ${out.failed} failed`:''),out.failed?'err':'ok');
    if(out.failed){ const bad=(out.results||[]).filter(x=>!x.ok); console.warn('email failures',bad); }
    await reloadEmails();
    if(COMP.after) await COMP.after(okIds);
    refreshAfterEmail();
  }catch(e){ btn.disabled=false; btn.textContent='Send'; toast(emailErr(e.message)); }
}
function emailErr(e){
  if(e==='NO_RESEND_KEY') return 'Email is not switched on yet — add RESEND_API_KEY in Supabase (see DEPLOY.md).';
  if(e==='NOT_SIGNED_IN') return 'Session expired — please sign in again.';
  return 'Email error: '+e;
}
async function sendEmails(messages){
  const {data:{session}}=await sb.auth.getSession();
  if(!session) throw new Error('NOT_SIGNED_IN');
  const res=await fetch(FN+'/send-email',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:SUPABASE_ANON_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({messages})});
  const out=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(out.error||('HTTP '+res.status));
  return out;
}
let REFRESH_HOOK=null;   // re-open the record a composer was launched from
function refreshAfterEmail(){ if(REFRESH_HOOK){const f=REFRESH_HOOK; REFRESH_HOOK=null; f();} else renderView(); }

/* WhatsApp: opens a pre-filled chat (NZ mobiles 021… → 6421…; Australian 04… → 614…) */
function waLink(mobile,text){
  let n=String(mobile||'').replace(/[^0-9+]/g,''); if(!n) return '';
  if(n.startsWith('+')) n=n.slice(1); else if(n.startsWith('00')) n=n.slice(2); else if(/^04\d{8}$/.test(n)) n='61'+n.slice(1); else if(n.startsWith('0')) n='64'+n.slice(1); else if(/^2\d{7,9}$/.test(n)) n='64'+n;
  if(/^640/.test(n)) n='64'+n.slice(3);
  // WhatsApp's link can't carry some emoji (🙏 arrives as "?"), so the greeting gets a comma; ** bold ** becomes WhatsApp's *bold*
  const t=String(text||'').replace(/Jai Swaminarayan[ \t]*🙏/g,'Jai Swaminarayan,').replace(/🙏/g,'').replace(/\*\*([^*\n]+)\*\*/g,'*$1*');
  return `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
}
function waBtn(mobile,text){ const l=waLink(mobile,text); return l?`<a class="btn wa sm" href="${l}" target="_blank" rel="noopener" onclick="event.stopPropagation()">WhatsApp</a>`:''; }

