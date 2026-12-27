const $=id=>document.getElementById(id);
// 名称、展题、图注、导语、玩法、文件名、模块 ID（奖励标识见 museum-rewards.js）。
const data=[
 ['剪纸坊','指尖生花','双鱼戏莲','一张红纸对折几次，两条鱼便能首尾相望。跟着剪刀走，剪出一幅自己的窗花。','剪纸创作','paper','jianzhi01'],
 ['古乐坊','听见中国','渔舟唱晚','从江面的桨声到草原的马蹄声，三首国乐各有节拍。选一首，跟着落下的音符弹奏。','国乐节奏','music','gule02'],
 ['天工阁','古艺新生','黄风岭说书','黄风岭上，谁在弹着三弦说书？从一段游戏唱词出发，给三部当代作品配上传统技艺。','非遗配对','scene','tiangong03'],
 ['传习社','薪火相传','壮锦小院','接过韦阿婆的织坊，你有九个月招徒、授艺、接订单。到了年底，小院能办起锦市吗？','模拟经营','brocade','chuanxi04']
];

let index=0,game=null,swipe=null,preFocus=null;
const coupons=[0,0,0,0],saved=[false,false,false,false];
// 子页面打开时优先读取实时进度，关闭后从本机记录恢复。
function read(i){
 const [,,,,,,id]=data[i];
 try{
   if(game&&i===index&&game.contentWindow[id])return Math.min(6,game.contentWindow[id].earned().length*2);
   if(saved[i])return coupons[i];
   return MuseumRewards.readHall(id).earned;
 }catch{return coupons[i]}
}
function select(i,animate=true){
 index=(i+4)%4;
 const [name,title,caption,story,mode,style]=data[index];
 $('number').textContent='第'+'一二三四'[index]+'展厅';
 $('room').textContent=name;$('headline').textContent=title;$('story').textContent=story;
 $('art').className='art '+style;$('art').setAttribute('aria-label',caption+'主题插画');$('caption').textContent=caption;
 Array.from($('doors').children).forEach((b,n)=>b.setAttribute('aria-current',String(index===n)));
 if(animate)for(const id of ['info','art','caption']){let x=$(id);x.classList.remove('arrive');void x.offsetWidth;x.classList.add('arrive')}
 update()
}
for(const [i,row] of data.entries()){
 let b=document.createElement('button');b.className='room';
 b.innerHTML='<i class="art '+row[5]+'"></i><span><b>'+row[0]+'</b><small>'+row[4]+'</small></span>';
 b.onclick=()=>select(i);$('doors').append(b);
 let t=document.createElement('button');t.className='ledger';
 t.innerHTML='<i class="art '+row[5]+'"></i><b>'+row[0]+'</b><span></span>';
 t.onclick=()=>{$('treasury').close();if(game&&index===i)return;if(game)leave();select(i);$('enter').focus({preventScroll:true})};$('ledger').append(t)
}

// 各厅显示累计已获，顶部和收藏弹窗显示实际可用余额（含赠券、已扣抽卡消费）。
function update(){
 for(let i=0;i<4;i++){
   let n=coupons[i]=read(i);
   const node=$('doors').children[i];node.classList.toggle('done',n===6);
   node.querySelector('small').textContent=n===6?'已通关':n?'已获 '+n+' 张券':data[i][4];
   $('ledger').children[i].querySelector('span').textContent='已获 '+n+' / 6 张'
 }
 const s=window.MuseumRewards&&MuseumRewards.state?MuseumRewards.state():null;
 const bal=s?s.balance:coupons.reduce((a,b)=>a+b,0);
 for(const id of ['amount','sum','total'])$(id).textContent=bal;
 $('counter').textContent='已完成 '+coupons.filter(n=>n===6).length+' / 4 · 累计发券 '+(s?s.earned:bal)+' / 36';
 $('reward').textContent=coupons[index]?'已获 '+coupons[index]+' / 6 张券':'可得 6 张券';
 $('enter').textContent=coupons[index]===6?'再玩一次':'开始游戏';
}

// 同源加载小游戏，并在领取奖励后刷新大厅。
function enter(){
 if(game)return;
 const id=index;preFocus=document.activeElement;
 $('hall').hidden=true;$('play').hidden=false;document.body.classList.add('playing');
 const frame=document.createElement('iframe');game=frame;
 frame.title=data[id][0];frame.allow='autoplay; fullscreen';
 frame.addEventListener('load',()=>{
   if(game!==frame)return;
   const w=frame.contentWindow;
   w.addEventListener('feiyi:reward',()=>{if(game===frame)update()});
   update();w.focus()
 });
 frame.src=data[id][5]+'.html';
 $('play').append(frame)
}

// 关闭当前展厅，返回上次选中的展览。
function leave(){
 if(!game)return;const a=read(index);coupons[index]=a;
 try{const row=data[index];const stored=MuseumRewards.readHall(row[6]).earned;saved[index]=a!==stored}catch{saved[index]=true}
 game.remove();game=null;$('play').hidden=true;$('hall').hidden=false;document.body.classList.remove('playing');
 update();if(preFocus&&preFocus.closest('#hall'))preFocus.focus({preventScroll:true});window.scrollTo(0,0)
}

// 收藏弹窗里的抽卡入口在 index.html 的 #gacha-link。
function vault(){update();$('treasury').showModal()}
$('vault').onclick=$('wallet').onclick=$('balance').onclick=vault;$('close').onclick=()=>$('treasury').close();
$('treasury').onclick=e=>{if(e.target===$('treasury')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
$('enter').onclick=enter;$('leave').onclick=leave;
document.addEventListener('keydown',e=>{
 if(game||$('treasury').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1));if($('doors').contains(e.target))$('doors').children[index].focus()}
});
$('hero').onpointerdown=e=>{if(e.isPrimary&&!e.target.closest('button'))swipe=[e.clientX,e.clientY]};
$('hero').onpointercancel=()=>swipe=null;
$('hero').onpointerup=e=>{if(!swipe)return;let dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;if(Math.abs(dx)>40&&Math.abs(dx)>1.3*Math.abs(dy))select(index+(dx<0?1:-1))};
window.addEventListener('storage',update);window.addEventListener('pageshow',update);
window.addEventListener('feiyi:tickets',update);
select(0,false)
