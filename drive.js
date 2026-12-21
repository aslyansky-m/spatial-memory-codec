(()=>{
 const root=document.querySelector('#kitti-demo'),$=s=>root.querySelector(s);
 const vid=$('video'),play=$('#drive-play'),full=$('#drive-full'),seek=$('input'),canvas=$('canvas'),ctx=canvas.getContext('2d');
 const buttons=[...root.querySelectorAll('[data-frame]')], motion=matchMedia('(prefers-reduced-motion: reduce)');
 const {xy,query,opened,encoded,earlier}=kittiRoute;
 const route=new Path2D();
 xy.forEach(([x,y],i)=>i?route.lineTo(x,-y):route.moveTo(x,-y));
 function bounds(points){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys);
  return [(l+r)/2,(t+b)/2,672/Math.max(r-l,t-b)];
 }
 const wide=bounds(xy),close=bounds([...query,...opened.flat().map(i=>xy[i*4])]);
 close[2]*=.84;
 function drawMap(frame){
  const ret=frame>=100,q=frame-100,count=ret?xy.length:Math.ceil(encoded[frame]/2);
  const t=Math.min(1,Math.max(0,(frame-89)/16)),z=t*t*(3-2*t);
  const scale=wide[2]*(close[2]/wide[2])**z;
  const [cx,cy]=close.map((v,i)=>v+(wide[i]-v)*(1-z)*wide[2]/scale);
  const path=(a,b)=>{const p=new Path2D();for(let j=a;j<b;j++)p.lineTo(xy[j][0],-xy[j][1]);return p};
  const line=(p,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width/scale;ctx.stroke(p)};
  ctx.clearRect(0,0,780,780);ctx.save();ctx.translate(390,390);ctx.scale(scale,scale);ctx.translate(-cx,cy);
  ctx.lineJoin='round';ctx.lineCap='round';
  line(route,'#dce3eb',5);
  line(ret?route:path(0,count),'#d49638',5);
  if(!ret)line(path(Math.max(0,count-150),count),'#167ba9',8);
  else{
   const points=new Path2D();
   for(let j=0;j<=q;j++)points.lineTo(query[j][0],-query[j][1]);
   line(points,'#167ba9',7);
   for(const i of new Set(opened[q])){
    const p=path(i*4,i*4+4);
    line(p,'white',23);line(p,'#363ce6',16);
   }
  }
  const a=ret?query[q]:xy[count-1];
  ctx.beginPath();ctx.arc(a[0],-a[1],12/scale,0,2*Math.PI);ctx.fillStyle='#167ba9';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=4/scale;ctx.stroke();ctx.restore();
 }
 let visible=false,paused=motion.matches,drag=false,raf,last=-1;
 const fmt=n=>n.toLocaleString('en-US');
 function update(frame){
  if(frame===last)return;
  last=frame;
  const ret=frame>=100,q=frame-100;
  root.classList.toggle('returning',ret);
  $('.drive-labels').hidden=!ret;$('.drive-fast').hidden=ret;
  $('.route-legend span:last-child').hidden=!ret;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(ret))));
  if(ret)$('.drive-labels span').textContent=Math.floor(earlier[q]/60)+' min '+earlier[q]%60+' s earlier';
  const value=ret?'View '+(q+1)+' / 128':fmt(encoded[frame])+(encoded[frame]===1?' frame':' frames');
  $('output').textContent=value;
  seek.value=frame;seek.setAttribute('aria-valuetext',value);
  seek.style.setProperty('--pos',100*frame/227+'%');
  drawMap(frame);
 }
 function render(){if(!drag&&!vid.seeking)update(Math.min(227,Math.floor(vid.currentTime*9.6+1e-5)))}
 function loop(){render();if(!vid.paused)raf=requestAnimationFrame(loop)}
 function start(){
  if(!visible||paused||drag||document.hidden)return;
  if(vid.ended)vid.currentTime=0;
  vid.playbackRate=1.4;vid.play().catch(()=>{});
 }
 function state(){
  play.title=vid.paused?'Play drive':'Pause drive';play.setAttribute('aria-label',play.title);
  play.querySelector('path').setAttribute('d',vid.paused?'M5 2L18 10 5 18Z':'M4 3h4v14H4zm8 0h4v14h-4z');
 }
 function jump(n){vid.currentTime=(n+.1)/9.6;update(n)}
 play.onclick=()=>{paused=!vid.paused;if(paused)vid.pause();else start()};
 buttons.forEach(b=>b.onclick=()=>{jump(+b.dataset.frame);if(!paused)start()});
 seek.oninput=()=>{drag=true;vid.pause();jump(+seek.value)};
 seek.onchange=()=>{drag=false;start()};
 vid.onplaying=()=>{if(!visible||paused||document.hidden){vid.pause();return}state();cancelAnimationFrame(raf);loop()};
 vid.onpause=()=>{cancelAnimationFrame(raf);state()};
 vid.onseeked=render;
 vid.onended=()=>{paused=true;state()};
 full.hidden=!root.requestFullscreen;
 full.onclick=()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen();
 document.addEventListener('fullscreenchange',()=>{full.title=document.fullscreenElement?'Exit full screen':'Full screen';full.setAttribute('aria-label',full.title)});
 motion.onchange=()=>{paused=motion.matches;if(paused)vid.pause();else start()};
 observePanel($('.drive-stage'),(active,fromButton)=>{visible=active;if(!active)vid.pause();else if(!fromButton)start()});
 state();update(0);
})();
(()=>{
 const records=JSON.parse(document.querySelector('#loss-data').textContent);
 const slider=document.querySelector('.budget input');
 function refresh(){
  const [eps,...rows]=records[Number(slider.value)];
  const label=eps.toFixed(2)+' dB';
  document.querySelector('.budget output').textContent=label;
  slider.setAttribute('aria-valuetext',label);
  document.querySelectorAll('#allocation tbody tr').forEach((tr,i)=>{
   const [kept,compression,loss,within]=rows[i];
   [kept.toFixed(2),compression.toFixed(2)+'×',loss.toFixed(2)+' dB',within+' / 24'].forEach((v,j)=>tr.cells[j+1].textContent=v);
  });
 }
 slider.oninput=refresh;refresh();
 const btn=document.querySelector('.copy-bibtex'),code=document.querySelector('.bibtex code');
 btn.onclick=async()=>{
  try{await navigator.clipboard.writeText(code.textContent);btn.textContent='Copied'}
  catch{getSelection().selectAllChildren(code);btn.textContent='Selected'}
  setTimeout(()=>btn.textContent='Copy',1800);
 };
})();
