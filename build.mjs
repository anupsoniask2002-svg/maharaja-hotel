// Generate all nine static entry points. Run with node build.mjs.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=file=>readFileSync(file,'utf8')
const pages={index:'Home',rooms:'Rooms & suites',dining:'Dining',gallery:'Gallery',facilities:'Facilities',about:'About us',location:'Location',contact:'Contact',order:'Room service'}
const hotel='Maharaja Hotel'
const phone='+91 154 401 5955', tel='tel:+911544015955'
const email='maharajahotelsgnr@gmail.com'
const maps='https://www.google.com/maps/place/Maharaja+Hotel+Sri+Ganganagar,+Suratgarh+Rd,+Hardeep+Colony,+Sri+Ganganagar,+Rajasthan+335001/data=!4m2!3m1!1s0x3917b53ce235d2f1:0xfd64d460783d3ca9!18m1!1e1?hl=en'
const directions='https://www.google.com/maps/dir/?api=1&amp;destination=29.9074206%2C73.8750729'
const reviews='https://www.google.com/travel/hotels/entity/CgsIqfn0wYeMtbL9ARAB/reviews?hl=en'
const address='Suratgarh Road, Hardeep Colony,<br>Sri Ganganagar, Rajasthan 335001, India'
const glyphs={
 home:'M3 11L12 3l9 8M5 10v11h5v-7h4v7h5V10',
 dining:'M4 3v5q0 3 3 3t3-3V3M7 3v18M19 21V3q-5 3-5 11h5',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.3',
 facilities:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 arrow:'M3 12h18m-7-7 7 7-7 7',
 back:'M21 12H3m7-7-7 7 7 7',
 close:'M5 5l14 14M5 19 19 5',
 external:'M5 19 19 5M5 5h14v14',
 next:'m9 5 7 7-7 7',
 prev:'m15 5-7 7 7 7',
 down:'m6 9 6 6 6-6',
 phone:'M4 3h4l2 5-2.5 2.5a15 15 0 0 0 6 6L16 14l5 2v4a2 2 0 0 1-2 2A19 19 0 0 1 2 5a2 2 0 0 1 2-2Z',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-4-5-3 7-7 3 3-7Z',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h.2M8 17h1m3 0h1',
 guests:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M17 5a4 4 0 0 1 0 7m2 3q3 1 3 5',
 gallery:'M3 4h18v16H3ZM3 16l5-5 5 5 3-3 5 5M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
 expand:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
 minibar:'M6 3h12v18H6zM6 10h12M9 6v1m0 6v3',
 bed:'M3 20V5m0 12h18v3m0-3v-5a2 2 0 0 0-2-2h-8v7M9 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
 wifi:'M2 8q10-9 20 0M5 12q7-6 14 0m-11 4q4-4 8 0m-4 4h.01',
 bell:'M2 18h20M4 18a8 8 0 1 1 16 0M12 10V7m-2 0h4M4 21h16',
 cup:'M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M3 21h16M8 6l-1-3m6 3-1-3',
 power:'M14 2 4 14h7l-1 8 10-12h-7Z',
 tv:'M3 5h18v13H3ZM9 21h6m-3-3v3',
 shirt:'M8 3Q12 10 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5Z',
 desk:'M2 12h20M5 12v9m14-9v9M5 16h14M9 12V8m-4 0 2-5h4l2 5Z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2',
 lift:'M3 3h18v18H3Zm4 13V8m-2 2 2-2 2 2m8-2v8m-2-2 2 2 2-2',
 car:'M4 17v3m16-3v3M2 17v-5l2-2 2-5h12l2 5 2 2v5ZM4 10h16M6 14h2m8 0h2',
 case:'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2ZM9 7V4h6v3M7 7v13M17 7v13',
 window:'M3 3h18v18H3ZM12 3v18M6 11l3-3m6 8 3-3'
}
const icon=(key)=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyphs[key]+'"/></svg>'
const ornament='<div class="ornament" aria-hidden="true"><svg><use href="#lotus"/></svg></div>'
const sprig='<svg aria-hidden="true"><use href="#sprig"/></svg>'
const menuIcons={index:'home',rooms:'bed',dining:'dining',gallery:'gallery',facilities:'facilities',about:'info',location:'pin',contact:'phone',order:'bell'}
const logo='<a class="brand" href="index.html" aria-label="Maharaja Hotel home"><img width="54" height="50" src="assets/palace.svg" alt=""><span>Maharaja<small>Hotel</small></span></a>'
const outside=' target="_blank" rel="noopener noreferrer"'
const action=(link,label,ic='arrow',cls='')=>'<a class="action '+cls+'" href="'+link+'"'+(link.startsWith('https:')?outside:'')+'>'+label+icon(ic)+'</a>'
const reserve=(s='Reserve a room',name='')=>'<button class="action" type="button" data-book="'+name+'" aria-haspopup="dialog">'+icon('calendar')+s+'</button>'
const photos={
 suite:['Maharaja Suite','A double bed with a grey upholstered headboard and a wooden room divider'],
 super:['Super Deluxe Room','A double bed, dressing table and two armchairs beside the window'],
 seating:['Double room with red armchairs','A double bed with red cushions beside two red armchairs and a table'],
 beds:['Twin beds','Two beds beside a wooden partition in a guest room'],
 twin:['Twin room','Twin beds and a bedside lamp against wood panelling'],
 'suite-angle':['Guest room detail','Bed and wooden partition viewed from the window'],
 deluxe:['Welcome touches','Towels folded on a double bed with red cushions'],
 bath:['Guest bathroom','A tiled bathroom with a glass shower enclosure'],
 entrance:['Madira entrance','The walkway to the hotel bar'],
 facade:['The hotel entrance','Front view of the hotel and its entrance from Suratgarh Road'],
 sign:['Maharaja Hotel','The Maharaja sign above the glass hotel facade'],
 restaurant:['The restaurant','Set tables and upholstered chairs in the softly lit restaurant'],
 dining:['Dining room','Lounge seating and tables around the circular ceiling lights'],
 lounge:['Madira Bar','Warm wood panelling, chairs and cocktail tables at Madira Bar'],
 bar:['Bar counter','The red bar counter with illuminated shelves'],
 table:['A table for friends','A long dining table set with plates and glasses'],
 booth:['Dining booth','A wooden table with wraparound bench seating'],
 desk:['Reception','The reception counter beside the hotel entrance'],
 lobby:['Lobby lounge','Seating area in the lobby with marble floors and dark wooden walls'],
 corridor:['Guest floor','The corridor leading to the guest rooms'],
 tea:['Tea and coffee','An electric kettle and cups set out for guests'],
 starter:['From the tandoor','A grilled starter with sliced vegetables and chutney'],
 rice:['Biryani','A bowl of spiced rice garnished with onions and nuts'],
 curry:['Curry and chutney','A curry garnished with ginger, served with green chutney and onions']
}
const dim={facade:2133,corridor:2133,suite:675,tea:675,sign:675,'suite-angle':676,beds:676,bath:676,entrance:676,desk:676,lobby:676,starter:901,rice:901,curry:799,table:683,dining:683}
function imageData(name){
 const w=['table','dining'].includes(name)?1024:1200
 const widths=[600,w]
 if(['restaurant','lounge','suite-angle','lobby'].includes(name))widths.push(1920)
 const url=n=>'assets/photos/'+name+'-'+n+'.webp'
 return {src:url(w),w,h:dim[name]||800,set:widths.map(n=>url(n)+' '+n+'w').join(', '),alt:photos[name][1],title:photos[name][0]}
}
function photo(name,sizes='(max-width: 760px) 92vw, 46vw',priority=false){
 const a=imageData(name)
 return `<img width="${a.w}" height="${a.h}" src="${a.src}" srcset="${a.set}" sizes="${sizes}" alt="${a.alt}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async">`
}
function head(title,sub=''){
 return `<div class="page-head wrap">${ornament}<h1>${title}</h1>${sub?'<p>'+sub+'</p>':''}</div>`
}
function layout(key,description,body){
 const title=(key==='index'?'':pages[key]+' | ')+hotel+' · Sri Ganganagar'
 const shortcuts=['index','rooms','dining','location'].map(p=>`<a href="${p}.html"${p===key?' aria-current="page"':''}>${p==='rooms'?'Rooms':p==='location'?'Visit Us':pages[p]}</a>`).join('')
 const links=Object.entries(pages).map(([p,name])=>`<a href="${p}.html"${p===key?' aria-current="page"':''}>${icon(menuIcons[p])}${p==='rooms'?'Rooms':name}</a>`).join('')
 return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fff2d8">
  <meta name="robots" content="noindex">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="assets/palace.svg">
  <link rel="preload" as="font" type="font/woff2" href="assets/serif.woff2" crossorigin>
  <link rel="stylesheet" href="style.css?v=13">
  <link rel="stylesheet" href="guest.css?v=2">
  <link rel="stylesheet" href="motion.css?v=6">
  <script defer src="site.js?v=2"></script>
  <script defer src="guest.js?v=2"></script>
  <script defer src="motion.js?v=4"></script>
</head>
<body class="page-${key}">
  <svg xmlns="http://www.w3.org/2000/svg" class="symbols" aria-hidden="true">${read('templates/floral.svg')}</svg>
  <a class="skip" href="#main">Skip to content</a>
  <header id="site-header">
    <div class="wrap mast">
      ${logo}
      <div class="shortcuts">${shortcuts}</div>
      <div class="quick">
       ${key==='index'?`<a class="action" href="order.html">${icon('bell')}Room Service</a>`:reserve('Reserve a Room')}
       <button type="button" id="toggle" aria-controls="site-menu" aria-expanded="false" aria-label="Open menu"><span></span><span></span><span></span></button>
       <nav id="site-menu" aria-label="Main" hidden>${links}</nav>
      </div>
    </div>
  </header>
  <div class="leaves" aria-hidden="true">${'<svg><use href="#leaf"/></svg>'.repeat(6)}</div>
  <main id="main" tabindex="-1">${body}</main>
  <footer>
   <div class="foot-band"><div class="wrap foot">
    <div><h2>Maharaja Hotel</h2><p>${address}</p><a class="text-link" href="${directions}"${outside}>Get directions ${icon('external')}</a></div>
    <div><h2>Explore</h2><div class="foot-links">${['rooms','dining','facilities','gallery','about','location','contact'].map(k=>'<a href="'+k+'.html">'+pages[k]+'</a>').join('')}</div></div>
    <div><h2>Reception</h2><a class="foot-contact" href="${tel}">${icon('phone')}${phone}</a><a class="foot-contact" href="mailto:${email}">${icon('mail')}${email}</a></div>
   </div></div>
   <div class="trim" aria-hidden="true"></div>
   <div class="wrap bottom">${logo}<p>Room reservations and dining requests are confirmed by the hotel.</p><a href="#site-header" data-top>Back to top ↑</a></div>
  </footer>
</body>
</html>`
}
const render=(key,desc,body)=>writeFileSync(key+'.html',layout(key,desc,body))
const lightbox=`<dialog class="viewer" aria-label="Photo viewer">
  <div class="viewer-top"><span data-photo-count></span><button data-dismiss aria-label="Close photo">${icon('close')}</button></div>
  <div class="view-photo"></div>
  <div class="viewer-caption"><button data-way="-1" aria-label="Previous photo">${icon('prev')}</button><p aria-live="polite"></p><button data-way="1" aria-label="Next photo">${icon('next')}</button></div>
</dialog>`
function zoomable(name,sizes,priority,title=photos[name][0]){
 return `<button type="button" class="zoom" data-title="${title}" aria-label="Enlarge ${title}" aria-haspopup="dialog">${photo(name,sizes,priority)}<span>${icon('expand')}</span></button>`
}
const slides=['suite','restaurant','super','lounge'].map(imageData)
const dateField=(key,label)=>`<label class="date-field">${icon('calendar')}<span>${label}</span><input type="date" name="${key}" aria-label="${label}" required></label>`
const homeCards=[['rooms','super','Rooms & suites'],['dining','restaurant','Dining & bar'],['gallery','lobby','Hotel gallery']]
render('index','Explore the rooms, restaurant and Madira Bar at Maharaja Hotel on Suratgarh Road in Sri Ganganagar, Rajasthan.',`
  <section class="hero" aria-label="Maharaja Hotel" aria-roledescription="carousel">
   <div class="hero-copy">
     ${ornament}
     <h1>Maharaja <span>${sprig}Hotel${sprig}</span></h1>
     <p>Rooms, Restaurant &amp; Madira Bar<br>
       <a class="place" href="location.html">${icon('pin')}Suratgarh Road, Sri Ganganagar</a>
     </p>
     ${reserve('Reserve a Room')}
   </div>
   <div class="panorama">
     <div class="hero-photos" data-slides='${JSON.stringify(slides)}'>${photo('suite','(max-width:700px) 92vw, 49vw',true)}</div>
     <div class="slider-tools">
       <a class="slide-caption" aria-live="polite" href="gallery.html">Maharaja Suite</a>
       <div class="slider-controls"><button data-slide="-1" aria-label="Previous view">${icon('prev')}</button><span class="slide-count"><b>01</b><i></i>04</span><button data-slide="1" aria-label="Next view">${icon('next')}</button></div>
     </div>
   </div>
  </section>
  <div class="trim" aria-hidden="true"></div>
  <div class="wrap stay-wrap">
    <form id="stay-search" aria-label="Plan your stay">
     ${dateField('arrival','Check-in')}${dateField('departure','Check-out')}
     <label class="guest-field">${icon('guests')}<span>Guests</span><select name="guests" aria-label="Guests">${[1,2,3,4,5,6].map(n=>'<option value="'+n+'">'+n+' guest'+(n===1?'':'s')+'</option>').join('')}</select>${icon('down')}</label>
     <button class="action" type="submit">Check rates ${icon('arrow')}</button>
    </form>
  </div>
  <section class="wrap discover">
    <h2 class="floral">${sprig}Discover Maharaja${sprig}</h2>
    <div class="features">${homeCards.map(([page,pic,title])=>`<a href="${page}.html"><div class="feature-img">${photo(pic,'(max-width:680px) 90vw, 30vw')}</div><h3>${title}${icon('arrow')}</h3></a>`).join('')}</div>
    <div class="home-note"><p>28 rooms on Suratgarh Road, with free Wi-Fi, on-site parking and 24-hour room service.</p><a class="text-link" href="facilities.html">See all facilities ${icon('arrow')}</a></div>
  </section>`)


const rooms=[
 ['Maharaja Suite','suite','A wooden screen separates the sleeping area from the desk in this connecting suite.','3,575','3,950'],
 ['Super Deluxe Room','super','A double bed and a pair of armchairs by the window give you a quiet spot for morning tea.','3,475','3,850'],
 ['Deluxe Room','seating','A double room with a writing desk, a television and space to settle in between outings.','2,875','3,350']
]
render('rooms','Compare Maharaja Suite, Super Deluxe and Deluxe room photographs and nightly rates. Request dates with reception.',`
  ${head('Rooms &amp; suites','Check-in from 1 pm · Check-out by 11 am')}
  <div class="wrap room-list">
    ${rooms.map(([name,pic,desc,one,two],i)=>`<article class="room split">
      ${pic==='seating'?'<figure>'+zoomable(pic,undefined,false,'Deluxe Room · Representative photo')+'<figcaption class="terms">Representative room photo</figcaption></figure>':zoomable(pic,undefined,!i)}
      <div><h2>${name}</h2><p>${desc}</p>
       <dl class="tariff"><div><dt>Single occupancy</dt><dd>₹${one}</dd></div><div><dt>Double occupancy</dt><dd>₹${two}</dd></div></dl>
       <p class="terms">Per night · Reception confirms the final rate.</p>
       ${reserve('Reserve this room',name)}
      </div>
     </article>`).join('')}
    <aside class="fine-print"><p>Photos show representative rooms. Layouts may vary. An additional guest is listed at ₹600 per night. Please check capacity with reception.</p>
      <a class="text-link" href="facilities.html">Room facilities ${icon('arrow')}</a>
    </aside>
  </div>${lightbox}`)
const groups=[
 ['Rooms',['suite','super','seating','beds','bath','tea','deluxe','twin','suite-angle']],
 ['Dining',['restaurant','table','dining','booth','lounge','bar','starter','rice','curry']],
 ['Hotel',['facade','sign','entrance','desk','lobby','corridor']]
]
render('gallery','See real photographs of guest rooms, reception, the dining room, Madira Bar and the hotel entrance.',`
  ${head('Photo gallery','A look inside Maharaja Hotel')}
  <div class="wrap collection">
    <div class="tabs" role="group" aria-label="Filter photos">${['All',...groups.map(g=>g[0])].map((s,i)=>`<button type="button" data-filter="${s}" aria-pressed="${!i}">${s}</button>`).join('')}</div>
    <span class="sr" id="live-count" role="status"></span>
    ${groups.map(([name,list],i)=>`<section data-group="${name}"><h2>${['Guest rooms','Dining &amp; bar','Around the hotel'][i]}</h2>
      <div class="photos">${list.map((pic,j)=>`<figure>${zoomable(pic,'(max-width:600px) 92vw, (max-width:900px) 46vw, 31vw',!i&&!j)}<figcaption>${photos[pic][0]}</figcaption></figure>`).join('')}</div>
    </section>`).join('')}
  </div>${lightbox}`)
render('dining','Visit the restaurant or Madira Bar at Maharaja Hotel in Sri Ganganagar. See the dining spaces and call about a table.',`
  ${head('Dining &amp; bar','A family meal, a table for two or an evening at Madira.')}
  <div class="wrap stories">
    <section class="split">${zoomable('restaurant',undefined,true)}<div>
     <h2>The restaurant</h2><p>Settle into a booth for a quiet lunch or gather around a larger table for dinner. Share grilled starters, fragrant rice and a curry from the kitchen.</p>
     <p>For a group meal or a dietary request, call ahead to plan with the team.</p>
     ${action(tel,'Call about a table','phone')}
    </div></section>
    <div class="dish-triptych">${['starter','rice','curry'].map(n=>zoomable(n,'31vw')).join('')}</div>
    <section class="split reverse">${zoomable('lounge')}<div>
     <h2>Madira Bar</h2><p>Just off the hotel entrance, Madira has small tables, lounge seating and a red-lit bar. Meet friends here for a drink and a bite to eat.</p>
     <a class="text-link" href="location.html">Find the hotel ${icon('arrow')}</a>
    </div></section>
    <section class="split">${zoomable('table')}<div>
      <h2>Dining in your room</h2><p>Room service is available 24 hours a day for hotel guests. Have your room number ready when you contact reception. The kitchen will confirm what’s available and how long it will take.</p>
      ${action('order.html','Room service','bell','secondary')}
    </div></section>
  </div>${lightbox}`)
const amenities=[
 ['Hotel services',[['clock','24-hour reception'],['wifi','Free Wi-Fi'],['car','Free parking'],['lift','Lift access'],['case','Luggage storage'],['power','Power backup']]],
 ['In your room',[['bed','Daily housekeeping'],['desk','Work desk'],['tv','LCD television'],['cup','Tea & coffee maker'],['window','Soundproof windows'],['shirt','Same-day laundry']]],
 ['Food & drink',[['bell','24-hour room service'],['cup','Restaurant & bar'],['minibar','In-room minibar']]]
]
render('facilities','Free Wi-Fi, parking, 24-hour room service, guest room amenities and hotel services at a glance.',`
  ${head('Hotel facilities')}
  <div class="wrap facilities">
    ${amenities.map(([heading,items])=>`<section><h2>${heading}</h2><ul>${items.map(([ic,label])=>`<li>${icon(ic)}${label}</li>`).join('')}</ul></section>`).join('')}
    <div class="fine-print"><p>Hair dryers and daily newspapers are also available. Please ask reception about laundry charges and accessibility needs.</p>${action('contact.html','Contact reception','arrow','secondary')}</div>
  </div>`)
const quotes=[
 ['Himanshu N.','Oct 2024',4,'On a business trip, he appreciated the comfortable room, attentive dinner service and reasonable prices.'],
 ['Hemant H.','Jul 2022',5,'He highlighted the spacious, clean room, helpful reception staff and breakfast.'],
 ['Mandeep S.','Sep 2022',4,'He liked the location, food and helpful staff, though mosquitoes interrupted his sleep.']
]
render('about','Meet Maharaja Hotel on Suratgarh Road. Read the Google rating and summaries of verified guest feedback.',`
  ${head('About Maharaja')}
  <div class="wrap">
    <section class="split about-intro"><div class="picture">${photo('lobby',undefined,true)}</div>
      <div><h2>Our hotel in Sri Ganganagar</h2><p>Maharaja is a 28-room hotel on Suratgarh Road, near Nishan Singh Petrol Pump. Our rooms range from a Deluxe double to the connecting Maharaja Suite.</p>
      <p>Start the day with tea in your room, meet over lunch in the restaurant or spend an evening at Madira Bar. Reception is open around the clock.</p>
      <a class="text-link" href="gallery.html">Look around ${icon('arrow')}</a></div>
    </section>
    <section class="guest-reviews">
      <div class="review-head"><h2>Guest reviews</h2>
       <a class="rating" href="${reviews}"${outside}><b>4.1 <span aria-hidden="true">★</span></b><span>Google rating<br>1,400+ reviews</span>${icon('external')}</a>
      </div>
      <p class="terms">Guest feedback from <a href="https://www.makemytrip.com/hotels/review-of-hotel_maharaja-details-sri_ganganagar.html"${outside}>MakeMyTrip</a>, summarized below.</p>
      <div class="review-list">${quotes.map(([name,date,n,review])=>`<article><span role="img" class="stars" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span><p>${review}</p><b>${name}</b> · ${date}</article>`).join('')}</div>
    </section>
  </div>`)
const locate=`<div class="where-actions">${action(directions,'Get directions','compass')}${action(maps,'View on map','external','secondary')}</div>`
render('location','Get directions to Maharaja Hotel on Suratgarh Road in Hardeep Colony, Sri Ganganagar, near Nishan Singh Petrol Pump.',`
  ${head('Find us')}
  <section class="wrap split location">
    <div class="picture">${photo('facade',undefined,true)}</div>
    <div><h2>Maharaja Hotel</h2>
     <address>${address}</address>
     <p>Follow NH 62 to Nishan Singh Petrol Pump. Look for the blue glass building with the Maharaja Hotel sign above the main entrance.</p>
     ${locate}
     <button class="text-link" type="button" data-address>Copy address</button><span class="sr" role="status" id="address-status"></span>
     <a class="call-link" href="${tel}">${icon('phone')}Call reception for directions</a>
    </div>
  </section>`)
const numbers=[phone,'+91 154 246 2955','+91 154 246 3955','+91 80946 54955','+91 94624 86955']
const numbersList=(i,j)=>numbers.slice(i,j).map(n=>`<a href="tel:${n.replaceAll(' ','')}">${icon('phone')}${n}</a>`).join('')
render('contact','Contact Maharaja Hotel reception for reservations, dining, group stays or directions in Sri Ganganagar.',`
  ${head('Contact us','Reception is open 24 hours a day.')}
  <div class="wrap contact-layout">
   <section class="directory">
    <div><h2>Reception</h2>${numbersList(0,3)}</div>
    <div><h2>Mobile</h2>${numbersList(3)}</div>
    <div><h2>Email</h2><a href="mailto:${email}">${icon('mail')}${email}</a></div>
   </section>
   <section class="contact-address">
     <div class="picture">${photo('desk',undefined,true)}</div>
     <h2>Maharaja Hotel</h2><address>${address}</address>
     <p>Near Nishan Singh Petrol Pump on NH 62</p>
     <a class="text-link" href="location.html">Location &amp; directions ${icon('arrow')}</a>
   </section>
  </div>`)
render('order','Request in-room dining from Maharaja Hotel reception. Browse dishes and review your room service request.',read('templates/order.html'))
