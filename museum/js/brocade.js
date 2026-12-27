'use strict';
const $=s=>document.getElementById(s),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const labels=['经费','传习人数','技艺','名望'],units=['元','人','',''],stats=['cash','folk','craft','fame'];
const initial=(legacy=0)=>({legacy,v:[legacy?10000:8000,3,50,20],turn:0,level:0,moves:[],event:-1,pick:-1,finish:false,log:[]});
const titles=['开班收徒','传授织法','接单织锦','AI 展播'];
const yards=['旧时小院','织坊重开','锦铺迎客','锦市花灯'];
const upgrades=[
 ['修缮织坊',2500,'修好织机，技艺 +5',[0,0,5,0]],
 ['开设锦铺',3500,'此后每笔订单多赚 600 元',[0,0,0,0]],
 ['点亮锦市',4500,'开办夜市，名望 +12',[0,0,0,12]]
];
const stories=[
 ['新徒挤满了织坊','韦阿婆','新来的孩子都等着上机。我一双手，带不了这么多人。要把老织娘请回来吗？',[
  ['请老织娘回来带班',[-1800,0,18,0],'两位织娘一起带班，每个孩子都轮到了织机。'],
  ['让师兄师姐轮流带班',[0,1,6,0],'师兄师姐边教边学，邻家的姑娘也报名了。'],
  ['扩大招生，先上大课',[1200,2,-10,0],'学费补了家用，但每个学徒上机的时间少了。']]],
 ['老花样要不要公开？','阿兰','阿婆，我想把老纹样做成网上能看的图谱。大家都能学，可要是别人拿去卖，谁还记得织花的人呢？',[
  ['征得织娘同意，署名建档',[-1500,0,8,17],'每件锦样都标上了织娘的姓名和出处。'],
  ['在院里办小型传习课',[300,1,7,0],'旧花样挂在织机旁，新徒能跟着实物学。'],
  ['授权合作社限量生产',[2400,0,0,4],'合作社付了授权费，也留下了织娘的落款。']]],
 ['大订单催得紧','阿生','商家想赶在节前拿到货，建议把复杂的手织纹样换成印花。订单能保住，可学徒就没机会练手了。',[
  ['另做印花系列，标清工艺',[4500,0,-15,5],'订单按时交了，原本的手织课却停了一阵。'],
  ['只接小批手织订单',[1600,0,6,1],'学徒从挑花到织完一整幅，都跟着师傅做了一遍。'],
  ['办开放日，让客人看织造',[-800,1,4,16],'有人在织机边看了一下午，第二天就来拜师了。']]],
 ['AI 会画，手还要学吗？','韦阿婆','短片火了，可孩子们说，AI 一下就能画出花纹，为什么还要花几年学挑花？社长，你说这课怎么上？',[
  ['增开 AI 设计课，压缩上机时间',[1800,0,-12,16],'新花样卖得快，可独立织完一匹锦的人少了。'],
  ['把时间留给手织课',[0,0,16,-4],'短片更新慢了，孩子们却能独立排好纹样了。'],
  ['让 AI 出草图，师徒一起试织',[-1600,1,10,10],'试织时，大家一起改掉了草图中织不出来的细节。']]]
];
const endings=[
 ['薪火相传','锦市的灯亮了。新人能独自织出一幅锦，老织娘也有时间把更多花样教下去。','点亮锦市，结余至少 3,000 元、7 人、技艺 70、名望 55'],
 ['名扬四方','外地客人循着短片找到了织坊。接下来，试着让更多人坐到织机前。','名望达到 75'],
 ['匠心独守','织机旁的老花样保存了下来。让更多人看见这份手艺，是小院的下一步。','技艺达到 82'],
 ['锦铺兴旺','订单填满了账簿。下一季，也给学徒留一些慢慢打磨手艺的时间吧。','结余达到 16,000 元'],
 ['传承告急','作坊接连赶工，师傅几乎没空带徒。下一次，先保住每月的手织课。','技艺低于 35'],
 ['小院新生','小院还在摸索自己的节奏。织锦需要时间，培养新的手艺人也一样。','完成九个月经营']
];
function ending(s){
 const [m,p,t,r]=s.v;
 if(s.level===3&&m>=3000&&p>=7&&t>=70&&r>=55)return 0;
 return t<35?4:r>=75?1:t>=82?2:m>=16000?3:5
}
function whichEvent(moves){
 let count=[0,0,0,0];for(let i of moves)count[i]++;
 return moves.slice().reverse().find(i=>count[i]===Math.max(...count))
}
const limits=[Infinity,16,100,100];
function applied(v,d){return v.map((x,i)=>Math.min(limits[i],Math.max(0,x+d[i]))-x)}
function trade(s){
 const [,p,t,r]=s.v;
 const streak=s.moves.at(-1)!==2?0:s.moves.at(-2)!==2?1:2;
 if(s.log.length<s.legacy)return [2000+p*200+r*20+(s.level>=2?800:0),0,-5,2];
 const income=Math.min(3500,1300+p*150+r*15+(t>=60?300:0))+(s.level>=2?600:0);
 return [income,0,-5*(1+streak),2]
}
function action(s,i){
 const [m,p,t,r]=s.v;
 const options=[
  [[-1800,r>=50?3:2,0,2],r>=50?'短片和口碑带来更多新徒，一次能招 3 人。':'名望达到 50 后，每次可以多招 1 人。',p>=16?'传习社已满员':''],
  [[-1200,0,18,3],'从选线、配色到上机试织，师傅手把手教。',t===100?'技艺已满':''],
  [trade(s),s.moves.at(-1)===2?'连续赶工挤占教学。本月技艺 '+trade(s)[2]+'，改做别的事可中断连单。':'人手和名望提高收入，技艺满 60 另加 300 元（工坊收入上限 3,500 元）。',''],
  [[-1000,0,0,t>=70?23:18],t>=70?'用 AI 给织锦过程配解说，好手艺让短片更吸引人。':'用 AI 辅助剪辑织锦短片。技艺达到 70 后，名望多涨 5 点。',r===100?'名望已满':'']
 ];
 const [raw,reason,lock]=options[i];
 return {delta:applied(s.v,raw),reason,lock:lock||(m+raw[0]<0?'经费不足':'')}
}
function pending(s){return s.event>=0&&s.pick===-1}
function nextBuild(s){
 if(s.level===3)return null;
 const [name,price,desc,extra]=upgrades[s.level],old=s.log.length<s.legacy;
 const cost=old?price-500:price;
 const [,p,t,r]=s.v;
 const requirements=[
  [[p,5,'人手','人']],
  [[s.turn,3,'已经营','个月'],[t,60,'技艺',''],[r,35,'名望','']],
  [[s.turn,6,'已经营','个月'],[p,7,'人手','人'],[t,70,'技艺',''],[r,55,'名望','']]
 ][s.level];
 const missing=requirements.filter(([v,n])=>v<n);
 const lock=pending(s)?'先处理来访':!old&&missing.length?'条件未齐':s.v[0]<cost?'还差 '+(cost-s.v[0])+' 元':'';
 return {name,cost,desc,delta:applied(s.v,[-cost,...extra.slice(1)]),requirements,missing,lock}
}
function apply(s,type,i=0){
 if(s.finish)return null;
 let name,delta,note='',when=Math.min(12,s.turn+4);
 if(type==='event'){
  if(!pending(s)||!stories[s.event][3][i])return null;
  const option=stories[s.event][3][i];if(s.v[0]+option[1][0]<0)return null;
  name=option[0];delta=applied(s.v,option[1]);note=option[2];s.pick=i;when=7;
 }else if(pending(s))return null;
 else if(type==='build'){
  const b=nextBuild(s);if(!b||b.lock)return null;
  name=b.name;delta=b.delta;s.level++;note=['','屋顶补好了，老织机又转了起来。',s.log.length<s.legacy?'锦铺开张，每笔订单多赚 800 元。':'锦铺开张，每笔订单多赚 600 元。','灯笼映亮院子，年末锦市开张了。'][s.level]
 }else if(type==='month'){
  if(s.turn>=9||!titles[i])return null;
  const a=action(s,i);if(a.lock)return null;
  name=titles[i];delta=a.delta;s.moves.push(i);s.turn++;
  if(s.turn===4)s.event=whichEvent(s.moves);
  note=['新徒入门，师傅为他们备好了梭子。','师徒拆解纹样，再一起上机试织。','新织的壮锦已经交到客人手里。','短片发出后，来了好几位看锦的客人。'][i]
 }else return null;
 s.v=s.v.map((n,k)=>n+delta[k]);const rec={type,i,when,name,delta,note};s.log.push(rec);return rec
}

const key='feiyi.chuanxi04.v1.',memory={},tokens=['spring','summer','autumn'];
let temp=false;
function read(k){try{return localStorage.getItem(key+k)??memory[k]}catch{temp=true;return memory[k]}}
function save(k,v){memory[k]=String(v);try{localStorage.setItem(key+k,memory[k])}catch{temp=true}}
function earned(){return tokens.filter(t=>read(t)==='1').map(id=>({rewardId:key+id,amount:2}))}
function reward(i){
 const id=tokens[i];if(read(id)==='1')return false;
 save(id,1);
 window.dispatchEvent(new CustomEvent('feiyi:reward',{detail:{module:'chuanxi04',rewardId:key+id,amount:2,earned:earned().length*2}}));return true
}
window.chuanxi04={earned};
function load(){
 const x=initial();
 try{
 const obj=JSON.parse(read('run'));
 if(!obj||!Array.isArray(obj.steps)||obj.steps.length>13)return x;
 // Replay pre-update turns under their original prices. New turns use the new economy.
 const k=obj.legacy??obj.steps.length;
 if(!Number.isInteger(k)||k<0||k>obj.steps.length)return x;
 const s=initial(k);
 for(const [t,i] of obj.steps)if(!['month','event','build'].includes(t)||!Number.isInteger(i)||!apply(s,t,i))return x;
 s.finish=!!obj.finish&&s.turn===9;s.introSeen=!!obj.introSeen||s.log.length>0;return s
 }catch{return x}
}
let state=load(),selected=-1,ac,muted=read('mute')==='1',timer;
const box=$('box'),fmt=n=>n.toLocaleString('zh-CN'),sign=n=>n>0?'+'+fmt(n):fmt(n);
function persist(){
 save('run',JSON.stringify({introSeen:!!state.introSeen,legacy:state.legacy,steps:state.log.map(r=>[r.type,r.i]),finish:state.finish}));
 $('saveState').textContent=temp?'仅本次有效':'进度已保存'
}
function soundBtn(){
 const b=$('audioBtn');b.innerHTML=icon(muted?'mute':'sound');b.title=muted?'开启声音':'关闭声音';b.setAttribute('aria-label',b.title)
}
function audio(){if(!muted)try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
function tone(hz,offset=0,sec=.3){
 if(!ac||muted)return;const t=ac.currentTime+offset,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+sec);
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+sec+.01)
}
function bell(notes){notes.forEach((f,i)=>tone(f,i*.11,.58))}
const B=(op,label,cls='secondary',off=false)=>'<button data-op="'+op+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>';
function toast(msg){
 const rect=$('stage').getBoundingClientRect();
 $('toast').style.top=!state.finish&&rect.bottom>85?Math.max(10,Math.min(rect.top+44,innerHeight*.22))+'px':'12px';
 clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=msg;timer=setTimeout(()=>$('toast').hidden=true,2550)
}
function modal(title,content){
 box.innerHTML='<button class="close" aria-label="关闭" data-op="close">'+icon('close')+'</button><h2 id="modalTitle">'+title+'</h2>'+content;
 $('toast').hidden=true;if(!box.open)box.showModal();box.scrollTop=0
}
const buttons=html=>'<div class="buttons">'+html+'</div>';
function delta(d,start=0){return d.map((n,i)=>n&&i>=start?labels[i]+' '+sign(n):'').filter(Boolean).join(' · ')}
function metric(s,final=false){
 return s.v.map((v,i)=>'<div class="metric" data-id="'+i+'">'+icon(stats[i])+'<div><span>'+labels[i]+'</span><strong>'+fmt(v)+'<small>'+(!final&&i>1?'/100':units[i])+'</small></strong>'+(final?'<b class="'+(v<initial(state.legacy).v[i]?'loss':'gain')+'">'+sign(v-initial(state.legacy).v[i])+'</b>':'')+'</div></div>').join('')
}
function figure(i){
 const j=i<4?i:i-4;
 return '<div class="figure'+(i>=4?' extra':'')+'" aria-hidden="true" style="--xx:'+((j%4)*100/3)+'%;--yy:'+(Math.floor(j/4)*100/3)+'%"></div>'
}
const speaker=[0,1,2,0];
function person(i,x,y,w,signal=''){
 return '<div class="person" style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--z:'+Math.round(y)+'">'+figure(i)+signal+'</div>'
}
function occupants(s){
 // Coordinates are foot positions in the 3:2 courtyard. Visitors never share a spot with staff.
 const u=s.moves[0]??0,alt=u%2,trade=u>=2;
 const staff=[
  [0,31.5,74,11.6],[1,41,73.5,11.2],[2,62.5,73,10.5],[3,71,74.5,10.4],
  [alt?4:8,11.5,89,11.9],[alt?5:7,21,90,11.6],
  [6,48.5,66,8.8],[trade?9:alt?7:5,55,65.5,8.6]
 ];
 const guests=[
  [trade?10:12,32,97.5,11.8],[alt?13:19,42.5,98.2,11.8],
  [alt?14:18,81,83,11.3],[trade?15:11,90.5,84,11.2],
  [16,59,98.2,11.6],[17,69,97.3,11.1]
 ];
 const staffN=Math.min(s.v[1],[4,6,7,8][s.level]);
 const guestN=Math.min([1,2,4,6][s.level],Math.max(0,Math.floor((s.v[3]-20)/14))+[0,0,1,4][s.level]);
 return {people:staff.slice(0,staffN).concat(guests.slice(0,guestN)),visitors:guestN}
}
function drawYard(el,s,live=false,old=null){
 const l=s.level;
 el.className='yard lv'+l;
 const {people,visitors}=occupants(s);
 const ask=live&&pending(s);
 const parts=people.map(p=>{
   const marker=ask&&p[0]===speaker[s.event]?'<button class="alertMark" data-op="event" aria-label="与'+stories[s.event][1]+'商量对策"><span>!</span></button>':'';
   return person(...p,marker)
 });
 const sparkles=l===3?Array.from({length:15},(_,i)=>'<i class="firefly" style="left:'+(8+i*23%85)+'%;top:'+(40+i*31%60)+'%;animation-delay:-'+i*.43+'s"></i>').join(''):'';
 const label=live?'<div class="tag">'+icon(l===3?'lantern':'home2')+yards[l]+'</div>':'';
 const changed=old!==null&&old!==l;
 el.innerHTML=(changed?'<div class="paint lv'+old+'"></div>':'')+'<div class="paint '+(changed?'arrive':'')+'"></div>'+parts.join('')+sparkles+label;
 el.setAttribute('aria-label',yards[l]+'，传习人数 '+s.v[1]+'，'+(visitors?'有人来参观':'尚无游客'))
}
function needs(b){
 return b.requirements.map(([v,n,key,unit])=>'<span class="'+(v>=n?'met':'need')+'">'+(v>=n?'✓ ':'')+key+' '+v+'/'+n+unit+'</span>').join('')
}
function buildPanel(){
 const b=nextBuild(state);
 if(!b){
 $('build').innerHTML='<div class="row">'+icon('lantern')+'<div><div class="buildtitle">锦市已点灯</div><small>织坊、锦铺和夜市都已开放</small></div></div>'+B('log','查看手记');return
 }
 $('build').innerHTML='<div class="row">'+icon('home2')+'<div><div class="buildtitle">'+b.name+' <span class="price">'+fmt(b.cost)+' 元</span></div><div class="needs">'+needs(b)+'</div><small>'+(state.v[0]<b.cost?'经费还差 '+fmt(b.cost-state.v[0])+' 元':b.desc)+'</small></div></div>'+B('build',b.lock?'查看条件':'确认投入',b.lock?'secondary':'primary')
}
function buildDialog(){
 const b=nextBuild(state);if(!b)return;
 const all=upgrades.map(([name,cost],level)=>{
 const info=nextBuild({...state,level,legacy:0});
 return '<div class="rank"><div><b>'+name+' · '+fmt(cost)+' 元</b><small>'+(level<state.level?'已完成':info.requirements.map(([v,n,k,u])=>k+' ≥ '+n+u).join('，'))+'</small><small>'+info.desc+'</small></div></div>'
 }).join('');
 if(b.lock){
 const advise=pending(state)?'请先处理本月来访。':b.missing.map(([v,n,k,u])=>k==='已经营'?'再经营 '+(n-v)+' 个月':k+'还差 '+(n-v)+u).concat(state.v[0]<b.cost?['经费还差 '+fmt(b.cost-state.v[0])+' 元']:[]).join('，')+'。';
 modal('小院建设条件','<p>下一步要'+b.name+'。'+advise+'</p>'+all+'<p class="tiny">每次建设只扣经费，不占用经营月份。</p>'+buttons(B('close','回到小院','primary')));return
 }
 modal(b.name+'？','<p>'+b.desc+'。本次建设不占经营月份。</p><div class="award">'+icon('cash')+' 投入 '+fmt(b.cost)+' 元，余 '+fmt(state.v[0]-b.cost)+' 元</div>'+buttons(B('close','先等等')+B('upgrade','确认建设','primary')))
}
const months=['四','五','六','七','八','九','十','十一','十二'];
function ops(){
 const s=state,wait=pending(s),last=s.turn===9;
 const bar='<div><div class="between"><h2>'+(wait?'有人来访':last?'年末盘点':'本月安排')+'</h2><span class="time">'+months[Math.min(s.turn-(wait?1:0),8)]+'月 · '+Math.min(9,s.turn+(wait?0:1))+' / 9</span></div><div class="stepper">'+months.map((_,i)=>'<i class="'+(i<s.turn?'past':i===s.turn&&!wait?'now':'')+'"></i>').join('')+'</div></div>';
 if(wait){
  const st=stories[s.event];
  $('ops').innerHTML=bar+'<div><div class="portrait">'+figure([0,1,2,0][s.event])+'</div><h2 style="margin:12px 0">'+st[0]+'</h2><p>'+st[2]+'</p></div>'+B('event','商量对策','primary');return
 }
 if(last){
  $('ops').innerHTML=bar+'<div><h2>九个月的经营结束了</h2><p style="margin-top:12px">今年，你们一共接了 '+s.moves.filter(i=>i===2).length+' 笔订单，迎来了 '+(s.v[1]-3)+' 位新人。</p><div class="award">'+icon('ticket')+' 传习社已获 '+earned().length*2+' / 6 张券</div><p class="reason">'+(nextBuild(s)&&!nextBuild(s).lock?'建设条件已满足，结算前还可以继续建设。':'看看小院从开春到年末有了哪些变化。')+'</p></div>'+B('finish','揭晓经营结局','primary');return
 }
 if(selected>=0&&action(s,selected).lock)selected=-1;
 const a=selected>=0?action(s,selected):null;
 const u=nextBuild(s);
 const advice=(!s.turn&&!s.level)?'织坊还缺两个人。先招学徒，或查看院子下方的建设条件。':u&&!u.lock?'现在可以'+u.name+'了。在院子下方投入经费，不占月份。':s.v[0]<1800?'经费紧张时，可以接单织锦来补充。':'选一项安排，看看它能给小院带来什么变化。';
 const menus=titles.map((t,i)=>{
 const d=action(s,i);
 return '<button data-op="choose'+i+'" data-id="'+[1,2,0,3][i]+'" class="option" aria-pressed="'+(i===selected)+'" '+(d.lock?'disabled':'')+'><span class="artIcon">'+icon(['add','shuttle','sell','media'][i])+'</span><span><span class="between"><b>'+t+'</b><em class="'+(d.delta[0]>0?'plus':'')+'">'+sign(d.delta[0])+' 元</em></span><span class="sub">'+(d.lock||delta(d.delta,1)||'本月只增加经费')+'</span></span></button>'
 }).join('');
 $('ops').innerHTML=bar+'<div class="opts">'+menus+'</div><div class="reason" aria-live="polite">'+(a?a.reason:advice)+'</div>'+B('month',a?'确定'+titles[selected]:'请选择本月安排','primary',!a)
}
function draw(old=null){
 $('count').textContent=earned().length*2;
 $('result').hidden=!state.finish;$('game').hidden=state.finish;
 if(state.finish){result();return}
 $('stats').innerHTML=metric(state);drawYard($('stage'),state,true,old);buildPanel();ops();
 $('saveState').textContent=temp?'仅本次有效':state.log.length?(state.legacy?'旧进度已保留':'进度已保存'):'每月选一项，修缮不占月份'
}
function message(i,txt){return '<div class="message"><div class="portrait">'+figure(i)+'</div><p>'+txt+'</p></div>'}
function introduce(){
 if(state.introSeen||state.log.length||state.finish)return;
 modal('韦阿婆的托付',message(0,'社长，屋顶又漏雨了，织坊里只剩我们三个人。你能再招两位学徒，和我们一起把织坊修好吗？')+'<p>从四月到十二月，你有九个月经营小院。咱们争取在年底把锦市办起来。</p>'+buttons(B('close','接手小院','primary')));
 state.introSeen=true;
 persist()
}
function tip(){
 const [m,p,t,r]=state.v;
 const msg=pending(state)?'院子里有件事等着你拿主意。':state.finish?'这一年的经营已结束。下次可以试试另一种经营方式。':state.turn===9?'结算前，看看还有没有能做的建设。':!state.log.length?'先选「开班收徒」，传习人数达到 5 人后，就可以投入 2,500 元修缮织坊。':m<1800?'余钱不多了。先接一单，给下个月留点买线的钱。':t<50?'赶了这么多单，该让师傅腾出时间带徒了。':nextBuild(state)&&!nextBuild(state).lock?'现在能'+nextBuild(state).name+'了。修院子不占月份，还能照常安排别的事。':p<7?'再招一些学徒吧。人手多了，同样一批订单也能赚得更多。':t<70?'不妨把下个月留给手织课。大家学得扎实，介绍工艺的短片也更容易被人记住。':r<55?'咱们的锦织得这么好，何不用一段短片让外地人也看见？':'院子热闹起来了，记得留够下一季用的经费。';
 return msg
}
function goals(){
 return [['点亮锦市',state.level===3],['经费 ≥ 3,000 元',state.v[0]>=3000],['传习人数 ≥ 7 人',state.v[1]>=7],['技艺 ≥ 70',state.v[2]>=70],['名望 ≥ 55',state.v[3]>=55]].map(([label,ok])=>'<div class="rank">'+(ok?icon('check'):'◇')+label+'</div>').join('')
}
function guide(){
 modal('经营指南',message(0,'<b>韦阿婆的建议</b><br>'+tip())+'<h3>「薪火相传」结局目标</h3>'+goals()+'<details class="instructions"><summary>玩法与奖励说明</summary><p>四月接手，十二月收官。每月选一项安排，再按红色按钮执行。没有倒计时，可以慢慢选。</p><p><b>修缮小院</b>　新局有 8,000 元。先凑够 5 人修织坊，再提升技艺和名望开锦铺、办锦市。三次建设共需 10,500 元，不占月份。</p><p><b>经营取舍</b>　招徒提高订单收入，传艺能提升短片效果，名望带来游客和新徒。接单会挤占教学时间。连续接单依次扣 5、10、15 点技艺，此后每单扣 15 点。穿插一次其他安排，就能从扣 5 点重新开始。</p><p><b>一次来访</b>　七月结束时，你做得最多的事会引来一次特殊事件。次数相同就以最近一次为准。点击人物头上的感叹号即可商量对策。</p><p><b>奖励</b>　累计经营满 3、6、9 个月各得 2 张抽卡券，每项只领一次。重玩可以收集新结局。</p><p class="tiny">本作是虚构的课堂经营游戏，金额和效果为游戏设定。AI 展播模拟制作短片，未接入实时生成服务。</p></details>'+buttons(B('close','知道了','primary')))
}
function eventDialog(){
 if(!pending(state))return;
 const n=state.event,[name,who,text,options]=stories[n];
 modal(name,message(speaker[n],'<b>'+who+'</b><br>'+text)+'<p class="tiny">本局唯一一次来访 · 选择后立即生效</p>'+options.map(([label,d],i)=>{
 const lock=state.v[0]+d[0]<0;
 return B('resolve'+i,'<span><b>'+label+'</b><span class="sub">'+delta(applied(state.v,d))+(lock?' · 经费不足':'')+'</span></span>','option',lock)
 }).join(''))
}
function log(){
 modal('经营手记',(!state.log.length?'<p>四月初，接手旧织坊。院中只剩三位织锦人，账上还有八千元。</p>':'')+state.log.slice().reverse().map(({when,name,delta:d,note})=>'<div class="recap"><span>'+when+' 月</span><div><b>'+name+'</b><small>'+delta(d)+'</small><small>'+note+'</small></div></div>').join('')+buttons(B('close','合上手记','primary')))
}
function album(){
 modal('传习社图鉴','<div class="award">'+icon('ticket')+' 已领 '+earned().length*2+' / 6 张抽卡券</div><p>经营满 3、6、9 个月，各奖励 2 张。重玩保留已领的券和结局。</p><hr><h3>已解锁 '+endings.filter((_,i)=>read('end'+i)).length+' / 6 个结局</h3>'+endings.map(([name,_,goal],i)=>'<div class="rank">'+(read('end'+i)?icon('check'):'◇')+'<div><b>'+name+'</b><small>'+goal+'</small></div></div>').join('')+'<p class="tiny">每局只结算一个结局，优先判断薪火相传和传承告急，再依次判断名望、技艺和经费。</p>'+buttons(B('close','返回','primary')))
}
function result(){
 const n=ending(state),[name,desc]=endings[n];
 $('result').innerHTML='<div class="title"><h1><svg><use href="#cloud"/></svg>'+name+'<svg><use href="#cloud"/></svg></h1><p>年末盘点 · '+desc+'</p></div><div class="comparison">'+['四月 · 初来时','十二月 · 如今'].map((txt,i)=>'<div class="pair"><div class="yard" id="compare'+i+'"></div><div class="caption"><b>'+txt+'</b><span>'+yards[i?state.level:0]+'</span></div></div>').join('')+'</div><div class="resultbox"><div class="stats">'+metric(state,true)+'</div><p>「'+stories[state.event][0]+'」里，你选择了'+stories[state.event][3][state.pick][0]+'。'+stories[state.event][3][state.pick][2]+'</p><div class="buttons">'+B('log','经营手记')+B('album','结局图鉴')+B('again','再经营一次','primary')+'</div></div>';
 drawYard($('compare0'),initial());drawYard($('compare1'),state)
}
function topPage(){window.scrollTo({top:0,behavior:'instant'})}
function change(type,i=0){
 const old=state.level,rec=apply(state,type,i);if(!rec)return;
 let got=false;
 if(type==='month'&&state.turn%3===0)got=reward(state.turn/3-1);
 box.close();persist();
 if(type==='month')selected=-1;
 draw(old);
 if(type==='build'||got)bell([392,523,659,784]);else bell([440,587]);
 if(pending(state)){
   $('toast').hidden=true;
   topPage()
 }else{
   if(type==='build'||state.turn===9)topPage();
   toast((got?'抽卡券 +2　':'')+rec.note);
 }
}
function reset(){
 state=initial();selected=-1;box.close();$('toast').hidden=true;persist();draw();topPage();introduce()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-op]');if(!b||b.disabled)return;
 const op=b.dataset.op;audio();
 if(op==='sound'){muted=!muted;audio();save('mute',muted?1:0);soundBtn();tone(659);toast(muted?'已静音':'声音已开启');return}
 if(op==='guide'){guide();return}
 if(op==='album'){album();return}
 if(op==='log'){log();return}
 if(op==='close'){box.close();return}
 if(op==='event'){eventDialog();return}
 if(op==='restart'){modal('重新经营？','<p>将回到四月的旧作坊。本局的经营进度会清空，已领取的抽卡券和结局会保留。</p>'+buttons(B('close','继续本局')+B('again','重新经营','primary')));return}
 if(op==='again'){reset();return}
 if(op==='finish'&&state.turn===9){$('toast').hidden=true;
 state.finish=true;save('end'+ending(state),1);persist();draw();topPage();bell([392,440,523,659,784,1046]);return
 }
 if(op==='build'){buildDialog();return}
 if(op==='upgrade'){change('build');return}
 if(op.startsWith('resolve')){change('event',+op.slice(-1));return}
 if(op.startsWith('choose')){
 selected=+op.slice(-1);ops();tone([440,523,587,659][selected],0,.15);
 if(e.detail===0)$('ops').querySelector('[aria-pressed=true]').focus();return
 }
 if(op==='month'&&selected>=0)change('month',selected);
});
soundBtn();draw();introduce()
