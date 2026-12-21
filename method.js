/* Animated method figure: the paper's Figure 2 (paper-overleaf/figures/memory_architecture.tikz)
   redrawn as live SVG in the same coordinates, palette and notation, then animated:
   A  chunks arrive, the encoder emits four candidate entries, the allocation head picks L_c,
      the kept prefix is committed;  B  the archive grows, one landmark per entry;
   C  a query scores every landmark at once, opens the top-K entries, the context decoder reads
      only those, and r_t feeds reconstruction.
   Values (L_c, curves, scores, picks) are illustrative. Previous versions: qa/schematic-diagram/. */
(()=>{
 'use strict';
 const svg=document.getElementById('mf-diagram');if(!svg)return;
 const NS='http://www.w3.org/2000/svg',reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,clamp=t=>Math.max(0,Math.min(1,t)),lerp=(a,b,t)=>a+(b-a)*t;
 const span=(t,a,b)=>ease(clamp((t-a)/(b-a)));

 /* ---------- coordinates: TikZ cm, y up; canvas (0,1.40)–(16.6,9.0) ---------- */
 const U=28.3465,X=x=>x*U,Y=y=>(9.0-y)*U;
 svg.setAttribute('viewBox',`0 0 ${16.6*U} ${7.6*U}`);
 const C={ink:'#1A1A1A',g2:'#555555',g3:'#A3A3A3',g4:'#D9D9D9',mem:'#D08F1E',memd:'#926415',meml:'#F1DDBC',memt:'#E5C183',
  enc:'#1F9A86',encl:'#CEE9E4',encf:'#BCE1DB',encd:'#197B6B',enct:'#A5D7CF',acc:'#0072B2',accl:'#E6F1F7',accp:'#99C7E0',
  gen:'#CC79A7',genl:'#F8ECF3',genf:'#F0D7E5',gend:'#A36186',los:'#D2463C'};

 const mk=(tag,a={},p=svg)=>{const e=document.createElementNS(NS,tag);for(const k in a)if(a[k]!=null)e.setAttribute(k,a[k]);p.appendChild(e);return e;};
 const g=(p=svg,a={})=>mk('g',a,p);
 const rect=(p,x0,y0,x1,y1,a={})=>mk('rect',{x:X(Math.min(x0,x1)),y:Y(Math.max(y0,y1)),width:Math.abs(x1-x0)*U,height:Math.abs(y1-y0)*U,...a},p);
 const pts=l=>l.map(([x,y])=>`${X(x).toFixed(2)},${Y(y).toFixed(2)}`).join(' ');
 const line=(p,l,a={})=>mk('polyline',{points:pts(l),fill:'none',...a},p);
 const poly=(p,l,a={})=>mk('polygon',{points:pts(l),...a},p);
 const defs=mk('defs');
 const marker=(id,col)=>{const m=mk('marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse',markerUnits:'userSpaceOnUse'},defs);mk('path',{d:'M0 0L10 5L0 10z',fill:col},m);m.setAttribute('markerWidth',5.5);m.setAttribute('markerHeight',5.5);};
 Object.entries({ink:C.ink,memd:C.memd,acc:C.acc,gen:C.gen,los:C.los,enc:C.encd,g3:C.g3}).forEach(([k,v])=>marker('mfa-'+k,v));
 const arrow=(p,l,col='ink',w=.75,a={})=>line(p,l,{stroke:col==='ink'?'#333':C[col==='g3'?'g3':col==='enc'?'encd':col],'stroke-width':w,'marker-end':`url(#mfa-${col})`,'stroke-linejoin':'round',...a});

 // Mini TeX for labels: _{..}/^{..} sub/superscripts, $..$ toggles italic math (Times).
 function tex(p,x,y,s,{size=7,anchor='start',weight,fill=C.ink,rotate,serif}={}){
  const t=mk('text',{x:X(x),y:Y(y),'font-size':size,'text-anchor':anchor,'dominant-baseline':'central',fill,'font-weight':weight,
   transform:rotate?`rotate(${rotate} ${X(x)} ${Y(y)})`:null,class:serif?'mfd-math':null},p);
  let math=!!serif,shift=0;const push=(str,sh)=>{if(!str)return;const sp=mk('tspan',{},t);sp.textContent=str;
   if(math)sp.setAttribute('class','mfd-math');if(sh!==shift){sp.setAttribute('dy',(sh-shift)*size);shift=sh;}if(sh)sp.setAttribute('font-size',size*.72);};
  let i=0,buf='';
  while(i<s.length){const ch=s[i];
   if(ch==='$'){push(buf,0);buf='';math=!math;i++;continue;}
   if((ch==='_'||ch==='^')&&s[i+1]==='{'){push(buf,0);buf='';const j=s.indexOf('}',i);push(s.slice(i+2,j),ch==='_'?.3:-.38);i=j+1;continue;}
   buf+=ch;i++;}
  push(buf,0);if(shift){const z=mk('tspan',{dy:-shift*size},t);z.textContent='​';}
  return t;
 }
 const badge=(p,x,y,s,anchor='start',fill=C.memd)=>{const gg=g(p);const w=.12+s.replace(/[${}_^]/g,'').length*.11;
  const x0=anchor==='end'?x-w:anchor==='middle'?x-w/2:x;rect(gg,x0,y-.12,x0+w,y+.12,{rx:1.5,fill});tex(gg,x0+w/2,y,s,{size:6.5,anchor:'middle',fill:'#fff',weight:600});return gg;};

 // Glyphs (sizes from the TikZ macros)
 function page(p,x,y,kind='R',scale=1){ // retained R, selected S, dropped D
  const gg=g(p),w=.46*scale,h=.30*scale;
  if(kind==='D'){rect(gg,x,y,x+w,y+h,{fill:'#fff',stroke:C.g3,'stroke-width':.45,'stroke-dasharray':'1.4 1'});return gg;}
  const [f,s]=kind==='S'?[C.accp,C.acc]:[C.meml,C.memd];
  rect(gg,x,y,x+w,y+h,{fill:f,stroke:s,'stroke-width':.6,class:'mfd-pg'});
  for(const xx of [.25,.5,.75])line(gg,[[x+w*xx,y],[x+w*xx,y+h]],{stroke:s,'stroke-opacity':.35,'stroke-width':.35});
  line(gg,[[x,y+h/2],[x+w,y+h/2]],{stroke:s,'stroke-opacity':.35,'stroke-width':.35});return gg;}
 function setPage(gg,kind){ // restyle a page glyph in place
  const r=gg.firstChild,ls=[...gg.querySelectorAll('polyline')];
  if(kind==='D'){r.setAttribute('fill','#fff');r.setAttribute('stroke',C.g3);r.setAttribute('stroke-dasharray','1.4 1');ls.forEach(l=>l.style.display='none');return;}
  const [f,s]=kind==='S'?[C.accp,C.acc]:[C.meml,C.memd];r.setAttribute('fill',f);r.setAttribute('stroke',s);r.removeAttribute('stroke-dasharray');
  ls.forEach(l=>{l.style.display='';l.setAttribute('stroke',s);});}
 function reg(p,x,y){const gg=g(p);rect(gg,x,y,x+.27,y+.18,{fill:C.meml,stroke:C.memd,'stroke-width':.5});
  for(const xx of [.0675,.135,.2025])line(gg,[[x+xx,y],[x+xx,y+.18]],{stroke:C.memd,'stroke-opacity':.35,'stroke-width':.3});return gg;}
 function frames(p,x,y,n,[f,s]){const gg=g(p);for(let i=n-1;i>=0;i--){const o=i*.07;
  rect(gg,x+o,y+o,x+o+.62,y+o+.42,{fill:f,stroke:s,'stroke-width':.55});
  mk('path',{d:`M${X(x+o+.06)} ${Y(y+o+.16)}C${X(x+o+.22)} ${Y(y+o+.34)} ${X(x+o+.40)} ${Y(y+o+.12)} ${X(x+o+.56)} ${Y(y+o+.28)}`,fill:'none',stroke:s,'stroke-width':.5},gg);}return gg;}
 const diamond=(p,x,y,r=.10,fill=C.mem)=>poly(p,[[x,y+r],[x+r,y],[x,y-r],[x-r,y]],{fill,stroke:C.memd,'stroke-width':.4});
 const lmFill=w=>{const k=clamp(.2+w*1.8);return `rgb(${Math.round(255+(208-255)*k)},${Math.round(255+(143-255)*k)},${Math.round(255+(30-255)*k)})`;};
 const panel=(x0,y0,x1,y1,tag,title,ty)=>{const gg=g(svg,{class:'mfd-panel'});rect(gg,x0,y0,x1,y1,{rx:3,fill:'#fff',stroke:C.ink,'stroke-width':.8});
  rect(gg,x0+.17,ty-.165,x0+.50,ty+.165,{rx:.8,fill:C.ink});tex(gg,x0+.335,ty,tag,{size:7,anchor:'middle',fill:'#fff',weight:700});
  tex(gg,x0+.62,ty,title,{size:8.5,weight:600});return gg;};
 const dashed=(p,x0,y0,x1,y1)=>rect(p,x0,y0,x1,y1,{rx:3,fill:'none',stroke:C.ink,'stroke-width':.5,'stroke-dasharray':'2 1.4'});

 /* ---------- legend ---------- */
 const L=g();
 page(L,.20,8.60);tex(L,.74,8.75,'retained entry');page(L,3.20,8.60,'D');tex(L,3.74,8.75,'dropped entry');
 rect(L,.21,8.31,.39,8.49,{fill:C.memt,stroke:C.memd,'stroke-width':.3});tex(L,.47,8.40,'register token');
 rect(L,2.35,8.31,2.53,8.49,{fill:C.enct,stroke:C.encd,'stroke-width':.3});tex(L,2.61,8.40,'frame token');
 diamond(L,8.60,8.75);tex(L,8.80,8.75,'landmark (summary, pose, time)');
 page(L,13.10,8.60,'S');tex(L,13.64,8.75,'entry opened by the read');
 badge(L,8.53,8.40,'PT');tex(L,9.05,8.40,'post-training stage');

 /* ---------- A · Write ---------- */
 const A=panel(.15,1.55,8.00,8.20,'A','Write: chunks of frames are adaptively compressed',7.92);
 tex(A,.30,7.60,'$o_{c}=(F_{c},𝒫_{c},τ_{c})$',{size:6.5,fill:C.g2});tex(A,3.35,7.60,'$R_{c}$',{size:6.5,anchor:'end',fill:C.g2});
 tex(A,5.96,7.60,'entries $R_{c,p}$',{size:6.5,anchor:'middle',fill:C.g2});badge(A,7.33,7.60,'$L_{c}$');
 const ROWY=[7.15,6.50,5.85,5.20],ROWN=['F_{c−3}','F_{c−2}','F_{c−1}','F_{c}'];
 ROWY.forEach((y,k)=>{tex(A,.28,y,`$${ROWN[k]}$`,{size:k===3?7:6.5,fill:k===3?C.ink:C.g2,weight:k===3?700:null});
  arrow(A,[[k===3?3.30:3.19,y],[3.51,y]]);arrow(A,[[4.40,y],[4.75,y]]);});
 dashed(A,.22,4.80,3.42,5.62);dashed(A,4.55,2.58,7.56,5.48);
 const encG=g(A,{class:'mfd-enc'});
 poly(encG,[[3.53,4.80],[3.53,7.52],[4.38,7.26],[4.38,5.06]],{fill:C.encl,stroke:C.encd,'stroke-width':.7,'stroke-linejoin':'round'});
 tex(encG,3.85,6.16,'geometry encoder',{size:6.5,anchor:'middle',fill:'#0f5b4f',weight:600,rotate:-90});
 tex(encG,4.07,6.16,'VGGT-Ω',{size:5.5,anchor:'middle',fill:'#13695b',rotate:-90});
 // attention mask (scope shift (1.55,1.98), scale 1.22)
 const M=(x,y)=>[1.55+1.22*x,1.98+1.22*y],mr=(p,a,b,c,d,at)=>rect(p,...M(a,b),...M(c,d),at);
 const mask=g(A,{class:'mfd-mask'});
 mr(mask,0,0,1.92,1.92,{fill:'#fff',stroke:C.g4,'stroke-width':.3});
 [[0,1.47,.45,1.92],[0,1.32,.60,1.47],[0,.72,1.20,1.32],[.60,0,1.20,.68]].forEach(r=>mr(mask,...r,{fill:C.memt}));
 [[1.24,.72,1.92,1.32],[1.24,0,1.92,.68]].forEach(r=>mr(mask,...r,{fill:C.enct}));
 for(let k=1;k<8;k++){line(mask,[M(k*.15,0),M(k*.15,1.92)],{stroke:'#fff','stroke-width':.25});line(mask,[M(0,.72+k*.15),M(1.92,.72+k*.15)],{stroke:'#fff','stroke-width':.25});
  line(mask,[M(1.24+k*.085,0),M(1.24+k*.085,1.92)],{stroke:'#fff','stroke-width':.25});line(mask,[M(0,k*.085),M(1.92,k*.085)],{stroke:'#fff','stroke-width':.25});}
 [[[.45,.72],[.45,1.92]],[[.60,0],[.60,1.92]],[[0,1.47],[1.22,1.47]],[[0,1.32],[1.92,1.32]]].forEach(l=>line(mask,l.map(p=>M(...p)),{stroke:C.ink,'stroke-width':.4}));
 [[[1.22,0],[1.22,1.92]],[[0,.70],[1.92,.70]]].forEach(l=>line(mask,l.map(p=>M(...p)),{stroke:C.ink,'stroke-width':.7}));
 mr(mask,0,0,1.92,1.92,{fill:'none',stroke:C.ink,'stroke-width':.6});
 for(let k=0;k<8;k++){mr(mask,-.17,.735+k*.15,-.05,.855+k*.15,{fill:C.memt,stroke:C.memd,'stroke-width':.25});mr(mask,.015+k*.15,1.96,.135+k*.15,2.08,{fill:C.memt,stroke:C.memd,'stroke-width':.25});
  mr(mask,-.145,.01+k*.085,-.075,.08+k*.085,{fill:C.enct,stroke:C.encd,'stroke-width':.2});mr(mask,1.248+k*.085,1.985,1.318+k*.085,2.055,{fill:C.enct,stroke:C.encd,'stroke-width':.2});}
 [['R^{keep}_{c−3}',1.80],['R^{keep}_{c−2}',1.37],['R_{c}',1.02],['F_{c}',.34]].forEach(([s,y])=>tex(mask,...M(-.98,y),`$${s}$`,{size:5.5}));
 tex(mask,...M(.96,-.13),'encoder attention mask $𝒜$',{size:5.5,anchor:'middle',weight:600});
 arrow(mask,[M(-.31,1.90),M(-.31,.02)],'g3',.4);tex(mask,...M(-.31,.96),'$Q$',{size:5.5,anchor:'middle',fill:C.g2});
 arrow(mask,[M(.02,2.22),M(1.78,2.22)],'g3',.4);tex(mask,...M(.90,2.30),'$K$',{size:5.5,anchor:'middle',fill:C.g2});
 mk('path',{d:`M${X(3.91)} ${Y(4.12)}C${X(4.20)} ${Y(4.12)} ${X(4.27)} ${Y(4.50)} ${X(4.27)} ${Y(4.93)}`,fill:'none',stroke:C.encd,'stroke-width':.9,'marker-end':'url(#mfa-enc)'},A);
 // allocation head
 arrow(A,[[5.96,4.90],[5.96,4.53]]);
 const head=g(A,{class:'mfd-head'});
 rect(head,4.63,2.66,7.48,4.51,{rx:2.5,fill:'#fff',stroke:C.memd,'stroke-width':.8});
 tex(head,4.75,4.30,'allocation head',{size:7,fill:C.memd,weight:600});badge(head,7.36,4.30,'PT','end');
 line(head,[[4.63,4.09],[7.48,4.09]],{stroke:C.memd,'stroke-width':.5});
 const tolerance=.53;
 const CH=(x,y)=>[5.11+x,3.05+y];
 line(head,[CH(0,.88),CH(0,0),CH(2.08,0)],{stroke:C.ink,'stroke-width':.5});
 tex(head,...CH(.10,.93),'predicted loss',{size:5.5,fill:C.g2});
 [0,1,2,3,4].forEach(p=>tex(head,...CH(.15+p*.41,-.12),String(p),{size:6.5,anchor:'middle',fill:C.g2}));
 line(head,[CH(0,tolerance),CH(2.08,tolerance)],{stroke:C.ink,'stroke-width':.5,'stroke-dasharray':'1.6 1.2'});tex(head,...CH(2.06,.60),'ε',{size:5.5,anchor:'end'});
 const curveLine=line(head,[],{stroke:C.memd,'stroke-width':.8,'stroke-linejoin':'round'});
 const curveDots=[0,1,2,3,4].map(()=>mk('circle',{r:.7,fill:C.memd},head));
 const pickRing=mk('circle',{r:2.6,fill:'none',stroke:C.memd,'stroke-width':.8,opacity:0},head);
 const lcBadge=g(head);
 arrow(A,[[5.96,2.64],[5.96,2.26]]);
 const outPages=[0,1,2,3].map(p=>page(A,4.83+p*.60,1.90,'R'));

 /* ---------- B · Store, C · Read panels ---------- */
 const B=panel(8.50,6.25,16.45,8.20,'B','Store: growing archive of entries',7.92);
 const Cp=panel(8.50,1.55,16.45,6.10,'C','Read: sparse landmark attention',5.88);
 const R=.40,AX=i=>9.80+R+i*.70;           // archive slot x (newest on the left)
 tex(B,9.58+R,7.32,'$R_{c,p}$',{size:6.5,anchor:'end'});tex(B,9.58+R,6.50,'$ℓ_{c,p}$',{size:6.5,anchor:'end'});
 tex(B,14.06+R,7.05,'⋯',{size:7,anchor:'middle',fill:C.g2});arrow(B,[[14.28+R,7.05],[14.56+R,7.05]],'ink',.6);
 const braceG=g(B),archG=g(B);
 const SLOTS=6;
 const slots=Array.from({length:SLOTS+3},(_,i)=>{const gg=g(archG);const pg=page(gg,0,6.90,'R');
  const stem=line(gg,[[.23,6.88],[.23,6.65]],{stroke:C.g4,'stroke-width':.3});const lm=diamond(gg,.23,6.50,.13);gg.style.opacity=0;return {gg,pg,lm};});
 // read machinery
 const qG=g(Cp,{class:'mfd-q'});
 rect(qG,8.55+R,4.80,9.45+R,5.42,{rx:1.5,fill:C.acc});
 tex(qG,9.0+R,5.21,'query $q_{t}$',{size:7,anchor:'middle',fill:'#fff',weight:600});tex(qG,9.0+R,4.97,'$(𝒫_{t},τ_{t})$',{size:5.5,anchor:'middle',fill:'#fff'});
 arrow(Cp,[[9.45+R,5.11],[9.83+R,5.11]],'acc',.95);
 const selBox=g(Cp,{class:'mfd-sel'});
 rect(selBox,9.85+R,4.80,13.95+R,5.42,{rx:2,fill:C.accl,stroke:C.acc,'stroke-width':.7});
 tex(selBox,11.90+R,5.23,'landmark scoring + entry selection',{size:7,anchor:'middle',weight:600});
 tex(selBox,11.90+R,4.97,'relevance scores + top-$K$ + softmax',{size:6.5,anchor:'middle',fill:C.g2});
 const mux=Array.from({length:SLOTS},(_,i)=>line(Cp,[[AX(i)+.23,6.37],[AX(i)+.23,5.44]],{stroke:C.g3,'stroke-width':.4}));
 const sbLabel=tex(Cp,13.65+R,5.62,'scores $s_{b}$',{size:6.5,fill:C.memd});
 const piL=[10.70,11.30,11.90].map(x=>line(Cp,[[x+R,4.80],[x+R,4.16]],{stroke:C.acc,'stroke-width':.9}));
 const piLabel=tex(Cp,12.00+R,4.60,'mixture weights $π_{b}$',{size:6.5,fill:C.acc});
 const opened=[10.47,11.07,11.67].map(x=>{const gg=g(Cp);page(gg,x+R,3.75,'S');const d=diamond(gg,x+R+.46,4.05,.09);
  arrow(gg,[[x+R+.23,3.73],[x+R+.23,3.33]],'acc',.7);return {gg,d};});
 const bS=tex(Cp,10.38+R,3.90,'$b∈S$',{size:6.5,anchor:'end',fill:C.acc});
 const decG=g(Cp,{class:'mfd-dec'});
 rect(decG,10.35+R,2.69,12.25+R,3.31,{rx:2,fill:C.accl,stroke:C.acc,'stroke-width':.7});
 tex(decG,11.30+R,3.10,'context decoder',{size:7,anchor:'middle',weight:600});tex(decG,11.30+R,2.86,'over $K$ entries',{size:6.5,anchor:'middle',fill:C.g2});
 const qPath=line(Cp,[[9.0+R,4.80],[9.0+R,3.0],[10.33+R,3.0]],{stroke:C.acc,'stroke-width':.95,'marker-end':'url(#mfa-acc)'});
 arrow(Cp,[[11.30+R,2.69],[11.30+R,2.32]],'acc',.95);
 const rt=g(Cp);rect(rt,10.70+R,1.97,11.90+R,2.29,{fill:'#fff',stroke:C.gen,'stroke-width':.6});
 const rtCells=[];[35,70,50,85,40,65,90,45,60].forEach((sh,i)=>[0,15,-10].forEach((d,j)=>{const v=(sh+d)/100;
  rtCells.push(rect(rt,10.74+R+i*.125,2.00+j*.09,10.845+R+i*.125,2.07+j*.09,{fill:`rgb(${Math.round(255+(204-255)*v)},${Math.round(255+(121-255)*v)},${Math.round(255+(167-255)*v)})`}));}));
 tex(Cp,10.63+R,2.13,'$r_{t}$',{size:6.5,anchor:'end',fill:C.gen});
 const rPath=line(Cp,[[11.93+R,2.13],[12.45+R,2.13],[12.45+R,3.68],[12.96+R,3.68]],{stroke:C.gen,'stroke-width':.95,'marker-end':'url(#mfa-gen)'});
 const genG=g(Cp,{class:'mfd-gen'});
 rect(genG,13.0+R,3.205,15.1+R,4.155,{rx:2,fill:C.genl,stroke:C.gen,'stroke-width':.7});
 tex(genG,14.05+R,3.98,'reconstruction',{size:7,anchor:'middle',fill:'#7a2f5b',weight:600});
 tex(genG,14.05+R,3.72,'image head or',{size:6.5,anchor:'middle',fill:C.g2});tex(genG,14.05+R,3.50,'latent head + DiT',{size:6.5,anchor:'middle',fill:C.g2});
 arrow(Cp,[[14.05+R,3.20],[14.05+R,2.82]]);
 const genFrames=frames(Cp,13.64+R,2.10,4,[C.genf,C.gend]);
 tex(Cp,13.57+R,2.42,'$Î_{t}$',{size:6.5,anchor:'end'});
 const lossG=g(Cp);line(lossG,[[14.50+R,2.42],[14.94+R,2.42]],{stroke:C.los,'stroke-width':.75,'stroke-dasharray':'1.8 1.2','marker-end':'url(#mfa-los)'});
 tex(lossG,14.72+R,2.56,'loss',{size:6.5,anchor:'middle',fill:C.los,weight:600});
 frames(Cp,14.98+R,2.10,4,[C.encf,C.encd]);
 tex(Cp,15.32+R,1.95,'held-out future',{size:5.5,anchor:'middle',fill:C.g2});tex(Cp,14.05+R,1.95,'generated',{size:5.5,anchor:'middle',fill:C.g2});
 // commit path (drawn last so it sits above both panels)
 const commit=line(svg,[[7.18,2.05],[8.25,2.05],[8.25,7.05],[9.93+R-.4,7.05]],{stroke:C.memd,'stroke-width':.95,'marker-end':'url(#mfa-memd)'});
 const cl=tex(svg,8.25,4.60,'commit',{size:6.5,anchor:'middle',fill:C.memd,weight:600,rotate:-90});
 cl.setAttribute('paint-order','stroke');cl.setAttribute('stroke','#fff');cl.setAttribute('stroke-width',2.5);

 /* ---------- write rows (animated) ---------- */
 const clip=mk('clipPath',{id:'mfd-rows'},defs);rect(clip,.18,4.70,8.0,7.43);
 const rowsG=g(A,{'clip-path':'url(#mfd-rows)'});
 const mkRow=()=>{const gg=g(rowsG);frames(gg,1.01,-.36,4,[C.encf,C.encd]);const regs=[0,1,2,3].map(i=>reg(gg,1.97+i*.30,-.09));
  const pgs=[0,1,2,3].map(p=>page(gg,4.83+p*.60,-.15,'R'));const b=g(gg);return {gg,regs,pgs,b,L:2};};
 const rowsInit=Array.from({length:5},mkRow);
 const setBadge=(r,s)=>{r.b.replaceChildren();if(s!=null)badge(r.b,7.33,0,String(s));};
 const tokens=[0,1,2].map(()=>mk('circle',{r:1.3,fill:C.mem,opacity:0},A));
 const fly=[0,1,2,3].map(()=>{const gg=page(svg,0,0,'R');gg.style.opacity=0;return gg;});

 /* ---------- state ---------- */
 // Illustrative cumulative loss for retaining 0 through 4 entries.
 // Full retention has zero loss. Test each successive removal against ε.

 const CURVES=[[.42,.25,.14,.06,0],[.75,.42,.25,.12,0],[.82,.66,.38,.14,0],
               [.82,.72,.64,.31,0],[.83,.75,.69,.65,0]];
 const LSEQ=[2,1,3,2,0,4,2,1,3,2].map(i=>CURVES[i]);
 function keep(loss){
  let count=loss.length-1;
  while(count>0 && loss[count-1]<=tolerance)count--;
  return count;
 }
 let rowL=[2,3,1,0],rows=rowsInit,chunkNo=12,cycle=0,committed=false,chosenFor=-1;
 let archive=[{c:11,s:.31},{c:11,s:.05},{c:10,s:.04},{c:9,s:.42},{c:9,s:.02},{c:9,s:.14},{c:8,s:.2},{c:7,s:.1}];
 let picks=[1,3,5],scores=archive.map(a=>a.s),archShift=0;
 const caption={tag:document.getElementById('mfd-step'),text:document.getElementById('mfd-text')};
 const say=(tag,text)=>{if(caption.tag.textContent!==tag)caption.tag.textContent=tag;if(caption.text.textContent!==text)caption.text.textContent=text;};
 function drawCurve(v,u){
  const P=v.map((y,p)=>CH(.15+p*.41,y)),n=u*4,i=Math.floor(n),f=n-i;
  const shown=P.slice(0,i+1);if(i<4)shown.push([lerp(P[i][0],P[i+1][0],f),lerp(P[i][1],P[i+1][1],f)]);
  curveLine.setAttribute('points',pts(u>0?shown:[]));
  curveDots.forEach((d,p)=>{d.setAttribute('cx',X(P[p][0]));d.setAttribute('cy',Y(P[p][1]));d.style.opacity=u*4>=p-.01&&u>0?1:0;});
  return P;
 }
 function drawArchive(selected,lit){
  // braces over visible chunk groups: R_c^keep, R_{c−k}^keep
  braceG.replaceChildren();
  const vis=archive.slice(0,SLOTS);let i=0;
  while(i<vis.length){let j=i;while(j+1<vis.length&&vis[j+1].c===vis[i].c)j++;
   const x0=AX(i)+archShift*.70,x1=AX(j)+.46+archShift*.70;if(x0>9.6+R){
    const k=chunkNo-vis[i].c,cur=k===0,col=cur?C.ink:C.g3;
    mk('path',{d:`M${X(x0)} ${Y(7.27)}q0 -2 2 -2H${(X(x0)+X(x1))/2-2}l2 -2l2 2H${X(x1)-2}q2 0 2 2`,fill:'none',stroke:col,'stroke-width':cur?.5:.4},braceG);
    tex(braceG,(x0+x1)/2,7.53,k===0?'$R^{keep}_{c}$':`$R^{keep}_{c−${k}}$`,{size:5.8,anchor:'middle',fill:cur?C.ink:C.g2,weight:cur?700:null});}
   i=j+1;}
  slots.forEach((s,i)=>{const a=archive[i];
   if(!a||i>=SLOTS+2){s.gg.style.opacity=0;return;}
   const x=AX(i)+archShift*.70;s.gg.setAttribute('transform',`translate(${X(x)} 0)`);
   s.gg.style.opacity=x>14.0+R?0:x<9.75+R?clamp((x-(9.75+R-.7))/.7):1;
   setPage(s.pg,selected&&selected.includes(i)?'S':'R');
   s.lm.setAttribute('fill',lmFill(lit&&scores[i]!=null?scores[i]:a.s));
   s.lm.setAttribute('class',lit?'mfd-lm lit':'mfd-lm');});
 }

 function encode(t){
  // 0–700 rows shift up and chunk c arrives · 700–1300 encode · 1300–1900 four entries ·
  // 1900–2900 allocation head picks L_c · 2900–3300 drop the rest · 3300–4300 commit
  const loss=LSEQ[cycle%LSEQ.length],Lc=keep(loss);
  const shift=span(t,0,700);
  rows.forEach((r,j)=>{ // j=0..3 rows already written (oldest first), j=4 the arriving chunk c
   const yy=j<4?ROWY[j]+.65*shift:ROWY[3];
   const dx=j===4?lerp(-1.2,0,shift):0,op=j===0?1-shift:j===4?shift:1;
   r.gg.setAttribute('transform',`translate(${X(dx)} ${Y(yy)-Y(0)})`);r.gg.style.opacity=op;
   const L=j<4?rowL[j]:Lc;
   if(j<4){r.pgs.forEach((p,k)=>{setPage(p,k<L?'R':'D');p.style.opacity=1;});setBadge(r,L);}
   else{
    r.pgs.forEach((p,k)=>{p.style.opacity=span(t,1300+k*120,1450+k*120);setPage(p,t>2900&&k>=Lc?'D':'R');});
    setBadge(r,t>2900?Lc:null);
    r.regs.forEach(g=>g.style.opacity=lerp(.35,1,span(t,600,800)));
   }
  });
  encG.classList.toggle('on',t>700&&t<1500);
  tokens.forEach((d,i)=>{const u=clamp((t-750-i*120)/450);d.style.opacity=u>0&&u<1?1:0;d.setAttribute('cx',X(lerp(3.1,4.5,u)));d.setAttribute('cy',Y(5.20));});
  // allocation head
  const u=span(t,1900,2700),P=drawCurve(loss,u);head.classList.toggle('on',t>1900&&t<3300);
  pickRing.style.opacity=t>2700&&t<3300?1:0;pickRing.setAttribute('cx',X(P[Lc][0]));pickRing.setAttribute('cy',Y(P[Lc][1]));
  lcBadge.replaceChildren();if(t>2700)badge(lcBadge,...CH(2.08,.78),`$L_{c}$=${Lc}`,'end');
  outPages.forEach((p,k)=>{p.style.opacity=t>2900?1:.25;setPage(p,t>2900&&k>=Lc?'D':'R');});
  // commit: kept pages ride the commit path into the newest end of the archive
  const cu=span(t,3300,4200),len=commit.getTotalLength();
  fly.forEach((f,k)=>{if(k>=Lc||t<3300||t>4200){f.style.opacity=0;return;}
   const pt=commit.getPointAtLength(Math.max(0,cu*len-k*14));f.setAttribute('transform',`translate(${pt.x-X(.23)} ${pt.y-Y(.15)})`);f.style.opacity=1;});
  commit.classList.toggle('on',t>3300&&t<4300);
  if(t>=4200&&!committed){committed=true;
   for(let k=Lc-1;k>=0;k--)archive.unshift({c:chunkNo,s:Math.random()*.4});archive=archive.slice(0,SLOTS+2);archShift=-Lc;}
  archShift=t>=4200?lerp(archShift,0,.18):0;
  drawArchive(null,false);
  Cp.style.opacity=.38;A.style.opacity=1;
  [qG,selBox,decG,genG].forEach(x=>x.classList.remove('on'));
  mux.forEach(m=>{m.setAttribute('stroke',C.g3);m.setAttribute('stroke-width',.4);m.style.opacity=.6;});
  piL.forEach(l=>l.style.opacity=.3);opened.forEach(o=>o.gg.style.opacity=.3);
  say(t<1300?'A · Write':t<3300?'A · Write':'B · Store',
   t<700?'A new chunk of 8 frames, with poses and times, arrives.':t<1300?'The geometry encoder reads the frames and register tokens, attending to recent retained chunks.':
   t<1900?'Its register outputs become four candidate entries.':t<2900?`The writer stays within the loss tolerance ε by keeping ${Lc} ${Lc===1?"entry":"entries"}.`:
   t<3300?(Lc?`The other ${4-Lc} entries are dropped.`:'All four entries are dropped for this chunk.'):Lc?'Each retained entry gets a landmark in the archive.':'Nothing is committed for this chunk.');
 }
 const choose=()=>{const n=Math.min(SLOTS,archive.length),s=archive.slice(0,n).map(()=>Math.random());
  const order=[...s.keys()].sort((a,b)=>s[b]-s[a]);picks=order.slice(0,3).sort((a,b)=>a-b);scores=s.map(v=>v*.45);picks.forEach(i=>scores[i]=.55+s[i]*.4);};
 function decode(t){
  // 0–700 query · 700–1700 score every landmark · 1700–2500 top-K + π_b · 2500–3100 open b∈S ·
  // 3100–3700 context decoder · 3700–4300 r_t → reconstruction · 4300–5000 generated vs future
  if(scores.length!==Math.min(SLOTS,archive.length))chosenFor=-1;
  if(chosenFor!==cycle){chosenFor=cycle;choose();}
  A.style.opacity=.38;Cp.style.opacity=1;archShift=0;
  rows.forEach((r,j)=>{r.gg.style.opacity=j===4?0:1;});
  head.classList.remove('on');encG.classList.remove('on');tokens.forEach(d=>d.style.opacity=0);fly.forEach(f=>f.style.opacity=0);
  qG.classList.toggle('on',t<900);
  const scoring=t>=700,sel=t>=1700;
  mux.forEach((m,i)=>{const picked=sel&&picks.includes(i);
   m.setAttribute('stroke',picked?C.acc:scoring&&!sel?C.mem:C.g3);m.setAttribute('stroke-width',picked?.9:scoring&&!sel?.8:.4);
   m.style.opacity=scoring?(sel&&!picked?.5:1):.6;});
  selBox.classList.toggle('on',t>=700&&t<2500);
  piL.forEach((l,i)=>l.style.opacity=span(t,1800+i*80,2100+i*80));
  opened.forEach((o,i)=>{o.gg.style.opacity=span(t,2500+i*100,2800+i*100);o.d.setAttribute('fill',lmFill(scores[picks[i]]??.3));});
  decG.classList.toggle('on',t>=3100&&t<3800);
  qPath.classList.toggle('on',t>=3100&&t<3800);
  rtCells.forEach((c,i)=>c.style.opacity=span(t,3500+i*12,3700+i*12));
  rPath.classList.toggle('on',t>=3800&&t<4400);genG.classList.toggle('on',t>=3900);
  genFrames.style.opacity=lerp(.25,1,span(t,4300,4600));lossG.style.opacity=lerp(.3,1,span(t,4500,4800));
  drawArchive(sel?picks:null,scoring);
  say(t<3100?'C · Read':'Generate',t<700?'A query brings only the target camera’s pose and time.':t<1700?'Every landmark is scored against the query at once.':
   t<2500?'The reader selects the top K entries and weights them by their scores.':t<3100?'Only the selected entries are opened.':
   t<3700?'The context decoder reads just these K entries.':t<4300?'It outputs target-view features r_t.':'The latent head passes the target-view features to the video diffusion transformer.');
 }
 // One clock drives both the schematic and the three explanations.
 const notes=[...document.querySelectorAll('#method .method-notes>div')];
 const toggle=document.querySelector('#codec-play');
 const viewport=svg.parentElement;
 const stageLength=7000;
 let active=-1,progress=0,playing=!reduced.matches,visible=false,last=0,raf=0;
 function stage(i){
  active=i;
  notes.forEach((note,n)=>{
   note.classList.toggle('current',n===i);
   note.querySelector('button').setAttribute('aria-pressed',String(n===i));
  });
  svg.dataset.stage=String(i);
  viewport.scrollLeft=i===0?0:viewport.scrollWidth;
 }
 function render(){
  const u=progress/stageLength;
  if(active===0)encode(4600*u);
  else decode(active===1?3100*u:3100+1900*u);
  B.style.opacity=active===2?.39:1;
  [genG,genFrames,lossG,rPath].forEach(node=>{if(active!==2)node.style.opacity=.25});
  if(active===2){genG.style.opacity=1;rPath.style.opacity=1;}
  notes[active].style.setProperty('--progress',String(u));
 }
 function advance(){
  if(active===2){
   const retained=keep(LSEQ[cycle%LSEQ.length]);
   rows.push(rows.shift());rowL.shift();rowL.push(retained);
   cycle++;chunkNo++;committed=false;
  }
  stage((active+1)%3);
 }
 function tick(now){
  progress+=last?Math.min(100,now-last):0;last=now;
  if(progress>=stageLength){progress-=stageLength;advance();}
  render();raf=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(raf);last=0;
  toggle.title=playing?'Pause animation':'Play animation';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.querySelector('path').setAttribute('d',playing?'M4 2h3v12H4zM9 2h3v12H9z':'M3 2L14 8 3 14Z');
  if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 notes.forEach((note,i)=>{
  note.addEventListener('click',()=>{
   if(window.getSelection()?.toString())return;
   if(i===0&&active!==0)committed=false;
   stage(i);progress=playing?0:stageLength*[.6,.8,.83][i];render();sync();
  });
 });
 toggle.onclick=()=>{playing=!playing;sync()};
 reduced.addEventListener('change',()=>{playing=!reduced.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(document.querySelector('#method'));
 stage(0);progress=reduced.matches?4200:0;render();sync();
})();
