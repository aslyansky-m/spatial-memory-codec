// Exact coordinates of Figure 5 in figures/archive_retrieval_scaling.tikz.
// OOM markers are placed at the previous dense result's height. They are not measurements.
(() => {
 'use strict';
 const root = document.querySelector('.sm-scale');
 if(!root)return;
 const data = [{"ours":[[0.0112,17.34],[0.0212,17.349],[0.0412,17.348],[0.0712,17.338],[0.1312,17.343],[0.2512,17.333],[0.5112,17.325],[1.0112,17.354],[1.5112,17.336]],"inkd":[[0.0112,9.674],[0.0212,9.52],[0.0412,9.514],[0.0712,9.586],[0.1312,9.626],[0.2512,9.597],[0.5112,9.561]],"tea":[[0.0112,13.376],[0.0117,13.861],[0.0121,13.813],[0.0131,13.782],[0.0149,13.697],[0.0186,13.638]],"rosd":[[0.0112,11.219],[0.0117,9.694],[0.0121,9.652],[0.0131,9.454],[0.0149,9.48],[0.0186,9.472]],"oom":[[1.0112,9.561]]},{"ours":[[0.0112,18.35],[0.0693,18.4],[0.5916,18.6],[1.6446,19.0]],"inkd":[[0.0112,317.3],[0.0693,1293.9],[0.5916,9151.0]],"oom":[[1.6446,9151.0]]},{"onec":[[0.0112,0.853],[0.0115,0.87],[0.0117,0.888],[0.0119,0.905],[0.0122,0.923],[0.0126,0.958],[0.0131,0.993],[0.014,1.063],[0.015,1.134],[0.0168,1.274],[0.0187,1.415],[0.0224,1.696],[0.0261,1.978],[0.0335,2.54],[0.041,3.103],[0.0693,5.247],[0.1273,9.642],[0.2434,18.431],[0.4756,36.009],[0.5916,44.798],[0.9398,71.165],[1.6446,124.532]],"ours":[[0.0112,0.142],[0.0115,0.145],[0.0117,0.148],[0.0119,0.151],[0.0122,0.154],[0.0126,0.16],[0.0131,0.166],[0.014,0.177],[0.015,0.189],[0.0168,0.212],[0.0187,0.236],[0.0224,0.283],[0.0261,0.33],[0.0335,0.423],[0.041,0.517],[0.0693,0.875],[0.1273,1.607],[0.2434,3.072],[0.4756,6.001],[0.5916,7.466],[0.9398,11.861],[1.6446,20.755]]}];
 const axes = [
   {unit:'dB', precision:3, range:[8,18.6], ticks:[8,10,12,14,16,18], log:false},
   {unit:'ms', precision:2, range:[10,20000], ticks:[10,30,100,300,1000,3000,10000], log:true},
   {unit:'GiB', precision:3, range:[.08,200], ticks:[.1,1,10,100], log:true}
 ];
 const lines = {
   ours:['var(--sparse)','Sparse'],
   inkd:['var(--dense)','Dense'],
   tea:['var(--plain)','1-to-1 sparse'],
   rosd:['var(--plain-dense)','1-to-1 dense'],
   onec:['var(--plain)','1-to-1']
 };
 const left=38, right=323, top=13, bottom=172;
 const scale = (v,lo,hi,log) => log ? Math.log(v/lo)/Math.log(hi/lo) : (v-lo)/(hi-lo);
 const x = t => left+(right-left)*scale(t,.009,2.2,true);
 const fmt = (v,n) => Number(v.toFixed(n)).toString();
 const chartNodes = [...root.querySelectorAll('.sm-scale-plots svg')];
 const plots = data.map((series,i)=>{
   const svg=chartNodes[i], axis=axes[i];
   const y=v=>bottom-(bottom-top)*scale(v,...axis.range,axis.log);
   const points=series.ours;
   const make=(tag,attr,label)=>{
     const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
     Object.entries(attr).forEach(([a,b])=>el.setAttribute(a,b));
     if(label!=null)el.textContent=label;
     svg.append(el);
     return el;
   };
   for(const n of axis.ticks){
     make('line',{x1:left,x2:right,y1:y(n),y2:y(n),stroke:'#e4e7ec'});
     make('text',{x:left-8,y:y(n)+4,'text-anchor':'end'},n>=1000?n/1000+'k':n);
   }
   for(const n of [.01,.1,1]){
     make('line',{x1:x(n),x2:x(n),y1:top,y2:bottom,stroke:'#eef0f4'});
     make('text',{x:x(n),y:bottom+21,'text-anchor':'middle'},n);
   }
   const cursor=make('line',{y1:top,y2:bottom,stroke:'#92a7ee','stroke-dasharray':'3 3'});
   for(const [id,path] of Object.entries(series)){
     if(id==='oom'){
       const [time,v]=path[0], cx=x(time), cy=y(v);
       make('path',{d:'M'+(cx-4)+' '+(cy-4)+'l8 8m-8 0l8-8',fill:'none',stroke:'var(--dense)','stroke-width':2});
       make('text',{x:cx-7,y:cy-7,'text-anchor':'end',class:'sm-scale-oom'},'OOM');
       continue;
     }
     const [color,label]=lines[id], dense=id==='inkd'||id==='rosd';
     make('polyline',{points:path.map(([t,v])=>x(t)+','+y(v)).join(' '),fill:'none',stroke:color,
       'stroke-width':id==='ours'?2.7:2,'stroke-dasharray':dense?'5 4':'none','stroke-linejoin':'round'});
     for(const [t,val] of path){
       const attrs={fill:dense?'white':color,stroke:dense?color:'white','stroke-width':dense?1.45:.85};
       const el=dense ? make('rect',{x:x(t)-2.6,y:y(val)-2.6,width:5.2,height:5.2,...attrs}):
         make('circle',{cx:x(t),cy:y(val),r:i===2?2.1:3.2,...attrs});
       const title=document.createElementNS('http://www.w3.org/2000/svg','title');
       title.textContent=label+' · '+t+' h · '+val+' '+axis.unit;
       el.append(title);
     }
   }
   if(i===2){
     make('text',{x:x(.012),y:y(13),class:'sm-scale-label',style:'fill:var(--plain)'},'1-to-1');
     make('text',{x:x(1.74),y:y(1.1),class:'sm-scale-label',style:'fill:var(--sparse)','text-anchor':'end'},'Our codec');
   }
   const dot=make('circle',{r:5,fill:'var(--sparse)',stroke:'#fff','stroke-width':1.5});
   const out=svg.previousElementSibling;
   const key=document.createElement('b'), description=document.createTextNode('');
   out.append(key,description);
   svg.setAttribute('aria-valuemin',0);
   svg.setAttribute('aria-valuemax',points.length-1);
   let selected=-1;
   function update(px){
     const index=points.reduce((a,[t],b)=>Math.abs(x(t)-px)<Math.abs(x(points[a][0])-px)?b:a,0);
     if(index===selected)return;
     selected=index;
     const [t,v]=points[index];
     cursor.setAttribute('x1',x(t));cursor.setAttribute('x2',x(t));
     dot.setAttribute('cx',x(t));dot.setAttribute('cy',y(v));
     key.textContent=fmt(v,axis.precision)+' '+axis.unit;
     description.nodeValue=' at '+t+' h';
     let alt=t+' hours. Our codec '+key.textContent+'.';
     const reference=series.inkd||series.onec;
     const match=reference.find(([d])=>d===t);
     if(match)alt+=' '+(i===2?'1-to-1':'Dense')+' '+match[1]+' '+axis.unit+'.';
     if(series.oom&&t>=series.oom[0][0])alt+=' Dense read ran out of memory at '+series.oom[0][0]+' hours.';
     svg.setAttribute('aria-valuenow',index);
     svg.setAttribute('aria-valuetext',alt);
   }
   function point(e){
     if(e.pointerType==='touch'&&e.type==='pointermove'&&!e.buttons)return;
     const rect=svg.getBoundingClientRect();
     inspect((e.clientX-rect.left)*340/rect.width);
   }
   svg.addEventListener('pointerdown',point);
   svg.addEventListener('pointermove',point);
   svg.addEventListener('keydown',e=>{
     const last=points.length-1;
     const to={Home:0,End:last,ArrowLeft:selected-1,ArrowDown:selected-1,ArrowRight:selected+1,ArrowUp:selected+1}[e.key];
     if(to===undefined)return;
     e.preventDefault();
     inspect(x(points[Math.max(0,Math.min(last,to))][0]));
   });
   return update;
 });
 function inspect(px){for(const update of plots)update(px);}
 inspect(right);
})();
