(()=>{
  'use strict';
  const root=document.querySelector('.sm-ar');
  if(!root)return;
  const video=root.querySelector('video');
  const contexts=[...root.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
  const label=root.querySelector('figcaption');
  const picker=root.querySelector('.ar-picker');
  const note=root.querySelector('.sm-ar-note');
  const button=key=>root.querySelector('[data-control="'+key+'"]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=[['009','House under the trees'],['060','Glasshouse passage'],['030','Conference room'],['059','Around the studio']];
  const start=192/24;
  let index=0,visible=false,manual=false,userPaused=false,preview=false,token=0,frame=0,waiting=false;
  const canRun=()=>visible&&!document.hidden&&!userPaused&&(!motion.matches||manual);
  const hasFrameCallback=typeof video.requestVideoFrameCallback==='function';
  const source=i=>'assets/returns/dl3dv-'+scenes[i][0]+'-recall-ar';
  const cards=scenes.map(([,title],i)=>{
    const card=document.createElement('button');
    card.type='button';
    card.setAttribute('aria-pressed',String(i===0));
    const crop=document.createElement('div'),img=new Image();
    img.src=source(i)+'.jpg';img.alt='';
    crop.append(img);
    card.append(crop,document.createTextNode(title));
    picker.append(card);
    card.onclick=()=>choose(i);
    card.onkeydown=e=>{
      const n=scenes.length;
      const to={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
      if(to===undefined)return;
      e.preventDefault();cards[to].focus();choose(to);
    };
    return card;
  });
  function pass(past) {
    const key=past?'past':'return';
    if(root.dataset.pass!==key){
      root.dataset.pass=key;
      label.textContent=past?'Observed past':'Ground truth';
    }
    const rate=past?2:1;
    if(video.playbackRate!==rate) video.playbackRate=rate;
  }
  // Each composite contains the three camera-aligned views side by side.
  // Crop 4px inside the panel edges to remove the original tinted borders.
  function draw(image,time){
    const past=time<start;
    if(past&&!waiting){
      // Reuse only the blurred part of the waiting frames, excluding baked lettering.
      for(const ctx of contexts.slice(1)){
        ctx.drawImage(image,1052,46,504,132,0,0,504,166);
        ctx.drawImage(image,1052,246,504,132,0,166,504,166);
      }
    }
    waiting=past;
    pass(past);
    for(let i=0;i<(past?1:3);i++)contexts[i].drawImage(image,12+520*i,46,504,332,0,0,504,332);
  }
  function paint(){
    if(!video.seeking&&video.readyState>=2)draw(video,video.currentTime);
  }
  function cancelFrame(){
    if(!frame)return;
    if(hasFrameCallback)video.cancelVideoFrameCallback(frame);
    else cancelAnimationFrame(frame);
    frame=0;
  }
  function tick(_,meta){
    frame=0;
    if(video.paused)return;
    if(!video.seeking&&video.readyState>=2)draw(video,meta?meta.mediaTime:video.currentTime);
    frame=hasFrameCallback?video.requestVideoFrameCallback(tick):requestAnimationFrame(tick);
  }
  function status(running){
    root.dataset.playing=String(running);
    const value=(running?'Pause':'Play')+' DL3DV continuation';
    button('toggle').setAttribute('aria-label',value);
    button('toggle').title=value;
  }
  function stop(){
    video.pause();
    cancelFrame();
    status(false);
  }
  function resume(){
    if(!canRun()||!video.paused||video.error)return;
    if(preview||video.ended){preview=false;video.currentTime=0;}
    pass(video.currentTime<start);
    const stamp=token;
    video.play().catch(e=>{
      if(stamp===token&&e.name!=='AbortError')stop();
    });
  }
  function choose(i){
    stop();
    const stamp=++token;
    index=(i+scenes.length)%scenes.length;
    cards.forEach((card,j)=>card.setAttribute('aria-pressed',String(j===index)));
    note.textContent=index===1?'In this scene, 79 frames separate the observed past from the return.':'';
    note.hidden=!note.textContent;
    waiting=false;
    const poster=new Image();
    poster.onload=()=>{if(stamp===token&&video.readyState<2)draw(poster,0);};
    poster.src=source(index)+'.jpg';
    preview=(motion.matches&&!manual)||userPaused;
    video.src=source(index)+'.mp4';
    video.preload='auto';
    video.load();
    resume();
  }
  video.addEventListener('loadedmetadata',()=>{if(preview)video.currentTime=11.9;});
  video.addEventListener('loadeddata',paint);
  video.addEventListener('seeked',paint);
  video.addEventListener('playing',()=>{
    if(!canRun()){stop();return;}
    window.dispatchEvent(new CustomEvent('sm-play',{detail:'ar'}));
    status(true);cancelFrame();tick();
  });
  video.addEventListener('ended',()=>{stop();choose(index+1);});
  video.addEventListener('error',()=>{
    stop();note.textContent='Clip unavailable. Please choose another scene.';note.hidden=false;
  });
  button('toggle').onclick=()=>{
    if(!video.paused){userPaused=true;stop();}
    else{userPaused=false;manual=true;if(video.error)choose(index);else resume();}
  };
  window.addEventListener('sm-play',e=>{if(e.detail!=='ar')stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else resume();});
  motion.addEventListener('change',()=>{manual=false;if(motion.matches)stop();else resume();});
  const still=new Image();
  still.onload=()=>{if(!token)draw(still,0);};
  still.src=source(0)+'.jpg';
  observePanel(root.querySelector('.sm-ar-frames'),(onScreen,fromPlay)=>{
    visible=onScreen;
    if(!visible)stop();
    else if(!token)choose(0);
    else if(!fromPlay)resume();
  });
})();
