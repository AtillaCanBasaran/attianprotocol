# Anomaliezentrum implementation audit

## Current architecture

- Buildless static HTML/CSS/JavaScript served from the repository root.
- Canonical entry point: `memory_node/attian/anomaliezentrum/index.html`.
- Compatibility route: `memory_node/attian/deutschprotocol/index.html` redirects to the canonical page.
- Presentation before the milestone: the shared `css/style.css`, with an isolated `ANOMALIEZENTRUM 0.6.0` section. The implementation adds a `0.7.0` enhancement layer without discarding the room.
- Runtime before this milestone: one `scripts/anomaliezentrum.js` file containing content, state, rendering, translations, drink interaction, fieldwork, evidence, deduction, and endings.
- Shared Attian framing exists through `scripts/admin-assistant.js`, but the Anomaliezentrum does not currently load it. This is appropriate: Administrator and MUSE should remain occasional framing voices rather than bar staff.

## Existing systems worth preserving

- CSS-layered room with independently focusable counter, radio, alchemy shelf, lost-property shelf, and front door.
- Rain, lamp, silhouette, location, and reduced-motion treatments.
- Semantic buttons, visible focus states, live dialogue updates, and responsive layouts at 900px and 640px.
- Clickable German word glosses and a four-stage sentence-support ladder.
- Local notebook entries.
- Canonical Case 01, its three destinations, three evidence records, deduction, and three verdicts.
- Pause-and-return behavior between fieldwork and the bar.

## Gaps found against `guide.md`

- Only notebook entries persist; shift, character, drink, case, evidence, hypothesis, verdict, radio, and settings state are volatile.
- Content and engine logic are coupled, making additional shifts or cases expensive and error-prone.
- Drink preparation is a small ingredient puzzle rather than a reusable customer-order system.
- No recurring guest can remember a prior service choice.
- The radio and lost-property shelf produce random text instead of deterministic, revisit-able records.
- The notebook has no people, evidence, cases, vocabulary, or personal-note sections.
- There is no shift closing report, next-shift flow, state migration, invalid-save recovery, or visible reset control.
- Station clicks update a dialogue panel but do not yet create a strong focused-object interaction.
- Case evidence can be collected, but observation, interpretation, and conclusion are not yet modeled separately.
- No production bar artwork or audio exists. Current CSS-layered art is the supported fallback and should remain functional without external assets.

## Milestone priorities

1. Split authored content, versioned state, and rendering into separate browser modules.
2. Add validated autosave with migration from the notebook-only save key.
3. Implement an in-room station focus layer with reliable return behavior.
4. Replace the first drink choice with a compositional preparation station and clarification dialogue.
5. Persist Frau Nebel's served drink and make her return on the next shift with a real memory check.
6. Add shift closing reports, assistance settings, notebook sections, and reset confirmation.
7. Preserve and reconnect Case 01 to the new state model before deepening its witness and deduction mechanics.

## Milestone outcome

All seven priorities above are implemented in `0.7.0`. Case 01 now also separates evidence into observation, interpretation, and reliability, and its deduction accepts two defensible readings instead of forcing a single “correct” theory.

The `0.8.0` follow-up widens the usable bar foundation with four customer encounter types, a pre-emptive drink laboratory, seven manual radio channels, a global language lens, and an investigation/document-preparation desk. It also introduces the intake and document stage for Case 02, “Der Aufzug der Ausreden”; its fieldwork is deliberately identified as future work instead of presented as finished.

The next milestone should deepen Case 01 with authored witness conversations and typed player language, make returned lost property a stronger relationship callback, and add focused automated interaction tests. Production illustration and audio remain optional enhancements; the CSS room and muted fallback continue to be the baseline.

## Environment prototype reset — 0.9.0

At the user's direction, the visible German-learning systems were set aside temporarily. `bar.png` now defines the room, with accessible hotspots mapped to the radio, front counter, lower cocktail shelf, and case desk. The page uses English placeholder content, four patron scenarios, manual radio tuning, lightweight drink mixing, a silhouette conversation state, and document-to-fieldwork case flow. The authored German data and versioned state modules remain untouched but are not loaded by this prototype.

## Guide 2 investigation milestone — 0.10.0

The room prototype now has a case-agnostic investigation layer instead of hardcoded placeholder field scenes. `scripts/anomaliezentrum-cases.js` supplies a seven-case catalogue, recurring patrons, stable line IDs, locations, evidence, witness questions, deductions, endings, and follow-up transmissions. The shared engine renders that data, persists it defensively, and connects it to the bar counter, drink station, case board, city map, notebook, recovered-object shelf, radio, and Nachtprotokoll.

`Die Toten der Pumpstation` is the complete playable vertical slice: a counter intake from Emil Hartmann, five locations, eight linked evidence records, three witness chains, a gated three-part deduction, and four distinct verdicts whose consequences remain visible. German is again primary in authored scenes, with optional English reveal and contextual vocabulary capture. The other six Guide 2 concepts appear only as clearly labelled catalogue foundations until their dialogue and evidence chains are authored to the same standard.

## Active reasoning and authored response pass — 0.11.0

The Pumpstation case now asks the player to reason rather than merely exhaust locations. Three authored evidence pairs must be connected before the deduction opens: the impossible pump sound, Emil's removed name and payroll fraud, and the gap between Marta's decision and the rewritten safety report. These connections are data-driven and saved in the notebook.

After solving the deduction, the player writes a short German case theory. Local deterministic feedback recognises useful causal connectors, but grammar quality never blocks progression when the meaning is long enough to understand. Each ending now changes Emil's trust, advances the night, alters the bar's ambient state, unlocks a persistent memory strip and radio frequency, and produces ending-specific return dialogue. All visible German words are interactable; known glossary terms reveal direct meanings, while unknown terms preserve their full English sentence context for later review.

## English-first playable case pass — 0.12.0

The complete visible case flow now starts in English and requires no German knowledge. Every one of the 113 authored bilingual lines renders English first, exposes a full German sentence reveal and offers an English explanation of relevant German grammar. A dedicated lexicon covers every distinct English token in the current authored corpus; story words are individually clickable and saved as English-to-German notebook entries. Answer buttons expose their authored German equivalents on hover and focus.

Evidence pickup is no longer a generic click. The distress recording, pressure log, maintenance schedule and payroll records each have a case-specific interpretation challenge with retry feedback. Interviews, evidence pairing, deduction, the written theory and moral outcome remain separate game stages. The written theory accepts English or German, and a fresh `v2` browser-local save namespace keeps the English-first word archive internally consistent without deleting the prior prototype save.
