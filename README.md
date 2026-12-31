# Maharaja Hotel Sri Ganganagar

[Open the website](https://anupsoniask2002-svg.github.io/maharaja-hotel/)

An illustrated hotel website built with HTML, CSS and JavaScript. Guests can request a room reservation or choose dishes for in-room dining.

![Illustrated palace and elephant](assets/scene.webp)

## Room reservations

Select **Reserve a Room** or choose a category in **Rooms & Suites**. Enter check-in and checkout dates, the number of guests, a name and a phone number. Dates use the hotel's time zone in India. The form estimates the cost of one room for one or two guests. Larger groups can request a quote.

## Room service

Select dishes in **Dining**, then open **Room Service**. Check the quantities, enter the room number and name on the reservation, and add any special requests. Dishes and prices are examples.

## How requests reach reception

The review screen lets guests copy the request, open a prepared email or call the hotel. Guests must send their email from their own mail app. The hotel confirms availability, prices and timing. This static website has no live inventory, room verification, payment processing or automatic dispatch.

Only dish quantities are saved to local storage. Guest details are cleared from the form when the panel closes. The site does not request location permission.

## Sources

The [hotel website](https://mymaharajahotel.com/sgnr/index.html) lists the room categories, indicative tariffs, check-in and checkout times, room service and contact details. The [Google Maps listing](https://maps.app.goo.gl/NPa35xaKD4rY3LwV9) identifies the hotel on Suratgarh Road in Hardeep Colony. The artwork is illustrative.

## Run locally

From the repository root, run the following command with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). No build or package installation is required.

## Edit the site

- `index.html` contains room categories and rates, contact details, and guest forms.
- `menu.js` contains the sample menu, rate calculations, validation, email drafts, and header behaviour.
- `style.css` contains responsive layouts and reduced-motion styles.
- `motion.css` and `motion.js` animate the introduction, section artwork, filters, guest forms and room-service tray. Touch and wheel gestures spring back at the page boundaries. The system's reduced-motion setting disables these effects.
- `assets/` contains original illustrations, local fonts and their licenses.

GitHub Pages serves the root of the `main` branch.
