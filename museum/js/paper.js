'use strict';
const $=s=>document.getElementById(s),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const chapters=['初识剪纸','巧手生花','剪随心动'],nums=['第一关','第二关','第三关'],desc=['跟着剪刀，轻点六次','看图找四处剪口，可用提示','四次选择，搭出自己的窗花'],actions=['跟着剪','看图挑战','自由创作'];
const ids=['learn','match','create'],keys=['外形','花心','主纹','花边'],names=[['圆形','方形','菱形'],['梅花','莲花','福字'],['柳叶','水滴','月牙'],['如意','波浪','锯齿']];
const key='feiyi.jianzhi01.v1.',memory={};
let temp=false;
function read(k){try{return localStorage.getItem(key+k)??memory[k]}catch{temp=true;return memory[k]}}
function save(k,value){memory[k]=String(value);try{localStorage.setItem(key+k,memory[k])}catch{temp=true}}
const won=i=>read(ids[i])==='1';
function earned(){return ids.filter((_,i)=>won(i)).map(id=>({rewardId:key+id,amount:2}))}
function reward(i){
 if(won(i))return false;
 save(ids[i],1);
 window.dispatchEvent(new CustomEvent('feiyi:reward',{detail:{module:'jianzhi01',rewardId:key+ids[i],amount:2,earned:earned().length*2}}));return true
}
function last(i){
 try{
  const a=JSON.parse(read('art'+i));
  if(!Array.isArray(a)||a.length!==[6,4,4][i]||a.some(n=>!Number.isInteger(n)||n<0||n>(i===2?2:5)))return null;
  return a
 }catch{return null}
}
window.jianzhi01={earned,lastDesign:()=>last(2)};
let muted=read('mute')==='1',ac,timer;
function soundBtn(){
 const b=$('audioBtn');b.innerHTML=icon(muted?'mute':'sound');b.title=muted?'开启声音':'关闭声音';b.setAttribute('aria-label',b.title)
}
function audio(){
 if(!muted)try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
function tone(hz,offset=0,sec=.27){
 if(!ac||muted)return;const t=ac.currentTime+offset,o=ac.createOscillator(),gain=ac.createGain();o.frequency.value=hz;
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.09,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+sec);
 o.connect(gain);gain.connect(ac.destination);o.start(t);o.stop(t+sec+.02)
}
function snip(){
 if(!ac||muted)return;
 const noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.13),ac.sampleRate),d=noise.getChannelData(0);
 for(let i=0;i<d.length;i++){const t=i/d.length;d[i]=(Math.random()-.5)*(.11*Math.sin(Math.PI*t)+.38*Math.exp(-Math.abs(t-.8)*90))}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noise;f.type='highpass';f.frequency.value=2600;s.connect(f);f.connect(ac.destination);s.start()
}
const paper=$('paper'),box=$('box'),motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
let lv=0,cuts=[],target=[],choices=[],undo=[],open=false,busy=false,ok=false,fresh=false,helped=false,tip=-1,gen=0;
const order=[0,1,2,3,4,5],puzzles=[[0,1,2,5],[1,2,3,5],[0,2,3,4],[0,1,4,5],[1,2,4,5]];
const lessons=['从最尖的纸角剪下花心。这个角在纸张展开后，正好位于正中央。','剪开左侧的折边。两边的切口合起来，就成了一片花瓣。','沿斜边剪一片细长的柳叶，给花瓣之间留出空隙。','在上边的左端剪一弯卷草，给窗花添一道弧线。','剪出弯月形的缺口，留住旁边的红纸，让花边还能连在一起。','最后修剪右上方的纸角。展开时，四个角都会一起变样。'];
const pieces=[
 [15,5,'花心','M-3 -3 H35 C31 10 15 5 25 25 L-3 25Z'],
 [82,5,'花瓣','M41 -2 L41 0 C52 4 64 24 91 24 Q84 20 82 16 C108 25 117 10 137 0 L137 -2Z'],
 [72,67,'柳叶','M30 30 C54 24 89 47 92 92 Q91 100 30 38Z'],
 [155,9,'卷草','M163 -2 H144 L144 0 C153 12 130 16 131 35 C132 51 152 50 155 35 Q147 41 143 34 Q140 24 163 19Z'],
 [154,84,'弯月','M163 44 L160 44 C151 70 109 49 103 91 C125 67 135 98 163 105Z'],
 [148,141,'花边','M163 114 L160 114 C131 114 132 95 111 99 Q131 116 119 119 L110 129 L110 168 H163Z']
].map(([x,y,name,path])=>({x,y,name,path:new Path2D(path)}));

const tau=2*Math.PI;
function rosette(g,v,final){
 const [shape,heart,leaf,edge]=v;
 const red=g.createLinearGradient(-125,-110,100,160);
 red.addColorStop(0,'#de3020');red.addColorStop(.5,'#c81813');red.addColorStop(1,'#a91915');
 g.fillStyle=red;
 const path=d=>g.fill(new Path2D(d)),disk=(r,x=0,y=0)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
 function repeat(n,draw,delta=0){g.save();g.rotate(delta);for(let i=0;i<n;i++){draw(i);g.rotate(tau/n)}g.restore()}
 function mirror(draw){draw();g.save();g.scale(1,-1);draw();g.restore()}
 g.save();
 if(shape===2){g.rotate(Math.PI/4);g.scale(.7071,.7071)}
 if(!shape)disk(159);else g.fillRect(-159,-159,318,318);
 const base=g;
 g=document.createElement('canvas').getContext('2d');
 g.canvas.width=g.canvas.height=1280;g.setTransform(4,0,0,4,640,640);
 if(shape>0)repeat(4,()=>{
  path('M109 151 Q146 124 151 86 L151 143 L143 143 L143 151Z');
  path('M151 151H147V147H151Z');
  path('M85 151 Q94 139 115 123 Q123 115 139 94 Q123 135 93 151Z');
  disk(3.7,72,150);disk(3.7,150,72)
 });
 if(edge>=0){
  repeat(24,()=>{
   if(edge===0){
    path('M127 0 C129 -8 134 -7 136 -6 C139 -19 156 -14 150 -4 Q147 0 143 -4 C150 -5 146 -12 142 -8 Q137 -5 142 0 Q137 5 142 8 C146 12 150 5 143 4 Q147 0 150 4 C156 14 139 19 136 6 C134 7 129 8 127 0');
    disk(1.65,149)
   }else if(edge===1){
    path('M130 -13 Q123 16 146 17 C133 9 156 -7 137 -17 Q145 -4 133 4 Q130 -2 130 -13');
    path('M145 -14 Q161 0 144 11 Q152 2 145 -14');
   }else{
    path('M129 0L153 -15L145 0L153 15Z');disk(2.8,151);
    path('M127 6L139 14L127 14Z')
   }
  });
  repeat(32,()=>path('M121 -9 Q126 0 121 9 Q118 0 121 -9'))
 }
 if(leaf>=0){
  repeat(8,()=>{
   if(leaf===0){
    mirror(()=>path('M56 1 C79 0 88 23 115 1 C103 20 86 26 56 1'));
    path('M70 0 Q92 16 108 0 Q92 7 70 0');
   }else if(leaf===1){
    path('M55 0 C73 -4 79 -17 96 -17 A17 17 0 1 1 96 17 C80 17 73 4 55 0');
   }else{
    path('M59 -12 C100 43 122 1 108 -15 Q108 8 59 -12');
    path('M70 -13 Q93 4 103 -14 Q87 -6 70 -13');disk(3,64,8)
   }
   mirror(()=>{
    path('M55 6 Q72 20 101 23 C84 34 70 27 55 6');
    path('M87 31 Q108 22 112 27 Q103 27 87 31');
    disk(2.3,109,19)
   });
  });
  repeat(8,()=>{path('M57 0 Q107 -4 115 0 Q107 4 57 0');mirror(()=>path('M85 6 Q110 4 114 13 Q105 15 85 6'))},tau/16);
  repeat(16,()=>path('M47 -7 Q53 0 47 7 Q43 0 47 -7'));
 }
 if(heart===0){
  disk(5);repeat(8,()=>{path('M10 0 C15 -1 23 -11 32 -10 Q45 -8 38 0 Q45 8 32 10 C23 11 15 1 10 0')})
 }else if(heart===1){
  repeat(8,()=>{path('M6 0 Q27 -13 41 0 Q27 13 6 0');path('M23 9 Q37 9 39 16 Q31 20 23 9')});
 }else if(heart===2&&final){
  g.save();if(shape===2)g.rotate(-Math.PI/4);
  path('M-25 -22L-20 -25L-14 -18L-20 -15Z M-29 -11H-11V-7L-17 2L-10 8L-13 13L-18 8V24H-24V9L-29 14L-32 9L-19 -6H-29Z M-8 -24H25V-20H-8Z M-6 -16H23V-2H10V-6H18V-12H-1V-6H6V-2H-6Z M-8 2H6V6H-3V19H6V23H-8Z M11 2H25V23H11V19H20V6H11Z M6 8H11V10H17V14H11V17H6V14H0V10H6Z');g.restore()
 }
 base.globalCompositeOperation='destination-out';
 base.translate(-160,-160);base.drawImage(g.canvas,0,0,320,320);
 base.restore()
}
const surface=document.createElement('canvas'),ink=surface.getContext('2d');
surface.width=surface.height=984;
const tri=new Path2D('M0 0L160 0L160 160Z');
function stamp(level,list,guide=-1,markAll=false){
 ink.setTransform(6,0,0,6,12,12);ink.clearRect(-2,-2,164,164);
 ink.save();
 ink.clip(new Path2D('M-.24 -.24L160 -.24L160 160.36Z'));
 if(level===2)rosette(ink,list,false);
 else{
 const grad=ink.createLinearGradient(0,0,160,140);grad.addColorStop(0,'#b61c1b');grad.addColorStop(.55,'#de3426');grad.addColorStop(1,'#be1916');
 ink.fillStyle=grad;ink.fillRect(-2,-2,164,164);
 pieces.forEach((p,i)=>{
   ink.save();
   if(list.includes(i)){ink.globalCompositeOperation='destination-out';ink.fill(p.path);ink.lineWidth=.75;ink.stroke(p.path)}
   else if(markAll||guide===i){ink.fillStyle=guide===i?'#ffdc9366':'#ffcc8026';ink.fill(p.path);ink.setLineDash([2.6,2]);ink.lineWidth=1;ink.strokeStyle='#ffedb8';ink.stroke(p.path)}
   ink.restore()
 })
 }
 ink.restore()
}
function paint(view,t,chip=-1,f=0){
 const g=view.getContext('2d'),u=view.width/300;
 const ease=a=>{let n=Math.max(0,Math.min(1,t-a));return n*n*(3-2*n)};
 const z=ease(0),a=ease(1),b=ease(2),d=ease(3);
 g.setTransform(u,0,0,u,0,0);g.clearRect(0,0,300,300);
 g.save();g.translate(28+122*z,272-122*z);const s=1.525-.66*z;g.scale(s,s);g.rotate(-Math.PI/2);
 function tile(){g.save();g.translate(-2,-2);g.drawImage(surface,0,0,164,164);g.restore()}
 function square(){if(a>0){g.save();g.transform(1-a,a,a,1-a,0,0);tile();g.restore()}tile()}
 function half(){if(b>0){g.save();g.scale(1,1-2*b);square();g.restore()}square()}
 if(d>0){g.save();g.scale(1-2*d,1);half();g.restore()}half();
 if(chip>=0&&f<1){
  const p=pieces[chip];g.translate(-f*f*36,15*f);g.translate(p.x,p.y);g.rotate(f*.58);g.translate(-p.x,-p.y);g.clip(tri);g.globalAlpha=1-f;g.fillStyle='#e54831';g.fill(p.path)
 }
 g.restore()
}
function art(view,level,list){
 if(level!==2){stamp(level,list);paint(view,4);return}
 const g=view.getContext('2d'),s=view.width/346;
 g.setTransform(s,0,0,s,view.width/2,view.height/2);g.clearRect(-174,-174,348,348);
 rosette(g,list,true)
}

const B=(op,label,cls='secondary',off=false)=>'<button data-op="'+op+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>';
function toast(msg){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=msg;timer=setTimeout(()=>$('toast').hidden=true,2000)}
function modal(title,content){
 box.innerHTML='<button class="close" aria-label="关闭" data-op="close">'+icon('close')+'</button><h2 id="boxTitle">'+title+'</h2>'+content;
 if(!box.open)box.showModal()
}
function guide(){
 modal('剪纸坊怎么玩？','<p>红纸对折三次，八层叠在一起。在折边剪掉一块，展开后，缺口就会成对出现。</p><p><b>初识剪纸</b>　轻点金色剪刀，按提示剪完六刀。</p><p><b>巧手生花</b>　对照目标窗花，在六处剪口中选出四处。选错时可以撤回，或点已剪的位置补回红纸。</p><p><b>剪随心动</b>　每一层任选一种，展开即可完成。若选福字，展开后会自动补上正向的字样。</p><p>三关可按任意顺序体验，每关首次完成奖励 2 张抽卡券。作品和进度保存在当前浏览器中。</p>'+B('close','知道了','primary'))
}
function album(){
 modal('我的窗花','<p>剪纸坊已获 '+earned().length*2+' / 6 张抽卡券。每关保留最近一次完成的作品。</p>'+chapters.map((c,i)=>'<div class="piece">'+(last(i)?'<canvas width="320" height="320" id="art'+i+'" role="img" aria-label="'+c+'"></canvas>':'')+'<div>'+c+'<small>'+(won(i)?'已获 2 张抽卡券':'尚未完成')+'</small></div>'+B(last(i)?'save'+i:'go'+i,last(i)?'保存图片':'去体验','light')+'</div>').join('')+(temp?'<p>浏览器限制了存储，离开前请保存图片。</p>':'')+B('close','返回','primary'));
 chapters.forEach((_,i)=>{if(last(i))art($('art'+i),i,last(i))})
}
function home(){
 gen++;busy=false;box.close();$('home').hidden=false;$('workshop').hidden=true;$('count').textContent=earned().length*2;
 $('deck').innerHTML=chapters.map((c,i)=>'<article class="card a'+i+'" data-op="go'+i+'"><div class="scene"><div class="art" role="img" aria-label="'+['牡丹团花','双鱼戏莲','喜鹊登梅'][i]+'剪纸插画"></div><span class="label">'+nums[i]+'</span></div><div class="details"><div class="between"><h2>'+c+'</h2><span class="reward '+(won(i)?'earned':'')+'">'+icon(won(i)?'check':'ticket')+(won(i)?'已获 2 券':'首通 +2 券')+'</span></div><p>'+desc[i]+'</p>'+B('go'+i,icon(['cut','book','star'][i])+(won(i)?'再玩一次':actions[i]),'primary start')+'</div></article>').join('');
 window.scrollTo(0,0)
}
function tween(duration,draw,done){
 busy=true;const id=++gen;let start;
 function frame(now){if(gen!==id)return;start??=now;const f=motion()?Math.min(1,(now-start)/duration):1;draw(f);if(f<1)requestAnimationFrame(frame);else{busy=false;done()}}
 requestAnimationFrame(frame)
}
const data=()=>lv===2?choices:cuts;
const count=()=>lv===2?choices.filter(n=>n!==-1).length:cuts.length;
function enter(i){
 box.close();helped=false;lv=i;cuts=[];undo=[];choices=[-1,-1,-1,-1];open=ok=fresh=false;tip=-1;
 target=lv===0?order:puzzles[Math.floor(Math.random()*puzzles.length)];
 $('home').hidden=true;$('workshop').hidden=false;$('heading').textContent=nums[lv]+' · '+chapters[lv];$('station').className=lv===1?'puzzle':'';
 window.scrollTo(0,0);render();fold(true)
}
function fold(intro=false){
 const unfolding=!intro&&!open;
 $('pins').innerHTML='';$('call').textContent=unfolding?'轻轻展开…':'沿折痕对折三次…';
 $('commands').inert=true;$('options').inert=true;
 stamp(lv,data());
 if(!intro)tone(unfolding?523:392);
 tween(intro?720:930,f=>paint(paper,4*(unfolding?f:1-f)),()=>{
  $('commands').inert=false;$('options').inert=false;open=unfolding;
  if(open){
   ok=lv!==1||cuts.every(c=>target.includes(c));
   if(ok){
    save('art'+lv,JSON.stringify(data()));fresh=reward(lv);$('count').textContent=earned().length*2;
    [523,659,784,1046].forEach((hz,n)=>tone(hz,n*.1,.54))
   }else tone(330)
  }
  render()
 })
}
function scatter(x,y){
 if(!motion())return;
 for(let i=0;i<6;i++){
 const e=document.createElement('i');e.className='shred';e.style.top=y+'%';e.style.left=x+'%';e.style.setProperty('--offset',Math.round(Math.random()*100-50)+'px');e.style.animationDelay=i*15+'ms';$('bench').append(e);setTimeout(()=>e.remove(),720)
 }
}
const px=i=>(28+pieces[i].y*1.525)/3,py=i=>(272-pieces[i].x*1.525)/3;
function cut(i){
 if(lv===2||open||busy)return;
 if(lv===0&&i!==order[cuts.length])return;
 if(cuts.includes(i)){cuts.splice(cuts.indexOf(i),1);tip=-1;if(helped)hint();else render();return}
 if(count()>=(lv===1?4:6)){toast('已经剪了四刀，可先撤回一刀');return}
 snip();tip=-1;cuts.push(i);scatter(px(i),py(i));if(helped)hint();else render();
 const snapshot=++gen;
 let first;
 function chipping(now){
  if(snapshot!==gen)return;
  first??=now;const f=Math.min(1,(now-first)/185);
  paint(paper,0,i,f);
  if(f<1)requestAnimationFrame(chipping)
 }
 if(motion())requestAnimationFrame(chipping)
}
function pick(i,j){
 if(open||lv!==2||busy||choices[i]===j)return;
 undo.push([...choices]);choices[i]=j;snip();scatter([73,17,31,52][i],[13,77,52,26][i]);render()
}
function hint(){
 if(open||lv!==1)return;helped=true;tip=cuts.find(i=>!target.includes(i))??target.find(i=>!cuts.includes(i))??-1;render()
}
function pins(){
 $('pins').innerHTML=pieces.map((p,i)=>{
 const used=cuts.includes(i),on=lv===0?i===cuts.length:i===tip;
 if(lv===0&&!on||lv===2||open)return '';
 return '<button class="pin '+(on?'on ':'')+(used?'used':'')+'" style="left:'+px(i)+'%;top:'+py(i)+'%" data-op="cut'+i+'" aria-label="'+(used?'补回':'剪')+(i+1)+'号'+p.name+'"><b>'+(lv===0?icon('cut'):used?icon('check'):i+1)+'</b></button>'
 }).join('')
}
function info(tag,title,text){$('ongoing').innerHTML='<div class="eyebrow">'+tag+'</div><h3>'+title+'</h3><p>'+text+'</p>'}
function render(){
 gen++;
 const n=count(),max=[6,4,4][lv],ready=n===max,opts=$('options'),cmd=$('commands');
 $('state').textContent=open?(ok?'已完成':'待调整'):(lv===2?'已选 ':'已剪 ')+n+' / '+max;
 $('commands').inert=false;opts.inert=false;
 pins();opts.innerHTML='';paper.setAttribute('aria-label',open?'展开的窗花，'+(lv===2?choices.map((j,i)=>names[i][j]):cuts.map(i=>pieces[i].name)).join('、'):'三次对折的红纸');
 if(open){
  art(paper,lv,data());
  if(ok){
   $('call').textContent=lv===2?choices.map((j,i)=>names[i][j]).join(' · '):['八瓣迎春','花开四季'][lv];
   info(icon(fresh?'ticket':'check')+(fresh?'抽卡券 +2　共 '+earned().length*2+' / 6 张':'本关奖励已领取'),['八瓣团花剪好了','和样图一模一样','你的窗花剪好了'][lv],['看一看花心，第一刀剪去的小角，展开后连成了一朵小花。','同一处缺口在折边两侧相互映照。试着数一数，你剪的四刀在这张窗花里出现了几次？','已经收入「我的窗花」。你可以保存透明底图片，也可以折回去换个搭配。'][lv]);
   opts.innerHTML='<div class="design">'+icon('check')+(temp?'仅本次有效，请保存图片':earned().length===3?'三关已完成，剪纸坊的 6 张券已集齐':'剪纸坊已完成 '+earned().length+' / 3 关')+'</div>';
   const next=[1,2,3].map(j=>(lv+j)%3).find(i=>!won(i));
   cmd.innerHTML=B('save'+lv,icon('down')+'保存窗花')+(next!==undefined?B('go'+next,'去'+nums[next],'primary'):B('album','我的窗花','primary'))+(lv===2?B('fold','折回改剪','light'):B('go'+lv,'再剪一张','light'))
  }else{
   $('call').textContent='我的窗花';
   info('还差 '+cuts.filter(i=>!target.includes(i)).length+' 处','再对照一下','折回后，点带勾的剪口可以把纸补回去。也可以打开提示，跟着金圈剪。');
   cmd.innerHTML=B('retry','重新剪')+B('fold','折回修改','primary')
  }
 }else{
  stamp(lv,data(),lv===0?n:tip,lv===1);paint(paper,0);
  if(lv===0){
   $('call').textContent=ready?'六刀完成，看看展开的样子':'轻点剪刀，沿虚线剪开';
   info('三次对折 · 八层红纸',ready?'准备展开':'第 '+(n+1)+' 刀 · 剪'+pieces[n].name,ready?'六处剪口都已完成。猜猜斜边上的柳叶，展开后会有几片？':lessons[n]);
   opts.innerHTML='<div class="stepList">'+pieces.map((p,i)=>'<span class="'+(i===n?'active':i<n?'done':'')+'">'+(i<n?icon('check'):'<b>'+(i+1)+'</b>')+p.name+'</span>').join('')+'</div>'
  }else if(lv===1){
   $('call').textContent=tip>=0?(cuts.includes(tip)?'试试补回 '+(tip+1)+' 号剪口':'试试剪开 '+(tip+1)+' 号位置'):ready?'点已剪的勾可以补回红纸':'点数字剪开，点勾补回';
   info('看图找剪口',ready?'展开对一对':'选出四处剪口','对照目标窗花，想一想哪些地方要剪掉，哪些地方要留红。')
  }else{
   $('call').textContent=choices[1]===2?'福字会在展开后补刻':ready?'四层齐了，展开看看吧':'选好纹样，红纸会随之改变';
   info('每行三选一 · 没有对错',ready?'准备展开':'选一套喜欢的花样','选满四行就能展开，随时可以换花样。');
   opts.innerHTML=names.map((group,i)=>'<div class="group" role="group" aria-label="'+keys[i]+'"><b>'+keys[i]+'</b>'+group.map((label,j)=>'<button aria-pressed="'+(choices[i]===j)+'" data-op="pick'+i+j+'"><canvas id="mini'+i+j+'" width="108" height="108" aria-hidden="true"></canvas>'+label+'</button>').join('')+'</div>').join('');
   miniatures()
  }
  cmd.innerHTML=B('undo',icon('redo')+(lv===2?'撤回':'撤一刀'),'secondary',!n)+B('fold',lv===1?'展开比对':'展开窗花','primary',!ready)+(lv===1?B('hint',helped?'关闭提示':'跟着提示剪','light'):'')
 }
 if(lv===1&&(!open||!ok)){
 if(!open&&helped&&tip===-1&&ready)$('call').textContent='四处都选对了，可以展开啦';
 opts.innerHTML='<button class="target" data-op="target" aria-label="放大目标窗花"><canvas id="goal" width="490" height="490"></canvas></button><div class="compare">目标窗花 · 点开看</div>';art($('goal'),1,target);
 if(!open){stamp(lv,data(),tip,true)}
 }
}
const minis={};
function miniatures(){
 names.forEach((row,i)=>row.forEach((_,j)=>{
  const g=$('mini'+i+j).getContext('2d'),k=i*3+j;
  if(!minis[k]){
   const a=document.createElement('canvas');a.width=a.height=108;
   const c=a.getContext('2d');c.setTransform(3,0,0,3,54,54);c.fillStyle=c.strokeStyle='#b92b1c';c.lineWidth=2.5;
   const path=d=>c.fill(new Path2D(d));
   if(i===0){
    if(j===0){c.beginPath();c.arc(0,0,14,0,tau);c.stroke()}
    else{if(j===2){c.rotate(Math.PI/4);c.scale(.8,.8)}c.strokeRect(-13,-13,26,26)}
   }
   if(i===1){
    if(j===2){c.font='700 29px Tian,serif';c.textAlign='center';c.fillText('福',0,10)}
    else for(let t=0;t<8;t++){c.rotate(tau/8);path(j?'M2 0Q9 -5 17 0Q9 5 2 0':'M3 0C17 -15 17 15 3 0')}
   }
   if(i===2)path(['M-14 14Q-16 -12 15 -14Q14 11 -14 14M-11 11L10 -10L-5 8Z','M0 -16C-4 -9 -12 -1 -12 5A12 11 0 1 0 12 5C12 -1 4 -9 0 -16','M-9 -15A16 16 0 1 0 15 8Q-11 13 -9 -15'][j]);
   if(i===3){
    if(!j)path('M-2 12V5C-19 12 -20 -9 -8 -7Q0 -21 8 -7C20 -9 19 12 2 5V12Z');
    else c.stroke(new Path2D(j===1?'M-16 0Q-12 -15 -6 0T5 0T16 0':'M-16 6L-8 -7L0 6L8 -7L16 6'))
   }
   minis[k]=a
  }
  g.drawImage(minis[k],0,0)
 }))
}
function download(i){
 const saved=last(i);if(!saved)return;
 const out=document.createElement('canvas');out.width=out.height=1600;art(out,i,saved);
 const a=document.createElement('a');a.download='剪纸坊-'+chapters[i]+(i===2?'-'+saved.map((n,k)=>names[k][n]).join(''):'')+'.png';a.href=out.toDataURL('image/png');document.body.append(a);a.click();a.remove();
 if(!$('workshop').hidden&&!open)stamp(lv,data(),lv===0?count():tip,lv===1)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-op]');if(!b||b.disabled)return;
 const op=b.dataset.op;if(busy&&op!=='home'&&op!=='sound')return;
 audio();
 if(!busy)gen++;
 if(op==='home'){home();return}
 if(op==='sound'){muted=!muted;audio();save('mute',muted?1:0);soundBtn();tone(659);toast(muted?'已静音':'声音已开启');return}
 if(op==='close'){box.close();return}
 if(op==='guide'){guide();return}
 if(op==='album'){album();return}
 if(op==='target'){modal('目标窗花','<canvas role="img" aria-label="目标窗花" id="big" width="960" height="960"></canvas>'+B('close','继续剪','primary'));art($('big'),1,target);return}
 if(op.startsWith('go')){enter(+op[2]);return}
 if(op.startsWith('save')){download(+op[4]);return}
 if(op.startsWith('cut')){cut(+op[3]);return}
 if(op.startsWith('pick')){pick(+op[4],+op[5]);return}
 if(op==='hint'){if(helped){helped=false;tip=-1;render()}else hint();return}
 if(op==='undo'){tip=-1;if(lv===2)choices=undo.pop()||choices;else cuts.pop();if(helped)hint();else render();return}
 if(op==='retry'){open=false;cuts=[];tip=-1;helped=false;render();return}
 if(op==='fold'&&(open||count()===[6,4,4][lv]))fold()
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!box.open&&!$('workshop').hidden)home();
 if(box.open||busy||$('workshop').hidden||open||lv===2)return;
 if(/^[1-6]$/.test(e.key)){audio();cut(+e.key-1)}
});
box.addEventListener('close',()=>{if(!$('workshop').hidden&&!open)stamp(lv,data(),lv===0?count():tip,lv===1)});
soundBtn();home();
