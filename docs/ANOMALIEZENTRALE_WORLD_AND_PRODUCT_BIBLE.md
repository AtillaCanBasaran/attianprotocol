# Anomaliezentrum — World, Product, and AI Roadmap

## One-sentence purpose

Anomaliezentrum is an interactive German-learning story world where the player runs a safe little bar in a dangerous gray city, works as a private detective for anomalies, and learns by hosting, understanding, investigating, judging, and remembering German inside cases they genuinely want to solve.

## Permanent identity

The section remains an X-files/SCP-inspired paranormal detective universe inside Attian Protocol. This identity is permanent.

- The player is both barkeeper and private detective for anomalies.
- The home hub is **Die Letzte Laterne**, the player's bar and unofficial detective office.
- Cases range from ridiculous odd jobs to dangerous monsters and reality failures.
- Serious anomalies may symbolize real issues: grief, burnout, bureaucracy, isolation, manipulation, prejudice, fear, addiction, avoidance, or loss of identity.
- Humor and German everyday culture keep the world human. Horror earns its weight through character and consequence, not gore.
- The interface must never become a generic course dashboard, fantasy quest board, or list of grammar units.

## Why this section exists

The goal is conversational confidence, comprehension, recall, and expressive freedom—not visible completion of a language syllabus. German is the means by which the player:

- understands a suspicious statement;
- notices a contradiction;
- asks a useful question;
- chooses a tone;
- reassures, bargains, jokes, refuses, or bluffs;
- reconstructs a missing phrase;
- classifies words and phrases as clues;
- writes short messages or conclusions;
- develops relationships with recurring characters.

Difficulty should rise through situation, speed, ambiguity, slang, emotional pressure, and the amount the player must produce. Do not display A1/A2/B1 labels. Use immersive signals such as `Flackern`, `Unruhig`, `Instabil`, `Rot`, or case-specific warnings.

## Die Letzte Laterne

The bar is the mission hub and the narrative heart of the section.

- The player runs the counter, offers hospitality, listens, and decides which stories become cases.
- Regulars visit without always offering a case. A conversation can be the entire scene.
- Newcomers bring rumors, jobs, lies, objects, monsters, or problems they do not yet recognize as anomalous.
- Completed cases alter later bar dialogue and relationships.
- The old radio can interrupt any evening with Red Signal.
- Objects behind the bar can become evidence, callbacks, or future case triggers.
- The bar should feel warm enough to return to and strange enough that leaving never feels entirely safe.

### Regulars

**Admin — case controller heard through files and official channels**
Precise, dry, sarcastic, and protective. Admin spots what a sentence legally or logically commits the speaker to and separates language quality from decision quality. Admin does not replace the player behind the bar.

**Muse — window-table regular**
Warm, observant, playful. Muse offers the smallest useful clue, notices emotional subtext, and helps the player try again without turning the scene into a lesson.

**Red Signal — the old radio**
Not quite a person and not merely equipment. It broadcasts warnings, intercepted speech, competing accounts, and fragments from cases that may not have happened yet.

**Gremlin — banned regular who remains present**
Chat slang, memes, terrible shortcuts, occasional accidental insight. Gremlin owes the bar money and gives the player reasons to challenge, decode, or reuse contemporary German.

### Initial supporting cast

**Hausmeister Rudi** — practical, tired, repeatedly adjacent to impossible infrastructure.
**Frau Kappel** — commuter, careful witness, suspicious of anything that works too perfectly.
**Dr. Null** — lab regular who distrusts confident machines and under-labeled axes.
**Herr Niemand** — a polite newcomer whose records insist he does not exist.
**Mara Krähe** — courier and occasional case broker; knows which rumors have teeth.
**Formular 25** — a self-authorizing document that profiles whoever reads it.

New characters need a desire, a speaking rhythm, a reason to return, and at least one relationship with another character. Avoid disposable quest dispensers.

## Case spectrum

1. **Conversations:** bar talk, arguments, jokes, confessions, gossip, relationship development.
2. **Odd jobs:** missing Pfand, haunted printers, impossible delivery notes, a neighbor's suspiciously polite shadow.
3. **Everyday anomalies:** Bahn, supermarkets, offices, WG chats, customer service, clubs, appointments, bureaucracy.
4. **Scientific cases:** structural biology, overfitting, instruments that invent certainty, lab politics.
5. **Digital anomalies:** ragebait, algorithmic ghosts, recommendation systems, corrupted group chats.
6. **Monsters and symbols:** entities that embody avoidance, shame, grief, burnout, manipulation, or isolation.
7. **Rare real-world assignments:** an in-app rehearsal followed by an optional self-reported action outside the app.

Every serious metaphor must still work as a literal story. Do not explain the symbolism while the player is living it.

## Language-support contract

The playable investigation must be understandable without prior German knowledge.

1. **English first:** narration, evidence, questions, answers and decisions appear in natural English by default.
2. **Word discovery:** every English word inside authored story lines is clickable and reveals its corresponding German meaning.
3. **Sentence discovery:** every authored line can reveal its complete natural German sentence.
4. **Grammar context:** optional English explanations describe the relevant German word order or construction.

Selectable answers expose their authored German sentence on hover or keyboard focus. Interface buttons expose deterministic German glosses. Words can be saved to the local notebook as an English-to-German archive. German remains useful and rewarding, but it never blocks navigation, evidence collection, deduction or endings.

## Interaction principles

- Start with story intent, then choose the language interaction that expresses it.
- Multiple choice is useful for meaningful decisions, interpretation, tone, and evidence—not filler.
- Typed input belongs at moments worth remembering: asking, replying, completing a phrase, naming a theory, or writing a short message.
- Failure changes the conversation or produces a clue. It should not simply show a red X.
- A linguistically good threat can still be a bad decision. A messy request can still communicate successfully.
- Reuse important phrases in new circumstances so recall has narrative value.
- Let characters remember saved words, previous choices, jokes, promises, and preferred tone.
- Keep individual scenes short enough to replay.

Supported interaction families include dialogue choices, missing words, sentence ordering, evidence comparison, timeline reconstruction, multi-selection, tone/register choice, chat interpretation, question writing, short reports, delayed recall, clue classification, and real-world rehearsal.

## Current technical structure

- `memory_node/attian/anomaliezentrum/index.html` — image-mapped room, compact investigation panel, case-board hotspot, and persistent tool rail.
- `memory_node/attian/anomaliezentrum/bar.png` — current placeholder room artwork and spatial source of truth for interaction placement.
- `memory_node/attian/deutschprotocol/index.html` — compatibility redirect only.
- `scripts/anomaliezentrum-data.js` and `scripts/anomaliezentrum-state.js` — retained language/content foundation for a later reintegration; intentionally not loaded by the current design prototype.
- `scripts/anomaliezentrum-lexicon.js` — validated English-to-German word dictionary for every token currently used in authored story lines.
- `scripts/anomaliezentrum-cases.js` — versioned, data-driven investigation catalogue. It contains recurring patrons, the complete Pumpstation vertical slice, and six future case records.
- `scripts/anomaliezentrum.js` — shared room and investigation engine for hospitality, travel, interviews, evidence, deductions, endings, notebook entries, radio follow-ups, and persistent outcomes.
- `css/style.css` — shared Attian styling plus the `THE LAST LANTERN 0.12.0` image-led investigation presentation.
- Browser-local prototype key: `attian-lantern-investigations-v2`.

The current `0.12.0` slice is English-first and playable without German knowledge. `The Dead of the Pumping Station` includes four evidence-specific inspection challenges, three witness chains, three evidence connections, three deductions and a free-text theory that accepts either English or German before four moral endings. Every authored story word has a validated German gloss and every line has a complete German reveal. The result persists in room ambience, radio, Night Protocol, trust state and Emil's return dialogue. The six remaining `guide2.md` cases remain catalogue foundations, not misrepresented as finished scripts.

Authored content, persistent state, and rendering are separate. New cases should enter the case-data layer and reuse the engine before any AI-generated material is introduced.

## AI backbone roadmap

### Phase 1 — stable authored contracts

- Define a versioned case schema for scenes, speakers, choices, intents, clues, consequences, callbacks, and support text.
- Give every line stable IDs.
- Store authored four-stage language support where precision matters; retain deterministic fallbacks.
- Record only local, inspectable player state during prototyping.

### Phase 2 — model-assisted understanding

- Add a provider-neutral adapter behind free-text moments.
- Ask the model for structured intent, confidence, tone, referenced clues, and meaning-changing errors—not raw uncontrolled prose.
- Keep authored fallbacks for offline use and low-confidence responses.
- Separate character reaction from language feedback in the output contract.
- Never allow the model to silently rewrite permanent world canon.

### Phase 3 — dynamic conversations in the bar

- Give recurring characters bounded memories and relationship state.
- Generate optional conversations from current bar occupants, completed cases, saved clues, and recent phrases.
- Constrain every character with a voice card, knowledge boundary, current desire, and forbidden behaviors.
- Allow conversations to end without becoming missions.

### Phase 4 — dynamic case direction

- Assemble cases from authored premises, locations, anomalies, characters, interaction templates, and learning targets.
- Let player decisions choose branches; do not let the model invent consequences that contradict established evidence.
- Use a case director to track open questions, evidence, promises, danger, humor callbacks, and a reachable ending.
- Validate generated German, translations, and clue metadata before display.

### Phase 5 — adaptive language memory

- Track which words and phrases were viewed, saved, recalled, used, misunderstood, or avoided.
- Reintroduce them naturally through characters and later cases.
- Estimate support needs per context rather than assigning a permanent level to the player.
- Offer export, inspection, correction, and deletion of all remembered language data.

## AI safety and quality boundaries

- The player must know when text is generated.
- Sensitive symbolic stories should remain authored or tightly directed.
- No diagnosis, therapy simulation, or claims that the system knows the player's hidden psychology.
- Political humor may target systems, contradictions, rhetoric, and bureaucracy; avoid dehumanization and invented factual claims about real people.
- German cultural jokes need enough context to be understood rather than used as trivia gates.
- Generated translations must preserve intent, register, and ambiguity. When ambiguity matters, say so.
- The static authored experience must remain playable when AI services are unavailable.

## Near-term build order

1. Evaluate the barkeeper hub, travel, evidence, deduction, and verdict loop with the current symbolic-monster demo.
2. Move the approved loop into an engine plus versioned bar-event and case-data modules.
3. Add stable IDs and authored support metadata to every line, choice, clue, and ending.
4. Expand bar state: current guests, regular relationships, rumors, open tabs, ingredients, and conversations.
5. Add one conversation-only evening and one real-world micro-assignment without forcing either into a case.
6. Add drinks whose ingredients recall saved vocabulary naturally in later scenes.
7. Define the structured AI adapter and run it in mock mode before connecting a provider.
8. Add privacy controls and a visible memory inspector before any server-side persistence.

## Definition of success

The section succeeds when the player returns because they want to see who entered the bar and what happened next—and discovers that they understood, remembered, and used more German while doing it.
