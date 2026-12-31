'use strict';
(() => {
  if(!Element.prototype.animate || !window.IntersectionObserver)return;
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const root=document.documentElement;
  const main=document.querySelector('main');
  const footer=document.querySelector('footer');
  const running=new Set();
  const ease='cubic-bezier(.17,.86,.28,1)';

  function play(el,frames,duration,delay=0,easing=ease){
    const effect=el.animate(frames,{duration,delay,easing,fill:'backwards'});
    running.add(effect);
    effect.onfinish=effect.oncancel=()=>running.delete(effect);
    return effect;
  }

  // Content remains visible by default, including when the script loads late.
  const observer=new IntersectionObserver(entries=>{
    for(const {target:el,isIntersecting} of entries){
      if(!isIntersecting || !motion.matches)continue;
      observer.unobserve(el);
      if(el.matches('.floral,.bloom'))el.classList.add('blooming');
      const index=el.parentElement.children;
      if(el.matches('#rooms > img,.kitchen-inner > img')){
        play(el,[{clipPath:'inset(0 0 82% round 45%)',opacity:.45,scale:'.96'},
          {clipPath:'inset(-9px round 0%)',opacity:1,scale:'1'}],900);
      }else if(el.matches('article')){
        const delay=[...index].filter(item=>!item.hidden).indexOf(el)%3;
        play(el.querySelector('img'),[{rotate:'-10deg',scale:'.8',opacity:0},{rotate:'2deg',scale:'1.02',opacity:1,offset:.75},{rotate:'0deg',scale:'1'}],740,delay*65);
        play(el,[{translate:'0 26px'},{translate:'0 0'}],640,delay*65);
      }else{
        const row=el.matches('#room-choices button,.pair,.contact a');
        const delay=row?[...index].indexOf(el)*65:0;
        play(el,[{translate:row?'-22px 0':'0 28px',opacity:0},{translate:'0 0',opacity:1}],590,delay);
      }
    }
  },{rootMargin:'0px 0px -4% 0px'});

  const dishes=[...document.querySelectorAll('#dishes article')];
  const count=document.querySelector('#count');
  const tray=document.querySelector('.order');
  const pop=[{scale:'.8'},{scale:'1.16',offset:.55},{scale:'1'}];
  function quantity(origin,delta){
    if(!origin){
      play(document.querySelector('#total'),pop,280);
      return;
    }
    if(delta<0 || document.querySelector('.dish-flight')){
      play(count,pop,340);
      return;
    }
    const image=origin.querySelector('img');
    const start=image.getBoundingClientRect();
    if(start.bottom<0 || start.top>innerHeight){
      play(count,pop,340);
      return;
    }
    const target=tray.getBoundingClientRect();
    const x=start.left+start.width/2-30;
    const y=Math.min(innerHeight,start.top+start.height/2)-30;
    const dx=target.left+target.width/2-30-x;
    const dy=root.querySelector('header').offsetHeight/2-30-y;
    const ghost=image.cloneNode();
    ghost.className='dish-flight';
    ghost.loading='eager';
    ghost.style.left=x+'px';
    ghost.style.top=y+'px';
    document.body.append(ghost);
    const flight=play(ghost,[
      {transform:'scale(.84)',opacity:0},
      {transform:'translate('+dx*.76+'px,'+dy*.31+'px) rotate(-15deg) scale(.86)',opacity:1,offset:.37},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.24) rotate(20deg)',opacity:0}
    ],580,0,'cubic-bezier(.35,0,.4,1)');
    flight.finished.then(()=>ghost.remove(),()=>ghost.remove());
    play(count,pop,350,380);
    play(tray.querySelector('svg'),[{rotate:'0deg'},{rotate:'-16deg'},{rotate:'12deg'},{rotate:'0deg'}],450,350);
  }
  function positions(){
    return dishes.map(d=>d.hidden?null:d.getBoundingClientRect());
  }
  function reflow(before){
    const after=positions();
    dishes.forEach((d,i)=>{
      if(!after[i] || after[i].top>innerHeight || after[i].bottom<0)return;
      observer.unobserve(d);
      const from=before[i]?{translate:(before[i].x-after[i].x)+'px '+(before[i].y-after[i].y)+'px'}:{opacity:0,scale:'.94',translate:'0 18px'};
      play(d,[from,{opacity:1,scale:'1',translate:'0 0'}],420);
    });
  }

  // Resist further motion at the boundary. Native scrolling owns the rest of the gesture.
  let displacement=0, pull=0, previous, wheelEnd;
  const outgoing=[];
  function reset(){
    clearTimeout(wheelEnd);
    outgoing.splice(0).forEach(effect=>effect.cancel());
    main.style.transform=footer.style.transform='';
    displacement=pull=0;
    previous=null;
  }
  function resist(delta){
    if(!delta || document.querySelector('dialog[open], nav.open') || window.visualViewport?.scale>1)return;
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
    main.style.transform='translateY('+displacement+'px)';
    if(displacement<0)footer.style.transform=main.style.transform;
  }
  function release(){
    if(!displacement)return;
    const parts=displacement<0?[main,footer]:[main];
    const frames=Array.from({length:32},(_,i)=>{
      const t=i/31;
      const y=i===31?0:displacement*Math.exp(-6.8*t)*(Math.cos(10*t)+.68*Math.sin(10*t));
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
    observer.disconnect();
    running.forEach(animation=>animation.cancel());
    reset();
    root.classList.toggle('elastic',motion.matches);
    if(!motion.matches){delete window.hotelMotion;return;}
    window.hotelMotion={quantity,positions,reflow};
    document.querySelectorAll('#rooms>img,.room-options>h2,#room-choices button,.floral,article,.kitchen-inner>img,.kitchen-inner>div,.bloom,.pair,.visit-inner>div:first-child,.contact a,.foot').forEach(el=>observer.observe(el));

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
