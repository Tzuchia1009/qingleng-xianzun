let ep=null,viewEnd=-1,look=1,chat='',viewLog=[],showRoute=0
const chLabel=c=>c>=6?'歷練 · '+lessonNames[c-6]:'第'+ncn(c)+'章'
const countWords=i=>learned().filter(w=>w.c===i).length
const jades=()=>b('shop',item(8)+S.jade+ico('plus',15),'stat','靈玉・珍寶閣')
const hearts=()=>b('bond',item(9)+S.bond,'stat','好感與羈絆')
const musicButton=()=>round('music',pref.music?'sound':'mute',pref.music?'關閉琴音':'開啟琴音')
const tools=()=>`<div class="tools">${hearts()}${jades()}${musicButton()}${round('settings','gear','設定與存檔')}</div>`
const bar=(title,sub='',right=tools(),back='home')=>`<header><div class="where">${round(back,'back','返回')}<div>${sub?'<small>'+sub+'</small>':''}<strong>${title}</strong></div></div>${right}</header>`
const entry=(i,a,label,dot=false)=>b(a,item(i)+'<span>'+label+'</span>'+(dot?'<u></u>':''),'entry')
const fancy=(a,title)=>b(a,'<span class="gilt"><em></em>'+title+'<em></em></span>','journey')
function home(){
 silence();stage('home','home');day()
 let r=Math.min(6,Math.floor(S.xp/100)),fin=S.complete===5&&S.p===0
 app.innerHTML=`<header class="head">
 ${b('profile',face(S.avatar)+`<span class="identity"><span><b>${esc(S.name)}</b><small>${ranks[r]}期</small></span>${meter(r===6?100:S.xp%100)}</span>`,'player','道友資料與頭像')}
 ${tools()}</header>
 <section class="brand"><h1 aria-label="清冷仙尊的英文修仙錄"><span class="brush"><i>清</i><i>冷</i><i>仙</i><i>尊</i><small>玄淵</small></span><span class="subtitle"><s></s>的英文修仙錄<s></s></span></h1></section>
 <div class="begin">${b('chapters',`<i></i>${fin?'終章已閱　·　再續前緣':chLabel(S.c)+'　·　'+chapters[S.c].title}<i></i>`,'current')}
 ${fancy(fin?'chapters':'start',fin?'再入仙途':S.started?'繼續修行':'開啟仙途')}</div>
 ${b('room','', 'heroTouch','前往玄淵洞府')}
 <aside>${entry(7,'daily','每日仙緣',ready())}${entry(6,'letters','仙鶴傳書',unread())}${entry(5,'shop','珍寶閣')}</aside>
 <nav aria-label="修行選單">${entry(0,'chapters','章回繪卷')}${entry(11,'realms','三十六境')}${entry(1,'arena','試煉秘境')}${entry(2,'room','仙尊洞府')}${entry(3,'book','玉簡圖鑑')}${entry(4,'review','溫故修行',due().length>0)}</nav>`
}
function episodes(){
 let entries=chapters.map((ch,i)=>b('chapter:'+i,`${pic(i===0?'x70':'x'+i+[0,0,0,1,1][i])}<div><small>${chLabel(i)}　·　${i<S.complete?'已通關':i===S.c&&S.started?'續讀':i>S.complete?'未開啟':'待啟程'}</small><h3>${ch.title}</h3>${note(ch.intro)}<small>玉簡　${countWords(i)} / 6</small></div>${ico(i>S.complete?'lock':'next')}`,'episode'+(i>S.complete?' dim':''))).join('')
 modal('章回繪卷',`<div class="tabs">${b('chapters','主線　'+S.complete+'/5','active')}${b('ends','結局　'+S.ends.length+'/3')}${b('extra','番外')}</div>${entries}`,'','wide')
}
function chapter(i){
 i=+i;if(i>S.complete)return say('通關上一章後開啟')
 if(S.c===i&&S.p>0){modal(chapters[i].title,`<p>${chapters[i].intro}</p><div class="actions">${btn('replay:'+i,'重讀本章')}${go('start','繼續閱讀')}</div>`,'chapters','compact');return}
 if(S.p>0&&S.c!==i)return ui.replay(i)
 S.c=i;S.p=0;pending=S.response=null;start()
}
function start(){ep=null;pending=S.response;S.started=true;viewLog=[];story()}
function inText(t,c){return t.replace(/#(\d+)/g,(_,id)=>{let w=words[+id];learn(w.id);return b('word:'+w.id,(t.startsWith('先分工')&&w.id===11||t.includes('「#15')&&w.id===15)?w.en[0].toUpperCase()+w.en.slice(1):w.en,'linkword')})}
const reaction=[
 ['你說他頭髮上還沾著麵屑。他當真低頭，讓你仔細檢查。','帳房的人送來雙倍工錢。玄淵看見你數了兩遍，忍不住笑了。','回家的條款旁多了一幅手繪的地圖。他沒有忘。'],
 ['他在你袖口繡了一片楓葉，恰好蓋住那道灰。','守門的小弟子追上來喊你「師傅」。玄淵假裝沒聽見。','劍柄上，果然刻著與契約相同的簽名。'],
 ['兩道脈搏還連著。你一靠近，水面就泛起了漣漪。','四峰的回信到了。他們認你為主帥，連玄淵也得叫你一聲將軍。','那隻紙鶴停在泉邊，銜著他的回信。「辭呈已准。」'],
 ['他把兩張新電影票塞進你的掌心。這次，日期是今天。','你們各執半道符，隔著雲海也能聽見彼此。','天風吹來一陣甜味。玄淵居然真的學會做爆米花了。']]
function story(){
 const c=ep?0:S.c,ch=ep||chapters[c],p=ep?ep.p:S.p,[who,raw]=ch.lines[p]
 let choice=who==='?',trial=who==='!',ans=choice&&pending!=null?raw[pending]:null
 let mood=ans?ans[2]:typeof who==='number'&&who<4?who:0
 let img=ep?(who===4?'end3':'x6'+mood):who===4&&c<4?'girl'+c:who===5&&p===0&&c===0?'home':'x'+c+mood
 if(!ep&&c===0&&who!==4&&p>0&&mood===0)img=({2:'x70',3:'x71',5:'x72',6:'x70',8:'x73',10:'x71'})[p]||'x70'
 if(!ep&&c===4&&who===4)img=p<4?'x42':'end1'
 stage('story',img)
 let speaker=who===4?esc(S.name):choice&&!ans?'你的抉擇':trial?'天語試煉':who===5?'旁白':ep?'玄淵　·　總裁':'玄淵仙尊'
 let txt=ans?ans[1]:choice?'你會怎麼回答？':trial?games[ch.game]+'　'+rules[ch.game]:inText(raw,c)
 let echo=!ep&&p===0&&c>0?reaction[c-1][S.picks[c-1]]:null
 let choices=choice&&!ans?`<div class="choices">${raw.map((a,i)=>b('pick:'+i,'<small>'+ncn(i)+'</small>'+a[0])).join('')}</div>`:''
 if(!choice&&!trial||ans){let row=[speaker,txt.replace(/<[^>]+>/g,'')];if(viewLog.at(-1)?.[1]!==row[1])viewLog.push(row)}
 const right=`<div class="tools">${musicButton()}${round('log','history','回顧對話')}${ep?'':round('saves','save','存檔')}${round('hide','hide','隱藏對話')}</div>`
 app.innerHTML=bar(ch.title,ep?'現代番外':chLabel(c)+'　·　'+ch.loc,right)+b('hide','','reveal','顯示對話')+`<div class="talk ${choices?'choosing':''}">
 ${choices}<section class="dialogue" ${choices?'':'data-do="'+(trial?'trial':'next')+'"'}><div class="name">${speaker}<i></i><small>${p+1} / ${ch.lines.length}</small></div>
 ${echo?'<div class="echo">'+echo+'</div>':''}
 <div class="speech">${txt}</div>
 <div class="row"><small>${txt.includes('linkword')?'點金色單字，聽發音、看釋義':ans?'已選擇 · '+ans[0]:''}</small>${choices?'':b(trial?'trial':'next',(trial?'進入試煉':p===ch.lines.length-1?'收卷':'繼續')+ico('next',17),'nextline')}</div>
 ${meter((p+1)*100/ch.lines.length)}</section></div>`
 if(!ep){S.response=pending;save();if(pref.auto&&raw?.match){let m=raw.match(/#(\d+)/);if(m)speak(Number(m[1]))}}
}
function next(){
 silence()
 if(ep){if(++ep.p>=ep.lines.length)return finishExtra();pending=null;story();return}
 let ch=chapters[S.c]
 if(ch.lines[S.p][0]==='?'&&pending===null)return
 pending=null
 if(S.p+1>=ch.lines.length)return finishChapter()
 S.p++;story()
}
function finishChapter(){
 let c=S.c,ch=chapters[c],first=S.complete<=c
 if(first){S.xp+=65;S.jade+=55;S.bond+=8;S.gifts[c%3]++;S.complete=c+1}
 S.c=Math.min(4,c+1,S.complete);S.p=0;S.response=null;let route=S.picks[c]||0
 if(c===4){add('ends',route);if(route===0)add('owns',5)}
 save();home();tone(2,3)
 modal(ch.title+' · 卷終',`<div class="center">${item(0)}<h3>收錄玉簡　${countWords(c)} / 6</h3>${note(first?'修為 +65　 靈玉 +55　 好感 +8　 贈禮 +1':'重讀完成，已保留新的選擇與信件。')}${c===4?'':note('下回　'+chapters[c+1].intro)}</div><div class="actions">${btn('letters','查收書信')}${go(c===4?'ending:'+route:'start',c===4?'閱覽結局':'下一章')}</div>`,'','compact')
}
function ending(k,idx=0){
 k=+k;idx=+idx;if(!S.ends.includes(k))return say('第五章做出不同選擇，就能解鎖另一段結局')
 let e=endings[k];stage('ending',idx===2?'end'+k:'x'+[5,2,6][k]+[[0,2],[0,1],[0,1]][k][idx])
 app.innerHTML=bar(e[0],'終局　·　'+romance[k],round('hide','hide','欣賞畫面'))+b('hide','','reveal','顯示對話')+`<div class="talk"><section class="dialogue" data-do="${idx<2?'ending:'+k+':'+(idx+1):'home'}"><div class="name">${e[0]}<i></i>${idx+1}/3</div><p class="speech">${e[idx+1]}</p><div class="actions">${b(idx<2?'ending:'+k+':'+(idx+1):'home',idx<2?'繼續　〉':'回到仙山','nextline')}</div></section></div>`
}
const touches=[
 ['髮冠','髮簪是你挑的。既然歪了，就勞你替我扶正。','不必替我束髮。在你面前，我不必時時端著掌門的架子。'],
 ['臉頰','手這麼涼？……我沒說你要拿開。','你是不是故意的？方才碰過的地方，到現在還發燙。'],
 ['心口','聽見了？這個字叫 heartbeat。念慢些，興許它也會慢些。','這回，換本尊聽你的。別躲。']]
const giftNames=['雲霧靈茶','山河畫卷','並蒂蓮']
const greetings=['夜深了。找本尊，何事？','火候正好。這盞茶，我只斟了一杯。','劍已歸鞘。今日不問輸贏，陪我一會兒。','你想聽哪一曲？今夜沒有旁人。','今日不理朝務。說吧，想去看哪一片雲？','這根紅線，可否請你替我繫上？','會議取消了。你今晚的時間，能借給我嗎？']
const hasSuit=i=>i<5?S.complete>=i:i===5?S.owns.includes(5):!!bonus
const art=(i,m)=>i===0&&m>=4?'x7'+(m-4):'x'+i+m
function room(){
 if(!hasSuit(S.suit)){S.suit=0;look=4}
 stage('room',art(S.suit,look))
 let hints=['輕撫髮間','碰碰臉頰','聆聽心跳'].map((t,i)=>b('touch:'+i,'<i></i><span>'+t+'</span>','spot s'+i,t)).join('')
 app.innerHTML=bar('仙尊洞府',suits[S.suit])+`<div class="spots">${hints}</div><div class="talk"><section class="dialogue"><div class="name">玄淵<i></i><small>${bondTitle()}</small></div><div class="speech">${chat||greetings[S.suit]}</div><div class="roomtools">${btn('clothes','更衣')}${btn('moods','神情')}${btn('gift','贈禮')}${go('date','邀約')}</div></section></div>`
}
const moods=[['凝眉','展顏','耳熱','聞梅','清冷','側望','執扇','讀信'],['凝神','奉茶','驚愕','倦眠'],['凜然','自若','驚惶','負傷'],['垂淚','拈花','含羞','吹笛'],['肅穆','欣然','動容','祈願'],['結緣','交杯','情動','合眸'],['審閱','解領','失神','小憩']]
function bondTitle(){return S.bond>=100?'情深不渝':S.bond>=60?'兩心相許':S.bond>=30?'漸生情愫':'雲海初識'}
function wardrobe(isMood=false){
 let a=isMood?moods[S.suit]:suits
 modal(isMood?'一念之間':'霓裳衣櫃',`<div class="gallery">${a.map((v,i)=>b((isMood?'mood:':'wear:')+i,pic(art(isMood?S.suit:i,isMood?i:1))+'<strong>'+v+'</strong>'+(!isMood&&!hasSuit(i)?'<small>'+['','通過第一章','通過第二章','通過第三章','通過第四章','鳳燭結局或珍寶閣','現代番外'][i]+'</small>':i===(isMood?look:S.suit)?'<small>使用中</small>':''))).join('')}</div>`,'','wide')
}
function gift(){
 modal('贈禮',giftNames.map((n,i)=>line(item([10,0,4][i])+'<div class="grow">'+n+' × '+S.gifts[i]+note('好感 +'+[4,8,12][i])+'</div>',S.gifts[i]?go('give:'+i,'送出'):btn('shop','兌換'))).join(''),'','compact')
}
const dates=[['夜遊雲市','山下的燈會，人人都戴面具。你認得出我嗎？','看你腰間的玉佩','那我摘下來。……你還認得？原來是認我的眼睛。','你會先找到我','是。萬人之中，我一眼就見到你了。'],['雪中觀梅','聽說在初雪時接住一片花瓣，就能許一個願。','想知道你的願望','那你已經替我實現了。我想聽你問起我的事。','把花瓣放進他掌心','我的願望太長。你願意花一輩子聽嗎？'],['屋頂觀星','今晚的星星，和你原來世界裡的一樣嗎？','那邊看不見銀河','那以後每年今日，我帶你回來看。','缺一盞辦公室的燈','往後六點熄燈。走吧，我們去吃晚飯。']]
Object.assign(ui,{home,chapters:episodes,chapter,start:()=>{pending=null;start()},next,hide:()=>document.body.classList.toggle('hidden'),
 replay:i=>ask('重讀本章','將從本章開頭開始，另選分支可收集新信件。原有收藏與通關紀錄會保留。',()=>{pending=S.response=null;S.c=+i;S.p=0;start()},'chapters'),
 log:()=>modal('本次對話',viewLog.map(([s,t])=>'<h4>'+s+'</h4><p>'+t+'</p>').join('')||note('還沒有人開口。')),
 pick:i=>{i=+i;pending=i;if(ep){ep.answer=i;showRoute=i}else{S.picks[S.c]=i;if(!S.routes.includes(S.c*3+i)){S.bond+=[6,4,3][i];add('routes',S.c*3+i);say('好感 +'+[6,4,3][i])}}story()},
 trial:()=>play(chapters[S.c].game,S.c,true),
 ends:()=>modal('結局繪卷',endings.map((e,i)=>line('<span>'+e[0]+'</span>',S.ends.includes(i)?go('ending:'+i,'重溫'):note('第五章 · '+romance[i]))).join(''),'chapters','compact'),
 ending:(k,i)=>ending(k,typeof i==='string'?i:0),
 room:()=>{look=S.suit===0?4:0;chat='';room()},clothes:()=>wardrobe(),moods:()=>wardrobe(true),mood:m=>{look=+m;chat='';room()},
 wear:i=>{i=+i;if(!hasSuit(i))return i===6?extra():i===5?shop():say('請先完成第'+ncn(i-1)+'章');S.suit=i;save();chat='';look=i===0?4:0;room()},
 touch:i=>{i=+i;let d=day(),first=!(d.touch&(1<<i));look=S.suit===0&&first?[5,6,7][i]:[3,2,1][i];chat=touches[i][first?1:2];if(first){S.bond+=2;d.touch|=1<<i;save()}room();if(first)say('好感 +2');tone(i,2)},
 gift,give:i=>{i=+i;if(!S.gifts[i])return;S.gifts[i]--;S.bond+=[4,8,12][i];chat=['這盞茶有點甜。……是因為你剛剛嚐過？','畫卷裡少了一個人。坐過來，我替你添上。','一朵給我，一朵還你。可要收好了。'][i];look=[1,3,2][i];save();room();say('好感 +'+[4,8,12][i])},
 date:()=>modal('與君有約',dates.map((d,i)=>line('<span>'+d[0]+'</span>',S.bond>=[10,30,60][i]?go('invite:'+i,S.seen.includes(i)?'再赴約':'邀他同行'):note('好感達 '+[10,30,60][i]))).join(''),'','compact'),
 invite:i=>{let d=dates[i];modal(d[0],`<p>「${d[1]}」</p><div class="pile">${btn('respond:'+i+':3',d[2])}${btn('respond:'+i+':5',d[4])}</div>`,'date','compact')},
 respond:(i,j)=>{let first=!S.seen.includes(+i);add('seen',+i);if(first)S.bond+=5;chat=dates[i][j];look=j==='3'?1:2;save();room();if(first)say('初次赴約　好感 +5')},
 bond:()=>modal('羈絆 · '+bondTitle(),'<div class="center">'+item(9)+'<h3>好感 '+S.bond+'</h3>'+note('洞府觸碰、贈禮與劇情選擇都能增進好感。好感達 10、30、60 時開啟新邀約。')+go('room','前往洞府')+'</div>','','compact')})

