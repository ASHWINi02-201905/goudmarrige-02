/* Router: shows one page from index.html, chosen by the address after # */
const [PAGE,QUERY]=(location.hash.slice(1)||'index').split('?');
const T=document.getElementById('page-'+PAGE)||document.getElementById('page-index');
document.title=T.dataset.title;
document.getElementById('app').appendChild(T.content.cloneNode(true));
window.addEventListener('hashchange',()=>{location.reload();scrollTo(0,0)});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href'),m=h.match(/^([a-z]+)\.html(\?.*)?$/);
if(m){e.preventDefault();location.hash=m[1]+(m[2]||'')}
else if(h[0]=='#'){e.preventDefault();const x=document.getElementById(h.slice(1));if(x)x.scrollIntoView()}});

(()=>{const I={home:'M3 11l9-8 9 8M5 10v10h14V10',info:'M12 8h.01M11 12h1v5h1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',heart:'M12 20S3 14 3 8.5C3 4 9 3 12 7c3-4 9-3 9 1.5C21 14 12 20 12 20',star:'M12 3l3 6 6 1-4.500 4.500 1 6.500-5.500-3-5.500 3 1-6.500L3 10l6-1z',mail:'M3 6h18v12H3zM3 7l9 6 9-6',search:'M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0M16 16l5 5',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',phone:'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2',lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',x:'M6 6l12 12M18 6L6 18',menu:'M4 6h16M4 12h16M4 18h16',card:'M3 6h18v12H3zM3 10h18',check:'M5 13l4 4L19 7'};
const R=[[/home/,'home'],[/about/,'info'],[/search|match|view all/,'search'],[/bride|groom|register|login|nri profiles|my profile/,'user'],[/success|interest|noted/,'heart'],[/shortlist/,'star'],[/member|plan|pay|upi|qr|card|bank|wallet/,'card'],[/contact/,'phone'],[/view/,'eye'],[/send/,'mail'],[/clear|cancel|fail/,'x'],[/success|shortlisted|done/,'check']];
const add=()=>document.querySelectorAll('button,.btn,nav a').forEach(b=>{if(b.querySelector('svg'))return;let t=b.textContent.trim().toLowerCase(),k=b.id=='menu'?'menu':t.includes('nri')&&!t.includes('search')?'globe':/^\d+$/.test(t)?null:(R.find(r=>r[0].test(t))||[0,'check'])[1];if(!k)return;if(b.id=='menu')b.textContent='';b.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`)});
new MutationObserver(add).observe(document.body,{childList:true,subtree:true});add()})();
document.addEventListener('submit',e=>{const s=e.target;if(!s.classList.contains('hs'))return;e.preventDefault();const F=document.querySelector('#filters');for(const [k,v] of new FormData(s))F.elements[k].value=v;F.requestSubmit();document.querySelector('#results').scrollIntoView()});
const $=s=>document.querySelector(s),Q=new URLSearchParams("?"+(QUERY||""));
$('#menu').onclick=()=>$('nav').classList.toggle('open');
const jobs=['Software Engineer','Doctor','Teacher','Banker','Business'],eds=['B.Tech','MBBS','M.Sc','MBA','Degree'],cities=['Hyderabad','Warangal','Karimnagar','Vijayawada','Bengaluru'],hs=["5'0","5'2","5'4","5'6","5'8","5'10"];
const make=(t,id,i,img)=>({id:'GM-'+t+id,t,img,age:23+i*3%17,h:hs[(i+(t=='G'?3:0))%6],edu:eds[i%5],job:jobs[i%5],com:['Goud','Ediga','Settibalija'][i%3],mar:'First marriage',city:cities[i%5],ic:i%3==1?'Open to inter-caste':'Same caste only'});
const all=[];
for(let i=0;i<8;i++)all.push(make('B',101+i,i,'B'+(101+i)));
for(let i=0;i<5;i++)all.push(make('G',101+i,i,'G'+(101+i)));
/* photo-less samples for second marriage and NRI */
for(const t of 'BG')for(let i=0;i<3;i++)all.push({...make(t,201+i,i+4),mar:'Second marriage'});
for(let i=0;i<8;i++)all.push({...make('N',101+i,i),country:['USA','UK','Canada','Australia'][i%4],city:['Dallas','London','Toronto','Sydney'][i%4],pref:i%2?'India':'Abroad',mar:i%3==2?'Second marriage':'First marriage'});
let saved=[];try{saved=window.GM&&GM.user()?GM.shortlist():[]}catch(e){}
const ico=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const card=p=>`<article class="card pc"><a class="shot" href="profile.html?id=${p.id}">${p.img?`<img src="assets/images/profiles/${p.img}.png" alt="Profile ${p.id}" loading="lazy">`:'<div class="ph">Photo not added</div>'}<span class="tag">${p.mar}</span></a>
<div class="body"><div class="head"><h3>${p.id}</h3><b>${p.age} yrs, ${p.h}</b></div><ul>
<li>${ico('M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5')}${p.edu}</li><li>${ico('M3 8h18v12H3zM9 8V4h6v4')}${p.job}</li><li>${ico('M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4')}${p.city}${p.country?', '+p.country:''}</li></ul>
<a class="btn main" href="profile.html?id=${p.id}">View Profile</a><div class="three"><a href="shortlist.html?id=${p.id}">${ico('M12 3l3 6 6 1-4.5 4.5 1 6.5-5.500-3-5.500 3 1-6.500L3 10l6-1z')}Shortlist</a><a href="interest.html?id=${p.id}">${ico('M12 20S3 14 3 8.500C3 4 9 3 12 7c3-4 9-3 9 1.500C21 14 12 20 12 20')}Interest</a><a href="contactprofile.html?id=${p.id}">${ico('M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2')}Contact</a></div></div></article>`;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('i' in b.dataset){b.textContent='Interest noted';b.disabled=true}
if(b.dataset.s){const id=b.dataset.s,has=saved.includes(id);saved=has?saved.filter(x=>x!=id):[...saved,id];b.textContent=has?'Shortlist':'Shortlisted';window.GM&&GM.user()&&GM.setShortlist(saved);}});
document.querySelectorAll('[data-feature]').forEach(d=>d.innerHTML=all.filter(p=>p.t==d.dataset.feature).slice(0,4).map(card).join(''));
window.GMP={all,card};
const inch=h=>{const [f,i]=h.split("'");return f*12+ +i};
const L=$('#results');if(L){const F=$('#filters');let page=1;
for(const [k,v] of Q)if(F.elements[k])F.elements[k].value=v;
const draw=()=>{const f=Object.fromEntries(new FormData(F));let r=all.filter(p=>p.t==L.dataset.t&&Object.entries(f).every(([k,v])=>{if(!v)return true;if(k=='age'){const [a,b]=v.split('-');return p.age>=a&&p.age<=b}if(k=='height')return inch(p.h)>=inch(v);return p[k]==v}));
const s=$('#sort').value;r.sort((a,b)=>s=='age'?a.age-b.age:s=='h'?inch(a.h)-inch(b.h):a.id.localeCompare(b.id));
const n=Math.ceil(r.length/8);$('#count').textContent=r.length+' profiles';$('#cards').innerHTML=r.slice(page*8-8,page*8).map(card).join('')||'<p>No profiles match. Clear a filter and try again.</p>';
$('#pages').innerHTML=Array.from({length:n},(_,i)=>`<button class="btn ${i+1==page?'':'alt'}" data-n="${i+1}">${i+1}</button>`).join('')};
F.onsubmit=e=>{e.preventDefault();page=1;draw()};F.onchange=$('#sort').onchange=()=>{page=1;draw()};F.onreset=()=>setTimeout(()=>{page=1;draw()});
$('#pages').onclick=e=>{if(e.target.dataset.n){page=+e.target.dataset.n;draw()}};draw()}
const find=$('#find');if(find)find.onsubmit=e=>{e.preventDefault();const q=new URLSearchParams(new FormData(find)),t=q.get('type');q.delete('type');location.hash=(t=='Groom'?'grooms':t=='NRI'?'nri':'brides')+'?'+q};
document.querySelectorAll('form.panel:not([data-auth])').forEach(f=>f.onsubmit=e=>{e.preventDefault();let m=f.querySelector('.done');if(!m){m=document.createElement('p');m.className='done';m.setAttribute('role','status');f.append(m)}m.textContent=f.dataset.msg});
if(Q.get('plan')&&$('#msg'))$('#msg').value='I want to add the '+Q.get('plan')+' Membership plan.';
const lk=$('#locked');if(lk&&Q.get('id')){lk.hidden=false;lk.textContent='Family and other details of profile '+Q.get('id')+' are locked. Add a plan below to see them.'}
const V=$('#view');if(V){const k=V.dataset.k,p=all.find(x=>x.id==Q.get('id')),store=()=>{window.GM&&GM.user()&&GM.setShortlist(saved);};
let paid=window.gmPaid||[];try{paid=window.GM&&GM.user()?GM.plans():JSON.parse(sessionStorage.gmPaid||'[]')}catch(e){}
const open=p&&paid.includes({B:'girls',G:'boys',N:'nri'}[p.t]),plan=p&&`<a class="btn" href="membership.html?id=${p.id}">Add plan</a>`;
const sum=p&&`${p.img?`<img src="assets/images/profiles/${p.img}.png" alt="Profile ${p.id}">`:'<div class="ph">Photo not added</div>'}`;
const info=p&&`<p>${p.age} years, ${p.h}<br>${p.edu}, ${p.job}<br>${p.com}, ${p.city}<br>${p.mar}<br>${p.ic}</p>`;
const two=(h,body)=>`<div class="profile"><div class="card">${sum}</div><div class="box"><h2>${h}</h2>${body}<p class="pbtn"><a class="btn alt" href="${p.t=='B'?'brides':p.t=='G'?'grooms':'nri'}.html">Back to profiles</a></p></div></div>`;
const lg=window.GM&&GM.user(),nxt=encodeURIComponent(PAGE+(QUERY?'?'+QUERY:''));
if(k!='profile'&&!lg){V.innerHTML='<div class="gate"><span class="gate-ico"><svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></span><h2>Please login first</h2><p>Login or register free to shortlist profiles, express interest and request contact details.</p><div class="gate-act"><a class="btn" href="login.html?next='+nxt+'">Login</a><a class="btn alt" href="register.html?next='+nxt+'">Register free</a></div></div>'}
else if(k=='shortlist'){if(p&&!saved.includes(p.id)){saved.push(p.id);store()}
const list=()=>{const l=all.filter(x=>saved.includes(x.id));V.innerHTML=l.length?'<div class="grid">'+l.map(x=>`<div>${card(x)}<button class="btn alt" data-r="${x.id}">Remove from shortlist</button></div>`).join('')+'</div>':'<p>Your shortlist is empty. Open Bride or Groom Profiles to add one.</p>'};
V.onclick=e=>{const r=e.target.closest('[data-r]');if(r){saved=saved.filter(x=>x!=r.dataset.r);store();list()}};list()}
else if(!p)V.innerHTML='<p>Choose a profile from Bride, Groom or NRI Profiles.</p>';
else if(k=='profile'){const mine={B:'girls',G:'boys',N:'nri'}[p.t],PL=[['girls','Girls Profiles','₹4,000'],['boys','Boys Profiles','₹5,000'],['nri','NRI Profiles','₹6,000']],
lockbox='<div class="lockbox" role="alert"><span class="lockico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v3"/></svg></span><div><b>Family and contact details are locked</b><p>Add a membership plan to see the family, horoscope and contact details of this profile.</p><a class="btn" href="membership.html?id='+p.id+'">Add membership plan</a></div></div>',
plans='<section class="profile-plans" id="plans"><h2>Choose a membership plan</h2><p class="note">1 year, 100 profiles with family, horoscope and contact details.</p><div class="plans">'+PL.map(([k2,n,pr])=>`<article class="plancard${k2==mine?' recommended':''}">${k2==mine?'<span class="rec">For this profile</span>':''}<h3>${n}</h3><b class="price" data-p="${k2}">${pr}</b><ul class="pfeat"><li>Family details</li><li>Horoscope</li><li>Contact details</li><li>100 profiles with contact access</li></ul><a class="btn plan" href="membership.html?plan=${k2}&id=${p.id}">Add plan</a></article>`).join('')+'</div></section>';
const back={B:'brides',G:'grooms',N:'nri'}[p.t]+'.html';
V.innerHTML=`<div class="profile"><div class="card pside">${sum}<div class="pdet"><h2>${p.id}</h2>${info}</div></div><div class="box pright">${open?'<p>Family details are unlocked. See the contact page.</p>':lockbox+plans}<div class="pbtns"><p class="pbtn"><a class="btn alt" href="contactprofile.html?id=${p.id}">Contact</a></p><p class="pbtn"><a class="btn alt" href="${back}">Back to profiles</a></p></div></div></div>`;const fit=()=>{const h=document.querySelector('header');document.documentElement.style.setProperty('--hh',(h?h.offsetHeight:88)+'px')};fit();addEventListener('resize',fit)}
else if(k=='interest'){V.innerHTML=two('Express interest in '+p.id,'<label>Your message<textarea id="im">We would like to know more about this profile.</textarea></label><p><button type="button" class="btn" id="send">Send interest</button></p><p id="sent" role="status"></p>');$('#send').onclick=()=>{const r=GM.addInterest(p.id,$('#im').value);$('#sent').innerHTML=(r.dup?'You have already sent interest to this profile. ':'Interest saved (demo, nothing is delivered to a real member). ')+'<a href="account.html?tab=interests">View my interests</a>';$('#send').disabled=true}}
else{const rq=GM.requests().find(x=>x.pid==p.id);V.innerHTML=two('Contact '+p.id,(open?'<p><b>Sample details, demo only.</b><br>Family: father in business, mother a homemaker, one sibling.<br>Phone: 90000 00000</p>':'<p>Add a plan to see family and contact details.</p>'+plan)+'<p><button type="button" class="btn alt" id="rq"'+(rq?' disabled':'')+'>'+(rq?'Request saved':'Request contact details')+'</button> <a href="account.html?tab=requests">View my requests</a></p>');$('#rq').onclick=()=>{GM.addRequest(p.id);$('#rq').textContent='Request saved';$('#rq').disabled=true}}}
/* Prices come from api/plans.php (config/plans.php); the numbers written in the page are the fallback. */
const loadPrices=()=>location.protocol=='file:'?Promise.resolve(null):fetch('api/plans.php').then(r=>r.ok?r.json():null).then(x=>x&&x.plans||null).catch(()=>null);
loadPrices().then(m=>{if(m)document.querySelectorAll('.plancard .price[data-p]').forEach(e=>{const p=m[e.dataset.p];if(p&&p.yearly)e.textContent='₹'+p.yearly.toLocaleString('en-IN')})});
function initPay(){const F=document.querySelector('#pay');if(!F)return;
/* display only: the server takes the charged amount from config/plans.php */
const P={girls:[499,2499,4000],boys:[599,2999,5000],nri:[799,3999,6000]},D=['monthly','six_months','yearly'],T=['Monthly','6 Months','Yearly'];
const q=typeof Q!='undefined'?Q:new URLSearchParams("?"+(QUERY||"")),id=q.get('id'),want=q.get('plan')||(id&&{B:'girls',G:'boys',N:'nri'}[id[3]]);
if(P[want])F.elements.plan.value=want;
const st=F.querySelector('#status'),btn=F.querySelector('#proceed'),say=t=>st.textContent=t;
const draw=()=>{const p=F.elements.plan.value,i=D.indexOf(F.elements.duration.value);F.querySelectorAll('.price').forEach(e=>e.textContent='₹'+P[e.dataset.p][i].toLocaleString('en-IN'));F.querySelector('#summary').textContent=F.querySelector(':checked').parentNode.querySelector('h3').textContent+', '+T[i]+': ₹'+P[p][i].toLocaleString('en-IN')};
F.onchange=draw;draw();
/* The review box opens as a pop-up after a plan is selected */
const M=F.querySelector('#paymodal'),openM=()=>{draw();M.hidden=false;document.body.classList.add('pm-open');btn.focus({preventScroll:true})},closeM=()=>{M.hidden=true;document.body.classList.remove('pm-open')};
F.querySelectorAll('.plancard').forEach(c=>c.addEventListener('click',()=>setTimeout(()=>{if(M.hidden)openM()},0)));
M.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeM()});
const kd=e=>{if(!document.body.contains(M)){document.removeEventListener('keydown',kd);document.body.classList.remove('pm-open');return}if(e.key=='Escape'&&!M.hidden)closeM()};document.addEventListener('keydown',kd);
loadPrices().then(m=>{if(!m)return;for(const k in m)if(P[k]&&m[k].yearly)P[k][2]=m[k].yearly;draw()});
const paid=()=>{try{if(window.GM&&GM.user())return GM.plans();return JSON.parse(sessionStorage.gmPaid||'[]')}catch(x){return window.gmPaid||[]}};
const unlock=()=>{const l=document.querySelector('#locked'),need=id&&{B:'girls',G:'boys',N:'nri'}[id[3]];if(need&&paid().includes(need)){l.hidden=false;l.textContent='Unlocked (demo) for '+id+'. Family: father in business, mother a homemaker, one sibling. Contact: 90000 00000. These are sample details.'}};unlock();
const demo=()=>{const plan=F.elements.plan.value,sum=F.querySelector('#summary').textContent;btn.hidden=true;
const show=h=>st.innerHTML='<b>Demo payment, no money is taken.</b><br>'+h;
const methods=()=>{show(sum+'<br>Choose a payment method:<div class="methods">'+['UPI','QR code','Card','Net banking','Wallet'].map(m=>`<button type="button" class="btn alt" data-m="${m}">${m}</button>`).join('')+'<button type="button" class="btn alt" data-x="cancel">Cancel</button></div>')};methods();
st.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.m)show(sum+' by '+d.m+'<div class="methods"><button type="button" class="btn" data-x="ok" data-v="'+d.m+'">Simulate success</button><button type="button" class="btn alt" data-x="bad">Simulate failure</button></div>');
else if(d.x=='cancel'){st.textContent='Payment cancelled. No membership was activated.';btn.hidden=false}
else if(d.x=='bad')show('Payment failed. No membership was activated.<div class="methods"><button type="button" class="btn" data-x="retry">Try again</button></div>');
else if(d.x=='retry')methods();
else if(d.x=='ok'){show('Verifying payment…');setTimeout(()=>{window.gmPaid=[...paid(),plan];try{sessionStorage.gmPaid=JSON.stringify(window.gmPaid)}catch(x){}try{if(window.GM&&GM.user())GM.addPlan(plan,F.elements.duration.value)}catch(x){}
show('Payment successful. Membership active.<br>Receipt DEMO-'+Date.now().toString().slice(-6)+': '+sum+', '+d.v);btn.hidden=false;unlock()},1200)}}};
F.addEventListener('change',()=>{st.textContent='';btn.hidden=false;btn.disabled=false});
const E=m=>Object.assign(Error(m),{ok:1});
const post=async(u,d)=>{let r,x;try{r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})}catch(e){console.error('Payment API unreachable:',u,e);throw Error('')}
try{x=await r.json()}catch(e){console.error('Payment API did not return JSON: '+u+' HTTP '+r.status+'. The website host must run PHP (see BACKEND.md).');throw E('The payment service is not available on this website yet. Please contact us to complete your membership.')}
if(!r.ok)throw E(x.error||'');return x};
const rzp=()=>window.Razorpay?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=res;s.onerror=()=>rej(E('Could not load the payment window. Check your internet connection and try again.'));document.head.appendChild(s)});
F.onsubmit=async e=>{e.preventDefault();
if(window.GM&&!GM.user()){location.hash='login?next='+encodeURIComponent('membership'+(id?'?id='+id:''));return}
if(window.DEMO||location.protocol=='file:'){demo();return}
btn.disabled=true;say('Creating your order…');
try{const plan=F.elements.plan.value,o=await post('api/create-order.php',{plan,duration:F.elements.duration.value});await rzp();
new Razorpay({key:o.key_id,order_id:o.order_id,amount:o.amount,currency:o.currency,name:'Goud Marriage',description:o.plan_name,theme:{color:'#074b0b'},
modal:{ondismiss:()=>{btn.disabled=false;say('Payment window closed. You can try again.')}},
handler:async r=>{say('Verifying payment…');try{const v=await post('api/verify-payment.php',r);window.gmPaid=[...paid(),plan];try{sessionStorage.gmPaid=JSON.stringify(window.gmPaid)}catch(x){}try{if(window.GM&&GM.user())GM.addPlan(plan,F.elements.duration.value)}catch(x){}say(v.message);unlock()}catch(x){say('We could not confirm the payment yet. Do not pay again; contact support.')}}}).open();say('')}
catch(x){btn.disabled=false;say(x.ok?x.message:'Payment could not start. Please try again later.')}}}
if(!window.PAGES)initPay();