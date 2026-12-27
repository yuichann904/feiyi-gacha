'use strict';
const $=q=>document.querySelector(q);
const ico=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const art=i=>'<span aria-hidden="true" class="art" style="--x:'+i%3*50+'%;--y:'+(i>2?100:0)+'%"></span>';
const deck=[
 ['皮影戏','传统戏剧','皮影戏靠操纵杆、影人和灯光在幕布上讲故事。'],
 ['陕北说书','曲艺','陕北说书常由艺人边弹边唱，用方言讲故事。'],
 ['古琴艺术','传统音乐','古琴是七弦乐器，左手按弦，右手拨弦。'],
 ['侗族大歌','传统音乐','侗族大歌由多个声部相互配合，能用人声模仿自然。'],
 ['京剧','传统戏剧','京剧讲究唱、念、做、打，脸谱常用来表现人物性格。'],
 ['东北秧歌','传统舞蹈','东北秧歌以步法、身段和手绢花传达欢快的情绪。']
];
const rounds=[
 {id:'story',medium:'电子游戏',name:'黑神话：悟空',work:'《黑神话：悟空》',scene:'黄风岭',artist:1,
 q:'黄风岭上，一人边弹边唱。<br>那段唱词里藏着哪门民间艺术？',
 hint:'听口音，听断句',more:'表演者头裹白巾，怀抱三弦。他用黄土高原上的方言，几句就把一段故事唱了出来。',nudge:'找找那位一边弹三弦、一边讲故事的艺人。',
 headline:'一句唱词，带你走进黄风岭',copy:'游戏团队写好唱词后，说书艺人熊竹英发现，有几句按陕北的唱法不容易断句。他和团队一起改词、磨合口型，连弹弦的手指也做了动作捕捉。于是，玩家听见乡音，也看见了说书人的手上功夫。',
 listen:'同一个人唱两段故事。听听他在哪儿停顿，又在哪儿把字音拉长。',link:'https://nyncw.cq.gov.cn/zwxx_161/ywxx/202501/t20250114_14157281.html',
 clips:[['传统表演 · 央视网','熊竹英《刮大风》','https://tv.cctv.com/2023/10/10/VIDESSsYJgCuFsR4If9T8Y0W231010.shtml'],['现场重现 · 央视网','《黄风起兮》','https://tv.cctv.com/2025/05/10/VIDEyWFjASnjR7vnlXKOdXLf250510.shtml']]},
 {id:'lotus',medium:'动画电影',name:'哪吒之魔童闹海',work:'《哪吒之魔童闹海》',scene:'宝莲盛开',artist:3,
 q:'宝莲盛开，高低人声层层叠起。<br>这段空灵的和声来自哪门艺术？',
 hint:'一个人起声，众人接唱',more:'在贵州、广西等地的侗寨里，歌者们能用不同声部，唱出蝉鸣和流水的声音。',nudge:'注意画面里的演唱人数，这里需要多人合唱。',
 headline:'一朵莲花，听见山间的和声',copy:'侗族大歌常由一人领唱，众人相和，演唱的节奏很自由。为了让人声跟上宝莲绽放的时刻，杨想妮和团队把高低声部重新编排成四个声部。花瓣一层层展开，歌声也有了层次。',
 listen:'先听《蝉之歌》如何用人声模仿自然，再听配乐团队讲述为什么选中这种声音。',link:'https://www.ihchina.cn/news_1_details/31245.html',
 clips:[['传统表演 · 央视网','侗族大歌《蝉之歌》','https://tv.cctv.com/2020/10/17/VIDEinUZiwCrrPDa5qv0BXwm201017.shtml'],['电影配乐 · 新华网','《哪吒2》配乐揭秘','https://www.news.cn/20250213/8cb61d4bdfee470bb33cc7c0f21c3f88/c.html']]},
 {id:'dance',medium:'人形机器人',name:'春晚机器人',work:'2025年央视春晚《秧BOT》',scene:'春晚舞台',artist:5,
 q:'花袄一披，红手绢在指尖打转。<br>机器人学会了哪种民间舞？',
 hint:'留意舞者的手腕',more:'这支舞来自东北。舞者踩着锣鼓点，扭动身体，手腕一抖就能转起一朵红色的手绢花。',nudge:'找一找拿着红手绢、随着锣鼓起舞的人。',
 headline:'机器人怎样学会扭秧歌？',copy:'2025年央视春晚《秧BOT》里，16台人形机器人和16名舞蹈演员同台。工程师把演员视频里的动作逐帧映射到机器人上。跳的是同一段舞，演员靠身体找节奏，机器人则要把节奏落实到每个关节。',
 listen:'先看舞者的手绢技巧，再观察人机同台时，哪一个动作最能让你认出秧歌。',link:'https://news.cctv.com/2025/01/30/ARTIgbwJ5GhcvkcAdI1wuppl250130.shtml',
 clips:[['传统表演 · 央视网','东北秧歌与手绢技巧','https://tv.cctv.com/2010/02/21/VIDEa15xkoumZsCZ1LEO9qou100221.shtml'],['春晚现场 · 央视网','创意舞蹈《秧BOT》','https://tv.cctv.com/2025/01/29/VIDEoDSvK1QoHUpbvVoFdevd250129.shtml']]}
];
const key='feiyi.tiangong03.v1.';
const ids=rounds.map(r=>r.id);
function valid(list){return ids.filter(id=>list.includes(id))}
function read(){return ids.filter(id=>localStorage.getItem(key+id)==='1')}
let won=[],offline=false;
try {won=read()} catch{offline=true}
function award(i){
 const id=ids[i];try {won=valid([...won,...read()])}catch{offline=true}
 if(won.includes(id))return false;
 won=valid([...won,id]);try{localStorage.setItem(key+id,'1')}catch{offline=true}
 // Merge by rewardId in the host game. Replaying a completed stage never changes its award.
 window.dispatchEvent(new CustomEvent('feiyi:reward',{detail:{module:'tiangong03',rewardId:key+id,amount:2,earned:won.length*2}}));
 return true
}
window.tiangong03={earned:()=>won.map(id=>({rewardId:key+id,amount:2}))};
let stage=Math.max(0,ids.findIndex(id=>!won.includes(id))), selected=-1, tried=new Set(), audio=false, ctx,drag=-1;
const modal=$('#popup'),sheet=$('#sheet'),deckBox=$('#deck'),target=$('#target');
let matched=won.slice(),replaying=false,busy=false,visible=[],pending=0;
const isMatched=i=>matched.includes(ids[i]);
const ended=()=>matched.length===ids.length;
function following(){
 for(let offset=1;offset<=ids.length;offset++){
  const j=(stage+offset)%ids.length;
  if(!isMatched(j))return j
 }
 return -1
}
function soundPaint(){let b=$('#audioBtn');b.innerHTML=ico(audio?'sound':'mute');b.title=audio?'关闭音效':'开启音效';b.setAttribute('aria-pressed',audio)}
function play(notes,d=.12){
 if(!audio)return;
 try{
 ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 notes.forEach((n,j)=>{const a=ctx.createOscillator(),v=ctx.createGain(),start=ctx.currentTime+j*d;a.type='sine';a.frequency.value=n;v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(.09,start+.015);v.gain.exponentialRampToValueAtTime(.0001,start+.55);a.connect(v);v.connect(ctx.destination);a.start(start);a.stop(start+.6)})
 }catch{audio=false;soundPaint()}
}
function nav(){
 $('#count').textContent=won.length*2;
 $('#routes').innerHTML=rounds.map((r,i)=>{
 const done=isMatched(i);
 return '<button class="step '+(i===stage?'active ':'')+(done?'past':'')+'" data-op="stage" data-i="'+i+'" '+(stage===i?'aria-current="step"':'')+' aria-label="第'+(i+1)+'关 '+r.medium+(done?' 已完成':'')+'"><span class="num">'+(done?ico('check'):'壹贰叁'[i])+'</span>'+r.medium+'</button>'
 }).join('<i aria-hidden="true"></i>')
}
function status(msg,err=false){
 $('#status').classList.remove('win');
 const s=$('#status');s.classList.toggle('err',err);s.textContent=msg;
 if(err){s.classList.remove('jiggle');void s.offsetWidth;s.classList.add('jiggle')}
}
function render(i){
 if(modal.open)modal.close();
 busy=false;selected=-1;tried.clear();drag=-1;
 $('main').classList.toggle('done',ended());$('#townEnd').hidden=!ended();
 $('#merge').disabled=false;
 if(ended()){
  stage=-1;nav();visible=[];deckBox.innerHTML='';
  $('#townEnd').innerHTML='<h2>三幕集齐，天工阁通关</h2><p>已获得 6 张抽卡券 · 点击回看故事与视频</p>'+entries()+'<div class="rfoot">'+btn('replay','再玩一轮','secondary')+btn('end','查看奖励','primary')+'</div>';
  return
 }
 stage=isMatched(i)||i<0?ids.findIndex(id=>!matched.includes(id)):i; i=stage;nav();
 const r=rounds[i];target.style.setProperty('--pos',['.23%','50%','99.77%'][i]);
 $('#title').textContent=r.name;$('#clue').innerHTML=r.q;
 $('#tag').textContent='第'+'一二三'[i]+'关 · '+r.scene;
 visible=deck.map((_,k)=>k).filter(k=>!rounds.some((r,j)=>r.artist===k&&isMatched(j)));
 deckBox.innerHTML=visible.map(k=>{const [name,cat]=deck[k];return '<button class="card" data-op="choose" draggable="true" data-i="'+k+'" aria-pressed="false"><i class="edge"></i><i class="edge flip"></i><i class="ok">'+ico('check')+'</i>'+art(k)+'<strong>'+name+'</strong><span class="trait">'+cat+'</span></button>'}).join('');
 $('#merge').innerHTML=ico('star')+'确认融合';
 status(matchMedia('(pointer:coarse)').matches?'轻触一张牌，再确认融合。':'点选非遗牌，或拖到上方画卷中。');
}
function choose(i){
 if(busy||ended()||!visible.includes(i))return;
 selected=i;
 Array.from(deckBox.children).forEach((b,k)=>{b.classList.toggle('chosen',visible[k]===i);b.setAttribute('aria-pressed',i===visible[k])});
 const r=rounds[stage];
 status(deck[i][0]+'  ×  '+r.medium+' · '+r.name);
 $('#merge').innerHTML=ico('star')+'确认融合';
 play([522]);
}
function pop(title,content,tag=''){
 sheet.innerHTML='<button class="x" data-op="close" aria-label="关闭">'+ico('close')+'</button>'+(tag?'<div class="chip">'+tag+'</div>':'')+'<h2 id="modalTitle">'+title+'</h2>'+content;
 if(!modal.open)modal.showModal();
 sheet.scrollTop=0;sheet.querySelector('button').focus({preventScroll:true})
}
const btn=(op,label,cls='primary full')=>'<button class="'+cls+'" data-op="'+op+'">'+label+'</button>';
function submit(){
 if(busy||ended())return;
 if(selected<0){status('先选一张非遗牌，再确认融合。',true);return}
 let r=rounds[stage];
 if(selected!==r.artist){
 tried.add(selected);const c=deckBox.children[visible.indexOf(selected)];
 c.classList.remove('chosen');c.classList.add('miss');c.setAttribute('aria-pressed','false');
 status(deck[selected][2]+' '+r.nudge,true);selected=-1;play([330,247]);return
 }
 busy=true;
 const solved=stage,card=deckBox.children[visible.indexOf(selected)];
 const fresh=award(stage);
 matched=valid([...matched,r.id]);
 card.classList.add('fused');card.draggable=false;
 selected=-1;nav();play([392,523,659,784]);
 const reward=deck[r.artist][0]+(fresh?' · 抽卡券 +2':' · 配对成功');
 status(reward);$('#status').classList.add('win');
 $('#merge').disabled=true;$('#merge').innerHTML=ico('check')+'融合成功';
 pending=setTimeout(()=>{
  pending=0;
  render(following());
  if(ended()){replaying=false;album(true);return}
  status(reward);$('#status').classList.add('win');
  $('#status').innerHTML=reward+'<button class="minor" data-op="review" data-i="'+solved+'">回看故事与视频</button>';
 },matchMedia('(prefers-reduced-motion: reduce)').matches?240:830);
}
const link=(href,body)=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+body+'</a>';
function result(i,fresh=false){
 const r=rounds[i],all=ended();
 let clips=r.clips.map(([site,label,url])=>link(url,ico('play')+'<span><small>'+site+'</small>'+label+'</span>')).join('');
 pop(r.headline,
 '<div class="reward">'+art(r.artist)+'<div><h3>'+deck[r.artist][0]+' × '+r.medium+'</h3><p>'+r.work+'</p></div></div>'+
 '<p>'+r.copy+'</p><p class="muted">'+r.listen+'</p><div class="clips">'+clips+'</div>'+
 '<p class="muted">视频在新页面打开，需联网观看。 '+link(r.link,'<span class="minor">创作资料</span>')+'</p>'+
 (offline?'<p class="muted">此浏览器无法保存进度，奖励仅本次有效。</p>':'')+
 '<div class="rfoot">'+btn('album','融合图鉴','minor')+btn(all?'end':'next',all?'查看通关奖励':'继续挑战','primary')+'</div>',
 '<span class="earn">'+ico('ticket')+(fresh?'融合成功 · 抽卡券 +2':'本关已完成 · 奖励已领取')+'</span>');

}
function entries(){return  rounds.map((r,i)=>{const ok=won.includes(r.id);return '<button class="entry" data-op="'+(ok?'review':'stage')+'" data-i="'+i+'">'+(ok?art(r.artist):'<span class="num">'+'壹贰叁'[i]+'</span>')+'<span><b>'+(ok?deck[r.artist][0]+' × '+r.medium:r.medium)+'</b><small>'+(ok?r.work:r.name)+'</small></span><em>'+(ok?'回看':'去挑战')+'</em></button>'}).join('')}
function album(end=false){
 const all=won.length===3;
 let title=end&&all?'三幕集齐，天工阁通关':'我的融合图鉴';
 const intro=end&&all?'说书人改了断句，歌者调整了声部，工程师把舞步转成了关节动作。换了舞台，你还能凭什么认出原来的手艺？':'每关首次融合成功可得 2 张抽卡券，重复体验不再发券。';
 pop(title,'<p>'+intro+'</p><div class="ticketline" aria-label="已得 '+won.length*2+' 张抽卡券">'+Array.from({length:6},(_,i)=>'<span class="'+(i<won.length*2?'won':'')+'">'+ico('ticket')+'</span>').join('')+'</div>'+
 entries()+
 (all?'<p class="muted">已获得 6 张券，正好够藏珍阁六连抽。独立版仅记录本站奖励。</p>':'')+
 (offline?'<p class="muted">本次进度无法保存在该浏览器中。</p>':'')+
 btn(ended()?'replay':'next',ended()?'再玩一轮':'继续挑战'), '已完成 '+won.length+' / 3 关 · 抽卡券 '+won.length*2+' / 6')
}
function guide(){pop('天工阁怎么玩？','<ol><li>任选一幅画卷，读一读作品里的线索。</li><li>点选下方的非遗牌，再按「确认融合」。电脑上也可以把牌拖到画卷上，数字键从左到右、从上到下对应桌上的牌。</li><li>没有猜中可以继续尝试。配对成功的牌会消失，下一关自动开始。点击已完成的关卡，随时回看故事、表演与幕后视频。</li></ol><p>每关首次成功得 2 张抽卡券。集齐 6 张后可在融合图鉴回看三段故事。</p><p class="muted">进度保存在当前浏览器。右上角可开关提示音。画卷和卡牌为 AI 创作示意图，非作品原画。资料及视频来源见各关揭晓页。</p><div class="rfoot">'+btn('askReset','重置本站进度','minor')+btn('close','继续探索','primary')+'</div>','专题五 · 文化自信与 AI 文化传播创新')}
const ops={
 stage:i=>{if(isMatched(i))return result(i);render(i);play([440])},choose,merge:submit,album:()=>album(),end:()=>album(true),review:i=>result(i),replay:()=>{matched=[];replaying=true;render(0)},
 close:()=>modal.close(),sound:()=>{audio=!audio;soundPaint();play([523,659])},guide,
 hint:()=>{let r=rounds[stage];pop(r.hint,'<p>'+r.more+'</p>'+btn('close','回去选牌'),'线索 · '+r.scene)},
 next:()=>{if(ended())album(true);else render(stage)},
 askReset:()=>pop('重新开始天工阁？','<p>将清除这台设备上天工阁的通关记录和本站券数。其他建筑不受影响。</p><div class="rfoot">'+btn('guide','取消','secondary')+btn('reset','确认重置','primary')+'</div>'),
 reset:()=>{try{ids.forEach(id=>localStorage.removeItem(key+id))}catch{offline=true}won=[];matched=[];replaying=false;render(0)}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-op]');if(!b||busy)return;
 ops[b.dataset.op](Number(b.dataset.i))
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
document.addEventListener('keydown',e=>{
 if(busy||ended()||modal.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 if(/^[1-6]$/.test(e.key)&&Number(e.key)<=visible.length){e.preventDefault();choose(visible[Number(e.key)-1]);$('#merge').focus({preventScroll:true})}
});
deckBox.addEventListener('dragstart',e=>{let b=e.target.closest('.card');if(!b||busy||ended()){e.preventDefault();return}drag=+b.dataset.i;e.dataTransfer.setData('text/plain',deck[drag][0]);e.dataTransfer.effectAllowed='copy';target.classList.add('ready')});
target.addEventListener('dragover',e=>{if(drag>=0){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
target.addEventListener('drop',e=>{e.preventDefault();if(drag>=0){choose(drag);drag=-1;target.classList.remove('ready');submit()}});
document.addEventListener('dragend',()=>{drag=-1;target.classList.remove('ready')});
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(key)){try{won=read();if(!replaying||won.length<ids.length){clearTimeout(pending);replaying=false;matched=won.slice();render(stage)}else nav()}catch{}}});
$('.dust').innerHTML=Array.from({length:17},(_,i)=>'<i style="left:'+(46+i*31%53)+'%;top:'+(25+i*47%78)+'%;animation-delay:-'+(i*.83%5)+'s"></i>').join('');
soundPaint();render(stage);
