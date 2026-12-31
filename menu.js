'use strict';
const dishes = [
  ['Punjabi Samosa', 90, 'Starters', true, 'Crisp pastry filled with potato and peas, with mint chutney.'],
  ['Paneer Tikka', 250, 'Starters', true, 'Charred paneer, peppers and onion in a spiced yoghurt marinade.'],
  ['Tandoori Chicken', 320, 'Starters', false, 'Chicken on the bone with Kashmiri chilli and a squeeze of lime.'],
  ['Paneer Butter Masala', 285, 'Mains', true, 'Soft paneer in a buttery tomato gravy with dried fenugreek.'],
  ['Dal Makhani', 240, 'Mains', true, 'Slow-simmered black lentils finished with butter and cream.'],
  ['Chicken Dum Biryani', 340, 'Mains', false, 'Saffron basmati layered with chicken, mint and fried onions.'],
  ['Garlic Naan', 65, 'Breads', true, 'Tandoor-baked flatbread brushed with garlic butter.'],
  ['Gulab Jamun', 110, 'Sweets & Drinks', true, 'Soft milk dumplings in cardamom syrup with pistachios.'],
  ['Mango Lassi', 125, 'Sweets & Drinks', true, 'Ripe mango blended with chilled yoghurt and a pinch of saffron.']
].map(([name,price,category,veg,description],i)=>({name,price,category,veg,description,i}));

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const panel = $('#order-panel');
const key = 'maharaja-menu-v1';
let quantities = dishes.map(()=>0);
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved)) quantities = quantities.map((_,i)=>Number.isInteger(saved[i]) && saved[i]>=0 && saved[i]<=99 ? saved[i] : 0);
} catch {}
const rupees = amount => '₹'+amount.toLocaleString('en-IN');
const selected = () => dishes.filter(d=>quantities[d.i]);
const total = () => rupees(dishes.reduce((sum,d)=>sum+d.price*quantities[d.i],0));
const picture = i => '<img loading="lazy" alt="" width="420" height="420" src="assets/dish-'+i+'.webp">';
const mark = d => '<span class="mark '+(d.veg?'':'meat')+'" role="img" aria-label="'+(d.veg?'Vegetarian':'Non-vegetarian')+'"></span>';
function controls(d){
  const n = quantities[d.i];
  if (!n) return '<button class="add" data-plus="'+d.i+'" aria-label="Add '+d.name+'">Add <span>+</span></button>';
  return '<div class="step"><button data-minus="'+d.i+'" aria-label="Decrease '+d.name+'">−</button><span>'+n+'</span><button data-plus="'+d.i+'" aria-label="Increase '+d.name+'" '+(n>=99?'disabled':'')+'>+</button></div>';
}
$('#dishes').innerHTML = dishes.map(d=>
  '<article>'+picture(d.i)+'<h3>'+mark(d)+d.name+'</h3><p>'+d.description+'</p><div class="cost"><strong>'+rupees(d.price)+'</strong><div data-controls="'+d.i+'"></div></div></article>'
).join('');
const pairs = [[4,6],[1,8],[5,7]];
$('#sets').innerHTML = pairs.map(([a,b],i)=>{
  const first=dishes[a], second=dishes[b];
  return '<div class="pair"><div>'+picture(a)+picture(b)+'</div><h3>'+mark(first)+first.name+' &amp; '+second.name+'</h3><strong>'+rupees(first.price+second.price)+'</strong><button class="add" data-pair="'+i+'" aria-label="Add '+first.name+' and '+second.name+'">Add both +</button></div>';
}).join('');

let timer;
function announce(message){
  const status = $('#status');
  status.textContent=message;
  status.classList.add('show');
  clearTimeout(timer);
  timer=setTimeout(()=>status.classList.remove('show'),2300);
}
function render(){
  const count=quantities.reduce((a,b)=>a+b,0);
  $('#count').hidden=!count;
  $('#count').textContent=count;
  $('.order').setAttribute('aria-label',count ? 'My Order, '+count+' items, '+total() : 'My Order');
  $$('[data-controls]').forEach(el=>el.innerHTML=controls(dishes[el.dataset.controls]));
  $('#lines').innerHTML=count ? selected().map(d=>
    '<div class="line">'+picture(d.i)+'<div><h3>'+d.name+'</h3>'+controls(d)+'</div><strong>'+rupees(d.price*quantities[d.i])+'</strong></div>'
  ).join('') : '<p class="empty">Your list is empty. Add a dish from the menu to start planning your meal.</p>';
  $('#total').innerHTML='<strong>Total</strong><strong>'+total()+'</strong>';
  $('#total').hidden=$('#copy').hidden=$('#checkout').hidden=!count;
  $('#copy').textContent='Copy order list';
  $('#list-copy').hidden=true;
}
render();

document.addEventListener('click',event=>{
  const btn=event.target.closest('[data-plus],[data-minus],[data-pair]');
  if(!btn) return;
  const {plus,minus,pair}=btn.dataset;
  const ids=pair===undefined ? [Number(plus??minus)] : pairs[pair];
  const delta=minus===undefined ? 1 : -1;
  if(delta===1 && ids.some(i=>quantities[i]>=99)) return announce('Limit of 99 per dish');
  ids.forEach(i=>quantities[i]+=delta);
  render();
  try {localStorage.setItem(key,JSON.stringify(quantities));} catch {}
  const i=ids[0];
  const message=pair!==undefined?'Both dishes added':dishes[i].name+(quantities[i]?' × '+quantities[i]:' removed');
  if(!panel.open) announce(message);
  if(pair===undefined){
    const scope=panel.open?panel:$('#dishes');
    const next=scope.querySelector('[data-'+(minus===undefined?'plus':'minus')+'="'+i+'"]:not(:disabled)') ||
      scope.querySelector('[data-plus="'+i+'"],[data-minus="'+i+'"]') || scope.querySelector('[data-minus]') || $('#browse');
    next.focus({preventScroll:true});
  }
});
function filter(){
  const cat=$('#categories [aria-pressed="true"]').textContent;
  let count=0;
  $$('#dishes article').forEach((el,i)=>{
    const d=dishes[i];
    el.hidden=(cat!=='All' && d.category!==cat) || ($('#veg').checked && !d.veg);
    if(!el.hidden) count++;
  });
  $('#status').classList.remove('show');
  $('#status').textContent=count+(count===1?' dish shown':' dishes shown');
}
$('#categories').addEventListener('click',e=>{
  if(!e.target.matches('button'))return;
  $$('#categories button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));
  filter();
});
$('#veg').onchange=filter;
const address=$('#address');
const titles={cart:'My Order',delivery:'Delivery',confirmation:'Order confirmed!'};
let pin='', request=0, lastOrder=null, ticker;
function showStep(step){
  clearInterval(ticker);
  for(const id of Object.keys(titles)) $('#'+id).hidden=step!==id;
  $('#order-title').textContent=titles[step];
  $('#track').hidden=!lastOrder;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('#order-title').focus({preventScroll:true});
}
$('.order').onclick=()=>{
  nav(false);
  $('#status').classList.remove('show');
  showStep('cart');
};
$('#checkout').onclick=()=>{
  if(!selected().length)return;
  $('#payable').textContent=total();
  showStep('delivery');
};
$('#edit').onclick=()=>{cancelLookup();showStep('cart');};
function cancelLookup(){
  ++request;
  if($('#locate').disabled)$('#gps-note').textContent='';
  $('#locate').disabled=false;
  $('#locate span').textContent=pin?'Update location':'Use current location';
}
function clearError(){
  address.removeAttribute('aria-invalid');
  $('#address-error').textContent='';
}
function setPin(value,note){
  pin=value;
  cancelLookup();
  clearError();
  $('#gps-note').textContent=note;
  $('#remove-pin').hidden=!pin;
  address.required=!pin;
  $('#address-label').textContent=pin?'Flat, floor or landmark (optional)':'Delivery address';
  address.placeholder=pin?'For example, second floor, blue gate':'House or flat, street, locality, city and PIN code';
}
function resetDestination(){
  address.value='';
  setPin('','');
}
address.oninput=clearError;
$('#remove-pin').onclick=()=>{setPin('','');address.focus();};
$('#locate').onclick=()=>{
  setPin('','Finding your location…');
  const id=request;
  $('#locate').disabled=true;
  $('#locate span').textContent='Locating…';
  const fail=error=>{
    if(id!==request)return;
    const reason=error?.code===1?'Location permission denied.':'Location unavailable.';
    setPin('',reason+' Enter your delivery address below.');
    address.focus();
  };
  if(!navigator.geolocation)return fail();
  try{
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(id!==request)return;
      const value=coords.latitude.toFixed(5)+', '+coords.longitude.toFixed(5);
      const detail='GPS '+value+' (±'+Math.ceil(coords.accuracy)+' m).';
      if(coords.accuracy>100){
        setPin('','This location is too approximate. Enter your full address or try again.');
        return;
      }
      setPin(value,detail+' Add directions below if needed.');
    },fail,{enableHighAccuracy:true,timeout:10000,maximumAge:0});
  }catch{fail();}
};
const duration=15*60*1000;
function updateTracking(){
  const remaining=Math.max(0,Math.ceil((lastOrder.eta-Date.now())/1000));
  const minutes=Math.ceil(remaining/60);
  const stage=remaining===0?3:remaining<=300?2:remaining<=870?1:0;
  $('#arrival').textContent=remaining?'Arriving in '+minutes+(minutes===1?' minute':' minutes'):'Food delivered!';
  $('#countdown').textContent=[Math.floor(remaining/60),remaining%60].map(v=>String(v).padStart(2,'0')).join(':');
  $('#progress-line').style.width=(stage/3*100)+'%';
  $$('#steps li').forEach((li,i)=>{
    li.classList.toggle('reached',i<=stage);
    if(i===stage)li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
  });
  const time=new Date(lastOrder.eta).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
  $('#estimate').textContent=(remaining?'Estimated arrival at ':'Delivered at ')+time;
  if(!remaining)clearInterval(ticker);
}
function trackOrder(){
  if(!lastOrder)return;
  showStep('confirmation');
  $('#receipt-number').textContent='Order #'+lastOrder.number;
  $('#receipt-items').textContent=lastOrder.items;
  $('#destination').textContent='Deliver to '+lastOrder.destination;
  ticker=setInterval(updateTracking,1000);
  updateTracking();
}
$('#track').onclick=trackOrder;
$('#delivery').onsubmit=e=>{
  e.preventDefault();
  if(!selected().length)return;
  const value=address.value.trim();
  if(!pin && value.replace(/\s/g,'').length<8){
    $('#address-error').textContent='Include your house or building, street and locality.';
    address.setAttribute('aria-invalid','true');
    address.focus();
    return;
  }
  const now=Date.now();
  lastOrder={
    number:String(now).slice(-5),
    eta:now+duration,
    items:selected().map(d=>quantities[d.i]+' × '+d.name).join(', ')+' · '+total(),
    destination:[value,pin?'GPS '+pin:''].filter(Boolean).join(' · ')
  };
  resetDestination();
  quantities.fill(0);
  try{localStorage.removeItem(key);}catch{}
  render();
  trackOrder();
};
panel.addEventListener('close',()=>{clearInterval(ticker);resetDestination();});
$('#done').onclick=()=>{panel.close();location.hash='menu';};
$('#close').onclick=()=>panel.close();
$('#browse').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel && e.detail && e.clientX<panel.getBoundingClientRect().left)panel.close();};
$('#copy').onclick=async()=>{
  const list=['Maharaja Hotel · Sample order',...selected().map(d=>quantities[d.i]+' × '+d.name+' — '+rupees(quantities[d.i]*d.price)),'Total '+total()].join('\n');
  try {
    await navigator.clipboard.writeText(list);
    $('#copy').textContent='List copied';
  } catch {
    const box=$('#list-copy');
    box.value=list;
    box.hidden=false;
    box.select();
    $('#copy').textContent='Select and copy below';
  }
};
const toggle=$('#toggle');
function nav(open){
  toggle.setAttribute('aria-expanded',open);
  toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  $('#navigation').classList.toggle('open',open);
  if(open) $('nav a').focus({preventScroll:true});
}
toggle.onclick=()=>nav(toggle.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!toggle.contains(e.target))nav(false);});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))nav(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){nav(false);toggle.focus();}});
const links=$$('nav a');
function setCurrent(){
  const end=window.innerHeight+scrollY>=document.documentElement.scrollHeight-2;
  const active=end?links.at(-1):links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.36).at(-1)||links[0];
  links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',setCurrent,{passive:true});
window.addEventListener('resize',setCurrent);
window.addEventListener('pageshow',setCurrent);
setCurrent();
