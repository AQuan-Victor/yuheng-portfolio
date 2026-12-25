(() => {
 const root=document.querySelector('#metrics .credentials');
 const records=[...root.children].map(b=>({
   category:b.dataset.category, title:b.querySelector('strong').textContent,
   org:b.querySelector('span').textContent, image:b.querySelector('img')
 }));
 const jump=document.querySelector('#metrics .awardjump');
 root.className='archive';
 root.innerHTML=`
 <div class="projector">
  <div class="reel" role="group" aria-label="证书展示，左右方向键切换"></div>
  <div class="reel-label" aria-live="polite"></div>
  <div class="transport"><button aria-label="上一张"></button><div class="stations"></div><button aria-label="下一张"></button></div>
 </div>
 <div class="catalog"><div class="filters" role="group" aria-label="荣誉分类"></div>
 <div class="entries"></div>
 <div class="pages"><button aria-label="上一页">‹</button><span></span><button aria-label="下一页">›</button></div></div>`;
 const $=s=>root.querySelector(s);
 $('.catalog').append(jump);
 const reel=$('.reel'), size=6;
 let list=records, index=0, category='全部';
 const pad=n=>String(n).padStart(2,'0');
 const wrap=n=>(n%list.length+list.length)%list.length;
 function button(parent,label,fn){
   const b=document.createElement('button');
   b.type='button'; b.textContent=label; b.onclick=fn;parent.append(b);return b;
 }
 function reading(item){
   const art=item.image.dataset.art;
   return ['advanced','junior','rag','bailian'].includes(art)
    ?'preview-speed/read/'+art+'.webp':item.image.dataset.full||item.image.src;
 }
 let generation=0,transfer;
 const modal=document.querySelector('#paper');
 modal.addEventListener('close',()=>{
   if(!modal.open){generation++;if(transfer)transfer.removeAttribute('src')}
 });
 async function openImage(item){
   const token=++generation;
   const img=modal.querySelector('img');
   img.loading='eager';
   img.src=item.image.src;img.alt=item.image.alt;modal.showModal();
   const original=item.image.dataset.full||item.image.src;
   const full=transfer=new Image();
   full.fetchPriority='high';
   full.src=original;
   let done=false;
   if(reading(item)!==original&&canWarm){
     prepare(reading(item)).then(medium=>{
       if(medium&&!done&&modal.open&&generation===token)img.src=medium.src;
     });
   }
   try{await full.decode()}catch{return}
   done=true;
   if(modal.open&&generation===token)img.src=full.src;
 }
 for(const name of new Set(['全部',...records.map(r=>r.category)])){
   const b=button($('.filters'),name,()=>{
     category=name;list=records.filter(r=>name==='全部'||r.category===name);build();
   });
   b.dataset.name=name;
 }
 function build(){
   for(const b of $('.filters').children)b.setAttribute('aria-pressed',b.dataset.name===category);
   reel.replaceChildren();
   list.forEach((item,i)=>{
     const frame=button(reel,'',()=>i===index?openImage(item):select(i));
     const img=item.image; img.draggable=false;frame.append(img);
     frame.onpointermove=e=>{
       const rect=frame.getBoundingClientRect();
       frame.style.setProperty('--shine',(e.clientX-rect.left)/rect.width*100+'%');
     };
   });

   root.querySelectorAll('.transport > button').forEach(b=>b.disabled=list.length===1);
   select(0,true);
 }
 function select(n,reset=false){
   const prev=Math.floor(index/size);
   index=wrap(n);
   const page=Math.floor(index/size),item=list[index];
   [...reel.children].forEach((b,i)=>{
     let d=wrap(i-index);
     if(d>list.length/2)d-=list.length;
     b.dataset.pos=Math.abs(d)>1?'far':String(d);
     b.tabIndex=d===0?0:-1;
     b.setAttribute('aria-hidden',Math.abs(d)>1);
     b.setAttribute('aria-label',(d?'切换至':'放大')+list[i].title);
   });
   $('.reel-label').textContent=item.org+' · '+item.title;
   positionRails(reset);
   const entries=$('.entries');
   if(reset||page!==prev){
     entries.replaceChildren();
     list.slice(page*size,(page+1)*size).forEach((r,k)=>{
       const i=page*size+k;
       const row=document.createElement('div');
       const pick=button(row,r.title,()=>select(i));
       pick.dataset.num=pad(i+1);pick.title=r.org;
       button(row,'↗',()=>openImage(r)).setAttribute('aria-label','查看原图 '+r.title);
       entries.append(row);
     });
   }
   [...entries.children].forEach((row,k)=>row.firstChild.setAttribute('aria-pressed',k===index%size));
   $('.pages').hidden=list.length<=size;
   $('.pages span').textContent=(page+1)+' / '+Math.ceil(list.length/size);
   $('.pages button').disabled=page===0;
   $('.pages button:last-child').disabled=(page+1)*size>=list.length;
 }
 for(const step of [-1,1]){
   const end=step===1?'last-child':'first-child';
   $('.transport > button:'+end).onclick=()=>select(index+step);
   $('.pages button:'+end).onclick=()=>select((Math.floor(index/size)+step)*size);
 }

 reel.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1));reel.children[index].focus({preventScroll:true});
 };
 let drag=null, moved=false;
 reel.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   moved=false;drag={x:e.clientX,id:e.pointerId};
 };
 reel.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x;
   if(Math.abs(dx)>7&&!moved){moved=true;reel.setPointerCapture(e.pointerId);reel.classList.add('moving')}
   if(moved)deck.style.setProperty('--shift',Math.max(-95,Math.min(95,dx*.62))+'px');
 });
 function release(e){
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x;
   drag=null;reel.classList.remove('moving');deck.style.removeProperty('--shift');
   if(e.type==='pointerup'&&Math.abs(dx)>30)select(index-Math.sign(dx));
 }
 reel.onpointerup=reel.onpointercancel=release;
 reel.onpointerleave=()=>{if(!moved)drag=null};
 reel.addEventListener('click',e=>{if(moved&&e.detail)e.stopPropagation()},true);
 // Both rails share the same pitch. Recalculate the machining pattern at actual display width.
 function initRails(){
   for(const side of ['upper','lower']){
     const rail=document.createElement('div');
     rail.className='guideway '+side;
     rail.setAttribute('aria-hidden','true');
     reel[side==='upper'?'before':'after'](rail);
   }
   deck.addEventListener('pointermove',e=>{
     const box=deck.getBoundingClientRect();
     deck.style.setProperty('--glint',((e.clientX-box.left)/box.width*100)+'%');
   });
   deck.onpointerleave=()=>deck.style.removeProperty('--glint');
   const stations=$('.stations');
   for(let i=0;i<5;i++){
     const b=button(stations,'',()=>select(+b.dataset.index));
   }
 }
 const {prepare,canWarm}=window.portfolioImages;
 let warmTimer, inView=false;
 function warmCurrent(){
  clearTimeout(warmTimer);
  if(canWarm&&inView)warmTimer=setTimeout(()=>prepare(reading(list[index])),240);
 }
 function positionRails(reset){
   warmCurrent();
   const start=Math.max(0,Math.min(index-2,list.length-5));
   [...$('.stations').children].forEach((b,i)=>{
     const n=start+i;
     b.hidden=n>=list.length;
     b.dataset.index=n;
     b.textContent=pad(n+1);
     b.setAttribute('aria-pressed',n===index);
     if(!b.hidden)b.setAttribute('aria-label',pad(n+1)+' '+list[n].title);
   });
   const active=list[index].image.dataset.art;
   if(nearby)loadArt(active);
   for(const layer of deck.querySelectorAll('.macro'))layer.classList.toggle('lit',layer.dataset.art===active);
 }
 const deck=$('.projector');
 for(const {image} of records){
   const art=image.dataset.art;
   if(!art)continue;
   const layer=document.createElement('div');
   layer.className='macro '+(image.dataset.layout||'detail');
   layer.dataset.art=art;

   layer.setAttribute('aria-hidden','true');
   deck.prepend(layer);
 }
 let nearby=false;
 function loadArt(art){
   const layer=[...deck.querySelectorAll('.macro')].find(el=>el.dataset.art===art);
   if(layer&&!layer.style.backgroundImage)layer.style.backgroundImage='url("fast/bg-'+art+'.webp")';
 }
 const near=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting)return;
   near.disconnect();
   nearby=true;
   loadArt(list[index].image.dataset.art);
   if(canWarm)setTimeout(()=>{
     for(const offset of [-1,1])loadArt(list[wrap(index+offset)].image.dataset.art);
   },450);
 },{rootMargin:'650px'});
 near.observe(deck);
 new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting;warmCurrent();
 },{threshold:.25}).observe(deck);
 initRails();
 build();
})();
