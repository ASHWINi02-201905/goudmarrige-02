/* My Profile: frontend only.
   Shows the signed-in member's own details from the site's existing account (js/account.js). Extra profile details,
   photos, preferences and settings are kept in this browser (localStorage, one entry per member).
   Nothing is sent to a server, and there is no login, API or payment code here. */
(()=>{
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC={
 user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',
 home:'M3 11l9-8 9 8M5 10v10h14V10',
 edit:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
 heart:'M12 20S3 14 3 8.5C3 4 9 3 12 7c3-4 9-3 9 1.5C21 14 12 20 12 20',
 image:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M9 9.5h.01',
 card:'M3 6h18v12H3zM3 10h18',
 sliders:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
 eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
 plus:'M12 5v14M5 12h14',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
 trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
 check:'M5 13l4 4L19 7',
 x:'M6 6l12 12M18 6L6 18',
 star:'M12 3l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z',
 edu:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
 job:'M3 8h18v12H3zM9 8V4h6v4',
 pin:'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4'
};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const PAGE=(location.hash.slice(1)||'index').split('?')[0];

const root=$('#up-root');if(!root)return;

/* ---- The signed-in member (read from the site's existing account in js/account.js) ---- */
const U0=window.GM&&GM.user&&GM.user();
if(!U0){root.innerHTML=`<div class="gate"><span class="gate-ico">${svg('user')}</span><h2>Login to see your profile</h2><p>Sign in to view and edit your profile, add photos and set your partner preferences.</p><ul class="gate-pts"><li>${svg('edit')}Edit your details</li><li>${svg('image')}Add photos</li><li>${svg('heart')}Partner preferences</li></ul><div class="gate-act"><a class="btn" href="login.html?next=myprofile">${svg('user')}Login</a><a class="btn alt" href="register.html?next=myprofile">${svg('plus')}Register free</a></div><p class="gate-note">New here? Registration is free.</p></div>`;const fit=()=>{const h=document.querySelector('header');document.documentElement.style.setProperty('--hh',(h?h.offsetHeight:88)+'px')};fit();addEventListener('resize',fit);return}
let U=U0;
const KEY='gm_profile_'+U.uid;
/* these profile fields are the same as the account's own fields, so the two always agree */
const SHARED={name:'name',dob:'dob',height:'height',loc:'city',qual:'edu',job:'job',caste:'com',ic:'ic',about:'about'};
let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.d||!S.p||!Array.isArray(S.photos)||!S.s)S={d:{},p:{},photos:[],main:'',s:{vis:'all',email:true,sms:false,tips:true,hide:false,pv:true}};
if(!('gender' in S.d))S.d.gender=U.looking=='Bride'?'Male':U.looking=='Groom'?'Female':'';
if(!('mar' in S.d))S.d.mar=U.mar=='First marriage'?'Never married':'';
const syncFromUser=()=>{U=GM.user()||U;for(const k in SHARED)S.d[k]=U[SHARED[k]]||''};
syncFromUser();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}};

/* ---- Helpers ---- */
const ageOf=dob=>{const b=new Date(dob);if(!dob||isNaN(b))return '';const n=new Date();let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()==b.getMonth()&&n.getDate()<b.getDate()))a--;return a};
const fmtDate=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const fmtTime=t=>{if(!/^\d{2}:\d{2}$/.test(t||''))return '';const [h,m]=t.split(':'),H=+h;return (H%12||12)+':'+m+' '+(H<12?'AM':'PM')};
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getTime()};
const hv=h=>{const [f,i]=String(h).split("'");return f*12+ +i};
const NR='Not required';
const HEIGHTS=[];for(let f=4;f<=6;f++)for(let i=(f==4?6:0);i<12;i++){if(f==6&&i>6)break;HEIGHTS.push(f+"'"+i)}
const RASHI=['Mesha (Aries)','Vrishabha (Taurus)','Mithuna (Gemini)','Karka (Cancer)','Simha (Leo)','Kanya (Virgo)','Tula (Libra)','Vrischika (Scorpio)','Dhanu (Sagittarius)','Makara (Capricorn)','Kumbha (Aquarius)','Meena (Pisces)'];
const NAK=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const MAR=['Never married','Divorced','Widowed','Awaiting divorce'];
const mainPhoto=()=>S.photos.find(p=>p.id==S.main)||S.photos[0];
const pic=(p,cls,alt)=>p?`<img${cls?` class="${cls}"`:''} src="${esc(p.src)}" alt="${esc(alt)}">`:`<div class="${cls||''} up-noph" role="img" aria-label="No photo added">${svg('user')}</div>`;

const REQ=[['name','Full name'],['dob','Date of birth'],['height','Height'],['mar','Marital status'],['tongue','Mother tongue'],['religion','Religion'],['caste','Caste'],['sub','Sub-caste'],['gothram','Gothram'],['native','Native place'],['loc','Current location'],['about','About me'],
 ['qual','Qualification'],['college','College'],['job','Occupation'],['company','Company'],['income','Annual income'],['wloc','Work location'],
 ['fjob',"Father's occupation"],['mjob',"Mother's occupation"],['brothers','Brothers'],['sisters','Sisters'],['ftype','Family type'],['fstatus','Family status'],['floc','Family location'],
 ['btime','Birth time'],['bplace','Birthplace'],['rashi','Rashi'],['nak','Nakshatram'],['food','Food habits'],['hobbies','Hobbies'],['interests','Interests'],['langs','Languages known']];
const missing=()=>REQ.filter(([k])=>!String(S.d[k]||'').trim()).map(x=>x[1]);
const pct=()=>{const total=REQ.length+2;let n=REQ.length-missing().length;if(S.photos.length)n++;if(String(S.p.edu||'').trim()&&String(S.p.amin||'').trim())n++;return Math.round(n/total*100)};

const dl=rows=>`<dl class="up-dl">${rows.map(([t,v,full])=>`<div${full?' class="full"':''}><dt>${t}</dt><dd>${String(v||'').trim()?esc(v):'<span class="up-na">Not added</span>'}</dd></div>`).join('')}</dl>`;
const dob=()=>S.d.dob?fmtDate(S.d.dob):'';

/* ---- Screens ---- */
let FLASH='',GVIEW='grid';
const flash=()=>{const f=FLASH;FLASH='';return f?`<div class="up-msg up-ok" role="status">${esc(f)}</div>`:''};

const V={};
V.overview=()=>{const d=S.d,m=mainPhoto(),p=pct(),miss=missing(),D=GM.data();
 const todo=[...(S.photos.length?[]:[['Add a profile photo','photo']]),...REQ.filter(([k])=>!String(S.d[k]||'').trim()).map(([k,l])=>['Add '+l.toLowerCase(),k])],pill=([l,k])=>`<li><button type="button" class="up-pill" data-up="todo" data-k="${k}">${svg('plus')}${esc(l)}</button></li>`;
 return `<h2>Overview</h2>${flash()}
 <div class="up-hero">
 <div><h2>${esc(d.name)}</h2>
 <div class="up-badges"><span class="badge gold">Matrimonial ID ${esc(U.pid)}</span>${S.s.hide?`<span class="badge">${svg('lock')}Profile hidden</span>`:`<span class="badge">${svg('eye')}Visible to members</span>`}</div>
 ${dl([['Age',ageOf(d.dob)?ageOf(d.dob)+' years':''],['Height',d.height],['Location',d.loc],['Education',d.qual],['Occupation',d.job],['Religion',d.religion],['Caste and sub-caste',[d.caste,d.sub].filter(Boolean).join(', ')],['Gothram',d.gothram],['Marital status',d.mar]])}
 <div class="up-meter"><p id="up-pct-l">Profile completion: ${p}%</p><div class="bar2" role="progressbar" aria-labelledby="up-pct-l" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><i style="width:${p}%"></i></div></div>
 <div class="up-acts"><a class="btn" href="myprofile.html?tab=edit">${svg('edit')}Edit Profile</a><button type="button" class="btn alt" data-up="preview">${svg('eye')}Preview Profile</button></div></div></div>
 <div class="stats"><a class="stat" href="account.html?tab=shortlist"><b>${D.shortlist.length}</b>Shortlisted</a><a class="stat" href="account.html?tab=interests"><b>${D.interests.length}</b>Interests sent</a><a class="stat" href="account.html?tab=requests"><b>${D.requests.length}</b>Contact requests</a><a class="stat" href="myprofile.html?tab=gallery"><b>${S.photos.length}</b>Photos in gallery</a></div>
 <h3>${todo.length?'Make your profile stronger':'Your profile is complete'}</h3>
 ${todo.length?`<div class="up-todoclip"><div class="up-todowrap${todo.length<5?' up-still':''}" style="--n:${todo.length}"><ul class="up-todo">${todo.map(pill).join('')}</ul><ul class="up-todo up-dup" aria-hidden="true" inert>${todo.map(pill).join('')}</ul></div></div><p><a class="btn" href="myprofile.html?tab=edit">${svg('edit')}Complete your profile</a></p>`:'<p>All sections are filled in. Members see a complete profile.</p>'}`};

const sec=(t,body)=>`<article class="up-sec"><div class="up-sech"><h3>${t}</h3><a class="btn alt" href="myprofile.html?tab=edit">${svg('edit')}Edit</a></div>${body}</article>`;
V.profile=()=>{const d=S.d,p=S.p;
 const range=(a,b,u)=>{if(a==NR&&b==NR)return NR;a=a==NR?'':a;b=b==NR?'':b;return a&&b?`${a} to ${b}${u||''}`:(a||b?(a||b)+(u||''):'')};
 return `<div class="up-top"><h2>My Profile</h2><div><a class="btn" href="myprofile.html?tab=edit">${svg('edit')}Edit Profile</a><button type="button" class="btn alt" data-up="preview">${svg('eye')}Preview Profile</button></div></div>${flash()}
 ${sec('Personal Details',dl([['Full name',d.name],['Gender',d.gender],['Date of birth',dob()],['Age',ageOf(d.dob)?ageOf(d.dob)+' years':''],['Height',d.height],['Marital status',d.mar],['Mother tongue',d.tongue],['Religion',d.religion],['Caste',d.caste],['Inter-caste marriage',d.ic],['Sub-caste',d.sub],['Gothram',d.gothram],['Native place',d.native],['Current location',d.loc],['About me',d.about,1]]))}
 ${sec('Education &amp; Career',dl([['Qualification',d.qual],['College',d.college],['Occupation',d.job],['Company',d.company],['Annual income',d.income],['Work location',d.wloc]]))}
 ${sec('Family Details',dl([["Father's occupation",d.fjob],["Mother's occupation",d.mjob],['Brothers',d.brothers],['Sisters',d.sisters],['Family type',d.ftype],['Family status',d.fstatus],['Family location',d.floc]]))}
 ${sec('Horoscope Details',dl([['Birth date',dob()],['Birth time',fmtTime(d.btime)],['Birthplace',d.bplace],['Rashi',d.rashi],['Nakshatram',d.nak],['Gothram',d.gothram]]))}
 ${sec('Lifestyle &amp; Interests',dl([['Food habits',d.food],['Hobbies',d.hobbies],['Interests',d.interests],['Languages known',d.langs]]))}
 <article class="up-sec"><div class="up-sech"><h3>Partner Preferences</h3><a class="btn alt" href="myprofile.html?tab=prefs">${svg('edit')}Edit</a></div>${dl([['Preferred age',range(p.amin,p.amax,' years')],['Height',range(p.hmin,p.hmax)],['Education',p.edu],['Profession',p.job],['Location',p.loc],['Community',p.com],['Marital status',p.mar],['Inter-caste marriage',p.ic],['Additional expectations',p.more,1]])}</article>`};

/* form field builder: src = S.d or S.p, pre = id prefix */
const fld=(src,n,l,o={})=>{const pre=o.pre||'f',id=pre+'-'+n,v=src[n]==null?'':src[n];
 const at=` id="${id}" name="${n}"${o.req?' required aria-required="true"':''} aria-describedby="e-${id}"`;let c;
 if(o.sel){const opts=!v||o.sel.includes(v)?o.sel:[v,...o.sel];c=`<select${at}><option value="">Select</option>${opts.map(x=>`<option${x==v?' selected':''}>${esc(x)}</option>`).join('')}</select>`}
 else if(o.area)c=`<textarea${at} rows="${o.area}" maxlength="${o.max}" data-count="c-${id}" data-max="${o.max}">${esc(v)}</textarea><small class="up-count" id="c-${id}" aria-hidden="true">${String(v).length}/${o.max}</small>`;
 else c=`<input${at} type="${o.type||'text'}" value="${esc(v)}"${o.max?` maxlength="${o.max}"`:''}${o.attr?' '+o.attr:''}>`;
 return `<label for="${id}"${o.full?' class="full"':''}><span>${l}${o.req?' <span class="req" aria-hidden="true">*</span>':''}</span>${c}<span class="fe" id="e-${id}"></span></label>`};
const dob18=()=>{const t=new Date();t.setFullYear(t.getFullYear()-18);return t.toISOString().slice(0,10)};

V.edit=()=>{const d=S.d,m=mainPhoto(),f=(n,l,o)=>fld(d,n,l,o);
 return `<h2>Edit Profile</h2><p>Update your details and save. Fields marked <span class="req" aria-hidden="true">*</span> are required.</p>
 <div class="up-msg" id="up-msg" role="alert"></div>
 <form class="up-form" id="up-edit" novalidate>
 <fieldset><legend>Profile photo</legend><div class="up-ephoto"><div id="up-prevbox">${pic(m,'up-photo','Current profile photo')}</div>
 <div><p>Choose a clear, recent photograph. JPG, PNG or WebP, up to 5 MB. The new photo replaces your main photo when you save.</p>
 <label for="up-photo-in">Upload new photo<input id="up-photo-in" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="e-photo"><span class="fe" id="e-photo" role="alert"></span></label></div></div></fieldset>
 <fieldset><legend>Personal details</legend><div class="dform">
 ${f('name','Full name',{req:1,max:60,attr:'autocomplete="name"'})}${f('gender','Gender',{sel:['Female','Male']})}${f('dob','Date of birth',{req:1,type:'date',attr:`max="${dob18()}"`})}${f('height','Height',{req:1,sel:HEIGHTS})}
 ${f('mar','Marital status',{req:1,sel:MAR})}${f('tongue','Mother tongue',{max:40})}${f('religion','Religion',{max:40})}${f('caste','Caste',{max:40})}${f('ic','Inter-caste marriage',{sel:['Open to inter-caste','Same caste only']})}
 ${f('sub','Sub-caste',{max:60})}${f('gothram','Gothram',{max:40})}${f('native','Native place',{max:80})}${f('loc','Current location',{req:1,max:80})}
 ${f('about','About me',{area:5,max:600,full:1})}</div></fieldset>
 <fieldset><legend>Education &amp; career</legend><div class="dform">
 ${f('qual','Qualification',{req:1,max:80})}${f('college','College',{max:80})}${f('job','Occupation',{req:1,max:60})}${f('company','Company',{max:80})}${f('income','Annual income',{max:40})}${f('wloc','Work location',{max:60})}</div></fieldset>
 <fieldset><legend>Family details</legend><div class="dform">
 ${f('fjob',"Father's occupation",{max:60})}${f('mjob',"Mother's occupation",{max:60})}${f('brothers','Brothers',{max:40})}${f('sisters','Sisters',{max:40})}
 ${f('ftype','Family type',{sel:['Nuclear family','Joint family']})}${f('fstatus','Family status',{sel:['Middle class','Upper middle class','Affluent']})}${f('floc','Family location',{max:60})}</div></fieldset>
 <fieldset><legend>Horoscope details</legend><p class="up-note">Birth date is taken from Personal details, and gothram is edited there too.</p><div class="dform">
 ${f('btime','Birth time',{type:'time'})}${f('bplace','Birthplace',{max:60})}${f('rashi','Rashi',{sel:RASHI})}${f('nak','Nakshatram',{sel:NAK})}</div></fieldset>
 <fieldset><legend>Lifestyle &amp; interests</legend><div class="dform">
 ${f('food','Food habits',{sel:['Vegetarian','Non-vegetarian','Eggetarian']})}${f('hobbies','Hobbies',{max:120})}${f('interests','Interests',{max:120})}${f('langs','Languages known',{max:120})}</div></fieldset>
 <div class="up-formacts"><button class="btn" type="submit">${svg('check')}Save Changes</button><a class="btn alt" href="myprofile.html?tab=overview">${svg('x')}Cancel</a></div></form>`};

V.prefs=()=>{const p=S.p,f=(n,l,o)=>fld(p,n,l,{pre:'p',...o});
 return `<h2>Partner Preferences</h2><p>Tell us about the partner you are looking for. These preferences guide the matches shown to you.</p>
 <div class="up-msg" id="up-msg" role="alert"></div>
 <form class="up-form" id="up-prefs" novalidate><fieldset><legend>Preferred partner</legend><div class="dform">
 ${f('amin','Preferred age: from',{req:1,type:'number',attr:'min="18" max="75" inputmode="numeric"'})}${f('amax','Preferred age: to',{req:1,type:'number',attr:'min="18" max="75" inputmode="numeric"'})}
 ${f('hmin','Height: minimum',{sel:[NR,...HEIGHTS]})}${f('hmax','Height: maximum',{sel:[NR,...HEIGHTS]})}
 ${f('edu','Education',{max:120})}${f('job','Profession',{max:120})}${f('loc','Location',{max:120})}${f('com','Community',{sel:[NR,'Goud','Ediga','Settibalija','Any']})}
 ${f('mar','Marital status',{sel:[NR,...MAR,'Any']})}${f('ic','Inter-caste marriage',{sel:[NR,'Open to inter-caste','Same caste only','Any']})}${f('more','Additional expectations',{area:4,max:400,full:1})}</div></fieldset>
 <div class="up-formacts"><button class="btn" type="submit">${svg('check')}Save Preferences</button><a class="btn alt" href="myprofile.html?tab=profile">${svg('x')}Cancel</a></div></form>`};

const tile=(p,main,i)=>{const alt=main?'Main profile photo of '+S.d.name:'Photo '+i+' of '+S.d.name;
 return `<div class="up-tile"><button type="button" class="up-zoom" data-up="zoom" data-id="${p.id}" aria-label="Preview ${main?'main photo':'photo '+i}">${pic(p,'',alt)}<span class="up-mag">${svg('eye')}</span></button>
 <div class="up-tags">${main?'<span class="badge gold">Main photo</span>':''}${p.pv?`<span class="badge">${svg('lock')}Private</span>`:''}</div>
 <div class="up-tools">${main?'':`<button type="button" class="btn alt" data-up="main" data-id="${p.id}">${svg('star')}Make main</button><button type="button" class="btn alt" data-up="priv" data-id="${p.id}" aria-pressed="${p.pv}">${svg(p.pv?'eye':'lock')}${p.pv?'Make public':'Make private'}</button>`}<button type="button" class="btn alt full" data-up="del" data-id="${p.id}">${svg('trash')}Delete</button></div></div>`};
V.gallery=()=>{const m=mainPhoto(),rest=S.photos.filter(p=>p!==m),full=S.photos.length>=8;
 return `<h2>Photo Gallery</h2><p>You have ${S.photos.length} of 8 photos. Photos marked <span class="badge">${svg('lock')}Private</span> are shown only to members you accept. Your main photo is always visible.</p>
 <div class="up-msg${FLASH?' up-ok':''}" id="up-msg" role="alert">${esc(FLASH)}</div>
 <div class="up-gal"><div class="up-gmain"><h3>Main photo</h3>${m?tile(m,true,0):`<div class="up-tile"><div class="up-noph" role="img" aria-label="No main photo yet">${svg('user')}</div><p class="up-note up-pad">No main photo yet. Add your first photo and it becomes your main photo.</p></div>`}</div>
 <div class="up-more"><div class="up-morehd"><h3>More photos (${rest.length})</h3><div class="up-view" role="group" aria-label="Photo view"><button type="button" class="btn alt" data-up="gview" data-id="grid" aria-pressed="${GVIEW=='grid'}">${svg('grid')}Grid</button><button type="button" class="btn alt" data-up="gview" data-id="list" aria-pressed="${GVIEW=='list'}">${svg('list')}List</button></div></div><div class="up-thumbs ${GVIEW=='list'?'up-listv':''} ${rest.length?'':'up-empty'}">${rest.map((p,i)=>tile(p,false,i+2)).join('')}
 ${full?'<p class="up-note">You have reached 8 photos. Delete one to add another.</p>':`<label class="up-add" for="up-addin">${svg('plus')}Add photo<small>JPG, PNG or WebP, up to 5 MB</small><input id="up-addin" class="vh" type="file" accept="image/jpeg,image/png,image/webp"></label>`}</div></div></div>
 <p class="up-note">Photos you add are saved in this browser only.</p>`};

V.membership=()=>{const L=GM.data().planInfo.slice().sort((x,y)=>y.start-x.start),act=L.find(x=>x.end>Date.now());
 const PLAN={girls:'Girls Profiles',boys:'Boys Profiles',nri:'NRI Profiles'},DUR={monthly:'Monthly',six_months:'6 Months',yearly:'Yearly'};
 const left=act?Math.max(0,Math.ceil((act.end-Date.now())/864e5)):0;
 return `<h2>Membership Details</h2>
 <div class="up-plan"><div>${act?'<span class="badge">Active</span>':'<span class="badge gold">No active plan</span>'}<h3>${act?esc(PLAN[act.plan]||act.plan):'Free membership'}</h3>${act?`<p>${esc(DUR[act.duration]||act.duration)} plan</p>`:'<p>Creating a profile is free. A plan opens family details, horoscope and contact details of profiles.</p>'}<p><a class="btn" href="membership.html">${svg('card')}${act?'Renew or upgrade':'Add a plan'}</a></p></div>
 <div>${act?dl([['Started',fmtDate(act.start)],['Valid until',fmtDate(act.end)],['Days left',String(left)]]):''}<ul class="up-benefits"><li>Family details</li><li>Horoscope</li><li>Contact details</li><li>100 profiles with contact access</li></ul></div></div>
 ${L.length?`<h3>Plan history</h3><table class="tbl"><thead><tr><th scope="col">Plan</th><th scope="col">Duration</th><th scope="col">Started</th><th scope="col">Valid until</th><th scope="col">Status</th></tr></thead><tbody>${L.map(x=>`<tr><td>${esc(PLAN[x.plan]||x.plan)}</td><td>${esc(DUR[x.duration]||x.duration)}</td><td>${fmtDate(x.start)}</td><td>${fmtDate(x.end)}</td><td>${x.end>Date.now()?'<span class="badge">Active</span>':'<span class="badge gold">Expired</span>'}</td></tr>`).join('')}</tbody></table>`:''}
 <p class="up-note">Payments in this version are a demo and no money is taken.</p>`};

V.settings=()=>{const s=S.s,ck=(n,l,on)=>`<label><input type="checkbox" name="${n}"${on?' checked':''}>${l}</label>`;
 return `<h2>Settings</h2><p>Choose who sees your profile and how we contact you.</p>
 <div class="up-msg" id="up-msg" role="alert"></div>
 <form class="up-form" id="up-set" novalidate>
 <fieldset><legend>Profile visibility</legend><div class="dform"><label for="s-vis">Who can see my profile<select id="s-vis" name="vis"><option value="all"${s.vis=='all'?' selected':''}>All members</option><option value="accepted"${s.vis=='accepted'?' selected':''}>Only members I accept</option></select></label></div>
 <div class="up-checks">${ck('hide','Hide my profile temporarily',s.hide)}${ck('pv','Show private photos only after I accept a request',s.pv)}</div></fieldset>
 <fieldset><legend>Notifications</legend><div class="up-checks">${ck('email','Email me about new interests and matches',s.email)}${ck('sms','Send SMS alerts',s.sms)}${ck('tips','Send profile tips and offers',s.tips)}</div></fieldset>
 <div class="up-formacts"><button class="btn" type="submit">${svg('check')}Save Settings</button></div>
 <p class="up-note">These are design settings only. Nothing is sent to a server.</p></form>`};

const TABS=[['overview','Overview','home'],['profile','My Profile','user'],['edit','Edit Profile','edit'],['prefs','Partner Preferences','heart'],['gallery','Photo Gallery','image'],['membership','Membership Details','card'],['settings','Settings','sliders']];
const q=new URLSearchParams(location.hash.split('?')[1]||'');
let tab=q.get('tab');if(!TABS.some(t=>t[0]==tab))tab='overview';
const sideId=()=>{const m=mainPhoto();return `<a class="up-sideid" href="myprofile.html?tab=gallery" aria-label="Profile photo and ID, open photo gallery">${m?`<img src="${esc(m.src)}" alt="Your profile photo">`:`<span class="up-avatar" role="img" aria-label="No profile photo yet">${svg('user')}</span>`}<b>${esc(S.d.name)}</b><small>${esc(U.pid)}</small></a>`};
const draw=(t)=>{tab=t||tab;syncFromUser();root.innerHTML=`<div class="dash"><div class="side up-side" role="navigation" aria-label="Profile sections">${sideId()}${TABS.map(([k,l,i])=>`<a href="myprofile.html?tab=${k}"${k==tab?' class="on" aria-current="page"':''}>${svg(i)}${l}</a>`).join('')}</div><div class="dpanel">${V[tab]()}</div></div>`;FLASH=''};

/* ---- Dialog: preview, photo zoom, delete confirmation ---- */
const dlg=document.createElement('dialog');dlg.id='up-dlg';dlg.setAttribute('aria-labelledby','up-dlg-t');$('#app').appendChild(dlg);
const closeBtn=`<button type="button" class="btn alt" data-up="close">${svg('x')}Close</button>`;
const show=(html,wide)=>{dlg.className=wide?'wide':'';dlg.innerHTML=`<div class="up-dlg">${html}</div>`;if(!dlg.open)dlg.showModal()};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();else if(e.target.closest('[data-up=close]'))dlg.close();else{const b=e.target.closest('[data-up=delok]');if(b)doDelete(b.dataset.id)}});
const openPreview=()=>{const d=S.d,m=mainPhoto();
 show(`<h3 id="up-dlg-t">Profile preview</h3><p>This is how other members see your profile in search results.</p>
 <article class="pc up-pv"><div class="shot">${m?`<img src="${esc(m.src)}" alt="Profile photograph preview">`:'<div class="ph">Photo not added</div>'}<span class="tag">${esc(d.mar||'Marital status not added')}</span></div>
 <div class="body"><div class="head"><h3>${esc(U.pid)}</h3><b>${ageOf(d.dob)||'-'} yrs, ${esc(d.height||'-')}</b></div><ul><li>${svg('edu')}${esc(d.qual||'Education not added')}</li><li>${svg('job')}${esc(d.job||'Occupation not added')}</li><li>${svg('pin')}${esc(d.loc||'Location not added')}</li></ul></div></article>
 <p class="up-note">Name, family and contact details stay hidden until a member adds a plan.</p><div class="up-dlgacts">${closeBtn}</div>`)};
const openZoom=id=>{const p=S.photos.find(x=>x.id==id);if(!p)return;const main=p==mainPhoto();
 show(`<h3 id="up-dlg-t">Photo preview</h3><p>${main?'<span class="badge gold">Main photo</span> ':''}${p.pv?`<span class="badge">${svg('lock')}Private, shown only to members you accept</span>`:'<span class="badge">Visible to members</span>'}</p><img class="big" src="${esc(p.src)}" alt="Photo of ${esc(S.d.name)}"><div class="up-dlgacts">${closeBtn}</div>`,true)};
const confirmDel=id=>show(`<h3 id="up-dlg-t">Delete this photo?</h3><p>It will be removed from your gallery. This cannot be undone.</p><div class="up-dlgacts"><button type="button" class="btn bad" data-up="delok" data-id="${esc(id)}">${svg('trash')}Delete photo</button>${closeBtn}</div>`);
const doDelete=id=>{S.photos=S.photos.filter(p=>p.id!=id);if(S.main==id){S.main=S.photos[0]?S.photos[0].id:'';if(S.photos[0])S.photos[0].pv=false}save();dlg.close();FLASH='Photo deleted.';draw('gallery')};

/* ---- Messages, validation ---- */
const msg=(t,ok)=>{const m=$('#up-msg');if(!m)return;m.className='up-msg '+(ok?'up-ok':'up-bad');m.textContent=t;m.scrollIntoView({block:'nearest'})};
const mark=(f,er,pre)=>{f.querySelectorAll('.fe').forEach(x=>{if(x.id!='e-photo')x.textContent=''});f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
 let first=null;for(const k in er){const i=f.querySelector('#'+pre+'-'+k),s=f.querySelector('#e-'+pre+'-'+k);if(s)s.textContent=er[k];if(i){i.setAttribute('aria-invalid','true');first=first||i}}
 if(first)first.focus()};
const vEdit=v=>{const e={},n=v.name;
 if(n.length<2)e.name='Enter the full name, at least 2 letters.';else if(!/^[A-Za-z\u0900-\u0DFF .'-]{2,60}$/.test(n))e.name='Use letters and spaces only.';
 if(!v.dob)e.dob='Select the date of birth.';else{const a=ageOf(v.dob);if(a===''||a<18)e.dob='The candidate must be at least 18 years old.';else if(a>75)e.dob='Please check the date of birth.'}
 if(!v.height)e.height='Select the height.';
 if(!v.mar)e.mar='Select the marital status.';
 if(!v.loc)e.loc='Enter the current location.';
 if(!v.qual)e.qual='Enter the qualification.';
 if(!v.job)e.job='Enter the occupation.';
 if(v.about&&v.about.length>600)e.about='About me can have at most 600 characters.';
 if(v.btime&&!/^\d{2}:\d{2}$/.test(v.btime))e.btime='Enter a valid time.';
 return e};
const vPrefs=v=>{const e={},a=+v.amin,b=+v.amax;
 if(!v.amin)e.amin='Enter the lowest preferred age.';else if(!(a>=18&&a<=75))e.amin='Enter an age from 18 to 75.';
 if(!v.amax)e.amax='Enter the highest preferred age.';else if(!(b>=18&&b<=75))e.amax='Enter an age from 18 to 75.';
 if(!e.amin&&!e.amax&&a>b)e.amax='The highest age must not be lower than the lowest age.';
 if(v.hmin&&v.hmax&&v.hmin!=NR&&v.hmax!=NR&&hv(v.hmin)>hv(v.hmax))e.hmax='The maximum height must not be below the minimum.';
 if(v.more&&v.more.length>400)e.more='Keep this within 400 characters.';
 return e};
const vals=f=>{const v={};for(const [k,x] of new FormData(f))if(typeof x=='string')v[k]=x.trim();return v};

/* ---- Photos: read, shrink and keep as a small JPEG ---- */
const readImg=(file,max=720)=>new Promise((res,rej)=>{
 if(!/^image\/(jpeg|png|webp)$/.test(file.type))return rej('Please choose a JPG, PNG or WebP image.');
 if(file.size>5*1024*1024)return rej('The image is larger than 5 MB. Please choose a smaller one.');
 const fr=new FileReader();fr.onerror=()=>rej('We could not read that file. Please try another image.');
 fr.onload=()=>{const im=new Image();im.onerror=()=>rej('That file is not a valid image.');
  im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.src=fr.result};
 fr.readAsDataURL(file)});
let pending=null;

/* ---- Events (one set, on the page root) ---- */
const hl=el=>{if(!el)return;el.scrollIntoView({block:'center',behavior:'smooth'});try{el.focus({preventScroll:true})}catch(x){}};
/* Profile tips row: slides by itself, pauses on hover, and can be dragged with the mouse (touch uses normal swipe) */
let tdrag=null,tmoved=false;const RM=matchMedia('(prefers-reduced-motion:reduce)');
const wrapX=(c,v)=>{const h=c.scrollWidth/2;return h>0?((v%h)+h)%h:v};
(function tick(){const c=root.querySelector('.up-todoclip');
 if(c&&!tdrag&&!RM.matches&&!c.matches(':hover,:focus-within')){const w=c.firstElementChild;if(w&&!w.classList.contains('up-still')){c._x=wrapX(c,(c._x==null?c.scrollLeft:c._x)+.6);c.scrollLeft=c._x}}
 requestAnimationFrame(tick)})();
root.addEventListener('pointerdown',e=>{const c=e.target.closest('.up-todoclip');if(!c||e.pointerType=='touch'||e.button)return;tmoved=false;tdrag={c,x:e.clientX,l:c.scrollLeft,id:e.pointerId}});
root.addEventListener('pointermove',e=>{if(!tdrag)return;const dx=e.clientX-tdrag.x;if(!tmoved&&Math.abs(dx)<6)return;if(!tmoved){tmoved=true;tdrag.c.classList.add('up-drag')}const c=tdrag.c,w=c.firstElementChild;c._x=w&&w.classList.contains('up-still')?tdrag.l-dx:wrapX(c,tdrag.l-dx);c.scrollLeft=c._x});
const tend=()=>{if(!tdrag)return;const c=tdrag.c;c.classList.remove('up-drag');c._x=c.scrollLeft;tdrag=null};
addEventListener('pointerup',tend);addEventListener('pointercancel',tend);
root.addEventListener('click',e=>{if(tmoved){e.preventDefault();e.stopPropagation();tmoved=false}},true);
root.addEventListener('click',e=>{const b=e.target.closest('[data-up]');if(!b)return;const a=b.dataset.up,id=b.dataset.id,p=S.photos.find(x=>x.id==id);
 if(a=='todo'){const k=b.dataset.k;if(k=='photo'){draw('gallery');setTimeout(()=>hl(document.querySelector('.up-add')),30)}else{draw('edit');setTimeout(()=>hl(document.getElementById('f-'+k)),30)}}
 else if(a=='gview'){GVIEW=id=='list'?'list':'grid';draw()}
 else if(a=='preview')openPreview();
 else if(a=='zoom')openZoom(id);
 else if(a=='del')confirmDel(id);
 else if(a=='main'&&p){S.main=id;p.pv=false;save();FLASH='Main photo changed.';draw()}
 else if(a=='priv'&&p){p.pv=!p.pv;save();FLASH=p.pv?'Photo is now private.':'Photo is now public.';draw()}
});
root.addEventListener('change',async e=>{const t=e.target;
 if(t.id=='up-photo-in'){const f=t.files[0],er=$('#e-photo');if(!f)return;er.textContent='';
  try{pending=await readImg(f);const pv=$('#up-prevbox');pv.innerHTML=`<img id="up-prev" class="up-photo" src="${pending}" alt="New profile photo preview">`}catch(m){pending=null;er.textContent=String(m);t.value=''}}
 else if(t.id=='up-addin'){const f=t.files[0];if(!f)return;
  try{const src=await readImg(f);if(S.photos.length>=8)throw'You can add up to 8 photos.';const id='u'+Date.now();S.photos.push({id,src,pv:false});if(!S.main)S.main=id;const ok=save();FLASH=ok?'Photo added.':'Photo added, but your browser would not keep it after you leave this page.';draw()}
  catch(m){const x=$('#up-msg');x.className='up-msg up-bad';x.textContent=String(m);t.value=''}}});
root.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.count){const c=document.getElementById(t.dataset.count);if(c)c.textContent=t.value.length+'/'+t.dataset.max}});
root.addEventListener('submit',e=>{const f=e.target;if(!f.classList.contains('up-form'))return;e.preventDefault();const v=vals(f);
 if(f.id=='up-edit'){const er=vEdit(v),n=Object.keys(er).length;mark(f,er,'f');
  if(n){msg('Please fix the '+n+' highlighted field'+(n>1?'s':'')+' and save again.',false);return}
  const sh={};for(const k in SHARED)sh[SHARED[k]]=v[k];const r=GM.update(sh);if(r.error){msg(r.error,false);return}
  Object.assign(S.d,v);syncFromUser();
  if(pending){const m=mainPhoto();if(m)m.src=pending;else{const id='u'+Date.now();S.photos.push({id,src:pending,pv:false});S.main=id}pending=null}
  msg(save()?'Changes saved. They are kept in this browser.':'Changes applied, but your browser would not keep them after you leave this page.',true)}
 else if(f.id=='up-prefs'){const er=vPrefs(v),n=Object.keys(er).length;mark(f,er,'p');
  if(n){msg('Please fix the '+n+' highlighted field'+(n>1?'s':'')+' and save again.',false);return}
  Object.assign(S.p,v);msg(save()?'Preferences saved. They are kept in this browser.':'Preferences applied, but your browser would not keep them after you leave this page.',true)}
 else if(f.id=='up-set'){const fd=new FormData(f);S.s={vis:fd.get('vis')=='accepted'?'accepted':'all',hide:fd.has('hide'),pv:fd.has('pv'),email:fd.has('email'),sms:fd.has('sms'),tips:fd.has('tips')};
  msg(save()?'Settings saved. They are kept in this browser.':'Settings applied, but your browser would not keep them after you leave this page.',true)}
});

draw();
})();
