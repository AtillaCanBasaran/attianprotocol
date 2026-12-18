(function () {
    "use strict";

    const Data = window.LanternCaseData;
    const Lexicon = window.LanternEnglishGermanLexicon;
    if (!Data || !Lexicon) { console.error("The investigation catalogue or language lexicon could not be loaded."); return; }

    const STORAGE_KEY = "attian-lantern-investigations-v2";
    const $ = (id) => document.getElementById(id);
    const els = {
        silhouette: $("patronSilhouette"), status: $("roomStatus"), time: $("roomTime"), night: $("nightLabel"),
        panel: $("scenePanel"), kicker: $("sceneKicker"), title: $("sceneTitle"), body: $("sceneBody"), memory: $("barMemory")
    };
    const patronQueue = ["emil_hartmann", "conductor", "clara_weiss", "otto"];
    const drinkOptions = {
        base: ["coffee", "tea", "tonic", "soda", "cola", "ginger ale", "beer", "red wine"],
        spirit: ["none", "gin", "rum", "vodka", "whisky"],
        finish: ["plain", "ice", "milk", "lemon", "cherry", "cinnamon", "bitters"]
    };
    const radioBase = [
        { frequency: "88.4", label: "Weather", text: { de: "Leichter Regen bis Mitternacht. Der Nebel wird gebeten, auf den Gehwegen zu bleiben.", en: "Light rain until midnight. The fog is asked to remain on the pavement." } },
        { frequency: "91.3", label: "Night voices", text: { de: "Heute sprechen wir über Dinge, die Menschen in Bars vergessen: Handschuhe, Namen und Gründe.", en: "Tonight we discuss things people forget in bars: gloves, names and reasons." } },
        { frequency: "95.5", label: "City news", text: { de: "Die Linie Drei fährt wieder planmäßig. Das Bürgeramt bittet darum, Formulare nicht persönlich zu nehmen.", en: "Line Three is running normally. The municipal office asks citizens not to take forms personally." } },
        { frequency: "101.2", label: "Corrupted", corrupted: true, text: { de: "—hörst du— die Laterne kennt deinen Namen —nicht antworten—", en: "—can you hear— the lantern knows your name —do not answer—" } }
    ];

    function freshState() {
        const cases = {};
        Data.cases.forEach((entry) => {
            cases[entry.id] = { status: entry.id === "pumpstation_dead" ? "available" : "catalogue", evidence: [], visited: [], asked: [], links: [], linkSelection: [], deduction: {}, report: "", reportSaved: false, ending: null };
        });
        return {
            version: 2, night: 1, patronIndex: 0, activePatron: null, preparedDrink: null,
            selectedDrink: { base: "coffee", spirit: "none", finish: "plain" }, visits: {}, trust: {},
            radioIndex: 0, savedFrequencies: [], cases, notebook: { evidence: [], witnesses: [], vocabulary: [], notes: [] }, nightLog: []
        };
    }
    function loadState() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
            const defaults = freshState();
            if (!raw || typeof raw !== "object") return defaults;
            const merged = Object.assign({}, defaults, raw);
            merged.cases = Object.fromEntries(Data.cases.map((entry) => {
                const clean = Object.assign({}, defaults.cases[entry.id]);
                const saved = raw.cases && raw.cases[entry.id];
                const record = Object.assign(clean, saved || {});
                record.evidence = Array.isArray(record.evidence) ? record.evidence : [];
                record.visited = Array.isArray(record.visited) ? record.visited : [];
                record.asked = Array.isArray(record.asked) ? record.asked : [];
                record.links = Array.isArray(record.links) ? record.links : [];
                record.linkSelection = Array.isArray(record.linkSelection) ? record.linkSelection.slice(0, 2) : [];
                record.deduction = record.deduction && typeof record.deduction === "object" ? record.deduction : {};
                record.report = typeof record.report === "string" ? record.report : "";
                record.reportSaved = Boolean(record.reportSaved);
                return [entry.id, record];
            }));
            merged.notebook = merged.notebook && typeof merged.notebook === "object" ? merged.notebook : defaults.notebook;
            Object.keys(defaults.notebook).forEach((key) => { if (!Array.isArray(merged.notebook[key])) merged.notebook[key] = []; });
            merged.nightLog = Array.isArray(merged.nightLog) ? merged.nightLog : [];
            merged.savedFrequencies = Array.isArray(merged.savedFrequencies) ? merged.savedFrequencies : [];
            return merged;
        } catch (error) { return freshState(); }
    }
    let state = loadState();
    function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) { /* Session-only fallback. */ } }
    function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]); }
    function translateInterfaceLabel(label) {
        return String(label).replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, (token) => Lexicon[token.toLowerCase()] || token);
    }
    function action(label, run, className, germanOverride) {
        const node = document.createElement("button"); node.type = "button"; node.textContent = label;
        const german = germanOverride || translateInterfaceLabel(label); node.dataset.german = german; node.title = `German: ${german}`;
        if (className) node.className = className; node.addEventListener("click", run); return node;
    }
    function setStatus(text, time) { els.status.textContent = text; if (time) els.time.textContent = time; }
    function openPanel(kicker, title) {
        els.kicker.textContent = kicker; els.title.textContent = title; els.body.textContent = ""; els.panel.hidden = false;
        els.panel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "end" });
    }
    function closePanel() { els.panel.hidden = true; }
    function uniquePush(list, value, identity) {
        const key = identity || "id";
        if (typeof value === "string") { if (!list.includes(value)) list.push(value); }
        else if (!list.some((item) => item[key] === value[key])) list.unshift(value);
    }
    function caseById(id) { return Data.cases.find((entry) => entry.id === id); }
    function activeCase() { return Data.cases.find((entry) => state.cases[entry.id].status === "active"); }
    function endingFor(caseData) { return caseData.endings && caseData.endings.find((item) => item.id === state.cases[caseData.id].ending); }
    function refreshNightHeader() { els.night.textContent = `NIGHT PROTOCOL // SHIFT ${String(state.night).padStart(2, "0")}`; }
    function refreshBarMemory() {
        const closed = Data.cases.find((entry) => state.cases[entry.id].status === "completed");
        document.body.classList.toggle("lantern-has-memory", Boolean(closed));
        if (!closed) { els.memory.hidden = true; els.memory.textContent = ""; return; }
        const ending = endingFor(closed);
        els.memory.hidden = false;
        els.memory.innerHTML = `<span>THE BAR REMEMBERS</span><strong>${escapeHtml(closed.code)} · ${escapeHtml(ending ? ending.title.en : closed.englishTitle)}</strong><p>Frequency 107.7 is active. Patrons, light and conversations carry your decision forward.</p>`;
    }

    function wordMarkup(text) {
        return text.split(/(\s+)/).map((token) => {
            if (/^\s+$/.test(token)) return token;
            const clean = token.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/gi, "");
            if (!clean) return escapeHtml(token);
            return `<button type="button" class="case-word${Lexicon[clean] ? " known" : ""}" data-word="${escapeHtml(clean)}" data-meaning="${escapeHtml(Lexicon[clean] || "")}">${escapeHtml(token)}</button>`;
        }).join("");
    }
    function grammarHint(text) {
        const lower = text.toLocaleLowerCase("de-DE");
        if (/\b(dass|weil|wenn|obwohl|damit)\b/.test(lower)) return "German subordinate clause: after dass, weil, wenn, obwohl or damit, the conjugated verb normally moves to the end of that clause.";
        if (/\b(muss|müssen|kann|können|soll|sollen|will|wollen)\b/.test(lower)) return "German modal construction: the modal verb is conjugated and the second verb usually appears as an infinitive at the end.";
        if (/\b(wurde|wurden|wird|werden)\b/.test(lower)) return "German passive voice: werden plus a past participle describes what happens to something while the person acting can remain unstated.";
        if (/\b(hat|haben|ist|sind)\b.*\b(ge[a-zäöüß]+t|ge[a-zäöüß]+en|verschwunden|geschrieben)\b/.test(lower)) return "German perfect tense: haben or sein carries the tense, while the past participle usually appears at the end.";
        if (/^[^.!?]+,/.test(text)) return "German word order: find the conjugated verb after the comma. Its position often reveals whether this is a main or subordinate clause.";
        return "German main clause: the conjugated verb is usually in position two. The first element can change to emphasise different information.";
    }
    function renderLine(content) {
        const line = document.createElement("article"); line.className = "case-bilingual-line";
        const primary = document.createElement("p"); primary.className = "case-line-primary"; primary.lang = "en"; primary.innerHTML = wordMarkup(content.en);
        const tools = document.createElement("div"); tools.className = "case-language-tools";
        const translation = document.createElement("p"); translation.className = "case-line-translation"; translation.lang = "de"; translation.hidden = true; translation.textContent = content.de;
        const grammar = document.createElement("p"); grammar.className = "case-grammar-hint"; grammar.lang = "en"; grammar.hidden = true; grammar.textContent = grammarHint(content.de);
        const gloss = document.createElement("p"); gloss.className = "case-word-gloss";
        tools.appendChild(action("German sentence", () => { translation.hidden = !translation.hidden; }));
        tools.appendChild(action("German grammar", () => { grammar.hidden = !grammar.hidden; }));
        primary.addEventListener("click", (event) => {
            const word = event.target.closest(".case-word"); if (!word) return;
            primary.querySelectorAll(".case-word.active").forEach((item) => item.classList.remove("active")); word.classList.add("active");
            const meaning = word.dataset.meaning || `German sentence context: ${content.de}`;
            gloss.textContent = `${word.dataset.word} → ${meaning}`;
            uniquePush(state.notebook.vocabulary, { id: word.dataset.word, word: word.dataset.word, meaning }); save();
        });
        line.append(primary, tools, gloss, grammar, translation); return line;
    }
    function dialogue(name, role, content, choices) {
        const article = document.createElement("article"); article.className = "case-dialogue";
        const speaker = document.createElement("header"); speaker.innerHTML = `<span>${escapeHtml(role)}</span><h3>${escapeHtml(name)}</h3>`;
        article.append(speaker, renderLine(content));
        const tray = document.createElement("div"); tray.className = "case-choice-tray";
        choices.forEach((choice) => tray.appendChild(action(choice.label, choice.run, choice.primary ? "primary" : "")));
        article.appendChild(tray); els.body.appendChild(article);
    }

    function currentNpc() { return Data.npcs[patronQueue[state.patronIndex % patronQueue.length]]; }
    function openCounter() {
        const npc = currentNpc(); state.activePatron = npc.id; state.visits[npc.id] = (state.visits[npc.id] || 0) + 1; save();
        els.silhouette.classList.add("visible"); setStatus(`${npc.name} is waiting at the counter.`, "21:19");
        openPanel("COUNTER // PATRON", npc.name);
        const choices = [];
        if (state.preparedDrink) choices.push({ label: "Serve the prepared drink", run: () => serveDrink(state.preparedDrink, true), primary: true });
        choices.push({ label: "Prepare a drink", run: () => openMixer(false), primary: !state.preparedDrink });
        choices.push({ label: "Why are you here?", run: () => openPatronConversation(npc) });
        dialogue(npc.name, npc.roleEn || npc.role, npc.order, choices);
    }
    function openPatronConversation(npc) {
        openPanel("COUNTER // CONVERSATION", npc.name);
        const pump = state.cases.pumpstation_dead, pumpCase = caseById("pumpstation_dead"), pumpEnding = endingFor(pumpCase);
        if (npc.id === "emil_hartmann" && pump.status === "available") {
            const caseData = pumpCase;
            caseData.opening.forEach((entry, index) => dialogue(npc.name, npc.roleEn || npc.role, entry, index === caseData.opening.length - 1 ? [
                { label: "Accept the case", run: acceptPumpstation, primary: true },
                { label: "Not yet", run: nextPatron }
            ] : []));
        } else if (npc.id === "emil_hartmann" && pump.status === "completed" && pumpEnding) {
            const caseData = pumpCase, ending = pumpEnding;
            dialogue(npc.name, `${npc.roleEn || npc.role} · Trust ${state.trust[npc.id] || 0}`, ending.reaction, [
                { label: "Record the reaction", run: () => saveAftermathConversation(caseData, npc, ending), primary: true },
                { label: "Next patron", run: nextPatron }
            ]);
        } else {
            dialogue(npc.name, npc.roleEn || npc.role, npc.ordinary, [{ label: "Keep talking", run: () => addWitnessNote(npc), primary: true }, { label: "Next patron", run: nextPatron }]);
        }
    }
    function saveAftermathConversation(caseData, npc, ending) {
        uniquePush(state.notebook.witnesses, { id: `${caseData.id}-${ending.id}-aftermath`, name: npc.name, text: ending.reaction.en });
        save(); setStatus("Emil's reaction was recorded in the notebook.", "21:38"); nextPatron();
    }
    function addWitnessNote(npc) {
        uniquePush(state.notebook.witnesses, { id: `${npc.id}-${state.visits[npc.id]}`, name: npc.name, text: npc.ordinary.en }); save();
        setStatus(`${npc.name}'s remark was recorded in the notebook.`); nextPatron();
    }
    function nextPatron() {
        state.patronIndex = (state.patronIndex + 1) % patronQueue.length; state.activePatron = null; save();
        els.silhouette.classList.remove("visible"); closePanel(); setStatus("The stool is empty. Another story is crossing the rain.", "21:41");
    }

    function openMixer(forLater) {
        const npc = Data.npcs[state.activePatron] || currentNpc();
        openPanel("ALCHEMY SHELF // DRINKS", forLater ? "Prepare for later" : `Order for ${npc.name}`);
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = forLater ? "Prepare a drink before the next patron asks. Remembered preferences increase trust." : "Choose one item from every shelf. The patron reacts to what you actually serve."; els.body.appendChild(intro);
        const mixer = document.createElement("div"); mixer.className = "demo-mixer";
        Object.entries(drinkOptions).forEach(([category, options]) => {
            const field = document.createElement("fieldset"); field.innerHTML = `<legend>${escapeHtml(category)}</legend>`;
            options.forEach((option) => field.appendChild(action(option, () => { state.selectedDrink[category] = option; save(); openMixer(forLater); }, state.selectedDrink[category] === option ? "selected" : "")));
            mixer.appendChild(field);
        });
        const summary = document.createElement("p"); summary.className = "demo-drink-summary"; summary.textContent = Object.values(state.selectedDrink).join(" · "); mixer.appendChild(summary);
        mixer.appendChild(action(forLater ? "Keep beneath the counter" : "Serve", () => forLater ? prepareDrink() : serveDrink(Object.assign({}, state.selectedDrink), false), "primary"));
        els.body.appendChild(mixer);
    }
    function prepareDrink() { state.preparedDrink = Object.assign({}, state.selectedDrink); save(); closePanel(); setStatus("A prepared drink is waiting beneath the counter.", "21:16"); }
    function drinkMatches(recipe, preferred) { return recipe && Object.keys(preferred).every((key) => recipe[key] === preferred[key]); }
    function serveDrink(recipe, prepared) {
        const npc = Data.npcs[state.activePatron] || currentNpc(); const correct = drinkMatches(recipe, npc.drink);
        state.preparedDrink = null; state.trust[npc.id] = (state.trust[npc.id] || 0) + (correct ? 2 : prepared ? 0 : -1); save();
        openPanel("COUNTER // SERVED", npc.name);
        const reaction = correct
            ? { de: "Genau richtig. Sie erinnern sich besser als die meisten Behörden.", en: "Exactly right. You remember better than most authorities." }
            : { de: "Nicht meine Bestellung. Aber ich brauche heute eher ein offenes Ohr als ein perfektes Glas.", en: "Not my order. But tonight I need an open ear more than a perfect glass." };
        dialogue(npc.name, `Trust ${state.trust[npc.id] || 0}`, reaction, [{ label: "Begin conversation", run: () => openPatronConversation(npc), primary: true }, { label: "Mix again", run: () => openMixer(false) }]);
    }

    function acceptPumpstation() {
        const caseData = caseById("pumpstation_dead"), record = state.cases.pumpstation_dead; record.status = "active";
        caseData.initialEvidence.forEach((id) => discoverEvidence(caseData, id, false));
        uniquePush(state.nightLog, { id: "pump-accepted", title: "AZ-01 accepted", text: "Emil Hartmann hired the bar to investigate Viktor Brandt's disappearance." });
        save(); els.silhouette.classList.remove("visible"); setStatus("AZ-01 registered. New locations are available on the city map.", "21:52"); openBoard();
    }
    function discoverEvidence(caseData, evidenceId, renderAfter) {
        const record = state.cases[caseData.id], evidence = caseData.evidence[evidenceId];
        uniquePush(record.evidence, evidenceId);
        uniquePush(state.notebook.evidence, { id: `${caseData.id}-${evidenceId}`, caseId: caseData.id, evidenceId, title: evidence.titleEn || evidence.title, source: evidence.sourceEn || evidence.source, text: evidence.text.en });
        save(); if (renderAfter !== false) openEvidence(caseData.id);
    }

    function openBoard() {
        openPanel("CASE BOARD // CATALOGUE", "Investigation archive");
        const grid = document.createElement("div"); grid.className = "investigation-catalogue";
        Data.cases.forEach((entry) => {
            const record = state.cases[entry.id], card = document.createElement("article"); card.className = `catalogue-card status-${record.status}`;
            card.innerHTML = `<span>${escapeHtml(entry.code)} · ${escapeHtml(entry.difficulty)}</span><h3>${escapeHtml(entry.englishTitle)}</h3><small>${escapeHtml(entry.title)}</small><p>${escapeHtml(entry.categoryEn || entry.category)}</p>`;
            card.appendChild(renderLine(entry.teaser));
            if (record.status === "active") card.appendChild(action("Open at the investigation desk", () => openCaseDesk(entry.id), "primary"));
            else if (record.status === "completed") card.appendChild(action("Review the outcome", () => openAftermath(entry.id), "primary"));
            else if (entry.id === "pumpstation_dead") card.appendChild(action("Call Emil to the counter", () => summonPatron(entry.startNpc)));
            else card.appendChild(action("Case in preparation", () => {}, "locked-action"));
            grid.appendChild(card);
        }); els.body.appendChild(grid);
    }
    function summonPatron(npcId) {
        const index = patronQueue.indexOf(npcId); if (index >= 0) state.patronIndex = index;
        save(); openCounter();
    }
    function openCaseDesk(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId];
        openPanel(`${caseData.code} // INVESTIGATION DESK`, caseData.englishTitle);
        const progress = document.createElement("div"); progress.className = "case-progress-strip"; progress.innerHTML = `<span>${record.evidence.length}/${caseData.deduction.requiredEvidence.length} evidence items</span><span>${record.links.length}/${caseData.deduction.links.length} connections</span><strong>${record.reportSaved ? "REPORT READY" : record.status.toUpperCase()}</strong>`; els.body.appendChild(progress);
        const nav = document.createElement("div"); nav.className = "case-desk-nav";
        nav.append(action("City map", openMap, "primary"), action("Evidence", () => openEvidence(caseId)), action("Connections", () => openConnections(caseId)), action("Deduction", () => openDeduction(caseId)), action("Case report", () => openCaseReport(caseId)), action("Notebook", openNotebook)); els.body.appendChild(nav);
        const brief = document.createElement("article"); brief.className = "case-brief"; brief.innerHTML = `<span>${escapeHtml(caseData.categoryEn || caseData.category)}</span><h3>${escapeHtml(caseData.englishTitle)}</h3><small>${escapeHtml(caseData.title)}</small><p>Secure evidence, connect contradictions and formulate a short theory. The anomaly does not automatically explain the human decisions.</p>`; els.body.appendChild(brief);
    }
    function openMap() {
        const caseData = activeCase(); openPanel("CITY MAP // NEBELGASSE", caseData ? caseData.englishTitle : "No active investigation");
        if (!caseData) { els.body.innerHTML = "<p class=\"demo-panel-copy\">Accept a case at the counter to unlock investigation locations.</p>"; return; }
        const grid = document.createElement("div"); grid.className = "city-location-grid";
        caseData.locations.forEach((location) => {
            const visited = state.cases[caseData.id].visited.includes(location.id), card = document.createElement("article");
            card.innerHTML = `<span>${escapeHtml(location.kind.toUpperCase())}</span><h3>${escapeHtml(location.nameEn || location.name)}</h3><small>${visited ? "VISITED" : "UNVISITED"}</small>`;
            card.appendChild(renderLine(location.description));
            card.appendChild(action(location.id === "bar" ? "Interview at the counter" : "Travel here", () => visitLocation(caseData.id, location.id), visited ? "" : "primary")); grid.appendChild(card);
        }); els.body.appendChild(grid);
    }
    function visitLocation(caseId, locationId) {
        const caseData = caseById(caseId), location = caseData.locations.find((entry) => entry.id === locationId), record = state.cases[caseId];
        uniquePush(record.visited, locationId); save(); openPanel(`${caseData.code} // ${location.kind.toUpperCase()}`, location.nameEn || location.name);
        els.body.appendChild(renderLine(location.description));
        if (location.interview) renderInterview(caseData, location.interview);
        (location.evidence || []).forEach((id) => renderEvidenceDiscovery(caseData, id));
        els.body.appendChild(action("Return to the city map", openMap));
    }
    function renderEvidenceDiscovery(caseData, evidenceId) {
        const evidence = caseData.evidence[evidenceId], discovered = state.cases[caseData.id].evidence.includes(evidenceId), card = document.createElement("article"); card.className = "field-evidence-card";
        card.innerHTML = `<span>${escapeHtml(evidence.type.toUpperCase())} · ${escapeHtml(evidence.sourceEn || evidence.source)}</span><h3>${escapeHtml(evidence.titleEn || evidence.title)}</h3>`;
        if (discovered) { card.appendChild(renderLine(evidence.text)); const clue = document.createElement("div"); clue.className = "evidence-clue"; clue.appendChild(renderLine(evidence.clue)); card.appendChild(clue); }
        card.appendChild(action(discovered ? "Review secured evidence" : "Investigate", () => discovered ? openEvidence(caseData.id) : evidence.challenge ? openEvidenceChallenge(caseData.id, evidenceId) : discoverEvidence(caseData, evidenceId, true), discovered ? "collected" : "primary")); els.body.appendChild(card);
    }
    function openEvidenceChallenge(caseId, evidenceId, feedback) {
        const caseData = caseById(caseId), evidence = caseData.evidence[evidenceId], challenge = evidence.challenge;
        openPanel(`${caseData.code} // EVIDENCE INTERACTION`, evidence.titleEn || evidence.title);
        const dossier = document.createElement("article"); dossier.className = "evidence-challenge"; dossier.innerHTML = `<span>${escapeHtml(evidence.type.toUpperCase())} · ${escapeHtml(evidence.sourceEn || evidence.source)}</span><h3>Examine the record</h3>`; dossier.appendChild(renderLine(evidence.text)); dossier.appendChild(renderLine(challenge.prompt));
        if (feedback) { const result = document.createElement("div"); result.className = "challenge-feedback wrong"; result.appendChild(renderLine(feedback)); dossier.appendChild(result); }
        const options = document.createElement("div"); options.className = "challenge-options";
        challenge.options.forEach((option) => options.appendChild(action(option.label.en, () => answerEvidenceChallenge(caseData, evidence, option), "", option.label.de)));
        dossier.appendChild(options); els.body.appendChild(dossier); els.body.appendChild(action("Return to location", () => visitLocation(caseId, caseData.locations.find((entry) => (entry.evidence || []).includes(evidenceId)).id)));
    }
    function answerEvidenceChallenge(caseData, evidence, option) {
        if (option.correct) { discoverEvidence(caseData, evidence.id, true); return; }
        openEvidenceChallenge(caseData.id, evidence.id, { de: "Dieses Detail kann wichtig sein, beweist aber nicht den zentralen Widerspruch dieser Akte. Versuchen Sie eine andere Interpretation.", en: "That detail may matter, but it does not prove this record's key contradiction. Try another interpretation." });
    }
    function renderInterview(caseData, interviewId) {
        const interview = caseData.interviews[interviewId], npc = interview.npc ? Data.npcs[interview.npc] : interview;
        const header = document.createElement("div"); header.className = "witness-header"; header.innerHTML = `<span>WITNESS INTERVIEW</span><h3>${escapeHtml(npc.name)}</h3><p>${escapeHtml(npc.roleEn || npc.role)}</p>`; els.body.appendChild(header);
        interview.questions.forEach((question) => {
            const asked = state.cases[caseData.id].asked.includes(question.id), block = document.createElement("article"); block.className = "interview-question";
            block.appendChild(renderLine(question.prompt));
            if (asked) block.appendChild(renderLine(question.response));
            block.appendChild(action(asked ? "Already asked" : "Ask this question", () => askQuestion(caseData, interviewId, question.id), asked ? "collected" : "")); els.body.appendChild(block);
        });
    }
    function askQuestion(caseData, interviewId, questionId) {
        const question = caseData.interviews[interviewId].questions.find((entry) => entry.id === questionId), record = state.cases[caseData.id];
        uniquePush(record.asked, questionId); if (question.reveals) discoverEvidence(caseData, question.reveals, false);
        uniquePush(state.notebook.witnesses, { id: `${caseData.id}-${questionId}`, name: interviewId, text: question.response.en }); save();
        const location = caseData.locations.find((entry) => entry.interview === interviewId); visitLocation(caseData.id, location.id);
    }
    function openEvidence(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId]; openPanel(`${caseData.code} // EVIDENCE`, `${record.evidence.length} secured items`);
        if (!record.evidence.length) { els.body.innerHTML = "<p class=\"demo-panel-copy\">No evidence has been secured yet.</p>"; return; }
        const grid = document.createElement("div"); grid.className = "evidence-grid";
        record.evidence.forEach((id) => {
            const evidence = caseData.evidence[id], card = document.createElement("article"); card.innerHTML = `<span>${escapeHtml(evidence.type.toUpperCase())} · ${escapeHtml(evidence.sourceEn || evidence.source)}</span><h3>${escapeHtml(evidence.titleEn || evidence.title)}</h3>`; card.appendChild(renderLine(evidence.text)); const clue = document.createElement("div"); clue.className = "evidence-clue"; clue.appendChild(renderLine(evidence.clue)); card.appendChild(clue); grid.appendChild(card);
        }); els.body.appendChild(grid); els.body.appendChild(action("Connect evidence", () => openConnections(caseId), "primary"));
    }
    function samePair(left, right) { return left.length === right.length && left.every((id) => right.includes(id)); }
    function openConnections(caseId, message) {
        const caseData = caseById(caseId), record = state.cases[caseId], links = caseData.deduction.links || [];
        openPanel(`${caseData.code} // CONNECTIONS`, "What belongs together?");
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = "Select two secured evidence items. A valid connection must explain more than either item can explain alone."; els.body.appendChild(intro);
        if (message) { const feedback = document.createElement("p"); feedback.className = `connection-feedback ${message.kind}`; feedback.textContent = message.text; els.body.appendChild(feedback); }
        const solved = document.createElement("div"); solved.className = "connection-solved-list";
        links.filter((link) => record.links.includes(link.id)).forEach((link) => {
            const item = document.createElement("article"); item.innerHTML = `<span>CONNECTED</span><h3>${escapeHtml(link.title.en)}</h3>`; item.appendChild(renderLine(link.conclusion)); solved.appendChild(item);
        });
        if (solved.children.length) els.body.appendChild(solved);
        const tray = document.createElement("div"); tray.className = "connection-evidence-grid";
        record.evidence.forEach((id) => {
            const evidence = caseData.evidence[id], selected = record.linkSelection.includes(id), button = action(evidence.titleEn || evidence.title, () => toggleConnectionEvidence(caseId, id), selected ? "selected" : "", evidence.title);
            button.setAttribute("aria-pressed", String(selected)); tray.appendChild(button);
        }); els.body.appendChild(tray);
        const controls = document.createElement("div"); controls.className = "connection-controls";
        controls.appendChild(action(`Test connection (${record.linkSelection.length}/2)`, () => testConnection(caseId), record.linkSelection.length === 2 ? "primary" : ""));
        if (record.links.length === links.length) controls.appendChild(action("Open deduction", () => openDeduction(caseId), "primary"));
        els.body.appendChild(controls);
    }
    function toggleConnectionEvidence(caseId, evidenceId) {
        const selection = state.cases[caseId].linkSelection, index = selection.indexOf(evidenceId);
        if (index >= 0) selection.splice(index, 1);
        else { if (selection.length === 2) selection.shift(); selection.push(evidenceId); }
        save(); openConnections(caseId);
    }
    function testConnection(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId];
        if (record.linkSelection.length !== 2) { openConnections(caseId, { kind: "wrong", text: "Select exactly two evidence items." }); return; }
        const match = caseData.deduction.links.find((link) => samePair(link.evidence, record.linkSelection));
        record.linkSelection = [];
        if (!match) { save(); openConnections(caseId, { kind: "wrong", text: "These items share a topic, but they do not yet create a defensible conclusion." }); return; }
        uniquePush(record.links, match.id);
        uniquePush(state.notebook.notes, { id: `${caseId}-link-${match.id}`, title: match.title.en, text: match.conclusion.en });
        save(); openConnections(caseId, { kind: "correct", text: `Connection secured: ${match.title.en}` });
    }
    function openDeduction(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId], missing = caseData.deduction.requiredEvidence.filter((id) => !record.evidence.includes(id)), missingLinks = (caseData.deduction.links || []).filter((link) => !record.links.includes(link.id));
        openPanel(`${caseData.code} // DEDUCTION`, "Reconstruct the incident");
        if (missing.length || missingLinks.length) {
            const note = document.createElement("div"); note.className = "deduction-locked"; note.innerHTML = `<strong>${missing.length ? `${missing.length} evidence items missing` : `${missingLinks.length} connections missing`}</strong><p>A conclusion must explain the case file. Secure every item and connect the decisive contradictions first.</p>`; note.appendChild(action(missing.length ? "Return to the city map" : "Review connections", missing.length ? openMap : () => openConnections(caseId), "primary")); els.body.appendChild(note); return;
        }
        caseData.deduction.questions.forEach((question) => {
            const block = document.createElement("article"); block.className = "deduction-question"; block.appendChild(renderLine(question.prompt));
            const feedback = document.createElement("div"); feedback.className = "deduction-feedback";
            question.options.forEach((option) => block.appendChild(action(option.label.en, () => answerDeduction(caseData, question, option), record.deduction[question.id] === option.id ? "selected" : "", option.label.de)));
            if (record.deduction[question.id]) { const selected = question.options.find((item) => item.id === record.deduction[question.id]); feedback.appendChild(renderLine(selected.feedback)); feedback.classList.toggle("correct", selected.correct); }
            block.appendChild(feedback); els.body.appendChild(block);
        });
        const solved = caseData.deduction.questions.every((question) => question.options.find((option) => option.id === record.deduction[question.id])?.correct);
        if (solved) els.body.appendChild(action(record.reportSaved ? "Continue to the decision" : "Write the case report", record.reportSaved ? () => openResolution(caseId) : () => openCaseReport(caseId), "primary"));
    }
    function answerDeduction(caseData, question, option) { state.cases[caseData.id].deduction[question.id] = option.id; save(); openDeduction(caseData.id); }
    function openCaseReport(caseId, message) {
        const caseData = caseById(caseId), record = state.cases[caseId], report = caseData.deduction.report;
        openPanel(`${caseData.code} // CASE REPORT`, "Your theory in your own words");
        els.body.appendChild(renderLine(report.prompt)); els.body.appendChild(renderLine(report.guidance));
        const form = document.createElement("div"); form.className = "case-report-form";
        const label = document.createElement("label"); label.htmlFor = "caseReportText"; label.textContent = "Short theory — write in English or German";
        const textarea = document.createElement("textarea"); textarea.id = "caseReportText"; textarea.rows = 6; textarea.maxLength = 900; textarea.placeholder = "Marta bears responsibility because … The creatures … The report was changed so that …"; textarea.value = record.report;
        form.append(label, textarea);
        if (message) { const feedback = document.createElement("div"); feedback.className = `report-feedback ${message.kind}`; feedback.innerHTML = `<strong>${escapeHtml(message.title)}</strong><p>${escapeHtml(message.text)}</p>`; form.appendChild(feedback); }
        const controls = document.createElement("div"); controls.className = "case-choice-tray";
        controls.appendChild(action("Save report", () => saveCaseReport(caseId, textarea.value), "primary"));
        if (record.reportSaved) controls.appendChild(action("Continue to the decision", () => openResolution(caseId)));
        form.appendChild(controls); els.body.appendChild(form); textarea.focus();
    }
    function saveCaseReport(caseId, value) {
        const caseData = caseById(caseId), record = state.cases[caseId], report = caseData.deduction.report, clean = value.trim();
        if (clean.length < report.minLength) {
            record.report = clean; save(); openCaseReport(caseId, { kind: "wrong", title: "LILI // Too short", text: `The meaning is not clear enough yet. Write at least ${report.minLength} characters. English is completely valid, and German grammar is never required for progression.` }); return;
        }
        record.report = clean; record.reportSaved = true;
        uniquePush(state.notebook.notes, { id: `${caseId}-player-report`, title: `${caseData.code} · Personal case theory`, text: clean });
        const connector = /\b(because|but|therefore|although|while|so that|weil|aber|deshalb|obwohl|während|daher|damit)\b/i.test(clean);
        save(); openCaseReport(caseId, {
            kind: "correct", title: "LILI // Meaning understood",
            text: connector ? "Your theory connects cause and contradiction. Grammar does not change the meaning I can recognise." : "Your statement is understandable. Words such as because, but or therefore could make the relationship between two clues more precise, but the case remains fully solvable."
        });
    }
    function openResolution(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId];
        if (!record.reportSaved) { openCaseReport(caseId, { kind: "wrong", title: "LILI // Report missing", text: "Formulate your theory first. English is accepted; German is an optional learning layer, not a gate." }); return; }
        openPanel(`${caseData.code} // RESOLUTION`, "Who receives the truth?");
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = "The facts have been reconstructed. The final choice is practical and moral—not a hidden quiz answer."; els.body.appendChild(intro);
        const grid = document.createElement("div"); grid.className = "resolution-grid";
        caseData.endings.forEach((ending) => {
            const card = document.createElement("article"); card.innerHTML = `<h3>${escapeHtml(ending.title.en)}</h3>`; card.appendChild(renderLine(ending.description)); card.appendChild(action("Choose this outcome", () => resolveCase(caseData, ending), "primary")); grid.appendChild(card);
        }); els.body.appendChild(grid);
    }
    function resolveCase(caseData, ending) {
        const record = state.cases[caseData.id]; record.status = "completed"; record.ending = ending.id;
        state.trust[caseData.startNpc] = (state.trust[caseData.startNpc] || 0) + (ending.trust || 0);
        state.night = Math.max(state.night, 2);
        uniquePush(state.nightLog, { id: `${caseData.id}-ending`, title: `${caseData.code} · ${ending.title.en}`, text: ending.consequence.en });
        save(); refreshNightHeader(); refreshBarMemory(); openAftermath(caseData.id);
    }
    function openAftermath(caseId) {
        const caseData = caseById(caseId), ending = caseData.endings.find((item) => item.id === state.cases[caseId].ending);
        openPanel(`${caseData.code} // AFTERMATH`, ending ? ending.title.en : caseData.englishTitle);
        if (!ending) { els.body.innerHTML = "<p class=\"demo-panel-copy\">This investigation is still open.</p>"; return; }
        const card = document.createElement("article"); card.className = "aftermath-card"; card.innerHTML = `<span>CONSEQUENCE RECORDED</span><h3>${escapeHtml(ending.title.en)}</h3>`; card.appendChild(renderLine(ending.description)); card.appendChild(renderLine(ending.consequence)); card.appendChild(renderLine(caseData.followupRadio)); card.appendChild(action("Return to the bar", () => { closePanel(); setStatus("The case is closed. Its consequences are not.", "01:14"); }, "primary")); els.body.appendChild(card);
    }

    function currentRadioChannels() {
        const channels = radioBase.slice();
        Data.cases.filter((entry) => state.cases[entry.id].status === "completed" && entry.followupRadio).forEach((entry) => channels.push({ frequency: "107.7", label: entry.code, text: entry.followupRadio })); return channels;
    }
    function openRadio() {
        const channels = currentRadioChannels(); state.radioIndex %= channels.length; const channel = channels[state.radioIndex];
        openPanel("OLD RADIO // MANUAL TUNING", "Radio R-08"); setStatus(`Radio tuned to ${channel.frequency} MHz.`, "22:02");
        const radio = document.createElement("div"); radio.className = `demo-radio${channel.corrupted ? " corrupted" : ""}`; radio.innerHTML = `<div class="demo-radio-display"><span>${escapeHtml(channel.label)}</span><strong>${escapeHtml(channel.frequency)}</strong><small>MHz</small></div>`; radio.appendChild(renderLine(channel.text));
        const controls = document.createElement("div"); controls.className = "demo-radio-controls"; controls.append(action("Previous frequency", () => tuneRadio(-1)), action("Record transmission", () => saveTransmission(channel), "primary"), action("Next frequency", () => tuneRadio(1))); radio.appendChild(controls); els.body.appendChild(radio);
    }
    function tuneRadio(direction) { const channels = currentRadioChannels(); state.radioIndex = (state.radioIndex + direction + channels.length) % channels.length; save(); openRadio(); }
    function saveTransmission(channel) { uniquePush(state.savedFrequencies, channel.frequency); uniquePush(state.notebook.notes, { id: `radio-${channel.frequency}`, title: `Radio ${channel.frequency}`, text: channel.text.en }); save(); setStatus(`${channel.frequency} MHz was recorded in the notebook.`); }

    function openNotebook() {
        openPanel("LOCAL NOTEBOOK", "Statements, evidence and words");
        const sections = [
            ["Evidence", state.notebook.evidence, (item) => `${item.title} · ${item.source}`, (item) => item.text],
            ["Witness statements", state.notebook.witnesses, (item) => item.name, (item) => item.text],
            ["English → German word archive", state.notebook.vocabulary, (item) => item.word, (item) => item.meaning],
            ["Notes & radio", state.notebook.notes, (item) => item.title, (item) => item.text]
        ];
        sections.forEach(([title, items, heading, text]) => {
            const section = document.createElement("section"); section.className = "notebook-section"; section.innerHTML = `<h3>${escapeHtml(title)} <span>${items.length}</span></h3>`;
            if (!items.length) section.innerHTML += "<p>Nothing recorded yet.</p>";
            items.forEach((item) => { const entry = document.createElement("article"); entry.innerHTML = `<strong>${escapeHtml(heading(item))}</strong><p>${escapeHtml(text(item))}</p>`; section.appendChild(entry); }); els.body.appendChild(section);
        });
    }
    function openLostProperty() {
        openPanel("LOST PROPERTY // PHYSICAL EVIDENCE", "Recovered objects");
        const objects = state.notebook.evidence.filter((item) => caseById(item.caseId)?.evidence[item.evidenceId]?.type === "object");
        if (!objects.length) { els.body.innerHTML = "<p class=\"demo-panel-copy\">No physical evidence has been recovered yet.</p>"; return; }
        objects.forEach((item) => { const evidence = caseById(item.caseId).evidence[item.evidenceId], card = document.createElement("article"); card.className = "lost-object-card"; card.innerHTML = `<span>SEALED · ${escapeHtml(evidence.sourceEn || evidence.source)}</span><h3>${escapeHtml(evidence.titleEn || evidence.title)}</h3>`; card.appendChild(renderLine(evidence.text)); els.body.appendChild(card); });
    }
    function openNightLog() {
        openPanel("NIGHT PROTOCOL // PERSISTENT", `Night ${state.night}`);
        if (!state.nightLog.length) { els.body.innerHTML = "<p class=\"demo-panel-copy\">No assignments or outcomes have been recorded yet.</p>"; return; }
        state.nightLog.forEach((item) => { const entry = document.createElement("article"); entry.className = "night-log-entry"; entry.innerHTML = `<span>${escapeHtml(item.id.toUpperCase())}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p>`; els.body.appendChild(entry); });
    }

    const handlers = { radio: openRadio, counter: openCounter, mix: () => openMixer(true), desk: () => { const current = activeCase(); current ? openCaseDesk(current.id) : openBoard(); }, board: openBoard, notebook: openNotebook, map: openMap, lost: openLostProperty, log: openNightLog };
    document.querySelectorAll("[data-room-action]").forEach((node) => node.addEventListener("click", () => handlers[node.dataset.roomAction]()));
    $("closeScene").addEventListener("click", closePanel);
    $("resetDemo").addEventListener("click", () => {
        if (!window.confirm("Reset all investigation progress for The Last Lantern?")) return;
        state = freshState(); save(); els.silhouette.classList.remove("visible"); closePanel(); refreshNightHeader(); refreshBarMemory(); setStatus("The room is quiet. Click an object to begin.", "21:13");
    });
    refreshNightHeader(); refreshBarMemory();
}());
