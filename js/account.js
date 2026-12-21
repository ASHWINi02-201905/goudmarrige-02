/* Accounts for Goud Marriage.
   DEMO MODE: accounts and activity are saved in THIS browser only (localStorage). Nothing goes to a server,
   so every browser has its own accounts. When a real backend exists, keep the GM.* function names and swap
   their bodies for API calls; the pages and the dashboard will keep working unchanged. */
(()=>{
const KU='gm_users',KS='gm_session',KD=id=>'gm_data_'+id;
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const digits=s=>String(s||'').replace(/\D/g,''),tail=s=>digits(s).slice(-10);
const PLAN={girls:'Girls Profiles',boys:'Boys Profiles',nri:'NRI Profiles'},DUR={monthly:'Monthly',six_months:'6 Months',yearly:'Yearly'},MON={monthly:1,six_months:6,yearly:12};
const PKEY={B:'girls',G:'boys',N:'nri'};
const fmt=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const age=dob=>{const b=new Date(dob);if(isNaN(b))return 0;const n=new Date();let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()==b.getMonth()&&n.getDate()<b.getDate()))a--;return a};
const rnd=()=>Math.random().toString(36).slice(2,10);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const hash=async(pw,salt)=>{const t=salt+':'+pw;
 if(window.crypto&&crypto.subtle){try{return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))}catch(e){}}
 let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return 'f'+(4294967296*(2097151&h2)+(h1>>>0)).toString(16)};
const FIELDS=['name','email','mobile','dob','for','looking','mar','city','edu','job','com','ic','height','about'];

const GM=window.GM={
 users:()=>rd(KU,[]),
 user(){const id=rd(KS,null);return id?GM.users().find(u=>u.uid==id)||null:null},
 async register(f){
  const name=(f.name||'').trim(),email=(f.email||'').trim().toLowerCase(),mobile=(f.mobile||'').trim(),pw=f.password||'';
  if(name.length<2)return{error:'Please enter the full name.'};
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return{error:'Please enter a valid email address.'};
  if(tail(mobile).length<10)return{error:'Please enter a valid 10 digit mobile number.'};
  if(pw.length<8)return{error:'The password must have at least 8 characters.'};
  if(f.password2!==undefined&&f.password2!==pw)return{error:'The two passwords do not match.'};
  if(f.dob&&age(f.dob)<18)return{error:'The candidate must be at least 18 years old.'};
  const us=GM.users();
  if(us.some(u=>u.email==email))return{error:'An account with this email already exists. Please login.'};
  if(us.some(u=>tail(u.mobile)==tail(mobile)))return{error:'An account with this mobile number already exists. Please login.'};
  const salt=rnd()+rnd(),u={uid:'u'+Date.now().toString(36)+rnd(),pid:'GM-M'+Math.floor(100000+Math.random()*900000),name,email,mobile,salt,hash:await hash(pw,salt),
   for:f.for||'',looking:f.looking||'',mar:f.mar||'',ic:f.ic||'',dob:f.dob||'',city:'',edu:'',job:'',com:'',height:'',about:'',created:Date.now()};
  us.push(u);if(!wr(KU,us))return{error:'Your browser would not save the account. Turn off private browsing and try again.'};
  wr(KS,u.uid);return{ok:true}},
 async login(idf,pw){
  const i=(idf||'').trim().toLowerCase(),u=GM.users().find(x=>i.includes('@')?x.email==i:digits(i).length>=10&&tail(x.mobile)==tail(i));
  if(!u||u.hash!==await hash(pw||'',u.salt))return{error:'The email or mobile number, or the password, is not correct.'};
  wr(KS,u.uid);return{ok:true}},
 logout(){try{localStorage.removeItem(KS)}catch(e){}},
 update(p){
  const us=GM.users(),u=GM.user();if(!u)return{error:'Please login again.'};
  const n={...u};for(const k of FIELDS)if(k in p)n[k]=String(p[k]).trim().slice(0,k=='about'?600:120);
  n.email=n.email.toLowerCase();
  if(n.name.length<2)return{error:'Please enter the full name.'};
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(n.email))return{error:'Please enter a valid email address.'};
  if(tail(n.mobile).length<10)return{error:'Please enter a valid 10 digit mobile number.'};
  if(n.dob&&age(n.dob)<18)return{error:'The candidate must be at least 18 years old.'};
  if(us.some(x=>x.uid!=u.uid&&x.email==n.email))return{error:'Another account already uses this email.'};
  if(us.some(x=>x.uid!=u.uid&&tail(x.mobile)==tail(n.mobile)))return{error:'Another account already uses this mobile number.'};
  us[us.findIndex(x=>x.uid==u.uid)]=n;return wr(KU,us)?{ok:true}:{error:'Your browser would not save the changes.'}},
 async changePassword(oldp,newp){
  const us=GM.users(),u=GM.user();if(!u)return{error:'Please login again.'};
  if(u.hash!==await hash(oldp||'',u.salt))return{error:'The current password is not correct.'};
  if((newp||'').length<8)return{error:'The new password must have at least 8 characters.'};
  const salt=rnd()+rnd();us[us.findIndex(x=>x.uid==u.uid)]={...u,salt,hash:await hash(newp,salt)};wr(KU,us);return{ok:true}},
 async remove(pw){
  const u=GM.user();if(!u)return{error:'Please login again.'};
  if(u.hash!==await hash(pw||'',u.salt))return{error:'The password is not correct.'};
  wr(KU,GM.users().filter(x=>x.uid!=u.uid));try{localStorage.removeItem(KD(u.uid));localStorage.removeItem(KS)}catch(e){}return{ok:true}},
 /* per-account activity */
 data(){const u=GM.user(),d=u?rd(KD(u.uid),{}):{};return{shortlist:d.shortlist||[],interests:d.interests||[],requests:d.requests||[],planInfo:d.planInfo||[]}},
 save(d){const u=GM.user();if(u)wr(KD(u.uid),d)},
 shortlist:()=>GM.data().shortlist,
 setShortlist(a){const d=GM.data();d.shortlist=a;GM.save(d)},
 interests:()=>GM.data().interests,
 addInterest(pid,msg){const d=GM.data();if(d.interests.some(x=>x.pid==pid))return{dup:true};d.interests.push({pid,msg:String(msg||'').trim().slice(0,300),date:Date.now(),status:'Sent'});GM.save(d);return{ok:true}},
 withdrawInterest(pid){const d=GM.data();d.interests=d.interests.filter(x=>x.pid!=pid);GM.save(d)},
 requests:()=>GM.data().requests,
 addRequest(pid){const d=GM.data();if(!d.requests.some(x=>x.pid==pid))d.requests.push({pid,date:Date.now()});GM.save(d)},
 cancelRequest(pid){const d=GM.data();d.requests=d.requests.filter(x=>x.pid!=pid);GM.save(d)},
 addPlan(plan,duration){const d=GM.data(),s=new Date(),e=new Date(s);e.setMonth(e.getMonth()+(MON[duration]||1));d.planInfo.push({plan,duration,start:s.getTime(),end:e.getTime()});GM.save(d)},
 plans:()=>[...new Set(GM.data().planInfo.filter(x=>x.end>Date.now()).map(x=>x.plan))]
};

/* ---------- icons and small helpers ---------- */
const IC={home:'M3 11l9-8 9 8M5 10v10h14V10',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',heart:'M12 20S3 14 3 8.5C3 4 9 3 12 7c3-4 9-3 9 1.5C21 14 12 20 12 20',
 phone:'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2',star:'M12 3l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z',card:'M3 6h18v12H3zM3 10h18',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',out:'M9 4H5v16h4M16 8l4 4-4 4M20 12H9',down:'M6 9l6 6 6-6',x:'M6 6l12 12M18 6L6 18',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',save:'M5 13l4 4L19 7'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const G=()=>window.GMP||{all:[],card:()=>''};
const $=s=>document.querySelector(s);
const hashQ=()=>new URLSearchParams(location.hash.split('?')[1]||'');
const goNext=()=>{const n=hashQ().get('next');return n&&/^[a-z]+(\?[\w=&%.\-]*)?$/i.test(n)?n:'account'};
const goto=h=>{if(location.hash.slice(1)==h)location.reload();else location.hash=h};

/* ---------- navigation: account menu + quick bar ---------- */
const sideId=u=>{let m=null;try{const S=JSON.parse(localStorage.getItem('gm_profile_'+u.uid));if(S&&Array.isArray(S.photos))m=S.photos.find(p=>p.id==S.main)||S.photos[0]}catch(e){}
 const q=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return `<a class="up-sideid" href="myprofile.html?tab=gallery" aria-label="Profile photo and ID, open photo gallery">${m&&m.src?`<img src="${q(m.src)}" alt="Your profile photo">`:`<span class="up-avatar" role="img" aria-label="No profile photo yet">${svg('user')}</span>`}<b>${q(u.name)}</b><small>${q(u.pid)}</small></a>`};
const mountNav=()=>{
 const u=GM.user(),hd=document.querySelector('header');
 const mn=hd&&hd.querySelector('nav');
 if(mn){const ab=mn.querySelector('a[href="about.html"]');if(ab)mn.append(ab)} /* About Us sits right before My Profile */
 if(!u){if(mn&&!mn.querySelector('a[href="myprofile.html"]')){const a=document.createElement('a');a.href='myprofile.html';a.textContent='My Profile';if(location.hash.slice(1).split('?')[0]=='myprofile')a.className='on';mn.append(a)}return}
 if(hd&&!hd.querySelector('.acct')){
  const first=esc(u.name.split(/\s+/)[0].slice(0,14)),L=(h,i,t)=>`<a href="${h}">${svg(i)}${t}</a>`,d=GM.data();
  const div=document.createElement('div');div.className='acct';
  div.innerHTML=`<div class="acct-pill"><a class="acct-link" href="myprofile.html">${svg('user')}<span>My Profile</span></a><button type="button" class="acct-btn" aria-haspopup="true" aria-expanded="false" aria-label="Account menu">${svg('down')}</button></div>
  <div class="acct-menu" hidden><div class="who"><b>${esc(u.name)}</b><small>${esc(u.pid)}</small></div>
  ${L('account.html','home','Dashboard')}${L('account.html?tab=interests','heart','Interests ('+d.interests.length+')')}${L('account.html?tab=requests','phone','Contact requests ('+d.requests.length+')')}${L('account.html?tab=shortlist','star','Shortlist ('+d.shortlist.length+')')}${L('account.html?tab=membership','card','Membership')}${L('account.html?tab=settings','lock','Settings and delete')}
  <button type="button" data-logout>${svg('out')}Logout</button></div>`;
  hd.insertBefore(div,hd.querySelector('#menu'));
 }
 document.querySelectorAll('nav.quick').forEach(q=>{
  const l=q.querySelector('a[href="login.html"]'),r=q.querySelector('a[href="register.html"]');
  if(l){l.setAttribute('href','account.html');l.innerHTML=svg('user')+'My Account'}
  if(r){const o=document.createElement('a');o.setAttribute('href','#logout');o.dataset.logout='';o.innerHTML=svg('out')+'Logout';r.replaceWith(o)}
 });
};

/* ---------- login and register forms ---------- */
const initAuth=()=>{
 document.querySelectorAll('form[data-auth]').forEach(f=>{
  const u=GM.user();
  if(u){const d=document.createElement('div');d.className='panel';d.innerHTML=`<p class="span">You are logged in as <b>${esc(u.name)}</b>.</p><p class="span"><a class="btn" href="account.html">Go to my account</a> <a class="btn alt" href="#logout" data-logout>${svg('out')}Logout</a></p>`;f.replaceWith(d);return}
  const kind=f.dataset.auth,dob=f.querySelector('[name=dob]');
  if(dob){const t=new Date();t.setFullYear(t.getFullYear()-18);dob.max=t.toISOString().slice(0,10)}
  const say=(t,bad)=>{let m=f.querySelector('.done');if(!m){m=document.createElement('p');m.className='done';m.setAttribute('role','status');f.append(m)}m.className='done '+(bad?'err':'ok');m.textContent=t};
  f.addEventListener('submit',async e=>{e.preventDefault();const b=f.querySelector('button.btn');if(b)b.disabled=true;
   const v=Object.fromEntries(new FormData(f));say(kind=='login'?'Checking…':'Creating your account…');
   const r=kind=='login'?await GM.login(v.id,v.password):await GM.register(v);
   if(b)b.disabled=false;if(r.error){say(r.error,true);return}
   say(kind=='login'?'Welcome back.':'Account created. Opening your account…');goto(goNext())});
 });
};

/* ---------- dashboard ---------- */
const TABS=[['overview','Dashboard','home'],['profile','My profile','user'],['interests','Interests','heart'],['requests','Contact requests','phone'],['shortlist','Shortlist','star'],['membership','Membership','card'],['settings','Settings','lock']];
const prof=id=>G().all.find(p=>p.id==id);
const thumb=p=>p&&p.img?`<img src="assets/images/profiles/${p.img}.png" alt="Profile ${esc(p.id)}" loading="lazy">`:'<div class="ph0"></div>';
const brief=p=>p?`${p.age} yrs, ${p.h} · ${esc(p.edu)}, ${esc(p.job)} · ${esc(p.city)}${p.country?', '+esc(p.country):''}`:'This profile is no longer available.';
const done=u=>{const n=FIELDS.filter(k=>String(u[k]||'').trim()).length;return Math.round(n/FIELDS.length*100)};
const sel=(n,l,o,v)=>`<label>${l}<select name="${n}"><option value="">Select</option>${o.map(x=>`<option${x==v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
const inp=(n,l,v,x)=>`<label>${l}<input name="${n}" value="${esc(v)}" ${x||''}></label>`;
const dl=(id,a)=>`<datalist id="${id}">${a.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`;
const empty=(t,l)=>`<p>${t}</p><p>${l}</p>`;
const browse='<a class="btn" href="brides.html">Browse brides</a> <a class="btn alt" href="grooms.html">Browse grooms</a> <a class="btn alt" href="nri.html">NRI profiles</a>';

const VIEWS={
 overview:(u,d)=>{
  const pct=done(u),act=[...d.interests.map(x=>({t:x.date,s:`Interest sent to <a href="profile.html?id=${esc(x.pid)}">${esc(x.pid)}</a>`})),...d.requests.map(x=>({t:x.date,s:`Contact details requested for <a href="profile.html?id=${esc(x.pid)}">${esc(x.pid)}</a>`}))].sort((a,b)=>b.t-a.t).slice(0,5),pl=GM.plans();
  return `<h2>Welcome, ${esc(u.name)}</h2><p>Member ID <b>${esc(u.pid)}</b> · Joined ${fmt(u.created)}</p>
  <div class="stats"><a class="stat" href="account.html?tab=shortlist"><b>${d.shortlist.length}</b>Shortlisted</a><a class="stat" href="account.html?tab=interests"><b>${d.interests.length}</b>Interests sent</a><a class="stat" href="account.html?tab=requests"><b>${d.requests.length}</b>Contact requests</a><a class="stat" href="account.html?tab=membership"><b>${pl.length}</b>Active plans</a></div>
  <h3>Profile completeness: ${pct}%</h3><div class="bar2"><i style="width:${pct}%"></i></div>${pct<100?'<p><a class="btn" href="account.html?tab=profile">Complete your profile</a></p>':''}
  <h3>Recent activity</h3>${act.length?'<ul class="act">'+act.map(a=>`<li>${a.s}<small> · ${fmt(a.t)}</small></li>`).join('')+'</ul>':'<p>Nothing yet. Shortlist a profile or express interest to get started.</p>'}
  <p>${browse}</p>`},
 profile:u=>`<h2>My profile</h2><p>Keep your details up to date. Member ID <b>${esc(u.pid)}</b>.</p>
  <form class="dform" id="pf">${inp('name','Full name',u.name,'required')}${inp('email','Email',u.email,'type="email" required')}${inp('mobile','Mobile number',u.mobile,'type="tel" required pattern="[0-9+ ]{10,15}"')}${inp('dob','Date of birth',u.dob,'type="date"')}
  ${sel('for','Profile is for',['Myself','Son','Daughter','Brother','Sister','Friend','Relative'],u.for)}${sel('looking','Looking for',['Bride','Groom'],u.looking)}${sel('mar','Marriage type',['First marriage','Second marriage'],u.mar)}${sel('ic','Inter-caste marriage',['Open to inter-caste','Same caste only'],u.ic)}${sel('height','Height',["5'0","5'2","5'4","5'6","5'8","5'10","6'0"],u.height)}
  ${inp('city','City',u.city,'list="dl-city"')}${inp('edu','Education',u.edu,'list="dl-edu"')}${inp('job','Profession',u.job,'list="dl-job"')}${sel('com','Community',['Goud','Ediga','Settibalija'],u.com)}
  <label class="full">About<textarea name="about" rows="4" maxlength="600">${esc(u.about)}</textarea></label>
  ${dl('dl-city',['Hyderabad','Warangal','Karimnagar','Vijayawada','Bengaluru'])}${dl('dl-edu',['B.Tech','MBA','MBBS','M.Sc','Degree'])}${dl('dl-job',['Software Engineer','Doctor','Teacher','Banker','Business'])}
  <p class="full"><button class="btn" type="submit">${svg('save')}Save changes</button></p><p class="full" id="pmsg" role="status"></p></form>`,
 interests:(u,d)=>{const L=d.interests.slice().sort((a,b)=>b.date-a.date);
  return `<h2>Interests</h2><h3>Sent (${L.length})</h3>`+(L.length?L.map(x=>{const p=prof(x.pid);return `<div class="row">${thumb(p)}<div><h3>${esc(x.pid)}</h3><div>${brief(p)}</div><small>Sent ${fmt(x.date)}${x.msg?' · “'+esc(x.msg)+'”':''}</small><br><span class="badge gold">Sent, awaiting reply</span></div><div class="acts2"><a class="btn" href="profile.html?id=${esc(x.pid)}">View profile</a> <button type="button" class="btn alt" data-act="wi" data-id="${esc(x.pid)}">${svg('x')}Withdraw</button></div></div>`}).join(''):empty('You have not sent any interest yet. Open a profile and choose Interest.',browse))
  +'<h3>Received (0)</h3><p>Interests from other members will appear here once the site runs with a server.</p>'},
 requests:(u,d)=>{const L=d.requests.slice().sort((a,b)=>b.date-a.date),pl=GM.plans();
  return `<h2>Contact requests</h2><p>Profiles whose family and contact details you asked to see.</p>`+(L.length?L.map(x=>{const p=prof(x.pid),ok=p&&pl.includes(PKEY[p.t]);return `<div class="row">${thumb(p)}<div><h3>${esc(x.pid)}</h3><div>${brief(p)}</div><small>Requested ${fmt(x.date)}</small><br>${ok?'<span class="badge">Unlocked with your plan</span>':'<span class="badge gold">Locked, add a plan to see details</span>'}</div><div class="acts2"><a class="btn" href="contactprofile.html?id=${esc(x.pid)}">${ok?'See details':'Open'}</a> <button type="button" class="btn alt" data-act="cr" data-id="${esc(x.pid)}">${svg('x')}Cancel request</button></div></div>`}).join(''):empty('You have not requested any contact details yet. Open a profile and choose Contact.',browse))},
 shortlist:(u,d)=>{const L=d.shortlist.map(prof).filter(Boolean);
  return `<h2>Shortlist</h2>`+(L.length?'<div class="grid">'+L.map(p=>`<div>${G().card(p)}<button type="button" class="btn alt" data-act="rs" data-id="${esc(p.id)}">${svg('x')}Remove from shortlist</button></div>`).join('')+'</div>':empty('Your shortlist is empty.',browse))},
 membership:(u,d)=>{const L=d.planInfo.slice().sort((a,b)=>b.start-a.start);
  return `<h2>Membership</h2>`+(L.length?`<table class="tbl"><thead><tr><th>Plan</th><th>Duration</th><th>Started</th><th>Valid until</th><th>Status</th></tr></thead><tbody>${L.map(x=>`<tr><td>${esc(PLAN[x.plan]||x.plan)}</td><td>${esc(DUR[x.duration]||x.duration)}</td><td>${fmt(x.start)}</td><td>${fmt(x.end)}</td><td>${x.end>Date.now()?'<span class="badge">Active</span>':'<span class="badge gold">Expired</span>'}</td></tr>`).join('')}</tbody></table>`:'<p>You do not have a plan yet. A plan opens family and contact details.</p>')+'<p><a class="btn" href="membership.html">Add a plan</a></p><p><small>Payments in this version are a demo and no money is taken.</small></p>'},
 settings:()=>`<h2>Settings</h2><h3>Change password</h3>
  <form class="dform" id="pw"><label>Current password<input type="password" name="old" required autocomplete="current-password"></label><label>New password<input type="password" name="new1" required minlength="8" autocomplete="new-password"></label><label>Repeat new password<input type="password" name="new2" required minlength="8" autocomplete="new-password"></label>
  <p class="full"><button class="btn" type="submit">${svg('lock')}Update password</button></p><p class="full" id="wmsg" role="status"></p></form>
  <h3>Logout</h3><p><button type="button" class="btn alt" data-logout>${svg('out')}Logout</button></p>
  <div class="danger"><h3>Delete my account</h3><p>This removes your profile, shortlist, interests, requests and plans from this browser. It cannot be undone.</p>
  <form class="dform" id="del"><label>Type DELETE to confirm<input name="ctext" required autocomplete="off"></label><label>Your password<input type="password" name="pw" required autocomplete="current-password"></label>
  <p class="full"><button class="btn bad" type="submit">${svg('trash')}Delete my account</button></p><p class="full" id="dmsg" role="status"></p></form></div>`
};

const render=()=>{
 const V=$('#acct-view');if(!V)return;const u=GM.user();
 if(!u){V.innerHTML='<div class="gate"><span class="gate-ico">'+svg('user')+'</span><h2>Please login</h2><p>Login to see your profile, interests and requests.</p><div class="gate-act"><a class="btn" href="login.html?next=account">Login</a><a class="btn alt" href="register.html?next=account">Register free</a></div></div>';return}
 const t=hashQ().get('tab'),tab=TABS.some(x=>x[0]==t)?t:'overview',d=GM.data(),n={interests:d.interests.length,requests:d.requests.length,shortlist:d.shortlist.length};
 V.innerHTML=`<div class="dash"><div class="side" aria-label="Account sections">${sideId(u)}${TABS.map(([k,l,i])=>`<a href="account.html?tab=${k}" class="${k==tab?'on':''}">${svg(i)}${l}${n[k]?`<span class="count">${n[k]}</span>`:''}</a>`).join('')}<a href="#logout" data-logout>${svg('out')}Logout</a></div><div class="dpanel">${VIEWS[tab](u,d)}</div></div>`;
};
const say=(id,t,bad)=>{const m=$(id);if(m){m.textContent=t;m.className='full '+(bad?'err':'ok')}};

document.addEventListener('click',e=>{
 if(e.target.closest('[data-logout]')){e.preventDefault();GM.logout();goto('index');return}
 const tg=e.target.closest('.acct-btn'),menu=$('.acct-menu');
 if(tg&&menu){menu.hidden=!menu.hidden;tg.setAttribute('aria-expanded',String(!menu.hidden));return}
 if(menu&&!menu.hidden&&!e.target.closest('.acct-menu')){menu.hidden=true;const b=$('.acct-btn');if(b)b.setAttribute('aria-expanded','false')}
 const b=e.target.closest('[data-act]');if(!b||!$('#acct-view'))return;const id=b.dataset.id;
 if(b.dataset.act=='wi')GM.withdrawInterest(id);else if(b.dataset.act=='cr')GM.cancelRequest(id);else if(b.dataset.act=='rs')GM.setShortlist(GM.shortlist().filter(x=>x!=id));
 render();
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const m=$('.acct-menu');if(m)m.hidden=true}});
document.addEventListener('submit',async e=>{
 const f=e.target,v=Object.fromEntries(new FormData(f));
 if(f.id=='pf'){e.preventDefault();const r=GM.update(v);say('#pmsg',r.error||'Saved. Your profile is updated.',!!r.error);if(r.ok){const h=$('.acct-btn span');if(h)h.textContent='Hi, '+v.name.trim().split(/\s+/)[0].slice(0,14)}}
 else if(f.id=='pw'){e.preventDefault();if(v.new1!==v.new2){say('#wmsg','The two new passwords do not match.',true);return}const r=await GM.changePassword(v.old,v.new1);say('#wmsg',r.error||'Password updated.',!!r.error);if(r.ok)f.reset()}
 else if(f.id=='del'){e.preventDefault();if(v.ctext.trim()!=='DELETE'){say('#dmsg','Type the word DELETE in capital letters to confirm.',true);return}const r=await GM.remove(v.pw);if(r.error){say('#dmsg',r.error,true);return}goto('index')}
});

document.addEventListener('DOMContentLoaded',()=>{mountNav();initAuth();render()});
})();
