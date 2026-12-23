// Hero screens drift, and scrolling pushes them further. The button pauses them.
{
  const track=document.getElementById('reel'),button=document.getElementById('motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const count=track.children.length;
  [...track.children].forEach(phone=>track.append(phone.cloneNode(true)));
  let paused=reduced.matches,visible=true,drift=0,frame=0,last=0;
  const draw=()=>{
    const loop=track.children[count].offsetLeft-track.children[0].offsetLeft;
    const scrolled=reduced.matches?0:scrollY*.35;
    track.style.transform=`translate3d(${-((drift+scrolled+loop*.06)%loop)}px,0,0)`;
  };
  const tick=now=>{
    drift+=Math.min(now-last,50)*track.offsetWidth*.0000045;last=now;
    draw();frame=requestAnimationFrame(tick);
  };
  const sync=()=>{
    cancelAnimationFrame(frame);
    button.hidden=false;
    button.textContent=paused?'▷':'Ⅱ';
    button.setAttribute('aria-label',paused?button.dataset.play:button.dataset.pause);
    draw();
    if(!paused&&visible){last=performance.now();frame=requestAnimationFrame(tick)}
  };
  button.addEventListener('click',()=>{paused=!paused;sync()});
  reduced.addEventListener('change',event=>{paused=event.matches;sync()});
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(track.parentElement);
  addEventListener('resize',draw);
}
// NCA: each step that reaches the middle of the window pushes its screen onto the phone.
{
  const steps=[...document.querySelectorAll('.step')],screens=[...document.querySelectorAll('.pin .phone-screen')];
  const small=matchMedia('(max-width:760px)');
  let observer;
  const watch=()=>{
    observer?.disconnect();
    // On phones the text sits in the lower half, under the pinned device.
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      const current=steps.indexOf(entry.target);
      screens.forEach((screen,i)=>{screen.classList.toggle('on',i===current);screen.classList.toggle('past',i<current)});
    }),{rootMargin:small.matches?'-74% 0px -25% 0px':'-50% 0px -49% 0px'});
    steps.forEach(step=>observer.observe(step));
  };
  small.addEventListener('change',watch);
  watch();
}
{
  const rows=[...document.querySelectorAll('.row')],stage=document.getElementById('stage');
  // The preview reuses each row's own artwork.
  const shots=new Map(rows.map(row=>{
    const shot=row.querySelector('figure').cloneNode(true);
    shot.querySelector('.project-art').classList.add('live');
    row.querySelector('.project-art').classList.add('live');
    stage.append(shot);
    return [row,shot];
  }));
  const show=row=>shots.forEach((shot,key)=>{shot.classList.toggle('on',key===row);key.classList.toggle('on',key===row)});
  rows.forEach(row=>{
    row.addEventListener('pointerenter',()=>show(row));
    row.addEventListener('focusin',()=>show(row));
    row.addEventListener('toggle',()=>{if(row.open){show(row);rows.forEach(other=>{if(other!==row)other.open=false})}});
  });
  show(rows[0]);
  document.getElementById('filters').addEventListener('click',event=>{
    const button=event.target.closest('.filter');
    if(!button)return;
    rows.forEach(row=>{row.hidden=button.dataset.f!=='all'&&!row.dataset.cat.split(' ').includes(button.dataset.f)});
    show(rows.find(row=>!row.hidden));
  });
  // Links such as #project-ncgr open their row.
  const openLinked=()=>{
    const row=rows.find(item=>'#'+item.id===location.hash);
    if(!row)return;
    row.hidden=false;row.open=true;row.scrollIntoView();
  };
  addEventListener('hashchange',openLinked);
  openLinked();
}
