'use strict';
(() => {
  const scope=document.getElementById('projects-scope');
  const grid=document.getElementById('projects-data');
  const statuses={maintained:'In use · maintained',verifying:'Verification in progress',in_progress:'Implementation in progress',planned:'Planned'};
  const sources={planning:'Repository planning records',workstream:'Active workstream records',repo:'Repository and release evidence',candidate:'Candidate branch and verification evidence'};
  const keys=(obj,names)=>obj && typeof obj==='object' && Object.keys(obj).length===names.length && names.every(k=>Object.hasOwn(obj,k));
  const short=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max;
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
  function valid(data){
    return keys(data,['schema_version','as_of','projects']) && data.schema_version===2 &&
      typeof data.as_of==='string' && /^\d{4}-\d{2}-\d{2}$/.test(data.as_of) && Number.isFinite(Date.parse(data.as_of)) &&
      Array.isArray(data.projects) && data.projects.length<=150 &&
      new Set(data.projects.map(p=>p?.repo?.toLowerCase?.())).size===data.projects.length &&
      data.projects.every(p=>keys(p,['repo','name','status','baseline','current','basis']) &&
        typeof p.repo==='string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(p.repo) &&
        short(p.name,100) && Object.hasOwn(statuses,p.status) && Object.hasOwn(sources,p.basis) &&
        short(p.baseline,250) && short(p.current,350));
  }
  function section(label,text){
    const wrapper=el('div',null,'status-section');
    wrapper.append(el('strong',label),el('p',text));return wrapper;
  }
  function draw(data){
    scope.textContent='As of '+new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(data.as_of+'T12:00:00Z'))+
      ' • '+data.projects.length+' tracked repositories. Established software and current work are shown separately.';
    grid.replaceChildren();
    for(const p of data.projects){
      const card=el('article',null,'card project-card');
      card.append(el('span',statuses[p.status],'phase'),el('h3',p.name),section('Established',p.baseline),
        section('Current focus',p.current),el('span','Based on: '+sources[p.basis],'status-basis'));
      grid.append(card);
    }
    if(!data.projects.length)grid.append(el('p','No repository status has been published yet.','muted'));
  }
  return fetch('./projects.json',{credentials:'omit',cache:'no-cache',redirect:'error'})
    .then(r=>{if(!r.ok)throw Error('unavailable');return r.json();})
    .then(d=>{if(!valid(d))throw Error('invalid');draw(d);})
    .catch(()=>{scope.textContent='Repository status is unavailable.';grid.replaceChildren();});
})();
