# Attian Protocol Content Editing Guide

This file is the quick map for changing visible text without searching the whole project.

For step-by-step recipes and copy templates, read `docs/CONTENT_AUTHORING_GUIDE.md`.

For full project context, read `CODEX_HANDOFF.md`.

## Voice Rule

- The archive narrator refers to herself as `Administrator`.
- Do not use the sealed name in public-facing copy.
- If old origin lore needs to mention the naming attempt, describe it as a rejected or sealed label.

## Main Static Pages

Each archive page keeps most of its visible text in its own `index.html`. Live page folders should normally contain only active page files.

| Page | Edit file | Main sections to search |
| --- | --- | --- |
| Entry page | `index.html` | `ADMIN INTRODUCTION`, `ADMIN PERSONALITY MODULE`, `NAVIGATION HANDSHAKE` |
| Navigator | `memory_node/attian/index.html` | Page cards, restricted/public descriptions |
| Achievement Repository | `memory_node/attian/achievementrepository/index.html` | Achievement entries and Administrator narration |
| Artifact Vault | `memory_node/attian/artifactvault/index.html` + `scripts/archive-content-data.js` | Page intro in HTML; new generated-card metadata in data file |
| Companion Database | `memory_node/attian/companiondatabase/index.html` | Companion records, metadata, Administrator comments |
| Creature Index | `memory_node/attian/creatureindex/index.html` + `scripts/archive-content-data.js` | Page intro in HTML; new generated-card metadata in data file |
| Design Lab | `memory_node/attian/designlab/index.html` | Design concepts and examples |
| Dreaming Fragments | `memory_node/attian/dreamingfragments/index.html` | Restricted fragment records |
| Field Notes | `memory_node/attian/fieldnotes/index.html` | Writing fragments and commentary |
| Detention Facility | `scripts/detention-cases.js` + `scripts/detention-triggers.js` | Court cases, questions, page-specific MUSE baits, and Navigator judicial queries |
| Grand Map | `memory_node/attian/grandmap/index.html` | Map pins, location routing, village gateway |
| Fun Village | `memory_node/attian/fantasyvillage/index.html` + `scripts/fantasy-village.js` | Map intro, SVG POI boxes, local dossier copy, commentary |
| Mission Log | `memory_node/attian/missionlog/index.html` | Quest cards, category data, requirements/objectives, rewards, story descriptions |
| Anomaliezentrum | `memory_node/attian/anomaliezentrum/index.html` + `memory_node/attian/anomaliezentrum/bar.png` + `scripts/anomaliezentrum-lexicon.js` + `scripts/anomaliezentrum-cases.js` + `scripts/anomaliezentrum.js` | English-first image-mapped investigation game; edit word translations in the lexicon and bilingual lines, evidence challenges, links, deductions, endings and reactions in the case-data module |
| Anomaliezentrum Bible | `docs/ANOMALIEZENTRALE_WORLD_AND_PRODUCT_BIBLE.md` | Permanent bar setting, detective premise, recurring cast, language support, interaction rules, and AI roadmap |
| Recommendation Engine | `scripts/recommendation-engine-data.js` | Normal recommendations, action/mood recommendations, rare events, and secondary MUSE comments |
| Research Terminal | `memory_node/attian/researchterminal/index.html` | Research entries and filters |
| Signal Records | `memory_node/attian/signalrecords/index.html` | Media records, category dividers, persistent remarks, and filters |
| System Failure Log | `memory_node/attian/systemfailurelog/index.html` | Red-signal records and restricted notes |
| Update Log | `memory_node/attian/updatelog/index.html` | Add newest patch inside `patch-stream`, above the previous newest patch |
| Visitor Terminal | `memory_node/attian/visitorterminal/index.html` | Offline notice, disabled form shell, archive-offline message |

## Navigator Search Responses

For normal manual additions, edit:

`scripts/navigator-response-data.js`

Add one object to `window.NAVIGATOR_RESPONSE_BANK` with:

- `terms`: words or phrases visitors may type
- `speaker`: `administrator`, `muse`, or `red`
- `text`: the in-character response shown inside the Navigator search core
- `routes`: matching `data-route` names to reveal and illuminate
- `node`: the short destination label shown after the commentary
- `showAll`: optional `true` for help/system replies that should retain the whole map
- `mode`: optional `suggestion`, `pending`, `question`, or `error`; omit it for a normal route
- `virtualCode`, `virtualTitle`, `virtualText`: optional labels for the temporary node shown by `pending`, `question`, and `error`

Keep equivalent terms with the same answer in one entry. A trigger may intentionally appear in multiple entries when it has different answers; the Navigator randomly selects one of the equally specific responses whenever that query is typed. Route-related commentary should end through the `node` field instead of spending its prose saying “go there.”

The same file contains three editable arrays:

- `NAVIGATOR_RESPONSE_BANK`: current curated responses
- `NAVIGATOR_LEGACY_ROUTED_RESPONSES`: preserved older responses already attached to destinations
- `NAVIGATOR_UNASSIGNED_RESPONSES`: preserved older responses displayed through the gray unconnected node

To classify an unassigned response, move its object into `NAVIGATOR_LEGACY_ROUTED_RESPONSES`, remove the gray-node `virtual*` fields, change or remove `mode: "question"`, and add the appropriate `routes` and `node` values.

Use `suggestion` with one or more `routes` when a term has no exact record but could plausibly live in existing nodes. Use `pending` for a sensible future node, `error` for a deliberately rejected signal class, and `question` for a curated strange/uncertain signal. Completely unknown terms automatically use the question-mark node.

## Recommendation Engine

For ordinary content additions, edit `scripts/recommendation-engine-data.js`:

- `MUSE_RECOMMENDATIONS`: preserved free-range suggestions used by “surprise me”
- `MUSE_CONTEXTUAL_RECOMMENDATIONS`: parameter-aware suggestions with `actions`, `moods`, `title`, `muse`, and `admin`
- `MUSE_GLITCHES`: rare signal events
- `MUSE_SECONDARY_COMMENTS`: occasional MUSE follow-ups that replace Administrator review

The available action IDs are `watch`, `read`, `play`, `make`, `eat`, `visit`, `listen`, `do`, and `think`. Mood IDs are listed directly beside the contextual bank. Use several moods when a recommendation fits more than one emotional state. Layout belongs in the page HTML/CSS; selection and rare-event behavior belong in `scripts/recommendation-engine.js`.

## Generated Visual Archive Copy

Some visible card text is generated by JavaScript rather than written directly in HTML.

For future manual entries, edit `scripts/archive-content-data.js`.

`scripts/visual-archive.js` is the renderer and still contains older base metadata. Avoid editing it for ordinary content additions unless changing layout or behavior.

Use `scripts/archive-content-data.js` for:

- Creature card metadata: `creatureMeta`
- Artifact card metadata: `artifactCatalog`
- Generated Artifact Vault manifest: `artifactItems`
- Generated Creature Index manifest: `creatureItems`
- Optional artifact type families if a new image family is added later

Filename conventions used by the generated archive:

- Creatures: `images/creatureindex/creature7.png` and optional `images/creatureindex/creature7_original.jpeg`
- Artifacts: `images/artifactvault/drawing2.png`, `images/artifactvault/memory5.png`, `images/artifactvault/mini4.png`
- Originals: add `_original` before the extension when available
- Optimized preferred formats: add `.avif` and `.webp` beside the original.
- Thumbnail preferred formats: add `_thumb.avif` and `_thumb.webp` beside restored display images.
- Creature entries render as collectible card fronts with full contained artwork, types, six shared stats, inspectable skills, a short profile, and a structured quest.
- Use the same stat order for every creature: `Power`, `Speed`, `Courage`, `Wisdom`, `Charisma`, `Stealth`. Give every `skillSet` name a matching short entry in `skillDetails`.
- Long stories, field metadata, source links, and Administrator review live in the optional lore shelf inside each card.
- Keep the restored PNG at full resolution; each Creature Index card links directly to it for inspection in another tab.
- Keep `_original` PNG/JPEG source fragments as fallback, backup, and comparison material.

Detailed recipes and examples are in `docs/CONTENT_AUTHORING_GUIDE.md`.

## Global Text

- Legal footer: `scripts/legal-footer.js`
- Restricted page password overlay: `scripts/restricted-access.js`
- Main entry page behavior: `scripts/main-page.js`
- Detention Facility court cases: `scripts/detention-cases.js`
- Detention bait placement and probability: `scripts/detention-triggers.js`
- Court flow and verdict rules: `scripts/detention-court.js`
- Referral-only facility intake: `scripts/detention-facility.js`
- Detention Carnival scenes and local state: `scripts/detention-carnival.js`
- Grand Map SVG overlay behavior: `scripts/grand-map.js`
- Grand Map live SVG map: `images/Map/world_rw.svg`
- Grand Map country dossier data: `images/Map/countries-index.json`
- Grand Map segmentation instructions, not loaded live: `docs/GRAND_MAP_SEGMENTATION_GUIDE.js`
- Alpha checkpoint audit: `docs/ALPHA_CHECKPOINT_AUDIT.md`
- Manual content authoring guide: `docs/CONTENT_AUTHORING_GUIDE.md`
- Artifact Vault generated image assets: `images/artifactvault/`
- Creature Index generated image assets: `images/creatureindex/`
- Administrator assistant visual shell: `scripts/admin-assistant.js`
- Mission Log filters, local tracking, and objective progress: `scripts/mission-log.js`
- Site-wide visual styling: `css/style.css`
- Detention/court styling: `css/detention.css`
- Detention Carnival environment: `css/carnival.css`

## Detention Facility Cases and Baits

The Detention Facility is a referral-only disciplinary sector. Do not add a normal Navigator link to it.

To add a case, edit `scripts/detention-cases.js` and give it a permanent case ID, title, charge, visible evidence, and exactly five fair multiple-choice questions. Every question needs a `correctIndex`; vary its position and make every answer derivable from the visible evidence and interaction itself.

To make that case discoverable, edit `scripts/detention-triggers.js`. Add an optional bait to the appropriate `pagePools` list, or add a deliberate exact search phrase to `navigatorQueries`. Ordinary pages use the shared 30% appearance rate and building nodes use the explicit `pageChances` override. Baits should be inserted into a relevant record, image frame, map panel, or machine control—not detached from the page when a native placement is available. Only one appears per visit, and ignoring it has no consequence.

Use `?detention-demo=1` on an eligible archive page during local testing to force one rotating bait to appear. Court and verdict state is stored only in `sessionStorage`; no visitor identity or remote telemetry is collected.

The Carnival is one environment inside the facility page, not a set of separate game pages. Its scene identity copy lives in `sceneMeta`, rendered game/NPC interfaces use the `render…` functions, and click consequences are routed through `handleFocusAction` in `scripts/detention-carnival.js`. Keep new grounds interactions data-driven, add their ID to the matching discovery list, and connect them with a real `data-carnival-scene` button. Preserve at least one complete release route whenever rewards change: Wheel, Cake Trial, and the grounds chain currently provide separate token paths. During local development, `/memory_node/attian/detentionfacility/?carnival-demo=1` previews the admitted flow without manufacturing a public bypass.

## Visitor Terminal State

Visitor Terminal is intentionally offline for now because the Supabase backend is inactive until the final version.

- Do not re-add Supabase calls unless the user asks to reactivate it.
- Keep the page red/offline through `body.visitor-offline-page`.
- Keep the Navigator entry marked as yellow construction while the terminal backend is unavailable.
- If reactivated later, update the Visitor Terminal page, Navigator label, CSS state, and Update Log together.

## Future Content Sources

Unimplemented notes and raw ideas live in `docs/content-sources/`, indexed by `docs/PROJECT_BACKLOG.md`.

Use those files as source material, not public copy. Curate, anonymize, and adapt before moving anything into a page.

Important source files:

- `docs/content-sources/mission-log-quest-seeds.txt`
- `docs/content-sources/achievement-repository-seeds.txt`
- `docs/content-sources/research-terminal-topic-seeds.txt`
- `docs/content-sources/signal-records-source.txt`
- `docs/content-sources/system-failure-log-seeds.txt`
- `docs/content-sources/creature-index-story-seeds.txt`
- `docs/content-sources/companion-database-seeds.txt`
- `docs/content-sources/chaos-index-ruleset.txt`
- `docs/content-sources/site-backlog-raw.txt`

## Update Log Rule

When changing visible site behavior or content structure, add a new patch entry at the top of:

`memory_node/attian/updatelog/index.html`

Do not replace older entries. The update log is append-at-top only.
