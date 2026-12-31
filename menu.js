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
  $('.order').setAttribute('aria-label',count ? 'Room Service, '+count+' items, '+total() : 'Room Service');
  $$('[data-controls]').forEach(el=>el.innerHTML=controls(dishes[el.dataset.controls]));
  $('#lines').innerHTML=count ? selected().map(d=>
    '<div class="line">'+picture(d.i)+'<div><h3>'+d.name+'</h3>'+controls(d)+'</div><strong>'+rupees(d.price*quantities[d.i])+'</strong></div>'
  ).join('') : '<p class="empty">Choose dishes from the menu, then enter your hotel room number to request room service.</p>';
  $('#total').innerHTML='<strong>Estimated total</strong><strong>'+total()+'</strong>';
  $('#total').hidden=$('#checkout').hidden=!count;
  $('#room-list').hidden=!count;
  $('#room-list').textContent='Room Service · '+count+' '+(count===1?'dish':'dishes')+' · '+total();
}
render();

document.addEventListener('click',event=>{
  const btn=event.target.closest('[data-plus],[data-minus],[data-pair]');
  if(!btn) return;
  const {plus,minus,pair}=btn.dataset;
  const ids=pair===undefined ? [Number(plus??minus)] : pairs[pair];
  const delta=minus===undefined ? 1 : -1;
  if(delta===1 && ids.some(i=>quantities[i]>=99)) return announce('Limit of 99 per dish');
  const origin=btn.closest('article,.pair');
  ids.forEach(i=>quantities[i]+=delta);
  render();
  try {localStorage.setItem(key,JSON.stringify(quantities));} catch {}
  const i=ids[0];
  const message=pair!==undefined?'Both dishes added':dishes[i].name+(quantities[i]?' × '+quantities[i]:' removed');
  if(!panel.open){
    announce(message);
    if(delta>0)revealHeader();
  }
  window.hotelMotion?.quantity(origin,delta);
  if(pair===undefined){
    const scope=panel.open?panel:$('#dishes');
    const next=scope.querySelector('[data-'+(minus===undefined?'plus':'minus')+'="'+i+'"]:not(:disabled)') ||
      scope.querySelector('[data-plus="'+i+'"],[data-minus="'+i+'"]') || scope.querySelector('[data-minus]') || $('#browse');
    next.focus({preventScroll:true});
  }
});
function filter(){
  const before=window.hotelMotion?.positions();
  const cat=$('#categories [aria-pressed="true"]').textContent;
  let count=0;
  $$('#dishes article').forEach((el,i)=>{
    const d=dishes[i];
    el.hidden=(cat!=='All' && d.category!==cat) || ($('#veg').checked && !d.veg);
    if(!el.hidden) count++;
  });
  $('#status').classList.remove('show');
  $('#status').textContent=count+(count===1?' dish shown':' dishes shown');
  window.hotelMotion?.reflow(before);
}
$('#categories').addEventListener('click',e=>{
  if(!e.target.matches('button'))return;
  $$('#categories button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));
  filter();
});
$('#veg').onchange=filter;

// Guest requests are composed locally. Only the guest can send the email.
const forms = {booking: 'Room reservation', cart: 'Room Service', service: 'Room details', review: 'Review request'};
const hotelEmail = $('.contact [href^="mailto:"]').getAttribute('href');
const rooms = $$('#room-choices button');
const checkin = $('#checkin');
const checkout = $('#checkout-date');
const guests = $('#guests');
const roomType = $('#room-type');
const hotelDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'});
const dateLabel = new Intl.DateTimeFormat('en-IN', {dateStyle:'medium',timeZone:'UTC'});
let reviewSource;

function showStep(step){
  nav(false);
  $('#status').classList.remove('show');
  for(const id of Object.keys(forms)) $('#'+id).hidden=step!==id;
  $('#order-title').textContent=forms[step];
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('#order-title').focus({preventScroll:true});
}
$('.order').onclick=$('#room-list').onclick=()=>showStep('cart');
$('#checkout').onclick=()=>{
  if(!selected().length)return;
  $('#payable').textContent=total();
  showStep('service');
};
$('#edit').onclick=()=>showStep('cart');
$('#close').onclick=()=>panel.close();
$('#browse').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel && e.detail && e.clientX<panel.getBoundingClientRect().left)panel.close();};
panel.addEventListener('close',()=>{
  for(const f of [$('#booking'),$('#service')]){
    f.reset();
    for(const input of f.querySelectorAll('input'))input.setCustomValidity('');
  }
  $('#request-text').textContent='';
  $('#list-copy').value='';
  $('#email-request').removeAttribute('href');
  if(header.contains(document.activeElement))revealHeader();
});

function dayAfter(date){
  const next=new Date(date+'T00:00:00Z');
  next.setUTCDate(next.getUTCDate()+1);
  return next.toISOString().slice(0,10);
}
function estimateStay(){
  checkin.min=hotelDate.format(new Date());
  checkout.min=dayAfter(checkin.validity.valid?checkin.value:checkin.min);
  const bill=$('#stay-price');
  bill.replaceChildren();
  if(!checkin.validity.valid || !checkout.validity.valid || !guests.validity.valid){
    bill.textContent='Select valid dates and a guest count for an estimate.';
    return;
  }
  const nights=(checkout.valueAsNumber-checkin.valueAsNumber)/86400000;
  const rates=rooms[roomType.selectedIndex].dataset;
  const party=guests.valueAsNumber;
  const rate=party===1?Number(rates.single):Number(rates.double);
  const stay=nights+(nights===1?' night':' nights');
  const label=document.createElement('span');
  const price=document.createElement('strong');
  label.textContent=stay+(party>2?' · Group rate':' · Estimated stay');
  price.textContent=party>2?'Ask reception':rupees(rate*nights);
  bill.append(label,price);
  return {nights,stay,party,price:price.textContent};
}
function openReservation(type){
  roomType.value=type;
  checkin.value=hotelDate.format(new Date());
  checkout.value=dayAfter(checkin.value);
  estimateStay();
  showStep('booking');
}
rooms.forEach(button=>{
  const type=button.dataset.room;
  roomType.add(new Option(type,type));
  button.onclick=()=>openReservation(type);
});
$('#reserve').onclick=()=>openReservation(rooms[0].dataset.room);
checkin.addEventListener('input',()=>{
  if(checkin.validity.valid && checkout.value && checkout.valueAsNumber<=checkin.valueAsNumber){
    checkout.value=dayAfter(checkin.value);
  }
  estimateStay();
});
for(const field of [roomType,checkout,guests])field.addEventListener('input',estimateStay);

function validateField(selector,valid,message){
  const input=$(selector);
  const validate=()=>input.setCustomValidity(input.value && !valid(input.value.trim())?message:'');
  input.addEventListener('input',validate);
  input.addEventListener('change',validate);
  return validate;
}
const validateName=sel=>validateField(sel,value=>/\p{L}/u.test(value),'Enter the guest’s name.');
const validateGuest=validateName('#guest-name');
const validateResident=validateName('#resident-name');
const validatePhone=validateField('#guest-phone',value=>/^\+?[0-9 ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g,'')),'Enter a phone number with 7 to 15 digits.');
const validateRoom=validateField('#room-number',value=>/^[a-z]?\d{1,6}[a-z]?$/i.test(value) && /[1-9]/.test(value),'Enter a room number such as 204 or 204A.');

function review(source,subject,lines){
  reviewSource=source;
  const text=lines.join('\n');
  $('#review-heading').textContent=source==='booking'?'Room reservation':'In-room dining';
  $('#request-text').textContent=text;
  $('#next-step').textContent=source==='booking'
    ? 'Send the draft or call reception. Your stay is booked once the hotel confirms it.'
    : 'Send the draft or call reception to place your order. The hotel will confirm the price and timing.';
  $('#email-request').href=hotelEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
  $('#copy').textContent='Copy request';
  $('#list-copy').hidden=true;
  showStep('review');
}
$('#booking').onsubmit=e=>{
  e.preventDefault();
  validateGuest();
  validatePhone();
  const stay=estimateStay();
  if(!e.currentTarget.reportValidity()||!stay)return;
  review('booking','Room reservation request · '+checkin.value,[
    'Maharaja Hotel Sri Ganganagar',
    'Please confirm availability and the final rate for this stay.',
    '',
    roomType.value+' · '+stay.stay,
    'Check-in  '+dateLabel.format(checkin.valueAsDate),
    'Check-out  '+dateLabel.format(checkout.valueAsDate),
    'Guests  '+stay.party,
    stay.party>2?'Please quote a group rate.':'Estimated stay  '+stay.price,
    '',
    $('#guest-name').value.trim(),
    $('#guest-phone').value.trim()
  ]);
};
$('#service').onsubmit=e=>{
  e.preventDefault();
  validateResident();
  validateRoom();
  if(!e.currentTarget.reportValidity()||!selected().length)return;
  const number=$('#room-number').value.trim();
  const note=$('#service-note').value.trim();
  review('service','Room service request · Room '+number,[
    'Room '+number+' · '+$('#resident-name').value.trim(),
    '',
    ...selected().map(d=>quantities[d.i]+' × '+d.name+' — '+rupees(quantities[d.i]*d.price)),
    'Estimated total  '+total(),
    ...(note?['',note]:[]),
    '',
    'Please confirm availability, final price and arrival time before preparing the order.'
  ]);
};
$('#back-request').onclick=()=>showStep(reviewSource);
$('#copy').onclick=async()=>{
  const text=$('#request-text').textContent;
  try{
    await navigator.clipboard.writeText(text);
    $('#copy').textContent='Request copied';
  }catch{
    const box=$('#list-copy');
    box.value=text;
    box.hidden=false;
    box.select();
    $('#copy').textContent='Select and copy below';
  }
};

// Hide only on deliberate downward movement. Keyboard and open menus stay accessible.
const header=$('#site-header');
const toggle=$('#toggle');
const links=$$('nav a');
let anchorY=Math.max(0,scrollY);
function revealHeader(){
  header.classList.remove('away');
  anchorY=Math.max(0,scrollY);
}
function nav(open){
  toggle.setAttribute('aria-expanded',open);
  toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  $('#navigation').classList.toggle('open',open);
  if(open){
    revealHeader();
    $('nav a').focus({preventScroll:true});
  }
}
toggle.onclick=()=>nav(toggle.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!toggle.contains(e.target))nav(false);});
document.addEventListener('focusin',e=>{
  if(header.contains(e.target))revealHeader();
  else nav(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){
    nav(false);toggle.focus();
  }
});
function setCurrent(){
  const y=Math.max(0,scrollY);
  const end=innerHeight+y>=document.documentElement.scrollHeight-2;
  const active=end?links.at(-1):links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.36).at(-1)||links[0];
  if(!active.hasAttribute('aria-current')){
    links.forEach(a=>a.removeAttribute('aria-current'));
    active.setAttribute('aria-current','location');
  }
  if(panel.open||toggle.getAttribute('aria-expanded')==='true')return;
  if(y<12 || header.querySelector(':focus-visible'))return revealHeader();
  if(header.classList.contains('away')){
    anchorY=Math.max(anchorY,y);
    if(anchorY-y>=9)revealHeader();
  }else{
    anchorY=Math.min(anchorY,y);
    if(y-anchorY>=30){header.classList.add('away');anchorY=y;}
  }
}
window.addEventListener('scroll',setCurrent,{passive:true});
window.addEventListener('resize',()=>{revealHeader();setCurrent();});
window.addEventListener('pageshow',()=>{revealHeader();setCurrent();});
setCurrent();
