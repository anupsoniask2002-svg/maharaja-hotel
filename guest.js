'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const rupees = amount => '₹' + amount.toLocaleString('en-IN');
  const rates = {
    'Deluxe Room': [2875, 3350],
    'Super Deluxe Room': [3475, 3850],
    'Maharaja Suite': [3575, 3950]
  };

  const panel = document.createElement('dialog');
  panel.id = 'order-panel';
  panel.setAttribute('aria-labelledby', 'order-title');
  panel.innerHTML = `
    <div class="guest-top">
      <h2 id="order-title" tabindex="-1" autofocus></h2>
      <button id="close" type="button" aria-label="Close request">
        <svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="m5 5 14 14M5 19 19 5"/></svg>
      </button>
    </div>
    <form id="booking" hidden>
      <label for="room-type">Room type</label>
      <select id="room-type" required></select>
      <div class="guest-dates">
        <div>
          <label for="checkin">Check-in</label>
          <input id="checkin" type="date" aria-describedby="arrival-time" required>
          <small id="arrival-time">From 1 pm</small>
        </div>
        <div>
          <label for="checkout-date">Check-out</label>
          <input id="checkout-date" type="date" aria-describedby="departure-time" required>
          <small id="departure-time">By 11 am</small>
        </div>
      </div>
      <label for="guests">Guests</label>
      <input type="number" id="guests" min="1" step="1" inputmode="numeric" value="1" required>
      <label for="guest-name">Guest name</label>
      <input id="guest-name" autocomplete="name" maxlength="80" required>
      <label for="guest-phone">Phone number</label>
      <input id="guest-phone" type="tel" autocomplete="tel" maxlength="24" placeholder="Include country code if abroad" required>
      <div id="stay-price" class="guest-bill" role="status"></div>
      <button type="submit" class="action">Review reservation</button>
      <p class="guest-note">Reception will confirm availability and the final rate when you contact the hotel.</p>
    </form>
    <div id="review" hidden>
      <button type="button" id="back-request" class="guest-link">← Edit details</button>
      <h3 id="review-heading"></h3>
      <div id="request-text"></div>
      <p id="next-step"></p>
      <a id="email-request" class="action">Open email draft</a>
      <a class="action secondary" href="tel:+911544015955">Call +91 154 401 5955</a>
      <button id="copy" class="guest-link" type="button" aria-live="polite">Copy request</button>
      <textarea id="list-copy" rows="4" readonly aria-label="Request for manual copying" hidden></textarea>
      <p class="guest-note">maharajahotelsgnr@gmail.com</p>
    </div>`;
  const orderTemplate = $('#service-steps');
  if (orderTemplate) panel.append(orderTemplate.content.cloneNode(true));
  document.body.append(panel);

  const titles = { booking: 'Reserve a room', cart: 'Your order', service: 'Room details', review: 'Review request' };
  let previous;
  function show(step) {
    for (const group of panel.children) {
      if (titles[group.id]) group.hidden = group.id !== step;
    }
    $('#order-title').textContent = titles[step];
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    $('#order-title').focus({ preventScroll: true });
  }

  $('#close').onclick = () => panel.close();
  panel.addEventListener('click', event => {
    if (event.target !== panel || !event.detail) return;
    const box = panel.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) panel.close();
  });
  panel.addEventListener('close', () => {
    if (panel.open) return;
    panel.querySelectorAll('form').forEach(form => form.reset());
    panel.querySelectorAll('input').forEach(input => input.setCustomValidity(''));
    $('#request-text').textContent = '';
    $('#list-copy').value = '';
    $('#email-request').removeAttribute('href');
  });

  // Only the guest can send a request. No reservation or order is marked confirmed here.
  function review(source, subject, lines) {
    previous = source;
    const booking = source === 'booking';
    const summary = $('#request-text');
    summary.replaceChildren();
    lines.forEach((line, index) => {
      if (index) summary.append('\n');
      summary.append(line);
    });
    const text = summary.textContent;
    $('#review-heading').textContent = booking ? 'Room reservation' : 'In-room dining';
    $('#next-step').textContent = booking
      ? 'Send the draft or call reception. Your stay is booked once the hotel confirms it.'
      : 'Send the draft or call reception to place your order. The hotel will confirm the price and delivery time.';
    $('#email-request').href = 'mailto:maharajahotelsgnr@gmail.com?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
    $('#copy').textContent = 'Copy request';
    $('#list-copy').hidden = true;
    show('review');
  }
  $('#back-request').onclick = () => show(previous);
  $('#copy').onclick = async () => {
    const text = $('#request-text').textContent;
    try {
      await navigator.clipboard.writeText(text);
      $('#copy').textContent = 'Request copied';
    } catch {
      if (!panel.open || $('#request-text').textContent !== text) return;
      const box = $('#list-copy');
      box.value = text;
      box.hidden = false;
      box.select();
      $('#copy').textContent = 'Select and copy below';
    }
  };

  function validate(selector, valid, message) {
    const field = $(selector);
    const check = () => field.setCustomValidity(field.value && !valid(field.value.trim()) ? message : '');
    field.addEventListener('input', check);
    field.addEventListener('change', check);
    return check;
  }
  const validateName = field => validate(field, v => /\p{L}/u.test(v), 'Enter the guest’s name.');
  const validGuest = validateName('#guest-name');
  const validPhone = validate('#guest-phone', value =>
    /^\+?[\d ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g,'')),
    'Enter a phone number with 7 to 15 digits.');

  const dateInIndia = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const dateLabel = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' });
  const today = () => dateInIndia.format(new Date());
  const nextDay = iso => new Date(Date.parse(iso) + 86400000).toISOString().slice(0,10);
  const arrival = $('#checkin');
  const departure = $('#checkout-date');
  const guests = $('#guests');
  const type = $('#room-type');
  Object.keys(rates).forEach(name => type.add(new Option(name, name)));

  function dateRange(start, end) {
    start.min = today();
    end.min = nextDay(start.value && start.validity.valid ? start.value : start.min);
  }

  function bindDates(start, end) {
    start.required = end.required = true;
    start.max = '9999-12-30';
    end.max = '9999-12-31';
    dateRange(start, end);
    start.addEventListener('input', () => {
      dateRange(start, end);
      if (start.validity.valid && end.value && end.value <= start.value) end.value = end.min;
    });
  }
  bindDates(arrival, departure);
  function estimate() {
    dateRange(arrival, departure);
    const bill = $('#stay-price');
    if (!arrival.validity.valid || !departure.validity.valid || !guests.validity.valid) {
      bill.textContent = 'Choose valid dates and a guest count for an estimate.';
      return;
    }
    const party = guests.valueAsNumber;
    const nights = (departure.valueAsNumber - arrival.valueAsNumber) / 86400000;
    const stay = nights + (nights === 1 ? ' night' : ' nights');
    const price = party > 2 ? 'Ask reception' : rupees(rates[type.value][party - 1] * nights);
    const amount = document.createElement('strong');
    amount.textContent = price;
    bill.replaceChildren(stay + (party > 2 ? ' · Group rate' : ' · Estimated stay'), amount);
    return { stay, party, price };
  }
  [arrival, departure, type, guests].forEach(field => field.addEventListener('input', estimate));

  function reserve(name, start = today(), end = nextDay(start), party = '1') {
    type.value = Object.hasOwn(rates, name) ? name : 'Deluxe Room';
    arrival.value = start;
    departure.value = end;
    guests.value = party;
    estimate();
    show('booking');
  }
  document.querySelectorAll('button[data-book]').forEach(button => {
    button.setAttribute('aria-haspopup', 'dialog');
    if (!button.closest('#stay-search')) button.addEventListener('click', () => reserve(button.dataset.book));
  });
  const search = $('#stay-search');
  if (search) {
    const fields = search.elements;
    const start = fields.namedItem('arrival');
    const end = fields.namedItem('departure');
    const party = fields.namedItem('guests');
    if (!start.value) start.value = today();
    if (!end.value) end.value = nextDay(start.value);
    bindDates(start, end);
    search.addEventListener('submit', event => {
      event.preventDefault();
      dateRange(start, end);
      if (search.reportValidity()) reserve('', start.value, end.value, party.value);
    });
  }

  $('#booking').onsubmit = event => {
    event.preventDefault();
    validGuest();
    validPhone();
    const stay = estimate();
    if (!event.currentTarget.reportValidity() || !stay) return;
    review('booking', 'Room reservation request · ' + arrival.value, [
      'Maharaja Hotel Sri Ganganagar',
      'Please confirm availability and the final rate for this stay.', '',
      type.value + ' · ' + stay.stay,
      'Check-in  ' + dateLabel.format(arrival.valueAsDate),
      'Check-out  ' + dateLabel.format(departure.valueAsDate),
      'Guests  ' + stay.party,
      stay.party > 2 ? 'Please quote a group rate.' : 'Estimated stay  ' + stay.price,
      '', $('#guest-name').value.trim(), $('#guest-phone').value.trim()
    ]);
  };

  if (!orderTemplate) return;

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
  const key = 'maharaja-menu-v1';
  const pairs = [[4,6], [1,8], [5,7]];
  let quantities = dishes.map(() => 0);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) quantities = quantities.map((_, i) =>
      Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] <= 99 ? saved[i] : 0);
  } catch { /* Private browsing may disable storage. */ }
  const selected = () => dishes.filter(d => quantities[d.i]);
  const total = () => rupees(dishes.reduce((sum,d) => sum + d.price * quantities[d.i], 0));

  function controls(d) {
    const n = quantities[d.i];
    if (!n) return `<button class="dish-add" data-plus="${d.i}" aria-label="Add ${d.name}">Add +</button>`;
    return `<div class="dish-step">
      <button data-minus="${d.i}" aria-label="Decrease ${d.name}">−</button>
      <span>${n}</span>
      <button data-plus="${d.i}" aria-label="Increase ${d.name}" ${n >= 99 ? 'disabled' : ''}>+</button>
    </div>`;
  }
  // All menu markup below uses only the in-file dish list and integer quantities.
  const photo = d => `<img class="dish-thumb" src="assets/dishes/${d.i}.webp" width="96" height="96" loading="lazy" alt="">`;
  const mark = d => `<span class="diet ${d.veg ? '' : 'meat'}" role="img" aria-label="${d.veg ? 'Vegetarian' : 'Non-vegetarian'}"></span>`;
  const categories = [...document.querySelectorAll('#categories button')];
  $('#dishes').innerHTML = categories.slice(1).map(category => `
    <section class="dish-section">
      <h3>${category.textContent}</h3>
      ${dishes.filter(d => d.category === category.textContent).map(d => `
        <article class="dish-item" data-dish="${d.i}">
          ${photo(d)}
          <div><h4>${mark(d)}${d.name}</h4><p>${d.description}</p></div>
          <div class="dish-price"><strong>${rupees(d.price)}</strong><div data-controls="${d.i}"></div></div>
        </article>`).join('')}
    </section>`).join('');
  $('#pairings').innerHTML = pairs.map(([a,b],i) => {
    const first = dishes[a], second = dishes[b];
    return `<article class="dish-pair">
      <div class="pair-intro">
        <div class="pair-photos">${photo(first)}${photo(second)}</div>
        <h3>${mark(first)}${first.name} &amp; ${second.name}</h3>
      </div>
      <div class="dish-price"><strong>${rupees(first.price + second.price)}</strong>
        <button class="dish-add" data-pair="${i}" aria-label="Add ${first.name} and ${second.name}">Add both +</button>
      </div>
    </article>`;
  }).join('');

  const status = $('#menu-status');
  const tray = $('#room-list');
  function renderOrder() {
    const count = quantities.reduce((a,b) => a+b, 0);
    tray.parentElement.hidden = !count;
    $('#count').textContent = count;
    tray.querySelector('strong').textContent = total();
    tray.setAttribute('aria-label', `View order, ${count} ${count === 1 ? 'dish' : 'dishes'}, ${total()}`);
    document.querySelectorAll('[data-controls]').forEach(ctrl => {
      ctrl.innerHTML = controls(dishes[ctrl.dataset.controls]);
    });
    $('#lines').innerHTML = count ? selected().map(d => `
      <div class="tray-line">
        ${photo(d)}
        <div>
          <h3>${d.name}</h3>
          <div class="dish-price">${controls(d)}<strong>${rupees(d.price*quantities[d.i])}</strong></div>
        </div>
      </div>`).join('') : '<p>Your order is empty. Choose dishes from the menu.</p>';
    $('#total').innerHTML = `<span>Estimated total</span><strong>${total()}</strong>`;
    $('#total').hidden = $('#checkout').hidden = !count;
    document.querySelectorAll('[data-pair]').forEach(button => {
      button.disabled = pairs[button.dataset.pair].some(i => quantities[i] >= 99);
    });
  }
  renderOrder();
  function changeOrder(event) {
    const button = event.target.closest('[data-plus],[data-minus],[data-pair]');
    if (!button) return;
    const { plus, minus, pair } = button.dataset;
    const ids = pair === undefined ? [Number(plus ?? minus)] : pairs[pair];
    const amount = minus === undefined ? 1 : -1;
    if (ids.some(i => quantities[i] + amount > 99 || quantities[i] + amount < 0)) return;
    ids.forEach(i => quantities[i] += amount);
    try { localStorage.setItem(key, JSON.stringify(quantities)); } catch {}
    renderOrder();
    const index = ids[0];
    status.textContent = pair !== undefined ? 'Pair added. Estimated total ' + total() :
      dishes[index].name + (quantities[index] ? ' × ' + quantities[index] : ' removed') + '. Estimated total ' + total();
    if (pair !== undefined) {
      if (button.disabled) tray.focus();
      return;
    }
    const scope = panel.open ? $('#cart') : $('#dishes');
    const next = scope.querySelector(`[data-${amount > 0 ? 'plus' : 'minus'}="${index}"]:enabled`)
      || scope.querySelector(`[data-plus="${index}"], [data-minus="${index}"]`)
      || scope.querySelector('[data-minus]') || $('#browse');
    next.focus({ preventScroll: true });
  }
  $('#room-service').addEventListener('click', changeOrder);
  $('#cart').addEventListener('click', changeOrder);

  function filter() {
    const active = categories.find(b => b.getAttribute('aria-pressed') === 'true').textContent;
    const veg = $('#veg').checked;
    let count = 0;
    document.querySelectorAll('[data-dish]').forEach(item => {
      const d = dishes[item.dataset.dish];
      item.hidden = (active !== 'All' && d.category !== active) || (veg && !d.veg);
      if (!item.hidden) count++;
    });
    document.querySelectorAll('.dish-section').forEach(section => {
      section.hidden = !section.querySelector('[data-dish]:not([hidden])');
    });
    $('#sets').hidden = active !== 'All';
    $('#dishes').classList.toggle('filtered', active !== 'All');
    document.querySelectorAll('.dish-pair').forEach((item,i) => {
      item.hidden = veg && pairs[i].some(id => !dishes[id].veg);
    });
    status.textContent = count + (count === 1 ? ' dish shown' : ' dishes shown');
  }
  categories.forEach(button => button.onclick = () => {
    categories.forEach(b => b.setAttribute('aria-pressed', b === button));
    filter();
  });
  $('#veg').onchange = filter;
  filter();

  tray.onclick = () => show('cart');
  $('#checkout').onclick = () => {
    if (!selected().length) return;
    $('#payable').textContent = total();
    show('service');
  };
  $('#edit').onclick = () => show('cart');
  $('#browse').onclick = () => {
    panel.close();
    categories.find(b => b.getAttribute('aria-pressed') === 'true').focus();
  };

  const validResident = validateName('#resident-name');
  const validRoom = validate('#room-number', value =>
    /^[a-z]?\d{1,6}[a-z]?$/i.test(value) && /[1-9]/.test(value),
    'Enter your room number, for example 204 or 204A.');
  function reviewDish(d) {
    const line = document.createElement('span');
    line.className = 'review-dish';
    line.innerHTML = photo(d);
    line.append(quantities[d.i] + ' × ' + d.name + ' — ' + rupees(quantities[d.i] * d.price));
    return line;
  }
  $('#service').onsubmit = event => {
    event.preventDefault();
    validResident();
    validRoom();
    if (!event.currentTarget.reportValidity() || !selected().length) return;
    const number = $('#room-number').value.trim();
    const note = $('#service-note').value.trim();
    review('service', 'Room service request · Room ' + number, [
      'Room ' + number + ' · ' + $('#resident-name').value.trim(), '',
      ...selected().map(reviewDish),
      'Estimated total  ' + total(), ...(note ? ['', note] : []), '',
      'Please confirm availability, the final price and delivery time.'
    ]);
  };
})();
