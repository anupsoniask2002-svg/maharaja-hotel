'use strict';
(() => {
  if (!Element.prototype.animate) return;
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const root=document.documentElement;
  const main=document.querySelector('main');
  const intro=document.querySelector('.hero-copy');
  const footer=document.querySelector('footer');
  const header=document.querySelector('#site-header');
  // Resist further motion at the boundary. Native scrolling owns the rest of the gesture.
  let displacement=0, pull=0, previous, wheelEnd;
  const outgoing=[];
  function reset(){
    clearTimeout(wheelEnd);
    outgoing.splice(0).forEach(effect=>effect.cancel());
    main.style.transform=footer.style.transform='';
    if(intro)intro.style.transform='';
    displacement=pull=0;
    previous=null;
  }
  function resist(delta){
    if(!delta || document.querySelector('dialog[open], #site-menu:not([hidden])') || window.visualViewport?.scale>1)return;
    const atTop=scrollY<=0;
    const atBottom=scrollY+root.clientHeight>=root.scrollHeight-1;
    if(!(delta>0?atTop:atBottom)){
      if(displacement)release();
      return;
    }
    if(outgoing.length){
      const residual=main.getBoundingClientRect().top+scrollY-header.offsetHeight;
      if(residual*delta>0)pull=residual/.56;
      outgoing.splice(0).forEach(effect=>effect.cancel());
    }
    pull+=delta;
    const max=Math.min(94,innerHeight*.12);
    displacement=Math.sign(pull)*max*(1-Math.exp(-Math.abs(pull)*.56/max));
    if(intro && displacement>0)intro.style.transform='translateY('+(displacement*.45)+'px)';
    else main.style.transform='translateY('+displacement+'px)';
    if(displacement<0)footer.style.transform=main.style.transform;
  }
  function release(){
    if(!displacement)return;
    const parts=displacement<0?[main,footer]:[intro||main];
    const distance=displacement>0 && intro?displacement*.45:displacement;
    const frames=Array.from({length:32},(_,i)=>{
      const t=i/31;
      const y=i===31?0:distance*Math.exp(-6.8*t)*(Math.cos(10*t)+.68*Math.sin(10*t));
      return {transform:'translateY('+y+'px)'};
    });
    for(const el of parts){
      el.style.transform='';
      outgoing.push(el.animate(frames,{duration:580,easing:'linear'}));
    }
    displacement=pull=0;
  }

  let input;
  function configure(){
    input?.abort();
    reset();
    root.classList.toggle('elastic',motion.matches);
    if(!motion.matches)return;
    input=new AbortController();
    const passive={passive:true,signal:input.signal};
    window.addEventListener('touchstart',e=>{
      reset();
      if(e.touches.length===1)previous=e.touches[0];
    },passive);
    window.addEventListener('touchmove',e=>{
      if(e.touches.length!==1){reset();return;}
      if(!previous)return;
      const touch=e.touches[0];
      const delta=touch.clientY-previous.clientY;
      if(Math.abs(delta)>Math.abs(touch.clientX-previous.clientX))resist(delta);
      previous=touch;
    },passive);
    window.addEventListener('touchend',release,passive);
    window.addEventListener('touchcancel',release,passive);
    window.addEventListener('wheel',e=>{
      if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
      resist(-e.deltaY*(e.deltaMode===1?13:1)*.6);
      if(!displacement)return;
      clearTimeout(wheelEnd);
      wheelEnd=setTimeout(release,75);
    },passive);
    window.addEventListener('pagehide',reset,passive);
  }
  configure();
  motion.addEventListener('change',configure);
})();
