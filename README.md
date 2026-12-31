# Maharaja Hotel Sri Ganganagar

[Open the website](https://anupsoniask2002-svg.github.io/maharaja-hotel/)

An illustrated North Indian restaurant website built with HTML, CSS and JavaScript. The sample menu includes vegetarian filters, meal pairings, a cart with rupee totals and a simulated delivery tracker.

The [Google Maps listing](https://maps.app.goo.gl/NPa35xaKD4rY3LwV9) identifies the hotel on Suratgarh Road in Hardeep Colony, Sri Ganganagar, Rajasthan 335001. The [hotel website](https://mymaharajahotel.com/sgnr/index.html) lists the Madira Bar, contact details and nearby landmark. The illustrations, menu and delivery simulation belong to this demo.

![Illustrated palace and elephant](assets/scene.webp)

## Try the checkout

1. Add a dish, then open **My Order**.
2. Choose **Continue to delivery**. Type a sample address or allow the browser to use your current location.
3. Select **Place order** to start the 15-minute demo. Reopen tracking from **My Order** while the page remains open.

The site does not submit orders, charge customers or dispatch deliveries. Cart quantities are saved locally in the browser. The latest delivery destination and countdown stay in page memory and disappear on reload.

## Run locally

From the repository root, run the following command with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). Browser geolocation requires a secure context such as localhost or HTTPS. No build or package installation is required.

## Edit the site

- `index.html` contains the page and checkout markup.
- `menu.js` contains dishes, prices, pairings, cart controls and simulated tracking.
- `style.css` contains responsive layouts and reduced-motion styles.
- `assets/` contains original illustrations, local fonts and their license files.

GitHub Pages serves the root of the `main` branch.
