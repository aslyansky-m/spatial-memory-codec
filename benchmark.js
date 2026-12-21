(()=>{
  const root=document.querySelector('.bench');
  const $=s=>root.querySelector(s);
  const video=$('video'),grid=$('.bench-grid'),strip=$('.bench-strip');
  const model=$('#bench-model'),all=$('#bench-all'),play=$('.bench-player button'),seek=$('input');
  const datasets=['DL3DV','Oxford Spires','RealEstate10K','KITTI-360'];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const methods=[...model.options].map(o=>o.label);
  let dataset,clips,clip,index,cols,tileHeight,names,views,shown=false,manualPause=motion.matches,expanded=false;
  let selectedFrame=0,scrubbing=false,raf=0;
  const remembered=new Map();
  function showState(){
    const state=video.paused?'Play':'Pause';
    play.title=state+' comparison';
    play.setAttribute('aria-label',play.title);
    play.querySelector('path').setAttribute('d',video.paused?'M5 2L18 10 5 18Z':'M4 3h4v14H4zm8 0h4v14h-4z');
  }
  function display(frame){
    selectedFrame=Math.max(0,Math.min(clip.frames-1,frame));
    seek.value=selectedFrame;
    seek.style.setProperty('--elapsed',(selectedFrame/(clip.frames-1))*100+'%');
    $('.bench-player output').textContent=(selectedFrame+1)+' / '+clip.frames;
    seek.setAttribute('aria-valuetext','Frame '+(selectedFrame+1)+' of '+clip.frames);
  }
  function draw(){
    if(video.readyState<2||video.seeking)return;
    for(const {ctx,tile} of views){
      ctx.drawImage(video,tile%cols*384,Math.floor(tile/cols)*tileHeight+24,384,tileHeight-24,0,0,384,tileHeight-24);
    }
    if(!scrubbing)display(Math.floor(video.currentTime*clip.rate+.0001));
  }
  function tick(){
    draw();
    if(!video.paused)raf=requestAnimationFrame(tick);
  }
  function resume(){
    if(!shown||manualPause||document.hidden||scrubbing)return;
    video.play().catch(err=>{if(err.name!=='AbortError')showState()});
  }
  function layout(){
    const method=methods[model.selectedIndex];
    const tiles=expanded?names.map((_,i)=>i):[0,model.selectedIndex<2?1:2,names.indexOf(method)];
    grid.classList.toggle('expanded',expanded);
    grid.style.setProperty('--cols',String(expanded?cols:3));
    grid.replaceChildren();
    views=tiles.map(tile=>{
      const fig=document.createElement('figure'),caption=document.createElement('figcaption');
      caption.textContent=names[tile];
      if(tile&&tile<3)fig.className='is-ours';
      const canvas=document.createElement('canvas');
      canvas.width=384;canvas.height=tileHeight-24;
      canvas.setAttribute('aria-label',names[tile]);
      const score=document.createElement('div');
      if(tile){
        const [p,l]=clip.scores[tile-1];
        score.textContent=p.toFixed(2)+' dB  ·  '+l.toFixed(3);
        score.title='PSNR and LPIPS for this scene';
      }else score.textContent='Recording';
      fig.append(caption,canvas,score);grid.append(fig);
      return {tile,ctx:canvas.getContext('2d',{alpha:false})};
    });
    draw();
  }
  function pick(i,focus=false){
    index=(i+clips.length)%clips.length;
    remembered.set(dataset,index);
    clip=clips[index];
    if(!$('#past-frames').hidden)$('#past-frames img').src='comparisons/'+clip.id+'-past.jpg';
    $('#bench-id').textContent='Scene '+String(index+1).padStart(2,'0')+' / '+clips.length;
    $('#bench-id').title=clip.id;
    Array.from(strip.children).forEach((card,j)=>{
      card.setAttribute('aria-pressed',String(j===index));card.tabIndex=j===index?0:-1;
    });
    const card=strip.children[index];
    if(focus)card.focus({preventScroll:true});
    strip.scrollLeft=card.offsetLeft-(strip.clientWidth-card.clientWidth)/2;
    video.pause();
    seek.max=clip.frames-1;display(0);
    video.src='comparisons/'+clip.id+'.mp4';
    video.preload='auto';video.load();
    layout();resume();
  }
  function setDataset(d){
    dataset=d;clips=benchmarkClips[d];
    const dl=d==='DL3DV';cols=dl?3:4;tileHeight=dl?252:212;
    names=['Ground truth','Ours · bidirectional','Ours · AR',...(dl?['Memory only']:[]),...methods];
    Array.from($('.bench-datasets').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(datasets[i]===d)));
    strip.replaceChildren();
    clips.forEach((item,i)=>{
      const card=document.createElement('button'),img=new Image();
      card.type='button';card.title=d+' · Scene '+(i+1)+' · '+item.frames+' frames';
      card.setAttribute('aria-label',card.title);
      img.alt='';img.loading='lazy';img.src='comparisons/'+item.id+'.jpg';
      card.append(img);strip.append(card);
      card.onclick=()=>pick(i);
      card.onkeydown=e=>{
        const to={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:clips.length-1}[e.key];
        if(to!==undefined){e.preventDefault();pick(to,true)}
      };
    });
    pick(remembered.get(d)??0);
  }
  datasets.forEach(d=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=d;
    b.onclick=()=>{if(dataset!==d)setDataset(d)};
    $('.bench-datasets').append(b);
  });
  model.onchange=layout;
  all.onclick=()=>{
    expanded=!expanded;
    all.setAttribute('aria-pressed',String(expanded));
    model.disabled=expanded;
    layout();
  };
  root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>pick(index+Number(b.dataset.step)));
  $('#bench-past').onclick=e=>{
    const past=$('#past-frames');
    past.hidden=!past.hidden;
    e.currentTarget.setAttribute('aria-expanded',String(!past.hidden));
    if(!past.hidden)past.querySelector('img').src='comparisons/'+clip.id+'-past.jpg';
  };
  $('#bench-info').onclick=e=>{
    const info=$('#bench-explain');
    info.hidden=!info.hidden;e.currentTarget.setAttribute('aria-expanded',String(!info.hidden));
  };
  seek.oninput=()=>{
    scrubbing=true;video.pause();display(+seek.value);
    video.currentTime=(selectedFrame+.2)/clip.rate;
  };
  seek.onchange=()=>{scrubbing=false;resume()};
  play.onclick=()=>{
    manualPause=!video.paused;
    if(manualPause)video.pause();else resume();
  };
  video.onplaying=()=>{
    if(!shown||manualPause||document.hidden){video.pause();return}
    window.dispatchEvent(new CustomEvent('sm-play',{detail:'benchmark'}));
    cancelAnimationFrame(raf);showState();tick();
  };
  video.onpause=()=>{cancelAnimationFrame(raf);showState();draw()};
  video.onloadeddata=video.onseeked=draw;
  motion.addEventListener('change',()=>{manualPause=motion.matches;if(manualPause)video.pause();else resume()});
  observePanel(grid,(active,fromButton)=>{
    shown=active;
    if(!active)video.pause();else if(!fromButton)resume();
  });
  setDataset(datasets[0]);showState();
})();
