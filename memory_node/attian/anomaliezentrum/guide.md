# CODEX IMPLEMENTATION BRIEF
## ATTian Protocol: Die Letzte Laterne // Anomaliezentrum
### Comprehensive redesign and expansion of the existing narrative German-learning game

**Project URL:** https://attianprotocol.net/memory_node/attian/anomaliezentrum/

**Implementation objective:** Transform the existing Anomaliezentrum prototype into a polished, interactive, persistent, German-language neo-noir detective bar. Preserve and expand the established concept rather than replacing it with an unrelated application.

**Important:** This is an implementation task, not merely a request for architectural suggestions. Inspect the existing repository, identify the relevant code and assets, implement the systems described below, test them, and report completed functionality and remaining limitations.

---

# 1. The vision

Die Letzte Laterne should feel like a small, atmospheric narrative game living inside Attian Protocol.

The player is a bartender and private investigator working the night shift at **Die Letzte Laterne, Nebelgasse 13**, a peculiar establishment where customers bring ordinary problems, extraordinary experiences, and occasionally evidence that reality is malfunctioning.

The player prepares drinks, speaks with recurring characters, listens to the radio, investigates anomalies, collects evidence, draws conclusions, and makes decisions that affect later events.

German learning is deeply integrated into these activities. Understanding German should help the player uncover secrets, recognize contradictions, prepare correct orders, and navigate social situations.

**This must be a good game independently of its educational purpose.**

A fluent German speaker should still enjoy the mysteries and characters. A German learner should have enough assistance to participate without reducing the experience to simplistic vocabulary drills.

### Creative influences

Draw inspiration from the conversational intimacy of *Coffee Talk*, the interactive bartending and character-driven storytelling of *VA-11 Hall-A*, and the investigative atmosphere of noir detective fiction and anomalous-fiction archives.

Do not directly copy their artwork, dialogue, interfaces, characters, fictional universes, or gameplay assets. Die Letzte Laterne must develop its own visual and narrative identity.

### Desired tone

- Warm and intimate inside the bar, cold and uncertain outside.
- Neo-noir with subtle cyberpunk and supernatural influences.
- Mysterious, melancholic, clever, occasionally comforting.
- Humor that develops from circumstances, character motivations, bureaucracy, contradictions, and unexpected interpretations.
- Occasional symbolic stories about memory, identity, responsibility, loneliness, time, belonging, and the unreliability of human recollection.
- Unsettling moments should be restrained and memorable, not constant horror effects.
- Some mysteries may remain partly unresolved.

Avoid generic random humor, constant fourth-wall breaking, and endlessly eccentric characters. Ordinary interactions are important because they establish a believable world.

---

# 2. First task: audit and preserve the existing implementation

Before making changes, inspect the actual project files.

Identify:

1. The Anomaliezentrum page entry point and related HTML/templates.
2. Existing CSS, design tokens, typography, and shared Attian Protocol components.
3. Current JavaScript state management, event handlers, and interactive scenes.
4. Existing image, SVG, sound, and animation assets.
5. The persistence mechanism used by the local notebook.
6. Existing dialogue, case definitions, evidence logic, and deduction mechanisms.
7. Current responsive layouts and accessibility provisions.
8. Any shared Administrator/MUSE dialogue or character-rendering systems.

Do not assume the framework, filenames, or architecture. Adapt the implementation to what actually exists.

### Existing concepts to preserve

The current live page establishes:

- **Die Letzte Laterne**, Nebelgasse 13.
- Player role: **Barkeeper · Privatdetektiv**.
- **Theke / Gäste bedienen**: customer interaction.
- **Altes Radio**: radio investigation and broadcasts.
- **Alchemie-Regal**: drink preparation and experimentation.
- **Fundbüro**: abandoned and recovered objects.
- **Nebelgasse**: exploration outside the bar.
- **Nachtprotokoll**: shift, weather, case, evidence, and guest status.
- **Lokales Notizbuch**: vocabulary and evidence retained in the browser.
- **Akte 01: Das Wesen in der verlorenen Stunde**.
- Jonas as the first case's subject.
- Three investigation destinations: **Mietshaus 4B**, **Haltestelle West**, and **Amt für verlorene Zeit**.
- Evidence gathering, deduction, and a final reporting decision.

Treat these as existing canon.

Inspect their actual implementation before changing behavior. If an existing feature already works, improve or integrate it rather than rewriting it unnecessarily.

Preserve compatibility with the rest of Attian Protocol. The Anomaliezentrum should feel like a special world contained inside the archive, not a separate website that happens to use the same domain.

---

# 3. Overall game structure

The game operates through connected **night shifts**.

Each shift may contain ordinary customers, drink preparation, optional conversations, radio transmissions, evidence investigation, and story progression.

The main loop is:

1. Open the bar.
2. Review the current shift and unresolved cases.
3. Meet customers and serve drinks.
4. Discover or accept an anomaly investigation.
5. Examine objects, question witnesses, and explore locations.
6. Gather and interpret evidence.
7. Construct and test a hypothesis.
8. Decide how to resolve or report the case.
9. Close the shift and observe its consequences.
10. Begin the next shift in a world that remembers earlier decisions.

Not every shift should require every step.

Some nights should be quiet and conversational. Others should involve extensive fieldwork. Certain storylines can develop across several shifts.

### Time progression

Use controlled in-game time rather than forcing visitors to wait in real time.

Major actions may advance the fictional clock. Small interactions, vocabulary lookups, and rereading conversations should generally not consume in-game time.

Avoid strict time limits in the first implementation. Do not punish players for reading slowly or using language assistance.

### Initial scope

Build a fully functioning vertical slice around the existing first case before expanding the number of cases. However, architect the system to support multiple shifts, characters, investigations, and endings without substantial rewrites.

The final system should support the additional cases outlined later in this specification.

---

# 4. Visual redesign: the bar must feel like a place

The most significant visual improvement should be replacing the feeling of independent webpage panels with a coherent, explorable environment.

## 4.1 The main scene

The central screen should depict the interior of Die Letzte Laterne.

Suggested visual composition:

**Background**

- Rain-streaked windows overlooking Nebelgasse.
- Old brick, dark timber, and aged metal.
- Distant streetlamps, silhouettes, and occasional passing vehicles.
- A discreet sign showing the bar's name.
- Shadows with enough visual variation to imply a lived-in building.

**Middle ground**

- Shelves of glasses and bottles.
- An old radio.
- A wall with case files, maps, photographs, and pinned evidence.
- A coat rack and lost-property shelf.
- Seating areas where recurring customers appear.
- Warm hanging lamps or an old brass desk lamp.

**Foreground**

- The bar counter.
- Preparation equipment and glasses.
- A notebook or case folder.
- Interaction space for the current customer.
- A place where selected objects can be examined.

**Interface layer**

- Small interactive hotspots attached to actual objects.
- Character dialogue.
- The current shift and case information.
- Contextual controls that appear when an object is selected.

Avoid turning the main room into a grid of cards with generic icons.

The user should feel that clicking the radio means walking up to the radio, not opening a dashboard module labeled RADIO.

## 4.2 Art direction

Use illustrated neo-noir with restrained cyberpunk details.

Suggested palette, subject to existing site design tokens:

- Near-black and charcoal for structural shadows.
- Deep plum and violet for archive integration.
- Warm amber and muted gold for interior lighting.
- Desaturated blue-grey for the rainy city.
- Controlled cyan accents for unusual technology and investigatory interfaces.
- Occasional muted burgundy for tension.

The room should be recognizable as part of Attian Protocol, but it should not be uniformly neon purple.

**The warmth of the bar must contrast with the surrounding archive and the cold city.**

Art should feel painterly, atmospheric, and intentional, not like glossy generic AI-generated cyberpunk wallpaper.

Favor strong silhouettes, readable lighting, selective detail, and cohesive asset design.

## 4.3 Layered implementation

Do not implement the entire scene as one static image with arbitrary clickable coordinates.

Use a layered composition with independently interactive objects.

Potential implementation:

- A scalable background illustration or SVG.
- Independent guest portraits and expression layers.
- Foreground furniture and object layers.
- Semantic HTML controls aligned to scene objects.
- CSS transitions for focus changes.
- SVG or CSS effects for radio indicators, lighting, rain, and interface responses.

The exact technology should follow the existing project architecture.

A small number of cohesive reusable assets is preferable to dozens of unrelated illustrations.

## 4.4 Scene focusing

Selecting an object should focus the experience on that object while preserving the sense of physical location.

Examples:

**Click radio:** the radio comes forward, showing tuning controls, a frequency display, and broadcasts.

**Click bar counter:** the drink preparation surface opens over the foreground.

**Click notebook:** a notebook or folder unfolds, with pages for vocabulary, people, evidence, and cases.

**Click case board:** the evidence wall becomes the central interaction.

**Click front door:** the street map or exterior scene opens, with travel destinations.

Each interaction should offer an obvious return to the bar.

Prefer transitions within the same page. Avoid unnecessary full-page reloads.

## 4.5 Environmental animation

Add restrained, low-cost atmosphere:

- Rain moving down the windows.
- Slight lamp fluctuations.
- Soft radio activity or moving frequency indicators.
- Steam from a fresh drink.
- Occasional reflected streetlight movement.
- Small changes in NPC expressions.
- Physical-feeling transitions when objects open.

Animations should be subtle and independent of critical gameplay.

Support reduced-motion preferences. Avoid seizure-inducing effects, constant flashing, and excessive parallax.

## 4.6 Responsive behavior

Desktop can use the illustrated room as the primary scene with contextual overlays.

On mobile:

- Focus one environmental area at a time.
- Make all hotspots sufficiently large and accessible.
- Place essential story and dialogue content in readable panels.
- Keep the notebook and current objective available.
- Avoid horizontal overflow, clipped dialogue, and inaccessible inventory controls.

Preserve immersion without sacrificing usability.

---

# 5. The narrative and dialogue engine

The project needs a reusable narrative system rather than hardcoded independent dialogue chains.

Each scene should support:

- A unique scene identifier.
- Location and shift requirements.
- German dialogue and narration.
- Optional English translations.
- Character identity and expression.
- Available player responses.
- Conditions determining which responses appear.
- State changes after a response.
- Evidence and vocabulary discoveries.
- Relationship or narrative flags.
- Scene transitions.
- Optional callbacks for visual or audio effects.

Dialogue must be able to branch and reconverge.

### Important narrative design rule

Different dialogue choices should not simply produce different jokes followed by identical consequences.

Some choices may change:

- What information a character reveals.
- Whether that character trusts the player's discretion.
- Which investigation path becomes available.
- Whether the character returns on another night.
- The wording of a future conversation.
- Which ending or report options become available.

Not every choice needs a major consequence, but meaningful choices should have meaningful effects.

### Conversation styles

Support at least:

1. Casual conversations.
2. Customer orders.
3. Investigative questioning.
4. Confrontational or delicate conversations.
5. NPC-initiated conversations.
6. Reactions to the player's previous decisions.

### Natural German

German should be the default dialogue language.

Dialogue should sound like something a German speaker might actually say, not sentences engineered solely to demonstrate grammar.

Use natural levels of formality, hesitation, implication, and conversational context.

MUSE may be energetic, associative, and chaotic. The Administrator is precise, sarcastic, and procedural. Their appearances should not overwhelm the actual in-world characters.

---

# 6. The bartending system

Drink preparation must be an actual gameplay mechanic.

It should be enjoyable even when no anomaly is involved.

## 6.1 Customer orders

Customers can express requests in different ways.

**Explicit order**

"Ich hätte gern einen schwarzen Kaffee."

**Preference-based order**

"Etwas Warmes, bitte. Aber nicht zu süß."

**Contextual order**

"Ich muss heute Nacht noch arbeiten. Haben Sie etwas ohne Alkohol?"

**Personal or unusual order**

"Das Gleiche wie gestern. Nur diesmal ohne Zimt."

Customers may also order based on mood, memory, or personal history.

The player interprets the request and prepares a suitable drink.

## 6.2 Preparation interface

Create a physical-looking preparation station within the bar scene.

A reasonable first system could include:

- Base ingredient.
- Temperature or preparation method.
- Sweetness.
- Optional milk.
- Optional flavor or spice.
- Garnish, when appropriate.

The combinations do not need to be chemically simulated. The important part is that choices produce recognizable drinks and meaningful responses.

Use ordinary recipes alongside a limited selection of original supernatural or alchemical drinks.

Do not use the preparation system as a disguised multiple-choice grammar test.

## 6.3 Serving consequences

The customer reacts according to:

- The order.
- Their established preferences.
- Current mood and situation.
- The prepared drink.
- Previous interactions.

Examples:

A regular appreciates that the player remembers a preference.

A customer politely corrects an incorrect order.

A particularly nervous visitor becomes more comfortable with a familiar drink.

A customer who explicitly said "ohne Zimt" should remember if cinnamon was added.

Most consequences should be subtle and social.

A correctly prepared drink should not function as a magical truth serum. Trust and disclosure must depend on context and character.

## 6.4 Clarification mechanics

Allow players to ask sensible follow-up questions before preparing an ambiguous drink.

Examples:

- "Mit oder ohne Milch?"
- "Möchten Sie etwas ohne Koffein?"
- "Wie süß darf es sein?"
- "Soll ich Ihnen etwas empfehlen?"

This is a valuable language-learning interaction because asking for clarification is a real communication skill.

Do not classify requesting clarification as failure.

## 6.5 Recurring preferences

Store established preferences for recurring customers.

A returning guest might say:

"Sie wissen schon. Wie immer."

The player can use previous knowledge or ask again.

Remembering a preference can influence the dialogue without becoming a crude friendship-point reward.

---

# 7. Recurring customers and a living social environment

The bar should contain a small, carefully written cast.

Start with approximately four or five recurring characters, plus occasional visitors.

Suggested initial roles:

### The Night-Shift Clerk

An exhausted employee of the Amt für verlorene Zeit.

Initially provides dry bureaucratic humor. Gradually reveals the personal and ethical consequences of maintaining an impossible administrative system.

### The Courier

A practical delivery worker who knows the city's streets, addresses, back entrances, and overlooked inhabitants.

A useful source of rumors and geographic knowledge.

### The Former Investigator

A retired investigator who gives useful advice but refuses to discuss one specific historical case.

Potential connection to the game's larger mystery.

### The Ordinary Neighbor

A regular customer with an unremarkable job and familiar routines.

Provides emotional grounding. Their presence, absence, and changing habits should matter more than constant eccentricity.

### The Radio Presenter

A familiar voice heard through the radio.

Their broadcasts gradually develop contradictions involving identity, time, and memory.

These are proposed roles, not replacements for any existing named characters. Preserve established characters and adapt these roles where appropriate.

## 7.1 Character memory

Track meaningful narrative variables, not just numerical affection.

Examples:

- Has met the player.
- Knows the player can keep a confidence.
- The player broke a promise.
- The player remembered their preferred drink.
- Has shared a personal story.
- Was confronted about contradictory testimony.
- Disagrees with the player's conclusions.
- Has witnessed a particular anomaly.

A person may like the player but disagree with their investigative decisions. Another may distrust them personally while respecting their competence.

Avoid reducing relationships to a single friendship percentage.

## 7.2 Ordinary shifts matter

Write some interactions without quests or supernatural twists.

A tired customer comes in, drinks tea, talks about work, and leaves.

Someone complains about the rain.

Two patrons recognize each other.

A familiar customer forgets their gloves.

These moments establish continuity and give unusual events greater impact.

---

# 8. The radio as a narrative and investigative instrument

The radio should offer more than a button that produces a random funny message.

Implement a functional radio interface with frequencies, transmission categories, and persistent discoveries.

## 8.1 Normal broadcasts

Examples:

- Weather.
- Local news.
- Municipal announcements.
- Music-program descriptions.
- Late-night interviews.
- Community notices.
- News about previously investigated incidents.

Most transmissions should be ordinary.

## 8.2 Anomalous broadcasts

Examples:

- A broadcast with tomorrow's date.
- A missing-person report involving someone still in the bar.
- The same interview with contradictory wording.
- A weather report describing an event that never occurred.
- A recording that includes a sentence the player has not yet spoken.

These should be connected to case logic, not randomly inserted for atmosphere.

## 8.3 Radio interaction

Support:

- Tuning frequencies.
- Selecting transmissions.
- Reading transcripts.
- Saving relevant excerpts as evidence.
- Comparing broadcasts.
- Revisiting previous recordings.
- Discovering optional world-building.

Audio is desirable but not required for every transmission. Do not block the experience on missing recordings.

If audio is implemented, use user-triggered playback, transcripts, volume controls, and a mute option. Avoid unexpected autoplay.

## 8.4 The radio as a German-learning tool

Broadcasts can introduce:

- Formal German.
- Reported speech.
- Time expressions.
- Future tense.
- Passive constructions.
- Distinctions between claims and confirmed facts.

A saved broadcast should retain enough linguistic context to help the player understand why its wording matters.

---

# 9. Lost property and interactive objects

Develop the existing **Fundbüro** into a small investigative station.

Objects should have physical characteristics, ownership questions, and possible connections to recurring characters or cases.

Example objects:

- An umbrella with a future owner's name.
- A receipt dated tomorrow.
- A photograph with a missing caption.
- A key labeled with an address that does not exist.
- An ordinary scarf left by a regular customer.
- A transit ticket containing contradictory timestamps.

Some objects can be harmless belongings. Others can become case evidence.

## Object interactions

Support examining, reading, comparing, cataloging, and returning objects.

Do not overbuild a massive inventory system.

A small collection of clearly defined objects with different story uses is preferable.

When a player examines an object, the interface should display:

- A visual representation.
- A concise German description.
- Observable details.
- Optional inspection actions.
- Relevant saved vocabulary.
- An evidence link, if applicable.

Separate what the player observes from what they infer.

---

# 10. Investigation and fieldwork

The existing Nebelgasse and city-map concepts should become connected, explorable investigation locations.

For the first case, preserve:

- Die Letzte Laterne.
- Mietshaus 4B.
- Haltestelle West.
- Amt für verlorene Zeit.

Each location should feel distinct.

## 10.1 Location design

A location may contain:

- A coherent illustrated scene.
- One or more NPCs.
- Inspectable objects.
- Evidence.
- Dialogue branches.
- Optional discoveries.
- A return/navigation mechanism.

Avoid using each location solely as a page with one paragraph and a button saying "Collect Evidence".

The player should perform an actual investigation.

## 10.2 Investigation actions

Useful interaction verbs include:

- Inspect.
- Ask.
- Clarify.
- Compare.
- Read.
- Listen.
- Present evidence.
- Challenge a statement.
- Leave.

These can be presented as contextual actions rather than a permanent toolbar.

## 10.3 Questioning witnesses

Questioning should involve interpreting meaning and tone.

For example, distinguish between:

"Ich habe Jonas um neun gesehen."

and:

"Seit neun habe ich Jonas nicht mehr gesehen."

These statements cannot be treated as equivalent.

A misunderstanding can lead to a clarification opportunity or a different hypothesis.

Language knowledge should help the player, but assistance must remain accessible.

## 10.4 Avoid false puzzles

Never require players to guess what the developer was thinking.

If a conclusion depends on a clue, that clue must be discoverable.

If several interpretations are reasonable, the game should acknowledge them instead of arbitrarily labeling one wrong.

---

# 11. The deduction board

This should become one of the game's signature mechanics.

The existing evidence counter and deduction concept are good starting points, but the final mechanic must involve reasoning.

## 11.1 Three layers of information

**Observation**

A fact directly established by evidence.

Example: Two transit records contain the same timestamp.

**Interpretation**

A possible explanation.

Example: A period of time may have been duplicated.

**Conclusion**

A claim supported by several observations or interpretations.

Example: The missing hour was displaced rather than stolen.

Keep these layers separate in both the interface and the underlying data.

## 11.2 Evidence definitions

Each evidence object should support:

- Unique ID.
- Case ID.
- Source/location.
- German description.
- Optional English assistance.
- Discovery conditions.
- Reliability or uncertainty.
- Connections to other evidence.
- Supported or contradicted hypotheses.
- Relevant vocabulary.
- Whether it has been collected and examined.

Do not publicly expose spoiler solutions through visible UI markup.

Client-side static game data cannot provide true secrecy, but normal players should encounter solutions through gameplay rather than through an immediately visible answer field.

## 11.3 Connecting evidence

The deduction board should let players choose evidence and establish relationships.

Examples:

- Supports.
- Contradicts.
- Same event.
- Same person.
- Temporal inconsistency.
- Unverified claim.

A connection can unlock a hypothesis or a new conversation option.

Avoid purely cosmetic string connections.

## 11.4 Hypothesis testing

Players should be able to:

1. Form a theory.
2. See the evidence supporting it.
3. See contradictions or missing information.
4. Investigate further.
5. Revise the theory.
6. Submit a conclusion when sufficient evidence exists.

Provide readable feedback.

An incorrect hypothesis should not automatically end the case. It can reveal a contradiction or direct attention toward missing evidence.

## 11.5 Multiple defensible conclusions

Some cases should have more than one credible interpretation or resolution.

Distinguish between:

- Correct factual understanding.
- Incomplete evidence.
- Ethical decisions.
- Deliberate deception.

The player might identify what happened accurately but still face a difficult decision about what to report.

---

# 12. Case 01: Das Wesen in der verlorenen Stunde

This must become the first complete, polished investigation.

Preserve the existing characters, evidence, scenes, and branching logic wherever they already exist.

The following material is a **proposed expansion**, to be reconciled with the actual current case implementation.

## Central premise

Jonas believes one hour has disappeared from his life.

Others claim to have seen him during the missing period.

The evidence suggests that the problem may not be a straightforward theft of time.

## Location A: Mietshaus 4B

The player questions a witness.

The witness's statement contains an important distinction about the last time Jonas was seen.

The player can:

- Ask when the witness saw him.
- Ask whether they saw him personally.
- Clarify the timeline.
- Compare the statement with Jonas's account.

A careless interpretation suggests one explanation.

A careful interpretation suggests another.

## Location B: Haltestelle West

The player examines transport records.

Two apparently incompatible events share a timestamp.

The player can:

- Inspect the timetable.
- Compare tickets.
- Ask about the route.
- Question the reliability of the records.

The evidence introduces the possibility that the hour was duplicated, displaced, or recorded incorrectly.

## Location C: Amt für verlorene Zeit

An official document describes the hour as **ausgeliehen** rather than **gestohlen**.

This wording should have a meaningful investigative consequence.

Was the hour borrowed? Who authorized it? Was consent involved? Is the document reliable?

The official may provide a procedural explanation without resolving the ethical issue.

## Deduction stage

Require the player to compare the gathered evidence.

Possible hypotheses:

- Jonas's hour was stolen.
- The hour was temporarily displaced or transferred.
- An administrative record incorrectly describes the event.
- The available evidence is insufficient to identify the responsible party.

Do not automatically make every hypothesis equally correct. Define clear evidence requirements and contradictions.

## Resolution stage

Preserve the existing question about who receives the truth.

Give the player's decision meaningful consequences.

For example:

- Fully disclose findings.
- Share information with Jonas first.
- Withhold an unverified claim while continuing the investigation.
- Report unresolved contradictions instead of inventing certainty.

The game should recognize ethical distinctions rather than presenting one universally correct moral choice.

## Persistent consequences

Later shifts should reflect the chosen resolution.

Jonas might return.

A clerk might respond differently.

The radio might refer to the case.

The archive notebook should preserve the outcome.

The first case is complete only when these consequences work, not merely when a completion screen appears.

---

# 13. Future anomaly cases

Build the narrative engine to support these additional stories. Implement them as subsequent playable episodes, starting with the strongest vertical slice.

Do not advertise unfinished cases as complete.

## Akte 02: Der Mann, der im Konjunktiv lebt

**Theme:** Unrealized possibility, indecision, hypothetical identity.

A man exists only when other people describe what he would do if he were present.

Example:

"Wenn er hier wäre, würde er Kaffee bestellen."

A cup appears at an empty table.

A municipal office refuses to register him because he does not exist in an administratively accepted grammatical state.

**German mechanics:** Konjunktiv II, hypothetical constructions, conditional reasoning.

**Investigation:** Determine which statements affect the anomaly and whether someone is deliberately sustaining it.

**Emotional layer:** A person who has spent so long imagining possible lives that they struggle to inhabit the one available to them.

The grammar-based anomaly should have consistent rules and meaningful player interaction.

## Akte 03: Der Bus, der nie zu spät kommt

**Theme:** Institutional dishonesty, statistical manipulation, erased experience.

Bus Route 8 has maintained perfect punctuality for seventeen years.

The timetables are modified retroactively whenever a delay occurs.

The municipal authorities proudly present the statistics.

But passengers affected by erased journeys have begun disappearing from official records.

**German mechanics:** Time expressions, schedules, formal requests, passive voice, contradictions.

**Investigation:** Compare timetables, witness accounts, and administrative records.

**Resolution:** Decide what can be proven and how to confront the responsible institution.

The humor should come from the institution's obsessive commitment to numerical perfection.

## Akte 04: Die Frau ohne Nachnamen

**Theme:** Identity, privacy, memory, voluntary disappearance.

A woman's surname vanishes from official records and personal documents.

Her friends still remember her.

The player must investigate whether the erasure was imposed on her or chosen.

**German mechanics:** Names, possession, formal correspondence, documents, identity-related expressions.

**Important narrative rule:** Restoring someone's identity must not automatically be framed as justified if it violates their wishes or reveals private information.

The story should respect her agency.

## Akte 05: Die Rezension von morgen

**Theme:** Predestination, feedback loops, responsibility.

The bar receives a negative review of a drink that has not been ordered.

At first it seems like a customer-service problem.

Later reviews begin describing conversations and events before they happen.

**German mechanics:** Future tense, predictions, reported speech, comparison of accounts.

**Investigation:** Determine whether the reviews are predicting or influencing events.

The player's own choices should become part of the mystery.

## Case writing requirements

For every new case, define:

- Central anomaly and its rules.
- Narrative and symbolic themes.
- Important characters.
- Investigation locations.
- Required and optional evidence.
- Meaningful German-learning opportunities.
- False interpretations.
- Actual explanations, when knowable.
- Possible endings.
- Persistent consequences.
- Relevant follow-up interactions in the bar.

Avoid writing cases that are merely a supernatural gimmick followed by a correct-answer quiz.

---

# 14. German learning: integrated, adaptive, and unobtrusive

German learning is a core design pillar, but the educational interface should not dominate the fictional world.

Default to German narration and dialogue, using vocabulary and complexity appropriate to the selected assistance level.

## 14.1 Three assistance levels

### Assisted Shift

Designed for a learner who needs substantial contextual support.

- Simpler German where appropriate.
- Important phrases highlighted.
- English translation readily available.
- Optional word explanations.
- Clarification choices.
- Less demanding evidence wording.

### Standard Shift

The intended default experience.

- Natural, manageable German.
- Contextual hints.
- Translation on request.
- More nuanced dialogue choices.
- Some interpretation required.

### Unassisted Investigation

For more confident German users.

- Fuller German dialogue.
- Fewer automatic hints.
- More complex witness statements.
- Optional translations still available.

**All difficulty settings must retain the full story.**

Do not lock meaningful endings behind high language proficiency.

## 14.2 Translation system

Support translating:

- Individual words.
- Selected expressions.
- A full dialogue line.
- Relevant evidence text.

Translations should appear without losing the player's place in a conversation.

Do not automatically show English everywhere. It should remain available when needed.

Store both German source text and carefully written English translations in structured dialogue data.

Avoid relying on uncontrolled automatic translation for plot-critical wording.

## 14.3 Learning through dialogue choices

Dialogue responses should differ in meaning, intent, politeness, or interpretation.

For example:

"Was ist passiert?"

versus:

"Was haben Sie getan?"

Both are valid German sentences but imply different attitudes.

The player's choice may affect how a witness reacts.

Do not reduce every dialogue choice to finding the one grammatically correct sentence.

## 14.4 Grammar through anomalies

Use grammar where it naturally fits the fictional rules.

Examples:

- Conditional structures in the hypothetical-person anomaly.
- Time expressions in the missing-hour investigation.
- Passive voice in official reports.
- Modal verbs in requests and obligations.
- Reported speech in witness testimony.
- Polite forms in conversations with officials.

Teach these concepts through consequences and context.

## 14.5 The notebook

Expand the existing local notebook into a meaningful investigative record.

Suggested sections:

**Wörterbuch**

Words and expressions encountered during play.

**Personen**

Characters, known relationships, and remembered details.

**Beweise**

Collected evidence, observations, and source references.

**Akten**

Open and completed investigations.

**Eigene Notizen**

Optional player notes.

A vocabulary entry should include:

- German expression.
- English meaning.
- Contextual example from the game.
- Source conversation or case.
- Optional grammatical note.
- Related words.
- Whether the expression has appeared again.

Example:

**etwas vermissen**

Meaning: to miss something or someone.

Context: "Seit gestern vermisse ich eine Stunde."

Related words: *verlieren*, *stehlen*, *ausleihen*.

The notebook should reflect what the player actually experienced.

## 14.6 Retention

Reintroduce useful words and expressions naturally during later shifts.

A word first encountered while serving a guest may reappear in a witness statement.

A formal expression learned at the municipal office might help the player request evidence later.

No daily streaks, compulsory flashcards, or repetitive vocabulary grinding.

Optional review activities can exist, but the story must remain the primary motivation.

## 14.7 Handling mistakes

Language mistakes should usually create:

- Clarification opportunities.
- Natural NPC reactions.
- Alternate dialogue.
- Brief corrections.
- Occasional harmless misunderstandings.

Avoid humiliating the player or permanently blocking progression over a minor linguistic mistake.

The Administrator may be dry and precise when correcting German. MUSE can offer memorable, eccentric associations, but neither should make the player feel punished for learning.

---

# 15. Persistent world and shift progression

The bar should remember what happened.

Use browser-local state unless the existing site already has a suitable persistence system.

Track:

- Current shift.
- Current location.
- Current scene.
- Active and completed cases.
- Collected evidence.
- Investigative hypotheses.
- Important decisions.
- Known characters.
- Relevant conversation flags.
- Drink preferences.
- Encountered vocabulary.
- Radio transmissions.
- World changes.
- User settings.

## 15.1 Environmental persistence

After certain interactions, the room should visually change.

Examples:

- A photograph remains above the counter.
- A solved case produces a clipping on the evidence board.
- A regular leaves a personal object.
- A handwritten warning appears on the radio.
- A customer leaves a gift.
- A missing patron's usual seat remains empty.

Use small changes with clear narrative connections.

## 15.2 Returning characters

At least one early recurring guest must return and reference a previous player action.

This is an important acceptance criterion.

Example:

If the player remembered the guest's drink preference, the guest acknowledges it.

If the player previously disclosed confidential information, the guest reacts appropriately.

This should be driven by actual stored state, not a fake unconditional line that implies the game remembers.

## 15.3 Nightly closing report

Closing a shift should provide a concise in-world record:

- Cases progressed.
- Important discoveries.
- People encountered.
- Outstanding questions.
- Relevant language fragments.
- Consequences likely to matter later.

The report should read like an investigator's notebook, not a generic experience-point summary.

## 15.4 Save system

Use versioned, validated local storage.

Include:

- Autosave after meaningful actions.
- Recovery from invalid or outdated saved data.
- A visible reset control with confirmation.
- Settings persistence.
- Protection against duplicate evidence or rewards.
- A sensible new-game flow.

Do not collect names, email addresses, or other identifying information merely to support local progression.

---

# 16. The larger mystery: the bar itself

The long-term narrative should gradually raise questions about Die Letzte Laterne.

At first, the bar appears to be a safe location outside the anomalies.

Across later shifts, small inconsistencies emerge:

- A customer remembers a different location for the bar.
- An old photograph shows the same interior decades earlier.
- The address is missing from one municipal map.
- Opening hours are listed differently in contradictory records.
- A radio broadcast mentions a night that has not happened.
- An old regular insists the establishment has never closed.

Do not reveal the answer prematurely.

Use recurring details, optional discoveries, and contradictions rather than overt exposition.

The bar should remain welcoming even as the mystery deepens.

**Important:** Do not merge this mystery with the Attian Protocol Red Signal by default. The Red Signal is not another speaking character and should not become an easy explanation for the anomalies. If there are rare visual connections, treat them as ambiguous interference, not exposition.

---

# 17. Administrator and MUSE integration

Die Letzte Laterne should be an in-world narrative environment with its own characters.

The Administrator and MUSE belong to the Attian Protocol framing layer.

They may comment on the game, interpret German, or occasionally interfere with the interface, but they must not replace the personalities of the bar's inhabitants.

## Administrator

- Precise and restrained.
- Sarcastic in an intelligent, situational way.
- Provides reliable linguistic or procedural corrections.
- Skeptical of unsupported conclusions.
- Occasionally reveals concern without sentimental speeches.
- Does not turn every dialogue into a joke about incompetence.

## MUSE

- Imaginative, energetic, associative.
- Encourages exploration and experimentation.
- Offers unexpected interpretations.
- Sometimes gets distracted by a minor object or linguistic association.
- Occasionally gives a genuinely useful insight.
- Can express quiet curiosity or concern.
- Should not shout in every sentence.

## Writing style

Use German primarily for in-world interaction and character dialogue, with English available through the assistance system.

Keep character comments concise enough that they do not constantly interrupt the narrative.

Humor should be specific to the situation.

Example:

A case contains an officially certified impossible timestamp.

**MUSE:** "DIE UHR HAT ZWEI MAL NEUN UHR GESAGT! Vielleicht wollte sie besonders pünktlich sein?"

**Administrator:** "Zwei identische Zeitstempel sind kein Beweis für zwei identische Ereignisse. Bitte untersuchen Sie die Quelle, bevor Sie die Uhr verhaften."

The comment is humorous, but it also reinforces actual reasoning.

---

# 18. Suggested technical architecture

Follow the repository's existing conventions. Do not create a new application framework unless the current implementation genuinely requires one.

Separate responsibilities logically.

A possible structure:

- **Scene renderer:** environment and focused interaction views.
- **Dialogue engine:** scene transitions, choices, conditions, reactions.
- **Narrative data:** characters, dialogue, shifts, and story flags.
- **Drink system:** recipes, orders, evaluation, customer responses.
- **Radio system:** frequencies, broadcasts, transcripts, discoveries.
- **Investigation system:** locations, objects, witnesses, evidence.
- **Deduction system:** hypotheses, evidence relationships, conclusions.
- **Notebook system:** vocabulary and case records.
- **Game state:** persistence, migration, and validation.
- **UI controls:** accessibility, settings, translations, audio and animation.

These are conceptual modules, not mandatory filenames.

## Example state shape

Adapt the following to the existing codebase:

```javascript
const gameState = {
  schemaVersion: 1,

  settings: {
    assistance: "standard",
    reducedMotion: false,
    muted: true
  },

  shift: {
    id: "night_01",
    time: "21:26",
    location: "bar",
    activeScene: "counter"
  },

  characters: {
    jonas: {
      met: true,
      flags: []
    }
  },

  drinks: {
    knownPreferences: {},
    servedOrders: []
  },

  investigations: {
    activeCase: "case_01",
    evidence: [],
    discoveredHypotheses: [],
    conclusions: {},
    decisions: {}
  },

  notebook: {
    vocabulary: [],
    personalNotes: []
  },

  radio: {
    discoveredTransmissions: []
  },

  worldFlags: {}
};
```

## Data-driven scene definitions

Prefer structured narrative data over lengthy nested event handlers.

A choice should support:

- Display text.
- Optional language assistance.
- Conditions.
- State transitions.
- Consequences.
- Navigation.
- Events.

Use deterministic conditions and explicit narrative flags.

Do not create a system where the outcome of an important investigation depends on an uncontrolled random selection.

Randomness is appropriate for atmosphere and optional content, not for overriding established evidence or decisions.

## Content validation

Implement development-time checks for:

- Missing scene references.
- Invalid dialogue targets.
- Duplicate identifiers.
- Missing translations for required lines.
- Unreachable investigation states.
- Impossible endings.
- Conflicting state changes.
- Evidence prerequisites that cannot be satisfied.

Keep content separate enough that future episodes can be added without modifying the main game engine.

---

# 19. Interface quality requirements

The final result should look and feel like a polished, integrated narrative game rather than a prototype.

Prioritize:

**Strong visual hierarchy**

The scene is the primary focus. The current objective, notebook, and system controls should remain subordinate.

**Consistent art direction**

All custom visual elements should share a cohesive illustrated style.

**Interaction feedback**

Objects should respond to hover, focus, selection, and meaningful actions.

**Readable dialogue**

Provide sufficient contrast, comfortable line length, visible speaker identity, and optional translation controls.

**Smooth transitions**

Opening the radio, counter, notebook, or case board should feel like interacting with objects within the same space.

**Environmental storytelling**

Small changes should convey that the room and its inhabitants remember earlier events.

**Performance**

Optimize artwork, avoid unnecessary large dependencies, and prevent excessive animation work on idle frames.

Do not use a huge static background image as a substitute for implementing real interactions.

If an art asset is unavailable, create a coherent SVG/CSS fallback that works, and clearly identify the missing production artwork. Do not silently substitute unrelated stock illustrations.

---

# 20. Accessibility and usability

The game must remain accessible.

Requirements:

- Keyboard navigation for all interactive objects.
- Visible focus indicators.
- Semantic HTML controls.
- Screen-reader labels for environmental hotspots.
- Accessible dialogue updates.
- Reduced-motion support.
- Optional subtitles and transcripts for any audio.
- Readable contrast and scalable text.
- Usable touch targets.
- No mandatory reaction-time challenges.
- No dependence on color alone for evidence relationships.
- Translation help available independently of language difficulty.
- A reliable way to return to the bar and reopen the notebook.

Ensure that progress and narrative choices cannot be lost accidentally by opening another UI panel.

---

# 21. Narrative writing standards

All new stories, characters, and dialogue should follow these principles.

## No generic joke generation

Avoid repetitive patterns such as:

- Everything becoming sentient.
- Every NPC making random absurd statements.
- Every anomaly being a trivial bureaucratic joke.
- MUSE constantly yelling about unrelated objects.
- The Administrator responding to every event with the same sarcastic correction.

Each humorous situation should have internal logic.

A municipal department manipulating timetables to maintain perfect punctuality is funny because it follows a recognizable institutional incentive to an absurd conclusion.

## Symbolism without forced explanations

The anomaly can reflect a human conflict without explicitly explaining the metaphor.

The man who exists only in hypothetical language can reflect unrealized possibility. His dialogue shouldn't repeatedly lecture the player about indecision.

Let the player interpret the story.

## Character agency

NPCs are not simply sources of evidence.

They have needs, boundaries, conflicting motivations, and incomplete knowledge.

Investigations may affect them.

## Emotional range

Include humor, warmth, skepticism, unease, frustration, affection, and occasional genuine sadness.

Avoid constant melodrama.

## Respectful treatment

Do not turn vulnerable characters into punchlines. Avoid forcing private disclosures as the only way to complete a case.

---

# 22. Implementation phases

Work in staged milestones, maintaining a functioning build throughout.

## Phase 0: Repository audit

- Identify current architecture.
- Document existing Anomaliezentrum components and state.
- Determine which functionality is already complete.
- Preserve current canonical content and routes.
- Establish implementation priorities.

**Deliverable:** A concise technical inventory, followed by actual implementation.

## Phase 1: Definitive bar environment

- Redesign the main scene.
- Create cohesive environment layers.
- Implement object hotspots.
- Add focus/return transitions.
- Improve visual feedback and responsiveness.
- Integrate current Night Protocol and notebook access.

**Acceptance:** The bar feels like one coherent, explorable room rather than separate webpage modules.

## Phase 2: Customer and drinks

- Implement structured customer encounters.
- Build drink preparation.
- Add clarification dialogue.
- Track recurring preferences.
- Give drink choices meaningful reactions.
- Save state.

**Acceptance:** One customer can visit, order a drink, receive it, react meaningfully, and return on a later shift with memory of the interaction.

## Phase 3: Complete first investigation

- Expand existing Jonas storyline.
- Improve the three investigation locations.
- Implement meaningful witness questioning.
- Add evidence inspection.
- Build actual deduction mechanics.
- Support resolution choices.
- Persist consequences.

**Acceptance:** Case 01 can be completed through coherent reasoning, and later dialogue responds to the player's conclusion.

## Phase 4: Learning integration

- Assistance modes.
- Contextual translations.
- Vocabulary collection.
- Notebook improvements.
- Linguistic feedback.
- Reuse of encountered expressions.

**Acceptance:** A German learner can understand and complete Case 01 without relying on an external translator, while a more fluent user can play without constant explanations.

## Phase 5: Radio, lost property and world persistence

- Frequency and transmission system.
- Normal and anomalous radio content.
- Lost-property inspection.
- Shift closing reports.
- Persistent room changes.
- Recurring patrons and evolving conversations.

**Acceptance:** The world demonstrably remembers prior shifts and decisions.

## Phase 6: Expanded cases and recurring storylines

- Implement the additional anomaly cases incrementally.
- Add new witnesses and returning characters.
- Extend the city and investigation destinations.
- Introduce the overarching bar mystery.
- Reuse the narrative and evidence engines.

**Acceptance:** New cases can be added primarily through data and assets without reimplementing core systems.

## Phase 7: Polish and quality assurance

- Animation polish.
- Character expressions.
- Audio where appropriate.
- Performance optimization.
- Mobile layout.
- Accessibility review.
- Regression tests.
- Narrative proofreading and German-language review.

**Acceptance:** The experience is coherent across supported devices, and major story paths can be completed without broken state or dead ends.

---

# 23. Required tests

Test functionality, not just whether the page loads.

## Gameplay tests

- Every visible major station can be opened and closed.
- The bar remains accessible after visiting another location.
- Drink preparation evaluates actual choices.
- Character preferences persist.
- One recurring guest remembers an earlier action.
- Evidence cannot be collected multiple times accidentally.
- All required evidence for Case 01 is obtainable.
- Hypotheses respond appropriately to available evidence.
- Every intended ending is reachable.
- Cases cannot enter impossible states.
- Closing and reopening the browser preserves valid progress.
- Resetting the game works.
- No unfinished feature appears as fully operational.

## Language tests

- German dialogue is readable and natural.
- Translations correspond to the actual text.
- Assistance settings work during all major interactions.
- Vocabulary is recorded correctly.
- Language errors do not permanently block progress.
- Plot-critical wording remains consistent across dialogue, evidence, and translations.

## Interface tests

- Desktop layout.
- Narrow desktop/tablet layout.
- Mobile layout.
- Keyboard navigation.
- Screen-reader semantics.
- Reduced motion.
- Audio off.
- Save/load.
- Fresh visitor.
- Returning visitor.
- Invalid stored state.

## Regression tests

- Existing Attian Protocol navigation remains functional.
- Shared styles and components are not unintentionally broken.
- Original Anomaliezentrum routes continue working or redirect appropriately.
- Existing canonical scenes and data are preserved unless deliberately improved.
- Other archive nodes are unaffected.

---

# 24. Minimum content standards for the first polished release

Do not solve the content problem by generating hundreds of generic dialogue lines.

Prioritize depth.

The first fully playable release should contain:

- One polished bar environment.
- Functional radio, counter, notebook, case board, lost-property station, and exterior navigation.
- At least three distinct customer interactions.
- At least one recurring guest with persistent memory.
- A useful initial drink selection.
- One complete investigation with three substantive locations.
- Multiple evidence interpretations.
- At least two meaningful resolution paths.
- Working German assistance.
- Persisted vocabulary and game state.
- One follow-up shift demonstrating consequences.
- Enough normal atmospheric dialogue that the bar does not feel like a succession of mandatory quests.

Additional cases should expand this foundation rather than compensate for shallow initial systems.

---

# 25. Final requirements for Codex

**Do not replace Die Letzte Laterne with a generic educational dashboard.**

**Do not substitute a single static illustration for a functioning environment.**

**Do not make the German-learning system a series of unrelated multiple-choice quizzes.**

**Do not make drink preparation inconsequential.**

**Do not automatically equate collecting evidence with solving a mystery.**

**Do not use endless random jokes as a replacement for character writing.**

**Do not erase or contradict existing site lore without a clear reason.**

**Do not invent backend requirements when browser-local functionality is sufficient.**

**Do not falsely present placeholder interactions as implemented features.**

Implement the experience as an integrated extension of Attian Protocol.

When finished, provide:

1. A summary of actual changes.
2. The files created or modified.
3. Which gameplay systems are functional.
4. Which cases and narrative branches are playable.
5. How state and save data are handled.
6. Tests executed and their results.
7. Missing assets or remaining limitations.
8. Clear instructions for testing the experience locally.

Do not stop after producing a design proposal. Apply the design to the codebase, beginning with a careful audit and the first working vertical slice.

---

# 26. The creative benchmark

The success of Die Letzte Laterne should be measured by moments like these:

A player recognizes a returning customer's preferred drink.

An ambiguous German sentence changes the direction of an investigation.

A radio report contradicts something witnessed two shifts earlier.

A seemingly ridiculous administrative anomaly develops into a serious question about responsibility.

A customer returns because they trust the bartender.

An ordinary object remains in the room and quietly reminds the player of a decision.

A previously learned phrase becomes useful in a later conversation without being labeled as a vocabulary exercise.

A case ends without a perfectly satisfying answer, yet the player understands why.

And eventually the player realizes that the bar itself might be the longest-running unsolved anomaly in the city.

**The core identity:**

*Die Letzte Laterne is not a school, a conventional detective office, or a typical supernatural archive. It is a small bar where people arrive carrying problems that reality has failed to explain.*

*The player serves them drinks, listens carefully, learns their language, investigates what happened, and decides what to do with the truth.*

**Build a place the player wants to return to. Make German the language through which that place becomes understandable.**