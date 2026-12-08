(function () {
    "use strict";
    const Content = window.AnomaliezentrumContent;
    const Store = window.AnomaliezentrumState;
    if (!Content || !Store) { console.error("Anomaliezentrum: Inhalt oder Spielstand fehlt."); return; }
    const $ = (id) => document.getElementById(id);
    const els = {
        barHub: $("barHub"), caseFile: $("caseFile"), barMessage: $("barMessage"), barActions: $("barActions"), speakerRole: $("speakerRole"), speakerName: $("speakerName"),
        counterHint: $("counterHint"), guest: $("guestSilhouette"), ledgerCase: $("ledgerCase"), ledgerEvidence: $("ledgerEvidence"), ledgerGuest: $("ledgerGuest"), ledgerNote: $("ledgerNote"), shiftTime: $("shiftTime"), clipping: $("caseClipping"),
        notebookCount: $("notebookCount"), notebookDialog: $("notebookDialog"), notebookList: $("notebookList"), notebookTabs: $("notebookTabs"),
        settingsDialog: $("settingsDialog"), assistance: $("assistanceSetting"), motion: $("motionSetting"), mute: $("muteSetting"),
        shiftDialog: $("shiftDialog"), shiftReportTitle: $("shiftReportTitle"), shiftReportBody: $("shiftReportBody"),
        station: $("stationFocus"), stationKicker: $("stationKicker"), stationTitle: $("stationTitle"), stationBody: $("stationBody"),
        locationTitle: $("locationTitle"), locationWeather: $("locationWeather"), locationScene: $("locationScene"), locationNarrative: $("locationNarrative"), locationEvidence: $("locationEvidence"),
        caseEvidenceCount: $("caseEvidenceCount"), deductionDesk: $("deductionDesk"), deductionOptions: $("deductionOptions"), deductionFeedback: $("deductionFeedback"),
        verdictDesk: $("verdictDesk"), verdictOptions: $("verdictOptions"), caseEnding: $("caseEnding"), template: $("translatedLineTemplate")
    };
    let activeTab = "vocabulary";
    let drink = Object.assign({}, Content.drinks.defaults);
    let alchemy = new Set();
    const state = () => Store.get();
    const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
    const normalizeWord = (word) => word.toLocaleLowerCase("de-DE").replace(/^[^a-zäöüß]+|[^a-zäöüß]+$/gi, "");

    function button(label, run, className) {
        const node = document.createElement("button"); node.type = "button"; node.textContent = label;
        if (className) node.className = className; node.addEventListener("click", run); return node;
    }
    function addNotebook(section, entry) { Store.update((save) => Store.addUnique(save.notebook[section], entry)); }
    function wordMarkup(sentence) {
        return sentence.split(/(\s+)/).map((token) => {
            if (/^\s+$/.test(token)) return token;
            const clean = normalizeWord(token), gloss = Content.glossary[clean];
            return gloss ? `<button type="button" class="gloss-word" data-word="${escapeHtml(clean)}" data-gloss="${escapeHtml(gloss)}">${escapeHtml(token)}</button>` : escapeHtml(token);
        }).join("");
    }
    function makeLine(line) {
        const node = els.template.content.firstElementChild.cloneNode(true);
        const german = node.querySelector(".line-german"), gloss = node.querySelector(".word-gloss"), translation = node.querySelector(".line-translation"), translate = node.querySelector(".line-translate"), save = node.querySelector(".line-save");
        let level = state().settings.assistance === "assisted" ? 1 : 0;
        german.innerHTML = wordMarkup(line.de); translate.textContent = `SPRACHHILFE ${level}/4`;
        if (level) { translation.textContent = line.levels[0]; translation.classList.add("visible"); }
        german.addEventListener("click", (event) => {
            const word = event.target.closest(".gloss-word"); if (!word) return;
            german.querySelectorAll(".gloss-word").forEach((item) => item.classList.toggle("active", item === word));
            gloss.textContent = `${word.dataset.word} // ${word.dataset.gloss}`;
            addNotebook("vocabulary", { id: `word-${word.dataset.word}`, label: word.dataset.word, text: word.dataset.gloss });
        });
        translate.addEventListener("click", () => {
            level = level === 4 ? 0 : level + 1; translate.textContent = `SPRACHHILFE ${level}/4`;
            translation.textContent = level ? line.levels[level - 1] : ""; translation.classList.toggle("visible", level > 0);
        });
        save.addEventListener("click", () => { addNotebook("notes", { id: `line-${line.id}`, label: "SATZ", text: line.de }); save.textContent = "GESICHERT"; });
        return node;
    }
    function renderLines(container, lines) { container.textContent = ""; lines.forEach((line) => container.appendChild(makeLine(line))); }
    function message(role, name, line, actions) {
        els.speakerRole.textContent = role; els.speakerName.textContent = name; renderLines(els.barMessage, [line]); els.barActions.textContent = "";
        (actions || []).forEach((action) => els.barActions.appendChild(button(action.label, action.run, action.className)));
    }
    function notebookTotal() { return Object.values(state().notebook).reduce((sum, items) => sum + items.length, 0); }
    function renderNotebook() {
        els.notebookCount.textContent = notebookTotal();
        els.notebookTabs.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item.dataset.notebookTab === activeTab));
        els.notebookList.textContent = ""; const entries = state().notebook[activeTab];
        if (!entries.length) { els.notebookList.innerHTML = "<p class=\"notebook-empty\">Noch nichts gesichert. Verdächtig ordentlich.</p>"; return; }
        entries.forEach((item) => { const article = document.createElement("article"); article.innerHTML = `<span>${escapeHtml(item.label || "NOTIZ")}</span><p>${escapeHtml(item.text || "")}</p>`; els.notebookList.appendChild(article); });
    }
    function syncChrome() {
        const save = state(), case01 = save.investigations.case01;
        els.shiftTime.textContent = save.shift.time; els.ledgerEvidence.textContent = case01.evidence.length; els.caseEvidenceCount.textContent = case01.evidence.length;
        els.ledgerCase.textContent = case01.status === "unopened" ? "Keine. Noch nicht." : case01.status === "resolved" ? "Akte 01 // abgeschlossen" : "Akte 01 // Verlorene Stunde";
        els.clipping.classList.toggle("visible", save.worldFlags.caseClipping); document.body.classList.toggle("reduce-motion", save.settings.reducedMotion); renderNotebook();
    }
    function openStation(kicker, title, render) {
        els.stationKicker.textContent = kicker; els.stationTitle.textContent = title; els.stationBody.textContent = ""; render(els.stationBody); els.station.hidden = false;
        els.station.scrollIntoView({ behavior: state().settings.reducedMotion ? "auto" : "smooth", block: "start" });
    }
    function closeStation() { els.station.hidden = true; }

    function currentGuestId() {
        if (state().shift.number === 1 || state().shift.customerIndex === 0) return "frau_nebel";
        return state().shift.customerIndex === 1 ? "emil_krauss" : "mara_kraehe";
    }
    function openCounter() {
        if (state().investigations.case01.status === "open" && state().shift.activeScene === "case_active") { resumeCase(); return; }
        const id = currentGuestId(), guest = Content.characters[id], memory = state().characters[id], returning = id === "frau_nebel" && memory.visits > 0;
        els.guest.classList.add("visible"); els.ledgerGuest.textContent = `${guest.name} // an der Theke`; els.counterHint.textContent = returning ? "Eine bekannte Bestellung wartet." : `${guest.name} möchte bestellen.`;
        Store.update((save) => { save.characters[id].met = true; save.shift.activeScene = `order:${id}`; });
        const actions = [];
        if (returning && memory.lastDrink) actions.push({ label: "DAS GLEICHE WIE LETZTES MAL", run: () => serveDrink(id, memory.lastDrink, true), className: "primary" });
        actions.push({ label: "GETRÄNK ZUBEREITEN", run: () => openDrinkStation(id), className: returning ? "" : "primary" });
        if (guest.clarification) actions.push({ label: "OHNE MILCH?", run: () => clarifyOrder(id, "milk") });
        message("GAST", guest.name, returning ? guest.returnOrder : (guest.firstOrder || guest.order), actions);
    }
    function clarifyOrder(id, kind) {
        const guest = Content.characters[id];
        message("NACHFRAGE", guest.name, guest.clarification[kind], [{ label: "GETRÄNK ZUBEREITEN", run: () => openDrinkStation(id), className: "primary" }]);
    }
    function drinkLabel(recipe) {
        return Content.drinks.categories.map((category) => (category.options.find((item) => item.id === recipe[category.id]) || {}).label || recipe[category.id]).join(" · ");
    }
    function exactDrink(a, b) { return Object.keys(Content.drinks.defaults).every((key) => a && b && a[key] === b[key]); }
    function openDrinkStation(id) { drink = Object.assign({}, Content.drinks.defaults); openStation("THEKE // ZUBEREITUNG", `Bestellung für ${Content.characters[id].name}`, (body) => renderDrinkBuilder(body, id)); }
    function renderDrinkBuilder(body, id) {
        body.innerHTML = "<p class=\"station-instruction\">Stelle das Getränk zusammen. Die Bestellung bleibt natürlich formuliert—frage nach, wenn etwas unklar ist.</p>";
        const grid = document.createElement("div"); grid.className = "drink-builder";
        Content.drinks.categories.forEach((category) => {
            const field = document.createElement("fieldset"); field.innerHTML = `<legend>${escapeHtml(category.label)}</legend>`;
            category.options.forEach((option) => field.appendChild(button(option.label, () => { drink[category.id] = option.id; renderDrinkBuilder(els.stationBody, id); }, drink[category.id] === option.id ? "selected" : "")));
            grid.appendChild(field);
        });
        body.appendChild(grid); const summary = document.createElement("p"); summary.className = "drink-summary"; summary.textContent = drinkLabel(drink); body.appendChild(summary);
        body.appendChild(button("SERVIEREN", () => serveDrink(id, Object.assign({}, drink), false), "station-primary"));
    }
    function serveDrink(id, recipe, recalled) {
        const guest = Content.characters[id], exact = exactDrink(recipe, guest.preferredDrink), acceptable = exact || Object.keys(guest.acceptableDrink || {}).every((key) => recipe[key] === guest.acceptableDrink[key]), first = state().characters[id].visits === 0;
        Store.update((save) => {
            const memory = save.characters[id]; memory.visits += 1; memory.lastDrink = Object.assign({}, recipe); memory.preferenceKnown = memory.preferenceKnown || exact;
            if (recalled && id === "frau_nebel") memory.memoryAcknowledged = true;
            save.drinks.servedOrders.push({ guestId: id, shift: save.shift.number, recipe: Object.assign({}, recipe), exact, recalled, servedAt: save.shift.time });
            save.shift.customerIndex += 1; save.shift.activeScene = id === "frau_nebel" && first ? "case_offer" : "between_customers";
            if (id === "frau_nebel" && first) save.worldFlags.caseClipping = true;
        });
        closeStation(); addNotebook("people", { id: `person-${id}`, label: guest.name, text: `${guest.role}. Letztes Getränk: ${drinkLabel(recipe)}.` });
        const response = recalled ? "Sie haben sich erinnert. Das ist in dieser Stadt seltener als guter Kaffee." : exact ? "Genau richtig. Es ist beruhigend, wenn wenigstens eine Sache keine Nebenwirkung hat." : acceptable ? "Warm und nicht süß. Das reicht für eine Nacht, die schon kompliziert genug ist." : "Das war nicht ganz meine Bestellung. Beim nächsten Mal fragen Sie lieber nach.";
        const line = { id: `drink.${id}.${state().shift.number}`, de: `${response} ${id === "frau_nebel" && first ? "Nun zu Jonas in Wohnung 4B: Sein Schatten kommt später nach Hause als er." : "Die Stadt wirkt heute aufmerksam."}`, levels: [response, recalled ? "Du hast dich erinnert. Gut." : "Getränk serviert.", `${response} Die Stadt seems attentive.`, `${response} The city seems attentive.`] };
        const actions = [];
        if (id === "frau_nebel" && first) actions.push({ label: "AKTE 01 ANNEHMEN", run: beginCase, className: "primary" }, { label: "ERST DIE FALLTAFEL PRÜFEN", run: showCaseBoard });
        else actions.push({ label: "NÄCHSTEN GAST BEGRÜSSEN", run: openCounter, className: "primary" });
        if (!acceptable) actions.unshift({ label: "GETRÄNK NEU MACHEN", run: () => openDrinkStation(id) });
        message("GAST", guest.name, line, actions); syncChrome();
    }

    function showRadio() {
        openStation("ROTER KANAL // EMPFANG", "Radio R-08", (body) => {
            const nav = document.createElement("div"); nav.className = "frequency-list";
            Content.radio.forEach((signal) => { const locked = signal.requiresEvidence && !state().investigations.case01.evidence.includes(signal.requiresEvidence); const item = button(locked ? `${signal.frequency} // RAUSCHEN` : `${signal.frequency} // ${signal.category}`, () => tuneRadio(signal), state().radio.frequency === signal.frequency ? "selected" : ""); item.disabled = Boolean(locked); nav.appendChild(item); });
            body.appendChild(nav);
            const selected = Content.radio.find((signal) => signal.frequency === state().radio.frequency && (!signal.requiresEvidence || state().investigations.case01.evidence.includes(signal.requiresEvidence))) || Content.radio[0];
            const panel = document.createElement("section"); panel.className = "station-transmission"; panel.innerHTML = `<span>${escapeHtml(selected.frequency)} MHz</span><h3>${escapeHtml(selected.title)}</h3>`; panel.appendChild(makeLine(selected.line)); panel.appendChild(button("SENDUNG PROTOKOLLIEREN", () => { addNotebook("notes", { id: selected.id, label: `RADIO ${selected.frequency}`, text: selected.line.de }); tuneRadio(selected); })); body.appendChild(panel);
        });
    }
    function tuneRadio(signal) { Store.update((save) => { save.radio.frequency = signal.frequency; if (!save.radio.discovered.includes(signal.id)) save.radio.discovered.push(signal.id); }); showRadio(); }
    function showLost() {
        openStation("FUNDBÜRO // ABLAGE", "Dinge, die geblieben sind", (body) => Content.lostProperty.forEach((item) => {
            const card = document.createElement("article"); card.className = "lost-card"; card.innerHTML = `<span>${item.harmless ? "VERMUTLICH HARMLOS" : "NICHT ÖFFNEN"}</span><h3>${escapeHtml(item.title)}</h3>`;
            if (state().lostProperty.examined.includes(item.id)) card.appendChild(makeLine(item.description));
            card.appendChild(button(state().lostProperty.examined.includes(item.id) ? "UNTERSUCHT" : "UNTERSUCHEN", () => { Store.update((save) => { if (!save.lostProperty.examined.includes(item.id)) save.lostProperty.examined.push(item.id); }); showLost(); }, state().lostProperty.examined.includes(item.id) ? "selected" : ""));
            card.appendChild(button(state().lostProperty.catalogued.includes(item.id) ? "KATALOGISIERT" : "KATALOGISIEREN", () => { Store.update((save) => { if (!save.lostProperty.catalogued.includes(item.id)) save.lostProperty.catalogued.push(item.id); if (item.owner === "frau_nebel") save.worldFlags.nebelGloves = true; }); addNotebook("evidence", { id: item.id, label: `FUNDSTÜCK // ${item.title}`, text: item.description.de }); showLost(); })); body.appendChild(card);
        }));
    }
    function openAlchemy() { alchemy = new Set(); renderAlchemy(); }
    function renderAlchemy() {
        openStation("ALCHEMIE-REGAL // KLEINAUFTRAG", "Warm, bitter, nicht süß", (body) => {
            body.appendChild(makeLine({ id: "alchemy.order", de: "Ich brauche etwas Warmes, etwas Bitteres und nichts Süßes.", levels: ["Warm und bitter. Kein Zucker.", "Warm. Bitter. Kein Zucker.", "Warm, bitter und nothing sweet.", "Warm, bitter, and nothing sweet."] }));
            const choices = document.createElement("div"); choices.className = "alchemy-choices"; ["Heißes Wasser", "Beifuß", "Zucker", "Kaffee"].forEach((name) => choices.appendChild(button(name, () => { alchemy.has(name) ? alchemy.delete(name) : alchemy.add(name); renderAlchemy(); }, alchemy.has(name) ? "selected" : ""))); body.appendChild(choices); body.appendChild(button("MISCHUNG PRÜFEN", checkAlchemy, "station-primary"));
        });
    }
    function checkAlchemy() {
        const correct = alchemy.size === 2 && alchemy.has("Heißes Wasser") && alchemy.has("Beifuß");
        if (correct) { Store.update((save) => { if (!save.alchemy.discoveredRecipes.includes("grey-memory")) save.alchemy.discoveredRecipes.push("grey-memory"); }); addNotebook("vocabulary", { id: "recipe-grey-memory", label: "REZEPT", text: "Heißes Wasser + Beifuß = warm, bitter, ohne Zucker" }); }
        const result = document.createElement("p"); result.className = `station-result${correct ? " success" : ""}`; result.textContent = correct ? "Die Mischung wird silbergrau. Das Regal hört für einen Moment auf zu atmen." : "Die Tasse seufzt. Warm und bitter war richtig; Zucker war nicht eingeladen."; els.stationBody.appendChild(result);
    }
    function streetEvent() { const line = { id: "street.one", de: "Vor der Tür steht ein Müllsack. Er hat noch keinen Namen. Bring ihn besser raus, bevor sich das ändert.", levels: ["Draußen steht Müll. Bring ihn weg.", "Müll rausbringen.", "Outside is ein Müllsack. Take it out.", "A rubbish bag waits outside. Take it out before it gets a name."] }; message("NEBELGASSE", "Vor der Tür", line, [{ label: "MÜLL RAUSBRINGEN // REALE MINI-AUFGABE", run: () => addNotebook("notes", { id: "street-trash", label: "NACHTEREIGNIS", text: line.de }) }]); }
    function showCaseBoard() {
        openStation("FALLTAFEL // KORK, FADEN, KAFFEEFLECK", "Akte 01 · Die verlorene Stunde", (body) => {
            const case01 = state().investigations.case01; const status = document.createElement("p"); status.className = "caseboard-status"; status.textContent = `STATUS: ${case01.status.toUpperCase()} // ${case01.evidence.length}/3 BEWEISE // ${case01.hypothesis ? "THEORIE NOTIERT" : "KEINE THEORIE"}`; body.appendChild(status);
            const list = document.createElement("div"); list.className = "caseboard-list"; if (!case01.evidence.length) list.innerHTML = "<p>Frau Nebels Zeitungsausschnitt wartet auf eine Entscheidung.</p>";
            case01.evidence.forEach((id) => { const location = Object.values(Content.locations).find((item) => item.evidence && item.evidence.id === id), card = document.createElement("article"); card.innerHTML = `<span>${escapeHtml(location.evidence.reliability)}</span><h3>${escapeHtml(location.evidence.label)}</h3><p><b>Beobachtung:</b> ${escapeHtml(location.evidence.observation)}</p><p><b>Deutung:</b> ${escapeHtml(location.evidence.interpretation)}</p>`; list.appendChild(card); }); body.appendChild(list);
            if (case01.status === "unopened") body.appendChild(button("AKTE ANNEHMEN", beginCase, "station-primary")); if (case01.status === "open") body.appendChild(button("ERMITTLUNG FORTSETZEN", resumeCase, "station-primary"));
        });
    }

    function beginCase() { Store.update((save) => { save.investigations.case01.status = "open"; save.shift.activeScene = "case_active"; }); closeStation(); resumeCase(); }
    function pauseCase() { els.caseFile.hidden = true; els.barHub.hidden = false; message("DIE BAR", "Zwischen den Wegen", { id: "case.pause", de: "Die Akte bleibt offen. Der Regen hat Geduld; das Radio leider auch.", levels: ["Der Fall bleibt offen.", "Fall offen.", "Die Akte stays open.", "The case remains open."] }, [{ label: "FALLTAFEL ÖFFNEN", run: showCaseBoard, className: "primary" }]); window.scrollTo({ top: 0, behavior: state().settings.reducedMotion ? "auto" : "smooth" }); }
    function resumeCase() { els.barHub.hidden = true; els.caseFile.hidden = false; travel(state().shift.currentLocation || "bar"); window.scrollTo({ top: 0, behavior: state().settings.reducedMotion ? "auto" : "smooth" }); }
    function travel(id) {
        const location = Content.locations[id]; if (!location) return;
        Store.update((save) => { save.shift.currentLocation = id; if (!save.investigations.case01.examined.includes(id)) save.investigations.case01.examined.push(id); });
        els.locationTitle.textContent = location.title; els.locationWeather.textContent = location.weather; els.locationScene.className = `location-scene ${location.scene}`; els.locationScene.innerHTML = "<i></i><i></i><i></i>"; renderLines(els.locationNarrative, location.lines); els.locationEvidence.textContent = "";
        document.querySelectorAll("[data-location]").forEach((item) => item.classList.toggle("active", item.dataset.location === id)); if (location.evidence) renderEvidence(location.evidence); renderDeduction(); syncChrome();
    }
    function renderEvidence(evidence) {
        const collected = state().investigations.case01.evidence.includes(evidence.id), article = document.createElement("article"); article.className = "evidence-card evidence-structured";
        article.innerHTML = `<span>${escapeHtml(evidence.label)}</span><small>${escapeHtml(evidence.reliability)}</small><p><b>BEOBACHTUNG</b>${escapeHtml(evidence.observation)}</p><p><b>MÖGLICHE DEUTUNG</b>${escapeHtml(evidence.interpretation)}</p>`; article.appendChild(button(collected ? "BEWEIS GESICHERT" : "BEWEIS SICHERN", () => collectEvidence(evidence), collected ? "collected" : "")); els.locationEvidence.appendChild(article);
    }
    function collectEvidence(evidence) { if (state().investigations.case01.evidence.includes(evidence.id)) return; Store.update((save) => save.investigations.case01.evidence.push(evidence.id)); addNotebook("evidence", { id: `case01-${evidence.id}`, label: evidence.label, text: `Beobachtung: ${evidence.observation} Deutung: ${evidence.interpretation}` }); travel(state().shift.currentLocation); }
    function renderDeduction() {
        const case01 = state().investigations.case01; els.deductionDesk.hidden = case01.evidence.length < 3; els.verdictDesk.hidden = !case01.hypothesis; if (case01.evidence.length < 3) return;
        els.deductionOptions.textContent = ""; Content.hypotheses.forEach((hypothesis) => els.deductionOptions.appendChild(button(hypothesis.label, () => chooseHypothesis(hypothesis), case01.hypothesis === hypothesis.id ? "selected" : "")));
        if (case01.hypothesis) { els.deductionFeedback.textContent = case01.hypothesis === "insufficient" ? "Vorsichtige Deduktion: Die Übertragung ist belegt; Zustimmung und Täter sind es nicht." : "Arbeitshypothese notiert. Sie erklärt die Spuren, bleibt aber eine Deutung."; renderVerdicts(); }
    }
    function chooseHypothesis(hypothesis) { if (hypothesis.contradictedBy.some((id) => state().investigations.case01.evidence.includes(id))) { els.deductionFeedback.textContent = "Diese Theorie widerspricht gesicherten Spuren. Beobachtung und bequeme Erklärung sind nicht dasselbe."; return; } Store.update((save) => { save.investigations.case01.hypothesis = hypothesis.id; }); addNotebook("cases", { id: "case01-hypothesis", label: "ARBEITSHYPOTHESE", text: hypothesis.label }); renderDeduction(); }
    function renderVerdicts() {
        els.verdictDesk.hidden = false; els.verdictOptions.textContent = ""; [{ id: "official", label: "AMT EINSCHALTEN" }, { id: "personal", label: "JONAS SELBST HELFEN" }, { id: "uncertain", label: "WIDERSPRÜCHE MELDEN · AKTE OFFENLASSEN" }].forEach((item) => els.verdictOptions.appendChild(button(item.label, () => resolveVerdict(item.id)))); if (state().investigations.case01.verdict) showEnding(state().investigations.case01.verdict);
    }
    function resolveVerdict(id) { Store.update((save) => { save.investigations.case01.verdict = id; save.investigations.case01.status = "resolved"; save.shift.activeScene = "case_resolved"; save.shift.time = "00:47"; }); const ending = Content.endings[id]; addNotebook("cases", { id: "case01-verdict", label: ending.title, text: ending.note }); showEnding(id); syncChrome(); }
    function showEnding(id) { const ending = Content.endings[id]; els.verdictOptions.querySelectorAll("button").forEach((item) => { item.disabled = true; }); els.caseEnding.hidden = false; els.caseEnding.innerHTML = `<span>${escapeHtml(ending.title)}</span><h3>${escapeHtml(ending.note)}</h3><p>${escapeHtml(ending.text)}</p>`; els.caseEnding.appendChild(button("ZURÜCK IN DIE LETZTE LATERNE", returnToBar)); }
    function returnToBar() { els.caseFile.hidden = true; els.barHub.hidden = false; els.ledgerGuest.textContent = "Frau Nebel // gegangen"; els.counterHint.textContent = "Die Schicht kann abgeschlossen werden."; message("DIE BAR", "Nach der Akte", { id: "case.return", de: "Die Tür fällt ins Schloss. Das Licht über der Theke bleibt warm. Draußen übt die Stadt, unschuldig auszusehen.", levels: ["Die Tür schließt. Die Bar bleibt warm.", "Tür zu. Bar warm.", "The Tür closes. Die Bar stays warm.", "The door closes. The bar remains warm."] }, [{ label: "SCHICHTBERICHT ANSEHEN", run: closeShift, className: "primary" }]); window.scrollTo({ top: 0, behavior: state().settings.reducedMotion ? "auto" : "smooth" }); }

    function closeShift() { const save = state(), orders = save.drinks.servedOrders.filter((item) => item.shift === save.shift.number); els.shiftReportTitle.textContent = `Nachtschicht ${save.shift.number} // ${save.shift.time}`; els.shiftReportBody.innerHTML = `<dl><dt>Gäste bedient</dt><dd>${orders.length}</dd><dt>Notizbucheinträge</dt><dd>${notebookTotal()}</dd><dt>Beweise</dt><dd>${save.investigations.case01.evidence.length}/3</dd><dt>Akte 01</dt><dd>${escapeHtml(save.investigations.case01.status)}</dd><dt>Die Bar erinnert sich</dt><dd>${save.characters.frau_nebel.lastDrink ? escapeHtml(drinkLabel(save.characters.frau_nebel.lastDrink)) : "Noch an keine Bestellung"}</dd></dl>`; els.shiftDialog.showModal(); }
    function nextShift() { Store.update((save) => { save.shift.number += 1; save.shift.time = "21:07"; save.shift.currentLocation = "bar"; save.shift.activeScene = "intro"; save.shift.customerIndex = 0; }); els.shiftDialog.close(); els.guest.classList.remove("visible"); els.ledgerGuest.textContent = "Vor der Tür"; els.counterHint.textContent = "Jemand Bekanntes schließt den Regenschirm."; message("DIE BAR", `Nachtschicht ${state().shift.number}`, { id: `shift.${state().shift.number}.intro`, de: "Die Laterne geht wieder an. Auf dem Tresen steht noch der Abdruck einer Tasse, an deren Bestellung du dich erinnern solltest.", levels: ["Eine neue Schicht beginnt. Erinnere dich an die Bestellung.", "Neue Nacht. Bestellung merken.", "A new Nachtschicht begins. Remember the Bestellung.", "A new night shift begins. Remember the previous order."] }, [{ label: "DIE TÜR ÖFFNEN", run: openCounter, className: "primary" }]); syncChrome(); }
    function applySettings() { Store.update((save) => { save.settings.assistance = els.assistance.value; save.settings.reducedMotion = els.motion.checked; save.settings.muted = els.mute.checked; }); syncChrome(); }
    function restore() {
        const save = state(); syncChrome(); els.assistance.value = save.settings.assistance; els.motion.checked = save.settings.reducedMotion; els.mute.checked = save.settings.muted;
        if (save.shift.activeScene === "case_active") message("DIE BAR", "Offene Akte", { id: "restore.case", de: "Die offene Akte liegt neben der Kasse. Nichts darin hat sich während deiner Abwesenheit beruhigt.", levels: ["Der Fall ist noch offen.", "Fall offen.", "The Akte is still open.", "The case is still open."] }, [{ label: "ERMITTLUNG FORTSETZEN", run: resumeCase, className: "primary" }]);
        else message("DIE BAR", `Nachtschicht ${save.shift.number}`, save.investigations.case01.status === "resolved" ? { id: "restore.done", de: "Die Akte ist geschlossen. Die Bar nicht. Eine bekannte Tasse wartet auf ihre nächste Bestellung.", levels: ["Der Fall ist fertig. Die Bar ist offen.", "Fall fertig. Bar offen.", "Die Akte is closed. Die Bar is open.", "The case is closed. The bar remains open."] } : Content.introLine, [{ label: "DIE TÜR ÖFFNEN", run: openCounter, className: "primary" }]);
    }

    document.querySelectorAll("[data-bar-action]").forEach((item) => item.addEventListener("click", () => ({ counter: openCounter, radio: showRadio, alchemy: openAlchemy, lost: showLost, door: streetEvent, caseboard: showCaseBoard })[item.dataset.barAction]?.()));
    document.querySelectorAll("[data-location]").forEach((item) => item.addEventListener("click", () => travel(item.dataset.location)));
    els.notebookTabs.addEventListener("click", (event) => { const item = event.target.closest("[data-notebook-tab]"); if (item) { activeTab = item.dataset.notebookTab; renderNotebook(); } });
    $("returnToBar").addEventListener("click", pauseCase); $("closeStation").addEventListener("click", closeStation); $("openNotebook").addEventListener("click", () => { renderNotebook(); els.notebookDialog.showModal(); }); $("openSettings").addEventListener("click", () => els.settingsDialog.showModal()); $("closeShift").addEventListener("click", closeShift); $("nextShift").addEventListener("click", nextShift);
    els.assistance.addEventListener("change", applySettings); els.motion.addEventListener("change", applySettings); els.mute.addEventListener("change", applySettings);
    $("resetSave").addEventListener("click", () => { if (window.confirm("Den lokalen Spielstand der Letzten Laterne wirklich löschen?")) { Store.reset(); window.location.reload(); } });
    Store.subscribe(syncChrome); restore();
}());
