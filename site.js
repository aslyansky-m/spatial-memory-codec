// Animate only the example closest to the reader, even on a tall display.
const observePanel = (() => {
  const panels = [];
  let current=null, chosen=null, chosenAt=0, scheduled=false;
  function activate(next,explicit=false) {
    if(current===next)return;
    current?.notify(false,false);
    current=next;
    current?.notify(true,explicit);
  }
  function reconcile(){
    scheduled=false;
    if(document.hidden||document.querySelector('dialog[open]'))return activate(null);
    let best=null, distance=Infinity;
    for(const item of panels){
      const rect=item.node.getBoundingClientRect();
      if(!rect.height)continue;
      const visible=Math.min(innerHeight,rect.bottom)-Math.max(0,rect.top);
      if(visible<.24*Math.min(innerHeight,rect.height))continue;
      if(item===chosen && Math.abs(scrollY-chosenAt)<80)return activate(item);
      const d=Math.abs((rect.top+rect.bottom-innerHeight)/2);
      if(d<distance){distance=d;best=item;}
    }
    chosen=null;
    activate(best);
  }
  function queue(){
    if(!scheduled){scheduled=true;requestAnimationFrame(reconcile);}
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue,{passive:true});
  document.addEventListener('visibilitychange',reconcile);
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('close',queue));
  addEventListener('sm-layout',queue);
  window.addEventListener('sm-play',e=>{if(e.detail==='film')activate(null);});
  return (node,notify)=>{
    const item={node,notify};
    panels.push(item);
    const wrapper=node.closest('section')||node;
    function interact(event){
      if(!node.getClientRects().length)return;
      const control=event.target.closest('button,select,input');
      if(!control&&wrapper!==node)return;
      chosen=item;chosenAt=scrollY;
      activate(item,!!control?.matches('button[aria-label^="Play"],button[aria-label^="Pause"]')||wrapper===node);
    }
    wrapper.addEventListener('click',interact,true);
    wrapper.addEventListener('change',interact,true);
    queue();
  };
})();

(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const announce = name => window.dispatchEvent(new CustomEvent('sm-play',{detail:name}));
  const open = $('.opening'), intro = open.querySelector('video');
  const toggle = $('.cover-toggle'), bar = $('.cover-seek');
  function icon(button, running, name) {
    button.dataset.running = running;
    button.title = (running ? 'Pause ' : 'Play ') + name;
    button.setAttribute('aria-label', button.title);
  }
  let heroInView=false, heroPaused=reduced.matches, scrubbing=false, frameId=0;
  const fps=Number(open.dataset.fps), maxTick=Number(bar.max);
  const clock=open.querySelector('.cover-time');
  const minutes=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  function showHero() {
    const tick=scrubbing?Number(bar.value):Math.min(maxTick,Math.floor(intro.currentTime*fps));
      if(!scrubbing)bar.value=tick;
      bar.style.setProperty('--passed',(tick/maxTick*100)+'%');
      bar.setAttribute('aria-valuetext',minutes(tick/fps));
      if(clock)clock.textContent=minutes(tick/fps)+' / '+minutes((maxTick+1)/fps);
  }
  function heroTick() {
    showHero();
    if(!intro.paused)frameId=requestAnimationFrame(heroTick);
  }
  function startHero() {
    if(!heroInView || heroPaused || scrubbing || document.hidden)return;

    intro.play().catch(()=>icon(toggle,false,'opening video'));
  }
  intro.addEventListener('playing',()=>{
    if(!heroInView || heroPaused){intro.pause();return}
    announce('opening');icon(toggle,true,'opening video');
    cancelAnimationFrame(frameId);heroTick();
  });
  intro.addEventListener('pause',()=>{cancelAnimationFrame(frameId);icon(toggle,false,'opening video');});
  intro.addEventListener('seeked',showHero);
  open.addEventListener('click',e=>{
    if(e.target===bar||e.target.closest('.cover-sound,.cover-cc')||document.fullscreenElement===intro)return;
    heroPaused=!intro.paused;
    if(heroPaused)intro.pause();else startHero();
  });
  const sound=$('.cover-sound'), cc=$('.cover-cc'), track=intro.textTracks[0];
  function updateSound(){
    sound.dataset.audible=String(!intro.muted);
    sound.title=intro.muted?'Unmute narration':'Mute narration';
    sound.setAttribute('aria-label',sound.title);
  }
  sound.onclick=()=>{intro.muted=!intro.muted;updateSound();};
  intro.addEventListener('volumechange',updateSound);
  cc.onclick=()=>{track.mode=track.mode==='showing'?'disabled':'showing';};
  intro.textTracks.addEventListener('change',()=>cc.setAttribute('aria-pressed',String(track.mode==='showing')));
  bar.oninput=()=>{
    scrubbing=true;
    intro.pause();
    intro.currentTime=(Number(bar.value)+.25)/fps;
    showHero();
  };
  bar.onchange=()=>{scrubbing=false;startHero();};
  observePanel(open,(visible,fromPlay)=>{
    heroInView=visible;
    if(!visible)intro.pause();else if(!fromPlay)startHero();
  });

  const teaser=$('.opening video'), widen=$('.cover-full');
  if(!teaser.requestFullscreen && !teaser.webkitEnterFullscreen)widen.hidden=true;
  widen.addEventListener('click',e=>{
    e.stopPropagation();
    if(teaser.requestFullscreen)teaser.requestFullscreen();else teaser.webkitEnterFullscreen();
  });
  document.addEventListener('fullscreenchange',()=>{teaser.controls=document.fullscreenElement===teaser;});
  showHero();
})();

// Only the teaser and static results need to be ready on first paint.
(() => {
  const sections = {
    'memory-story': ['revisits'],
    method: ['method'],
    autoregression: ['continuation'],
    comparisons: ['clips','benchmark'],
    'long-memory': ['route','drive','scaling']
  };
  function load(section) {
    if (section.dataset.started) return;
    section.dataset.started='true';
    const video=section.querySelector('video[data-src]');
    if(video){video.poster=video.dataset.poster;video.src=video.dataset.src;}
    for(const name of sections[section.id]){
      const script=document.createElement('script');
      script.async=false;
      script.src=name+'.js?v=30';
      document.head.append(script);
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){observer.unobserve(target);load(target);}
    }
  },{rootMargin:'180px 0px'});
  for(const id of Object.keys(sections))observer.observe(document.getElementById(id));
})();
