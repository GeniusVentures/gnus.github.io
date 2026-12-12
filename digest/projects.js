'use strict';
(() => {
  const scope=document.getElementById('projects-scope');
  const grid=document.getElementById('projects-data');
  const statuses={maintained:'In use · maintained',verifying:'Verification in progress',in_progress:'Implementation in progress',planned:'Planned'};
  const sources={planning:'Repository planning records',workstream:'Active workstream records',repo:'Repository and release evidence',candidate:'Candidate branch and verification evidence'};
  const keys=(obj,names)=>obj && typeof obj==='object' && Object.keys(obj).length===names.length && names.every(k=>Object.hasOwn(obj,k));
  const short=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max;
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
  const phaseStates={complete:'Complete',verifying:'Verification pending',in_progress:'In progress',planned:'Planned'};
  function validPhase(p){
    return keys(p,['id','title','state','progress']) && typeof p.id==='string' &&
      /^[a-zA-Z0-9.]{1,16}$/.test(p.id) && short(p.title,100) && Object.hasOwn(phaseStates,p.state) &&
      (p.progress===null || (keys(p.progress,['done','total','unit']) &&
        Number.isSafeInteger(p.progress.done) && Number.isSafeInteger(p.progress.total) &&
        p.progress.done>=0 && p.progress.total>0 && p.progress.done<=p.progress.total &&
        (p.progress.unit==='plans' || p.progress.unit==='checklist items') &&
        (p.state!=='complete' || p.progress.done===p.progress.total) &&
        (p.state!=='planned' || p.progress.done===0)));
  }
  function validRoadmap(r){
    return r===null || (keys(r,['name','current','phases']) && short(r.name,100) &&
      Array.isArray(r.phases) && r.phases.length>0 && r.phases.length<=100 &&
      r.phases.every(validPhase) && new Set(r.phases.map(p=>p.id)).size===r.phases.length &&
      (r.current===null || r.phases.some(p=>p.id===r.current)));
  }
  function valid(data){
    return keys(data,['schema_version','as_of','projects']) && data.schema_version===3 &&
      typeof data.as_of==='string' && /^\d{4}-\d{2}-\d{2}$/.test(data.as_of) && Number.isFinite(Date.parse(data.as_of)) &&
      Array.isArray(data.projects) && data.projects.length<=150 &&
      new Set(data.projects.map(p=>p?.repo?.toLowerCase?.())).size===data.projects.length &&
      data.projects.every(p=>keys(p,['repo','name','status','baseline','current','basis','roadmap']) &&
        typeof p.repo==='string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(p.repo) &&
        short(p.name,100) && Object.hasOwn(statuses,p.status) && Object.hasOwn(sources,p.basis) &&
        short(p.baseline,250) && short(p.current,350) && validRoadmap(p.roadmap));
  }
  function section(label,text){
    const wrapper=el('div',null,'status-section');
    wrapper.append(el('strong',label),el('p',text));return wrapper;
  }
  function roadmap(p){
    const box=el('div',null,'roadmap');
    const r=p.roadmap;
    if(!r){
      box.append(el('p','No phase roadmap shown.','roadmap-meta'));
      return box;
    }
    const heading=el('h4',r.name,'roadmap-title');
    heading.id='roadmap-heading-'+p.repo;
    const list=el('ol',null,'roadmap-list');
    list.id='roadmap-list-'+p.repo;
    list.setAttribute('aria-labelledby',heading.id);
    const cursor=r.phases.findIndex(phase=>phase.id===r.current);
    const start=cursor<0 ? 0 : Math.max(0,cursor-2);
    const end=cursor<0 ? Math.min(5,r.phases.length) : Math.min(cursor+3,r.phases.length);
    const rows=r.phases.map((phase,i)=>{
      const active=i===cursor;
      const row=el('li',null,active?'roadmap-row roadmap-current':'roadmap-row');
      if(active)row.setAttribute('aria-current','step');
      const title=phase.id==='baseline'?phase.title:phase.id+'  '+phase.title;
      row.append(el('div',title,'roadmap-row-title'));
      const meta=el('div',null,'roadmap-meta roadmap-row-meta');
      meta.append(el('span',(active?'Current · ':'')+phaseStates[phase.state]));
      if(phase.progress){
        const {done,total,unit}=phase.progress;
        const pct=Math.floor(100*done/total);
        meta.append(el('span',pct+'% · '+done+'/'+total+' '+unit,'roadmap-percent'));
        const bar=el('progress',null,'roadmap-progress');
        bar.max=total;
        bar.value=done;
        bar.setAttribute('aria-label',phase.title+': '+done+' of '+total+' '+unit+' complete');
        row.append(meta,bar);
      }else{
        if(phase.state!=='complete')meta.append(el('span','No measured %'));
        row.append(meta);
      }
      list.append(row);
      return row;
    });
    const setWindow=(expanded)=>{
      rows.forEach((row,i)=>{row.hidden=!expanded && (i<start || i>=end);});
      list.classList.toggle('roadmap-scroll',expanded);
      list.tabIndex=expanded?0:-1;
      list.scrollTop=expanded&&cursor>=0?rows[cursor].offsetTop:0;
    };
    setWindow(false);
    box.append(heading,list);
    if(end-start<rows.length){
      const btn=el('button','Show full roadmap ('+rows.length+')','roadmap-toggle');
      btn.type='button';
      btn.setAttribute('aria-expanded','false');
      btn.setAttribute('aria-controls',list.id);
      btn.addEventListener('click',()=>{
        const open=btn.getAttribute('aria-expanded')!=='true';
        setWindow(open);
        btn.setAttribute('aria-expanded',String(open));
        btn.textContent=open?'Show fewer phases':'Show full roadmap ('+rows.length+')';
        if(open)list.focus({preventScroll:true});
      });
      box.append(btn);
    }
    return box;
  }
  function draw(data){
    scope.textContent='As of '+new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(data.as_of+'T12:00:00Z'))+
      ' • '+data.projects.length+' tracked repositories. Bars count completed plans or checklist items, not release readiness.';
    grid.replaceChildren();
    for(const p of data.projects){
      const card=el('article',null,'card project-card');
      card.append(el('span',statuses[p.status],'phase'),el('h3',p.name),section('Established',p.baseline),
        section('Current focus',p.current),roadmap(p),el('span','Based on: '+sources[p.basis],'status-basis'));
      grid.append(card);
    }
    if(!data.projects.length)grid.append(el('p','No repository status has been published yet.','muted'));
  }
  return fetch('./projects.json',{credentials:'omit',cache:'no-cache',redirect:'error'})
    .then(r=>{if(!r.ok)throw Error('unavailable');return r.json();})
    .then(d=>{if(!valid(d))throw Error('invalid');draw(d);})
    .catch(()=>{scope.textContent='Repository status is unavailable.';grid.replaceChildren();});
})();
