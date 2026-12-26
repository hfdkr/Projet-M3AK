# Design system

The tokens live in `frontend/src/styles/app.css`. Change that file and this page together. The reasons are in [M3AK_CREATIVE_DIRECTION](M3AK_CREATIVE_DIRECTION.md).

## Colour

Components use the names of the second table, never values, so dark mode needs no rules of its own. The glazes (cobalt, green, honey, turquoise, brick, night) are for topics and large bands only.

| Name | Light | Dark | Use |
|---|---|---|---|
| canvas / surface / sunken | `#f4f6f4` / `#ffffff` / `#e8ecec` | `#0e1830` / `#162340` / `#1f2f52` | Page / cards and fields / quiet areas |
| line / line-strong | `#d3d9da` / `#6c7989` | `#2d3f66` / `#8597bb` | Dividers / edges of controls |
| ink / muted | `#14213a` / `#4a566b` | `#eef2fa` / `#b4c0d8` | Text |
| brand | `#1d3fbb` | `#adbfff` | Actions, links, progress |
| lagoon | `#0a6970` | `#82dad6` | Information |
| success / warning / danger | `#08694c` / `#754700` / `#b3261e` | `#7fddb5` / `#ffd064` / `#ffb8b0` | Always with words or an icon |
| hero / hero-ink | honey / night | `#14213f` / `#eef2fa` | First screen |

axe finds no contrast fault in either theme on the tested pages.

## Type

Two families. **Reem Kufi** for `h1` and `h2` only, **Readex Pro** for everything else. A browser test fails if a third family appears or if a smaller heading looks bigger than the one above it.

| Token | Size | Line height | Family and weight |
|---|---|---|---|
| `display` (landing h1) | 40–80 px | 1.04 | Reem Kufi 700 |
| `h1` | 28–50 px | 1.12 | Reem Kufi 600 |
| `section` (landing h2) | 28–42 px | 1.16 | Reem Kufi 600 |
| `h2` | 23–30 px | 1.24 | Reem Kufi 600 |
| `h3` / `h4` | 19–22 / 17 px | 1.35 / 1.45 | Readex Pro 600 |
| `h5` / `h6` | 16 / 15 px | 1.5 | Readex Pro 600 |
| `lead` / `body` / `small` / `caption` | 17–19 / 16 / 14 / 13 px | 1.6 / 1.65 / 1.55 / 1.45 | Readex Pro 400 |
| `button` / `nav` | 16 / 15 px | 1.3 | Readex Pro 600 / 500 |

- Sizes grow with `clamp()`, without jumps. From 1920 px the root size becomes 112.5 %, from 2400 px 131 %.
- Arabic headings have a line height of 1.4. No letter spacing anywhere: it breaks joined letters.
- Latin headings have a little more space between words, because Reem Kufi sets them tight.
- One `h1` per page, no skipped level, sentence case, no all-caps labels.

## Space and shape

Tailwind's 4 px scale. `shell` is 1248 px at most and respects the safe areas of phones; `page` sets the space above, below and between the parts of a page. Corners: 6 px for controls, 12 px for cards. One shadow, for things that float.

## Screens

| Range | What changes |
|---|---|
| up to 415 px | Sign in and Search become icons with a spoken name; the notice wraps |
| up to 1023 px | Bottom bar with five places, menu sheet, drawn panel; life moments open in place below 768 px; admin tables become records |
| 1024 px and more | Top navigation, two-column pages, pinned request story, 3D relief when the device allows it |
| 1920 px and more | Everything grows together |

Short, wide screens (a phone on its side) keep the bottom bar. Controls are at least 44 × 44 px, checked by a test.

## Topics and tiles

`components/shared/topicStyle.ts` gives each topic one of eight cuts and a glaze. `TopicTile` draws it. On the honey ground honey stars turn to night so that they stay visible. A new topic created by an administrator gets a cut and a glaze from its address.

## Components

| Folder | Components |
|---|---|
| `components/ui` | Button, Field, Dialog, Menu, Toast, Feedback, Skeleton, DataTable, Pagination, PageHeader, Steps, Icon, Khatam |
| `components/shared` | TopicTile, TrustBadge, ProvenanceBox, RequestPath, StatusBadge, Lattice |
| `components/layout` | SiteLayout, AdminLayout, Header, TabBar, MenuSheet, NotificationBell, Footer, InstallButton |

Each control has default, hover, focus, disabled and busy states. The focus ring is 3 px and always visible with the keyboard.

## Motion

| Where | What | Tool |
|---|---|---|
| Hero | Pieces settle (0.9 s), then a relief you can tilt, press and pull apart by scrolling | CSS, then Three.js |
| Request story | The step in view moves the example | GSAP ScrollTrigger, native scroll |
| Life moments, figures, tiles | Short transitions after an action or when first seen | CSS |
| Page change | Cross-fade | View transitions of the browser |

The relief is a separate 147 kB file (gzip). It is requested only when the screen is 1024 px or wider, there is a mouse, WebGL 2 works on a real graphics card, the connection is not slow, and motion is allowed. Otherwise, and if it fails, the SVG panel stays. It draws only while something moves and stops off screen.

## Writing

Plain verbs, sentence case. A button says what happens and keeps its name through the flow. Errors say what went wrong and what to do. TypeScript refuses a missing translation. **The French and Arabic texts should be read by a native speaker before launch.**
