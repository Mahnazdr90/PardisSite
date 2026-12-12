# پردیس جواهریان (Pardis Javaherian)

The website of Pardis Javaherian: a Persian, right-to-left brand site laid out
after the company's homepage design (`design/homepage-reference.webp`), with a
catalogue of pieces rendered live in 3D. There is no bag or checkout: each
piece page ends in an inquiry by email. (The project folder still carries its
working name, `maison-aurele`.)

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, Motion (the
library formerly published as Framer Motion), Lenis, and a small three.js
"studio" that renders every piece live instead of loading product photos. The
storefront pages are built ahead of time; the user panel (sign-in,
registration with referral codes, and accounts at three levels) runs on the
Node.js server, with its data in a SQLite file.

## Run it

```bash
npm install
npm run dev
```

On this machine Node.js is not installed system-wide; a portable copy lives in
`E:\Claude\.tools\node`. Double-click `dev.cmd`, or run it from a terminal, to
start the development server with that copy. The site opens at
http://127.0.0.1:3000.

Before the user panel can be used, make the first administrator: double-click
`create-admin.cmd` (or `npm run create-admin`) and answer its questions.

Other scripts: `npm run build` (the finished site), `npm run start` (runs it at
http://127.0.0.1:4173), `npm run typecheck`, `npm run create-admin`,
`npm run backup`.

## Presenting it

- **From this computer, without internet:** double-click `present.cmd`. It
  builds the finished site and runs it at http://127.0.0.1:4173, user panel
  included. Close its window to stop it. Use this rather than `dev.cmd` in
  front of people: it loads faster and never shows developer messages.
- **As a link:** the site now needs a host that runs Node.js (see "Hosting").

## Hosting

The site runs on Node.js 24 or later: `npm ci`, `npm run build`, then
`npm run start` (or `next start` with the host's own address and port), kept
running by the host. It needs:

- **HTTPS.** Passwords and sign-in cookies must only travel encrypted; the
  sign-in cookie is marked secure whenever the site is reached over HTTPS.
- **A folder that survives updates** for `data/pardis.db`, the user database,
  and regular copies of it elsewhere (`npm run backup`).
- **The first administrator,** made once on the server with
  `npm run create-admin` (it asks, or reads `ADMIN_NAME`, `ADMIN_MOBILE` and
  `ADMIN_PASSWORD`).

Settings, read from the environment:

| Setting | When | What it does |
|---|---|---|
| `BASE_PATH` | building | The subfolder the site will live in, such as `/preview` for example.com/preview/. Leave it unset when the site sits at the top of its address. A build only works in the folder it was built for. |
| `SITE_URL` | building | The site's full address, subfolder included. With it, every page names its own address for search engines, link previews show the collection photographs, and `sitemap.xml` lists every page. Without it those are left out. |
| `ALLOW_INDEXING` | building | `true` once the site launches. Until then every page asks search engines not to list it. The account pages are never listed. |
| `DATABASE_PATH` | running | Where the user database lives, if not `data/pardis.db` in the folder the site was started from. |
| `SMS_GATEWAY_URL` | running | HTTPS endpoint that accepts the JSON request described below. |
| `SMS_GATEWAY_TOKEN` | running | Bearer token for the SMS gateway. Keep it on the server, never in client code. |
| `SMS_SENDER_ID` | running | Optional sender ID passed to the gateway. |

For example, in PowerShell: `$env:SITE_URL = "https://example.com"; npm run build`.

## The user panel

Accounts come at three levels:

| Level | How they join | What they see |
|---|---|---|
| مدیر (administrator) | `create-admin.cmd` for the first one; afterwards any administrator adds them | Everything: every account, searchable and filterable by level and by wholesale client. They add accounts at any level, edit them, set new passwords, turn accounts off and on, give a wholesale client a new code, and move a sub-client to another wholesale client. |
| مشتری عمده (wholesale client) | An administrator adds them; they get a six-character referral code at once | Their code, a registration link that carries it (`/register/?code=…`), and the sub-clients who registered with it. Nothing of anyone else's. |
| زیرمجموعه (sub-client) | They register themselves at `/register/` with a wholesale client's code; the form shows whose code it is as they type it | Their own details, and the wholesale client they belong to. |

Everyone signs in at `/login/` with their mobile number and password, and edits
their own details and password at `/panel/profile/`; a mobile number is changed
by an administrator. The person icon in the site's header leads to the panel.
At `/forgot-password/`, an active account can receive a short-lived one-time
code by SMS and set a new password. The configured gateway receives a `POST`
with a bearer token and JSON fields `to`, `message`, and, when configured,
`sender`; it must use HTTPS and return a successful HTTP status. Configure a
gateway adapter that supports this contract before enabling password recovery.
In development only, when no gateway is configured, the reset code is shown in
a browser notification (or on the page if notifications are unavailable).

Wholesale clients and sub-clients can browse and search the photo catalogue at
`/panel/orders/`, add products to a persistent cart with quantities and
per-product notes, then submit the cart for administrator review. Administrators
review pending orders at the same panel path. Approval updates the order status
and stores a message in the customer's panel; when the customer has granted
browser notification permission and has the panel open, the approval also
appears as a browser notification. The cart and order catalogue currently do
not show prices.

Pages: `src/app/(account)` (sign-in, registration, and the panel's pages) and
`src/components/account`. Data and rules: `src/server` — `core/` holds the
database, accounts, passwords and text cleaning (using only Node.js itself, so
the scripts share it), `actions/` the forms' server actions, `session.ts`
signing in.

How it is kept safe:

- **Passwords** are stored only as scrypt hashes with their own salt.
- **Sign-in** is a random token in a cookie that page scripts cannot read; the
  database keeps only its hash. Sessions last 30 days; changing a password, or
  an administrator setting one or turning the account off, signs the account
  out everywhere else.
- **Repeated attempts** are slowed down: five wrong passwords for a number
  pause it for fifteen minutes, and one address can try only so many sign-ins,
  registrations and referral codes per hour.
- **Every server action** checks again who is signed in and at what level;
  hiding a button is never the only protection.
- Mobile numbers, codes and passwords typed with Persian digits count the same
  as Latin ones; Arabic ي and ك are stored as Persian ی and ک.

**Data and backups.** Everything lives in one SQLite file, `data/pardis.db`,
which is kept out of git. `backup.cmd` (or `npm run backup`) writes a copy to
`backups/` named by date and time, safely even while the site runs. To
restore, stop the site and put a copy in place of `data/pardis.db`, removing
`pardis.db-wal` and `pardis.db-shm` beside it. Changes to the tables go in
`MIGRATIONS` in `src/server/core/database.ts`, appended, never edited, and
apply on the next start.

## The homepage, top to bottom

Each band follows the design, in its order:

1. **Header** (`layout/Header`): an outlined bar over the hero with the light
   logo, the four sections, search, saved pieces and the user panel. Once the
   page moves it fills with crimson. The design's FA / EN switch is left out
   until there is an English version.
2. **Hero** (`hero/HeroSection`): "در امتدادِ درخشش" on crimson, the
   photograph fading in from the end side. The line above the headline names
   the collection the photograph shows (`HERO_COLLECTION` in
   `src/data/collections.ts`, now گردنبند), and "مشاهده مجموعه" opens that
   collection's page. Change it along with the photograph.
3. **Statement** (`sections/StatementSection`): "میراث هنر پارسی، بازآفریده برای امروز."
4. **Collections** (`sections/CollectionsCarousel`): seven tall cards, one per
   collection, in a row that snaps each card to the middle; the middle one is
   larger and outlined. Every card opens its collection's page (below).
5. **Art** (`sections/ArtSection`): "هنر، در جزئیات شکل می‌گیرد." over the atelier film.
6. **New pieces and catalogue** (`collection/NewArrivalsSection`): four pieces
   in a row, rendered live; "مشاهدهٔ همهٔ محصولات" opens all of them with the
   filters. On phones the pieces sit in one row that swipes sideways.
7. **Story** (`sections/StorySection`): the standard mark, and "از نسلی به نسل دیگر".
8. **Contact** (`sections/ContactSection`): "آغاز یک همکاری ماندگار" on crimson velvet.
9. **Footer** (`layout/Footer`).

A collection opens over the homepage at `/collections/<id>/`
(`collection/CollectionPage`). Opened from its card, the card's photograph
grows into the page on crimson velvet, beside the collection's name; opened
from the hero or a shared link, the photograph rises in with the page. Rings,
necklaces, earrings and bracelets list the 3D catalogue's pieces of that kind,
and a piece opened there lies over the collection
(`/collections/rings/pieces/solene/`); closing it goes back to the collection.
Tiaras, sets and belts have no pieces in the catalogue yet, so their pages
invite an inquiry by email instead.

A piece opens over the homepage at `/pieces/<id>/` (`product/ProductDetail`):
the 3D stage, options, price, specs, a heart, and "استعلام این قطعه", an email
to the company with the piece and chosen options in the subject line. Search
(`layout/SearchDialog`) finds pieces by name, stone, metal or kind.

## Collection photographs

The seven collections come from the company's folders of photographs
(`E:\Claude\Picture` on this machine): each folder is one collection, named as
the folder is, and the photograph inside it is the cover. The site keeps two
copies of each in `src/assets/collections/`:

| File | Used for |
|---|---|
| `<id>.jpg`, 640 px wide | The card on the homepage, and the picture that flies into the collection's page. |
| `<id>-large.jpg`, up to 1280 px wide | The collection's page, where it fades in over the card copy once loaded, and its link preview. |

The ids are `rings` (انگشتر), `tiaras` (تاج), `bracelets` (دستبند), `sets`
(سرویس), `belts` (کمربند), `necklaces` (گردنبند) and `earrings` (گوشواره).
The set and belt originals are in the Display P3 colour space; their copies were
converted to sRGB so the gold keeps its colour in every browser.

Cards and pages show each photograph at 5:7, trimming its sides. Where the
subject is off centre, `focus` in `src/data/collections.ts` moves the crop (the
square belt photograph is shifted toward the belt). That file also holds each
collection's name, the description read out to screen readers (also used for
its page's description), the order of the row, and which kind of catalogue
piece belongs to it. To change a photograph, replace both copies under the same
names.

## Placeholder pictures

The design image is only 667 px wide, so its photographs cannot be reused at
full size. Until the originals arrive, `src/assets/placeholders/` holds:

| File | Stands in for |
|---|---|
| `hero.jpg` | The hero photograph. A still from the atelier film; the design's own photo has the header and headline baked into it. |
| `standard.jpg`, `heritage.jpg` | The two story photographs, cut from the design and enlarged. |

Replace a file with the original under the same name and nothing else needs
to change. The velvet behind the contact band is drawn in CSS (`velvet` in
`styles/index.css`).

## How it is organised

```
brand/                  pardis-logo.png: the company's logo as supplied (1181×1181, transparent), kept as the source
design/                 homepage-reference.webp: the homepage design the site follows
public/media/           atelier-film.mp4 and atelier-film-poster.webp (its first frame)
scripts/                create-admin.ts and backup.ts (Node.js runs them directly; create-admin.cmd and backup.cmd
                        start them on this computer)
data/                   pardis.db, the user database (made on first use; never in git)
src/
  app/                  Next.js pages. layout.tsx: the document every page shares (fonts, settings).
                        (site)/: the storefront, whose layout draws it, and page.tsx (home), collections/[id],
                        collections/[id]/pieces/[pieceId], pieces/[id], each describing itself to search engines.
                        (account)/: login, register and panel/ (the user panel's pages). sitemap.ts, robots.ts, icon.svg
  server/               The user panel's server side: core/ (database, accounts, passwords, text cleaning),
                        actions/ (what the forms send), session.ts (who is signed in), validate.ts
  assets/               The logo in ink (piece pages) and in light cream without its box (header, footer, collection
                        pages); collections/ (the collection photographs); placeholders/
  styles/index.css      ThemeTokens: palette, type roles, radii, shadows, easing (Tailwind @theme)
  theme/motion.ts       ThemeTokens, motion half: the house curve, springs, stagger
  data/                 The catalogue, collections, the company's name and contact (brand.ts), and the helpers
                        that price and describe a piece
  state/                ShopProvider (saved pieces, filter, whether every piece shows), PieceNav and CollectionNav
                        (open/close a piece or a collection)
  lib/                  route.ts (page addresses), metadata.ts and titles.ts (what pages tell search engines and
                        the browser tab), forms.ts (what a form's action answers), small hooks, class-name helper,
                        locale (Persian digits and dates, direction)
  studio/               The renderer: light tent, metals, stones, the twelve models, <ProductVisual>
  components/
    Storefront.tsx      The whole site: the homepage, with collection and piece pages opening over it
    hero/               HeroSection
    sections/           StatementSection, CollectionsCarousel, ArtSection, StorySection, ContactSection
    collection/         NewArrivalsSection, FilterPills, ProductCard, CollectionPage
    product/            ProductDetail (the page), ProductStage, OptionSelector, SpecAccordion, InquiryLink
    layout/             Header, SearchDialog, Brand (logo and name), Footer, SmoothScroll
    account/            The user panel: sign-in and registration forms, account forms, the users table, each level's
                        first page, the panel's bar, and shared pieces (ui.tsx)
    ui/                 MaskedText, RollingNumber, FavoriteButton, Hallmark, icons
```

## Colour and type

- **Colour.** The crimson (`#570003`), the creams (`#ecd5b8`, `#f5e3d0`), the
  light type on crimson (`#fde3cf`) and the bronze (`#85503d`) are measured
  from the design image. Each is one token in `styles/index.css`, so changing a
  value there changes it everywhere.
- **Type.** One Persian sans, Vazirmatn, for headings and text, as in the
  design. It is a free typeface close to IRANYekan; to use a licensed
  IRANYekan instead, add its `@font-face` and put its family first in
  `--font-display` and `--font-sans`. Nothing Persian is letter-spaced, because
  tracking breaks the joins in Persian script; the spaced capitals of
  "PARDIS JAVAHERIAN" are Latin.

## The atelier film

`ArtSection` runs `public/media/atelier-film.mp4` behind its words: a pencil
sketch of a gold collar necklace becomes a wax model, then the finished piece
(20 seconds, 1280×720, H.264).

- It plays muted and on a loop once most of it is on screen, with a short fade
  to dark at the loop point so the jump back to the sketch is not a hard cut.
- It pauses while it is scrolled out of view or covered by a collection or
  piece page.
- The round button in its corner pauses and plays it; its ring shows progress.
- With reduce motion turned on, or where the browser refuses to autoplay (an
  iPhone in Low Power Mode, for one), the poster stays up until the visitor
  presses play.

To change the film, replace `atelier-film.mp4` and export its first frame as
`atelier-film-poster.webp`. The film has a sound track; it is never played.

## The studio

Piece pictures are not image files. `src/studio` builds each piece from
jeweller's parts (bands, claws, bezels, brilliant-cut stones, pearls, cable
chain) and photographs it under a procedural light tent. One WebGL context
takes every picture and copies it into an ordinary `<canvas>`, so the pictures
behave like images in the layout: they stack, transform and take part in the
shared-element transition between a card and the product stage.

Because the pieces are rendered, a product in `src/data/products.ts` is just a
model name plus options. Choosing a metal recolours the piece, choosing a stone
size or band width reshapes it, and dragging the stage turns it. If WebGL is
unavailable the pictures fall back to line art.

## Persian and right to left

- **Direction.** `src/app/layout.tsx` sets `lang="fa" dir="rtl"`. Layout uses
  logical utilities (`ps-*`, `me-*`, `start-*`, `end-*`, `text-start`), so it
  mirrors on its own. The few things that move sideways read `TOWARD_END` from
  `src/lib/locale.ts`: a drag toward the right brings on the next view of a
  piece, and in the option pills the left arrow key moves to the next choice.
  Directional arrows flip with `rtl:` and `ltr:` variants; play and pause keep
  their direction.
- **Numbers.** Everything a visitor reads uses Persian digits and separators
  (`formatNumber` in `src/lib/locale.ts`, built on `Intl.NumberFormat('fa-IR')`).
  Prices on piece pages are in US dollars, written as the amount followed by دلار.

## Behaviour worth knowing

- **Pages and addresses.** Collections open at `/collections/<id>/` and
  pieces at `/pieces/<id>/`, or `/collections/<id>/pieces/<id>/` when opened
  from a collection. Each address is also built ahead of time as a page of its
  own, with its own title and description, so it can be shared and found by
  search engines. Inside the site, opening a page changes the address with the
  browser's own history instead of loading a new page, so the homepage stays
  where it was underneath and a photograph can fly from its card into the page
  and back (`src/lib/route.ts`). The browser's Back button closes the page on
  top; so do "بازگشت" and Escape. A page reached by a link closes to the page
  beneath it rather than leaving the site.
- **Swipe rows.** The collections row and the new-pieces row on phones
  deliberately have no `layoutScroll`: with it, a picture flying back from a
  collection's or a piece's page aims for the card's unswiped position.
- **Persistence.** Saved pieces are kept in the visitor's browser
  (`localStorage`) and read once the page has started, since the pages are
  built without them.
- **Reduced motion.** With the operating system's reduce-motion setting on,
  smooth scrolling, tilt and layout animation are switched off and the film
  waits to be played; state changes still cross-fade.
- **TypeScript.** The project uses TypeScript 6: Next.js checks types during
  `npm run build` through the TypeScript interface that version 7 no longer
  offers. `npm run typecheck` holds the site's own code and scripts to stricter
  rules (`tsconfig.check.json`) than the files Next.js generates for itself.
  The scripts run as TypeScript in Node.js directly, which only strips types;
  that is why `src/server/core` imports its neighbours with `.ts` endings and
  avoids TypeScript-only syntax such as constructor parameter properties.

Apart from the company's name, logo, collection photographs and the design's
wording, the 3D pieces, their prices (in US dollars), stones, descriptions,
lead times and the contact email are sample data. The stamp drawing on piece
pages shows only the gold's fineness; the company's own maker's mark can be
added beside it once supplied.

To change the company's name or email, edit `src/data/brand.ts`; the header,
footer, piece pages and inquiry links all read it. Page titles and
descriptions are written in `src/lib/titles.ts` and `src/lib/metadata.ts`.
