# Maharaja Hotel, Sri Ganganagar

[Visit the website](https://anupsoniask2002-svg.github.io/maharaja-hotel/)

The three-line menu opens a compact grid of nine pages. Home, Rooms & suites, Dining, Gallery, Facilities, About us, Location, Contact and Room service each have a shareable HTML address. The in-room menu is available through navigation and Dining.

## Guest requests

- Select **Book now**, **Reserve a room** or **Check rates**. The form uses dates in India and estimates the cost of one room for one or two guests. Larger parties can request a quote.
- Open [Room service](https://anupsoniask2002-svg.github.io/maharaja-hotel/order.html) to choose dishes and enter a room number. Dishes and prices are examples. Verify the menu with reception before using it for live orders.
- Guests can review details, copy a request, open a prepared email or call reception. They must send the email from their mail app. The hotel confirms rates, availability and delivery times. There is no live booking engine, payment processing or automatic kitchen dispatch.
- The site stores only dish quantities in local storage. Directions open in Google Maps.

## Photos and information

The gallery includes 24 real hotel and dining photos from the project collection, including the supplied Maharaja Suite and Super Deluxe photos. The Deluxe Room uses a representative double-room photograph. The gallery groups rooms, dining and hotel spaces separately. Responsive WebP copies live in `assets/photos/`.

- [Hotel website](https://mymaharajahotel.com/sgnr/index.html) for room categories, indicative tariffs, facilities, contact details and check-in times.
- [Google Maps](https://maps.app.goo.gl/NPa35xaKD4rY3LwV9) for the address, location and hotel photo collection.
- [Google Hotels](https://www.google.com/travel/hotels/entity/CgsIqfn0wYeMtbL9ARAB/reviews?hl=en) for the rating and [MakeMyTrip](https://www.makemytrip.com/hotels/review-of-hotel_maharaja-details-sri_ganganagar.html) for the dated guest review summaries. These values are snapshots.

The sample menu uses separate [credited dish photos](assets/dishes/credits.txt) in the dish list, pairings, shopping cart and final review. They illustrate the dishes and do not show this hotel’s actual servings. Email drafts and copied requests use plain text.

## Development

The repository includes ready-to-serve pages. Edit the shared layout, content and photo metadata in `build.mjs` and the shared artwork and room-service markup in `templates/`. Update room rates in both `build.mjs` and `guest.js`. Rebuild the HTML with Node.js, then preview locally.

```sh
node build.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). The build uses only Node.js built-ins. Commit the generated HTML with source changes. GitHub Pages serves the root of the `main` branch.

- `style.css` and `site.js` control navigation, the photo carousel, the gallery and location actions.
- `guest.css` and `guest.js` control booking forms, the sample menu, validation and request previews.
- `motion.css` and `motion.js` provide animations, including the floating leaves and elastic scroll effects. Reduced motion follows the visitor’s device settings.
- `assets/` contains the palace logo, local fonts, font licenses and optimized photographs.
