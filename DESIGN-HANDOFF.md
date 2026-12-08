# Handoff spec: Start Smart by SE website redesign

## Overview
Marketing site for Start Smart by SE, a marketing and technology studio for founders of small and
local brands. The redesign takes typography, colour and scroll feel from Cuberto (black and white,
a neutral grotesk, very large tight headlines, section colour flips) and the about statement, work
section and footer from Trionn (word-by-word statement fill, pinned horizontal work rail, dark
footer with a striped wordmark).

One page: Hero → About → Work we do → Our work → Footer. Each project in Our work has its own case study page at `#/work/<id>`. "Our team" is its own page at `#/team`; old `#our-team` and `#/founder` links open it.

## Layout
- Container: `.wrap`, max width `--maxw` (1440px), side padding `--gutter` (20–56px fluid).
- Vertical rhythm: sections use `--section-y` (96–180px fluid).
- Section headlines are centred; the hero and everything else are left-aligned.
- Each top-level `section`/`footer` has `data-theme="light|dark"`. `App.jsx` watches which one
  crosses the middle of the viewport and sets `html[data-theme]`; colours come from the theme
  variables, so the whole page flips (600ms `--ease-out`).

## Fit-to-screen rule
Every block must sit fully inside one screen when a link lands on it: the hero panel, the about
statement, each service panel, the Our work heading plus card, the team page headline plus the
portrait row, the case study intro and the footer. Tall type and spacing use screen-height caps
(`min(token, Nsvh)`), and a short-screen rule (`max-height: 700px`) hides the footer lead line.
Checked at 1366×650, 1536×780 (1080p at 125% scaling), 1440×900, 1920×940 and 375×812 phones.

## Design tokens (`src/index.css`)
| Token | Value | Usage |
|---|---|---|
| `--white` / `--black` | #ffffff / #000000 | Light and dark themes |
| `--peach` | #fde4c6 | The single accent (from the SE logo): method numbers, button hover, link hover, selection, value dot |
| `--grey-50` | #f4f4f2 | Light panels (service cards, nav hover) |
| `--grey-200` | #e2e2df | Light hairlines |
| `--grey-500` / `--grey-400` | #707070 / #9a9a9a | Secondary text on light / dark |
| `--grey-850` | #141414 | Stacked method panels |
| `--font` | Geist 300–600 (Google Fonts) | All text. Stand-in for Cuberto's Suisse Intl |
| `--display-lg` | clamp(3rem → 8rem) | Hero headline, founder name (letter-spacing −0.05em, line-height 0.98) |
| `--display-md` | clamp(2.6rem → 5.25rem) | Section headings, footer headline |
| `--display-sm` | clamp(2rem → 3.5rem) | Service titles, method numbers |
| `--text-xl` / `--text-lg` / `--text-base` / `--text-sm` | 2rem / 1.25rem / 1.0625rem / 0.875rem | Sub-headings / leads / body / labels |
| `--radius-lg` | 20–36px | Media panel, service and method panels, founder photo |
| `--ease-out` | cubic-bezier(0.23, 1, 0.32, 1) | Entrances, hovers, menu |

Rules: one typeface; headlines weight 400; sentence case everywhere (no all-caps labels, no
gradient text); body line length under ~65 characters.

## Components
| Component | File | Notes |
|---|---|---|
| Navbar | `components/Navbar.jsx` | Fixed. Transparent at top; after 40px gets a blurred background and hairline. "Our team" links to the team page. Links: Our team, About us, Our work, Contact us (the services section is reached by scrolling, the footer and the hero "Explore" links). Under 961px: full-screen white menu, page scroll locked. |
| Hero | `components/Hero.jsx` | One large black rounded panel (`100svh − 100px`) with peach glows and a fading dot grid. Top left: 2-line headline (mask reveal), lead, white pill button. Bottom: giant tagline "Strategy. Content. Automation." and a row of four "Explore …" links with top hairlines that jump to services (4 → 2 → 1 columns). |
| About | `components/About.jsx` | Statement with word-by-word fill; three pillars with top hairlines; "How we work": five sticky panels numbered 01–05 (a real sequence) that stack 18px apart. |
| Services | `components/Services.jsx` + `data/services.js` | Six service panels. ≥961px: section is pinned and scroll moves the rail sideways; a progress line shows position. Panels are sized to sit below the nav (`100svh − 136px`, max 680px) and tighten on screens under 700px tall. Hovering a panel turns it black; it goes back when the pointer leaves. Under 961px or reduced motion: a vertical stack. |
| Our team page | `components/Team.jsx` + `data/team.js` | `#/team`: label, large headline, lead, 4-up portrait grid (2-up under 961px; 1-up only under 340px) with name and role, then a "Want to work with us?" CTA. Cards rise in, 60ms apart. Placeholder entries show an "SE" tile and "To be announced". |
| Our work | `components/Work.jsx` + `data/work.js` | Case study cards: left light panel (tags, title, summary, "View more" link, no screenshot); right black "Built using" panel listing the first six stack items as white tiles with the official logo (Simple Icons, in brand colour; letters where none exists), then a hairline and a peach "Learn more" button. Stacks to one column under 961px. Fades up once when scrolled into view. |
| Case study page | `components/CaseStudy.jsx` | Opened by `#/work/<id>`. Back link, title, lead, 4-item meta row, screenshot gallery, the problem, what we built (numbered feature cards), then a dark part with the full stack, security and access, the result, and a consultation CTA. Block titles stay in view (sticky) on desktop. |
| Footer | `components/Footer.jsx` | Always dark. On screens wider than 860px the whole footer fits one screen (`100svh`): headline, spacing and wordmark scale with screen height. Headline + note; contact rows (call, hello@seenterprises.in, LinkedIn); live India time (updates every 15s); studio and service links; full-width "Start Smart" wordmark drawn in 2px lines; legal row. |

Service content lives once in `src/data/services.js`. `showService(id)` (a `service:show` window
event) lets the menu and footer bring a panel into view; on the pinned rail it computes the scroll
position that slides that panel into view.

## States and interactions
| Element | State | Behaviour |
|---|---|---|
| Solid pill button | Hover (fine pointer) | Background turns `--peach`, text black (200ms) |
| Any button | Press | `scale(0.97)`, 160ms `--ease-out` |
| Ghost pill button | Hover | Border goes from `--line` to `--fg` |
| Nav link | Current section | Grey pill background (`aria-current="true"`) |
| Service panel | Hover (fine pointer only) | Black panel, white text, 250ms; returns to normal when the pointer leaves |
| Footer contact row | Hover | Text turns peach, arrow nudges up-right 3px |
| Everything focusable | Keyboard focus | 2px outline in the current text colour, 3px offset |

## Responsive behaviour
| Breakpoint | Changes |
|---|---|
| ≥961px | Desktop nav; pinned horizontal services (panels sized to fit below the nav); 4-column team panel; 3-column pillars; method panels in 3 columns |
| ≤960px | Menu button and full-screen menu; services stacked vertically |
| ≤860px | Pillars, method panels and footer CTA become one column; footer links 2 columns |
| ≤700px | Service panels tighten on short screens |

## Animation / motion
| Element | Trigger | Animation | Duration | Easing |
|---|---|---|---|---|
| Hero headline | Page load | Each line rises from a mask, 80ms apart | 900ms | `--ease-out` |
| Hero needle field | Mouse move over the hero panel | Canvas grid of 11px needles (34px apart) turns toward the cursor (14% of the remaining angle per frame); a peach light follows the cursor (16% per frame) and lights the tips within 300px; fades out when the pointer leaves. Sleeps when settled or off screen. Touch and reduced motion: drawn once at rest | Frame-smoothed | None |
| Hero lead, button, tagline, links | Page load | Fade in after the headline | 600ms | `--ease-out` |
| Page theme | Scroll | Background and text colour flip | 600ms | `--ease-out` |
| About statement | Scroll | Each word's opacity 0.16 → 1 in order | Scroll-linked | None |
| Method panels | Scroll | `position: sticky`, stacking | None | None |
| Services rail | Scroll | `translateX` across the pinned section | Scroll-linked | None |
| Footer | Scroll | 8 white blinds collapse (`scaleY` 1 → 0), staggered top to bottom | Scroll-linked | None |
| Smooth scrolling | Wheel | Lenis, 1.1s | None | exponential ease-out |
| Nearby link jumps (under 1.5 screens) | Click a header, footer or hero link | Lenis `scrollTo`: 0.8s + distance / 2500px, capped at 1.4s | 0.8–1.4s | ease-in-out cubic |
| Page changes and far jumps | Team page, case study, Our work from another page, or any jump over 1.5 screens | A veil in the page colour (under the header) fades in 240ms, the page jumps straight to the target, the veil fades out 420ms. Never scrolls through the sections in between | 240ms in / 420ms out | `--ease-out` |

Only `transform`, `opacity` and colours animate (plus the hero canvas, which redraws only while the pointer moves). No looping or ambient animation.

### Tech visuals (`src/components/TechVisuals.jsx`)
- **Website Development panel:** a live code editor that keeps typing through three files (site.jsx, styles.css, api.js) on a loop: about 38ms per character, then a 2.2s pause before the next file. Clicking a file tab jumps to that file. It pauses off screen and shows the full code, without typing, under reduced motion.
- **Automation panel:** a lead-to-invoice workflow. A peach pulse travels Form → CRM → Email → Invoice on a 3.6s linear loop and each node lights as it passes. It pauses when off screen.
- Both tech panels list their details in two columns so the visual has room. Geist Mono (`--mono`) is used only inside these technical details.
- **Built using tiles** (Our work card and case study): each tile shows a ring and glow in the tool's own brand colour on hover, and its logo lifts. A soft peach spotlight follows the cursor across the dark panel.
- **Case study:** a 3D orbit of the stack logos circles a wireframe cube (CSS preserve-3d, 28s loop) and leans toward the cursor on a spring.
- Hover and cursor effects only run on fine pointers. With reduced motion everything shows at rest: no typing, no travelling pulse, no spin.

### Our work: marketing and tech (`src/components/Work.jsx`, `WorkPages.jsx`)
- **Layout:** two equal columns. On the left, a light Marketing column lists four areas: social media, marketing strategy and GTM, sales, and coaching. On the right, a dark Tech column shows the Alumni Portal project with its stack logos and the two tech services. Below 960px the columns stack.
- **View page buttons:** each column ends with a hairline and a "View page" button. Marketing opens `#/marketing`; Tech opens `#/tech`. Both pages are veil transitions, and "Our work" stays highlighted in the header.
- **`#/marketing` page:** the four marketing services with their details, plus a "Case studies" note as a placeholder until real marketing projects are added.
- **`#/tech` page:** the full Alumni Portal project card, then the two tech services with their live visuals (the code editor and the workflow).
- **Fit:** both columns fit one screen at 1366×650 and above, and so does each page card.

### Marketing world (Mekanism-inspired palette, original execution)
- **Colours, used only on marketing surfaces:** `--mk-blue` #7b9cff (periwinkle), `--mk-pink` #ff3d8b (hot pink), `--mk-lime` #e6fb6a (acid lime), plus black. Headlines use Geist at weight 900.
- **Home Marketing column:** periwinkle panel with a lime pill label and the headline "Brands we make loud." ("loud." on a pink pill). A tilted lime ticker runs the marketing areas, and a small spinning 3D coin sits top right (hidden below 1181px). On hover, each row fills with lime in a 260ms clip-path wipe. View page is a black pill that turns pink on hover.
- **`#/marketing` hero:** a full-screen periwinkle panel. The headline words rise out of masks with a 60ms stagger (750ms ease-out). Two crossing ticker bands, pink and lime, run in opposite directions. A large 3D coin spins and leans toward the cursor.
- **Service cards:** one each in blue, pink, lime and black. They lift 4px with a slight tilt on hover. The case-studies note is lime.
- **3D coin** (`MarketingObject.jsx`): CSS preserve-3d with 10 stacked discs for the edge. Pink "MAKE IT LOUD / SE" front, lime star back, 9s spin, spring lean toward the cursor on fine pointers.
- **Reduced motion:** tickers stop, the coin rests at an angle, and the words fade in instead of rising.

### Landing palette (Dec 2026): paper, evergreen, signal orange
- **Chosen from 2026 trend research:** a warm neutral base, one deep surface colour, and one saturated accent used sparingly for calls to action.
- **Tokens:**
  - `--paper` #f5f1ea is the light page background, with `--paper-2` #ebe4d8 for panels and `--paper-line` #ddd4c5 for hairlines.
  - `--ink` #0f2b27 (evergreen) is the dark sections: hero panel, About, footer and service hover. Its partners are `--ink-2` #163a35, `--ink-line` #24504a and `--ink-muted` #a3b8b3.
  - `--accent` #ff6a2b (signal orange) is only for main calls to action (hero button, nav "Contact us", Learn more / View page in tech), the method step numbers, the service value dots, the tagline full stops and text selection.
  - Peach (#fde4c6) stays for soft glows and hover states.
- **Contrast:** muted text on paper is about 5.5:1, muted text on evergreen about 6.6:1, and black on orange about 6.8:1.
- **Marketing is pinned:** the marketing surfaces keep their own blue, pink and lime colours; `.mk-services` stays white.

## Accessibility
- **Reduced motion** (OS setting): no smooth scrolling, no word fill (the full statement shows),
  services stacked, method panels not sticky, no blinds, hero fades instead of sliding.
  Add `?motion=full` to the URL to preview the full version on a machine with animations off.
- Focus order follows the page. The menu button has `aria-expanded`/`aria-controls`; the service
  menu button too. Escape closes menus.
- The statement keeps its full sentence in `aria-label`, so screen readers don't read it word by word.
- Decorative elements (wordmark, blinds) are hidden from assistive tech; the founder
  photo has alt text.
- External links open in a new tab with `rel="noopener noreferrer"`.

## Edge cases
- **Long service names or extra services:** the rail width is measured with a ResizeObserver, so
  adding services or longer text lengthens the pinned scroll automatically.
- **Fonts slow to load:** `display=swap` shows the system font first; the wordmark size assumes
  Geist and may be slightly narrower until it loads.
- **Founder page links to home sections** (e.g. "Work we do"): the hash routes home, then scrolls.

## Open items for the team
- Our team: replace the three placeholder entries in `src/data/team.js` with real names, roles and photos.
- `hello@seenterprises.in` (in `src/data/services.js`) is a placeholder general inbox. Create it or swap in the real one.
- LinkedIn links still point to `linkedin.com`. Add the studio's profile URL.
- Privacy policy and Terms of service link back to the top of the page. Add real pages.
- `public/hero_artwork.png` is no longer used and can be deleted.

## Intro, type pairing and scroll reveals

- **Intro** (`src/components/Intro.jsx`): plays on a fresh load of the home page (`#/`). The logo settles (scale 0.86→1, rotate −10°→0), "Start Smart" rises letter by letter (35ms stagger), "by SE" follows in italic serif, and an orange hairline draws. The evergreen curtain then folds (clip-path, ease-in-out, 0.8s) into the exact rectangle of `.hero-panel`, and the hero content enters after it (`<Hero ready>`). Scroll is locked meanwhile (`html.intro-on`, Lenis stopped). Click, a key, the wheel or a touch skips it; reduced motion skips it entirely.
- **Type**: Geist for structure, Instrument Serif *italic only* (`--serif`) for voice. Rule: the serif is always the second half of a thought: hero line 2, the end of each section heading (`RiseWords` word `{ text, serif: true }`), section labels, pillar sub-lines, method numbers.
- **Reveals**: section headings rise out of a mask word by word; `.label` wipes in left→right (clip-path); pillars draw their top rule, then their text rises (staggered). The observer lives in `App.jsx` and adds `.is-in`; hidden states only apply under `html.js-reveal`.

### Intro v2 (SE monogram)

Four beats, about 4s plus the 0.8s fold: the SE tile arrives huge in the centre and shrinks into place (ease-in-out), its orange dot pops; a second orange dot pops and rolls right while "Start Smart" is revealed behind it (clip-path), landing as the name's full stop; the tagline shifts from weight 200 to 800 letter by letter while a scattered dot grid pops in; then the curtain folds into the hero panel. All steps animate whole `transform` strings so they share one clock. Review it in slow motion with `?introSlow=5`.

## Ribbon trail (home page)

`RibbonTrail.jsx` draws an orange (`--accent`) ribbon that winds down the home page behind every section (`main` is the stacking context, the SVG sits at `z-index: -1`, so cards and panels cover it).
- **Scroll:** the ribbon draws itself via `stroke-dashoffset`; its tip trails at 62% of the screen height and eases after the scroll.
- **Cursor:** points within 150px of a mouse pointer are pushed away by up to 70px on a spring (stiffness 140, damping 13), then settle back.
- **Shape:** a Catmull-Rom path through fixed waypoints, stretched to the page height and rebuilt on resize. Width is 3vw, clamped between 16px and 56px, with a thin lighter highlight stroke on top to give it a tube look.
- **Reduced motion:** the ribbon is shown fully drawn and does not react to the cursor. Touch devices get the scroll drawing only.
- **How we work:** the five steps are plain rows now; the sticky stacking is gone. The row the ribbon's tip is passing behind gets `.is-lit`: a `--sand` (#eae4d9) background, ink text and an orange numeral, with a 320ms `ease` colour transition. The previous row goes back to normal, and in the gaps between rows the last lit row stays lit, so it doesn't flicker. The whole block (heading plus five rows) is 526px tall at 1366×650.

## Work we do: aligned cards and a live window on every card

- **Alignment:** on the pinned track, `.work-track` is a grid with four rows: title, window, details and outcome. Each `.service` is a `subgrid` across those rows, so all six cards line up at the same heights; at 1366×650 the details start at 272px and the outcome at 478px on every card. The stacked phone layout is unchanged.
- **Windows:** every service now has a looping window in the code-editor style, based on its heading. Each loop runs only while it is on screen (`data-run`), and with reduced motion each one is shown at rest.
  - **Social Media Management (`SocialCalendar`):** a week of posts lands day by day and an engagement line draws underneath. 7s loop.
  - **Coaching & Mentoring (`SkillTracker`):** session chips light up S1 to S6 while three skill bars fill. 6s loop.
  - **Marketing Strategy & GTM (`GtmFunnel`):** a Research, Positioning, Channels, Revenue funnel lights stage by stage. 4.8s loop.
  - **Sales Strategy & Enablement (`SalesPipeline`):** a deal card moves Lead, Qualified, Proposal, Won, then turns orange on Won. 6.4s loop.

## Built using: hover sparks and background editors

- **Tags (`useTileFx` in StackFx.jsx):** entering a tool tag starts a 420ms damped wiggle (±1.6°) and a quick brightness flash on the logo. Four tiny jagged bolts (9–17px; orange, peach and white, with a soft glow) draw out of the logo and are gone within 300ms. One burst per entry, fine pointers only, and nothing happens with reduced motion.
- **Background (`StackGhosts`):** four faint mini editors (`weather.js`, `tasks.py`, `invoice.sql`, `chat.go`) drift slowly behind the panel, with their code scrolling as if being written. They sit at about 0.55 opacity with low-contrast text, and the tags are 84% opaque so the editors only just show through. Two of the four are hidden on phones, and all of them are still with reduced motion.

## Tech type and glitch words (Tech page and case studies)

- **Type:** `App.jsx` sets `html.tech-type` on `#/tech` and `#/work/*`. Headings switch to JetBrains Mono at weight 500 with tight tracking, and labels and meta switch to Geist Mono. Body copy stays in Geist. The colours and layout are unchanged.
- **Glitch words (`Glitch.jsx`):** on hover, a chosen word scrambles through random glyphs and settles letter by letter from the left over about 0.5s. It turns orange and underlined while it scrambles. Screen readers get the plain word. It only works with fine pointers and is off with reduced motion.
- **Glitch words used:** Technology, Projects, Alumni Portal, Built, Development and Automation on the Tech page; Alumni Portal, problem, Built and project on the case study.
