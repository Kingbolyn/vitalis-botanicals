# Vitalis Botanicals

A brand concept by Apex Code Studio: sixteen products in four ranges, a library of eight plants, three daily rituals, a bag and a demo checkout. The products and prices are samples and nothing is for sale.

## How it is built

Plain HTML, CSS and JavaScript, with no build step.

- `index.html`: the pages
- `shop.js`: the products, plants, ranges and rituals. Edit this file to change what the shop sells.
- `site.js`: moving between pages, the bag, filters and the checkout form
- `style.css`: the look
- `img/`: product pictures (modelled for this brand) and plant photographs from Unsplash, Pexels and Pixabay
- `vercel.json`: sends every address, such as `/shop/rosehip-glow-serum`, to the same page

To run it locally, use any static server that falls back to `index.html`, for example `npx serve -s`.
