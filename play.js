let G,scope=-1,filter='all',query='',rev,wordBack=''
const reward=()=>{S.jade+=15;S.xp+=20;day().wins++}
function arena(){
 modal('試煉秘境',`<div class="tabs">${b('arena','自由試煉','active')}${b('realms','三十六境')}${b('review','回想複習')}</div>
 ${b('climb',pic('x20')+'<div>無盡天梯<small>四式混戰　·　最高 '+S.peak+' 層</small></div>'+ico('next'),'climb')}<div class="gallery games">${games.map((v,i)=>b('choose:'+i,pic('x'+[3,1,2,0][i]+[1,0,0,3][i])+'<div><strong>'+v+'</strong>'+note(rules[i])+'<small>最高連擊　'+S.best[i]+'</small></div>')).join('')}</div>${note('自由試煉可預習任一章。每回合完成可得 15 靈玉與 20 修為。三連擊以上另有靈玉獎勵。')}`,'','wide')
}
const pool=(c)=>words.filter(w=>c===5||w.c===c)
function lessonSelect(id,all){
 const opt=(k,t)=>'<option value="'+k+'" '+(all&&k===scope?'selected':'')+'>'+t+'</option>'
 const chaptersList=all?opt(-1,'全卷')+opt(-2,'五章主線'):''
 return '<select class="lessonSelect" aria-label="選擇單字主題" id="'+id+'">'+chaptersList+worlds.map(([t],i)=>'<optgroup label="'+t+'">'+(all?opt(-3-i,t+'全區'):'')+lessonNames.slice(i*6,i*6+6).map((s,j)=>opt(6+i*6+j,s)).join('')+'</optgroup>').join('')+'</select>'
}
function choose(m){
 modal(games[m],chapters.map((ch,i)=>line('<span>'+chLabel(i)+'　'+ch.title+'</span>',btn('free:'+m+':'+i,'挑戰'))).join('')+`<h4>三十六境 · 主題加練</h4><div class="row">${lessonSelect('lesson',false)}${btn('playLesson:'+m,'挑戰')}</div><div class="actions">${go('free:'+m+':5','全卷隨機')}</div>`,'arena','compact')
}
function play(m,c,storyMode=false){
 silence()
 let list=shuffle(pool(c)).slice(0,m===0?5:m===1||m===3?3:5)
 if(storyMode&&c===4)list=[...list.slice(0,3),...shuffle(words.slice(0,24)).slice(0,3)]
 G={m,c,list,storyMode,done:0,combo:0,best:0,wrong:0,bad:[],match:[],left:null,right:null,locks:false}
 stage('game',storyMode?(c===0?'x72':'x'+c+'0'):['x31','x10','x20','x72'][m])
 document.body.dataset.round=m
 if(m===0){G.A=shuffle(list);G.B=shuffle(list);board()}else question()
}
function gameframe(content){
 const g=G
 app.innerHTML=bar(games[g.m],g.storyMode?chapters[g.c].title:g.c>=6?chLabel(g.c):'試煉秘境',`<div class="tools">${musicButton()}${round('how','history','玩法說明')}</div>`,'leave')+`<div class="centerplay"><div class="mentor"><small>玄 淵　·　${suits[g.storyMode?g.c:[3,1,2,0][g.m]]}</small><p>${g.combo>=3?'「這一招，連我都想向你討教。」':['「兩端靈脈，相合便能解印。」','「火候交給我。你來定次序。」','「閉眼。聽劍落在哪裡。」','「記不得就慢慢來。我等你。」'][g.m]}</p></div><section class="battle">
 <div class="row"><span>${g.done} / ${g.list.length}　${g.m?'進度':'靈脈'}</span><b id="combo">連擊 × ${g.combo}</b></div>${meter(g.done/g.list.length*100)}
 <div class="sealbar" aria-hidden="true">${g.list.map((w,i)=>'<i class="'+(i<g.done?'lit':'')+'"></i>').join('')}</div>${content}<div id="feedback"  aria-live="polite"></div></section></div>`
}
function strands(g){
 let lines=g.match.map(id=>{let a=g.A.findIndex(w=>w.id===id),b=g.B.findIndex(w=>w.id===id)
 return '<path d="M0 '+(a*20+10)+' C43 '+(a*20+10)+' 57 '+(b*20+10)+' 100 '+(b*20+10)+'"/>'}).join('')
 return '<svg preserveAspectRatio="none" viewBox="0 0 100 100" class="strands" aria-hidden="true">'+lines+'</svg>'
}
function board(){
 const column=(a,k)=>'<div>'+a.map(w=>b('link:'+k+':'+w.id,k==='A'?w.en:w.zh,'pair '+(G.match.includes(w.id)?'done':G[k==='A'?'left':'right']===w.id?'selected':''),'',G.match.includes(w.id)?'disabled':'')).join('')+'</div>'
 gameframe(note('先選英文，再點相符的中文。')+`<div class="pairs">${column(G.A,'A')}${strands(G)}${column(G.B,'B')}</div>`)
}
function mistake(id){
 G.combo=0;G.wrong++;if(!G.bad.includes(id))G.bad.push(id)
 practice(id,false);save();tone(0);$('#combo').textContent='連擊 × 0'
}
function correct(id){
 if(pref.fx){
 let point=document.createElement('div');point.className='spark';point.setAttribute('aria-hidden','true')
 point.innerHTML=Array.from({length:16},(_,idx)=>'<i style="--r:'+(idx*22.5)+'deg"></i>').join('')
 document.body.appendChild(point);setTimeout(()=>point.remove(),740)
 }
 if(!G.bad.includes(id))practice(id,true)
 G.combo++;G.best=Math.max(G.combo,G.best);G.done++;save();tone(2,2)
}
function pair(side,id){
 let g=G;if(g.locks)return
 id=+id;g[side==='A'?'left':'right']=id
 board()
 if(g.left==null||g.right==null)return
 let w=words[g.left],ok=g.left===g.right
 if(ok){correct(w.id);g.match.push(w.id);if(pref.auto)speak(w.id)}
 else{mistake(w.id);document.querySelectorAll('.pair.selected').forEach(x=>x.classList.add('miss'))}
 g.locks=true;$('#feedback').innerHTML=(ok?'答對了！':'再試一次　')+w.en+' · '+w.zh
 g.left=g.right=null
 setTimeout(()=>{if(G!==g||screen!=='game')return;g.locks=false;if(g.done===g.list.length)result();else board()},ok?390:1250)
}
function question(){
 let g=G,w=g.list[g.done];g.target=w;g.typed=[];g.locks=false
 if(g.m===2){
 let options=shuffle([w,...shuffle(pool(g.c).filter(a=>a!==w)).slice(0,2)])
 gameframe(`<div class="listen">${b('hear',ico('voice',38),'orb wave','重播發音')}<p id="listenText">哪一道劍符與你聽到的讀音相同？</p>${b('hint','看中文提示','textbtn')}</div><div class="pile">${options.map((a,i)=>b('answer:'+a.id,'<small>'+'ABC'[i]+'</small>'+a.en,'option')).join('')}</div>`)
 hear()
 }else{
 g.solution=g.m===1?w.ex.replace(/[?.!]/g,'').split(' '):[...w.en]
 g.bank=shuffle(g.solution)
 if(g.solution.join('')===g.bank.join(''))g.bank.reverse()
 gameframe(`<div class="prompt">${note(g.m===1?'選取詞塊，組出丹方上的句子。':'按順序點擊字母，修復玉簡。')}<h3>${g.m===1?w.tw:w.zh}</h3></div>
 <div class="assembly" id="build"></div><div class="tiles" id="tiles"></div>
 <div class="actions">${btn('hint',g.m===1?'下一詞提示':'下一字母提示')}${btn('undo','退回')}${go('verify',g.m===1?'開爐':'重鑄')}</div>`)
 drawTiles()
 }
}
function drawTiles(){
 let g=G
 $('#build').innerHTML=g.typed.length?g.typed.map((i,j)=>b('erase:'+j,esc(g.bank[i]),'tile used','移除 '+g.bank[i])).join(''):note(g.m===1?'依序放入詞塊':'共 '+g.bank.length+' 個字母')
 $('#tiles').innerHTML=g.bank.map((t,i)=>b('tile:'+i,esc(t),'tile','',g.typed.includes(i)?'disabled':'')).join('')
}
function hear(){let g=G;speak(g.target.id,false,()=>{if(G===g&&$('#listenText'))$('#listenText').textContent='改用中文提示　'+g.target.zh})}
function answer(ok,el){
 let g=G,w=g.target;if(g.locks)return
 if(!ok){mistake(w.id);if(el){el.disabled=true;el.classList.add('miss')}else{let first=g.typed.findIndex((idx,j)=>g.bank[idx]!==g.solution[j]);if(first>=0)g.typed.length=first;drawTiles()}
 $('#feedback').textContent=el?'再聽一次。提示　'+w.zh:'已保留正確的部分。下一個是 '+g.solution[g.typed.length];return}
 g.locks=true;correct(w.id);app.scrollTop=0
 gameframe(`<div class="good">${item([4,10,1,3][g.m])}<h3>${['靈脈相通','丹成','破陣','玉簡復原'][g.m]}</h3>${b('say:'+w.id,ico('voice')+w.en+'　'+w.zh,'speak')}<p>${w.ex}</p>${note(w.tw)}<div class="actions">${go('advance',g.done===g.list.length?'查看成果':'下一題')}</div></div>`)
 if(pref.auto)speak(w.id)
}
function result(){
 let g=G;if(g.paid)return
 g.paid=true;let bonusJade=Math.max(0,g.best-2)*3;S.jade+=bonusJade;S.best[g.m]=Math.max(S.best[g.m],g.best);reward()
 if(g.storyMode)S.p++
 save();tone(3,3)
 gameframe(`<div class="good">${item(5)}<h3>試煉完成</h3><p>最高連擊 ${g.best}　·　首次答對 ${g.list.length-g.bad.length} / ${g.list.length}</p>${note('靈玉 +'+(15+bonusJade)+'　 修為 +20'+(bonusJade?'　含連擊獎勵 +'+bonusJade:''))}${g.bad.length?note('已排入複習　'+g.bad.map(id=>words[id].en).join('、')):''}<div class="actions">${g.storyMode?go('resume','繼續劇情'):btn('again','再挑戰')+go('arenaHome','回到秘境')}</div></div>`)
}
function book(){
 let row=`<div class="tabs">${['全部','已收錄','收藏','錯題'].map((v,i)=>b('filter:'+i,v,['all','get','fav','err'][i]===filter?'active':'')).join('')}</div>`
 modal('玉簡圖鑑',line('已收錄　'+learned().length+' / '+words.length,go('review','複習 '+due().length+' 詞'))+meter(learned().length/words.length*100)+row+`<div class="queryLine">${lessonSelect("scope",true)}<input placeholder="搜尋單字或搭配詞" aria-label="搜尋玉簡" id="query" value="${esc(query)}"></div><div id="wordlist"></div>`,'','wide')
 $('#scope').onchange=e=>{scope=+e.target.value;listWords()}
 $('#query').oninput=e=>{query=e.target.value;listWords()};listWords()
}
function listWords(){
 let res=words.filter(w=>(scope===-1||scope===-2&&w.c<5||scope<=-3&&Math.floor((w.c-6)/6)===-scope-3||scope===w.c)&&(filter==='all'||filter==='get'&&S.cards[w.id]||filter==='fav'&&S.stars.includes(w.id)||filter==='err'&&S.cards[w.id]?.wrong)&&[w.en,w.zh,w.pair].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 let legacy=S.oldWord!=null&&['all','get'].includes(filter)&&'delegate 委派'.includes(query.toLowerCase().trim())?'<p class="letter">舊卷　delegate · 委派<br>delegate a task to someone<br><small>舊版熟練度 '+S.oldWord+'/3　新卷對照 entrust</small></p>':''
 $('#wordlist').innerHTML=legacy+res.map(w=>`<div class="wordrow">${round('say:'+w.id,'voice','播放 '+w.en)}${b('details:'+w.id,`<b>${w.en}</b> <span>${w.zh}</span><small>${chLabel(w.c)} · ${level(w.id)}</small>`,'grow')}${star(w.id)}</div>`).join('')||note('沒有符合條件的玉簡。')
}
function level(i){let t=S.cards[i];return !t?'可預習':t.due<=Date.now()?'待回想':t.level>=4?'熟練':'溫習中'}
function star(i){return b('star:'+i,ico('star',21),'favorite '+(S.stars.includes(+i)?'on':''),S.stars.includes(+i)?'取消收藏':'加入收藏')}
function info(i,back=''){
 wordBack=back
 let w=words[i],t=S.cards[i]
 modal('天語玉簡',`<div class="worddetail">${line('<h3>'+w.en+'</h3>',star(i))}${line('<span>/'+w.ipa+'/</span>',btn('say:'+i,ico('voice')+' 真人發音'))}<h4>${w.pos}　${w.zh}</h4><p>${w.pair}</p>${note(w.hint)}<div class="example">${b('sentence:'+i,ico('voice',17)+' '+w.ex,'textbtn','裝置朗讀例句')}${note(w.tw)}</div>${note(t?'記憶階段 '+t.level+'/6　·　錯誤 '+t.wrong+' 次　·　'+when(t):'讀取此詞後，可加入回想清單。')}<div class="actions">${!t?go('learn:'+i,'收錄玉簡'):go(back||'close',back?'返回圖鑑':'繼續')}</div></div>`,back,'compact')
}
function when(t){let diff=t.due-Date.now();return diff<=0?'現在可複習':diff<3600000?Math.ceil(diff/60000)+' 分鐘後':diff<oneDay?Math.ceil(diff/3600000)+' 小時後':Math.ceil(diff/oneDay)+' 天後'}
function review(){
 let l=learned(),d=due(),fav=words.filter(w=>S.stars.includes(w.id)),err=l.filter(w=>S.cards[w.id].wrong)
 let next=l.map(w=>S.cards[w.id]).sort((a,b)=>a.due-b.due)[0]
 modal('溫故修行',`<div class="center">${item(4)}<h3>${d.length?'待回想　'+d.length+' 詞':next?'下次回想　'+when(next):'第一卷 · 雲海初見'}</h3>${note('先看中文，自己想出英文，再翻開玉簡評分。每次最多 10 詞。')}${go('rev:'+(d.length?'due':l.length?'all':'new'),d.length?'開始回想':l.length?'提前練習':'預習前 6 詞')}</div>
 <div class="actions">${fav.length?btn('rev:fav','收藏 '+fav.length):''}${err.length?btn('rev:err','錯題 '+err.length):''}${btn('book','玉簡圖鑑')}</div>${note('答對後依序間隔 10 分鐘、1、3、7、14、30 天。忘記的詞一分鐘後再排入，提前練習不會延後原訂複習。')}`,'','compact')
}
function newReview(mode){
 let l=mode==='due'?due():shuffle(mode==='fav'?words.filter(w=>S.stars.includes(w.id)):mode==='err'?learned().filter(w=>S.cards[w.id].wrong):mode==='new'?pool(0):learned())
 rev={list:l.slice(0,10),pos:0,ok:0,flip:false}
 flash()
}
function flash(){
 let r=rev,w=r.list[r.pos]
 if(!w){day().review+=r.list.length;save();return modal('回想完成',`<div class="center">${item(4)}<h3>記得 ${r.ok} / ${r.pos} 詞</h3>${note('已依這次的回想結果安排下次複習。')}${go('review','查看安排')}</div>`,'','compact')}
 modal('主動回想　'+(r.pos+1)+' / '+r.list.length,`${meter((r.pos+1)/r.list.length*100)}<div class="flash"><small>${chLabel(w.c)}　·　${w.pos}</small><h3>${w.zh}</h3>${r.flip?b('say:'+w.id,ico('voice')+w.en,'speak')+'<p>'+w.ex+'</p>'+note(w.tw):'<p>回想英文怎麼說</p>'}</div><div class="actions">${r.flip?btn('rate:0','還不熟')+go('rate:1','記得'):go('flip','翻開玉簡')}</div>`,'review','compact')
 if(r.flip&&pref.auto)speak(w.id)
}
Object.assign(ui,{arena,choose,playLesson:m=>play(+m,+$('#lesson').value),free:(m,c)=>play(+m,+c),link:pair,hear,answer:(i,el)=>answer(+i===G.target.id,el),
 how:()=>modal(games[G.m],'<p>'+rules[G.m]+'</p>'+note('每題都可重試，不消耗靈玉。'),'','compact'),
 leave:()=>G.paid?(G.storyMode?story():ui.arenaHome()):ask('離開試煉','本輪連擊將重置，已收錄的玉簡會保留。',()=>G.storyMode?story():ui.arenaHome()),
 hint:()=>{let g=G;if(g.m===2){$('#listenText').textContent=g.target.zh;return}let k=g.typed.findIndex((i,j)=>g.bank[i]!==g.solution[j]);say(k>=0?'請檢查第 '+(k+1)+' 格':g.solution[g.typed.length]||'已完成，請提交')},
 tile:i=>{if(!G.typed.includes(+i)){G.typed.push(+i);tone(G.typed.length%6);drawTiles()}},erase:j=>{G.typed.splice(+j,1);drawTiles()},undo:()=>{G.typed.pop();drawTiles()},
 verify:()=>{if(G.typed.length!==G.solution.length)return say('還有未使用的'+(G.m===1?'詞塊':'字母'));answer(G.typed.every((i,j)=>G.bank[i]===G.solution[j]))},
 advance:()=>{silence();G.done===G.list.length?result():question()},again:()=>play(G.m,G.c),arenaHome:()=>{home();arena()},resume:()=>{silence();story()},
 book,filter:i=>{filter=['all','get','fav','err'][i];book()},word:i=>info(+i),details:i=>info(+i,'book'),learn:i=>{learn(+i);save();info(i,wordBack);say('玉簡已收錄')},
 star:(i,el)=>{i=+i;if(S.stars.includes(i))S.stars=S.stars.filter(x=>x!==i);else add('stars',i);save();if($('#wordlist'))listWords();else el.outerHTML=star(i)},
 say:i=>speak(i),sentence:i=>speak(i,true),review,rev:newReview,flip:()=>{rev.flip=true;flash()},rate:v=>{let w=rev.list[rev.pos++];rev.ok+=+v;practice(w.id,v==='1',true);save();rev.flip=false;flash()}})

