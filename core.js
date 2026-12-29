'use strict'
const $=s=>document.querySelector(s),app=$('#app'),panel=$('#panel'),scene=$('#scene'),ui={},oneDay=86400000
const local=location.protocol==='file:',asset=f=>window.pack?.[f]||'assets/'+f
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const ncn=i=>'一二三四五六七八九十'[i]
const num=(x,max=1e7)=>Math.max(0,Math.min(max,Math.floor(Number(x)||0)))
const uniq=a=>[...new Set(a)]
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const pic=(name,cl='')=>`<img class="${cl}" alt="" draggable="false" src="${asset(name+'.webp')}">`
const item=i=>pic('i'+i,'item')
const paths={
 sound:'M9 18V5l11-2v13M9 9l11-2M9 17a3.5 2.7 0 1 1-7 1a3.5 2.7 0 0 1 7-1M20 15a3.5 2.7 0 1 1-7 1a3.5 2.7 0 0 1 7-1',
 mute:'M2 2l20 20M9 18v-7M9 5l10-2v11M9 17a3.5 2.7 0 1 1-7 1a3.5 2.7 0 0 1 7-1',
 gear:'M10 2h4l.6 2.4 2 .9L19 4l2 3.5-1.8 1.9.3 2.5 2.5 1-.9 3.9-2.7.1-1.6 1.8.4 2.3-3.8 1.2L12 20h-1l-1.7 2.2-3.5-1.6.5-2.5-1.2-1.6-2.7-.4-.5-3.7 2.3-1 .4-2.3L3 7.5 5.4 4l2.3 1.1 1.6-.7Z M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
 close:'M5 5l14 14M19 5L5 19',back:'M20 12H4m7-7-7 7 7 7',next:'m9 5 7 7-7 7',lock:'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2',
 voice:'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 star:'M12 2l3.1 6.4 7 1-5 5 .9 7.1-6-3.4-6.1 3.4 1-7.1-5-5 7-1Z',
 save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-7h10v7',history:'M4 5h16M4 12h16M4 19h16',
 hide:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
 plus:'M5 12h14M12 5v14',check:'M4 12l5 5L20 6',play:'M7 4v16l13-8z'}
const ico=(name,size=20)=>`<svg height="${size}" width="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const b=(act,label,cl='',desc='',extra='')=>`<button type="button" data-do="${act}" class="${cl}" ${desc?'aria-label="'+esc(desc)+'" title="'+esc(desc)+'"':''} ${extra}>${label}</button>`
const round=(a,i,t)=>b(a,ico(i),'orb',t)
const btn=(a,t)=>b(a,t,'btn'),go=(a,t)=>b(a,t,'btn primary')
const line=(p,q)=>`<div class="row">${p}${q}</div>`
const note=t=>`<p class="note">${t}</p>`
const meter=(p)=>`<span class="meter"><i style="width:${num(p,100)}%"></i></span>`
const face=(n,cl='')=>`<span class="face ${cl}">${pic('girl'+n)}</span>`
let timer,backAction,confirmFn,screen='home',temp={},bg='',pending=null
function say(s){let m=$('#message');(panel.open?panel:document.body).append(m);m.innerText=s;m.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>m.classList.remove('show'),2300)}
function closePanel(){if(panel.open)panel.close();backAction='';if($('#message'))document.body.append($('#message'));panel.innerHTML=''}
function modal(title,html,back='',size=''){
 backAction=back
 if($('#message'))document.body.append($('#message'))
 panel.className=size;panel.innerHTML=`<div class="cap">${back?round('return','back','返回'):'<span></span>'}<h2 id="pt">${title}</h2>${round('close','close','關閉')}</div><div class="inside">${html}</div>`
 if(!panel.open)panel.showModal()
 $('.inside').scrollTop=0
}
function ask(title,msg,fn,back=''){confirmFn=fn;modal(title,`<p>${msg}</p><div class="actions">${btn(back||'close','取消')}${go('yes','確定')}</div>`,back,'compact')}
const run=(s,el)=>{let [a,...args]=s.split(':');return ui[a]?.(...args,el)}
Object.assign(ui,{close:closePanel,return:()=>run(backAction||'close'),yes:()=>confirmFn?.()})
const key='jade.drama.2.',read=k=>{try{return k in temp?temp[k]:JSON.parse(localStorage.getItem(key+k))}catch{return temp[k]}}
let storageOK=true
function write(k,v){try{localStorage.setItem(key+k,JSON.stringify(v));delete temp[k]}catch{temp[k]=structuredClone(v);if(storageOK)say('無法寫入此瀏覽器，離開前請匯出存檔碼');storageOK=false}}
const blank=()=>({v:2,peak:0,response:null,oldWord:null,name:'雲初',avatar:0,jade:120,bond:10,xp:0,complete:0,c:0,p:0,picks:[],routes:[],ends:[],cards:{},realmStars:Array(36).fill(0),stars:[],letters:[],gifts:[2,0,0],suit:0,owns:[],best:[0,0,0,0],day:{},seen:[],started:false,saved:Date.now()})
function clean(x){
 if(!x||typeof x!=='object')throw Error()
 let a=blank()
 if(!x.v&&Array.isArray(x.unlockedWords)&&typeof x.nodeId==='string'&&Number.isInteger(x.chapter)&&x.chapter>=1&&x.chapter<=5){
  a.c=a.complete=Math.max(0,num(x.chapter,5)-1);a.bond=num(x.affection);a.xp=num(x.cultivation);a.started=true
  for(let w of words)if(x.unlockedWords.includes(w.en))a.cards[w.id]={level:num(x.wordMastery?.[w.en],3),due:0,wrong:0}
  if(x.unlockedWords.includes('delegate'))a.oldWord=num(x.wordMastery?.delegate,3);a.gifts=['tea','scroll','jade'].map(k=>num(x.gifts?.[k]));return a
 }
 if(x.v!==2||!Number.isInteger(x.c)||!Number.isInteger(x.p)||!x.cards||!Array.isArray(x.picks)||!Array.isArray(x.ends)||x.c<0||x.c>4||!chapters[x.c].lines[x.p]||!Number.isInteger(x.complete)||x.complete<0||x.complete>5||x.c>x.complete)throw Error()
 for(let k of ['jade','peak','xp','bond','c','complete','p'])a[k]=num(x[k])
 if(Number.isInteger(x.response)&&x.response>=0&&x.response<3&&chapters[a.c].lines[a.p][0]==='?')a.response=x.response;if(x.oldWord!=null)a.oldWord=num(x.oldWord,3);a.name=String(x.name||'雲初').trim().slice(0,10)||'雲初';a.suit=num(x.suit,6);a.avatar=num(x.avatar,3);a.saved=num(x.saved,9e14);a.started=!!x.started
 for(let k of ['picks','gifts','best'])if(Array.isArray(x[k]))a[k]=Array.from({length:{picks:5,gifts:3,best:4}[k]},(_,i)=>k==='picks'&&x[k][i]==null?null:num(x[k][i],k==='picks'?2:9999))
 for(let [k,len] of Object.entries({ends:3,stars:words.length,letters:16,seen:40,owns:6,routes:15}))if(Array.isArray(x[k]))a[k]=uniq(x[k].filter(i=>Number.isInteger(i)&&i>=0&&i<len))
 for(let w of words){let t=x.cards[w.id];if(t)a.cards[w.id]={due:num(t.due,9e14),level:num(t.level,6),wrong:num(t.wrong)}}
 a.realmStars=Array.from({length:36},(_,i)=>num(x.realmStars?.[i],3))
 if(x.day?.date===today())a.day={date:today(),claims:num(x.day.claims,15),wins:num(x.day.wins),touch:num(x.day.touch,7),review:num(x.day.review)}
 return a
}
function today(){let d=new Date;return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
let S=blank(),pref={music:true,sfx:true,fx:!matchMedia('(prefers-reduced-motion: reduce)').matches,auto:false,...read('prefs')}
try{S=clean(read('auto'))}catch{}
function day(){if(S.day.date!==today())S.day={date:today(),claims:0,wins:0,touch:0,review:0};return S.day}
function save(){S.saved=Date.now();write('auto',S)}
function add(k,v){if(!S[k].includes(v))S[k].push(v)}
function learn(id){if(!S.cards[id])S.cards[id]={due:0,level:0,wrong:0}}
function learned(){return words.filter(w=>S.cards[w.id])}
function due(){return learned().filter(w=>S.cards[w.id].due<=Date.now()).sort((a,b)=>S.cards[a.id].due-S.cards[b.id].due)}
function practice(id,ok,review=false){
 learn(id);let t=S.cards[id]
 if(!ok){t.level=0;t.due=Date.now()+60000;t.wrong++;return}
 if(review||!t.level||t.due<=Date.now()){
   let canGrow=t.due<=Date.now()
   if(canGrow)t.level=Math.min(6,t.level+1)
   if(canGrow)t.due=Date.now()+[0,600000,oneDay,3*oneDay,7*oneDay,14*oneDay,30*oneDay][t.level]
 }
}
function stage(type,name){
 closePanel()
 if(type!==screen){$('#message').classList.remove('show');clearTimeout(timer)}
 screen=type;document.body.dataset.mode=screen
 document.body.classList.remove('hidden');if(type==='home'){G=null;ep=null;pending=null}
 changeArt(name);app.scrollTop=0
}
function changeArt(name){
 scene.dataset.art=name;if(bg===name)return
 bg=name
 let img=new Image();img.alt=''
 img.onload=()=>{if(bg!==name)return;scene.replaceChildren(img);if(pref.fx)img.animate([{opacity:.48},{opacity:1}],{duration:300})}
 img.src=asset(name+'.webp')
}
const theme=new Audio(asset('moon.mp3'));theme.loop=true;theme.volume=.28
let ac,spoken,lastSpeech=0
function sound(){if(pref.music&&!document.hidden&&theme.paused)theme.play().catch(()=>{});if(!pref.music||document.hidden)theme.pause()}
function tone(i=0,count=1){
 if(!pref.sfx)return
 try{
  ac??=new (window.AudioContext||window.webkitAudioContext)()
  if(ac.state==='suspended')ac.resume()
  for(let j=0;j<count;j++){
   let t=ac.currentTime+j*.105,f=[261.63,293.66,329.63,392,440,523.25,587.33,659.25,784][(i+j*2)%9]
   ;[1,2.01,3.005,4.02].forEach((h,k)=>{let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*h;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.054/((k+1)**1.6),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.85/(k+1));o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1)})
  }
 }catch{}
}
function silence(){lastSpeech++;spoken?.pause();window.speechSynthesis?.cancel();theme.volume=.28}
function speak(id,sentence=false,failed){
 silence();const ticket=lastSpeech,w=words[id];theme.volume=.065
 const done=()=>{if(ticket===lastSpeech)theme.volume=.28}
 const fallback=()=>{
  if(ticket!==lastSpeech)return
  if(!window.speechSynthesis){done();return failed?failed():say('此裝置無法朗讀')}
  let u=new SpeechSynthesisUtterance(sentence?w.ex:w.en);u.lang='en-US';u.rate=.86;u.onend=done;u.onerror=()=>{done();if(ticket===lastSpeech)failed?failed():say('請確認裝置已啟用英語朗讀')};speechSynthesis.speak(u)
 }
 if(sentence)return fallback()
 spoken=new Audio(asset(w.en+'.mp3'));spoken.onended=done;spoken.play().catch(fallback)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();sound()})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||el.disabled)return
 if(el.dataset.do!=='music')sound()
 if(!/^(say|hear|music|pref|link|tile|answer|flip|rate|tone)/.test(el.dataset.do))tone(3)
 run(el.dataset.do,el)
})
panel.addEventListener('cancel',e=>{e.preventDefault();run(backAction||'close')})
panel.addEventListener('click',e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}})
document.addEventListener('keydown',e=>{
 if(panel.open||e.repeat||/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName))return
 if(e.key==='Escape'&&screen!=='home')run(screen==='tower'?'quitFloor':screen==='game'?($('.realmBattle')?'exitRealm':'leave'):'home')
 if(['Enter',' ','ArrowRight'].includes(e.key)&&$('.nextline')){e.preventDefault();$('.nextline').click()}
})
function atmosphere(){
 const canvas=$('#effects'),ctx=canvas.getContext('2d')
 let w,h,last=0,particles=Array.from({length:54},(_,i)=>({x:Math.random(),y:Math.random(),r:Math.random()+.45,p:Math.random()*6,f:i<12}))
 function resize(){w=canvas.width=innerWidth;h=canvas.height=innerHeight}
 addEventListener('resize',resize);resize()
 function frame(t){
  requestAnimationFrame(frame);if(t-last<40)return;last=t
  if(!pref.fx||document.hidden){if(!canvas.hidden)canvas.hidden=true;return}
  canvas.hidden=false;ctx.clearRect(0,0,w,h)
  const k=t/1000
  for(let j=0;j<3;j++){
   let x=w*(.28+.23*Math.sin(k*.13+j*2)),y=h*(.58+.1*Math.sin(k*.28+j))
   ctx.save();ctx.translate(x,y);ctx.scale(1,.17);let r=w*.46,g=ctx.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,'rgba(183,232,224,.10)');g.addColorStop(1,'rgba(191,235,231,0)');ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()
  }
  for(let p of particles){
   let x=(p.x*(w+100)+Math.sin(k*.35+p.p)*23+k*(p.f?16:3))%(w+100)-50,y=((p.y*h+(p.f?19:-9)*k*p.r)%(h+40)+h+40)%(h+40)-20
   if(x>w*.61&&x<w*.8&&y<h*.48&&screen==='home')continue
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=.52+Math.sin(p.p+k*p.r)*.32
   if(p.f){ctx.rotate(p.p+Math.cos(k*.73+p.p)*1.5);ctx.fillStyle='#ffefe6';ctx.beginPath();ctx.ellipse(0,0,6*p.r,1+1.5*Math.cos(k+p.p)**2,0,0,7);ctx.fill()}
   else{ctx.fillStyle='#ffdf8c';ctx.shadowColor='#ffc342';ctx.shadowBlur=7;ctx.beginPath();ctx.arc(0,0,p.r*1.6,0,7);ctx.fill()}
   ctx.restore()
  }
 }
 requestAnimationFrame(frame)
}
