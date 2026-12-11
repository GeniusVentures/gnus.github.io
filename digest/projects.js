'use strict';
(() => {
  const scope = document.getElementById('projects-scope');
  const grid = document.getElementById('projects-data');
  const states = {complete:'Complete',verifying:'Verifying',in_progress:'In progress',planned:'Planned'};
  const short = (v,n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
  const keys = (value,names) => value && typeof value === 'object' &&
      Object.keys(value).length === names.length && names.every(n=>Object.hasOwn(value,n));
  const el = (tag,value,className) => {
    const node=document.createElement(tag);
    if(value!=null)node.textContent=value;
    if(className)node.className=className;
    return node;
  };
  function valid(d){
    return keys(d,['schema_version','as_of','projects']) && d.schema_version===1 &&
      typeof d.as_of==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d.as_of) &&
      Number.isFinite(Date.parse(d.as_of)) && Array.isArray(d.projects) && d.projects.length<=150 &&
      new Set(d.projects.map(p=>p?.repo?.toLowerCase?.())).size===d.projects.length &&
      d.projects.every(p=>keys(p,['repo','name','scope','next','milestones']) &&
       typeof p.repo==='string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(p.repo) &&
       short(p.name,100) && short(p.scope,100) && short(p.next,200) &&
       Array.isArray(p.milestones) && p.milestones.length>0 && p.milestones.length<=10 &&
       p.milestones.every(m=>keys(m,['label','state']) && short(m.label,110) && Object.hasOwn(states,m.state)) &&
       new Set(p.milestones.map(m=>m.label)).size===p.milestones.length);
  }
  function draw(d){
    scope.textContent='As of '+new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(d.as_of+'T12:00:00Z'))+
      ' • '+d.projects.length+' tracked repositories. Counts apply to the named milestone scope, not the whole project.';
    grid.replaceChildren();
    for(const p of d.projects){
      const done=p.milestones.filter(m=>m.state==='complete').length;
      const card=el('article',null,'card project-card');
      card.append(el('h3',p.name),el('span',p.scope,'scope-label'),el('span',done+' of '+p.milestones.length+' tracked milestones complete','tally'));
      const meter=el('meter');meter.min=0;meter.max=p.milestones.length;meter.value=done;
      meter.setAttribute('aria-label',p.name+' tracked milestone completion');card.append(meter);
      const list=el('ul',null,'milestones');
      for(const m of p.milestones){const row=el('li');row.append(el('span',m.label),el('span',states[m.state],'milestone-state '+m.state));list.append(row);}
      card.append(list,el('p','Next: '+p.next,'next-step'));grid.append(card);
    }
    if(!d.projects.length)grid.append(el('p','No project milestones have been published yet.','muted'));
  }
  return fetch('./projects.json',{credentials:'omit',cache:'no-cache',redirect:'error'})
    .then(r=>{if(!r.ok)throw Error('unavailable');return r.json();})
    .then(d=>{if(!valid(d))throw Error('invalid data');draw(d);})
    .catch(()=>{scope.textContent='Project milestones are unavailable.';grid.replaceChildren();});
})();
