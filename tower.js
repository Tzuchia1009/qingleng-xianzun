let tower
function climb(){
 tower={lives:3,score:0,streak:0,spent:false,seen:[],seenKinds:[],over:false,locked:false}
 stage('tower','x20')
 nextFloor()
}
function nextFloor(){
 let t=tower
 t.locked=false;silence()
 let pool=shuffle(words.filter(w=>!t.seen.includes(w.id)))
 const weak=pool.filter(w=>S.cards[w.id]?.wrong&&S.cards[w.id].due<=Date.now())
 t.word=(weak.length&&Math.random()<.6?weak:pool)[0]
 t.seen.push(t.word.id)
 if(t.seen.length>15)t.seen.shift()
 if(!t.seenKinds.length)t.seenKinds=shuffle([0,1,2,3])
 t.kind=t.seenKinds.shift()
 const w=t.word
 const others=shuffle(pool.filter(x=>x!==w)).sort((a,b)=>Number(b.pos===w.pos)-Number(a.pos===w.pos)).slice(0,3)
 t.answers=shuffle([...others,w])
 let clue=[w.en,w.zh,w.ex.replace(new RegExp('\\b'+w.en+'\\b','i'),' _____ '),b('soundFloor',ico('voice',28),'orb wave','重播發音')][t.kind]
 let name=['找出中文意思','憑記憶尋找英文','補上例句中的空格','聽音選字'][t.kind]
 let suit=[2,1,3,4][Math.floor(t.score/5)%4]
 changeArt('x'+suit+(t.streak>=3?'1':'0'))
 app.innerHTML=bar('無盡天梯','個人最高　'+S.peak+' 層',`<div class="tools">${musicButton()}${round('towerHelp','history','天梯規則')}</div>`,'quitFloor')+`<div class="centerplay">
 <div class="mentor"><small>玄 淵　·　${suits[suit]}</small><p>${t.streak>=3?'「答得好。下一劍，隨我來。」':'「你只管往前走。我替你守著退路。」'}</p></div>
 <section class="battle tower"><div class="row"><b>第 ${t.score+1} 層</b><span class="life" aria-label="剩餘 ${t.lives} 顆心">${item(9).repeat(t.lives)}</span><span>連擊 × ${t.streak}</span></div>${meter(t.streak%5*20)}
 <div class="prompt">${note(t.kind===2?name+'　·　'+w.zh:name)}<h3 id="floorClue">${clue}</h3></div>
 <div class="gallery toweropts">${t.answers.map((a,i)=>b('floor:'+a.id,esc(t.kind===0?a.zh:a.en),'option')).join('')}</div>
 <div class="row rescue">${b('rescue','玄淵助陣 · 排除兩項','btn','',t.spent?'disabled':'')}${btn('cashout','收劍結算')}</div><div id="feedback" aria-live="polite"></div></section></div>`
 if(t.kind===3)ui.soundFloor();app.scrollTop=0
}
function floor(id,button){
 let t=tower;if(t.locked)return
 t.locked=true
 let w=t.word,ok=w.id===+id,heal=false
 silence();practice(w.id,ok)
 if(ok){
  t.score++;t.streak++;tone(2,2)
  heal=t.streak%5===0&&t.lives<3
  if(heal)t.lives++
  S.peak=Math.max(t.score,S.peak)
 }else{t.streak=0;t.lives--;tone(0);button.classList.add('miss')}
 save()
 $('.life').innerHTML=item(9).repeat(t.lives)
 $('.life').ariaLabel='剩餘 '+t.lives+' 顆心'
 document.querySelectorAll('.toweropts button').forEach(e=>{e.disabled=true;if(e.dataset.do==='floor:'+w.id)e.classList.add('right')})
 $('.rescue').remove()
 $('#feedback').innerHTML=`<p>${ok?heal?'五連擊 · 回復一心':'破陣成功':'失去一心'}　${b('say:'+w.id,ico('voice',16)+w.en+' · '+w.zh,'textbtn')}</p>${note(w.pair)}${go(t.lives?'moreFloor':'cashout',t.lives?'前往第 '+(t.score+1)+' 層':'結算')}</div>`
 if(pref.auto)speak(w.id)
 $('#feedback').scrollIntoView({block:'nearest'})
}
function cashout(){
 let t=tower;if(t.over)return
 t.over=true
 let gain=Math.min(120,t.score*3)
 S.jade+=gain;S.xp+=t.score*4
 if(t.score)day().wins++
 save();home();tone(2,3)
 modal('無盡天梯',`<div class="center">${item(1)}<h3>突破 ${t.score} 層</h3><p>個人最高　${S.peak} 層</p>${note('靈玉 +'+gain+'　修為 +'+t.score*4)}</div><div class="actions">${btn('arena','試煉秘境')}${go('climb','再戰一回')}</div>`,'','compact')
}
Object.assign(ui,{climb,moreFloor:nextFloor,floor,cashout,quitFloor:()=>ask('離開天梯','現在結算並領取已通過樓層的獎勵？',cashout),
 towerHelp:()=>modal('天梯規則','<p>中翻英、英翻中、例句填空與聽音交替出現。答錯扣一心，五連擊補一心，上限三心。每局可請玄淵排除兩個錯誤選項一次。</p>'+note('每層獎勵 3 靈玉與 4 修為，每局最多 120 靈玉。可以隨時收劍結算。'),'','compact'),
 soundFloor:()=>speak(tower.word.id,false,()=>{if(screen==='tower'&&$('#floorClue'))$('#floorClue').textContent=tower.word.zh}),
 rescue:()=>{if(tower.spent||tower.locked)return;tower.spent=true;document.querySelector('[data-do=rescue]').disabled=true;shuffle([...document.querySelectorAll('.toweropts button')].filter(x=>x.dataset.do!=='floor:'+tower.word.id)).slice(0,2).forEach(x=>{x.disabled=true;x.style.opacity=.22});tone(3,2)}
})

