/* The continuous first pass and all three return panels share one source clock. */
(()=>{
 'use strict';
 const root=document.querySelector('.memory-story'),video=document.getElementById('story-source');
 const play=document.getElementById('story-play'),progress=document.getElementById('story-progress');
 const hold=document.getElementById('story-hold');
 const panels=Object.fromEntries(['past','future','without','with'].map(k=>[k,document.getElementById(`story-${k}`)]));
 const rows=JSON.parse(document.getElementById('matched-revisits').textContent);
 const regions={S11:{x:12,y:21,w:46,h:69},S34:{x:6,y:31,w:66,h:62},D002:{x:24,y:9,w:53,h:80},S08:{x:24,y:49,w:72,h:49},S58:{x:49,y:57,w:49,h:41},S41:{x:6,y:49,w:72,h:49},D072:{x:53,y:27,w:45,h:49}};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,row=rows[0],stage='loading',running=false,visible=false,userPaused=false,manual=false,ready=false;
 let epoch=0,raf=0,last=0,held=0,anchor=null;
 const canRun=()=>visible&&!document.hidden&&!userPaused&&(!reduced.matches||manual);
 function image(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});}
 function paint(key,source,panel){const g=row.geometry,cv=panels[key];cv.getContext('2d').drawImage(source,g.x[panel],0,g.w,g.h,0,0,cv.width,cv.height);}
 function setStage(value){stage=value;root.dataset.stage=value;held=0;last=performance.now();root.dataset.slow=String(value==='future'&&futureRate()<1);}
 function futureRate(){
  const frame=(video.currentTime-row.duration)*row.fps+128;
  if(row.id==='S18')return frame>=88&&frame<107 ? .38 : 1;
  return frame>=122 ? .15 : 1;
 }
 function previewSpeed(){return Math.min(8,Math.max(1.5,row.generation_start/3.6));}
 function draw(){
  if(!ready||video.readyState<2||video.seeking)return;
  if(stage==='history'&&video.currentTime<row.generation_start)paint('past',video,0);
  if(stage==='future'||stage==='ending'){paint('future',video,0);paint('without',video,2);paint('with',video,1);}
  const ratio=stage==='ending'?1:stage==='history'?video.currentTime/row.generation_start*.35:stage==='transition'?.35:.35+.65*(video.currentTime-row.generation_start)/(row.duration-row.generation_start);
  progress.style.transform=`scaleX(${Math.max(0,Math.min(1,ratio))})`;
 }
 function controls(){root.classList.toggle('is-playing',running);play.setAttribute('aria-label',running?'Pause animation':'Play animation');play.title=running?'Pause animation':'Play animation';}
 function pause(){running=false;video.pause();cancelAnimationFrame(raf);last=0;controls();}

 function playVideo(rate){video.playbackRate=rate;root.dataset.speed=String(rate);video.play().catch(e=>{if(e.name!=='AbortError')pause();});}
 function start(){
  if(!ready||video.readyState<2||document.hidden||video.seeking)return;
  if(running)return;
  window.dispatchEvent(new CustomEvent('sm-play',{detail:'return'}));running=true;last=performance.now();controls();
  if(stage==='history')playVideo(previewSpeed());else if(stage==='future')playVideo(futureRate());
  cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
 }
 function transition(){
  video.pause();setStage('transition');
  for(const key of ['future','without','with'])paint(key,anchor,0);
  video.currentTime=row.generation_start+.5/row.fps;
 }
 function tick(now){
  if(!running)return;
  const dt=Math.min(100,Math.max(0,now-last));last=now;
  if(stage==='history'&&video.currentTime>=row.generation_start)transition();
  else if(stage==='transition'){held+=dt;if(held>=650&&!video.seeking&&video.readyState>=2){setStage('future');playVideo(1);}}
  else if(stage==='future'){
   const rate=futureRate();
   if(Math.abs(video.playbackRate-rate)>.001){video.playbackRate=rate;root.dataset.speed=String(rate);root.dataset.slow=String(rate<1);}
  }
  else if(stage==='ending'){held+=dt;if(held>=800){load((index+1)%rows.length);return;}}
  draw();raf=requestAnimationFrame(tick);
 }
 async function load(next){
  pause();const token=++epoch;index=next;row=rows[index];ready=false;setStage('loading');root.dataset.scene=row.id;root.dataset.layout='story';
  for(const canvas of Object.values(panels)){canvas.width=row.geometry.w;canvas.height=row.geometry.h;}
  document.getElementById('story-count').textContent=(index+1)+' / '+rows.length;
  document.getElementById('pair-settings').textContent=[row.dataset,row.title,row.checkpoint,row.steps+' steps','guidance '+row.cfg,'seed '+row.seed].join(' · ');
  document.getElementById('pair-record').href=row.record;
  document.getElementById('story-scene-title').textContent=row.title;
  root.querySelector('.future-tile figcaption').textContent='Ground truth';
  root.querySelector('.without-tile figcaption').textContent='W/o memory';
  panels.without.setAttribute('aria-label','Generation without memory');
  if(hold){hold.setAttribute('aria-pressed','false');hold.textContent='Hold last frame';hold.disabled=true;}
  const region=regions[row.id];root.dataset.highlight=String(Boolean(region));
  document.querySelectorAll('.comparison-focus rect').forEach(el=>{if(region)for(const [key,value] of Object.entries({x:region.x,y:region.y,width:region.w,height:region.h}))el.setAttribute(key,value);});
  root.setAttribute('aria-label',row.title);progress.style.transform='scaleX(0)';
  document.querySelectorAll('#story-scenes button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  const chosen=dots.children[index];
  const box=dots.getBoundingClientRect(),target=chosen.getBoundingClientRect();
  if(target.left<box.left||target.right>box.right){
    dots.scrollTo({left:dots.scrollLeft+target.left-box.left-(box.width-target.width)/2,behavior:reduced.matches?'instant':'smooth'});
  }
  if(visible){video.preload='auto';video.src=row.video;video.load();}
  try{
   const [poster,first]=await Promise.all([image(row.poster),image(row.anchor)]);
   if(token!==epoch)return;
   anchor=first;
   paint('past',poster,0);
   for(const key of ['future','without','with'])paint(key,anchor,0);
   ready=true;hold.disabled=video.readyState<1;setStage('history');
   if(canRun())start();
  }catch(e){if(token===epoch){root.setAttribute('aria-label',`${row.title}: preview unavailable`);pause();}}
 }
 const dots=document.getElementById('story-scenes');
 rows.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.title=r.title;b.setAttribute('aria-label',r.title);b.setAttribute('aria-pressed',String(i===0));const thumb=document.createElement('img');thumb.src=r.thumbnail;thumb.alt='';thumb.loading='lazy';const label=document.createElement('span');label.textContent=r.title;b.append(thumb,label);b.onclick=()=>{userPaused=false;manual=true;load(i);};dots.append(b);});
 function replay(){userPaused=false;manual=true;load(index);}
 if(hold)hold.onclick=()=>{
  if(hold.getAttribute('aria-pressed')==='true'){replay();return;}
  userPaused=true;pause();setStage('ending');
  hold.setAttribute('aria-pressed','true');hold.textContent='Replay scene';
  video.currentTime=row.duration-.5/row.fps;
 };
 play.onclick=()=>{if(hold?.getAttribute('aria-pressed')==='true'){replay();return;}if(running){userPaused=true;pause();}else{userPaused=false;manual=true;start();}};
 document.getElementById('story-prev').onclick=()=>{userPaused=false;manual=true;load((index+rows.length-1)%rows.length);};
 document.getElementById('story-next').onclick=()=>{userPaused=false;manual=true;load((index+1)%rows.length);};
 // Resume a requested playback only after the seek and the first frame are ready.
 function resumeWhenReady(){if(ready)hold.disabled=false;draw();if(canRun())start();}
 video.addEventListener('error',()=>{pause();document.getElementById('story-scene-title').textContent=row.title+' · unable to load video';});
 video.addEventListener('loadeddata',resumeWhenReady);
 video.addEventListener('canplay',resumeWhenReady);
 video.addEventListener('seeked',resumeWhenReady);
 video.addEventListener('ended',()=>{if(stage==='future'){draw();setStage('ending');}});
 observePanel(root.querySelector('.story-stage'),(active,fromPlay)=>{
  visible=active;
  if(!visible){pause();return;}
  video.preload='auto';
  if(video.getAttribute('src')!==row.video) video.src=row.video;
  if(!fromPlay&&canRun())start();
 });
 controls();
 reduced.addEventListener('change',()=>{if(reduced.matches){manual=false;pause();}else if(canRun())start();});
 load(0);
})();
