{
const $=id=>document.getElementById(id),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),range=(v,a,b)=>clamp((v-a)/(b-a)),ease=t=>1-(1-t)**3;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pin=el=>{const r=el.getBoundingClientRect();return{p:clamp(-r.top/Math.max(1,r.height-innerHeight)),on:r.bottom>0&&r.top<innerHeight}};

/* ---------- The film: the scrollbar plays it ---------- */
const COUNT=200,film=$('film'),reel=$('reel'),beam=$('beam'),rc=reel.getContext('2d'),bc=beam.getContext('2d');
const tall=innerWidth/innerHeight<.8,set=tall?'m':'d',frames=[];
// scroll progress -> film progress. Flat stretches hold while a line is on screen.
const TIME=[[0,0],[.12,.08],[.3,.2],[.66,.8],[.8,1],[1,1]];
const at=p=>{let i=0;while(i<TIME.length-2&&p>TIME[i+1][0])i++;const[a,b]=[TIME[i],TIME[i+1]];return a[1]+(b[1]-a[1])*range(p,a[0],b[0])};
const near=i=>{for(let d=0;d<COUNT;d++){if(frames[i-d])return frames[i-d];if(frames[i+d])return frames[i+d]}};
const size=()=>{const k=Math.min(devicePixelRatio||1,2);for(const c of[reel,beam]){c.width=c.clientWidth*k;c.height=c.clientHeight*k}drawn=-1};
const cover=(im,w,h)=>{const s=Math.max(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;return[(w-dw)/2,(h-dh)/2,dw,dh]};
let drawn=-1,shown=0,box=null;
const paint=i=>{const im=near(i);if(!im)return;box=cover(im,reel.width,reel.height);rc.drawImage(im,...box)};
// Each pack holds every fifth frame, so the whole film can play as soon as the first pack lands and gets smoother with each one after.
window.addFrames=pack=>{for(const i in pack){const im=new Image();im.onload=()=>{frames[i]=im;drawn=-1};im.src='data:image/webp;base64,'+pack[i]}};
{const load=k=>{if(k>5)return;const s=document.createElement('script');s.src=`/home/film/${set}${k}.js`;s.onload=s.onerror=()=>load(k+1);document.head.append(s)};load(1)}
const beats=[...document.querySelectorAll('.beat')],WIN=[[-1,-1,.07,.13],[.16,.2,.29,.33],[.38,.43,.57,.61],[.7,.76,2,3]];
/* Once the crew has arrived, it follows the visitor's pointer too. */
const HANDS=tall?[[.415,.677],[.585,.677]]:[[.476,.606],[.528,.606]];let mouse=null,power=0;
if(matchMedia('(hover:hover)').matches&&!calm){film.addEventListener('pointermove',e=>{const r=beam.getBoundingClientRect(),k=beam.width/r.width;mouse=[(e.clientX-r.left)*k,(e.clientY-r.top)*k]});film.addEventListener('pointerleave',()=>mouse=null)}
const rays=p=>{bc.clearRect(0,0,beam.width,beam.height);power+=((mouse&&p>.72?1:0)-power)*.12;if(power<.02||!mouse||!box)return;
 const k=beam.width/beam.clientWidth;bc.globalCompositeOperation='lighter';bc.lineCap='round';
 {const[x,y]=HANDS[mouse[0]>box[0]+box[2]/2?1:0],hx=box[0]+x*box[2],hy=box[1]+y*box[3],g=bc.createLinearGradient(hx,hy,...mouse);g.addColorStop(0,'#C9FF9B');g.addColorStop(1,'#83F230');bc.strokeStyle=g;for(const[w,a]of[[9,.12],[4,.25],[1.4,.95]]){bc.lineWidth=w*k;bc.globalAlpha=a*power;bc.beginPath();bc.moveTo(hx,hy);bc.lineTo(...mouse);bc.stroke()}}
 const r=70*k,g=bc.createRadialGradient(...mouse,0,...mouse,r);g.addColorStop(0,'#D9FFB8');g.addColorStop(.12,'#83F230aa');g.addColorStop(1,'#83F23000');bc.globalAlpha=power;bc.fillStyle=g;bc.fillRect(mouse[0]-r,mouse[1]-r,r*2,r*2)};

/* ---------- The words that light up ---------- */
const lit=$('lit'),words=$('words');words.innerHTML=words.textContent.split(' ').map(w=>`<i>${w}</i>`).join(' ');const ws=[...words.children];let litAt=-1;

const tick=()=>{
 const{p,on}=pin(film);
 if(on){const goal=at(p)*(COUNT-1);shown+=(goal-shown)*(calm?1:.14);if(Math.abs(goal-shown)<.01)shown=goal;const n=Math.round(shown);if(n!==drawn){paint(n);drawn=n}
  beats.forEach((b,i)=>{const[a,c,d,e]=WIN[i],o=ease(range(p,a,c))*(1-range(p,d,e));b.style.opacity=o;b.style.visibility=o>.01?'visible':'hidden';if(!calm)b.style.transform=`translateY(${(1-range(p,a,c))*30-range(p,d,e)*30}px)`});
  document.querySelector('.cue').style.opacity=1-range(p,.01,.05);rays(p)}
 const l=pin(lit);if(l.on){const n=range(l.p,.02,.85)*ws.length;if(n!==litAt){litAt=n;ws.forEach((w,i)=>w.style.opacity=.2+.8*clamp(n-i))}}
 requestAnimationFrame(tick)};
new ResizeObserver(size).observe(reel);size();requestAnimationFrame(tick);

/* ---------- The show: alone, then with AI ---------- */
const MOMENTS=[['Tasha is back','Sixth show','Welcomed'],['Marcus bought','His first ever','Celebrated'],['“Is shipping free?”','Asked by Dee','Answered'],['Priya sent her viewers','A whole crowd','Thanked'],['Leo asks for a closer look','Card on the left','Queued for you'],['Nina won the last one','Second win tonight','Name on screen'],['“When’s the next show?”','Asked by Sam','Answered'],['Omar is new here','Never bought before','Welcomed'],['Chat has gone quiet','Forty seconds','Prompt ready'],['June bought again','Third tonight','Celebrated'],['“What’s in the box?”','Asked by Ty','Answered'],['Best moment so far','Two seconds ago','Clip saved']];
const LINES=['“Tasha! Six shows straight. At this point you’re staff.”','“Marcus, welcome to the family. What made you go for that one?”','“Priya, thank you for bringing everybody. Who’s new? Say hi.”'];
const game=$('game'),field=$('field'),over=$('over'),handed=$('handed');field.innerHTML='<div class="slot"></div>'.repeat(12);
const slots=()=>[...field.children].filter(s=>s.offsetParent),wait=ms=>new Promise(r=>setTimeout(r,ms));let alone=null,got=0,next=null;
const count=n=>{got=n;$('got').textContent=n},clear=()=>{for(const s of field.children)s.replaceChildren()};
const card=(m,tag)=>{const b=document.createElement(tag);b.className='it';const s=document.createElement('small');s.textContent=m[1];b.append(m[0],s);return b};
const end=(msg,sub,label,fn,skip)=>{$('msg').textContent=msg;$('sub').textContent=sub;$('go').textContent=label;next=fn;$('skip').hidden=!skip;over.hidden=false;$('live').textContent=msg+' '+sub;$('go').focus({preventScroll:true})};
const see=()=>game.scrollIntoView({block:'center',behavior:calm?'instant':'smooth'});
const solo=async()=>{see();game.dataset.mode='alone';$('who').textContent='You, alone';over.hidden=true;clear();count(0);const life=1900;let last=-1;
 for(const m of MOMENTS){const all=slots(),free=all.filter((s,i)=>i!==last&&!s.querySelector('.it:not(.ok,.miss)')),s=free[Math.floor(Math.random()*free.length)];last=all.indexOf(s);
  const b=card(m,'button');b.style.setProperty('--t',life+'ms');s.replaceChildren(b);
  const t=setTimeout(()=>{b.classList.add('miss');b.disabled=true;b.lastChild.textContent='Missed'},life);
  b.onclick=()=>{clearTimeout(t);b.disabled=true;b.classList.add('ok');b.lastChild.textContent='Got it';count(got+1)};
  await wait(720+Math.random()*330)}
 await wait(life+300);alone=got;end(got>10?`You caught ${got} of 12. Impressive.`:`You caught ${got} of 12.`,got>10?'And you had no time left to talk, sell or be yourself.':'And that was without talking, selling or being yourself on camera.','Now try it with AI',crew)};
const crew=async()=>{see();game.dataset.mode='ai';$('who').textContent='You, with an AI crew';over.hidden=true;clear();count(0);const all=slots();
 for(let i=0;i<12;i++){const m=MOMENTS[i],b=card(m,'div');b.style.setProperty('--t','9s');all[i%all.length].replaceChildren(b);await wait(calm?120:230);b.classList.add('ai');b.lastChild.textContent=m[2];count(i+1);await wait(calm?60:130);
  const k=[0,1,3].indexOf(i);if(k>=0){$('line').textContent=LINES[k];handed.hidden=false;$('live').textContent='Your AI crew handed you a line: '+LINES[k];$('say').focus({preventScroll:true});await new Promise(r=>$('say').onclick=r);handed.hidden=true}}
 await wait(900);end('12 of 12. And you only did the human part.',alone==null?'You talked to three people. The crew handled the rest.':`Alone, you caught ${alone}. The crew handled the rest while you talked to three people.`,'Play again',solo)};
next=solo;$('go').onclick=()=>next();$('skip').onclick=crew;

/* ---------- Unpaused: a season in four steps ---------- */
const season=$('season'),WANTS=['Money','Fame','Love','Adventure','Victory','Craft'];
const KINDS=[['Island survival',[8,6,1,9,10,2]],['Dating villa',[3,9,10,5,3,1]],['Cooking contest',[6,5,1,2,7,10]],['Obstacle course',[6,5,0,6,10,4]],['Big-money game',[10,4,0,3,7,2]],['Trivia champion',[8,4,0,1,9,7]],['Race around the world',[9,6,2,10,8,2]],['Talent stage',[5,10,1,3,6,9]],['Strategy house',[7,8,3,3,10,2]],['Baking tent',[1,5,1,1,5,10]],['Singing contest',[6,10,1,2,7,10]],['Dating with a twist',[2,8,9,6,3,1]],['Wilderness alone',[9,4,0,10,8,6]],['Couples contest',[6,7,8,6,7,2]],['Home makeover',[3,5,1,2,4,9]],['Spy and deduction',[7,6,1,7,9,5]]];
let picks=[],ranked=[];
const SPOTS=[[50,31],[36,63],[62,72.5],[26,15],[74,15],[18,41],[82,41],[26,81],[74,81],[30,5],[70,5],[18,25],[80,25],[28,90],[72,90],[50,96]];
const orbit=$('orbit');KINDS.forEach(([n])=>{const e=document.createElement('span');e.textContent=n;orbit.append(e)});
const fits=()=>{const w=[3,2,1].slice(0,picks.length),t=w.reduce((a,b)=>a+b,0);return KINDS.map(([n,v],i)=>({n,i,f:picks.length?Math.round(picks.reduce((a,k,j)=>a+v[k]*w[j],0)/t*10):50})).sort((a,b)=>b.f-a.f)};
const place=()=>{ranked=fits();const spans=orbit.querySelectorAll('span');ranked.forEach((r,k)=>{const e=spans[r.i],on=picks.length&&k<3,[x,y]=SPOTS[k];
  e.style.setProperty('--x',x+'%');e.style.setProperty('--y',y+'%');e.className=on?'near':'';e.style.opacity=!picks.length?.8:on?1:k<9?.6:.32});
 orbit.style.setProperty('--on',picks.length?1:0);
 [...$('wants').children].forEach((b,k)=>{const at=picks.indexOf(k);b.setAttribute('aria-pressed',at>=0);b.dataset.n=at>=0?at+1:''});
 $('best').innerHTML=picks.length?`<b>${ranked[0].f}% fit</b> ${ranked[0].n}`:'';
 $('calls').innerHTML=ranked.slice(0,3).map((r,k)=>`<li><b>${r.n}</b><span>${r.f}% fit</span><small>Closes in ${[9,16,31][k]} days</small></li>`).join('')};
WANTS.forEach((w,k)=>{const b=document.createElement('button');b.textContent=w;b.onclick=()=>{const at=picks.indexOf(k);if(at>=0)picks.splice(at,1);else{if(picks.length>2)picks.shift();picks.push(k)}place()};$('wants').append(b)});
const CREW=['jonah','tasha','rosa'],NAMES={jonah:'Jonah',tasha:'Tasha',rosa:'Rosa'};
const SAY=[['“Because I’m the strongest player here.”',['no','no','no'],['“That’s the problem.”','“Exactly my point.”','“Good to know.”'],'You just made the case for sending you home. Say what your strength does for them.'],
 ['“I’d never write down any of your names.”',['yes','no','no'],['“I believe you.”','“You told Mei that too.”','“Everyone says that.”'],'Jonah wanted to hear it. The other two have heard it before. A promise needs a reason behind it.'],
 ['“Keep me, and they’ll aim at me before any of you.”',['yes','yes','no'],['“That’s true.”','“Okay. You’re useful.”','“For how long?”'],'You turned the threat into their shield. Now go and find Rosa before the vote, on her own.']];
$('faces').innerHTML=CREW.map(c=>`<figure data-c="${c}"><img src="/home/cast/${c}.webp" alt="${NAMES[c]}" width="800" height="1069" loading="lazy"><img class="r no" src="/home/cast/${c}-no.webp" alt="" loading="lazy"><img class="r yes" src="/home/cast/${c}-yes.webp" alt="" loading="lazy"><figcaption><b>${NAMES[c]}</b><span></span></figcaption></figure>`).join('');
let points=0;
const ask=()=>{[...$('faces').children].forEach(f=>{f.dataset.mood='';f.querySelector('span').textContent=''});$('verdict').hidden=true;$('lines').hidden=false;$('cue').hidden=false};
SAY.forEach(([line,mood,back,tip])=>{const b=document.createElement('button');b.textContent=line;b.onclick=async()=>{const tall=$('verdict').parentElement.offsetHeight;$('lines').hidden=true;$('cue').hidden=true;
 const fs=[...$('faces').children],say=$('verdict').parentElement;/* Phones: hold the panel's height and bring the faces into view, so the page doesn't jump. */if(matchMedia('(max-width:820px)').matches){say.style.minHeight=tall+'px';$('faces').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}for(const k of[1,0,2]){fs[k].dataset.mood=mood[k];fs[k].querySelector('span').textContent=back[k];await wait(calm?0:420)}
 const yes=mood.filter(m=>m==='yes').length;points=yes===2?260:yes===1?120:40;
 $('votes').textContent=yes>1?`You stay. ${yes} of 3 are with you.`:`You’re going home. ${yes?'Only 1':'None'} of 3 ${yes?'is':'are'} with you.`;$('tip').textContent=tip;say.style.minHeight='';$('verdict').hidden=false;$('verdict').querySelector('.btn').focus({preventScroll:true})};$('lines').append(b)});
$('redo').onclick=()=>{ask();$('lines').firstChild.focus({preventScroll:true})};
const SQUAD=[['Priya',1240,'sent in her first tape'],['Marcus',1105,'on a 21-day streak'],['Mei',980,'coaching Dell on puzzles'],['Dell',860,'did the obstacle course']];
const rise=()=>{const mine=900+points,all=[...SQUAD.map(([n,p,t])=>({n,p,t})),{n:'You',p:mine,t:points?'faced the vote today':'new to the squad'}].sort((a,b)=>b.p-a.p),me=all.findIndex(x=>x.n==='You')+1;
 $('rose').textContent=points?`That practice was worth ${points} points. You’re number ${me} in your squad this week.`:'Train with people chasing the same thing. They notice when you skip a day.';
 $('squad').innerHTML=all.map(x=>`<li${x.n==='You'?' class="you"':''}>${x.n==='You'?'<i>You</i>':`<img src="/home/cast/f-${x.n.toLowerCase()}.webp" alt="" width="144" height="144">`}<b>${x.n==='You'?'You':x.n}</b><small>${x.t}</small><span>${x.p.toLocaleString('en-US')}</span></li>`).join('')};
/* The four-dimensional skills map. Levels and show scores here are made up for the demo. */
const DIMS=[['Read the board','Whoever cooperates first and answers in kind beat every cleverer strategy in both of Robert Axelrod’s game theory tournaments.','https://pubmed.ncbi.nlm.nih.gov/7466396/','Science, 1981',[-.46,-.36,.2]],
 ['Read the room','People catch a lie only 54% of the time, barely better than a coin flip. So we train the few signals that hold up.','https://pubmed.ncbi.nlm.nih.gov/16859438/','Bond and DePaulo, 2006',[.46,-.34,-.2]],
 ['Nerve','Five minutes a day of long, slow exhales lifted mood more than mindfulness meditation did in a month-long Stanford study.','https://pubmed.ncbi.nlm.nih.gov/36630953/','Cell Reports Medicine, 2023',[-.42,.42,-.22]],
 ['On camera','Strangers who watched under 30 seconds of silent video could predict how a teacher would be rated at the end of term.','https://www.apa.org/monitor/mar05/slices','American Psychological Association',[.44,.42,.2]]];
/* name, dimension, what it is, you today (1 to 5), lean of this skill within its dimension */
const SKILLS=[['Odds and streaks',0,'See the shape behind luck. One result is noise. A hundred make a pattern.',3,0],['Bet sizing',0,'Go big when you’re sure, small when you’re not, and never risk what you can’t lose.',2,.5],['Game theory',0,'Design deals where lying doesn’t pay.',2,.5],['Coalition math',0,'Find the smallest winning alliance, and the vote that swings it.',3,.5],['Decide on the clock',0,'Know when to stop thinking, before the clock starts.',4,0],['Think backward',0,'Start at the last decision of the game and work back to this one.',1,.5],['Preparation and recall',0,'Study the prices, the rules and the past seasons before you walk in.',4,-.5],['Puzzles',0,'Train the reflexes shows are built on.',3,-.5],
 ['Spot the anchor',1,'The first number you hear pulls your guess toward it. Notice it, then set your own.',2,-1],['Beat the frame',1,'“You could lose it all” changes how a bet feels, not what it’s worth.',3,-1],['Read a liar',1,'Watch for the few real signals, like a promise nobody asked for.',2,.5],['Rapport',1,'Small favors first, shared ground and matched energy.',4,.5],['Spot the ladder',1,'One small yes makes the next one easier. See it being built under you.',2,0],['Stand against the crowd',1,'The loudest voice at the table is still one player.',3,0],['Negotiation',1,'Make the ask, hold your number, and leave them happy to say yes.',2,0],['Social read',1,'Know who’s with whom, who’s scared and who’s lying to themselves.',3,.5],
 ['Adrenaline dial',2,'Turn your heart rate down, or up, on purpose.',2,0],['Quiet focus',2,'Hold your attention while the room tries to pull it.',3,-.5],['Pressure calls',2,'Make the clean call with the clock running and the crowd loud.',2,.5],['Bounce back',2,'Lose a round, then come back and play your best.',4,0],
 ['Your story',3,'A clear, true story a producer can pitch in one sentence.',3,.5],['Energy',3,'Bring the room up without wearing it out.',4,0],['Clarity',3,'Say it once, with no filler and no hedging.',2,0],['Presence',3,'Stillness, eye line, and the pause that makes people lean in.',2,.5],['Voice',3,'Pace, power and confidence in how you sound.',3,0],['Casting know-how',3,'Who casts what, when they cast, and what they’ve picked before.',1,0]].map(([n,d,w,me,k])=>({n,d,w,me,k}));
/* What each kind of show asks for, 1 to 5: board, room, nerve, camera. Same order as KINDS. */
const ASKS=[[4,4.5,4,3.5],[2,4.5,2.5,4.5],[3,2,4.5,3.5],[2.5,2,4.5,3],[4,4,5,3],[4.5,1.5,4,3],[3.5,3.5,4,3.5],[1.5,2.5,4.5,5],[4.5,5,3.5,3.5],[2.5,2,4,4],[1.5,2.5,4.5,5],[2.5,4.5,3,4.5],[3,1,5,3],[3.5,4,4,3.5],[2.5,2.5,3.5,4],[4.5,5,4,3]];
const RATES=['Rough','Learning','Solid','Strong','Ready'],need=s=>clamp(ASKS[ranked[0].i][s.d]+s.k,1,5),miss=s=>need(s)-s.me;
SKILLS.forEach((s,i)=>{const mates=SKILLS.filter(x=>x.d===s.d),k=mates.indexOf(s),y=1-2*(k+.5)/mates.length,a=k*2.4+s.d,q=Math.sqrt(1-y*y),[cx,cy,cz]=DIMS[s.d][4],R=mates.length>5?.3:.24;s.p=[cx+R*q*Math.cos(a),cy+R*.95*y,cz+R*q*Math.sin(a)]});
const cv=$('map'),cx2=cv.getContext('2d');let sel=SKILLS[0],yaw=0,aim=null,held=null,touched=false,raf=0,seen=false,W=0,H=0,mapLast=0;
const turn=a=>{a%=Math.PI*2;return a>Math.PI?a-Math.PI*2:a<-Math.PI?a+Math.PI*2:a};
const spot=([x,y,z])=>{const c=Math.cos(yaw),s=Math.sin(yaw),X=x*c+z*s,Z0=z*c-x*s,Y=y*.97+Z0*.16,Z=Z0*.97-y*.16,f=1/(1-Z*.42),u=Math.min(W/1.85,H/1.74);return[W/2+X*u*f,H*.5+Y*u*f,f,Z]};
const draw=()=>{const g=cx2,u=Math.min(W/1.85,H/1.74);g.clearRect(0,0,W,H);const fam='"Schibsted Grotesk",sans-serif';
 const me=spot([0,0,0]);g.lineWidth=1.2;DIMS.forEach((d,i)=>{const [x,y]=spot(d[4]),on=i===sel.d;g.strokeStyle=on?'#F0F1FAaa':'#8F97CF55';g.beginPath();g.moveTo(me[0],me[1]);g.lineTo(x,y);SKILLS.forEach(s=>{if(s.d===i){const p=spot(s.p);g.moveTo(x,y);g.lineTo(p[0],p[1])}});g.stroke()});
 g.fillStyle='#F0F1FA';g.beginPath();g.arc(me[0],me[1],u*.028,0,7);g.fill();
 const ps=SKILLS.map(s=>({s,q:spot(s.p)})).sort((a,b)=>a.q[3]-b.q[3]);
 for(const {s,q:[x,y,f,z]} of ps){const on=s.d===sel.d,k=u*.0125*f,done=miss(s)<=0,al=(on?1:.62)*clamp(.75+z*.5,.4,1);g.globalAlpha=al;s.at=[x,y];
  if(s===sel){g.fillStyle='#ffffff2e';g.beginPath();g.arc(x,y,k*need(s)+u*.03,0,7);g.fill()}
  g.fillStyle='#101850';g.beginPath();g.arc(x,y,k*Math.max(need(s),s.me),0,7);g.fill();
  g.fillStyle=done?'#83F230':'#F0F1FA';g.beginPath();g.arc(x,y,k*s.me,0,7);g.fill();
  g.strokeStyle='#83F230';g.lineWidth=Math.max(1.6,u*.0045*f);g.beginPath();g.arc(x,y,k*need(s),0,7);g.stroke()}
 g.globalAlpha=1;g.textAlign='center';g.textBaseline='middle';
 const boxes=[],pill=(t,x,y,size,bg,fg)=>{g.font=`600 ${size}px ${fam}`;const w=g.measureText(t).width+size*1.2,h=size*1.75;x=clamp(x,w/2+8,W-w/2-8);
  /* Labels never cover each other: a later one slides sideways, off the one it hits. */
  for(const o of boxes)if(Math.abs(o.y-y)<(o.h+h)/2+3&&Math.abs(o.x-x)<(o.w+w)/2+5){const d=(o.w+w)/2+5,go=x<o.x?-1:1,ok=v=>v>w/2+4&&v<W-w/2-4;x=ok(o.x+go*d)?o.x+go*d:o.x-go*d;if(!ok(x))return}
  y=clamp(y,h/2+8,H-h/2-8);boxes.push({x,y,w,h});g.fillStyle=bg;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill();g.fillStyle=fg;g.fillText(t,x,y+1)};
 const sz=W<480?15:17,[x,y,f]=spot(sel.p),off=u*.0125*f*need(sel)+u*.03+sz*1.15;pill(sel.n,x,y+(sel.p[1]>0?off:-off),sz+1,'#F0F1FA','#0E1545');
 DIMS.forEach((d,i)=>{if(i===sel.d)return;const [x,y]=spot([d[4][0],d[4][1]+(d[4][1]<0?-.4:.4),d[4][2]]);pill(d[0],x,y,sz,'#0E1545cc','#F0F1FA')})};
const mapTick=t=>{raf=0;const dt=Math.min(50,t-mapLast||16);mapLast=t;let more=false;if(aim!=null){const d=turn(aim-yaw);yaw+=d*(calm?1:1-Math.exp(-dt/170));if(Math.abs(d)<.003){yaw=aim;aim=null}else more=true}else if(!touched&&!calm&&seen){yaw+=Math.sin(t/2600)*.00022*dt;more=true}draw();if(more&&seen)kick()};
const kick=()=>{if(!raf)raf=requestAnimationFrame(mapTick)};
const fit=()=>{const b=cv.getBoundingClientRect();if(!b.width)return;const r=Math.min(devicePixelRatio||1,2);W=b.width;H=b.height;cv.width=W*r;cv.height=H*r;cx2.setTransform(r,0,0,r,0,0);kick()};
new ResizeObserver(fit).observe(cv);new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(cv);document.fonts&&document.fonts.ready.then(()=>W&&kick());
const pct=()=>Math.round(SKILLS.reduce((a,s)=>a+Math.min(1,s.me/need(s)),0)/SKILLS.length*100);
const face=s=>{const [x,,z]=s.p;aim=yaw+turn(Math.atan2(-x,z)-yaw)+(x<0?-.72:.72)};
const worst=()=>SKILLS.reduce((a,b)=>miss(b)>miss(a)?b:a);
DIMS.forEach(([n],i)=>{const b=document.createElement('button');b.innerHTML=`${n}<small></small><i></i>`;/* First press: that dimension’s biggest gap. Press again to step through its other skills. */b.onclick=()=>{const m=SKILLS.filter(s=>s.d===i);pick(sel.d===i&&touched?m[(m.indexOf(sel)+1)%m.length]:m.reduce((a,s)=>miss(s)>miss(a)?s:a))};$('dims').append(b)});
RATES.forEach((n,k)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{touched=true;sel.me=k+1;show();$('mapsay').textContent=`${sel.n}: ${n}. ${pct()}% ready for ${ranked[0].n}.`};$('rate').append(b)});
const show=()=>{const gap=miss(sel);$('ready').innerHTML=`<b>${pct()}%</b><span>ready for<br>${ranked[0].n}</span>`;
 [...$('dims').children].forEach((b,i)=>{const m=SKILLS.filter(s=>s.d===i),av=f=>m.reduce((a,s)=>a+f(s),0)/m.length*20;b.setAttribute('aria-pressed',i===sel.d);const left=m.filter(s=>miss(s)>0).length;b.querySelector('small').textContent=left?`${m.length-left} of ${m.length} ready`:'All ready';const bar=b.querySelector('i');bar.style.setProperty('--me',av(s=>s.me)+'%');bar.style.setProperty('--need',av(need)+'%')});
 $('skn').textContent=sel.n;$('skw').textContent=sel.w+(gap<=0?' You’re ready.':sel===worst()?' This is your biggest gap.':'');
 [...$('rate').children].forEach((b,k)=>b.setAttribute('aria-pressed',k+1===sel.me));const d=DIMS[sel.d];$('sci').innerHTML=`<b>The science.</b> ${d[1]} <a href="${d[2]}">${d[3]}</a>`;kick()};
const pick=(s,quiet)=>{if(!quiet)touched=true;sel=s;face(s);show();if(!quiet)$('mapsay').textContent=`${s.n}. ${s.w} You: ${RATES[s.me-1]}.`};
const chart=()=>{pick(worst(),true);fit()};
$('gap').onclick=()=>pick(worst());
cv.addEventListener('pointerdown',e=>{held={x:e.clientX,y:e.clientY,yaw,far:0};touched=true;aim=null;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!held)return;const d=e.clientX-held.x;held.far=Math.max(held.far,Math.hypot(d,e.clientY-held.y));yaw=held.yaw+d/(W*.32);kick()});
cv.addEventListener('pointerup',e=>{if(held&&held.far<8){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const [s,d]=SKILLS.map(s=>[s,Math.hypot(s.at[0]-x,s.at[1]-y)]).sort((a,b)=>a[1]-b[1])[0];if(d<44)pick(s)}held=null});
cv.addEventListener('pointercancel',()=>held=null);
const go=(n,focus)=>{season.dataset.step=n;season.querySelectorAll('.act').forEach(a=>a.hidden=a.dataset.act!=n);season.querySelectorAll('.steps button').forEach(b=>b.dataset.go==n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));if(n==2)chart();if(n==3)ask();if(n==4)rise();if(n==1&&focus){picks=[];points=0;place()}
 if(focus){const r=season.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.4)season.scrollIntoView({block:'start',behavior:calm?'instant':'smooth'});season.querySelector(`[data-act="${n}"] h3`).focus({preventScroll:true})}};
season.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go,true)});place();go(1);
/* wolheimstudios.com/#skills opens straight on the map */if(location.hash==='#skills')addEventListener('load',()=>go(2,true));
}
/* ---------- Product logos play when they come into view, and again when you point at them ---------- */
{const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('go',e.isIntersecting||e.boundingClientRect.top<0)),{threshold:.35});
document.querySelectorAll('.brand').forEach(b=>{io.observe(b);let t=0;b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||e.timeStamp-t<1800)return;t=e.timeStamp;b.classList.remove('go');void b.offsetWidth;b.classList.add('go')})})}
