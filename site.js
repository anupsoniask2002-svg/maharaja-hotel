'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const header = $('#site-header');
  const menu = $('#site-menu');
  const toggle = $('#toggle');
  function reveal() {
    header.classList.remove('away');
    anchor = Math.max(0,scrollY);
  }
  let anchor = Math.max(0,scrollY);
  function scrollHeader() {
    if ($('dialog[open]')) return;
    const y = Math.max(0,scrollY);
    if (y < 12 || header.querySelector(':focus-visible')) return reveal();
    if (header.classList.contains('away')) {
      anchor = Math.max(y,anchor);
      if (anchor - y > 8) reveal();
    } else {
      anchor = Math.min(y,anchor);
      if (y - anchor > 28) {
        if(!menu.hidden)setMenu(false);
        header.classList.add('away');
        anchor = y;
      }
    }
  }
  window.addEventListener('scroll',scrollHeader,{passive:true});
  window.addEventListener('resize',reveal);
  window.addEventListener('pageshow',reveal);
  header.addEventListener('focusin',reveal);
  function setMenu(open) {
    menu.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    if(open) reveal();
  }
  toggle.onclick=()=>setMenu(menu.hidden);
  function closeOutside(e) {
    if(!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  }
  document.addEventListener('click',closeOutside);
  document.addEventListener('focusin',closeOutside);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !menu.hidden){
      setMenu(false);
      toggle.focus({preventScroll:true});
    }
  });
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  window.addEventListener('pagehide',()=>setMenu(false));
  document.querySelectorAll('[data-dismiss]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
  $('[data-top]').onclick=e=>{
    e.preventDefault();
    window.scrollTo({top:0});
    toggle.focus({preventScroll:true});
    reveal();
  };
  // Keep native date inputs and the browser's date validation.
  document.querySelectorAll('.date-field').forEach(label=>{
    label.addEventListener('click',e=>{
      const field=label.querySelector('input');
      if(e.target!==field && field.showPicker){
        try{field.showPicker();e.preventDefault()}catch{}
      }
    });
  });
  function swipe(el,change) {
    let start=null;
    el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    el.addEventListener('touchend',e=>{
      if(!start || e.touches.length || window.visualViewport?.scale>1)return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>54 && Math.abs(dx)>Math.abs(dy)*1.6)change(dx<0?1:-1);
      start=null;
    },{passive:true});
  }
  const slides=$('[data-slides]');
  if(slides){
    const list=JSON.parse(slides.dataset.slides);
    let target=0;
    const update=async dir=>{
      target=(target+dir+list.length)%list.length;
      const i=target, data=list[i];
      const photo=new Image();
      photo.alt=data.alt;
      photo.dataset.shown="";
      photo.sizes=slides.firstElementChild.sizes;
      photo.srcset=data.set;
      photo.src=data.src;
      try{await photo.decode()}catch{if(!photo.naturalWidth)return}
      if(i!==target)return;
      const old=slides.lastElementChild;
      slides.append(photo);
      if(window.matchMedia('(prefers-reduced-motion:no-preference)').matches && photo.animate){
        const fade=photo.animate([{opacity:0,transform:'scale(1.04)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'});
        fade.oncancel=fade.onfinish=()=>old.remove();
      }else old.remove();
      $('.slide-caption').textContent=data.title;
      $('.slide-count b').textContent=String(i+1).padStart(2,'0');
    };
    document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>update(Number(b.dataset.slide)));
    swipe($('.panorama'),update);
  }
  const viewer=$('.viewer');
  if(viewer){
    const filters=document.querySelectorAll('[data-filter]');
    const groups=document.querySelectorAll('[data-group]');
    const buttons=[...document.querySelectorAll('.zoom')];
    const visible=()=>buttons.filter(b=>!b.closest('[hidden]'));
    filters.forEach(btn=>btn.onclick=()=>{
      filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      groups.forEach(g=>g.hidden=btn.dataset.filter!=='All' && g.dataset.group!==btn.dataset.filter);
      $('#live-count').textContent=visible().length+' photos shown';
    });
    let photos=[], current=0;
    function change(step){
      current=(current+step+photos.length)%photos.length;
      const item=photos[current];
      const img=item.querySelector('img').cloneNode();
      img.loading='eager';
      img.sizes='100vw';
      $('.view-photo').replaceChildren(img);
      $('.viewer-caption p').textContent=item.dataset.title;
      $('[data-photo-count]').textContent=(current+1)+' / '+photos.length;
    }
    buttons.forEach(b=>b.onclick=()=>{
      photos=visible();
      current=photos.indexOf(b);
      change(0);
      viewer.showModal();
    });
    document.querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>change(Number(b.dataset.way)));
    viewer.addEventListener('keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        change(e.key==='ArrowRight'?1:-1);
      }
    });
    swipe($('.view-photo'),change);
    viewer.addEventListener('close',()=>$('.view-photo').replaceChildren());
  }
  const copy=$('[data-address]');
  if(copy)copy.onclick=async()=>{
    const address=$('.location address');
    try{
      await navigator.clipboard.writeText('Maharaja Hotel, '+address.innerText.replace(/\n/g,' '));
      copy.textContent='Address copied';
    }catch{
      const range=document.createRange();
      range.selectNodeContents(address);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent='Address selected · Copy manually';
    }
    $('#address-status').textContent=copy.textContent;
  };
})();
