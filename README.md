# Maison Aurèle

A concept storefront for fine jewelry: React 19, Tailwind CSS 4, Motion (the
library formerly published as Framer Motion), Lenis, and a small three.js
"studio" that renders every piece live instead of loading product photos.

## Run it

```bash
npm install
npm run dev
```

On this machine Node.js is not installed system-wide; a portable copy lives in
`E:\Claude\.tools\node`. Double-click `dev.cmd`, or run it from a terminal, to
start the dev server with that copy. The site opens at http://127.0.0.1:5173.

Other scripts: `npm run build` (type-check and production bundle),
`npm run preview` (serve the bundle), `npm run typecheck`.

## How it is organised

```
src/
  styles/index.css      ThemeTokens: palette, type roles, radii, shadows, easing (Tailwind @theme)
  theme/motion.ts       ThemeTokens, motion half: the house curve, springs, stagger
  data/                 The catalogue and the pure helpers that price and describe a piece
  state/                ShopProvider (bag, saved pieces, filter) and PieceNav (open/close a piece)
  lib/                  Hash router, small hooks, class-name helper
  studio/               The renderer: light tent, metals, stones, the twelve models, <ProductVisual>
  components/
    hero/               HeroSection
    collection/         CollectionSection, FilterPills, ProductCard
    product/            ProductDetail (the page), ProductStage, OptionSelector, SpecAccordion, AddToBagButton
    cart/               CartDrawer
    sections/           AtelierSection, CareSection
    layout/             Header, Footer, SmoothScroll, Wave
    ui/                 MaskedText, RollingNumber, MagneticButton, FavoriteButton, Hallmark, icons
```

## The studio

There are no image files. `src/studio` builds each piece from jeweller's parts
(bands, claws, bezels, brilliant-cut stones, pearls, cable chain) and
photographs it under a procedural light tent. One WebGL context takes every
picture and copies it into an ordinary `<canvas>`, so product pictures behave
like images in the layout: they stack, transform and take part in the
shared-element transition between a card and the product stage.

Because the pieces are rendered, a product in `src/data/products.ts` is just a
model name plus options. Choosing a metal recolours the piece, choosing a stone
size or band width reshapes it, and dragging the stage turns it.

If WebGL is unavailable the pictures fall back to line art and the rest of the
site works as normal.

To use photography instead, replace the body of `ProductVisual` with an
`<img>`; nothing else depends on how the picture is produced.

## Behaviour worth knowing

- **Routing.** A piece opens at `#/piece/<id>`, so it has a shareable link and
  the browser's Back button closes it.
- **Persistence.** The bag and saved pieces are kept in `localStorage`.
- **Reduced motion.** With the operating system's reduce-motion setting on,
  smooth scrolling, levitation, parallax, tilt and layout animation are all
  switched off; state changes still cross-fade.
- **Checkout** is not connected. The button says so.

All names, prices, stones and addresses are sample data.
