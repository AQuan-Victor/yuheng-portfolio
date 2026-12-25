(()=>{
 const by=id=>document.getElementById(id);
 const roles=[
 ['GPT / Codex','决定先做什么、怎么分配，最后检查各项结果。简单任务也可以跳过 OpenCode，直接派给执行端。'],
 ['OpenCode','我在这里一次提交多条视频链接。OpenCode 把它们拆成独立任务，通过本地脚本派单，再把结果汇总到主会话。'],
 ['WorkBuddy','接收单条链接的转写任务。我可以在 WorkBuddy 中单独查看对应会话，追查没有生成初稿的原因。'],
 ['Trae','和 WorkBuddy 同级，可以并行处理另一条链接。想追问其中一条时，我只打开那条链接的会话。'],
 ['DeepSeek Harness','同属执行层，按分到的任务处理并交付结果。具体派给哪个执行端取决于当次工作流。']
 ];
 const nodes=[...document.querySelectorAll('.neuro button')];
 nodes.forEach((b,i)=>{
 b.setAttribute('aria-controls','roleinfo');
 b.onclick=()=>{
 nodes.forEach(n=>n.setAttribute('aria-pressed',n===b));
 by('roleinfo').innerHTML='<strong>'+roles[i][0]+'</strong>'+roles[i][1];
 };
 });
 nodes[0].click();
})();

(() => {
 const area = document.querySelector('#analysis');
 const panels = [...area.querySelectorAll(':scope > .piece')];
 const labels = ['景点票价','Agent <span>运行分析</span>','Warden <span>故障研究</span>'];
 const list = document.createElement('div');
 list.className = 'case-tabs';
 list.setAttribute('role','tablist');
 list.setAttribute('aria-label','数据分析案例');
 area.prepend(list);
 function select(index) {
   panels.forEach((panel,i) => {
     panel.hidden = i !== index;
     tabs[i].tabIndex = i === index ? 0 : -1;
     tabs[i].setAttribute('aria-selected', String(i === index));
   });
 }
 const tabs = panels.map((panel,i) => {
   const tab = document.createElement('button');
   tab.type = 'button';
   tab.id = 'case-tab-' + i;
   tab.innerHTML = labels[i];
   tab.setAttribute('role','tab');
   tab.setAttribute('aria-controls',panel.id);
   panel.setAttribute('role','tabpanel');
   panel.setAttribute('aria-labelledby',tab.id);
   panel.tabIndex = 0;
   tab.onclick = () => select(i);
   tab.onkeydown = e => {
     const n = panels.length;
     const next = {ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
     if (next === undefined) return;
     e.preventDefault();
     select(next);
     tabs[next].focus();
   };
   list.append(tab);
   return tab;
 });
 function followHash() {
   const target = document.getElementById(location.hash.slice(1));
   const i = panels.findIndex(panel => panel.contains(target));
   if (i < 0) return;
   select(i);
   requestAnimationFrame(() => target.scrollIntoView({behavior:'instant'}));
 }
 select(0);
 followHash();
 window.addEventListener('hashchange',followHash);

 document.querySelectorAll('.section-block:not(#hero) > .block-header').forEach(header => {
   const line = document.createElement('div');
   line.className = 'reading-edge';

   header.append(line);
 });
})();
