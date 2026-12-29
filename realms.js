const worlds=[
 ['仙門日常','仙門','x70','我不收徒。那間空著的廂房，倒是可以借你。','山門落雪','掌門問他，你何時搬走。玄淵把第二把鑰匙擱在你掌心。「她有鑰匙。去留，問她自己。」'],
 ['總裁密令','長夜','x60','辭呈我看了。有一條，我得親自跟你談。','最後條款','合約最後一頁，多了一行端正的小字。「自今日起，甲方不得再以加班為由，耽誤與乙方共進晚餐。」'],
 ['御劍遠行','遠行','x20','握緊了。劍上風大，你若怕高，就看著我。','渡海劫','你問他為何捨近求遠。玄淵收起御劍，指著海面浮起的月亮。「上回你說想看。這次，趕上了。」'],
 ['月下心事','月下','x30','有些話，當面說不出口。信放在琴下了。','問心鏡','鏡中是他伏案寫信的模樣。三百年，一千封，沒有一封寄出。每封的開頭都一樣。「見字如晤，今日也想你。」'],
 ['九重試煉','九重','x40','天命只寫到這裡。往後的事，你我自己定。','破天命','天書上，你的名字正一筆一筆消失。他沒有阻止。「我答應過你，這一世，不讓天替你選。」']
]
const lessonNames='晨起開門 藏書閣 聽風傳音 初識同門 長街尋人 玉市議價 入職長夜 閣中議事 秘書面試 密卷疑雲 雲端來信 靈玉帳本 出發前夕 登機奇遇 風雪驟至 山谷迷途 靈草花園 海上歸舟 燈下許願 真假誓言 心跳失序 前塵舊夢 生辰之約 雨夜和解 兵臨城下 鎮魂古塔 追蹤營救 丹房療傷 逆命之劍 自由之身'.split(' ')
const lessonLines=[
 '推窗之前，先把我給你的披風穿上。','第三頁夾了張字條。你念給我聽。','隔了這麼多年，你還認得我的聲音嗎？','同門都叫我仙尊。你喚我的名字便好。','你若走散了，就在橋頭的花店等我。','兩枚玉戒？……店家，兩枚都包起來。',
 '第一天上班，你的座位就在我對面。','會議可以延後，陪你吃飯的時間不行。','輪到你提問了。公事、私事，都可以。','別簽字。先看清楚那行紅字是誰寫的。','一封寄自三百年前的信，收件人是你。','這月多了一筆花銷。給你的生辰禮。',
 '地圖你收著。我怕你走了，就找不到回去的路。','頭一回坐飛機？巧了，我也是。','雪要下大了。把手給我。','山谷裡有回音，正好聽你再喚我一聲。','這株草，需兩個人一同照料才會開花。','若想看海，我陪你多留幾日。',
 '不必許我平安。留一個願望給自己。','問心石已亮了。這一回，換我說實話。','別看我。……我的心跳，你也聽得見？','我記得那座小屋。你在門前種了棵梨樹。','今夜的琴，只彈給你一人聽。','我不該替你做主。傘往你那邊挪一點。',
 '城門交給我。你去把人帶回來。','那道護身符裡，封著我的一縷魂。','別追那道白影。看地上的腳印。','傷在左手，右手還能替你束髮。','若這一劍失手，我們就再試一次。','從今以後，你只做你自己。'
]
const realmModes=['看義選字','補全搭配','情境填空','聽音辨義','翻牌尋契','聽寫靈咒','守境混戰']
const worldOf=k=>Math.min(4,Math.floor(k/7))
const realmTitle=k=>k===35?'天契終試':k%7===6?worlds[worldOf(k)][4]:lessonNames[worldOf(k)*6+k%7]
const realmLine=k=>k===35?'天契已斷。這一次，你還願意與我同行嗎？':k%7===6?worlds[worldOf(k)][3]:lessonLines[worldOf(k)*6+k%7]
const gates=()=>[6,13,20,27,34].filter(i=>S.realmStars[i]).length
const unlocked=k=>k===35?gates()===5:k%7!==6||S.realmStars.slice(k-6,k).every(Boolean)
const shine=count=>`<span class="rStars" aria-label="${count} 星">${[0,1,2].map(x=>'<i class="'+(x<count?'lit':'')+'">✦</i>').join('')}</span>`
const isExam=k=>k===35||k%7===6
const realmNo=k=>String(k+1).padStart(2,'0')
const focusWorld=()=>{let k=S.realmStars.findIndex(s=>!s);return k<0?4:worldOf(k)}
let R=null
function realms(j){
 let [name,,art,lineText]=worlds[j],done=S.realmStars.filter(Boolean).length
 const tile=i=>{
  const k=j*7+i,open=unlocked(k)
  return b('visitRealm:'+k,`<em>${realmNo(k)}</em><span><strong>${realmTitle(k)}</strong><small>${open?realmModes[i]:'通過本區六關解鎖'}</small></span>${open?shine(S.realmStars[k]):ico('lock',17)}`,'realmTile'+(i===6?' guard':'')+(!open?' locked':''),'','')
 }
 modal('三十六境',`<div class="realmBanner">${pic(art)}<div><small>第${ncn(j)}境　·　已過 ${done} / 36 關</small><h3>${name}</h3><p>${lineText}</p></div></div>
 <div class="tabs realmTabs">${worlds.map((w,i)=>b('world:'+i,w[1],i===j?'active':'')).join('')}</div>
 <div class="realmTiles">${Array.from({length:7},(_,i)=>tile(i)).join('')}</div>
 ${b('visitRealm:35',item(1)+'<span>天契終試</span>'+(unlocked(35)?shine(S.realmStars[35]):'<small>守境戰　'+gates()+' / 5</small>')+ico(unlocked(35)?'next':'lock',16),'lastRealm')}
 <div class="realmStats">${b('realmHelp','玩法與獎勵','textbtn')}<span>星辰　${S.realmStars.reduce((a,t)=>a+t,0)} / 108</span></div>`,'','wide')
}
function previewRealm(k){
 const j=worldOf(k),boss=isExam(k),n=k===35?12:6,pass=Math.ceil(n*2/3)
 if(!unlocked(k))return say(k===35?'通過五場守境戰，即可解開天契。':'先完成這一境的六個主題關。')
 const cards=boss?note((k===35?'從全卷 210 詞抽出 12 題':'從本區 36 詞抽出 6 題')+'，優先抽取待複習的錯詞。題型混合，答對 '+pass+' 題即可過關。'):`<div class="realmPreview">${pool(6+j*6+k%7).map(w=>b('say:'+w.id,ico('voice',16)+'<span><b>'+w.en+'</b><small>'+w.zh+'</small></span>','', '播放 '+w.en)).join('')}</div>`
 modal(realmNo(k)+' · '+realmTitle(k),`<div class="realmQuote">${pic(k===35?'x50':worlds[j][2])}<p>「${realmLine(k)}」</p></div>${note(boss?'混合試煉　·　'+n+' 題':realmModes[k%7]+'　·　點選單字，先聽一遍') }${cards}${!boss?note(k%7===4?'先記住牌面，蓋牌後翻出六對中英玉簡。':'六題答對四題即可過關。'):''}<div class="actions">${btn('world:'+j,'返回地圖')}${go('enterRealm:'+k,'開始挑戰')}</div>`,'world:'+j,'compact')
}
function pickRealm(k){
 let j=worldOf(k)
 if(!isExam(k))return shuffle(pool(6+j*6+k%7))
 let selection=shuffle(k===35?words:words.slice(30+j*36,66+j*36))
 let weak=w=>S.cards[w.id]?.wrong&&S.cards[w.id].due<=Date.now()?1:0
 return shuffle(selection.sort((a,b)=>weak(b)-weak(a)).slice(0,k===35?12:6))
}
function enterRealm(k){
 if(!unlocked(k))return
 silence()
 let list=pickRealm(k),j=worldOf(k)
 R={k,j,list,at:0,score:0,wrong:[],finished:false,locked:false,modes:isExam(k)?shuffle([0,1,2,3,5,2,0,3,5,1,0,2].slice(0,list.length)):list.map(()=>k%7)}
 stage('game',k===35?'x50':worlds[j][2]);document.body.dataset.round='realm'
 if(R.modes[0]===4){
  Object.assign(R,{tiles:shuffle(list.flatMap(w=>['en','zh'].map(lang=>({w,lang})))),turns:0,flipped:[],matched:[],preview:true})
  showTiles()
 }else realmQuestion()
}
function realmFrame(content){
 let r=R
 app.innerHTML=bar(realmTitle(r.k),'三十六境　·　第 '+(r.k+1)+' 關','<div class="tools">'+musicButton()+round('realmHelp','history','關卡說明')+'</div>','exitRealm')+`<div class="centerplay"><div class="mentor"><small>玄 淵　·　${worlds[r.j][0]}</small><p>「${realmLine(r.k)}」</p></div><section class="battle tower realmBattle">${line('<span>'+realmModes[r.modes[r.at]]+'</span>',r.tiles?'<b>翻牌　'+r.turns+' 次</b>':'<b>答對 '+r.score+'　·　第 '+(r.at+1)+' / '+r.list.length+' 題</b>')}${meter((r.tiles?r.matched.length:r.at)/r.list.length*100)}${content}</section></div>`
 app.scrollTop=0
}
function realmQuestion(){
 const r=R,w=r.list[r.at],m=r.modes[r.at]
 silence();r.locked=false
 let regex=new RegExp('\\b'+w.en+'\\b','ig')
 const missing=s=>s.replace(regex,'<span class="rgap">_____</span>')
 const sound=b('listenRealm',ico('voice',31),'orb wave','重播單字')
 const title=['找出相符的英文','選出缺少的單字','補上句中缺字','聽發音，選出中文意思','','聽發音，輸入完整單字'][m]
 const prompt=[w.zh,missing(w.pair),missing(w.ex),sound,'',sound][m]
 let opts=shuffle(r.list.filter(x=>x!==w)).slice(0,3)
 const controls=m===5?`<form class="writeWord" id="spelling"><input id="dictation" placeholder="輸入英文單字" aria-label="輸入英文單字" inputmode="text" maxlength="36" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" autocorrect="off"><div class="actions">${btn('passWord','還不會')}<button class="btn primary" type="submit">交卷</button></div></form>`:`<div class="gallery toweropts">${shuffle([...opts,w]).map(o=>b('realmPick:'+o.id,m===3?o.zh:o.en,'option')).join('')}</div>`
 realmFrame(`<div class="prompt">${note(title)}<h3>${prompt}</h3><div id="rHint">${m===0?'':m===1?w.zh:m===2?w.tw:b('rHint','看中文提示','textbtn')}</div></div>${controls}<div id="feedback" aria-live="polite"></div>`)
 if(m===5)$('#spelling').onsubmit=e=>{e.preventDefault();let s=$('#dictation').value.trim().toLowerCase();if(s)gradeRealm(s===w.en);else say('請輸入單字，或選「還不會」。')}
 if(m===3||m===5)ui.listenRealm()
}
function gradeRealm(ok){
 let r=R;if(!r||r.locked||r.finished)return
 r.locked=true;silence()
 let w=r.list[r.at]
 practice(w.id,ok);save()
 if(ok){r.score++;tone(2,2)}else{r.wrong.push(w);tone(0)}
 $('.realmBattle>.row b').textContent='答對 '+r.score+'　·　第 '+(r.at+1)+' / '+r.list.length+' 題'
 $('.realmBattle .meter i').style.width=(r.at+1)/r.list.length*100+'%'
 document.querySelectorAll('.realmBattle .toweropts button').forEach(el=>{el.disabled=true;if(el.dataset.do==='realmPick:'+w.id)el.classList.add('right')})
 if($('#spelling')){$('#spelling .actions').remove();$('#dictation').disabled=true}
 if($('#rHint'))$('#rHint').innerHTML=''
 $('#feedback').innerHTML=`<div class="rResult"><strong>${ok?'答對了':'已排入複習'}</strong>${b('say:'+w.id,ico('voice',18)+w.en+' · '+w.zh,'textbtn')}<p>${w.ex}</p>${note(w.tw)}${go('nextRealmQ',r.at+1===r.list.length?'查看結果':'下一題')}</div>`
 if(pref.auto)speak(w.id)
 $('#feedback').scrollIntoView({block:'nearest'})
}


function showTiles(){
 let r=R
 let html=r.tiles.map(({w,lang},i)=>{
  let done=r.matched.includes(w.id),up=done||r.flipped.includes(i)||r.preview
  return b('rTile:'+i,up?w[lang]:lang==='zh'?'中':'En','memoryCard '+(done?'done':up?'open':'back'),up?w[lang]:'第 '+(i+1)+' 張，'+(lang==='zh'?'中文牌':'英文牌'),up?'disabled':'')
 }).join('')
 if(!$('.memoryGrid')){
  realmFrame(`<div class="memoryGrid"></div><div id="feedback" aria-live="polite"></div>`)
 }
 $('.memoryGrid').innerHTML=html
 $('.realmBattle>.row').lastElementChild.textContent='翻牌　'+r.turns+' 次'
 $('.realmBattle .meter i').style.width=r.matched.length/6*100+'%'
 $('#feedback').innerHTML=r.preview?note('記住位置，再依序翻開一張英文和一張中文。')+go('sealTiles','記好了，蓋牌'):r.matched.length===6?go('realmDone','六契已成 · 查看結果'):note('已配對 '+r.matched.length+' / 6　·　中英各翻一張')
}
function rTile(i){
 let r=R;if(!r||r.locked||r.preview||r.finished)return
 let tile=r.tiles[i],prev=r.tiles[r.flipped[0]]
 if(r.matched.includes(tile.w.id)||r.flipped.includes(i))return
 if(prev&&prev.lang===tile.lang){say('再翻一張'+(tile.lang==='en'?'中文':'英文')+'牌');return}
 r.flipped.push(i)
 if(!prev){showTiles();return}
 r.turns++;r.locked=true
 let ok=prev.w.id===tile.w.id
 if(ok){r.matched.push(tile.w.id);practice(tile.w.id,true);save();tone(2,2);if(pref.auto)speak(tile.w.id)}
 else tone(0)
 showTiles()
 if(r.matched.length===6){r.locked=false;return}
 $('#feedback').textContent=ok?tile.w.en+'　·　'+tile.w.zh:'這兩張不相配，再試一次。'
 setTimeout(()=>{
  if(R!==r||r.finished)return
  r.locked=false;r.flipped=[];showTiles()
 },ok?380:1100)
}
function realmDone(){
 let r=R;if(!r||r.finished)return
 r.finished=true;silence()
 let k=r.k,n=r.list.length,pass=!!r.tiles||r.score>=Math.ceil(n*2/3)
 let stars=!pass?0:r.tiles?r.turns<=8?3:r.turns<=12?2:1:r.score===n?3:r.score>=n*5/6?2:1
 let old=S.realmStars[k],gain=stars>old?(stars-old)*(isExam(k)?12:5):0,xp=pass?(old?4:20):0
 if(pass){S.realmStars[k]=Math.max(stars,old);S.jade+=gain;S.xp+=xp;day().wins++;save();tone(2,3)}
 R=null;home()
 let next=S.realmStars.findIndex((s,i)=>!s&&i>k&&unlocked(i))
 if(next<0)next=S.realmStars.findIndex((s,i)=>!s&&unlocked(i))
 let fin=k===35,sceneText=fin?'他折起天契，將背面翻給你看。上頭沒有上古咒文，只有一行墨跡未乾的小字。「明晨一起吃早飯，好嗎？」':worlds[r.j][5]
 let footer=pass&&isExam(k)?`<section class="realmLetter">${pic(fin?'x51':['x71','x61','x21','x31','x41'][r.j])}<p>${sceneText}</p></section>`:''
 modal(pass?realmTitle(k)+' · 通關':'再試一次',`<div class="center summaryR">${shine(stars)}<h3>${r.tiles?'翻牌 '+r.turns+' 次　·　六對相合':'答對 '+r.score+' / '+n+' 題'}</h3>${note(pass?'修為 +'+xp+'　靈玉 +'+gain+'　·　最佳 '+S.realmStars[k]+' 星':'答對 '+Math.ceil(n*2/3)+' 題即可通關。')}</div>${footer}${r.wrong.length?note('錯題已排入回想，點按重聽。')+'<div class="retrySet">'+r.wrong.map(w=>b('say:'+w.id,ico('voice',15)+w.en+' · '+w.zh,'textbtn')).join('')+'</div>':''}<div class="actions">${btn('world:'+r.j,'地圖')}${(pass?btn:go)('visitRealm:'+k,'再挑戰')}${pass&&next>=0?go('visitRealm:'+next,'下一關'):''}</div>`,'','compact')
}
Object.assign(ui,{
 realms:()=>realms(focusWorld()),world:j=>{silence();realms(+j)},visitRealm:k=>previewRealm(+k),enterRealm:k=>enterRealm(+k),
 exitRealm:()=>ask('離開此關','已作答的單字會保留。本關下次將重新開始。',()=>{let j=R.j;R=null;home();realms(j)}),
 rHint:()=>{$('#rHint').textContent=R.list[R.at].zh},
 listenRealm:()=>{let r=R,w=r.list[r.at];speak(w.id,false,()=>{if(R===r&&r.list[r.at]===w&&$('#rHint'))$('#rHint').textContent=w.zh})},
 realmPick:(id,el)=>{if(!R||R.locked)return;let ok=R.list[R.at].id===+id;if(!ok)el.classList.add('miss');gradeRealm(ok)},
 passWord:()=>gradeRealm(false),
 nextRealmQ:()=>{if(!R||!R.locked)return;if(++R.at===R.list.length)realmDone();else realmQuestion()},
 rTile:i=>rTile(+i),sealTiles:()=>{R.preview=false;showTiles()},realmDone,
 realmHelp:()=>modal('三十六境 · 玩法',`<p>五境各有六個主題關，可任選起點。每境完成六關，就能挑戰守境戰。通過五場守境戰後，天契終試開啟。</p><h4>通關與星辰</h4><p>六題答對四、五、六題，依序可得一至三星。終試有十二題，門檻為八、十、十二題。</p><p>翻牌尋契每兩張算一次，找齊六對即可過關。八次內三星，十二次內兩星。翻錯位置不計入英文錯題。</p><h4>獎勵</h4><p>首次過關得 20 修為，再過關得 4 修為。每增加一顆最佳星辰，主題關得 5 靈玉，守境戰與終試得 12 靈玉。</p>${note('答錯的單字一分鐘後可回想。聽寫時不分大小寫。')}`,R?'':'realms','compact')
})
