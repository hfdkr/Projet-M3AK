# Design system

The tokens live in `frontend/src/styles/app.css`. Change that file and this page together.

## Idea

M3AK has one job: tell a person which service they need, what to prepare and where their request is. The design has one memorable element, and it does that job: **the request path**, four eight-pointed stars (the khatam of Moroccan tilework) that fill in as a request moves. It appears on the landing page, the dashboard and the request page. Everything around it stays quiet.

What changed from the first version, and why:

- **No sidebar.** Citizens have four destinations; a bar at the top, and tabs at the bottom on phones, show them with their names. Administrators keep a side menu, because they move between sections all day.
- **Lists instead of identical cards.** Services are a directory grouped by topic, which is faster to scan.
- **No invented numbers.** Statistics, wallet balances and appointments without data behind them are gone.

## Colour

Components use names, never values, so dark mode needs no rules of its own.

| Name | Light | Dark | Use |
|---|---|---|---|
| canvas | `#f4f7f3` | `#0b2a20` | Page |
| surface | `#ffffff` | `#123629` | Cards, bars, fields |
| sunken | `#e8eee8` | `#1a4535` | Skeletons, quiet areas |
| line / line-strong | `#d3ddd5` / `#7b8c82` | `#27523f` / `#86a899` | Dividers / edges of controls |
| ink / muted | `#0e1f17` / `#4b5e54` | `#eaf2ed` / `#b0c6ba` | Text |
| brand | `#0b6b45` | `#7ddcae` | Main action, progress |
| majorelle | `#3d36c4` | `#c2beff` | Focus ring, information, official links |
| saffron | `#f2b01e` | `#f2b01e` | Small highlights, never text |
| danger, warning, success | `#b3261e`, `#7a4b00`, `#0b6b45` | `#ffb8b0`, `#f5c55a`, `#7ddcae` | Always with words or an icon |

Dark mode is a deep green, not black. In dark mode text has a computed contrast of at least 5.85:1 and edges of controls at least 4.15:1. In both modes axe finds no contrast fault on the tested pages.

## Type

Hanken Grotesk for Latin, IBM Plex Sans Arabic for Arabic, both served from the site.

| Style | Size | Line height |
|---|---|---|
| display | 44–76 px | 1.02 |
| h1 / h2 / h3 / h4 | 32–44 / 26–34 / 20–23 / 18 px | 1.12 / 1.2 / 1.3 / 1.4 |
| lead / body | 18 / 16 px | 1.6 |
| small / caption | 14 / 13 px | 1.5 / 1.45 |

Arabic headings have no negative letter spacing (it breaks joined letters) and a taller line. Sentence case everywhere, no all-caps labels.

## Space and shape

Tailwind's 4 px scale. Content is 1200 px wide at most (`shell`), with 16–32 px at the sides. Corners: 10 px for controls, 16 px for cards. One shadow, only for things that float. Controls are at least 44 px high.

Checked widths: 320 to 1920 px. Layouts use logical properties, so Arabic mirrors by itself; `flip-rtl` turns arrows.

## Components

| Folder | Components |
|---|---|
| `components/ui` | Button, Field, Dialog, Menu, Toast, Feedback (empty, error), Skeleton, DataTable, Pagination, PageHeader, Icon, Khatam |
| `components/shared` | RequestPath, StatusBadge, Lattice |
| `components/layout` | SiteLayout, AdminLayout, Header, TabBar, Footer, menus |

Each control has default, hover, focus, disabled and busy states. The focus ring is 3 px and always visible with the keyboard.

## Motion

| Where | What | Tool |
|---|---|---|
| Landing page | The sample request follows the reading position, step by step. The one orchestrated moment | GSAP ScrollTrigger, Lenis |
| Page change | Short cross-fade | The browser's view transitions |
| Skeletons | Sheen, `transform` only | CSS |

There are no entrance effects on sections. GSAP and Lenis load only on the landing page, after the content. With "reduce motion" they are not downloaded at all, and the page keeps all its content.

## Writing

Plain verbs, sentence case. A button says what happens and keeps the name through the flow. Errors say what went wrong and what to do. English, French and Arabic are complete; TypeScript refuses a missing translation. **The French and Arabic texts should be read by a native speaker before launch.**

## References

The brief named several galleries. Awwwards and SiteInspire could only be read as lists, Godly redirected to an almost empty page, and Land-book refused access. The direction therefore comes from the subject (zellige tilework, glazed-tile green, Majorelle blue) and from the `frontend-design` guidance installed in the project, not from a copied site.
