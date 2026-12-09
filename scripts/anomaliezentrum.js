(function () {
    "use strict";

    const STORAGE_KEY = "attian-lantern-environment-demo-v1";
    const patrons = [
        {
            id: "mara", name: "Mara Crow", role: "Night courier", tone: "new patron",
            order: "Coffee. Hot, a little milk, no sugar. I still have three deliveries tonight, and two of the addresses officially do not exist.",
            preference: { base: "coffee", spirit: "none", finish: "milk" },
            after: "That is exactly right. An accurate drink is comforting when your map keeps editing itself.",
            conversation: "One parcel is addressed to this bar—tomorrow morning. I have decided not to ask how it arrived yesterday."
        },
        {
            id: "rudi", name: "Rudi", role: "Caretaker · regular", tone: "regular",
            order: "The usual. Cold beer, slice of lemon. And do not ask about the third basement. The building only has two.",
            preference: { base: "beer", spirit: "none", finish: "lemon" },
            after: "You remembered. Good. Then I can tell you the pipes have started using my full name.",
            conversation: "They only speak when no water is running. Last night they asked whether you were still taking cases."
        },
        {
            id: "voss", name: "Mr. Voss", role: "Insurance assessor", tone: "potential client",
            order: "Gin and tonic. Ice, lemon. I need a clear head for an elevator that takes people to the floor of their greatest excuse.",
            preference: { base: "tonic", spirit: "gin", finish: "lemon" },
            after: "Good. The elevator is in the municipal building. Its buttons do not have numbers. They say later, tomorrow, and when I am ready.",
            conversation: "I need someone who can enter without pressing a button. If you accept, I will leave the building plan on your desk.",
            caseId: "elevator"
        },
        {
            id: "elis", name: "Elis Ward", role: "First-time visitor", tone: "quiet stranger",
            order: "Just soda water with bitters. Something that looks like a drink but keeps its secrets.",
            preference: { base: "soda", spirit: "none", finish: "bitters" },
            after: "Close enough to honesty. Better than most places manage.",
            conversation: "I came here because my reflection has stopped entering rooms before I do. Tonight it waited outside."
        }
    ];
    const radioChannels = [
        { frequency: "88.4", label: "Weather", text: "Light rain until midnight. Visibility below fifty meters. The fog is asked to remain on the pavement." },
        { frequency: "91.3", label: "Night voices", text: "Tonight: things people leave in bars—gloves, names, and occasionally the reason they came." },
        { frequency: "95.5", label: "City news", text: "Tram line three is running normally. The municipal office asks residents not to take its forms personally." },
        { frequency: "98.6", label: "Official report", text: "No unusual incidents in Nebelgasse. This statement has been corrected three times and begged once." },
        { frequency: "101.2", label: "Corrupted", text: "—can you hear— the lantern knows your name —do not answer— table seven has been empty for years—", corrupted: true },
        { frequency: "103.9", label: "Night jazz", text: "Up next: a song for everyone who only intended to stay for one drink." }
    ];
    const drinkOptions = {
        base: ["coffee", "tea", "tonic", "soda", "cola", "ginger ale", "beer", "red wine"],
        spirit: ["none", "gin", "rum", "vodka", "whisky"],
        finish: ["plain", "ice", "milk", "lemon", "cherry", "cinnamon", "bitters"]
    };
    const caseDefinitions = {
        rain: { title: "The Rain That Remembers Names", client: "The bar itself", summary: "Rain writes familiar names on the middle window. One belongs to someone who has never visited.", available: true },
        elevator: { title: "The Elevator of Excuses", client: "Mr. Voss", summary: "An elevator without numbered floors stops at later, tomorrow, and when I am ready.", available: false }
    };

    const $ = (id) => document.getElementById(id);
    const els = {
        stage: $("roomStage"), silhouette: $("patronSilhouette"), status: $("roomStatus"), time: $("roomTime"),
        panel: $("scenePanel"), kicker: $("sceneKicker"), title: $("sceneTitle"), body: $("sceneBody"), template: $("dialogueTemplate")
    };
    const defaultState = () => ({ patronIndex: 0, activePatron: null, prepared: null, selectedDrink: { base: "coffee", spirit: "none", finish: "plain" }, radioIndex: 0, acceptedCases: ["rain"], preparedCases: [], visits: {}, nightEvents: [] });
    let state = loadState();

    function loadState() {
        try { return Object.assign(defaultState(), JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}); }
        catch (error) { return defaultState(); }
    }
    function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) { /* Session-only fallback. */ } }
    function action(label, run, className) {
        const button = document.createElement("button"); button.type = "button"; button.textContent = label;
        if (className) button.className = className; button.addEventListener("click", run); return button;
    }
    function openPanel(kicker, title) {
        els.kicker.textContent = kicker; els.title.textContent = title; els.body.textContent = ""; els.panel.hidden = false;
        els.panel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "end" });
    }
    function closePanel() { els.panel.hidden = true; }
    function setStatus(text, time) { els.status.textContent = text; if (time) els.time.textContent = time; }
    function dialogue(name, role, text, actions) {
        const node = els.template.content.firstElementChild.cloneNode(true);
        node.querySelector(".demo-speaker span").textContent = role;
        node.querySelector(".demo-speaker strong").textContent = name;
        node.querySelector(".demo-speaker small").textContent = state.visits[state.activePatron] > 1 ? `VISIT ${state.visits[state.activePatron]}` : "FIRST IMPRESSION";
        node.querySelector(":scope > p").textContent = text;
        const tray = node.querySelector(".demo-dialogue-actions");
        actions.forEach((item) => tray.appendChild(action(item.label, item.run, item.primary ? "primary" : "")));
        els.body.appendChild(node);
    }

    function openCounter() {
        const patron = patrons[state.patronIndex % patrons.length];
        state.activePatron = patron.id; state.visits[patron.id] = (state.visits[patron.id] || 0) + 1; saveState();
        els.silhouette.classList.add("visible"); setStatus(`${patron.name} is waiting at the counter.`, "21:19");
        openPanel("FRONT COUNTER // PATRON", patron.name);
        const options = [];
        if (state.prepared) options.push({ label: "Serve the prepared drink", run: () => serveDrink(state.prepared, true), primary: true });
        options.push({ label: "Prepare the order", run: () => openMixer(false), primary: !state.prepared });
        options.push({ label: "Ask why they came", run: () => revealConversation(patron) });
        dialogue(patron.name, `${patron.role} · ${patron.tone}`, patron.order, options);
    }
    function revealConversation(patron) {
        openPanel("FRONT COUNTER // CONVERSATION", patron.name);
        dialogue(patron.name, patron.role, patron.conversation, [
            ...(patron.caseId ? [{ label: "Accept the job", run: () => acceptCase(patron.caseId), primary: true }] : []),
            { label: "Prepare their drink", run: () => openMixer(false), primary: !patron.caseId },
            { label: "End the conversation", run: nextPatron }
        ]);
    }
    function nextPatron() {
        state.patronIndex = (state.patronIndex + 1) % patrons.length; state.activePatron = null; saveState();
        els.silhouette.classList.remove("visible"); closePanel(); setStatus("The stool is empty again. Someone else is walking through the rain.", "21:34");
    }

    function openMixer(forLater) {
        const patron = patrons.find((item) => item.id === state.activePatron);
        openPanel(forLater ? "COCKTAIL SHELF // PREPARATION" : "COCKTAIL SHELF // ORDER", forLater ? "Prepare something in advance" : `Drink for ${patron ? patron.name : "the next patron"}`);
        const layout = document.createElement("div"); layout.className = "demo-mixer";
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = forLater ? "A prepared drink remains behind the counter. If the next patron likes it, they will notice that you were paying attention." : "Choose one item from each shelf. Nothing explodes in this prototype, but the radio may still judge you."; layout.appendChild(intro);
        Object.entries(drinkOptions).forEach(([category, options]) => {
            const field = document.createElement("fieldset"); field.innerHTML = `<legend>${category}</legend>`;
            options.forEach((option) => field.appendChild(action(option, () => { state.selectedDrink[category] = option; saveState(); openMixer(forLater); }, state.selectedDrink[category] === option ? "selected" : "")));
            layout.appendChild(field);
        });
        const summary = document.createElement("p"); summary.className = "demo-drink-summary"; summary.textContent = `${state.selectedDrink.base} · ${state.selectedDrink.spirit} · ${state.selectedDrink.finish}`; layout.appendChild(summary);
        layout.appendChild(action(forLater ? "Leave it ready" : "Serve drink", () => forLater ? prepareDrink() : serveDrink(Object.assign({}, state.selectedDrink), false), "primary"));
        els.body.appendChild(layout);
    }
    function prepareDrink() {
        state.prepared = Object.assign({}, state.selectedDrink); saveState(); closePanel(); setStatus(`A ${state.prepared.base} drink is waiting below the counter.`, "21:16");
    }
    function drinkMatches(recipe, preference) { return recipe && Object.keys(preference).every((key) => recipe[key] === preference[key]); }
    function serveDrink(recipe, prepared) {
        const patron = patrons.find((item) => item.id === state.activePatron) || patrons[state.patronIndex % patrons.length];
        const correct = drinkMatches(recipe, patron.preference); state.prepared = null; saveState();
        openPanel("FRONT COUNTER // SERVED", patron.name);
        const reaction = correct ? patron.after : prepared ? "They study the prepared glass. It is not what they would have ordered, but the gesture has bought you a little patience." : "They take one careful sip. The order is wrong, but the night is young enough to forgive one mistake.";
        dialogue(patron.name, correct ? "trust increased" : "patient, for now", reaction, [
            { label: "Continue the conversation", run: () => revealConversation(patron), primary: true },
            { label: "Try another drink", run: () => openMixer(false) },
            { label: "Welcome the next patron", run: nextPatron }
        ]);
    }

    function openRadio() {
        const channel = radioChannels[state.radioIndex]; setStatus(`Radio tuned to ${channel.frequency} MHz.`, "22:02");
        openPanel("OLD RADIO // MANUAL TUNING", "Radio R-08");
        const radio = document.createElement("div"); radio.className = `demo-radio${channel.corrupted ? " corrupted" : ""}`;
        radio.innerHTML = `<div class="demo-radio-display"><span>${channel.label}</span><strong>${channel.frequency}</strong><small>MHz</small></div><p>${channel.text}</p>`;
        const controls = document.createElement("div"); controls.className = "demo-radio-controls";
        controls.appendChild(action("Previous frequency", () => tuneRadio(-1)));
        controls.appendChild(action("Save transmission", () => saveTransmission(channel), "primary"));
        controls.appendChild(action("Next frequency", () => tuneRadio(1)));
        radio.appendChild(controls); els.body.appendChild(radio);
    }
    function tuneRadio(direction) { state.radioIndex = (state.radioIndex + direction + radioChannels.length) % radioChannels.length; saveState(); openRadio(); }
    function saveTransmission(channel) { if (!state.nightEvents.includes(channel.frequency)) state.nightEvents.push(channel.frequency); saveState(); setStatus(`${channel.frequency} MHz added to the night log.`); }

    function openDesk() {
        openPanel("CASE DESK // NIGHT FILES", "Private investigations");
        const intro = document.createElement("p"); intro.className = "demo-panel-copy"; intro.textContent = "Rumors become cases here. Prepare the file before leaving the safety of the bar."; els.body.appendChild(intro);
        const grid = document.createElement("div"); grid.className = "demo-case-grid";
        Object.entries(caseDefinitions).forEach(([id, definition]) => {
            const available = definition.available || state.acceptedCases.includes(id), prepared = state.preparedCases.includes(id);
            const card = document.createElement("article"); card.className = available ? "" : "locked";
            card.innerHTML = `<span>${available ? prepared ? "READY FOR FIELDWORK" : "OPEN FILE" : "NO CLIENT STATEMENT"}</span><h3>${definition.title}</h3><p>${definition.summary}</p><small>Client: ${definition.client}</small>`;
            if (available && !prepared) card.appendChild(action("Prepare documents", () => prepareCase(id), "primary"));
            if (available && prepared) card.appendChild(action("Go to the scene", () => openFieldScene(id), "primary"));
            if (!available) card.appendChild(action("Wait for the client", () => {}));
            grid.appendChild(card);
        }); els.body.appendChild(grid);
    }
    function acceptCase(id) { if (!state.acceptedCases.includes(id)) state.acceptedCases.push(id); saveState(); els.silhouette.classList.remove("visible"); openDesk(); setStatus("A new client file is waiting on the investigation desk.", "22:18"); }
    function prepareCase(id) { if (!state.preparedCases.includes(id)) state.preparedCases.push(id); saveState(); openDesk(); setStatus("Forms, map and evidence envelopes prepared.", "22:26"); }
    function openFieldScene(id) {
        const definition = caseDefinitions[id]; openPanel("FIELDWORK // PLACEHOLDER", definition.title);
        const scene = document.createElement("article"); scene.className = "demo-field-scene"; scene.innerHTML = `<span>THE BAR DOOR CLOSES BEHIND YOU</span><h3>${definition.title}</h3><p>${id === "rain" ? "The middle window is dry from the outside. A name appears in the condensation one letter at a time." : "The elevator waits with its doors open. The lowest button reads: just five more minutes."}</p>`; scene.appendChild(action("Return to the bar", () => { closePanel(); setStatus("Back inside. The lamps are still warm.", "23:04"); }, "primary")); els.body.appendChild(scene);
    }

    document.querySelectorAll("[data-room-action]").forEach((button) => button.addEventListener("click", () => ({ radio: openRadio, counter: openCounter, mix: () => openMixer(true), desk: openDesk })[button.dataset.roomAction]()));
    $("closeScene").addEventListener("click", closePanel);
    $("resetDemo").addEventListener("click", () => {
        if (!window.confirm("Reset this prototype night?")) return;
        state = defaultState(); saveState(); els.silhouette.classList.remove("visible"); closePanel(); setStatus("The room is quiet. Click an object to begin.", "21:13");
    });
}());
