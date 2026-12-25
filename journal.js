(()=>{
 const get=id=>document.getElementById(id);
 const stages=['发现','验证','应用','复核','更新','退出'];
 get('stations').innerHTML=stages.map((s,i)=>{
 const x=Math.sin(i*Math.PI/3),y=-Math.cos(i*Math.PI/3);
 return '<g text-anchor="middle"><circle cx="'+(180+77*x)+'" cy="'+(145+77*y)+'" r="3"/><text x="'+(180+139*x)+'" y="'+(150+132*y)+'" font-size="14">'+s+'</text></g>'
 }).join('');
 const scenarios=[
 [5,'暂停','核对版本后确认官方已修复，先暂停旧规则。复测通过，再让它退出。'],
 [3,'对照','同一组任务分别保留、精简、移除旧指导。比较质量与安全性，再决定是否保留。'],
 [4,'更新','换了客户端，原先判断空闲的依据已不适用。先保护任务，更新判断条件后重新验证。']
 ];
 const buttons=[...document.querySelectorAll('.modes button')];
 buttons.forEach((b,i)=>b.onclick=()=>{
 const [pos,label,note]=scenarios[i];
 buttons.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 get('needle').style.transform='rotate('+pos*60+'deg)';
 [...get('stations').children].forEach((el,j)=>el.classList.toggle('lit',pos===j));
 get('verdict').textContent=label;
 get('ruleNote').textContent=stages[pos]+' · '+note;
 });
 buttons[0].click();
 const tracks=get('tracks');
 tracks.innerHTML=['A','B'].map((s,i)=>`<fieldset><legend>方案 ${s}</legend><div class="bar"><div></div></div><div class="controls">${['运行时间','介入次数','每次耗时'].map((l,j)=>`<label>${l}<output></output><input aria-label="方案 ${s} ${l}" type="range" min="${[10,0,1][j]}" max="${[120,10,10][j]}" step="${j?1:5}" value="${[i?60:20,i?0:8,1][j]}"></label>`).join('')}</div></fieldset>`).join('');
 function render(){
 const runs=[...tracks.children].map(f=>{
 const controls=f.querySelectorAll('input'),[t,n,d]=Array.from(controls,x=>+x.value);
 controls[2].max=n?Math.min(10,Math.floor(t/n)):10;
 controls[2].disabled=!n;
 controls.forEach((x,i)=>{const v=x.value+(i===1?' 次':' 分钟');x.previousElementSibling.value=v;x.setAttribute('aria-valuetext',v)});
 const spent=n*controls[2].value;
 return {t,n,spent,free:(t-spent)/(n+1),bar:f.querySelector('.bar div')};
 });
 const scale=Math.max(...runs.map(x=>x.t));
 runs.forEach(({bar,t,n,spent})=>{
 bar.style.width=100*t/scale+'%';
 bar.innerHTML=Array.from({length:n},(_,i)=>'<i style="width:'+100*spent/n/t+'%"></i>').join('');
 });
 get('reading').innerHTML=runs.map(({spent,free},i)=>'<div>'+(i?'B':'A')+'　人工 '+spent+' 分钟 · 最长连续空档 <b>'+Number(free.toFixed(1))+' 分钟</b></div>').join('');
 }
 tracks.oninput=render;render();
})();
(()=>{
 const modal=document.getElementById('curtain'),pages=modal.querySelectorAll('article');
 const exit=modal.querySelector('.sheetbar button'),turn=modal.querySelector('#turnnote');
 const triggers=document.querySelectorAll('.contents-notes button');
 function read(i){
  pages.forEach((page,n)=>page.hidden=n!==i);
  modal.setAttribute('aria-labelledby','note'+(i+1));
  modal.querySelector('.paperbody>.leadtext').hidden=i!==0;
  modal.querySelector('.afterword').hidden=i===0;
  turn.textContent=(i?'上一篇　':'下一篇　')+pages[1-i].querySelector('h3').textContent+' ↗';
  turn.onclick=()=>read(1-i);
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;exit.focus({preventScroll:true});
 }
 triggers.forEach((b,i)=>b.onclick=()=>read(i));
 exit.onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 modal.querySelector('.notes a').onclick=()=>modal.close();
})();
