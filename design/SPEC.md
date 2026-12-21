# NickWayne site: design spec ("Mild meadow")

Source of truth for building the redesign. Values come from the Paper file "Mild meadow" (pages **Site** and **Admin**).
Exact per-frame exports live in `design/frames/` (JSX with the real CSS values) and `design/*.pdf` (visual reference).
When this spec and an export disagree, the export wins.

---

## 1. Tokens

### Colour
| Token | Hex | Use |
|---|---|---|
| `canvas` | `#F8F6F1` | Page background; text on solid buttons; field fill inside the checkout panel |
| `surface` | `#EFECE4` | Checkout panel, mobile fields, portrait placeholder |
| `hairline` | `#DCD7CC` | Every 1px border, image frames, dividers |
| `ink` | `#1C1B18` | All primary text, solid button fill, active nav item |
| `muted` | `#6B665D` | Prices, sizes, labels, inactive nav, secondary links. Paper has #726D64; darkened in code so 13px text passes 4.5:1 on `surface` |
| `danger` | `#8C3A2B` | Errors only: error toasts and invalid field borders. Added in code (not in the Paper file); 7:1 with canvas text |

Rules: no pure `#FFFFFF`, no pure `#000000`, no accent colour. The paintings supply all the colour.

### Type
| Role | Family | Size / line height | Weight | Extra |
|---|---|---|---|---|
| Signature ("Nick Wayne") | Zeyada | 26 / 32 | 400 | ink |
| Artwork title | Cookie | 34 / 39 | 400 | ink |
| Page heading (About, Check Out, Thank you) | DM Sans | 34 / 39 | 500 | letter-spacing -0.02em |
| Story / body | DM Sans | 16 / 26 | 400 | max-width 420px, left-aligned |
| Card / row title | DM Sans | 15 / 20 | 400 | ink |
| Price on detail page, order total row | DM Sans | 15 / 20 | 400 (500 for totals) | ink |
| Meta (price · size, labels) | DM Sans | 13 / 16 | 400 | muted |
| Nav, buttons, back link | DM Sans | 13 / 16 | 500 | |
| Checkout total | DM Sans | 16 / 20 | 500 | ink |
| Notes (delivery) | DM Sans | 13 / 20 | 400 | muted |
| Mobile menu links | DM Sans | 34 / 44 | 500 | -0.02em |

Zeyada is only for the signature. Cookie is only for artwork titles. Everything else is DM Sans.

### Spacing and layout
- 8px grid. Common gaps: 4 (title→meta), 12, 16 (image→caption, caption→button), 20, 24 (card gap), 32 (nav gap), 48, 64, 96 (between feed sections).
- Desktop: page margin 64px, content width 1152px (centre it on screens wider than 1280).
- Mobile: page padding 24px sides, 24px top, 40px bottom.
- Desktop header: signature top 40 (32px row); nav vertically centred on it (top 48).
- Radius: 2px on buttons, fields and panels. Image frames: 0.

### Buttons
| Variant | Default | Hover / pressed |
|---|---|---|
| `outline` | transparent, 1px `hairline` border, `ink` text | `ink` fill, `canvas` text |
| `solid` | `ink` fill, 1px `ink` border, `canvas` text | slightly lighter ink (pick in code, e.g. 90% ink) |

Shared: 13/16, weight 500, padding 10px 24px (mobile full-width: 12px 24px), radius 2px, text centred.
Primary action per screen is `solid` (Purchase); repeated actions are `outline` (I want this).
Note: the first "I want this" on the desktop Works frame is drawn in the hover state on purpose, to show it.

### Fields
- Desktop (inside the surface panel): 56px tall, `canvas` fill, 1px `hairline`, radius 2, label 13/16 muted inset 16px.
- Mobile: 52px tall, `surface` fill, 1px `hairline`, radius 2, padding 0 16px.
- Gap between fields: 12px. Labels: Name · Phone / M-Pesa number · Email · Delivery area.

---

## 2. Shared pieces

**Desktop header**: signature left, nav right: `Works · About · Bag (n)`, gap 32, 13/16 500, current page `ink`, others `muted`.
**Mobile header** (below 768px): signature left, `Menu` and `Bag (n)` right, gap 24, both `ink`.
**Mobile menu**: full screen on canvas. Header with `Close` in place of Menu. Links `Works / About / Bag (n)` at 34/44 500, gap 12, current `ink`, others `muted`, 48px below the header. Footer pinned to the bottom: 1px hairline top border, 20px padding-top, `Instagram · WhatsApp` 13/16 500 muted, gap 32.
**Footer (desktop Works)**: 1px hairline top border, 24px padding-top, `© 2026 NickWayne` left, `Instagram · WhatsApp` right (gap 32), 13/16 muted.
**Back link**: `← All works`, 13/16 500 muted.

---

## 3. Site screens (desktop frames are 1280 wide)

### Works (`/`)
- Intro: top 136, width 420, 16/26 ink. Copy: "Original paintings by me. Every piece is one of one."
- Row of 3 cards: top 232. Each card image frame 368 × 440, 1px hairline, image `object-fit: cover`. Gap 24 (left edges at 64, 456, 848).
- Caption 16px below the image: title 15/20 ink, then 4px, then `KSh 5,000 · 60 × 80 cm` 13/16 muted.
- Button 16px below the caption: `I want this`, outline, full card width (368).
- Wide piece row: starts 96px after the row above ends. Image 1152 × 440. Caption below on the left; button on the right (width 368, aligned to the right edge).
- Footer after the last section (about 90px gap).
- Only pieces for sale are listed: a painting leaves the Works page when Nick confirms an order for it (its own page stays up, showing Sold). There is no Reserved state.
- Feed rule: group standard pieces in rows of 3; a wide piece (width ÷ height ≥ 2) ends the row and gets a full-width row.

### Artwork (`/gallery/[id]`)
- Image frame: left 64, top 112, 584 × 664, 1px hairline. Painting shown uncropped (`object-fit: contain`) on the detail page.
- Right column: left 712, width 504, same top (112) and height (664) as the image, content **vertically centred**, gap 20:
  1. Title (Cookie 34/39)
  2. Story (16/26, max 420)
  3. Price block, 8px extra top padding: `KSh 5,000` 15/20 ink, 4px, `Acrylic on canvas · 60 × 80 cm · Original` 13/16 muted
  4. `Purchase`, solid, 16px extra top margin, width fits the label
- Back link pinned at the column's top-left (top 112, left 712), not part of the centred block.

### Checkout (`/checkout`)
- Left: one bordered row per piece, left 64, width 584, height 296, 16px apart, 1px hairline.
  - Thumbnail inset 16px, 232 × 264, 1px hairline.
  - Title 15/20 ink at x 272 / y 16 (relative to the row); price 13/16 muted below it (y 40).
  - Remove control top-right (drawn as `X`, 16px muted; on mobile it is the word `Remove`. Prefer the word on both.)
- Right panel: left 712, top 112, width 504, `surface` fill, radius 2, padding 32.
  - `Check Out` heading (DM Sans 34/39 500, -0.02em).
  - 4 fields from y 96 (440 × 56, gap 12).
  - `Total: KSh 10,000` 16/20 500, 24px below the fields.
  - `Purchase` solid, full width (440), 20px below the total.
  - Delivery note 13/20 muted, 16px below: "Delivered in 2–3 days, or collect from the studio. I'll message you on WhatsApp to arrange it."

### About (`/about`)
- Frame layout: padding 40 / 64 / 56, header row then 40px gap, then a body row with gap 64:
  - Portrait 584 wide, full body height, `surface` fill + 1px hairline (placeholder until there is a real photo; caption 13/16 muted bottom-left, 24px inset).
  - Bio column, vertically centred, gap 20: `About` heading; two 16/26 paragraphs (max 420); contact list.
- Contact list: width 420, 20px extra top margin, hairline top border; rows padding 14px 0, hairline bottom border, label 13/16 muted left, value 13/16 500 ink right. Rows: Commissions → Message on WhatsApp; Studio visits → By appointment; Instagram → Follow new work.

### Order confirmed (`/order/[token]`)
- Same shell as About. Left column 584, vertically centred, gap 20:
  - `Order NW-0142` 13/16 500 muted
  - `Thank you` (DM Sans 34/39 500)
  - Message 16/26 (max 420): "Your paintings are set aside for you. I'll message you on WhatsApp within a day to arrange delivery or a studio pickup."
  - Summary list (same style as the About contact list): one row per piece (title ink / price muted), then a total row 15/20 500 with no border. Label should read **Total due** if payment happens after the order (the frame says "Total paid").
  - `Keep browsing` outline button, 12px extra top margin.
- Right: the purchased paintings side by side, gap 24, bottom-aligned, 1px hairline, heights 340 and 300.

---

## 4. Mobile screens (390 wide)

### Mobile Works
Column, gap 48: header · intro (16/26) · one block per piece: image full width × 420 (wide pieces × 200), 1px hairline; 16px below, a row with title + meta on the left and the `I want this` outline button on the right (aligned to the bottom of the text, gap 16).

### Mobile Artwork
Column, gap 24: header · block (gap 12): back link, image full width × 420 · story block (gap 16): title (Cookie 34/39), story, price block (8px extra top padding), `Purchase` solid full width (padding 12px 24px, 8px extra top margin).

### Mobile Checkout
Column, gap 32:
- `Check Out` heading, then the items list (gap 16): hairline top border; each item padding 16px 0, hairline bottom border, gap 16: thumbnail 80 × 96 + hairline · title 15/20 + meta 13/16 · `Remove` 13/20 500 muted.
- Fields block (mobile field style above).
- Pay block (gap 16): `Total` / `KSh 10,000` row (16/20 500, space-between) · `Purchase` solid full width · delivery note.

### Mobile About
Column, gap 32: header · portrait full width × 380 · bio (gap 16): heading, paragraphs, contact list full width (16px extra top margin).

### Mobile Menu
See Shared pieces.

---

## 5. Admin screens
Designed on the Paper page **Admin**, same tokens as the site (DM Sans only, plus the Zeyada signature). Exact layouts: `design/frames/admin-*.jsx`.

### Admin header (desktop)
Signature + "Studio admin" on the left; nav on the right: `Works · Orders (n) · View site ↗ · Sign out`, current item `ink`, others `muted`.

### Status marks (no colour)
| Thing | State | Mark |
|---|---|---|
| Work | Available | filled `ink` dot + `ink` label |
| Work | Sold | filled `muted` dot; whole row at 60% opacity; "Mark sold" becomes "Relist" |
| Order | Pending | hollow `ink` dot |
| Order | Confirmed | filled `ink` dot |
| Order | Completed | `muted`, row at 60% opacity, only "View" |

### Login (`/admin/login`)
Form left-aligned and vertically centred on the left half (signature top-left, "Studio admin" heading, Email address + Password fields, solid "Sign in"). A painting fills the right half. Small note under the form: "Only Nick can sign in here."

### Works (`/admin`)
- "Works" heading + count line (`4 pieces · 3 available · 1 sold`) + solid "Add work".
- List with **fixed-width columns** so rows line up: Work (thumbnail 64 × 80 + title + `year · medium · size`), Price, Status, Actions (Edit, Mark sold / Relist).

### Add / edit work
- Photos: uploaded thumbnails in a row (first one has an `ink` border and a "Cover" label) followed by the drop zone ("Drop photos or choose files · up to 10"). The drop zone uses a **dashed `#B9B2A5` border** on `surface`: the one colour outside the palette, because a dashed hairline disappears on surface.
- Fields: Title (wide) + Year · Medium + Status · Width (cm) + Height (cm) + Price (KSh). Story textarea full width with a `x / 500` counter and the hint "Write it the way you'd tell it".
- Actions bottom-right above a hairline: Cancel (outline) + Save work (solid).
- Right side: an "On the site" preview of the card exactly as it will appear on Works.
- **Category is not in the new form.** The model currently requires it: make it optional or default it in code.

### Orders (`/admin/orders`)
- Columns: Order + date · Buyer + phone · Delivery · Pieces · Total · Status · Actions.
- Expanded row (pending order): `surface` fill with an `ink` bar on the left edge; piece thumbnails and prices; buyer contact with "Message on WhatsApp" and "Email" buttons; a short "What happens next" note.
- Actions by status: Pending → Confirm / Cancel; Confirmed → Complete / Cancel; Completed → View.

### Mobile admin (390 wide; Nick will mostly use this)
- **Works:** "1 new order" banner at the top (opens the order); full-width 48px "Add work"; tall rows where the whole row is the tap target, with a 44px chevron area.
- **Add work:** header `Cancel · Add work · Save`; the upload area first with "Take photo" and "Choose from library" buttons (44px), so he can photograph a painting straight from his phone; fields stacked with **16px input text** (stops iOS zooming into the field); Status as a 3-way toggle instead of a dropdown; full-width 52px "Save work" at the bottom.
- Minimum tap target everywhere: 44px.

---

## 6. Placeholder content to replace with real data
- Titles other than Rumba Japani: Njia ya Nyumbani, Simba Wawili, Mvua ya Rangi (made up).
- Prices other than the two KSh 5,000 pieces; every size; "Acrylic on canvas · Original".
- About bio text and portrait photo.
- Delivery note wording ("2–3 days").
- Order number format (NW-0142).

These come from the database once the admin has the new fields; nothing in this list should be hard-coded.
