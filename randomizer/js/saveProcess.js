function cleanFileName(value) {
    return value
        .trim()
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
        .replace(/\s+/g, " ")
        .slice(0, 80);
}

function collectCharacterState(character) {
    return {
        id: character.dataset.characterId,
        race: character.dataset.race,
        archetype: character.dataset.archetype,
        weapon: character.dataset.weapon,
        armor: character.dataset.armor,
        shield: character.dataset.shield,
        equipmentInitiativeBonus: character.dataset.equipmentInitiativeBonus,
        left: character.style.left,
        top: character.style.top,
        minimized: character.classList.contains("minimized"),
        hidden: character.hidden,
        inputs: [...character.querySelectorAll("input")].map(input => ({
            name: input.name || input.className,
            type: input.type,
            value: input.value,
            checked: input.checked
        })),
        sections: {
            skills: character.querySelector(".character-skills").classList.contains("collapsed"),
            specifications: character.querySelector(".character-specifications").classList.contains("collapsed")
        }
    };
}

function saveRandomizerProcess() {
    const titleInput = document.querySelector("#save-title");
    const title = cleanFileName(titleInput.value);
    if (!title) {
        alert("Введите название сохранения");
        titleInput.focus();
        return;
    }

    const groups = [...document.querySelectorAll(".group-item")].map(group => ({
        name: group.querySelector(".group-item__input").value,
        open: group.querySelector(".group-item__list").classList.contains("active"),
        description: group.dataset.description || null,
        tactics: group.dataset.tactics || null,
        characters: [...group.querySelectorAll(".group-item__list-char")].map(row => ({
            id: row.dataset.characterId,
            status: row.dataset.status || null
        }))
    }));
    const now = new Date();
    const date = [
        String(now.getDate()).padStart(2, "0"),
        String(now.getMonth() + 1).padStart(2, "0"),
        now.getFullYear()
    ].join(".");
    const process = {
        version: 1,
        title,
        savedAt: now.toISOString(),
        selectedRace: document.querySelector("#race").textContent.trim(),
        selectedArchetype: document.querySelector("#archetype").value,
        selectedGroup: document.querySelector("#group").textContent.trim(),
        groups,
        characters: [...document.querySelectorAll(".character[data-character-id]")].map(collectCharacterState)
    };
    const blob = new Blob([JSON.stringify(process, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title} ${date}.json`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    setTimeout(() => {
        link.remove();
        URL.revokeObjectURL(url);
    }, 1000);
}

function restoreCharacterFields(character, inputs) {
    const fields = [...character.querySelectorAll("input")];
    inputs.forEach((saved, index) => {
        const field = fields[index];
        if (!field) return;
        field.value = saved.value;
        field.checked = saved.checked;
    });
}

function createGroupFromState(groupState) {
    addGroup();
    const groups = [...document.querySelectorAll(".group-item")];
    const created = groups[groups.length - 1];
    created.querySelector(".group-item__input").value = groupState.name;
    created.dataset.description = groupState.description || "";
    created.dataset.tactics = groupState.tactics || "";
    if (groupState.description || groupState.tactics) {
        created.title = `${groupState.description || ""}${groupState.tactics ? `\nТактика: ${groupState.tactics}` : ""}`;
    }
    if (groupState.open) {
        created.querySelector(".group-item__button").click();
    }
    return created;
}

async function restoreCharacterState(characterState, groupById) {
    const character = document.querySelector("#character-container .character").cloneNode(true);
    character.dataset.characterId = characterState.id;
    character.dataset.race = characterState.race;
    character.dataset.archetype = characterState.archetype;
    character.dataset.weapon = characterState.weapon || "";
    character.dataset.armor = characterState.armor || "";
    character.dataset.shield = characterState.shield || "";
    character.dataset.equipmentInitiativeBonus = characterState.equipmentInitiativeBonus || "0";
    character.hidden = characterState.hidden;
    character.classList.toggle("minimized", characterState.minimized);
    character.querySelector(".character-minimize").textContent = characterState.minimized ? "+" : "−";
    character.querySelector(".character-minimize").title =
        characterState.minimized ? "Развернуть карточку" : "Свернуть карточку";
    restoreCharacterFields(character, characterState.inputs);
    character.querySelector(".character-skills").classList.toggle("collapsed", characterState.sections.skills);
    character.querySelector(".character-specifications").classList.toggle("collapsed", characterState.sections.specifications);
    document.body.append(character);
    getCharacterPosition(character);
    character.style.left = characterState.left || character.style.left;
    character.style.top = characterState.top || character.style.top;

    const groupState = groupById.get(characterState.id);
    if (groupState) {
        const listItem = document.createElement("div");
        listItem.className = "group-item__list-char";
        listItem.dataset.characterId = characterState.id;
        listItem.innerHTML = createGroupCharacterMarkup();
        listItem.querySelector("input").value =
            character.querySelector(".character-fio input").value;
        listItem.addEventListener("click", event => {
            if (event.target.closest(".item-list__char-status")) return;
            openCharacterCard(listItem);
        });
        if (characterState.hidden) listItem.classList.add("card-hidden");
        if (groupState.status) {
            const statusIcon = listItem.querySelector(`[data-status="${groupState.status}"]`);
            if (statusIcon) setStatus(statusIcon);
        }
        groupState.group.querySelector(".group-item__list").append(listItem);
    }
}

function createGroupCharacterMarkup() {
    return `
        <input oninput="editName(this)">
        <div class="item-list__char-status">
            <svg onclick="setStatus(this)" data-status="healing" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" role="button" aria-label="Лечится" aria-pressed="false" title="Лечится"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v10M7 12h10" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            <svg onclick="setStatus(this)" data-status="sleeping" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" role="button" aria-label="Спит" aria-pressed="false" title="Спит"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 7h8l-8 10h8" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            <svg onclick="setStatus(this)" data-status="away" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" role="button" aria-label="Нет рядом: ушёл далеко" aria-pressed="false" title="Нет рядом: ушёл далеко"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 8 8 8M16 8l-8 8" fill="none" stroke="currentColor" stroke-width="2"/></svg>
        </div>`;
}

async function loadRandomizerProcess(fileInput) {
    const file = fileInput.files[0];
    if (!file) return;
    try {
        const process = JSON.parse(await file.text());
        if (process.version !== 1 || !Array.isArray(process.groups) || !Array.isArray(process.characters)) {
            throw new Error("неподдерживаемый формат сохранения");
        }

        await randomizerDataReady;
        document.querySelectorAll(".character[data-character-id]").forEach(character => character.remove());
        document.querySelector(".group-overflow").replaceChildren();
        nextCharacterId = Math.max(-1, ...process.characters.map(character => Number(character.id))) + 1;

        const groupById = new Map();
        process.groups.forEach(groupState => {
            const group = createGroupFromState(groupState);
            groupState.characters.forEach(saved => {
                groupById.set(saved.id, { group, status: saved.status });
            });
        });
        for (const characterState of process.characters) {
            await restoreCharacterState(characterState, groupById);
        }

        document.querySelector("#save-title").value = process.title || "";
        document.querySelector("#race").textContent = process.selectedRace || "Человек";
        document.querySelector("#archetype").value = process.selectedArchetype || "Обыватель";
        document.querySelector("#group").textContent = process.selectedGroup || process.groups[0]?.name || "1";
        checkGroup();
        setTimeout(resolveCharacterPanelCollisions, 100);
    } catch (error) {
        alert(`Не удалось загрузить сохранение: ${error.message}`);
    } finally {
        fileInput.value = "";
    }
}
