let avatar=0,imported
const bonus=null
function refresh(){if(screen==='home')home();else if(screen==='room')room();else document.querySelectorAll('[data-do="music"]').forEach(x=>x.outerHTML=musicButton())}
function profile(){
 avatar=S.avatar
 modal('道友小傳',`<div class="avatars">${[0,1,2,3].map((i)=>b('avatar:'+i,face(i),i===avatar?'active':'','頭像 '+(i+1))).join('')}</div><label>道號<input id="username" maxlength="8" value="${esc(S.name)}"></label>
 ${line('修為　'+S.xp,'好感　'+S.bond)}${line('收錄　'+learned().length+' / '+words.length,'結局　'+S.ends.length+' / 3')}
 ${note('每 100 修為提升一個境界，600 修為可飛升。道號會出現在劇情中。')}
 <div class="actions">${btn('saves','存檔管理')}${go('rename','保存')}</div>`,'','compact')
}
function settings(){
 let opts=[['music','古琴背景音樂'],['sfx','五聲點按音效'],['auto','自動朗讀新詞'],['fx','飛花與流霧']]
 modal('設定',opts.map(([k,t])=>line(t,b('pref:'+k,pref[k]?'開啟':'關閉','switch '+(pref[k]?'on':''),t,'aria-pressed="'+!!pref[k]+'"'))).join('')+`<div class="pile">${go('saves','存檔與跨裝置轉移')}${btn('manual','玩法與素材來源')}</div>`,'','compact')
}
function summary(s){
 return `<div class="slot"><b>${chLabel(s.c)} · ${chapters[s.c].title}</b><small>${esc(s.name)}　玉簡 ${Object.keys(s.cards).length}　好感 ${s.bond}</small><small>三十六境　${s.realmStars?.filter(Boolean).length||0} / 36 關</small><small>${new Date(s.saved).toLocaleString('zh-TW',{hour12:false})}</small></div>`
}
function saves(){
 let html=`<h4>自動存檔</h4>${line(summary(S),btn('reset','新旅程'))}<h4>手動存檔</h4>`
 for(let i=1;i<=4;i++){
 let s=read('slot'+i)
 html+=line(`<span>${ncn(i)}</span><div class="grow">${s?summary(s):'空白玉簡'}</div>`,`<div class="inrow">${btn('save:'+i,'保存')}${s?btn('load:'+i,'讀取')+b('delete:'+i,ico('close',16),'textbtn','刪除第'+i+'欄'):''}</div>`)
 }
 modal('存檔管理',html+`<h4>跨裝置存檔碼</h4>${note('匯出目前進度，或貼上另一台裝置的存檔碼。支援舊版 XYXZ 碼。')}<textarea id="code" aria-label="存檔碼" spellcheck="false" placeholder="在此貼上存檔碼"></textarea>
 <div class="actions">${go('export','匯出並複製')}${btn('import','匯入')}</div>${note('自動保存章節與選擇。試煉從該關開頭繼續。天梯請先結算。手動欄位與音效設定分開保存。')}`,'settings')
}
function encode(s){
 let bytes=new TextEncoder().encode(JSON.stringify(s)),bin='';for(const byte of bytes)bin+=String.fromCharCode(byte);return 'XYXZ2-'+btoa(bin)
}
function decode(code){
 code=code.replace(/\s/g,'')
 if(code.length>80000||!/^XYXZ2?-/.test(code))throw Error()
 return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.split('-')[1]),c=>c.charCodeAt(0)))))
}
async function copyBox(id){
 let field=$(id);field.select()
 try{await navigator.clipboard.writeText(field.value);say('已複製')}catch{try{if(document.execCommand('copy'))return say('已複製')}catch{}say('已選取，請手動複製')}
}
function restore(data){S=clean(data);pending=null;ep=null;G=null;save();home();say('已載入　'+chLabel(S.c)+' · '+chapters[S.c].title)}
function tasks(){let d=day();return [['今日見面禮',true,20],['完成一場試煉',d.wins>=1,30],['在洞府觸碰玄淵',!!d.touch,15],['完成一輪回想',d.review>0,25]]}
const ready=()=>tasks().some((a,i)=>a[1]&&!(day().claims&(1<<i)))
function daily(){
 modal('每日仙緣',`<div class="center">${item(7)}<h3>靈玉　${S.jade}</h3>${note('每天依裝置日期更新，隨時可以回來。')}</div>`+tasks().map(([name,ok,n],i)=>line('<div>'+name+note('靈玉 +'+n)+'</div>',day().claims&(1<<i)?note('已領取'):ok?go('claim:'+i,'領取'):btn(['','arena','room','review'][i],'前往'))).join(''),'','compact')
}
const mailList=()=>[15,...S.routes.filter(i=>i<S.complete*3)].reverse()
const unread=()=>mailList().some(i=>!S.letters.includes(i))
function letterOf(i){let c=Math.floor(i/3);return i===15?['初來乍到','我叫玄淵。你若記不住也無妨，我明日再說一次。桌上的靈茶留給你，涼了就來找我。','入門書']: [chapters[c].letter[0],chapters[c].letter[i%3+1],chLabel(c)+' · '+romance[i%3]]}
function letters(){modal('仙鶴傳書',mailList().map(i=>{let l=letterOf(i);return line(item(6)+'<div class="grow">'+l[0]+note(l[2])+'</div>',S.letters.includes(i)?btn('letter:'+i,'重讀'):go('letter:'+i,'拆閱'))}).join('')+note('通關後收信。回到章回繪卷，改選分支，可以收到另一封信。'),'','compact')}
function shop(){
 modal('珍寶閣',`${line('我的靈玉　'+S.jade,btn('daily','每日仙緣'))}
 <div class="gallery">${b('extra',pic('x61')+'<strong>番外 · 長夜歸人</strong><small>總裁篇　'+(bonus?'已開啟':'可試讀')+'</small>')}${b('buy:3',pic('x51')+'<strong>鳳燭同心</strong><small>洞府衣裝 · '+(hasSuit(5)?'已擁有':'260 靈玉')+'</small>')}</div>
 <h4>洞府贈禮</h4>${giftNames.map((v,i)=>line(item([10,0,4][i])+'<div class="grow">'+v+note('持有 '+S.gifts[i]+' 份')+'</div>',btn('buy:'+i,[15,30,45][i]+' 靈玉'))).join('')}
 ${note('靈玉由試煉、章回和每日任務獲得。鳳燭同心也可透過心動結局解鎖。')}`)
}
const introExtra=[[5,'回到人間的第七天，你在大樓頂層收到一封邀請函。主旨寫著：離職面談，預計一輩子。'],[0,'電影還有兩個小時才開場。要不要先談談你這份 #2？'],[0,'第三頁，乙方每年享有三百六十五天有薪假。我已經簽了。'],[4,'玄總，你這是缺員工，還是缺人陪你放假？']]
function extra(){
 modal('番外 · 長夜歸人',pic('x61','cover')+'<h3>離職面談，預計一輩子</h3>'+note('回到現代的第七天，玄淵帶著一份堪稱荒唐的新合約，重新坐到你對面。')+note('現代總裁篇 · 開放前四幕試讀')+'<div class="actions">'+go('readExtra','免費試讀')+'</div>','shop','compact')
}
function finishExtra(){ep=null;home();extra();say('試讀至此')}
function manual(){
 modal('遊玩指南與來源',`<h4>從仙山啟程</h4><p>開啟仙途後，點對話框或按空白鍵繼續。點金字查詞。已讀章節可重玩，每一章的三個選擇會解鎖三種信件。第五章決定結局。</p><h4>三十六境</h4><p>五區各六個主題，每關可先預習六詞。集齊一區六枚通關印，就能挑戰守境戰。拿下五場守境戰，開啟終試。每關保留最高星數，進度可隨存檔碼轉移。</p><h4>洞府與複習</h4><p>輕觸髮間、臉頰與心口，或用靈玉兌換禮物。圖鑑可查詞與收藏。主動回想採自評，試煉會記錄作答。進度保存在本機，清除瀏覽資料前請先匯出。</p>
 <div class="legal">${window.credits||''}</div>`,'settings')
}
Object.assign(ui,{profile,avatar:i=>{avatar=+i;document.querySelectorAll('.avatars button').forEach((el,j)=>el.classList.toggle('active',j===avatar))},
 rename:()=>{S.name=$('#username').value.trim().slice(0,8)||'雲初';S.avatar=avatar;save();home();say('已保存')},
 music:()=>{pref.music=!pref.music;write('prefs',pref);sound();document.querySelectorAll('[data-do="music"]').forEach(x=>x.outerHTML=musicButton());say(pref.music?'琴音已開':'琴音已關')},
 pref:k=>{pref[k]=!pref[k];write('prefs',pref);sound();refresh();settings()},
 settings,manual,saves,reset:()=>ask('開啟新旅程','將重設自動存檔。手動欄位會保留。',()=>restore(blank()),'saves'),
 save:i=>{const put=()=>{save();write('slot'+i,S);saves();say(storageOK?'已保存至第 '+i+' 欄':'本次僅暫存，請匯出存檔碼')};read('slot'+i)?ask('覆寫存檔','要覆寫第 '+i+' 欄嗎？',put,'saves'):put()},
 load:i=>ask('讀取存檔','將以第 '+i+' 欄取代目前自動存檔。',()=>restore(read('slot'+i)),'saves'),
 delete:i=>ask('刪除欄位','確定刪除第 '+i+' 欄的存檔？',()=>{write('slot'+i,null);saves()},'saves'),
 export:()=>{$('#code').value=encode(S);copyBox('#code')},
 import:()=>{try{let code=$('#code').value.trim();imported=decode(code);ask('匯入存檔',(code.startsWith('XYXZ-')?'舊版將從該章開頭續讀，保留已收錄舊詞、好感、修為與贈禮。':'')+'確認以這份進度取代自動存檔？'+summary(imported),()=>restore(imported),'saves')}catch{say('存檔碼無效或不完整，原進度未更動')}},
 daily,claim:i=>{let t=tasks()[i],d=day();if(!t[1]||d.claims&1<<i)return;d.claims|=1<<i;S.jade+=t[2];save();refresh();daily();tone(3,3);say('靈玉 +'+t[2])},
 letters,letter:i=>{let l=letterOf(+i);add('letters',+i);save();refresh();modal(l[0],`<p class="note">${l[2]}</p><div class="letter">${esc(S.name)}親啟<br><br>${l[1]}<br><br>玄淵　手書</div><div class="actions">${go('letters','收好書信')}</div>`,'letters','compact')},
 shop,buy:i=>{i=+i;let cost=[15,30,45,260][i];if(i===3&&hasSuit(5))return ui.wear(5);if(S.jade<cost)return say('靈玉不足，可由每日仙緣與試煉取得')
 ask('兌換確認','花費 '+cost+' 靈玉兌換「'+(giftNames[i]||suits[5])+'」？',()=>{S.jade-=cost;if(i===3)add('owns',5);else S.gifts[i]++;save();refresh();shop();tone(2,3);say('已收入囊中')},'shop')},
 extra,readExtra:()=>{pending=null;showRoute=0;ep={title:'長夜歸人',p:0,lines:introExtra};viewLog=[];story()}
})
