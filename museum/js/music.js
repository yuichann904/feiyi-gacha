const charts=[[[360, 0], [1560, 1], [2760, 2], [3960, 1], [5160, 2], [6360, 1], [7560, 0], [8760, 1], [9960, 0], [11160, 1], [12360, 2], [13560, 1], [14760, 0], [15960, 1], [17160, 0], [18360, 1], [19560, 1], [20760, 2], [21960, 1], [23160, 0], [24360, 2], [25560, 1], [26760, 0], [27960, 1]], [[360, 0], [1230, 1], [2099, 2], [2969, 1], [3838, 0], [4708, 1], [5577, 2], [6447, 2], [7317, 1], [8186, 0], [9056, 1], [9925, 2], [10795, 0], [11664, 1], [12534, 2], [13403, 1], [14273, 0], [15143, 1], [16012, 2], [16882, 2], [17751, 1], [18621, 0], [19490, 1], [20360, 2], [21230, 1], [22099, 0], [22969, 1], [23838, 0], [24708, 1], [25577, 2], [26447, 1], [27317, 0], [28186, 1]], [[360, 0], [998, 1], [1637, 0], [2275, 1], [2913, 2], [3551, 1], [4190, 2], [4828, 1], [5466, 0], [6105, 1], [6743, 2], [7381, 1], [8020, 0], [8658, 1], [9296, 2], [9934, 1], [10573, 0], [11211, 0], [11849, 1], [12488, 1], [13126, 2], [13764, 2], [14403, 1], [15041, 1], [15679, 2], [16317, 1], [16956, 0], [17594, 1], [18232, 2], [18871, 1], [19509, 0], [20147, 1], [20786, 0], [21424, 1], [22062, 2], [22700, 1], [23339, 0], [23977, 1], [24615, 2], [25254, 2], [25892, 1], [26530, 0], [27169, 1], [27807, 2], [28445, 1]]];
const songs=[
 ['boat','渔舟唱晚','古筝','简单','https://tv.cctv.com/2019/05/25/VIDEQpgktWe6mywF9ty4R5co190525.shtml','古筝的刮奏让一串琴音连成水波。听听开头那一串由低到高的声音。'],
 ['birds','百鸟朝凤','唢呐','简单','https://tv.cctv.com/2022/11/10/VIDErgIOn6XqfCbmrBRkY1Xg221110.shtml','唢呐能模仿鸟鸣。听听短促的啼叫声，和绵长的乐句有什么不同？'],
 ['horse','赛马','二胡','普通','https://tv.cctv.com/2021/06/18/VIDEtWphwE5w37jCeTb52nTT210618.shtml','二胡只有两根弦。听听快弓和拨弦，哪一种更像清脆的马蹄声？']
];
const tracks=["assets/audio/boat.mp3", "assets/audio/birds.mp3", "assets/audio/horse.mp3"];
const $=s=>document.getElementById(s),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const key='feiyi.gule02.v1.',mem={};
let temp=false;
function read(id){try{return localStorage.getItem(key+id)??mem[id]}catch{temp=true;return mem[id]}}
function save(id,v){mem[id]=String(v);try{localStorage.setItem(key+id,mem[id])}catch{temp=true}}
const won=i=>read(songs[i][0])==='1';
function earned(){return songs.filter((_,i)=>won(i)).map(([id])=>({rewardId:key+id,amount:2}))}
window.gule02={earned};
function reward(i){
 if(won(i))return false;
 const id=songs[i][0];save(id,1);
 window.dispatchEvent(new CustomEvent('feiyi:reward',{detail:{module:'gule02',rewardId:key+id,amount:2,earned:earned().length*2}}));return true
}
let assist=read('assist')==='1',muted=read('mute')==='1',idx=0,ctx,master,src,token=0,preview=-1,state='home',game,frame,toastTimeout,anchor;
const buffers=[],box=$('box');
function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('toast').hidden=true,2700)}
function list(i){return charts[i].filter((a,j)=>!assist||j%2===0)}
function best(i){return +(read(songs[i][0]+(assist?'.easy':'.normal'))||0)}
function soundButton(){
 $('audioBtn').innerHTML=icon(muted?'mute':'sound');
 $('audioBtn').title=muted?'开启声音':'关闭声音';$('audioBtn').setAttribute('aria-label',$('audioBtn').title)
}
function home(){
 $('count').textContent=earned().length*2;
 $('assist').setAttribute('aria-checked',String(assist));soundButton();
 $('deck').innerHTML=songs.map(([id,title,inst,difficulty],i)=>
 `<article class="card a${i}">
 <div class="scene"><div class="art"></div><span class="label">${inst}</span>
 <button class="sample" id="sample${i}" data-op="sample" data-i="${i}" aria-label="试听${title}">${icon('wave')}试听</button></div>
 <div class="details"><div class="between"><h2>${title}</h2><div class="level"><span class="meter"><i></i><i class="${i===0||assist?'off':''}"></i><i class="${i<2||assist?'off':''}"></i></span>${assist?'辅助':difficulty}</div></div>
 <div class="info"><span>${icon('clock')}30 秒</span><span>${icon('note')}${list(i).length} 音符</span>
 <span class="reward ${won(i)?'earned':''}">${won(i)?icon('check')+'已获 2 券':icon('ticket')+'首通 +2 券'}</span></div>
 <button class="start primary" data-i="${i}" data-op="start" aria-label="${won(i)?'再次演奏':'开始演奏'}${title}">${won(i)?'再次演奏':'开始演奏'}</button></div></article>`).join('');
}
function modal(title,content,close=true){
 box.innerHTML=(close?'<button class="close" aria-label="关闭" data-op="close">'+icon('close')+'</button>':'')+'<h2 id="modalTitle">'+title+'</h2>'+content;
 if(!box.open)box.showModal();box.scrollTop=0
}
const btn=(name,tag,primary=false)=>'<button data-op="'+name+'" class="'+(primary?'primary':'secondary')+'">'+tag+'</button>';
function guide(){
 modal('演奏指南',`<div class="bodytext"><p><b>看落点</b>　音符落到金线上，与同色框重合时，点一下所在的整条轨道。电脑按左 D、中 F、右 G。</p>
 <p><b>跟节拍</b>　只点出现的音符，漏掉也能继续听。越接近节拍得分越高，完美 100 分、优秀 80 分、良好 60 分。</p>
 <p><b>赢抽卡券</b>　命中 50%、75%、90% 分别得一、二、三星。每首首次达到一星得 2 张，重玩不重复发券。</p>
 <p><b>辅助模式</b>　每两个音符只需点一个，判定时间更宽，奖励相同。按空格或 Esc 可暂停。</p></div>
 <p>三首均为 30 秒游戏简编版。结算页可欣赏舞台演奏。</p>
 <div class="dialogBtns">${btn('close','知道了',true)}</div>`)
}
function record(){
 modal('我的演奏',`<div class="ribbon">${icon('ticket')} 本坊累计获得 ${earned().length*2} / 6 张抽卡券</div>
 ${songs.map((s,i)=>`<div class="records"><div class="art mini a${i}"></div><div><b>${s[1]}</b><br><small>${assist?'辅助':'标准'} · ${best(i)?'最高命中 '+best(i)+'%':'暂无成绩'}</small></div><strong>${won(i)?'已领 2 张':'待挑战'}</strong></div>`).join('')}
 <p>${temp?'浏览器未允许存储，进度仅本次有效。':'进度保存在当前浏览器。两种模式共用首通奖励。'}</p>
 <div class="dialogBtns">${btn('close','返回选曲',true)}</div>`)
}
async function unlock(){
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});master=ctx.createGain();master.gain.value=muted?0:.93;master.connect(ctx.destination)}
 if(ctx.state!=='running')await ctx.resume()
}
// 通过同站 HTTP 读取三首乐曲，首次解码后缓存。失败可重试。
async function getAudio(i) {
  await unlock();
  if (!buffers[i]) {
    buffers[i] = fetch(tracks[i])
      .then(response => {
        if (!response.ok) throw new Error('无法读取曲目 ' + tracks[i]);
        return response.arrayBuffer();
      })
      .then(bytes => new Promise((ok, fail) => ctx.decodeAudioData(bytes, ok, fail)))
      .catch(error => {
        buffers[i] = null;
        throw error;
      });
  }
  return buffers[i];
}
function cut(){
 ++token;cancelAnimationFrame(frame);
 if(src){src.onended=null;try{src.stop()}catch{}src.disconnect();src=null}
 if(preview>=0){const p=$('sample'+preview);p.innerHTML=icon('wave')+'试听';p.classList.remove('active');p.setAttribute('aria-label','试听'+songs[preview][1]);preview=-1}
}
function soundOff(v){
 muted=v;save('mute',v?1:0);soundButton();if(master)master.gain.value=muted?0:.93
}
async function sample(i){
 const last=preview;cut();if(last===i)return;
 soundOff(false);preview=i;const stamp=token,p=$('sample'+i);
 p.classList.add('active');p.innerHTML=icon('pause')+'停止';p.setAttribute('aria-label','停止试听');
 try{
  const buffer=await getAudio(i);
  if(stamp!==token)return;
  src=ctx.createBufferSource();src.buffer=buffer;
  const volume=ctx.createGain(),now=ctx.currentTime;volume.gain.setValueAtTime(.95,now+7.4);volume.gain.linearRampToValueAtTime(0,now+8);
  src.connect(volume).connect(master);src.onended=()=>{if(stamp===token)cut()};src.start(now,0,8)
 }catch{if(stamp===token){cut();toast('声音未能开启，请用系统浏览器重试')}}
}
function chime(lane,delay=0,level=.065){
 if(muted||!ctx)return;
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
 o.frequency.value=[587.33,739.99,880,1174.66][lane];g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.145);
 o.connect(g).connect(master);o.start(t);o.stop(t+.15)
}
const board=$('board');
board.innerHTML=['D','F','G'].map((k,i)=>`<button class="lane" aria-label="${['左','中','右'][i]}轨 ${k}"><span class="rail"><span class="target"></span></span><span class="key">${k}</span></button>`).join('');
const lanes=[...board.children],rails=lanes.map(e=>e.firstElementChild);
lanes.forEach((el,i)=>{
 el.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button===0)strike(i)});
 el.addEventListener('click',e=>{if(e.detail===0)strike(i)});
});
function back(){
 cut();state='home';game=null;box.close();document.body.classList.remove('playing');$('stageView').hidden=true;$('home').hidden=false;home();
}
async function start(i){
 cut();box.close();state='loading';idx=i;
 const stamp=token;
 $('home').hidden=true;$('stageView').hidden=false;document.body.classList.add('playing');$('toast').hidden=true;
 $('stageView').className='a'+idx;
 $('songname').textContent=songs[i][1];$('mode').textContent=songs[i][2]+' · '+(assist?'辅助':'标准')+(muted?' · 静音':'');
 $('judge').textContent='';$('countdown').hidden=false;$('countdown').innerHTML='<small>准备演奏…</small>';
 document.querySelectorAll('.note').forEach(e=>e.remove());
 game={notes:list(i).map(([t,l])=>({t,l,done:false})),result:[0,0,0,0],combo:0,peak:0,score:0,hits:0,limit:assist?400:300,travel:assist?2450:2000,offset:-2600};
 stats();$('progress').firstElementChild.style.width='0';
 try{const buf=await getAudio(i);if(stamp!==token)return;game.buf=buf;run(false)}
 catch{if(stamp===token){back();toast('无法加载音乐，请用最新版浏览器打开')}}
}
function run(resume){
 cut();box.close();state='play';
 src=ctx.createBufferSource();src.buffer=game.buf;src.connect(master);
 const preroll=resume?1.65:0;
 game.wait=ctx.currentTime+preroll;anchor=game.wait-game.offset/1000;
 src.start(Math.max(game.wait,anchor),Math.max(0,game.offset/1000));
 if(document.hidden){pause();return}
 tick()
}
function clock(){return (Math.max(ctx.currentTime,game.wait)-anchor)*1000}
function pause(){
 if(state!=='play')return;
 game.offset=clock();state='pause';cut();
 modal('演奏暂停',`<p>${songs[idx][1]} · 已命中 ${game.hits} / ${game.notes.length}</p>
 <div class="dialogBtns">${btn('again','重新开始')}${btn('resume','继续演奏',true)}</div>
 <div class="links"><button class="text" data-op="back">返回选曲</button><button class="text" data-op="sound">${muted?'开启声音':'关闭声音'}</button></div>`,false)
}
function stats(){
 $('points').textContent=game.score;$('combo').textContent=game.combo;$('hits').textContent=game.hits+'/'+game.notes.length
}
function show(text,color){
 const j=$('judge');j.textContent=text;j.style.color=color;j.classList.remove('pop');void j.offsetWidth;j.classList.add('pop')
}
function decide(n,r){
 n.done=true;n.el?.remove();game.result[r]++;
 if(r===3){game.combo=0;show('错过','#795540')}
 else{
  game.hits++;game.combo++;game.peak=Math.max(game.combo,game.peak);
  game.score+=[100,80,60][r];show(['完美','优秀','良好'][r],['#a02817','#145c52','#814f17'][r]);
  chime(n.l);const e=rails[n.l].firstElementChild;e.classList.remove('burst');void e.offsetWidth;e.classList.add('burst')
 }
 stats()
}
function expire(t){for(const n of game.notes){if(!n.done&&t-n.t>game.limit)decide(n,3)}}
function strike(i){
 if(state!=='play'||ctx.currentTime<game.wait)return;
 const el=lanes[i];clearTimeout(el.release);el.classList.add('flash');el.release=setTimeout(()=>el.classList.remove('flash'),115);
 const t=clock();expire(t);
 const n=game.notes.find(v=>!v.done&&v.l===i&&Math.abs(v.t-t)<=game.limit);
 if(n){
  const d=Math.abs(n.t-t);decide(n,d<=(assist?160:120)?0:d<=(assist?270:200)?1:2)
 }else if(t>=0&&game.hits+game.result[3]<game.notes.length){
   const nearest=game.notes.find(n=>!n.done);if(nearest)show(nearest.l===i?'稍早了':'看准轨道','#71452b')
 }
}
function tick(){
 if(state!=='play')return;
 const t=clock(),waiting=ctx.currentTime<game.wait,c=$('countdown');
 const num=waiting?Math.ceil(game.wait-ctx.currentTime):Math.ceil(-t/900);
 c.hidden=num<=0;
 if(num>0&&c.dataset.v!==String(num)+(waiting?'w':'p')){
  c.dataset.v=String(num)+(waiting?'w':'p');c.innerHTML=num+'<small>'+(waiting?'准备继续':'音符到金线时，点所在轨道')+'</small>'
 }else if(num<=0)c.dataset.v='';
 if(!waiting)expire(t);
 for(const n of game.notes){
  if(n.done||n.t-t>game.travel)continue;
  if(!n.el){n.el=document.createElement('span');n.el.className='note';n.el.innerHTML=icon('note');rails[n.l].append(n.el)}
  n.el.style.top=(100*(1-(n.t-t)/game.travel))+'%';
 }
 $('progress').firstElementChild.style.width=Math.min(100,Math.max(0,t/300))+'%';
 if(t>=30000){finish();return}
 frame=requestAnimationFrame(tick)
}
function finish(){
 state='result';cut();const g=game,n=g.notes.length,ratio=g.hits/n,pct=Math.floor(ratio*100);
 const stars=ratio>=.9?3:ratio>=.75?2:ratio>=.5?1:0;
 const fresh=stars>0&&reward(idx);
 if(pct>best(idx))save(songs[idx][0]+(assist?'.easy':'.normal'),pct);
 const s=songs[idx],all=earned().length===3;
 if(stars)[0,1,2,3].forEach((l,i)=>chime(l,i*.105,.13));
 const title=!stars?'再试一次':g.result[0]===n?'全曲完美':g.peak===n?'全连达成':fresh&&all?'三曲皆成':'演奏完成';
 modal(title,`<div class="grades" aria-label="${stars}星">${[1,2,3].map(v=>'<span class="'+(stars<v?'empty':'')+'">★</span>').join('')}</div>
 <p>${s[1]} · ${assist?'辅助':'标准'}模式</p><div class="big">${pct}%</div>
 <p>命中 ${g.hits}/${n}　得分 ${g.score}　最高连击 ${g.peak}</p>
 <div class="breakdown">${['完美','优秀','良好','错过'].map((v,i)=>'<span>'+v+'<b>'+g.result[i]+'</b></span>').join('')}</div>
 <div class="ribbon">${icon('ticket')}${fresh?'抽卡券 +2　累计 '+earned().length*2+'/6 张':stars?'本曲奖励已领取':('再命中 '+(Math.ceil(n/2)-g.hits)+' 个音符即可过关')}</div>
 ${temp?'<p>浏览器未允许存储，进度仅本次有效。</p>':''}
 <p>${!stars?(assist?'只需在音符落到金线时，轻点同一条轨道。':'试试辅助模式，音符减半，奖励相同。'):s[5]}</p>
 <div class="dialogBtns">${btn('again','再玩一次')}${!stars&&!assist?btn('easy','辅助重试',true):stars&&!all?btn('next','下一曲',true):btn('back','返回选曲',true)}</div>
 <div class="links">${(!stars&&!assist||stars&&!all)?'<button class="text" data-op="back">返回选曲</button>':''}<a class="text" href="${s[4]}" target="_blank" rel="noopener noreferrer">${icon('play')} 央视演奏欣赏</a></div>`,false)
}
function setAssist(v){assist=v;save('assist',v?1:0)}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-op]');if(!b)return;
 const op=b.dataset.op,i=Number(b.dataset.i);
 if(state==='home'&&op!=='sample')cut();
 switch(op){
 case 'sample':sample(i);break;
 case 'start':start(i);break;
 case 'assist':setAssist(!assist);home();toast(assist?'已减少音符，放宽判定，奖励不变':'已切换到标准模式');break;
 case 'guide':guide();break;case 'album':record();break;
 case 'sound':soundOff(!muted);if(state==='pause'){b.textContent=muted?'开启声音':'关闭声音';$('mode').textContent=songs[idx][2]+' · '+(assist?'辅助':'标准')+(muted?' · 静音':'')}else toast(muted?'已静音':'已开启声音');break;
 case 'close':box.close();break;
 case 'pause':if(state==='loading')back();else pause();break;
 case 'resume':try{await unlock();if(state==='pause')run(true)}catch{back();toast('请重新开始演奏')};break;
 case 'back':back();break;
 case 'easy':setAssist(true);start(idx);break;
 case 'again':start(idx);break;
 case 'next':start([(idx+1)%3,(idx+2)%3,idx].find(j=>!won(j))??0);break
 }
});
box.addEventListener('cancel',e=>{if(state!=='home'){e.preventDefault();if(state==='result')back()}});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(state==='play'){
  const i=['KeyD','KeyF','KeyG'].indexOf(e.code);
  if(i>=0){e.preventDefault();strike(i)}
  else if(e.code==='Escape'||e.code==='Space'){e.preventDefault();pause()}
 }else if(state==='pause'&&(e.code==='Escape'||e.code==='Space')){e.preventDefault();box.querySelector('[data-op="resume"]').click()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='play')pause();else if(preview>=0)cut()}});
window.addEventListener('pagehide',()=>{if(state==='play')pause();else cut()});
window.addEventListener('storage',()=>{if(state==='home'&&preview<0)home()});
home();
