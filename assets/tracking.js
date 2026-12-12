(()=>{'use strict';
const s=location.pathname.toLowerCase().split('/').pop().replace(/\.html?$/,'')||'index';
const tools={'motor-accident-claim-estimator':'motor_accident_claim_estimator','maharashtra-stampduty-estimator':'maharashtra_stamp_duty_estimator',nia_138_limitation:'nia_138_limitation_calculator','hindu-succession-share-calculator':'hindu_succession_share_calculator'};
const areas={'criminal-law':'criminal','family-law':'family','succession-heirship':'succession','cheque-bounce-lawyer-pune':'cheque_bounce','cyber-fraud-recovery':'cyber_fraud','civil-litigation-pune':'civil','leave-license-service':'leave_license','consumer-protection-lawyers-pune':'consumer','motor-accident-claim-estimator':'mact','maharashtra-stampduty-estimator':'property',nia_138_limitation:'cheque_bounce','hindu-succession-share-calculator':'succession'};
const tool=tools[s]||'', p=s==='index'&&!/\/screw-driver\//.test(location.pathname)?'home':s.indexOf('constitutionforkids_')===0?'kids':s==='blog'||/\/blog\//.test(location.pathname)?'blog':tool?'tool':areas[s]?'service':'other';
const area=areas[s]||'general';
const lang=document.documentElement.lang.toLowerCase().startsWith('mr')||s.endsWith('_mar')?'mr':'en';
const send=(event,params={})=>{try{if(!window.daAnalyticsAllowed)return;window.dataLayer=window.dataLayer||[];window.dataLayer.push({event,page_type:p,practice_area:area,language:lang,...params});}catch(e){}};
const where=a=>a.closest('nav')?'navbar':a.closest('footer')?'footer':a.matches('.wa-float,.float-button')?'float_button':a.closest('.hero')?'hero':a.closest('[data-cta],.service-cta')?'service_cta':'contact';
const completed={};function complete(id){if(completed[id])return;completed[id]=1;const params={tool_name:tool};if(tool==='motor_accident_claim_estimator'){const claim=document.getElementById('f-claimtype')?.value;if(claim==='death'||claim==='injury')params.claim_type=claim;}send('tool_complete',params);}
const visible=e=>e&&!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
function scan(){try{if(tool==='motor_accident_claim_estimator'&&visible(document.getElementById('rpt')))complete('report');if(tool==='hindu_succession_share_calculator'&&visible(document.getElementById('results-panel')))complete('shares');if(tool==='nia_138_limitation_calculator'){if(document.querySelector('#sumBody tr'))complete('limitation');if(document.querySelector('#planTable tr'))complete('plan');}}catch(e){}}
document.addEventListener('click',e=>{try{
const x=e.target instanceof Element?e.target:null;if(!x)return;
if(x.closest('#disc-accept-btn'))send('disclaimer_accept');if(x.closest('#disclaimer-overlay .disc-decline'))send('disclaimer_decline');
const b=x.closest('button,a');if(tool&&b&&/print|save as pdf/i.test(b.textContent||''))send('report_print',{tool_name:tool});
const a=x.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'',u=new URL(h,location.href),loc=where(a);
if(/wa\.me$/i.test(u.hostname))send('whatsapp_click',{link_location:loc});
else if(u.protocol==='tel:'){const n=u.pathname.replace(/[^\d+]/g,'');send('phone_click',{link_location:loc,number_label:n.includes('8149135283')?'primary':n.includes('9822335664')?'secondary':'other'});}
else if(u.protocol==='mailto:')send('email_click',{link_location:loc});
else if(u.hostname==='maps.app.goo.gl'||u.hostname==='maps.google.com'||u.hostname==='google.com'&&u.pathname.startsWith('/maps'))send('map_click',{link_location:loc});
else if(a.hasAttribute('data-cta')&&u.origin===location.origin){const c=a.getAttribute('data-cta');if(/^[a-z0-9_-]{1,40}$/i.test(c))send('cta_click',{cta_name:c});}
else if(u.origin!==location.origin&&/^https?:$/.test(u.protocol))send('outbound_click',{link_domain:u.hostname.replace(/^www\./i,'')});
if(p==='kids'){const next=/constitutionforkids_mar\.html/i.test(h)?'mr':/constitutionforkids_eng\.html/i.test(h)?'en':'';if(next&&next!==lang)send('language_select',{language:next});}
}catch(e){}},true);
let started=false;document.addEventListener('focusin',e=>{try{if(tool&&!started&&e.target instanceof Element&&e.target.matches('input,textarea,select')){started=true;send('tool_start',{tool_name:tool});}}catch(x){}});
if(tool){/* GA4 and Apps Script logging overlap; keep both. */try{new MutationObserver(scan).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['style','class','hidden']});scan();if(tool==='maharashtra_stamp_duty_estimator'){const r=document.getElementById('root');if(r)new MutationObserver(()=>{if(/Total Amount Payable/i.test(r.textContent||''))complete('stamp');}).observe(r,{childList:true,subtree:true});}}catch(e){}}
const depth={};addEventListener('scroll',()=>{try{const max=document.documentElement.scrollHeight-innerHeight;if(max>0)[50,90].forEach(n=>{if(!depth[n]&&scrollY/max*100>=n){depth[n]=1;send('scroll_depth',{percent:n});}});}catch(e){}},{passive:true});
if(p==='blog'&&(document.querySelector('article')||s!=='blog')){const article_slug=s.replace(/[^a-z0-9_-]/g,'').slice(0,80);let read=false;const blogRead=()=>{if(!read){read=true;send('blog_read',{article_slug});}};addEventListener('scroll',()=>{try{const max=document.documentElement.scrollHeight-innerHeight;if(max>0&&scrollY/max>=.75)blogRead();}catch(e){}},{passive:true});setTimeout(blogRead,60000);}
const success=document.getElementById('form-success');if(success)try{let submitted=false;new MutationObserver(()=>{if(submitted||!visible(success))return;submitted=true;const select=document.querySelector('#enquiry-form select[name="matter"]'),allowed='Motor Accident Claim|Insurance Dispute|Civil Litigation|Criminal Matter|Property Transaction|Property Registration|Title Search / Due Diligence|Will Drafting|Partnership Firm|Family Law|Labour / Employment|Notarial Services|Other / General Enquiry'.split('|');send('enquiry_submit',{matter_type:select&&allowed.includes(select.value)?select.value:'not_selected'});}).observe(success,{attributes:true,attributeFilter:['style','class','hidden']});}catch(e){}
})();
