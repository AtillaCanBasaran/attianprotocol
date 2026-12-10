(function () {
    "use strict";

    const Data = window.LanternCaseData;
    if (!Data) { console.error("The investigation catalogue could not be loaded."); return; }

    const STORAGE_KEY = "attian-lantern-investigations-v1";
    const $ = (id) => document.getElementById(id);
    const els = {
        silhouette: $("patronSilhouette"), status: $("roomStatus"), time: $("roomTime"), night: $("nightLabel"),
        panel: $("scenePanel"), kicker: $("sceneKicker"), title: $("sceneTitle"), body: $("sceneBody")
    };
    const patronQueue = ["emil_hartmann", "conductor", "clara_weiss", "otto"];
    const drinkOptions = {
        base: ["coffee", "tea", "tonic", "soda", "cola", "ginger ale", "beer", "red wine"],
        spirit: ["none", "gin", "rum", "vodka", "whisky"],
        finish: ["plain", "ice", "milk", "lemon", "cherry", "cinnamon", "bitters"]
    };
    const glossary = {
        "aber": "but", "angst": "fear", "antwort": "answer", "archiv": "archive", "ausgang": "exit",
        "beweise": "evidence", "bericht": "report", "druck": "pressure", "draußen": "outside", "flutung": "flooding",
        "karte": "card", "kollege": "colleague", "nachricht": "message", "notruf": "distress call", "pumpstation": "pumping station",
        "stadt": "city", "stimme": "voice", "tier": "animal", "überschwemmung": "flooding", "wartung": "maintenance",
        "wesen": "creature", "wahrheit": "truth", "witwe": "widow", "zugangskarte": "access card"
    };
    const radioBase = [
        { frequency: "88.4", label: "Wetter", text: { de: "Leichter Regen bis Mitternacht. Der Nebel wird gebeten, auf den Gehwegen zu bleiben.", en: "Light rain until midnight. The fog is asked to remain on the pavement." } },
        { frequency: "91.3", label: "Nachtstimmen", text: { de: "Heute sprechen wir über Dinge, die Menschen in Bars vergessen: Handschuhe, Namen und Gründe.", en: "Tonight we discuss things people forget in bars: gloves, names and reasons." } },
        { frequency: "95.5", label: "Stadtnachrichten", text: { de: "Die Linie Drei fährt wieder planmäßig. Das Bürgeramt bittet darum, Formulare nicht persönlich zu nehmen.", en: "Line Three is running normally. The municipal office asks citizens not to take forms personally." } },
        { frequency: "101.2", label: "Korrumpiert", corrupted: true, text: { de: "—hörst du— die Laterne kennt deinen Namen —nicht antworten—", en: "—can you hear— the lantern knows your name —do not answer—" } }
    ];

    function freshState() {
        const cases = {};
        Data.cases.forEach((entry) => {
            cases[entry.id] = { status: entry.id === "pumpstation_dead" ? "available" : "catalogue", evidence: [], visited: [], asked: [], deduction: {}, ending: null };
        });
        return {
            version: 1, night: 1, patronIndex: 0, activePatron: null, preparedDrink: null,
            selectedDrink: { base: "coffee", spirit: "none", finish: "plain" }, visits: {}, trust: {},
            radioIndex: 0, savedFrequencies: [], cases, notebook: { evidence: [], witnesses: [], vocabulary: [], notes: [] }, nightLog: []
        };
    }
    function loadState() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
            const base = freshState();
            if (!raw || typeof raw !== "object") return base;
            const merged = Object.assign(base, raw);
            merged.cases = Object.fromEntries(Data.cases.map((entry) => {
                const clean = base.cases[entry.id];
                const saved = raw.cases && raw.cases[entry.id];
                const record = Object.assign(clean, saved || {});
                record.evidence = Array.isArray(record.evidence) ? record.evidence : [];
                record.visited = Array.isArray(record.visited) ? record.visited : [];
                record.asked = Array.isArray(record.asked) ? record.asked : [];
                record.deduction = record.deduction && typeof record.deduction === "object" ? record.deduction : {};
                return [entry.id, record];
            }));
            merged.notebook = merged.notebook && typeof merged.notebook === "object" ? merged.notebook : base.notebook;
            Object.keys(base.notebook).forEach((key) => { if (!Array.isArray(merged.notebook[key])) merged.notebook[key] = []; });
            merged.nightLog = Array.isArray(merged.nightLog) ? merged.nightLog : [];
            merged.savedFrequencies = Array.isArray(merged.savedFrequencies) ? merged.savedFrequencies : [];
            return merged;
        } catch (error) { return freshState(); }
    }
    let state = loadState();
    function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) { /* Session-only fallback. */ } }
    function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]); }
    function action(label, run, className) {
        const node = document.createElement("button"); node.type = "button"; node.textContent = label;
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

    function wordMarkup(text) {
        return text.split(/(\s+)/).map((token) => {
            if (/^\s+$/.test(token)) return token;
            const clean = token.toLocaleLowerCase("de-DE").replace(/^[^a-zäöüß]+|[^a-zäöüß]+$/gi, "");
            return glossary[clean] ? `<button type="button" class="case-word" data-word="${escapeHtml(clean)}" data-meaning="${escapeHtml(glossary[clean])}">${escapeHtml(token)}</button>` : escapeHtml(token);
        }).join("");
    }
    function grammarHint(text) {
        const lower = text.toLocaleLowerCase("de-DE");
        if (/\b(dass|weil|wenn|obwohl|damit)\b/.test(lower)) return "Nebensatz: Nach dass, weil, wenn, obwohl oder damit steht das konjugierte Verb normalerweise am Ende des Teilsatzes.";
        if (/\b(muss|müssen|kann|können|soll|sollen|will|wollen)\b/.test(lower)) return "Modalverb: Das Modalverb wird konjugiert; das zweite Verb steht meist als Infinitiv am Satzende.";
        if (/\b(wurde|wurden|wird|werden)\b/.test(lower)) return "Passiv: werden + Partizip beschreibt, was mit einer Sache oder Person geschieht; die handelnde Person kann offenbleiben.";
        if (/\b(hat|haben|ist|sind)\b.*\b(ge[a-zäöüß]+t|ge[a-zäöüß]+en|verschwunden|geschrieben)\b/.test(lower)) return "Perfekt: haben oder sein trägt die Zeitform; das Partizip steht typischerweise am Satzende.";
        if (/^[^.!?]+,/.test(text)) return "Satzbau: Achte auf den Teil vor dem Komma und suche danach das konjugierte Verb. Die Wortstellung zeigt oft, welche Information betont wird.";
        return "Hauptsatz: Das konjugierte Verb steht meistens an Position zwei. Das erste Satzglied kann wechseln, ohne dass sich die Grundbedeutung ändert.";
    }
    function renderLine(content) {
        const line = document.createElement("article"); line.className = "case-bilingual-line";
        const german = document.createElement("p"); german.className = "case-line-german"; german.lang = "de"; german.innerHTML = wordMarkup(content.de);
        const tools = document.createElement("div"); tools.className = "case-language-tools";
        const translation = document.createElement("p"); translation.className = "case-line-english"; translation.lang = "en"; translation.hidden = true; translation.textContent = content.en;
        const grammar = document.createElement("p"); grammar.className = "case-grammar-hint"; grammar.lang = "de"; grammar.hidden = true; grammar.textContent = grammarHint(content.de);
        const gloss = document.createElement("p"); gloss.className = "case-word-gloss";
        tools.appendChild(action("English", () => { translation.hidden = !translation.hidden; }));
        tools.appendChild(action("Grammatik", () => { grammar.hidden = !grammar.hidden; }));
        german.addEventListener("click", (event) => {
            const word = event.target.closest(".case-word"); if (!word) return;
            gloss.textContent = `${word.dataset.word} · ${word.dataset.meaning}`;
            uniquePush(state.notebook.vocabulary, { id: word.dataset.word, word: word.dataset.word, meaning: word.dataset.meaning }); save();
        });
        line.append(german, tools, gloss, grammar, translation); return line;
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
        els.silhouette.classList.add("visible"); setStatus(`${npc.name} waits at the counter.`, "21:19");
        openPanel("THEKE // GAST", npc.name);
        const choices = [];
        if (state.preparedDrink) choices.push({ label: "Prepared drink servieren", run: () => serveDrink(state.preparedDrink, true), primary: true });
        choices.push({ label: "Getränk zubereiten", run: () => openMixer(false), primary: !state.preparedDrink });
        choices.push({ label: "Warum sind Sie hier?", run: () => openPatronConversation(npc) });
        dialogue(npc.name, npc.role, npc.order, choices);
    }
    function openPatronConversation(npc) {
        openPanel("THEKE // GESPRÄCH", npc.name);
        const pump = state.cases.pumpstation_dead;
        if (npc.id === "emil_hartmann" && pump.status === "available") {
            const caseData = caseById("pumpstation_dead");
            caseData.opening.forEach((entry, index) => dialogue(npc.name, npc.role, entry, index === caseData.opening.length - 1 ? [
                { label: "Fall annehmen", run: acceptPumpstation, primary: true },
                { label: "Noch nicht", run: nextPatron }
            ] : []));
        } else {
            dialogue(npc.name, npc.role, npc.ordinary, [{ label: "Weiterreden", run: () => addWitnessNote(npc), primary: true }, { label: "Nächster Gast", run: nextPatron }]);
        }
    }
    function addWitnessNote(npc) {
        uniquePush(state.notebook.witnesses, { id: `${npc.id}-${state.visits[npc.id]}`, name: npc.name, text: npc.ordinary.de }); save();
        setStatus(`${npc.name}'s remark was added to the notebook.`); nextPatron();
    }
    function nextPatron() {
        state.patronIndex = (state.patronIndex + 1) % patronQueue.length; state.activePatron = null; save();
        els.silhouette.classList.remove("visible"); closePanel(); setStatus("The stool is empty. Another story is crossing the rain.", "21:41");
    }

    function openMixer(forLater) {
        const npc = Data.npcs[state.activePatron] || currentNpc();
        openPanel("ALCHEMIE-REGAL // GETRÄNKE", forLater ? "Für später vorbereiten" : `Bestellung für ${npc.name}`);
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = forLater ? "Prepare a drink before the next patron asks. Remembered preferences increase trust." : "Choose one item from every shelf. The patron will react to what you actually serve."; els.body.appendChild(intro);
        const mixer = document.createElement("div"); mixer.className = "demo-mixer";
        Object.entries(drinkOptions).forEach(([category, options]) => {
            const field = document.createElement("fieldset"); field.innerHTML = `<legend>${escapeHtml(category)}</legend>`;
            options.forEach((option) => field.appendChild(action(option, () => { state.selectedDrink[category] = option; save(); openMixer(forLater); }, state.selectedDrink[category] === option ? "selected" : "")));
            mixer.appendChild(field);
        });
        const summary = document.createElement("p"); summary.className = "demo-drink-summary"; summary.textContent = Object.values(state.selectedDrink).join(" · "); mixer.appendChild(summary);
        mixer.appendChild(action(forLater ? "Hinter der Theke bereitstellen" : "Servieren", () => forLater ? prepareDrink() : serveDrink(Object.assign({}, state.selectedDrink), false), "primary"));
        els.body.appendChild(mixer);
    }
    function prepareDrink() { state.preparedDrink = Object.assign({}, state.selectedDrink); save(); closePanel(); setStatus("A prepared drink waits beneath the counter.", "21:16"); }
    function drinkMatches(recipe, preferred) { return recipe && Object.keys(preferred).every((key) => recipe[key] === preferred[key]); }
    function serveDrink(recipe, prepared) {
        const npc = Data.npcs[state.activePatron] || currentNpc(); const correct = drinkMatches(recipe, npc.drink);
        state.preparedDrink = null; state.trust[npc.id] = (state.trust[npc.id] || 0) + (correct ? 2 : prepared ? 0 : -1); save();
        openPanel("THEKE // SERVIERT", npc.name);
        const reaction = correct
            ? { de: "Genau richtig. Sie erinnern sich besser als die meisten Behörden.", en: "Exactly right. You remember better than most authorities." }
            : { de: "Nicht meine Bestellung. Aber ich brauche heute eher ein offenes Ohr als ein perfektes Glas.", en: "Not my order. But tonight I need an open ear more than a perfect glass." };
        dialogue(npc.name, `Vertrauen ${state.trust[npc.id] || 0}`, reaction, [{ label: "Gespräch beginnen", run: () => openPatronConversation(npc), primary: true }, { label: "Neu mischen", run: () => openMixer(false) }]);
    }

    function acceptPumpstation() {
        const caseData = caseById("pumpstation_dead"), record = state.cases.pumpstation_dead; record.status = "active";
        caseData.initialEvidence.forEach((id) => discoverEvidence(caseData, id, false));
        uniquePush(state.nightLog, { id: "pump-accepted", title: "AZ-01 accepted", text: "Emil Hartmann hired the bar to investigate Viktor Brandt's disappearance." });
        save(); els.silhouette.classList.remove("visible"); setStatus("AZ-01 registered. Locations added to the city map.", "21:52"); openBoard();
    }
    function discoverEvidence(caseData, evidenceId, renderAfter) {
        const record = state.cases[caseData.id], evidence = caseData.evidence[evidenceId];
        uniquePush(record.evidence, evidenceId);
        uniquePush(state.notebook.evidence, { id: `${caseData.id}-${evidenceId}`, caseId: caseData.id, evidenceId, title: evidence.title, source: evidence.source, text: evidence.text.de });
        save(); if (renderAfter !== false) openEvidence(caseData.id);
    }

    function openBoard() {
        openPanel("FALLTAFEL // KATALOG", "Investigation catalogue");
        const grid = document.createElement("div"); grid.className = "investigation-catalogue";
        Data.cases.forEach((entry) => {
            const record = state.cases[entry.id], card = document.createElement("article"); card.className = `catalogue-card status-${record.status}`;
            card.innerHTML = `<span>${escapeHtml(entry.code)} · ${escapeHtml(entry.difficulty)}</span><h3>${escapeHtml(entry.title)}</h3><small>${escapeHtml(entry.englishTitle)}</small><p>${escapeHtml(entry.category)}</p>`;
            card.appendChild(renderLine(entry.teaser));
            if (record.status === "active") card.appendChild(action("Am Schreibtisch öffnen", () => openCaseDesk(entry.id), "primary"));
            else if (record.status === "completed") card.appendChild(action("Abschluss ansehen", () => openAftermath(entry.id), "primary"));
            else if (entry.id === "pumpstation_dead") card.appendChild(action("Auf Emil an der Theke warten", openCounter));
            else card.appendChild(action("Fall in Vorbereitung", () => {}, "locked-action"));
            grid.appendChild(card);
        }); els.body.appendChild(grid);
    }
    function openCaseDesk(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId];
        openPanel(`${caseData.code} // ERMITTLUNGSTISCH`, caseData.title);
        const progress = document.createElement("div"); progress.className = "case-progress-strip"; progress.innerHTML = `<span>${record.evidence.length}/${caseData.deduction.requiredEvidence.length} Beweise</span><strong>${record.status.toUpperCase()}</strong>`; els.body.appendChild(progress);
        const nav = document.createElement("div"); nav.className = "case-desk-nav";
        nav.append(action("Stadtplan", openMap, "primary"), action("Beweise", () => openEvidence(caseId)), action("Deduktion", () => openDeduction(caseId)), action("Notizbuch", openNotebook)); els.body.appendChild(nav);
        const brief = document.createElement("article"); brief.className = "case-brief"; brief.innerHTML = `<span>${escapeHtml(caseData.category)}</span><h3>${escapeHtml(caseData.englishTitle)}</h3><p>Collect evidence at the unlocked locations, question witnesses, then test a conclusion that explains both the anomaly and the human decisions around it.</p>`; els.body.appendChild(brief);
    }
    function openMap() {
        const caseData = activeCase(); openPanel("STADTPLAN // NEBELGASSE", caseData ? caseData.title : "No active investigation");
        if (!caseData) { els.body.innerHTML = "<p class=\"demo-panel-copy\">Accept a case at the counter to unlock investigation locations.</p>"; return; }
        const grid = document.createElement("div"); grid.className = "city-location-grid";
        caseData.locations.forEach((location) => {
            const visited = state.cases[caseData.id].visited.includes(location.id), card = document.createElement("article");
            card.innerHTML = `<span>${escapeHtml(location.kind.toUpperCase())}</span><h3>${escapeHtml(location.name)}</h3><p>${escapeHtml(location.description)}</p><small>${visited ? "VISITED" : "UNVISITED"}</small>`;
            card.appendChild(action(location.id === "bar" ? "Interview at the bar" : "Travel here", () => visitLocation(caseData.id, location.id), visited ? "" : "primary")); grid.appendChild(card);
        }); els.body.appendChild(grid);
    }
    function visitLocation(caseId, locationId) {
        const caseData = caseById(caseId), location = caseData.locations.find((entry) => entry.id === locationId), record = state.cases[caseId];
        uniquePush(record.visited, locationId); save(); openPanel(`${caseData.code} // ${location.kind.toUpperCase()}`, location.name);
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = location.description; els.body.appendChild(intro);
        if (location.interview) renderInterview(caseData, location.interview);
        (location.evidence || []).forEach((id) => renderEvidenceDiscovery(caseData, id));
        els.body.appendChild(action("Zurück zum Stadtplan", openMap));
    }
    function renderEvidenceDiscovery(caseData, evidenceId) {
        const evidence = caseData.evidence[evidenceId], discovered = state.cases[caseData.id].evidence.includes(evidenceId), card = document.createElement("article"); card.className = "field-evidence-card";
        card.innerHTML = `<span>${escapeHtml(evidence.type.toUpperCase())} · ${escapeHtml(evidence.source)}</span><h3>${escapeHtml(evidence.title)}</h3>`;
        if (discovered) { card.appendChild(renderLine(evidence.text)); const clue = document.createElement("p"); clue.className = "evidence-clue"; clue.textContent = evidence.clue; card.appendChild(clue); }
        card.appendChild(action(discovered ? "Gesichert" : "Untersuchen und sichern", () => discoverEvidence(caseData, evidenceId, true), discovered ? "collected" : "primary")); els.body.appendChild(card);
    }
    function renderInterview(caseData, interviewId) {
        const interview = caseData.interviews[interviewId], npc = interview.npc ? Data.npcs[interview.npc] : interview;
        const header = document.createElement("div"); header.className = "witness-header"; header.innerHTML = `<span>ZEUGENAUSSAGE</span><h3>${escapeHtml(npc.name)}</h3><p>${escapeHtml(npc.role)}</p>`; els.body.appendChild(header);
        interview.questions.forEach((question) => {
            const asked = state.cases[caseData.id].asked.includes(question.id), block = document.createElement("article"); block.className = "interview-question";
            block.appendChild(renderLine(question.prompt));
            if (asked) block.appendChild(renderLine(question.response));
            block.appendChild(action(asked ? "Bereits gefragt" : "Frage stellen", () => askQuestion(caseData, interviewId, question.id), asked ? "collected" : "")); els.body.appendChild(block);
        });
    }
    function askQuestion(caseData, interviewId, questionId) {
        const question = caseData.interviews[interviewId].questions.find((entry) => entry.id === questionId), record = state.cases[caseData.id];
        uniquePush(record.asked, questionId); if (question.reveals) discoverEvidence(caseData, question.reveals, false);
        uniquePush(state.notebook.witnesses, { id: `${caseData.id}-${questionId}`, name: interviewId, text: question.response.de }); save();
        const location = caseData.locations.find((entry) => entry.interview === interviewId); visitLocation(caseData.id, location.id);
    }
    function openEvidence(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId]; openPanel(`${caseData.code} // BEWEISE`, `${record.evidence.length} secured items`);
        if (!record.evidence.length) { els.body.innerHTML = "<p class=\"demo-panel-copy\">No evidence has been secured yet.</p>"; return; }
        const grid = document.createElement("div"); grid.className = "evidence-grid";
        record.evidence.forEach((id) => {
            const evidence = caseData.evidence[id], card = document.createElement("article"); card.innerHTML = `<span>${escapeHtml(evidence.type.toUpperCase())} · ${escapeHtml(evidence.source)}</span><h3>${escapeHtml(evidence.title)}</h3>`; card.appendChild(renderLine(evidence.text)); const clue = document.createElement("p"); clue.className = "evidence-clue"; clue.textContent = evidence.clue; card.appendChild(clue); grid.appendChild(card);
        }); els.body.appendChild(grid); els.body.appendChild(action("Deduktion öffnen", () => openDeduction(caseId), "primary"));
    }
    function openDeduction(caseId) {
        const caseData = caseById(caseId), record = state.cases[caseId], missing = caseData.deduction.requiredEvidence.filter((id) => !record.evidence.includes(id));
        openPanel(`${caseData.code} // DEDUKTION`, "Reconstruct what happened");
        if (missing.length) {
            const note = document.createElement("div"); note.className = "deduction-locked"; note.innerHTML = `<strong>${missing.length} evidence items still missing</strong><p>A conclusion must explain the available record. Search every location and question the witnesses before deciding.</p>`; note.appendChild(action("Zurück zum Stadtplan", openMap, "primary")); els.body.appendChild(note); return;
        }
        caseData.deduction.questions.forEach((question) => {
            const block = document.createElement("article"); block.className = "deduction-question"; block.appendChild(renderLine(question.prompt));
            const feedback = document.createElement("div"); feedback.className = "deduction-feedback";
            question.options.forEach((option) => block.appendChild(action(option.label.de, () => answerDeduction(caseData, question, option), record.deduction[question.id] === option.id ? "selected" : "")));
            if (record.deduction[question.id]) { const selected = question.options.find((item) => item.id === record.deduction[question.id]); feedback.appendChild(renderLine(selected.feedback)); feedback.classList.toggle("correct", selected.correct); }
            block.appendChild(feedback); els.body.appendChild(block);
        });
        const solved = caseData.deduction.questions.every((question) => question.options.find((option) => option.id === record.deduction[question.id])?.correct);
        if (solved) els.body.appendChild(action("Final decision", () => openResolution(caseId), "primary"));
    }
    function answerDeduction(caseData, question, option) { state.cases[caseData.id].deduction[question.id] = option.id; save(); openDeduction(caseData.id); }
    function openResolution(caseId) {
        const caseData = caseById(caseId); openPanel(`${caseData.code} // ABSCHLUSS`, "Who receives the truth?");
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = "The facts are established. The remaining decision is practical and moral, not a hidden quiz answer."; els.body.appendChild(intro);
        const grid = document.createElement("div"); grid.className = "resolution-grid";
        caseData.endings.forEach((ending) => {
            const card = document.createElement("article"); card.innerHTML = `<h3>${escapeHtml(ending.title.de)}</h3>`; card.appendChild(renderLine(ending.description)); card.appendChild(action("Dieses Ende wählen", () => resolveCase(caseData, ending), "primary")); grid.appendChild(card);
        }); els.body.appendChild(grid);
    }
    function resolveCase(caseData, ending) {
        const record = state.cases[caseData.id]; record.status = "completed"; record.ending = ending.id;
        uniquePush(state.nightLog, { id: `${caseData.id}-ending`, title: `${caseData.code} · ${ending.title.de}`, text: ending.consequence.de }); save(); openAftermath(caseData.id);
    }
    function openAftermath(caseId) {
        const caseData = caseById(caseId), ending = caseData.endings.find((item) => item.id === state.cases[caseId].ending);
        openPanel(`${caseData.code} // NACHSPIEL`, ending ? ending.title.de : caseData.title);
        if (!ending) { els.body.innerHTML = "<p class=\"demo-panel-copy\">This investigation is still open.</p>"; return; }
        const card = document.createElement("article"); card.className = "aftermath-card"; card.innerHTML = `<span>CONSEQUENCE RECORDED</span><h3>${escapeHtml(ending.title.de)}</h3>`; card.appendChild(renderLine(ending.description)); card.appendChild(renderLine(ending.consequence)); card.appendChild(renderLine(caseData.followupRadio)); card.appendChild(action("Zurück in die Bar", () => { closePanel(); setStatus("Der Fall ist geschlossen. Seine Folgen sind es nicht.", "01:14"); }, "primary")); els.body.appendChild(card);
    }

    function currentRadioChannels() {
        const channels = radioBase.slice();
        Data.cases.filter((entry) => state.cases[entry.id].status === "completed" && entry.followupRadio).forEach((entry) => channels.push({ frequency: "107.7", label: entry.code, text: entry.followupRadio })); return channels;
    }
    function openRadio() {
        const channels = currentRadioChannels(); state.radioIndex %= channels.length; const channel = channels[state.radioIndex];
        openPanel("ALTES RADIO // MANUELLE FREQUENZ", "Radio R-08"); setStatus(`Radio tuned to ${channel.frequency} MHz.`, "22:02");
        const radio = document.createElement("div"); radio.className = `demo-radio${channel.corrupted ? " corrupted" : ""}`; radio.innerHTML = `<div class="demo-radio-display"><span>${escapeHtml(channel.label)}</span><strong>${escapeHtml(channel.frequency)}</strong><small>MHz</small></div>`; radio.appendChild(renderLine(channel.text));
        const controls = document.createElement("div"); controls.className = "demo-radio-controls"; controls.append(action("Frequenz zurück", () => tuneRadio(-1)), action("Sendung sichern", () => saveTransmission(channel), "primary"), action("Frequenz vor", () => tuneRadio(1))); radio.appendChild(controls); els.body.appendChild(radio);
    }
    function tuneRadio(direction) { const channels = currentRadioChannels(); state.radioIndex = (state.radioIndex + direction + channels.length) % channels.length; save(); openRadio(); }
    function saveTransmission(channel) { uniquePush(state.savedFrequencies, channel.frequency); uniquePush(state.notebook.notes, { id: `radio-${channel.frequency}`, title: `Radio ${channel.frequency}`, text: channel.text.de }); save(); setStatus(`${channel.frequency} MHz recorded in the notebook.`); }

    function openNotebook() {
        openPanel("LOKALES NOTIZBUCH", "Witnesses, evidence and words");
        const sections = [
            ["Evidence", state.notebook.evidence, (item) => `${item.title} · ${item.source}`, (item) => item.text],
            ["Witness statements", state.notebook.witnesses, (item) => item.name, (item) => item.text],
            ["Vocabulary", state.notebook.vocabulary, (item) => item.word, (item) => item.meaning],
            ["Notes & radio", state.notebook.notes, (item) => item.title, (item) => item.text]
        ];
        sections.forEach(([title, items, heading, text]) => {
            const section = document.createElement("section"); section.className = "notebook-section"; section.innerHTML = `<h3>${escapeHtml(title)} <span>${items.length}</span></h3>`;
            if (!items.length) section.innerHTML += "<p>Nothing recorded yet.</p>";
            items.forEach((item) => { const entry = document.createElement("article"); entry.innerHTML = `<strong>${escapeHtml(heading(item))}</strong><p>${escapeHtml(text(item))}</p>`; section.appendChild(entry); }); els.body.appendChild(section);
        });
    }
    function openLostProperty() {
        openPanel("FUNDBÜRO // PHYSISCHE BEWEISE", "Recovered objects");
        const objects = state.notebook.evidence.filter((item) => caseById(item.caseId)?.evidence[item.evidenceId]?.type === "object");
        if (!objects.length) { els.body.innerHTML = "<p class=\"demo-panel-copy\">No physical evidence has been recovered.</p>"; return; }
        objects.forEach((item) => { const evidence = caseById(item.caseId).evidence[item.evidenceId], card = document.createElement("article"); card.className = "lost-object-card"; card.innerHTML = `<span>SEALED · ${escapeHtml(evidence.source)}</span><h3>${escapeHtml(evidence.title)}</h3>`; card.appendChild(renderLine(evidence.text)); els.body.appendChild(card); });
    }
    function openNightLog() {
        openPanel("NACHTPROTOKOLL // PERSISTENT", `Night ${state.night}`);
        if (!state.nightLog.length) { els.body.innerHTML = "<p class=\"demo-panel-copy\">No assignments or outcomes recorded yet.</p>"; return; }
        state.nightLog.forEach((item) => { const entry = document.createElement("article"); entry.className = "night-log-entry"; entry.innerHTML = `<span>${escapeHtml(item.id.toUpperCase())}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p>`; els.body.appendChild(entry); });
    }

    const handlers = { radio: openRadio, counter: openCounter, mix: () => openMixer(true), desk: () => { const current = activeCase(); current ? openCaseDesk(current.id) : openBoard(); }, board: openBoard, notebook: openNotebook, map: openMap, lost: openLostProperty, log: openNightLog };
    document.querySelectorAll("[data-room-action]").forEach((node) => node.addEventListener("click", () => handlers[node.dataset.roomAction]()));
    $("closeScene").addEventListener("click", closePanel);
    $("resetDemo").addEventListener("click", () => {
        if (!window.confirm("Reset all investigation progress for The Last Lantern?")) return;
        state = freshState(); save(); els.silhouette.classList.remove("visible"); closePanel(); setStatus("The room is quiet. Click an object to begin.", "21:13");
    });
    els.night.textContent = `NIGHT PROTOCOL // SHIFT ${String(state.night).padStart(2, "0")}`;
}());
