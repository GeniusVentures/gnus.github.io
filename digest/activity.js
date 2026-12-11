'use strict';
(() => {
  const range = document.getElementById('range');
  const scope = document.getElementById('scope');
  const body = document.getElementById('activity-data');
  const m = [['created','PRs opened','opened'],['merged','PRs merged','merged'],['commits','Branch commits','commits']];
  const node = (tag, value, style) => {
    const el = document.createElement(tag);
    if (value != null) el.textContent = value;
    if (style) el.className = style;
    return el;
  };
  const validCount = n => Number.isSafeInteger(n) && n >= 0;
  function check(data) {
    if (data?.schema_version !== 1 || data.window_timezone !== 'America/Los_Angeles' ||
        !Array.isArray(data.repos) || !data.repos.length || !Array.isArray(data.days) ||
        data.days.length !== 14) return false;
    const repos = new Set(data.repos);
    return repos.size === data.repos.length && data.repos.every(r=>typeof r==='string' && /^[A-Za-z0-9_.-]+$/.test(r))
      && data.days.every((d,i)=>d && /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
         Number.isFinite(Date.parse(d.date)) && (!i || Date.parse(d.date)-Date.parse(data.days[i-1].date)===86400000) &&
         Array.isArray(d.repos) && d.repos.every(r=>r && repos.has(r.repo) && m.every(([k])=>validCount(r[k]))) &&
         new Set(d.repos.map(r=>r.repo)).size===d.repos.length);
  }
  const span = s => new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));
  const total = (rows, k) => rows.reduce((sum,r)=>sum+r[k],0);
  function render(data) {
    const days=data.days.slice(-Number(range.value));
    const all=days.flatMap(d=>d.repos);
    const active=new Set(all.filter(r=>m.some(([k])=>r[k]>0)).map(r=>r.repo));
    scope.textContent=span(days[0].date)+' to '+span(days.at(-1).date)+' • Pacific time • '+data.repos.length+' tracked public repos';
    body.replaceChildren();
    const cards=node('div',null,'stats');
    for(const [value,label] of [...m.map(([k,label])=>[total(all,k),label]),[active.size+' / '+data.repos.length,'Active repos']]){
      const card=node('div',null,'stat');card.append(node('strong',value),node('span',label));cards.append(card);
    }
    body.append(cards);
    const chart=node('div',null,'graph');
    chart.setAttribute('aria-label','Daily public activity. The data table below has exact totals.');
    const max=Math.max(1,...days.flatMap(d=>m.map(([k])=>total(d.repos,k))));
    const table=node('table',null,'breakdown'), head=node('tr'), tbody=node('tbody');
    for (const label of ['Date',...m.map(x=>x[1])]) {const th=node('th',label);th.scope='col';head.append(th);}
    const thead=node('thead');thead.append(head);table.append(thead,tbody);
    days.forEach((d,i)=>{
      const bucket=node('div',null,'bucket'), bars=node('div',null,'bars'), row=node('tr');
      row.append(node('td',span(d.date)));
      for(const [k,label,style] of m){
        const n=total(d.repos,k);
        const bar=node('div',null,'barcol '+style);
        bar.style.height=(n/max*100)+'%';
        bar.title=span(d.date)+' · '+label+': '+n;
        bar.setAttribute('aria-hidden','true');
        bars.append(bar);row.append(node('td',n));
      }
      bucket.append(bars,node('span',days.length===7||i%2===0||i===days.length-1?d.date.slice(-2):'\u00a0','tick'));
      chart.append(bucket);tbody.append(row);
    });
    body.append(chart);
    const legend=node('div',null,'key');
    for(const [,label,style] of m){const key=node('span'),chip=node('i',null,'chip '+style);chip.setAttribute('aria-hidden','true');key.append(chip,node('span',label));legend.append(key);}
    body.append(legend);
    const detail=node('details');detail.append(node('summary','Daily data and coverage'),table,
      node('p','Branch commits count commits on selected public integration branches, including merge commits. These counters do not measure completion or include private repo activity.','muted'));
    const links=node('ul');
    for(const r of data.repos){const li=node('li'),a=node('a',r);a.href='https://github.com/GeniusVentures/'+encodeURIComponent(r);li.append(a);links.append(li);}
    detail.append(links);body.append(detail);
  }
  return fetch('./activity.json',{credentials:'omit',cache:'no-cache',redirect:'error'})
   .then(r=>{if(!r.ok) throw Error('unavailable');return r.json();})
   .then(d=>{if(!check(d))throw Error('invalid activity');range.disabled=false;range.addEventListener('change',()=>render(d));render(d);})
   .catch(()=>{scope.textContent='Public GitHub activity is unavailable.';body.replaceChildren();range.disabled=true;});
})();
