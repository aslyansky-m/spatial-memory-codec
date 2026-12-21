(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const refresh=()=>window.dispatchEvent(new Event('sm-layout'));
  for(const group of document.querySelectorAll('[data-views]')){
    const tabs=[...group.querySelectorAll('[role=tab]')];
    const panel=button=>document.getElementById(button.getAttribute('aria-controls'));
    function show(selected){
      for(const tab of tabs){
        const active=tab===selected;
        tab.tabIndex=active?0:-1;
        tab.setAttribute('aria-selected',String(active));
        panel(tab).hidden=!active;
      }
      refresh();
    }
    for(const [i,tab] of tabs.entries()){
      tab.onclick=()=>{
        show(tab);
        if(location.protocol!=='file:')history.replaceState(null,'','#'+panel(tab).id);
      };
      tab.onkeydown=e=>{
        const next={Home:0,End:tabs.length-1,ArrowRight:i+1,ArrowLeft:i-1}[e.key];
        if(next===undefined)return;
        e.preventDefault();
        const button=tabs[(next+tabs.length)%tabs.length];
        button.focus();button.click();
      };
    }
    const route=()=>{
      const key=location.hash.slice(1),match=tabs.find(t=>panel(t).id===key);
      if(key===group.id)show(tabs[0]);
      if(match){
        show(match);
        group.closest('section').scrollIntoView({block:'start'});
      }
    };
    show(tabs.find(t=>t.getAttribute('aria-selected')==='true'));
    route();
    window.addEventListener('hashchange',route);
  }
  for(const area of document.querySelectorAll('.research-scroll')){
    const edge=()=>area.toggleAttribute('data-more',area.scrollLeft+area.clientWidth<area.scrollWidth-2);
    const observer=new ResizeObserver(edge);
    observer.observe(area);
    observer.observe(area.querySelector('table'));
    area.addEventListener('scroll',edge,{passive:true});
  }
  const scores=$('#paper-scores'),scope=$('#paper-dataset');
  const legend=$('#benchmark-note'),overview=legend.textContent;
  function updateScores(){
    const i=Number(scope.value);
    for(const row of scores.querySelectorAll('[data-scores]')){
      const values=row.dataset.scores.split(' ')[i].split('/');
      values.forEach((v,j)=>row.cells[j+1].textContent=v.startsWith('.')?'0'+v:v);
    }
    scores.querySelectorAll('tr>*:nth-child(n+4)').forEach(cell=>cell.hidden=!!i);
    scores.querySelectorAll('tr.group th').forEach(cell=>cell.colSpan=i?3:5);
    legend.textContent=i?'PSNR and LPIPS are averaged across clips in the selected dataset. The benchmark scores up to 128 future frames per clip.':overview;
  }
  scope.onchange=updateScores;
  updateScores();
  const toggle=$('#speed-scope'),other=$('#efficiency table tbody:last-of-type');
  function speedList(extended){
    toggle.setAttribute('aria-expanded',String(extended));
    toggle.textContent=extended?'Matched resolution only':'Show all methods';
    other.hidden=$('#speed-footnote').hidden=!extended;
  }
  speedList(false);
  toggle.onclick=()=>speedList(other.hidden);
})();
