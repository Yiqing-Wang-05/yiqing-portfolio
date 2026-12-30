'use strict';
const one=(s,root=document)=>root.querySelector(s),many=(s,root=document)=>Array.from(root.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const motions=reduce?'instant':'smooth';
const root=document.documentElement;
const meter=one('.meter'), sections=many('article[id]'), jump=many('.jump a'),pieces=many('.item .piece');
let waiting=false,active=-1;
function update(){
  waiting=false;
  if(meter){
    meter.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight))+')';
    const edge=Math.max(innerHeight*.32,one(".jump").getBoundingClientRect().bottom+8);let current=sections.findLastIndex(n=>n.getBoundingClientRect().top<edge);if(scrollY+innerHeight>=root.scrollHeight-3)current=sections.length-1;
    if(current!==active){
      jump.forEach((n,i)=>n.classList.toggle('on',current===i));
      if(jump[current]){
        const nav=one('.jump');
        nav.scrollTo({left:jump[current].offsetLeft-nav.clientWidth/2+jump[current].clientWidth/2,behavior:motions});
      }
      active=current;
    }
  }
  if(!reduce&&innerWidth>960){
    pieces.forEach((n,i)=>n.style.setProperty('--sy',(i%2?1:-1)*Math.min(scrollY*.105,26)+'px'));
  }
}
addEventListener('scroll',()=>{if(!waiting){requestAnimationFrame(update);waiting=true}},{passive:true});
addEventListener('resize',update);
update();
if(!reduce){
  const obs=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    target.animate([{opacity:.25,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:640,easing:'cubic-bezier(.21,.76,.2,1)'});
    obs.unobserve(target);
  }),{rootMargin:'0px 0px -4% 0px'});
  many('.part>h2,.part>.group,.part>.split,.part>.em,.part>.photo,.item,.hero .artwork,.bioTitle').forEach(n=>obs.observe(n));
  const desk=one('.desk');
  if(desk){
    desk.addEventListener('pointermove',ev=>{
      if(ev.pointerType!=='mouse'||innerWidth<=960)return;
      pieces.forEach((p,i)=>{
        p.style.setProperty('--dx',(ev.clientX/innerWidth-.5)*(14+i*6)+'px');
        p.style.setProperty('--dy',(ev.clientY/innerHeight-.5)*(16+i*4)+'px');
      })
    });
    desk.addEventListener('pointerleave',()=>pieces.forEach(p=>{p.style.removeProperty('--dx');p.style.removeProperty('--dy')}));
  }
}
many('.deck').forEach(deck=>{
 const options=many('.options button',deck), panels=many('.panel',deck);
 options.forEach((b,i)=>b.onclick=()=>{
   options.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)));
   panels.forEach((n,j)=>n.hidden=j!==i)
 });
});
many('.film').forEach(f=>{
 const rail=one('.rail',f),slides=many('.shot',rail),[l,r]=many('.controls button',f),label=one('.controls span',f);
 let idx=0;
 function read(){
   let max=rail.scrollWidth-rail.clientWidth;
   idx=rail.scrollLeft>=max-3?slides.length-1:Math.round(rail.scrollLeft/(slides[1].offsetLeft-slides[0].offsetLeft));
   let view=slides.map((s,i)=>[i+1,s.getBoundingClientRect()]).filter(([,box])=>box.left>=rail.getBoundingClientRect().left-2&&box.left<rail.getBoundingClientRect().right-box.width*.5);if(view.length)label.textContent=view[0][0]+(view.length>1?'–'+view.at(-1)[0]:'')+' / '+slides.length;
 }
 function go(d){
   const boundaries=[...new Set(slides.map(s=>Math.min(s.offsetLeft-slides[0].offsetLeft,rail.scrollWidth-rail.clientWidth)))];
   const options=d>0?boundaries:boundaries.reverse();
   rail.scrollTo({left:options.find(x=>(x-rail.scrollLeft)*d>3)??options[0],behavior:motions});
 }
 rail.addEventListener('scroll',read,{passive:true});read();addEventListener('resize', read);l.onclick=()=>go(-1);r.onclick=()=>go(1);
});
const modal=one('dialog');
if(modal){
 const viewer=one('.viewer'), zoom=one('.zoom'),prev=one('.prev'),next=one('.forward'),count=one('.count'),refs=many('.refs span');
 let list=[],index=0;
 function setZoom(big){
   viewer.classList.toggle('big',big);zoom.textContent=big?'Fit image':'Zoom in';
   requestAnimationFrame(()=>{viewer.scrollTop=0;viewer.scrollLeft=big?Math.max(0,(viewer.scrollWidth-viewer.clientWidth)/2):0})
 }
 function show(i){
   index=(i+list.length)%list.length;
   const el=list[index];let pic;
   if(el.dataset.id){
     pic=new Image();pic.src='images/'+el.dataset.id+'.webp';pic.alt=el.textContent;
     count.textContent=(index+1)+' / '+list.length+' · '+el.textContent;
   }else{
     pic=el.cloneNode(true);pic.tabIndex=-1;pic.setAttribute('aria-hidden','true');
     one('img',pic).loading='eager';
     count.textContent=(index+1)+' / '+list.length;
   }
   viewer.replaceChildren(pic);viewer.style.setProperty('--large',el.dataset.id?'max(1460px,144vw)':'max(870px,122vw)');
   const note=one('.originalNote');note.hidden=!el.dataset.note;note.textContent=el.dataset.note?'Original working note · '+el.dataset.note:'';setZoom(false);if(!modal.open)modal.showModal();
 }
 one('.original').onclick=()=>{list=refs;show(0)};
 many('.photo').forEach(b=>b.onclick=()=>{
  list=many('.photo').filter(n=>n.getClientRects().length);show(list.indexOf(b));
 });
 prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
 one('.close').onclick=()=>modal.close();
 zoom.onclick=viewer.onclick=()=>setZoom(!viewer.classList.contains('big'));
 modal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)});
}
const candles=many('.lights button');
if(candles.length){
 let loc=[[12,23],[31,9],[49,30],[69,13],[88,26]];
 function connect(){
   const points=loc.filter((_,i)=>candles[i].getAttribute('aria-pressed')==='true');
   const svg=one('.lights svg');svg.replaceChildren();
   if(points.length<2)return;
   const path=document.createElementNS('http://www.w3.org/2000/svg','polyline');
   path.setAttribute('points',points.map(t=>t.join(',')).join(' '));path.setAttribute('fill','none');svg.append(path);
   if(!reduce)path.animate([{strokeDasharray:'0 200'},{strokeDasharray:'200 200'}],{duration:690});
 }
 candles.forEach((b,i)=>{
   b.style.left=loc[i][0]+'%';b.style.top=loc[i][1]*2.5+'%';
   b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));connect()};
 });
}
const range=one('.dance input');
if(range){
 const dancers=many('.stage b'),play=one('.play'),label=one('.dance output');
 let running=false,last=0;
 function pose(){
   const t=Number(range.value)/700;
   label.value=(1+Math.round(t*7))+' / 8';
   dancers.forEach((b,i)=>{
     b.style.left=(12+i*15.2+Math.sin(t*Math.PI)*(i%2?4:-4))+'%';
     b.style.top=(50+(Math.abs(i-2.5)-1)*29*t+Math.sin(t*2*Math.PI)*(i%2?12:-12))+'%';
   })
 }
 function stop(){running=false;play.textContent='Play transition'}
 function tick(now){
   if(!running)return;
   if(!last)last=now;
   range.value=Number(range.value)+Math.max(1,Math.round((now-last)/6));last=now;pose();
   if(Number(range.value)>=700)stop();else requestAnimationFrame(tick)
 }
 play.onclick=()=>{if(running)return stop();if(+range.value===700)range.value=0;last=0;running=true;play.textContent='Pause';requestAnimationFrame(tick)};
 range.oninput=()=>{stop();pose()};pose()
}

// Keep a direct link to the current page useful in the single-file build too.
many('header a[aria-current],header .brand').forEach(a=>a.addEventListener('click',ev=>{
  if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey||a.href!==location.href)return;
  ev.preventDefault();window.scrollTo({top:0,behavior:motions});
}));
const diagram=one('.ai-grid');
if(diagram){
  const points=many('.map-point',diagram),steps=many('.ai-step',diagram);
  const mark=i=>[points,steps].forEach(group=>group.forEach((el,n)=>el.classList.toggle('linked',n===i)));
  points.forEach((point,i)=>{
    const step=steps[i];
    for(const el of [point,step]){
      el.addEventListener('pointerenter',()=>mark(i));
      el.addEventListener('focusin',()=>mark(i));
    }
    point.onclick=()=>{
      mark(i);
      step.focus({preventScroll:true});
      const bounds=step.getBoundingClientRect();
      if(bounds.top<one('.jump').getBoundingClientRect().bottom||bounds.bottom>innerHeight)
        step.scrollIntoView({block:'nearest',behavior:motions});
    };
  });
  diagram.addEventListener('pointerleave',()=>{if(!diagram.contains(document.activeElement))mark(-1)});
  diagram.addEventListener('focusout',e=>{if(!diagram.contains(e.relatedTarget))mark(-1)});
}
