'use strict';
(() => {
  const scope=document.getElementById('foundation-scope');
  const cards=document.getElementById('foundation-data');
  const allow=['SuperGenius','thirdparty','GeniusSDK','TokenContracts'];
  const sha=v=>typeof v==='string' && /^[0-9a-f]{40}$/.test(v);
  const isDate=v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v));
  const fields=(o,names)=>o && typeof o==='object' && Object.keys(o).length===names.length && names.every(k=>Object.hasOwn(o,k));
  const make=(tag,content,cls)=>{const el=document.createElement(tag);if(content!=null)el.textContent=content;if(cls)el.className=cls;return el;};
  const date=s=>new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(s));
  function validate(data){
    return fields(data,['schema_version','as_of','repositories']) && data.schema_version===1 && isDate(data.as_of) &&
      Array.isArray(data.repositories) && data.repositories.length===allow.length &&
      data.repositories.every((r,i)=>fields(r,['repo','name','branch','revision','committed_at','submodules']) &&
        r.repo===allow[i] && typeof r.name==='string' && r.name.length<=40 && r.branch==='main' && sha(r.revision) &&
        typeof r.committed_at==='string' && Number.isFinite(Date.parse(r.committed_at)) &&
        Array.isArray(r.submodules) && r.submodules.length<=200 &&
        r.submodules.every(p=>fields(p,['path','revision']) && typeof p.path==='string' && p.path.length>0 && p.path.length<=255 && sha(p.revision)) &&
        new Set(r.submodules.map(p=>p.path)).size===r.submodules.length);
  }
  function draw(data){
    const total=data.repositories.reduce((n,r)=>n+r.submodules.length,0);
    scope.textContent='Snapshot checked '+date(data.as_of)+'. '+total+
      ' direct pins on the four main branch snapshots. A pin records the selected revision, not release or deployment readiness.';
    cards.replaceChildren();
    for(const r of data.repositories){
      const section=make('article',null,'card foundation-card');
      const title=make('h3'),a=make('a',r.name);
      const repo='https://github.com/GeniusVentures/'+encodeURIComponent(r.repo);
      a.href=repo;title.append(a);
      const rev=make('a',r.revision.slice(0,8));rev.title=r.revision;
      rev.href=repo+'/tree/'+r.revision;
      const meta=make('p','main snapshot · ','pin-meta');
      meta.append(rev,make('span',' · '+date(r.committed_at)));
      section.append(title,meta);
      const details=make('details'), summary=make('summary',r.submodules.length+' pinned submodules');
      details.append(summary);
      if(r.submodules.length){
        const ul=make('ul',null,'pin-list');
        for(const p of r.submodules){
          const li=make('li'), link=make('a',p.path), code=make('code',p.revision.slice(0,8));
          link.href=repo+'/tree/'+r.revision+'/'+p.path.split('/').map(encodeURIComponent).join('/');
          code.title=p.revision;
          li.append(link,code);ul.append(li);
        }
        details.append(ul);
      } else details.append(make('p','No direct submodules in this snapshot.','muted'));
      section.append(details);cards.append(section);
    }
  }
  return fetch('./foundation.json',{credentials:'omit',cache:'no-cache',redirect:'error'})
    .then(r=>{if(!r.ok)throw Error('unavailable');return r.json();})
    .then(d=>{if(!validate(d))throw Error('invalid');draw(d);})
    .catch(()=>{scope.textContent='Foundation snapshots are unavailable.';cards.replaceChildren();});
})();
