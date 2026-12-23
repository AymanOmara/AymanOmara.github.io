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
