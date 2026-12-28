{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const par=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add=(s,n)=>{const d=par(s);return iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n))},diff=(a,b)=>Math.round((par(a)-par(b))/864e5);
const now=()=>iso(new Date),kd=s=>{const d=par(s);return d.getMonth()+1+'월 '+d.getDate()+'일'},WD='일월화수목금토',wd=s=>WD[par(s).getDay()];
const mins=t=>+t.slice(0,2)*60+ +t.slice(3);
const I={day:'<rect x="7" y="4" width="10" height="16" rx="3"/>',week:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M15 4v16"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',note:'<path d="M6 3h9l4 4v14H6z"/><path d="M10 16v-5l4 5v-5"/>',year:'<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>',today:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',jobs:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',apply:'<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',portfolio:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/>'};
const TABS=[['today','오늘'],['jobs','공고'],['portfolio','포트폴리오']];
const CT=['접수 전','접수 완료','시험 끝'];
const ST=['지원 전','준비 중','지원 완료','전형 중','결과'];
const icon=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
let P,J,F,Q,S={},db=null,ready=false,day=now(),month='',jf='all',q='',jm='',jw='',jd='',just='',dir=0,one=false,vw='day',jv='1',lo=false,arcv='',ed='',edv=null,qo=false,undo,tt,chain=Promise.resolve();
const LS='mate-v2';

// 저장: 클로드에서는 db, 그 밖에서는 브라우저
function save(k,v){if(!ready){toast('기록을 불러오는 중이에요.');draw();return false}
 if(v)S[k]=v;else delete S[k];
 if(db)chain=chain.then(()=>v?db.doc('run/'+k).set(v):db.doc('run/'+k).delete()).catch(()=>toast('저장하지 못했어요. 연결을 확인해 주세요.'));
 else try{localStorage.setItem(LS,JSON.stringify(S))}catch{toast('이 브라우저에는 저장할 수 없어요.')}
 draw();return true}
function toast(m,fn,label='되돌리기'){const t=$('toast');t.firstChild.textContent=m;t.lastChild.textContent=label;t.lastChild.hidden=!fn;undo=fn;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,5000)}

// 달력 라벨: 그날의 목표와 자격증 공부
const LB={'포폴':'c-w','공부':'c-s','자격증':'c-v','지원':'c-a','공모전':'c-p','과제':'c-s','면접':'c-s','휴식':'c-l'};
const mon=d=>add(d,-((par(d).getDay()+6)%7));
const wkLabel=ws=>{const f=par(add(ws,4));return `${f.getMonth()+1}월 ${Math.ceil(f.getDate()/7)}주차`};
function labels(d){const w=par(d).getDay(),e=P.days[d]||P.rules.find(r=>d>=r.from&&d<=r.to)?.week[w];if(e?.rest)return[];const p=dayPlan(d),out=e?[e.label]:[];if(!e?.only)p.s.filter(s=>s.a==='19:00'||s.a==='13:30'&&w===6).forEach(s=>out.push(CAT[cat({x:s.x})]));return[...new Set(out)].slice(0,2)}
// 하루 시간표
function dayPlan(d){const w=par(d).getDay(),r=P.rules.find(r=>d>=r.from&&d<=r.to);let e=P.days[d]||(r&&r.week[w]);
 const k=i=>`b_${d}_${i}`,ev=P.evening.filter(x=>d>=x.from).at(-1);
 if(e?.only)return{goal:e.goal,s:e.only.map((o,i)=>({a:o[0],b:o[1],x:o[2],sub:o[3],k:k(i)}))};
 if(e?.rest)return{goal:e.goal,rest:1,s:[]};
 if(d<'2026-12-28'||d>'2027-06-30')return{goal:'일정 없음',rest:1,s:[]};
 if(w===0)return{goal:'쉬는 일요일',s:[{a:'20:30',b:'21:30',x:'이번 주에 밀린 일 하나 끝내기',k:k(8)}]};
 const t=e?.tasks||['이번 주에 밀린 일 끝내기','모의 면접 질문에 답하기'],half=t.length<4;
 const s=P.slots.slice(0,half?3:99).map((o,i)=>o&&{a:o[0],b:o[1],x:o[2]==='voca'?ev.voca:o[2]==='skill'?ev.skill[w]:o[2]==='job'?ev.job[w]:t[o[2]],k:k(i),i:o[2]}).filter(o=>o&&o.x).map(o=>{const g=o.x;return typeof g==='string'?o:{...o,x:g.x,sub:g.sub,b:P.slots.find(q=>q&&q[2]===o.i+(g.n||1)-1)?.[1]||o.b}});
 (ev.mini||[]).forEach((o,i)=>(!half||w===6&&!i)&&(!o[3]||d>=o[3])&&s.push({a:o[0],b:o[1],x:o[2],k:k(30+i)}));if(ev.mini)s.sort((x,y)=>x.a<y.a?-1:1);if(half&&ev.sat&&w===6)s.push({a:'13:30',b:'15:30',x:ev.sat[0],k:k(10)},{a:'15:45',b:'16:45',x:ev.sat[1],k:k(11)});
 (P.extra[d]||[]).forEach((o,i)=>s.push({a:o[0],b:o[1],x:o[2],k:k(20+i)}));return{goal:e?.goal||'가벼운 토요일',s}}
// 세부 할 일이 있으면 모두 끝내야 완료. s에는 끝낸 세부 할 일의 글을 적는다
const subst=(o,base)=>{const sub=o.sub||base||[];if(!sub.length)return{sub,ok:[],done:o.v};const ok=o.s?sub.filter(x=>o.s.includes(x)):o.v?sub:[];return{sub,ok,done:ok.length===sub.length?1:0}};
const full=s=>[s.x,...(s.sub||[])].join(' ');
const slots=d=>{const p=dayPlan(d);p.s=p.s.map((s,i)=>{const id=s.k||`f_${d}_${i}`,o=S[id]||{};return{...s,id,x:o.x||s.x,a:o.a||s.a,b:o.b||s.b,...subst(o,s.sub),moved:o.m}}).filter(s=>!s.moved);const c=Object.keys(S).filter(k=>k.startsWith('c_')&&S[k].d===d).sort().map(k=>({k,id:k,x:S[k].x,a:S[k].a,b:S[k].b,...subst(S[k]),own:1}));p.s=[...p.s,...c.filter(s=>s.a)].sort((a,b)=>mins(a.a)-mins(b.a));p.ex=c.filter(s=>!s.a);return p};
const rate=d=>{const p=slots(d),a=[...p.s.filter(s=>s.k),...p.ex];return[a.filter(s=>s.done).length,a.length]};
const jobs=()=>[...J.jobs.map(j=>({...j,own:0})),...Object.keys(S).filter(k=>k.startsWith('n_')).map(k=>({id:k,co:S[k].co,title:'직접 추가한 공고',own:1,state:S[k].end?'confirmed':'watch',size:'',type:S[k].type||'',end:S[k].end||'',need:[],fit:2}))].map(j=>{const a=S['a_'+j.id],h=S['h_'+j.id];return{...j,...(S['j_'+j.id]||{}),st:a?.st||0,...(j.exam?{end:j.reg&&now()<=j.reg&&!a?.st?j.reg:j.exam}:{}),like:h?!!h.v:a?!a.off:!!(j.board||j.own)}});
const dues=()=>jobs().filter(j=>j.end>=now()&&j.st<2&&!nodate(j)).sort((a,b)=>a.end<b.end?-1:1).slice(0,6);
const mine=()=>jobs().filter(j=>j.like||j.st);
const est=j=>j.state==='expected'&&!j.fixed;
// 디데이는 모두 마감일 기준
function when(j){const t=now(),e=j.end||j.start;if(e)return t>e?'마감':`D-${diff(e,t)||'DAY'}`;return j.state==='open'?'접수 중':'미정'}
const span=j=>{const f=d=>`${kd(d)}(${wd(d)})`,e=est(j)?' 예상':'';if(j.end)return`<dl><div><dt>접수</dt><dd>${j.start?f(j.start)+'부터':'진행 중'}${j.start?e:''}</dd></div><div><dt>마감</dt><dd>${f(j.end)}${j.time?' '+j.time:''}${e}</dd></div></dl>`;return`<dl><div><dt>마감</dt><dd>${j.state==='open'?'공고에 표시 없음':'일정 미정'}</dd></div></dl>`};
const closed=j=>j.end&&now()>j.end;

Object.assign(I,{l:'<path d="m15 5-7 7 7 7"/>',r:'<path d="m9 5 7 7-7 7"/>',set:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.300A4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',side:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',doc:'<path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/>',ok:'<circle cx="12" cy="12" r="8.500"/><path d="m8.500 12.200 2.500 2.500 4.500-5"/>',undo:'<path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/>',out:'<path d="M8 16 17 7M9 7h8v8"/>',toc:'<path d="M5 7h14M5 12h14M9 17h10"/>'});
const hm=m=>m>=60?`${Math.floor(m/60)}시간${m%60?` ${m%60}분`:''}`:`${m}분`;
const applied=j=>j.st>1;
const nm=j=>j.own?j.co:`${j.co} ${j.title}`;
const dd=j=>closed(j)||!j.end?'':`D-${diff(j.end,now())||'DAY'}`;
const heart=j=>`<button class="ib ht ${j.like?'on':''} ${just==='h_'+j.id?'pop':''}" id="hb_${esc(j.id)}" data-heart="${esc(j.id)}" aria-pressed="${j.like}" aria-label="${esc(j.co)} 관심">${icon('heart')}</button>`;
const box=(k,on,x)=>`<label class="tick"><input type="checkbox" class="${just===k?'pop':''}" id="${k}" data-done="${k}" ${on?'checked':''} aria-label="${esc(x)} 완료"></label>`;
const chk=s=>s.sub?.length?`<button class="tick prg ${s.done?'all':''}" data-time="${s.id}" aria-label="${esc(s.x)}, 세부 ${s.sub.length}개 중 ${s.ok.length}개 끝냄, 고치기"><i>${s.done?'':s.ok.length+'/'+s.sub.length}</i></button>`:box(s.k,s.done,s.x);
const subl=s=>s.sub?.length?`<ul class="subs">${s.sub.map((x,i)=>{const on=s.ok.includes(x);return`<li><label class="${on?'on':''}"><input type="checkbox" id="${s.id}_s${i}" data-sub="${s.id}" data-i="${i}" ${on?'checked':''}><span>${esc(x)}</span></label></li>`}).join('')}</ul>`:'';
const txt=(k,on,x)=>`<span class="st ${on&&just===k?'struck':''}">${esc(x)}</span>`;
const sec=(id,t,h,c='')=>`<section class="sec ${c}" id="s-${id}" data-toc="${esc(t)}">${h}</section>`;
const tc=t=>/공모전/.test(t)?'c-a':/인턴/.test(t)?'c-s':/계약/.test(t)?'c-v':'c-w';
const chips=j=>[j.type&&`<span class="pill ${tc(j.type)} vv">${esc(j.type)}</span>`,j.size&&`<span class="pill">${esc(j.size)}</span>`].filter(Boolean).join('');
const gr=j=>/공모전|자격증/.test(j.type)?j.type:'취업',gc=j=>({'취업':'c-a','공모전':'c-p','자격증':'c-v'})[gr(j)];
// 접수 마감일만 보여준다. 시험 접수일을 모르면 미정
const nodate=j=>j.exam?!j.reg&&!j.st:!j.end;
const chip=j=>nodate(j)?(j.state==='open'?'상시':'미정'):closed(j)?'마감':dd(j);
const meta=j=>j.exam?(j.st===2?'시험 끝':j.st===1||j.end!==j.reg&&j.reg?`${kd(j.exam)} 시험`:j.reg?`${kd(j.reg)} 접수 마감`:'접수일 미정'):[j.st?ST[j.st]:'',j.end?`${kd(j.end)} 마감${est(j)?' 예상':''}`:j.state==='open'?'':'일정 미정',gr(j)==='취업'?j.type:''].filter(Boolean).join(', ');
const logo=j=>`<span class="lo ${j.logo?'im':gc(j)}" aria-hidden="true">${j.logo?`<img src="img/logo/${esc(j.logo)}.svg" alt="">`:esc((/^(CJ|iF|GTQ|HSK|UX)/.exec(j.co)||[j.co[0]])[0])}</span>`;
const jobRow=j=>`<div class="li jr ${applied(j)||closed(j)?'off':''}"><span class="dc ${nodate(j)||closed(j)?'':gc(j)}">${chip(j)}</span>${logo(j)}<button class="t" data-job="${esc(j.id)}"><strong>${esc(nm(j))}</strong>${meta(j)?`<span class="sub">${esc(meta(j))}</span>`:''}</button>${heart(j)}</div>`;
const sorted=l=>l.sort((a,b)=>(applied(a)||!!closed(a))-(applied(b)||!!closed(b))||(a.end||'9')<(b.end||'9')&&-1||(a.end||'9')>(b.end||'9')&&1||(a.state==='watch')-(b.state==='watch')||b.fit-a.fit);

// 공부 자료: 할 일 문구에 맞는 자료를 찾는다
const mats=x=>Q.items.filter(q=>!S['r_'+q.id]?.v&&new RegExp(q.match).test(x));
const rd=q=>S['r_'+q.id]||{};
const openA=q=>q.url?`href="${esc(q.url)}" target="_blank" rel="noopener" data-open="${esc(q.id)}"`:'';
const matRow=(q,arc)=>{const t=q.url?'a':'button',o=rd(q);return`<div class="li"><${t} class="t" ${openA(q)}><strong>${esc(q.title)}</strong><span class="sub">${arc?`${kd(o.at)}에 읽음`:o.o&&!q.keep?'읽는 중':esc(q.meta)}</span>${arc&&o.m?`<span class="memo">${esc(o.m)}</span>`:''}</${t}>${arc?`<button class="ib" data-back="${esc(q.id)}" aria-label="${esc(q.title)} 다시 읽을 자료로">${icon('undo')}</button>`:q.keep?`<span class="ib" aria-hidden="true">${icon('out')}</span>`:`<button class="ib" data-ask="${esc(q.id)}" aria-label="${esc(q.title)} 다 읽음">${icon('ok')}</button>`}</div>`};
// 연 자료는 돌아왔을 때 다 읽었는지 묻고, 읽은 자료는 다 읽은 자료로 옮긴다
let asking='';
function opened(id){const q=Q.items.find(q=>q.id===id);if(!q||q.keep||rd(q).v)return;asking=id;if(ready)save('r_'+id,{...S['r_'+id],o:now()})}
function askSheet(id){const q=Q.items.find(q=>q.id===id);asking='';if(!q||rd(q).v)return;sheet(`<form class="stack" data-form="read" data-id="${esc(id)}">${top('다 읽었나요?',esc(q.title))}<input type="text" id="memo" maxlength="200" placeholder="기억할 점 한 줄 (안 써도 돼요)" aria-label="기억할 점" value="${esc(rd(q).m||'')}"><div class="row"><button type="button" class="btn g" data-shut>아직이에요</button><button class="btn pri g">읽었어요</button></div></form>`)}
const comeBack=()=>{if(document.visibilityState==='visible'&&asking&&!$('sheet').open){const id=asking;setTimeout(()=>{if(asking===id&&!$('sheet').open)askSheet(id)},350)}};
function reading(p){const x=[...p.s,...p.ex].map(full),fit=q=>x.some(t=>new RegExp(q.match).test(t)),pr=Q.items.filter(q=>q.keep),arc=Q.items.filter(q=>rd(q).v).sort((a,b)=>rd(a).at<rd(b).at?1:-1),un=Q.items.filter(q=>!q.keep&&!rd(q).v);
 const today=pr.filter(fit),ps=today.length?today:pr.filter(q=>!/reg/.test(q.id)).slice(0,4),l=[...new Set([...un.filter(q=>rd(q).o),...un.filter(fit),...un])].slice(0,4),old=un.find(q=>rd(q).o&&rd(q).o<now()),list=(a,k)=>`<div class="card list">${a.map(q=>matRow(q,k)).join('')}</div>`;
 return`<div class="seg" role="group" aria-label="자료">${[['','문제 풀기'],['r','읽을 자료'],['a',`다 읽은 자료 ${arc.length}`]].map(o=>`<button data-arc="${o[0]}" aria-pressed="${arcv===o[0]}">${o[1]}</button>`).join('')}</div>
 ${arcv==='a'?(arc.length?list(arc,1)+'<button class="btn" style="margin-top:10px;width:100%" data-exp>정리해서 복사</button>':'<p class="card empty">다 읽은 자료가 여기에 모여요.</p>')
 :arcv==='r'?(l.length?list(l):'<p class="card empty">자료를 모두 읽었어요.</p>'):list(ps)}
 ${old&&arcv!=='a'?`<div class="card askc"><strong>${esc(old.title)}</strong><p class="sub">${kd(rd(old).o)}에 열었어요. 다 읽었나요?</p><button class="btn pri" data-ask="${esc(old.id)}">확인하기</button></div>`:''}`}

// 화면 모드
const dark=()=>getComputedStyle(document.documentElement).colorScheme==='dark'||(document.documentElement.dataset.mode||document.documentElement.dataset.theme?false:matchMedia('(prefers-color-scheme:dark)').matches);
function setMode(m){const e=document.documentElement;if(m)e.dataset.mode=m;else delete e.dataset.mode;try{m?localStorage.setItem('mate-mode',m):localStorage.removeItem('mate-mode')}catch{}paintMode()}
const small=matchMedia('(max-width:760px)');
function panel(o){const e=document.documentElement,was=e.dataset.menu==='open';if(o===was)return;if(o)e.dataset.menu='open';else delete e.dataset.menu;$('dim').hidden=!o;$('main').inert=o;$('mn')?.setAttribute('aria-expanded',o);if(o)$('fold').focus({preventScroll:true});else $('mn')?.focus({preventScroll:true});foldA()}
small.addEventListener('change',()=>{panel(false);foldA()});
const foldA=()=>{if(small.matches){$('fold').setAttribute('aria-expanded',document.documentElement.dataset.menu==='open');$('fold').setAttribute('aria-label','메뉴 닫기');return}foldB()};
const foldB=()=>{const m=document.documentElement.dataset.side==='mini';$('fold').setAttribute('aria-expanded',!m);$('fold').setAttribute('aria-label',m?'메뉴 펴기':'메뉴 접기')};
function openQ(o){qo=o;const h=document.querySelector('.sh'),b=$('qb');h?.classList.toggle('open',o);if(b){b.innerHTML=icon(o?'x':'find');b.setAttribute('aria-label',o?'검색 닫기':'검색');b.setAttribute('aria-expanded',o)}if(o){$('q').tabIndex=0;$('q').focus()}else{b?.focus();if(q){q='';draw()}else $('q').tabIndex=-1}}
function paintMode(){document.querySelectorAll('[data-mt]').forEach(b=>{b.innerHTML=icon(dark()?'sun':'moon');b.setAttribute('aria-label',dark()?'밝은 화면으로':'어두운 화면으로')})}
// 시간표: 한 시간 높이가 같은 표에 분류별 색 블록
const CAT={w:'포폴',s:'공부',v:'자격증',a:'지원',p:'공모전'};
const cat=s=>{const x=s.x,c=S[s.id]?.c;return CAT[c]?c:/토익|중국어|HSK|GTQ|디자인기사|응시료/.test(x)?'v':/공모전/.test(x)?'p':/과제/.test(x)?'s':/지원서|자기소개|지원 동기|지원 현황|공고/.test(x)?'a':/인적성|모의|면접|발표|질문(?!지)|필기|틀린|유형|연습/.test(x)?'s':/지원|이력서|에세이|문항|접수|제출|채용|기업|직무|업무 조사/.test(x)?'a':'w'};
const name=s=>ed===s.id?`<input id="ined" type="text" maxlength="100" value="${esc(edv??s.x)}" aria-label="이름 고치기">`:`<button class="nm" id="nm_${s.id}" data-name="${s.id}" aria-label="${esc(s.x)}, 이름 고치기">${txt(s.k,s.done,s.x)}</button>`;
const links=(s,n)=>mats(full(s)).slice(0,n).map(q=>q.url?`<a class="lk" ${openA(q)}>${esc(q.title)}${icon('out')}</a>`:'').join('');
const addB='<button class="btn addb" data-add>할 일 추가</button>';
const lanes=l=>{let g=[],end=-1;const done=()=>{const n=Math.max(0,...g.map(s=>s.c))+1;g.forEach(s=>s.n=n)};l.forEach(s=>{if(g.length&&mins(s.a)>=end){done();g=[];end=-1}let c=0;while(g.some(o=>o.c===c&&mins(o.b)>mins(s.a)))c++;s.c=c;g.push(s);end=Math.max(end,mins(s.b))});done()};
const grid=(l,live,m)=>{if(!l.length)return'';const A=Math.floor(Math.min(...l.map(s=>mins(s.a)))/60),Z=Math.ceil(Math.max(...l.map(s=>mins(s.b)))/60),y=t=>`calc(var(--hr)*${(t-A*60)/60})`;
 // 시간이 겹치면 나란히 놓는다
 lanes(l);
 // 세부 할 일이 들어갈 만큼 한 시간 높이를 늘린다
 const need=s=>s.sub.length?66+s.sub.length*32:0,hr=Math.round(Math.min(124,Math.max(72,...l.filter(s=>s.sub.length).map(s=>need(s)/((mins(s.b)-mins(s.a))/60)))));
 return`<div class="lg cats">${Object.keys(CAT).map(k=>`<span class="tag c-${k}">${CAT[k]}</span>`).join('')}${addB}</div>${slide(`<div class="card ttb"><div class="tt" style="--hr:${hr}px;height:${y(Z*60)}">${[...Array(Z-A+1)].map((_,i)=>`<div class="hr" aria-hidden="true" style="top:${y((A+i)*60)}"><span>${String(A+i).padStart(2,'0')}:00</span></div>`).join('')}${m>=A*60&&m<=Z*60?`<div class="nowl" aria-hidden="true" style="top:${y(m)}"></div>`:''}<ul>${l.map(s=>{const n=mins(s.b)-mins(s.a);const L=s.sub.length,room=n/60*hr-need(s),fit=room>=0;return`<li class="blk c-${cat(s)} ${n<60?'sm':n<90?'md':''} ${s.done?'done':''} ${s===live&&!s.done?'cur':''}" style="top:${y(mins(s.a))};height:calc(var(--hr)*${n/60} - 2px);left:calc(54px + (100% - 54px)*${s.c/s.n});width:calc((100% - 54px)/${s.n} - ${s.c<s.n-1?3:0}px)">${L&&!fit?chk(s).replace(/data-time="[^"]*"/,`data-ds="${day}"`):chk(s)}<div class="bt">${name(s)}<div class="mt2"><button class="tm" data-time="${s.id}" aria-label="${s.a}부터 ${s.b}까지, 시간 고치기">${s.a}~${s.b}</button>${n>=60&&(!L||room>=28)?links(s,n>=90?2:1):''}</div>${L&&fit?subl(s):''}</div></li>`}).join('')}</ul></div></div>`)}`};

// 오늘 탭: 하루, 주간, 캘린더
const goal=d=>P.weeks[mon(d)]||'';
const todo=(l,edit)=>`<ul class="todo">${l.map(s=>`<li class="tb c-${cat(s)} ${s.done?'done':''}">${chk(s)}<div class="bt">${edit?name(s):`<span class="nm0">${txt(s.k,s.done,s.x)}</span>`}<div class="mt2">${s.a?(edit?`<button class="tm" data-time="${s.id}" aria-label="${s.a}부터 ${s.b}까지, 고치기">${s.a}~${s.b}</button>`:`<span class="tm">${s.a}~${s.b}</span>`):''}${links(s,1)}</div>${subl(s)}</div>${edit&&!s.a?`<button class="ib" data-del="${s.k}" aria-label="${esc(s.x)} 삭제">${icon('x')}</button>`:''}</li>`).join('')}</ul>`;
const menuB='<button class="ib mob mnb" id="mn" data-menu aria-controls="side" aria-expanded="false" aria-label="메뉴 열기">'+icon('side')+'</button>';
const step=(t,n,m)=>`<div class="dnav"><h1 aria-label="${t}"><span class="pc">${t}</span><span class="mob">${m}</span></h1><button class="ib" id="dprev" data-step="-1" aria-label="이전 ${n}">${icon('l')}</button><button class="ib" id="dnext" data-step="1" aria-label="다음 ${n}">${icon('r')}</button></div>`;
const ticker=()=>{const up=dues(),tk=h=>up.map(j=>`<button data-job="${esc(j.id)}" ${h?'tabindex="-1"':''}><b>${dd(j)}</b>${esc(nm(j))}${j.end===j.reg?' 접수':''}${est(j)?' 예상':''}</button>`).join('');return up.length?`<div class="tick2" aria-label="다가오는 마감"><div style="animation-duration:${up.length*9}s"><span>${tk()}</span><span aria-hidden="true">${tk(1)}</span></div></div>`:''};
const slide=h=>`<div class="${dir?'slide':''}" style="--dx:${dir*24}px">${h}</div>`;
const W={
day(){const p=slots(day),n=new Date,m=n.getHours()*60+n.getMinutes(),is=day===now(),live=is&&p.s.find(s=>m>=mins(s.a)&&m<mins(s.b));
 const row=s=>`<li class="${s.done?'done':''}">${box(s.k,s.done,s.x)}<span class="t">${name(s)}</span><button class="ib" data-del="${s.k}" aria-label="${esc(s.x)} 삭제">${icon('x')}</button></li>`;
 return`<div class="cols">${sec('time','시간표',slide(`${p.s.length?grid(p.s,live,is?m:-1):`<div class="lg cats">${addB}</div><p class="empty rest">${p.goal==='일정 없음'?'준비 기간이 아니에요.':'쉬는 날이에요.'}</p>`}${p.ex.length?`<ul class="card tl" style="margin-top:10px">${p.ex.map(row).join('')}</ul>`:''}`))}<aside>${sec('mat','자료',reading(p))}</aside></div>`},
week(){const ws=mon(day),T=now(),ds=[0,1,2,3,4,5,6].map(i=>add(ws,i)),ps=ds.map(d=>slots(d)),A=8,Z=22,y=t=>`calc(var(--hr)*${(t-A*60)/60})`,p=ps[ds.indexOf(day)],l=[...p.s,...p.ex];ps.forEach(p=>lanes(p.s));
 return`${goal(day)?`<p class="wgoal"><span>이번 주 목표</span>${esc(goal(day))}</p>`:''}${(one?h=>h:slide)(`<div class="card wg"><div class="wgh"><i></i>${ds.map(d=>`<button data-ds="${d}" class="${d===T?'now':''}" aria-label="${kd(d)} 보기">${wd(d)}<b>${par(d).getDate()}</b></button>`).join('')}</div><div class="tt" style="height:${y(Z*60)}">${[...Array(Z-A+1)].map((_,i)=>`<div class="hr" aria-hidden="true" style="top:${y((A+i)*60)}"><span>${String(A+i).padStart(2,'0')}:00</span></div>`).join('')}${ps.map((p,i)=>p.s.filter(s=>mins(s.b)>A*60&&mins(s.a)<Z*60).map(s=>{const a=Math.max(A*60,mins(s.a)),n=Math.min(Z*60,mins(s.b))-a;return`<button class="wb c-${cat(s)} ${s.done?'done':''} ${n<=30?'xs':n<=90?'md':''}" data-ds="${ds[i]}" aria-label="${kd(ds[i])} ${s.a} ${esc(s.x)}" style="top:${y(a)};height:calc(var(--hr)*${n/60} - 2px);left:calc(54px + (100% - 54px)*${(i+s.c/s.n)/7} + 2px);width:calc((100% - 54px)/${7*s.n} - 4px)"><span>${esc(s.x)}${n>90&&s.sub.length?`<small>${s.sub.map(x=>`<em class="${s.ok.includes(x)?'on':''}">${esc(x)}</em>`).join('')}</small>`:''}</span></button>`}).join('')).join('')}</div></div>
 <div class="wm"><div class="week">${ds.map((d,i)=>`<button data-wd="${d}" aria-pressed="${d===day}" class="${d===T?'now':''}" aria-label="${kd(d)}">${wd(d)}<b>${par(d).getDate()}</b></button>`).join('')}</div>${(one?slide:h=>`<div>${h}</div>`)(`<div class="wday"><h2>${kd(day)} ${wd(day)}요일</h2>${addB}</div>${l.length?todo(l,1):'<p class="empty rest">쉬는 날이에요.</p>'}`)}</div>`)}`},
cal(){const T=now(),f=month+'-01',last=iso(new Date(+month.slice(0,4),+month.slice(5),0));let h='';
 for(let w=mon(f);w<=last;w=add(w,7))h+=`<div class="g7 pl">${[0,1,2,3,4,5,6].map(i=>{const d=add(w,i),r=rate(d),l=lines(d);return`<button data-ds="${d}" class="${d===T?'now':''} ${d.slice(0,7)===month?'':'out'} ${r[1]&&r[0]===r[1]?'full':''}" aria-label="${kd(d)} ${esc(l.map(x=>x[1]).join(', '))}"><b>${par(d).getDate()}</b>${l.map(x=>`<em class="${x[0]} ${x[2]===1?'ev1':x[2]?'rt':''}"><i>${esc(x[1])}</i></em>`).join('')}</button>`}).join('')}</div>`;
 return slide(`<div class="card cal mcal"><div class="g7 dow">${[...'월화수목금토일'].map(w=>`<span>${w}</span>`).join('')}</div>${h}</div>`)}};
// 캘린더 한 칸에 적을 글: 마감과 시험, 그날의 큰일, 목표, 저녁 공부 순서
function lines(d){const w=par(d).getDay(),e=P.days[d]||P.rules.find(r=>d>=r.from&&d<=r.to)?.week[w],p=dayPlan(d);if(p.goal==='일정 없음')return[];
 const must=dayJobs(d).filter(([j])=>j.exam||j.like).map(([j,t])=>[gc(j),nm(j)+t,1]),rest=[];
 const put=(c,x)=>{const m=/접수|제출|마감|시험 보기|점수 확인/.test(x)&&!/전날/.test(x);if(m&&must.some(y=>/접수 마감/.test(y[1])&&/접수/.test(x)))return;(m?must:rest).push([c,x,m?1:0])};
 (P.extra[d]||[]).forEach(o=>put('c-'+cat({x:o[2]}),o[2].replace(/(\S{2,})하기$/,'$1')));
 if(e&&!e.rest){if(!(e.only&&dayJobs(d).some(([j])=>j.exam===d)))/제출/.test(e.goal)?must.push([LB[e.label]||'c-w',e.goal,1]):rest.push([LB[e.label]||'c-w',e.goal,0])}else if(e?.rest)rest.push(['c-l',e.goal,0]);
 const t=e?.tasks||[];t.forEach(x=>{const y=typeof x==='string'?[x]:x?x.sub||[x.x]:[];y.filter(z=>/제출하기/.test(z)&&!/제출/.test(e.goal)).forEach(z=>{const g=typeof x==='object'&&x&&!z.startsWith(x.x.split(' ')[0])?x.x.split(' ')[0]+' '+z:z;must.push(['c-a',g.replace(/(\S{2,})하기$/,'$1'),1])})});
 Object.keys(S).filter(k=>k.startsWith('c_')&&S[k].d===d).forEach(k=>put('c-'+cat({x:S[k].x,id:k}),S[k].x));
 const v=!e?.only&&p.s.find(s=>s.a==='19:00'||s.a==='13:30'&&w===6);if(v)rest.push(['c-'+cat({x:v.x}),v.x,2]);return[...must,...rest].slice(0,8)}
const narrow=matchMedia('(max-width:599px)'),view=()=>narrow.matches&&vw==='day'?'week':vw;narrow.addEventListener('change',()=>draw());
const V={
today(){const vw=view();month=month||now().slice(0,7);const ws=mon(day),t=vw==='day'?`${kd(day)} ${wd(day)}요일`:vw==='week'?wkLabel(ws):`${+month.slice(0,4)}년 ${+month.slice(5)}월`,md=d=>+d.slice(5,7)+'.'+ +d.slice(8),m=vw==='day'?`${kd(day)} ${wd(day)}`:vw==='week'?wkLabel(ws):t;
 return`<div class="vbar">${menuB}${step(t,{day:'날',week:'주',cal:'달'}[vw],m)}<div class="vic" role="group" aria-label="보기">${[['day','하루','day'],['week','주간','week'],['cal','캘린더','plan']].filter(v=>v[0]!=='day'||!narrow.matches).map(v=>`<button data-vw="${v[0]}" id="vw_${v[0]}" aria-pressed="${vw===v[0]}" aria-label="${v[1]}" title="${v[1]}">${icon(v[2])}</button>`).join('')}</div></div>${ticker()}${W[vw]()}`},
jobs(){const T=now(),fs=[['all','전체'],['취업','취업'],['공모전','공모전'],['자격증','자격증']];
 const l=jobs().filter(j=>(jf==='all'||gr(j)===jf)&&(!lo||j.like)&&(!q||(nm(j)+j.type+j.size).toLowerCase().includes(q.toLowerCase())));
 const KS=['취업','공모전','자격증'],kind=j=>!nodate(j)?'':j.state==='open'?'상시':'미정',list=(t,x,k='')=>x.length?sec('j'+t+k,t+(k?' '+k:''),`<h2 class="jh"><span class="tag ${gc(x[0])} gh">${t}${k?` ${k}`:''}</span><span class="sub">${x.length}</span></h2><div class="card list">${sorted(x).map(jobRow).join('')}</div>`):'',parts=(t,x,ks)=>ks.map(k=>list(t,x.filter(j=>kind(j)===k),k)).join(''),g=t=>parts(t,l.filter(j=>gr(j)===t),['','상시','미정']);let body,ab=`<div class="vic" role="group" aria-label="보기"><button data-jv="1" id="jv1" aria-pressed="${jv==='1'}" aria-label="캘린더" title="캘린더">${icon('plan')}</button><button data-jv="w" id="jvw" aria-pressed="${jv==='w'}" aria-label="주간" title="주간">${icon('week')}</button><button data-jv="" id="jv0" aria-pressed="${!jv}" aria-label="목록" title="목록">${icon('list')}</button></div>`;
 if(jv){if(!jm)jm=T.slice(0,7);const f=jm+'-01',last=iso(new Date(+jm.slice(0,4),+jm.slice(5),0)),ev=l.flatMap(j=>j.exam?[...(j.reg?[{j,s:j.reg,e:j.reg,t:nm(j)+' 접수 마감'}]:[]),{j,s:j.exam,e:j.exam,t:nm(j)+(/시험|도전/.test(j.title)?'':' 시험')}]:j.end?[{j,s:j.start||j.end,e:j.end,t:nm(j)+(j.start?'':' 마감')}]:[]).sort((a,b)=>a.s<b.s?-1:a.s>b.s?1:0),nd=sorted(l.filter(j=>!j.end)),rest=()=>{const x=KS.map(t=>parts(t,nd.filter(j=>gr(j)===t),['상시'])).join(''),y=KS.map(t=>parts(t,nd.filter(j=>gr(j)===t),['미정'])).join('');return`<div class="${x&&y?'half':''} jl">${x?`<div>${x}</div>`:''}${y?`<div>${y}</div>`:''}</div>`};let rows='';
  if(jv==='w'){if(!jw)jw=mon(T);const we=add(jw,6),pt=l.flatMap(j=>j.exam?[...(j.reg?[[j.reg,'접수 마감',j]]:[]),[j.exam,'시험',j]]:[...(j.start?[[j.start,'시작',j]]:[]),...(j.end?[[j.end,'마감',j]]:[])]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0),nx=pt.find(x=>x[0]>we),has=pt.some(x=>x[0]>=jw&&x[0]<=we),run=sorted(l.filter(j=>!j.exam&&j.start&&j.start<jw&&j.end>we));
   body=`<div class="vbar jnav"><div class="dnav"><h1>${wkLabel(jw)}</h1><button class="ib" data-jwk="-7" aria-label="이전 주">${icon('l')}</button><button class="ib" data-jwk="7" aria-label="다음 주">${icon('r')}</button></div></div>${slide(`<div class="card jwk">${[0,1,2,3,4,5,6].map(i=>{const d=add(jw,i),x=pt.filter(p=>p[0]===d);return`<div class="jwd ${d===T?'now':''}"><span class="jwh">${wd(d)}<b>${par(d).getDate()}</b></span><div>${x.map(([,k,j])=>`<button class="jwe ${gc(j)} ${applied(j)?'off':''}" data-job="${esc(j.id)}"><i class="${k==='시작'?'st':''}">${k==='접수 마감'?'접수<u> 마감</u>':k}</i>${est(j)?'<em>예상</em>':''}<span>${esc(j.co)}<small>${esc(nm(j).replace(j.co,'').trim())}</small></span></button>`).join('')}</div></div>`}).join('')}</div>`)}${!has&&nx?`<button class="btn jnx" data-jgo="${mon(nx[0])}">다음 일정 ${kd(nx[0])} ${esc(nm(nx[2]))} ${nx[1]}${icon('r')}</button>`:''}${run.length?sec('jrun','접수 중',`<h2 class="jh">접수 중 <span class="sub">${run.length}</span></h2><div class="card list">${run.map(jobRow).join('')}</div>`):''}${rest()}`}
  else{
  for(let w=mon(f);w<=last;w=add(w,7)){const we=add(w,6),lane=[];
   rows+=`<div class="g7 wkr">${[0,1,2,3,4,5,6].map(i=>{const d=add(w,i);return`<span class="d ${d===T?'now':''} ${d.slice(0,7)===jm?'':'out'}" style="grid-column:${i+1}"><b>${par(d).getDate()}</b></span>`}).join('')}${ev.filter(x=>x.s<=we&&x.e>=w).map(x=>{const c=Math.max(0,diff(x.s,w)),z=Math.min(6,diff(x.e,w));let k=0;while(lane[k]>=c)k++;lane[k]=z;return`<button class="ev ${gc(x.j)} ${est(x.j)?'x':''} ${applied(x.j)?'off':''} ${x.s<w?'a':''} ${x.e>we?'z':''}" style="grid-column:${c+1}/${z+2};grid-row:${k+2}" data-job="${esc(x.j.id)}">${esc(x.t)}${est(x.j)?' 예상':''}</button>`}).join('')}</div>`}
  body=`<div class="vbar jnav"><div class="dnav"><h1>${+jm.slice(0,4)}년 ${+jm.slice(5)}월</h1><button class="ib" data-jmon="-1" aria-label="이전 달">${icon('l')}</button><button class="ib" data-jmon="1" aria-label="다음 달">${icon('r')}</button></div></div>${slide(`<div class="card cal"><div class="g7 dow">${[...'월화수목금토일'].map(w=>`<span>${w}</span>`).join('')}</div>${rows}</div>`)}${rest()}`}}
 else{const a=g('취업'),b=g('공모전')+g('자격증');body=l.length?`<div class="${a&&b?'half':''} jl">${a?`<div>${a}</div>`:''}${b?`<div>${b}</div>`:''}</div>`:`<p class="card empty">${lo?'하트를 누른 공고가 없어요.':'맞는 공고가 없어요.'}</p>`;}
 return`<div class="head sh ${qo?'open':''}">${menuB}<h1>공고</h1><div class="sbox"><input type="search" id="q" placeholder="회사나 직무 검색" aria-label="공고 검색" value="${esc(q)}" ${qo?'':'tabindex="-1"'}><button class="ib" id="qb" data-qo aria-expanded="${qo}" aria-label="${qo?'검색 닫기':'검색'}">${icon(qo?'x':'find')}</button></div></div>
 <div class="jbar"><div class="scroll">${fs.map(f=>`<button class="chip" data-jf="${f[0]}" aria-pressed="${jf===f[0]}">${f[1]}</button>`).join('')}</div><div class="jt"><button class="btn lob" id="lob" data-lo aria-pressed="${lo}">${icon('heart')}관심만</button></div></div><div class="jbody ${jv?'':'jls'}">${body}${ab}</div>`},
portfolio(){const on=f=>!!S['x_'+f[0]];
 const row=(f,c)=>`<div class="li ${on(f)?'done':''}">${box('x_'+f[0],on(f),f[2])}<span class="t"><span class="row" style="flex-wrap:wrap">${txt('x_'+f[0],on(f),f[2])}${c?`<span class="pill">${esc(f[1])}</span>`:''}</span></span></div>`;
 const grp=(id,t,x,c)=>x.length?sec(id,t,`<h2>${esc(t)}<span class="sub">${x.filter(on).length}/${x.length}</span></h2><div class="card list">${x.map(f=>row(f,c)).join('')}</div>`):'';
 return`<div class="head">${menuB}<h1>포트폴리오<span class="pc"> 고칠 점</span></h1><a class="btn pri" href="https://hyn113.github.io/portfolio-hongyena/" target="_blank" rel="noopener">사이트 열기</a></div>
 <div class="half top0"><div>${grp('urgent','먼저 고치기',F.fixes.filter(f=>f[3]),1)}${grp('all','공통',F.fixes.filter(f=>!f[3]&&f[1]==='공통'))}</div><div>${F.projects.map((p,i)=>grp('f'+i,p[0],F.fixes.filter(f=>!f[3]&&f[1]===p[0]))).join('')}</div></div>`}};

const tab=()=>{const h=location.hash.slice(1);return h==='apply'?'jobs':V[h]?h:'today'};if(location.hash==='#plan')vw='cal';try{localStorage.removeItem('mate-notion')}catch{}
let drawing=false;
function draw(){if(!P)return;if(ed&&$('ined'))edv=$('ined').value;drawing=true;try{paint()}finally{drawing=false}}
function paint(){const t=tab(),M=$('main'),a=document.activeElement,f=a?.id,sel=a?.selectionStart,keep={},old={},tv=t+(t==='today'?view():''),same=M.dataset.t===tv;
 document.querySelectorAll('#newt,#newc').forEach(e=>keep[e.id]=e.value);document.querySelectorAll('[data-h]').forEach(e=>old[e.dataset.h]=[e.style.width,e.style.height]);const sc=[...document.querySelectorAll('.phs,.scroll')].map(e=>e.scrollLeft);
 $('nav').innerHTML=TABS.map(([k,n])=>`<a href="#${k}" title="${n}" ${k===t?'aria-current="page"':''}>${icon(k)}<span>${n}</span></a>`).join('');
 M.innerHTML=V[t]();M.dataset.t=tv;just='';dir=0;one=false;
 if(!same){M.classList.remove('enter');void M.offsetWidth;M.classList.add('enter');setTimeout(()=>M.classList.remove('enter'),600)}
 // 막대는 이전 길이에서 새 길이로
 document.querySelectorAll('[data-h]').forEach(e=>{const o=old[e.dataset.h]||(same?null:['0%','0%']);if(!o)return;const n=[e.style.width,e.style.height];if(o[0]===n[0]&&o[1]===n[1])return;if(n[0])e.style.width=o[0]||'0%';if(n[1])e.style.height=o[1]||'0%';void e.offsetWidth;if(n[0])e.style.width=n[0];if(n[1])e.style.height=n[1]});
 fitT();
 for(const k in keep)if($(k))$(k).value=keep[k];const ph=document.querySelector('.phs'),cu=document.querySelector('.phs .cur');
 if(same)document.querySelectorAll('.phs,.scroll').forEach((e,i)=>e.scrollLeft=sc[i]||0);else if(cu)ph.scrollLeft=cu.offsetLeft-ph.offsetLeft-parseFloat(getComputedStyle(ph).paddingLeft);
 const ss=[...document.querySelectorAll('[data-toc]')],h=ss.length>2?ss.map(e=>`<a href="#" data-go="${e.id}"><span>${esc(e.dataset.toc)}</span></a>`).join(''):'';if($('toc').dataset.h!==h){$('toc').innerHTML=h;$('toc').dataset.h=h}$('tocb').hidden=!h;spy();
 if(f&&$(f)&&!$('sheet').open&&!$('toc').contains($(f))){$(f).focus({preventScroll:true});if(sel!=null)try{$(f).setSelectionRange(sel,sel)}catch{}}}
// 글이 두 줄로 바뀌어 잘리면 한 시간 높이를 더 늘린다
function fitT(){const t=document.querySelector('.ttb .tt');if(!t)return;t.dataset.hr??=parseFloat(t.style.getPropertyValue('--hr'))||72;let h=+t.dataset.hr;t.style.setProperty('--hr',h+'px');const b=[...t.querySelectorAll('.blk')].filter(e=>e.querySelector('.subs'));const k=Math.max(1,...b.map(e=>(e.querySelector('.bt').scrollHeight+4)/e.clientHeight));if(k>1)t.style.setProperty('--hr',Math.min(190,Math.ceil(h*k))+'px')}
addEventListener('resize',fitT);
function spy(){const e=[...document.querySelectorAll('#toc a')];if(!e.length)return;let k=0;if(innerHeight+scrollY>=document.documentElement.scrollHeight-4&&scrollY>0)k=e.length-1;else e.forEach((x,i)=>{if($(x.dataset.go)?.getBoundingClientRect().top<innerHeight*.3)k=i});e.forEach((x,i)=>x.classList.toggle('on',i===k))}
function toc(o){$('toc').classList.toggle('open',o);$('tocb').setAttribute('aria-expanded',o)}

// 창
function sheet(h){const d=$('sheet');d.innerHTML=h;if(!d.open)d.showModal()}
const shut=()=>$('sheet').close();
const top=(t,u)=>`<div class="row" style="align-items:start"><div class="g"><h1 id="sheetT">${t}</h1><p class="sub">${u}</p></div><button type="button" class="ib" style="margin:-8px -8px 0 0" data-shut aria-label="닫기">${icon('x')}</button></div>`;
const dayJobs=d=>jobs().flatMap(j=>applied(j)?[]:j.exam?(j.reg===d&&!j.st?[[j,' 접수 마감']]:j.exam===d?[[j,/시험|도전/.test(j.title)?'':' 시험']]:[]):j.end===d?[[j,est(j)?' 마감 예상':' 마감']]:[]);
function daySheet(d){const p=slots(d),l=[...p.s,...p.ex],j=dayJobs(d);
 sheet(`<div class="stack" data-dsheet="${d}">${top(`${kd(d)} ${wd(d)}요일`,p.goal==='일정 없음'?'준비 기간이 아니에요.':esc(p.goal))}${j.length?`<div class="wrap">${j.map(([j,t])=>`<button class="pill ${gc(j)} vv" data-job="${esc(j.id)}">${esc(nm(j))}${t}</button>`).join('')}</div>`:''}
 ${l.length?todo(l):'<p class="empty">쉬는 날이에요.</p>'}<div class="row"><button class="btn g" data-day="${d}">이 날 열기</button></div></div>`)}
function addSheet(){const k=jf==='all'?'취업':jf;sheet(`<form class="stack" data-form="co">${top('공고 추가','마감일은 몰라도 괜찮아요')}<input type="text" id="newc" maxlength="60" placeholder="예: 라인 프로덕트 디자이너" aria-label="이름"><input type="date" id="newd" aria-label="마감일"><div class="wrap" role="group" aria-label="분류">${[['취업','a'],['공모전','p'],['자격증','v']].map(([t,c])=>`<button type="button" class="chip cc c-${c}" data-cc="${t}" aria-pressed="${k===t}">${t}</button>`).join('')}</div><button class="btn pri">추가</button></form>`);$('newc').focus()}
function jobSheet(id){const j=jobs().find(j=>j.id===id);if(!j)return;
 sheet(`<div class="stack"><div class="row" style="align-items:start"><div class="g"><h1 id="sheetT"><span class="pill dd">${chip(j)}</span>${esc(nm(j))}</h1><div class="wrap" style="margin-top:10px">${chips(j)}</div></div><button type="button" class="ib" style="margin:-8px -8px 0 0" data-shut aria-label="닫기">${icon('x')}</button></div>
 ${j.exam?`<dl>${j.reg?`<div><dt>접수</dt><dd>${kd(j.reg)}(${wd(j.reg)})까지</dd></div>`:''}<div><dt>시험</dt><dd>${kd(j.exam)}(${wd(j.exam)})${est(j)?' 예상':''}</dd></div></dl>`:span(j)}${j.use?`<p class="tip">${esc(j.use)}</p>`:''}
 <div class="wrap" role="group" aria-label="상태">${(j.exam?CT:ST).map((s,i)=>`<button class="chip" id="sc${i}" data-st="${i}" data-id="${esc(id)}" aria-pressed="${j.st===i}">${s}</button>`).join('')}</div>
 <div class="row">${j.own?`<button class="btn" data-out="${esc(id)}">삭제</button>`:''}${j.url?`<a class="btn pri g" href="${esc(j.url)}" target="_blank" rel="noopener">${j.exam?'접수 사이트':j.type==='공모전'?'공식 페이지':'채용 공고'}</a>`:'<span class="g"></span>'}${heart(j).replace('hb_','hs_').replace('class="ib','class="ib hb')}</div></div>`)}
const HH=[...Array(24)].map((_,i)=>String(i).padStart(2,'0')),MM=['00','15','30','45'];
function timeSheet(id){const n=new Date,h=Math.min(22,Math.max(8,day===now()?n.getHours()+1:9)),z=x=>String(x).padStart(2,'0'),s=id?slots(day).s.find(s=>s.id===id):{a:z(h)+':00',b:z(h+1)+':00'};if(!s)return;
 const w=(k,l,n)=>`<div class="wh" id="${k}" tabindex="0" role="listbox" aria-label="${n}">${l.map(x=>`<button type="button" role="option" tabindex="-1" data-wh="${k}" data-v="${x}">${x}</button>`).join('')}</div>`;
 sheet(`<form class="stack" data-form="time" data-id="${id||''}">${top(id?'할 일 고치기':'할 일 추가',id?esc(s.x):kd(day))}${id?'':'<input type="text" id="newt" maxlength="100" placeholder="무엇을 할까요?" aria-label="할 일 이름">'}<label class="sublab"><span class="sub">세부 할 일, 한 줄에 하나씩</span><textarea id="news" rows="${Math.max(2,Math.min(6,(s.sub||[]).length+1))}" placeholder="예: 표지 만들기">${esc((s.sub||[]).join('\n'))}</textarea></label><div class="wrap" role="group" aria-label="분류">${Object.keys(CAT).map(k=>`<button type="button" class="chip cc c-${k}" data-cc="${k}" aria-pressed="${(id?cat(s):'w')===k}">${CAT[k]}</button>`).join('')}</div><div class="dial"><div><span class="sub">시작</span><div class="ws">${w('ah',HH,'시작 시')}<b>:</b>${w('am',MM,'시작 분')}</div></div><div><span class="sub">끝</span><div class="ws">${w('bh',HH,'끝 시')}<b>:</b>${w('bm',MM,'끝 분')}</div></div></div><div class="row">${s.own?`<button type="button" class="btn" data-del="${s.k}">삭제</button>`:''}<button class="btn pri g">${id?'저장':'추가'}</button></div></form>`);
 const set=(k,l,v)=>{const e=$(k);e.scrollTop=Math.max(0,l.indexOf(v))*44;mark(e);e.onscroll=()=>mark(e)},q=t=>MM[Math.min(3,Math.round(+t/15))];
 set('ah',HH,s.a.slice(0,2));set('am',MM,q(s.a.slice(3)));set('bh',HH,s.b.slice(0,2));set('bm',MM,q(s.b.slice(3)));if(!id)$('newt').focus()}
const mark=e=>{const i=Math.round(e.scrollTop/44);[...e.children].forEach((x,k)=>{x.classList.toggle('on',k===i);x.setAttribute('aria-selected',k===i)})};
const wv=k=>$(k).querySelector('.on')?.dataset.v;
function endEdit(ok){const i=$('ined'),id=ed;if(!id)return;const v=i?.value.trim();ed='';edv=null;if(ok&&v&&v!==(S[id]?.x||[...slots(day).s,...slots(day).ex].find(s=>s.id===id)?.x))save(id,{...S[id],x:v});else draw()}
document.addEventListener('click',e=>{if(e.target===$('sheet'))return shut();if(e.target===$('dim')||e.target.closest('#nav a'))panel(false);const ol=e.target.closest('a[data-open]');if(ol)opened(ol.dataset.open);if(e.target.closest('#nav a[href="#today"]')){vw='day';day=now();if(tab()==='today'){draw();scrollTo(0,0)}}const go=e.target.closest('[data-go]');if(go){e.preventDefault();const x=$(go.dataset.go);x?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});const h=x?.querySelector('h2');h?.classList.remove('flash');void x?.offsetWidth;h?.classList.add('flash');toc(false);go.blur();return}if(!e.target.closest('#toc,#tocb'))toc(false);const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.vw&&d.vw!==view()){vw=d.vw;draw();scrollTo(0,0)}if(d.ds)daySheet(d.ds);if(d.wd){day=d.wd;draw()}if('jv'in d){jv=d.jv;draw()}if('addj'in d)addSheet();if('lo'in d){lo=!lo;draw()}
 if(d.step){const n=+d.step;dir=n;const vw=view();if(vw==='cal')month=iso(new Date(+month.slice(0,4),month.slice(5)-1+n,1)).slice(0,7);else day=add(day,vw==='week'?n*7:n);draw()}
 if(d.day){if($('sheet').open)shut();dir=0;vw='day';day=d.day;if(tab()!=='today')location.hash='today';else draw()}
 if('menu'in d)panel(true);if(b.id==='fold'&&small.matches)panel(false);else if(b.id==='fold'){const e=document.documentElement,o=e.dataset.side!=='mini';if(o)e.dataset.side='mini';else delete e.dataset.side;try{localStorage.setItem('mate-side',o?'mini':'')}catch{}foldA()}if('mt'in d)setMode(dark()?'light':'dark');if('arc'in d){arcv=d.arc;draw()}if(d.ask)askSheet(d.ask);if(d.back){const o=S['r_'+d.back];if(save('r_'+d.back,null))toast('읽을 자료로 옮겼어요.',()=>save('r_'+d.back,o))}
 if('exp'in d){const t=Q.items.filter(q=>rd(q).v).map(q=>`- ${q.title}${q.url?' '+q.url:''}\n  읽은 날: ${rd(q).at}${rd(q).m?'\n  기억할 점: '+rd(q).m:''}`).join('\n');(navigator.clipboard?.writeText('읽은 자료\n'+t)||Promise.reject()).then(()=>toast('복사했어요. 노션이나 메모에 붙여넣으세요.'),()=>toast('복사하지 못했어요.'))}

 if(d.jf){jf=d.jf;draw()}
 if(d.jwk){jw=add(jw,+d.jwk);dir=+d.jwk;draw()}if(d.jgo){dir=1;jw=d.jgo;draw()}if(d.jmon){const x=new Date(+jm.slice(0,4),jm.slice(5)-1+ +d.jmon,1);jm=iso(x).slice(0,7);jd='';dir=+d.jmon;draw()}
 if(d.heart){const j=jobs().find(j=>j.id===d.heart),o=$('sheet').open;just='h_'+j.id;if(save('h_'+j.id,{v:j.like?0:1})&&o){just='h_'+j.id;jobSheet(j.id);just='';$('hs_'+j.id)?.focus()}}
 if(b.id==='tocb')toc(!$('toc').classList.contains('open'));
 if(d.job)jobSheet(d.job);if(d.name){ed=d.name;edv=null;draw();const i=$('ined');i?.focus();i?.select()}if(d.time)timeSheet(d.time);if(d.wh){$(d.wh).scrollTo({top:[...b.parentNode.children].indexOf(b)*44,behavior:'smooth'})}
 if('qo'in d)openQ(!qo);if(d.cc)document.querySelectorAll('[data-cc]').forEach(x=>x.setAttribute('aria-pressed',x===b));if('add'in d)timeSheet('');
 if('shut'in d)shut();
 if(d.out){const n=S[d.out];if(save(d.out,null)){shut();toast('삭제했어요.',()=>save(d.out,n))}}
 if(d.st&&save('a_'+d.id,{st:+d.st})){jobSheet(d.id);$('sc'+d.st)?.focus();if(d.st==='2'&&!/^ex-/.test(d.id))toast('지원 완료로 표시했어요.')}
 
 if(d.del){const o=S[d.del];if(save(d.del,null)){shut();toast('삭제했어요.',()=>save(d.del,o))}}
 if(b.parentNode===$('toast')){$('toast').hidden=true;undo?.()}});
document.addEventListener('change',e=>{const u=e.target.dataset?.sub;if(u){const d=document.querySelector('#sheet[open] [data-dsheet]')?.dataset.dsheet||day,p=slots(d),s=[...p.s,...p.ex].find(s=>s.id===u);if(!s)return;const t=s.sub[+e.target.dataset.i],ok=e.target.checked?[...s.ok,t]:s.ok.filter(x=>x!==t),o={...S[u],s:ok};if(ok.length===s.sub.length)o.v=1;else delete o.v;const f=e.target.id;save(u,o);if($('sheet').open){daySheet(d);document.querySelector('#sheet [id="'+f+'"]')?.focus()}return}const k=e.target.dataset?.done;if(!k)return;const on=e.target.checked,o={...S[k]};just=k;if(on)o.v=1;else delete o.v;save(k,Object.keys(o).length?o:null);const w=document.querySelector('#sheet [data-dsheet]');if($('sheet').open&&w){just=k;daySheet(w.dataset.dsheet);just='';$(k)?.focus()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;draw()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset;
 if(f.form==='time'){const a=wv('ah')+':'+wv('am'),z=wv('bh')+':'+wv('bm'),x=$('newt')?.value.trim();if($('newt')&&!x){$('newt').focus();return toast('할 일을 적어 주세요.')}if(mins(z)<=mins(a))return toast('끝나는 시간을 시작보다 늦게 골라 주세요.');const k=f.id||'c_'+Date.now(),c=document.querySelector('[data-cc][aria-pressed=true]')?.dataset.cc;const sub=[...new Set($('news').value.split('\n').map(t=>t.trim()).filter(Boolean))].slice(0,20),was=f.id&&slots(day).s.find(s=>s.id===f.id),o=f.id?{...S[k],a,b:z,c}:{d:day,x,a,b:z,c};if(sub.join('\n')!==(was?.sub||[]).join('\n')){o.sub=sub;if(sub.length){o.s=was?sub.filter(t=>was.ok.includes(t)):[];if(o.s.length===sub.length)o.v=1;else delete o.v}else delete o.s}if(save(k,o))shut()}
 if(f.form==='read'){const m=$('memo').value.trim(),o=S['r_'+f.id];if(save('r_'+f.id,{...o,o:o?.o||now(),v:1,at:now(),...(m?{m}:{})})){shut();toast('다 읽은 자료로 옮겼어요.',()=>save('r_'+f.id,o||null))}}
 if(f.form==='co'){const x=$('newc').value.trim(),k=document.querySelector('[data-cc][aria-pressed=true]').dataset.cc,end=$('newd').value;if(!x)return toast('이름을 적어 주세요.');if(save('n_'+Date.now(),{co:x,...(k==='취업'?{}:{type:k}),...(end?{end}:{})})){shut();toast('추가했어요.')}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')panel(false);if(e.target.id==='q'&&e.key==='Escape'){e.preventDefault();openQ(false)}if(e.target.id==='ined'&&!e.isComposing){if(e.key==='Enter'){e.preventDefault();endEdit(true)}else if(e.key==='Escape')endEdit(false)}});
document.addEventListener('focusout',e=>{if(e.target.id==='ined'&&!drawing&&document.hasFocus())setTimeout(()=>{if(document.activeElement?.id!=='ined')endEdit(true)})});
document.addEventListener('visibilitychange',comeBack);addEventListener('focus',comeBack);$('sheet').addEventListener('close',comeBack);
addEventListener('scroll',spy,{passive:true});
// 스크롤이 멈출 때 가는 방향의 소제목이 가까우면 그 자리에 건다. 한 번 걸린 곳으로 되돌리지는 않는다
let y0=0,rest=0,way=0,touch=false,sett,caught=null;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function settle(){if(touch||$('sheet').open||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))return;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;if(Math.abs(y-rest)<8||y<4||y>max-4){rest=y;return}
 const reach=Math.min(170,innerHeight*.22),off=parseFloat(getComputedStyle(document.querySelector('.sec')||document.body).scrollMarginTop)||16;let best=null,bd=1e9;
 document.querySelectorAll('.sec').forEach(e=>{const t=Math.min(max,y+e.getBoundingClientRect().top-off),d=(t-y)*way;if(Math.abs(t-rest)<8)return;if(d>-50&&d<reach&&Math.abs(d)<bd){best=[e,t];bd=Math.abs(d)}});
 if(!best){rest=y;return}rest=best[1];scrollTo({top:best[1],behavior:calm()?'auto':'smooth'});const h=best[0].querySelector('h2');if(h&&caught!==best[0].id&&!calm()){caught=best[0].id;h.classList.remove('hook');void h.offsetWidth;h.classList.add('hook')}}
addEventListener('scroll',()=>{const y=scrollY;if(y!==y0)way=y>y0?1:-1;y0=y;clearTimeout(sett);sett=setTimeout(settle,130)},{passive:true});
addEventListener('touchstart',()=>{touch=true;clearTimeout(sett)},{passive:true});for(const t of['touchend','touchcancel'])addEventListener(t,()=>{touch=false;clearTimeout(sett);sett=setTimeout(settle,130)},{passive:true});
// 옆으로 넘기기: 달력은 달, 주간은 주, 하루 일정은 하루씩. 손가락과 트랙패드 모두
const ZS='#s-time,.wm,.wg,.mcal,.jwk,.card.cal,.dnav';
const zone=t=>$('sheet').open||t.closest?.('input,textarea')?null:t.closest?.(ZS);
function turn(z,n){dir=n;if(tab()==='jobs'){if(jv==='w')jw=add(jw,n*7);else jm=iso(new Date(+jm.slice(0,4),jm.slice(5)-1+n,1)).slice(0,7)}
 else if(view()==='cal')month=iso(new Date(+month.slice(0,4),month.slice(5)-1+n,1)).slice(0,7);
 else if(view()==='day')day=add(day,n);
 else if(z.matches('.wm')){one=true;day=add(day,n)}else day=add(day,n*7);
 draw()}
let sw=null;
addEventListener('touchstart',e=>{const p=e.touches[0],z=e.touches.length===1&&p.clientX>18&&zone(e.target);sw=z?{z,x:p.clientX,y:p.clientY,t:e.timeStamp,d:0,on:0}:null},{passive:true});
addEventListener('touchmove',e=>{if(!sw)return;if(e.touches.length>1){sw.z.style.cssText=sw.css||'';sw=null;return}const p=e.touches[0],dx=p.clientX-sw.x,dy=p.clientY-sw.y;
 if(!sw.on){if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){sw=null;return}if(Math.abs(dx)<9)return;sw.on=1;sw.css=sw.z.style.cssText}
 if(e.cancelable)e.preventDefault();sw.d=dx;if(!calm())sw.z.style.transform=`translateX(${dx*.45}px)`;sw.z.style.opacity=1-Math.min(.45,Math.abs(dx)/500)},{passive:false});
const drop=e=>{const s=sw;sw=null;if(!s?.on)return;const far=Math.abs(s.d)>56||Math.abs(s.d)>24&&Math.abs(s.d)/(e.timeStamp-s.t)>.35;s.z.style.cssText=s.css;if(e.type==='touchend'&&far)turn(s.z,s.d<0?1:-1)};
addEventListener('touchend',drop);addEventListener('touchcancel',drop);
let wx=0,wl=0,wt=0,wm=0,wq;
addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;const z=zone(e.target);if(!z)return;e.preventDefault();const v=e.deltaX*(e.deltaMode?16:1),a=Math.abs(v);
 clearTimeout(wq);wq=setTimeout(()=>{wx=0;wl=0;wm=0},140);
 // 넘긴 뒤 남은 관성은 무시하고, 다시 세게 밀면 새 동작으로 본다
 if(wl){if(e.timeStamp-wt>350&&a>wm*1.6+6){wl=0;wx=0}else{wm=a;return}}
 wx+=v;wm=a;if(Math.abs(wx)>50){const n=wx>0?1:-1;wl=1;wt=e.timeStamp;wx=0;turn(z,n)}},{passive:false});
addEventListener('hashchange',()=>{if(tab()==='jobs')jv='1',jm='',jw='';draw();scrollTo(0,0);rest=0;caught=null});

// cloud.js가 로그인한 뒤 일정(D)과 기록(R)을 넘겨준다
const take=(D,R)=>{P=D.plan;J=D.jobs;F=D.portfolio;Q=D.study;S={...R};const n=P.links?.notion;$('npl').hidden=!n;if(n)$('npl').href=n};
window.MATE_ON=(D,R)=>{take(D,R);draw()};
window.MATE_START=(D,R)=>{take(D,R);db=window.MATE;ready=true;paintMode();$('fold').innerHTML=icon('side');foldA();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paintMode);$('tocb').innerHTML=icon('toc')+'<span class="mob">목차</span>';$('out').innerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/></svg>';$('out').onclick=()=>toast('로그아웃할까요?',()=>window.MATE.out(),'로그아웃');draw();
 let last=now(),lm=-1;setInterval(()=>{const m=new Date().getMinutes();if(m!==lm){lm=m;if(now()!==last){if(day===last)day=now();last=now()}if(tab()==='today'&&!$('sheet').open)draw()}},1000)};
}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
