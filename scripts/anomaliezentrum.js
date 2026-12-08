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
        lensToggle: $("toggleLanguageLens"), lensPanel: $("languageLensPanel"), lensOriginal: $("lensOriginal"), lensSimple: $("lensSimple"), lensEnglish: $("lensEnglish"),
        station: $("stationFocus"), stationKicker: $("stationKicker"), stationTitle: $("stationTitle"), stationBody: $("stationBody"),
        locationTitle: $("locationTitle"), locationWeather: $("locationWeather"), locationScene: $("locationScene"), locationNarrative: $("locationNarrative"), locationEvidence: $("locationEvidence"),
        caseEvidenceCount: $("caseEvidenceCount"), deductionDesk: $("deductionDesk"), deductionOptions: $("deductionOptions"), deductionFeedback: $("deductionFeedback"),
        verdictDesk: $("verdictDesk"), verdictOptions: $("verdictOptions"), caseEnding: $("caseEnding"), template: $("translatedLineTemplate")
    };
    let activeTab = "vocabulary";
    let drink = Object.assign({}, Content.drinks.defaults);
    let alchemy = new Set();
    let preparingAhead = false;
    const state = () => Store.get();
    const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
    const normalizeWord = (word) => word.toLocaleLowerCase("de-DE").replace(/^[^a-zäöüß]+|[^a-zäöüß]+$/gi, "");
    const authoredTranslations = new Map();
    (function collectTranslations(value) {
        if (!value || typeof value !== "object") return;
        if (typeof value.de === "string" && Array.isArray(value.levels)) authoredTranslations.set(value.de.trim(), [value.levels[0], value.levels[3]]);
        Object.values(value).forEach(collectTranslations);
    }(Content));

    function translationFor(text) {
        const clean = String(text || "").replace(/\s+/g, " ").trim();
        const exact = authoredTranslations.get(clean) || Content.uiTranslations[clean];
        if (exact) return { original: clean, simple: exact[0], english: exact[1] };
        const words = clean.split(/\s+/).map((token) => {
            const key = normalizeWord(token); return Content.glossary[key] ? `${token} = ${Content.glossary[key]}` : null;
        }).filter(Boolean);
        return { original: clean, simple: words.length ? `Wort-Hinweise: ${words.join(" · ")}` : "Dieser Text hat noch keinen einfachen Eintrag.", english: words.length ? `Word-by-word help: ${words.join(" · ")}` : "No authored English translation is available yet." };
    }
    function showLanguageLens(text) {
        const result = translationFor(text);
        els.lensOriginal.textContent = result.original; els.lensSimple.textContent = result.simple; els.lensEnglish.textContent = result.english; els.lensPanel.hidden = false;
    }
    function setLanguageLens(enabled) {
        Store.update((save) => { save.settings.languageLens = enabled; });
        document.body.classList.toggle("language-lens-active", enabled); els.lensToggle.setAttribute("aria-pressed", String(enabled)); els.lensToggle.classList.toggle("active", enabled);
        if (!enabled) els.lensPanel.hidden = true;
    }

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
        els.clipping.classList.toggle("visible", save.worldFlags.caseClipping); document.body.classList.toggle("reduce-motion", save.settings.reducedMotion); document.body.classList.toggle("language-lens-active", save.settings.languageLens); els.lensToggle.classList.toggle("active", save.settings.languageLens); els.lensToggle.setAttribute("aria-pressed", String(save.settings.languageLens)); renderNotebook();
    }
    function openStation(kicker, title, render) {
        els.stationKicker.textContent = kicker; els.stationTitle.textContent = title; els.stationBody.textContent = ""; render(els.stationBody); els.station.hidden = false;
        els.station.scrollIntoView({ behavior: state().settings.reducedMotion ? "auto" : "smooth", block: "start" });
    }
    function closeStation() { els.station.hidden = true; }

    function currentGuestId() {
        const queue = Content.customerQueues[state().shift.number] || Content.customerQueues.default;
        return queue[state().shift.customerIndex % queue.length];
    }
    function openCounter() {
        const id = currentGuestId(), guest = Content.characters[id], memory = state().characters[id], returning = memory.visits > 0;
        els.guest.classList.add("visible"); els.ledgerGuest.textContent = `${guest.name} // an der Theke`; els.counterHint.textContent = returning ? "Eine bekannte Bestellung wartet." : `${guest.name} möchte bestellen.`;
        Store.update((save) => { save.characters[id].met = true; save.shift.activeScene = `order:${id}`; });
        const prepared = state().drinks.preparedOrders.find((order) => order.guestId === id);
        openStation(`THEKE // ${guest.sceneType === "regular" ? "STAMMGAST" : guest.sceneType === "job" ? "AUFTRAG" : "GAST"}`, guest.name, (body) => {
            const stage = document.createElement("div"); stage.className = `customer-stage customer-${guest.sceneType || "drink"}`;
            stage.innerHTML = `<div class="customer-portrait" aria-hidden="true"><i></i><span></span></div><div class="customer-file"><span>${escapeHtml(guest.role)}</span><strong>${returning ? `BESUCH ${memory.visits + 1}` : "ERSTER BESUCH"}</strong><small>BEZIEHUNG ${memory.relationship >= 0 ? "+" : ""}${memory.relationship}</small></div>`;
            const dialogue = document.createElement("div"); dialogue.className = "customer-dialogue"; dialogue.appendChild(makeLine(returning && guest.returnOrder ? guest.returnOrder : (guest.firstOrder || guest.order))); stage.appendChild(dialogue);
            const actions = document.createElement("div"); actions.className = "customer-actions";
            if (prepared) actions.appendChild(button("VORBEREITETES GETRÄNK SERVIEREN", () => serveDrink(id, prepared.recipe, true, true), "station-primary"));
            if (returning && memory.lastDrink) actions.appendChild(button("DAS GLEICHE WIE LETZTES MAL", () => serveDrink(id, memory.lastDrink, true), prepared ? "" : "station-primary"));
            actions.appendChild(button("GETRÄNK ZUBEREITEN", () => openDrinkStation(id, false), returning || prepared ? "" : "station-primary"));
            if (guest.clarification) actions.appendChild(button("OHNE MILCH?", () => clarifyOrder(id, "milk")));
            stage.appendChild(actions); body.appendChild(stage);
        });
        message("THEKE", guest.name, returning && guest.returnOrder ? guest.returnOrder : (guest.firstOrder || guest.order), []);
    }
    function clarifyOrder(id, kind) {
        const guest = Content.characters[id];
        message("NACHFRAGE", guest.name, guest.clarification[kind], [{ label: "GETRÄNK ZUBEREITEN", run: () => openDrinkStation(id, false), className: "primary" }]);
    }
    function drinkLabel(recipe) {
        return Content.drinks.categories.map((category) => (category.options.find((item) => item.id === recipe[category.id]) || {}).label || recipe[category.id]).join(" · ");
    }
    function exactDrink(a, b) { return Object.keys(Content.drinks.defaults).every((key) => a && b && a[key] === b[key]); }
    function openDrinkStation(id, ahead) { preparingAhead = Boolean(ahead); drink = Object.assign({}, Content.drinks.defaults); openStation(preparingAhead ? "GETRÄNKELABOR // VORBEREITUNG" : "THEKE // ZUBEREITUNG", `${preparingAhead ? "Vorbereiten für" : "Bestellung für"} ${Content.characters[id].name}`, (body) => renderDrinkBuilder(body, id)); }
    function renderDrinkBuilder(body, id) {
        body.innerHTML = `<p class="station-instruction">${preparingAhead ? "Bereite eine Mischung vor, bevor der Gast bestellt. Eine passende Erinnerung verbessert eure Beziehung und kann neue Gespräche öffnen." : "Stelle das Getränk zusammen. Die Bestellung bleibt natürlich formuliert—frage nach, wenn etwas unklar ist."}</p>`;
        const grid = document.createElement("div"); grid.className = "drink-builder";
        Content.drinks.categories.forEach((category) => {
            const field = document.createElement("fieldset"); field.innerHTML = `<legend>${escapeHtml(category.label)}</legend>`;
            category.options.forEach((option) => field.appendChild(button(option.label, () => { drink[category.id] = option.id; renderDrinkBuilder(els.stationBody, id); }, drink[category.id] === option.id ? "selected" : "")));
            grid.appendChild(field);
        });
        body.appendChild(grid); const summary = document.createElement("p"); summary.className = "drink-summary"; summary.textContent = drinkLabel(drink); body.appendChild(summary);
        body.appendChild(button(preparingAhead ? "FÜR SPÄTER VORBEREITEN" : "SERVIEREN", () => preparingAhead ? prepareAhead(id, Object.assign({}, drink)) : serveDrink(id, Object.assign({}, drink), false), "station-primary"));
    }
    function prepareAhead(id, recipe) {
        const exact = exactDrink(recipe, Content.characters[id].preferredDrink);
        Store.update((save) => {
            save.drinks.preparedOrders = save.drinks.preparedOrders.filter((order) => order.guestId !== id);
            save.drinks.preparedOrders.push({ guestId: id, recipe, exact, shift: save.shift.number });
            if (exact) save.characters[id].relationship += 1;
        });
        message("GETRÄNKELABOR", "Vorbereitung abgeschlossen", { id: `prepared.${id}`, de: `${drinkLabel(recipe)} steht für ${Content.characters[id].name} bereit. ${exact ? "Du hast den Geschmack richtig erinnert." : "Ob die Mischung passt, erfährst du erst an der Theke."}`, levels: ["Das Getränk ist vorbereitet.", "Getränk wartet.", "The Getränk is ready for later.", `The drink is waiting for ${Content.characters[id].name}.`] }, [{ label: "ZURÜCK IN DIE BAR", run: closeStation, className: "primary" }]);
        closeStation(); syncChrome();
    }
    function openDrinkLab() {
        openStation("GETRÄNKELABOR // VOR DER BESTELLUNG", "Was möchtest du vorbereiten?", (body) => {
            const intro = document.createElement("p"); intro.className = "station-instruction"; intro.textContent = "Wähle einen bekannten oder erwarteten Gast. Gute Erinnerung öffnet Vertrauen; falsche Sicherheit öffnet meistens nur eine neue Rechnung."; body.appendChild(intro);
            const grid = document.createElement("div"); grid.className = "prep-guest-grid";
            Object.values(Content.characters).forEach((guest) => {
                const memory = state().characters[guest.id], card = document.createElement("article");
                card.innerHTML = `<span>${escapeHtml(guest.sceneType === "regular" ? "STAMMGAST" : memory.met ? "BEKANNT" : "ERWARTET")}</span><h3>${escapeHtml(guest.name)}</h3><p>${escapeHtml(guest.role)}</p><small>${memory.lastDrink ? `LETZTE MISCHUNG: ${escapeHtml(drinkLabel(memory.lastDrink))}` : "NOCH KEINE BESTELLUNG GESPEICHERT"}</small>`;
                card.appendChild(button("GETRÄNK VORBEREITEN", () => openDrinkStation(guest.id, true))); grid.appendChild(card);
            }); body.appendChild(grid);
            body.appendChild(button("ANOMALE KLEINMISCHUNG ÖFFNEN", openAlchemy));
        });
    }
    function serveDrink(id, recipe, recalled, fromPrepared) {
        const guest = Content.characters[id], exact = exactDrink(recipe, guest.preferredDrink), acceptable = exact || Object.keys(guest.acceptableDrink || {}).every((key) => recipe[key] === guest.acceptableDrink[key]), first = state().characters[id].visits === 0;
        Store.update((save) => {
            const memory = save.characters[id]; memory.visits += 1; memory.lastDrink = Object.assign({}, recipe); memory.preferenceKnown = memory.preferenceKnown || exact; memory.relationship += exact ? 2 : acceptable ? 1 : -1;
            if (recalled && id === "frau_nebel") memory.memoryAcknowledged = true;
            save.drinks.servedOrders.push({ guestId: id, shift: save.shift.number, recipe: Object.assign({}, recipe), exact, recalled, servedAt: save.shift.time });
            if (fromPrepared) save.drinks.preparedOrders = save.drinks.preparedOrders.filter((order) => order.guestId !== id);
            save.shift.customerIndex += 1; save.shift.activeScene = id === "frau_nebel" && first ? "case_offer" : "between_customers";
            if (id === "frau_nebel" && first) save.worldFlags.caseClipping = true;
        });
        closeStation(); addNotebook("people", { id: `person-${id}`, label: guest.name, text: `${guest.role}. Letztes Getränk: ${drinkLabel(recipe)}.` });
        const response = recalled ? "Sie haben sich erinnert. Das ist in dieser Stadt seltener als guter Kaffee." : exact ? "Genau richtig. Es ist beruhigend, wenn wenigstens eine Sache keine Nebenwirkung hat." : acceptable ? "Warm und nicht süß. Das reicht für eine Nacht, die schon kompliziert genug ist." : "Das war nicht ganz meine Bestellung. Beim nächsten Mal fragen Sie lieber nach.";
        const after = guest.afterDrink ? guest.afterDrink.de : id === "frau_nebel" && first ? "Nun zu Jonas in Wohnung 4B: Sein Schatten kommt später nach Hause als er." : "Die Stadt wirkt heute aufmerksam.";
        const line = { id: `drink.${id}.${state().shift.number}`, de: `${response} ${after}`, levels: [guest.afterDrink ? guest.afterDrink.levels[0] : response, guest.afterDrink ? guest.afterDrink.levels[1] : "Getränk serviert.", guest.afterDrink ? guest.afterDrink.levels[2] : `${response} Die Stadt seems attentive.`, guest.afterDrink ? guest.afterDrink.levels[3] : `${response} The city seems attentive.`] };
        const actions = [];
        if (id === "frau_nebel" && first) actions.push({ label: "AKTE 01 ANNEHMEN", run: beginCase, className: "primary" }, { label: "ERST DIE FALLTAFEL PRÜFEN", run: showCaseBoard }, { label: "AUFTRAG NOTIEREN · NÄCHSTEN GAST BEGRÜSSEN", run: openCounter });
        else if (id === "herr_voss" && state().investigations.case02.status === "unopened") actions.push({ label: "AUFZUG-AKTE ANNEHMEN", run: acceptElevatorCase, className: "primary" }, { label: "NÄCHSTEN GAST BEGRÜSSEN", run: openCounter });
        else if (id === "emil_krauss") actions.push({ label: "ICH KENNE DAS GEFÜHL", run: () => continueConversation(id, "empathy"), className: "primary" }, { label: "WER IST DENN VERANTWORTLICH?", run: () => continueConversation(id, "direct") }, { label: "NÄCHSTEN GAST BEGRÜSSEN", run: openCounter });
        else if (id === "rudi" && (exact || recalled)) actions.push({ label: "NACH DEN ROHREN FRAGEN", run: () => continueConversation(id, "pipes"), className: "primary" }, { label: "NÄCHSTEN GAST BEGRÜSSEN", run: openCounter });
        else actions.push({ label: "NÄCHSTEN GAST BEGRÜSSEN", run: openCounter, className: "primary" });
        if (!acceptable) actions.unshift({ label: "GETRÄNK NEU MACHEN", run: () => openDrinkStation(id, false) });
        message("GAST", guest.name, line, actions); syncChrome();
    }
    function continueConversation(id, choice) {
        const lines = {
            empathy: { id: "emil.reply.empathy", de: "Dann verstehen Sie das Amt bereits. Vielleicht ist Verantwortung nur eine Akte, die jemand freiwillig behält.", levels: ["Emil sagt: Verantwortung bedeutet, eine Akte zu behalten.", "Verantwortung bleibt bei jemandem.", "Maybe Verantwortung is a file someone chooses to keep.", "Then you already understand the office. Perhaps responsibility is simply a file someone voluntarily keeps."] },
            direct: { id: "emil.reply.direct", de: "Offiziell? Referat Neun. Praktisch? Die Person, die als Letzte noch den Namen des Antragstellers kennt.", levels: ["Offiziell ist Abteilung neun verantwortlich. Praktisch ist es die letzte Person, die den Namen kennt.", "Abteilung neun. Oder letzte Person mit Erinnerung.", "Officially Referat Neun. In practice, the last Person who remembers the name.", "Officially? Department Nine. In practice? The last person who still remembers the applicant's name."] },
            pipes: { id: "rudi.reply.pipes", de: "Sie sagen meinen Namen nur, wenn niemand Wasser benutzt. Gestern haben sie nach Ihnen gefragt. Ich habe gesagt, Sie seien beschäftigt.", levels: ["Die Rohre sprechen, wenn kein Wasser läuft. Sie haben nach dir gefragt.", "Rohre sprechen. Sie kennen dich.", "The Rohre speak when no water runs. Yesterday they asked about you.", "They only say my name when no one is using the water. Yesterday they asked about you. I said you were busy."] }
        };
        Store.update((save) => { save.characters[id].relationship += 1; }); addNotebook("people", { id: `${id}-${choice}`, label: Content.characters[id].name, text: lines[choice].de });
        message("GESPRÄCH", Content.characters[id].name, lines[choice], [{ label: "NÄCHSTEN GAST BEGRÜSSEN", run: openCounter, className: "primary" }]); closeStation(); syncChrome();
    }

    function showRadio() {
        openStation("ROTER KANAL // EMPFANG", "Radio R-08", (body) => {
            const currentIndex = Math.max(0, Content.radio.findIndex((signal) => signal.frequency === state().radio.frequency));
            const dial = document.createElement("div"); dial.className = "radio-dial"; dial.innerHTML = `<span>MANUELLE FREQUENZWAHL</span><strong>${escapeHtml(Content.radio[currentIndex].frequency)} MHz</strong><small>${escapeHtml(Content.radio[currentIndex].category)}</small>`;
            dial.prepend(button("FREQUENZ ZURÜCK", () => tuneRadio(Content.radio[(currentIndex - 1 + Content.radio.length) % Content.radio.length]))); dial.appendChild(button("FREQUENZ VOR", () => tuneRadio(Content.radio[(currentIndex + 1) % Content.radio.length]))); body.appendChild(dial);
            const nav = document.createElement("div"); nav.className = "frequency-list";
            Content.radio.forEach((signal) => { const locked = signal.requiresEvidence && !state().investigations.case01.evidence.includes(signal.requiresEvidence); const item = button(locked ? `${signal.frequency} // RAUSCHEN` : `${signal.frequency} // ${signal.category}`, () => tuneRadio(signal), state().radio.frequency === signal.frequency ? "selected" : ""); item.disabled = Boolean(locked); nav.appendChild(item); });
            body.appendChild(nav);
            const selected = Content.radio.find((signal) => signal.frequency === state().radio.frequency && (!signal.requiresEvidence || state().investigations.case01.evidence.includes(signal.requiresEvidence))) || Content.radio[0];
            const panel = document.createElement("section"); panel.className = `station-transmission${selected.corrupted ? " corrupted" : ""}`; panel.innerHTML = `<span>${escapeHtml(selected.frequency)} MHz // ${escapeHtml(selected.category)}</span><h3>${escapeHtml(selected.title)}</h3>`; panel.appendChild(makeLine(selected.line));
            if (selected.corrupted) { const warning = document.createElement("p"); warning.className = "signal-warning"; warning.textContent = state().radio.tuneCount % 2 ? "Das Signal benutzt deinen Namen, obwohl du ihn nie gesendet hast." : "Im Rauschen klirrt ein Glas in genau dem Rhythmus deiner Klicks."; panel.appendChild(warning); }
            panel.appendChild(button("SENDUNG PROTOKOLLIEREN", () => { addNotebook("notes", { id: selected.id, label: `RADIO ${selected.frequency}`, text: selected.line.de }); tuneRadio(selected); })); body.appendChild(panel);
        });
    }
    function tuneRadio(signal) { Store.update((save) => { save.radio.frequency = signal.frequency; save.radio.tuneCount += 1; if (!save.radio.discovered.includes(signal.id)) save.radio.discovered.push(signal.id); }); showRadio(); }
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

    function showInvestigationDesk() {
        openStation("ERMITTLUNGSTISCH // AKTENAUFNAHME", "Dokumente, Fälle und Außendienst", (body) => {
            const intro = document.createElement("p"); intro.className = "station-instruction"; intro.textContent = "Hier wird aus einer Geschichte ein untersuchbarer Fall. Bereite zuerst die Dokumente vor; danach kannst du Orte, Aussagen und Beweise im Außendienst prüfen."; body.appendChild(intro);
            const grid = document.createElement("div"); grid.className = "investigation-cards";
            const cases = [
                { id: "case01", code: "AKTE 01", title: "Die verlorene Stunde", client: "Frau Nebel", field: true, description: "Jonas verliert jede Nacht acht Minuten. Sein Schatten führt offenbar ein eigenes Protokoll." },
                { id: "case02", code: "AKTE 02", title: "Der Aufzug der Ausreden", client: "Herr Voß", field: false, description: "Ein Aufzug besitzt keine Zahlen. Seine Tasten heißen später, morgen und wenn ich bereit bin." }
            ];
            cases.forEach((meta) => {
                const record = state().investigations[meta.id], card = document.createElement("article"); card.innerHTML = `<span>${meta.code} // ${escapeHtml(record.status.toUpperCase())}</span><h3>${escapeHtml(meta.title)}</h3><p>${escapeHtml(meta.description)}</p><dl><dt>Auftraggeber</dt><dd>${escapeHtml(meta.client)}</dd><dt>Dokumente</dt><dd>${record.documents.length ? escapeHtml(record.documents.join(" · ")) : "Nicht vorbereitet"}</dd></dl>`;
                if (record.status === "unopened") card.appendChild(button(meta.id === "case01" ? "AKTE ANNEHMEN" : "AUFTRAG NOCH NICHT ERHALTEN", meta.id === "case01" ? beginCase : () => {}, meta.id === "case01" ? "" : "muted"));
                if (record.status === "open" && !record.documents.length) card.appendChild(button("DOKUMENTE VORBEREITEN", () => prepareDocuments(meta.id), "station-primary"));
                if (record.status === "open" && record.documents.length && meta.field) card.appendChild(button("AUSSENDIENST BEGINNEN", resumeCase, "station-primary"));
                if (record.status === "open" && record.documents.length && !meta.field) card.appendChild(button("VORERMITTLUNG LESEN", () => showElevatorBrief(), "station-primary"));
                if (record.status === "resolved") card.appendChild(button("ABSCHLUSS AUF DER FALLTAFEL", showCaseBoard));
                grid.appendChild(card);
            }); body.appendChild(grid);
        });
    }
    function prepareDocuments(caseId) {
        Store.update((save) => { save.investigations[caseId].documents = caseId === "case01" ? ["Aufnahmeformular", "Ortsliste", "Beweisbeutel"] : ["Auftragserklärung", "Gebäudeplan", "Haftungsausschluss"]; });
        addNotebook("cases", { id: `${caseId}-documents`, label: `${caseId.toUpperCase()} // DOKUMENTE`, text: state().investigations[caseId].documents.join(" · ") }); showInvestigationDesk();
    }
    function acceptElevatorCase() { Store.update((save) => { save.investigations.case02.status = "open"; save.shift.activeScene = "case02_documents"; }); addNotebook("cases", { id: "case02-intake", label: "AKTE 02 // AUFZUG", text: "Auftrag von Herr Voß angenommen. Außendienst folgt nach der Dokumentenvorbereitung." }); showInvestigationDesk(); syncChrome(); }
    function showElevatorBrief() {
        openStation("AKTE 02 // VORERMITTLUNG", "Der Aufzug der Ausreden", (body) => {
            body.appendChild(makeLine({ id: "case02.brief", de: "Der Gebäudeplan endet im sechsten Stock. Der Aufzug protokolliert jedoch Fahrten nach später, morgen und wenn ich bereit bin. Der Außendienst wird in der nächsten Ausbaustufe geöffnet.", levels: ["Der Plan hat sechs Stockwerke. Der Aufzug fährt zu Ausreden.", "Sechs Stockwerke. Aufzug fährt zu Wörtern.", "The plan ends at floor six, but der Aufzug travels to excuses.", "The building plan ends at the sixth floor, but the elevator records journeys to excuses. Fieldwork opens in the next expansion."] }));
            body.appendChild(button("AUFNAHME IM NOTIZBUCH SICHERN", () => addNotebook("cases", { id: "case02-brief", label: "AKTE 02 // VORERMITTLUNG", text: "Gebäudeplan: 6 Stockwerke. Aufzugziele: später · morgen · wenn ich bereit bin." })));
        });
    }

    function beginCase() { Store.update((save) => { save.investigations.case01.status = "open"; save.shift.activeScene = "case_documents"; }); closeStation(); showInvestigationDesk(); }
    function pauseCase() { els.caseFile.hidden = true; els.barHub.hidden = false; message("DIE BAR", "Zwischen den Wegen", { id: "case.pause", de: "Die Akte bleibt offen. Der Regen hat Geduld; das Radio leider auch.", levels: ["Der Fall bleibt offen.", "Fall offen.", "Die Akte stays open.", "The case remains open."] }, [{ label: "FALLTAFEL ÖFFNEN", run: showCaseBoard, className: "primary" }]); window.scrollTo({ top: 0, behavior: state().settings.reducedMotion ? "auto" : "smooth" }); }
    function resumeCase() { if (!state().investigations.case01.documents.length) { showInvestigationDesk(); return; } Store.update((save) => { save.shift.activeScene = "case_active"; }); els.barHub.hidden = true; els.caseFile.hidden = false; travel(state().shift.currentLocation || "bar"); window.scrollTo({ top: 0, behavior: state().settings.reducedMotion ? "auto" : "smooth" }); }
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
        if (save.shift.activeScene === "case_active" || save.shift.activeScene === "case_documents") message("DIE BAR", "Offene Akte", { id: "restore.case", de: "Die offene Akte liegt neben der Kasse. Nichts darin hat sich während deiner Abwesenheit beruhigt.", levels: ["Der Fall ist noch offen.", "Fall offen.", "The Akte is still open.", "The case is still open."] }, [{ label: "ERMITTLUNGSBEREICH ÖFFNEN", run: showInvestigationDesk, className: "primary" }]);
        else message("DIE BAR", `Nachtschicht ${save.shift.number}`, save.investigations.case01.status === "resolved" ? { id: "restore.done", de: "Die Akte ist geschlossen. Die Bar nicht. Eine bekannte Tasse wartet auf ihre nächste Bestellung.", levels: ["Der Fall ist fertig. Die Bar ist offen.", "Fall fertig. Bar offen.", "Die Akte is closed. Die Bar is open.", "The case is closed. The bar remains open."] } : Content.introLine, [{ label: "DIE TÜR ÖFFNEN", run: openCounter, className: "primary" }]);
    }

    document.querySelectorAll("[data-bar-action]").forEach((item) => item.addEventListener("click", () => ({ counter: openCounter, radio: showRadio, alchemy: openDrinkLab, lost: showLost, door: streetEvent, caseboard: showCaseBoard, investigation: showInvestigationDesk })[item.dataset.barAction]?.()));
    document.querySelectorAll("[data-location]").forEach((item) => item.addEventListener("click", () => travel(item.dataset.location)));
    els.notebookTabs.addEventListener("click", (event) => { const item = event.target.closest("[data-notebook-tab]"); if (item) { activeTab = item.dataset.notebookTab; renderNotebook(); } });
    $("returnToBar").addEventListener("click", pauseCase); $("closeStation").addEventListener("click", closeStation); $("openNotebook").addEventListener("click", () => { renderNotebook(); els.notebookDialog.showModal(); }); $("openSettings").addEventListener("click", () => els.settingsDialog.showModal()); $("closeShift").addEventListener("click", closeShift); $("nextShift").addEventListener("click", nextShift);
    els.lensToggle.addEventListener("click", () => setLanguageLens(!state().settings.languageLens)); $("closeLanguageLens").addEventListener("click", () => setLanguageLens(false));
    document.addEventListener("click", (event) => {
        if (!state().settings.languageLens || event.target.closest("#languageLensPanel") || event.target.closest("#toggleLanguageLens")) return;
        const target = event.target.closest("button, a, p, span, small, h1, h2, h3, dt, dd, label, legend"); if (!target || !target.textContent.trim()) return;
        event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation(); showLanguageLens(target.textContent);
    }, true);
    els.assistance.addEventListener("change", applySettings); els.motion.addEventListener("change", applySettings); els.mute.addEventListener("change", applySettings);
    $("resetSave").addEventListener("click", () => { if (window.confirm("Den lokalen Spielstand der Letzten Laterne wirklich löschen?")) { Store.reset(); window.location.reload(); } });
    Store.subscribe(syncChrome); restore();
}());
