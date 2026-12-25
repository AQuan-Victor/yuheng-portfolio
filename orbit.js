(()=>{
 const key=document.querySelector('#menuKey'),jump=document.querySelector('#jump');
 function menu(open){jump.hidden=!open;key.setAttribute('aria-expanded',String(open))}
 key.onclick=()=>menu(jump.hidden);
 document.addEventListener('click',e=>{if(!key.contains(e.target))menu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!jump.hidden){menu(false);key.focus()}});
 const canvas=document.querySelector('#sky'),ctx=canvas.getContext('2d');
 function draw(){
 const w=canvas.width=innerWidth*1.5,h=canvas.height=innerHeight*1.5;
 let seed=692;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<w*h/140;i++){
 const x=r()*w,y=i%3?h*(.73-.58*x/w+(r()+r()+r()-1.5)*.17):r()*h;
 const size=.35+Math.pow(r(),8)*2;
 ctx.fillStyle=r()<.55?'#ebd7b6':'#c3d9fa';
 ctx.globalAlpha=.15+.78*r();
 ctx.fillRect(x,y,size,size);
 if(size>2.27&&r()<.06){
 ctx.globalAlpha=.5;ctx.fillRect(x-5,y,12,.8);ctx.fillRect(x,y-6,.8,14);
 }
 }
 }
 draw();window.addEventListener('resize',draw);
 const iron=document.querySelector('.iron');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function drift(){
  const range=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const progress=Math.max(0,Math.min(1,scrollY/range));
  // Keep the mechanical layer inside its overscan and move in one direction.
  iron.style.setProperty('--drift',motion.matches?'0px':(-7*progress)+'%');
 }
 drift();
 window.addEventListener('scroll',drift,{passive:true});
 window.addEventListener('resize',drift);
 motion.addEventListener('change',drift);
 new ResizeObserver(drift).observe(document.body);
})();
