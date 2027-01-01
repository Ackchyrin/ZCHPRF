let nextCharacterId = 0;

function checkGroup() {
    const select = document.querySelector('label[for="group"] .select');
    const names = [...document.querySelectorAll('.group-item__input')]
        .map(input => input.value.trim())
        .filter((name, index, all) => name && all.indexOf(name) === index);

    select.replaceChildren(...names.map(name => {
        const option = document.createElement('div');
        option.className = 'option';
        option.textContent = name;
        return option;
    }));
    if (groupSelect.dataset.choiceEnabled !== "true") {
        setupChoiceSelect("group");
        groupSelect.dataset.choiceEnabled = "true";
    }
}

const groupInput = document.querySelector('#group');
const groupSelect = document.querySelector('label[for="group"] .select');

checkGroup();

function allocateExperience(values, budget, primaryNames, primaryShare = 0.6) {
    const result = { ...values };
    const names = Object.keys(result);
    const canonicalPrimary = primaryNames.map(normalizeLabel);
    const primaryBudget = Math.ceil(budget * primaryShare);
    let spent = 0;
    let primarySpent = 0;

    while (spent < budget) {
        const remaining = budget - spent;
        const preferPrimary = primarySpent < primaryBudget;
        const candidates = names.filter(name => {
            const cost = result[name] + 1;
            const isPrimary = canonicalPrimary.includes(normalizeLabel(name));
            return result[name] < 10 && cost <= remaining && (!preferPrimary || isPrimary);
        });

        if (candidates.length === 0 && preferPrimary) {
            const fallbackCandidates = names.filter(name => result[name] < 10 && result[name] + 1 <= remaining);
            if (fallbackCandidates.length === 0) break;
            const name = fallbackCandidates[randomInteger(0, fallbackCandidates.length - 1)];
            const cost = result[name] + 1;
            result[name] += 1;
            spent += cost;
            continue;
        }
        if (candidates.length === 0) break;

        const name = candidates[randomInteger(0, candidates.length - 1)];
        const cost = result[name] + 1;
        const isPrimary = canonicalPrimary.includes(normalizeLabel(name));
        result[name] += 1;
        spent += cost;
        if (isPrimary) primarySpent += cost;
    }

    return result;
}

function generateCharacterValues(raceName, archetypeData) {
    const profile = raceProfiles[raceName];
    if (!profile) {
        throw new Error(`неизвестная раса «${raceName}»`);
    }

    const characteristicNames = specifications.map(item => item.name).filter(name => name !== "Удача");
    const skillNames = skills.map(item => item.name);
    const primaryCharacteristics = findNamedItems(archetypeData.primaryCharacteristics, characteristicNames);
    const primarySkills = findNamedItems(archetypeData.primarySkills, skillNames);
    const baseCharacteristics = Object.fromEntries(characteristicNames.map(name => [
        name,
        profile.characteristics[name] ?? 3
    ]));
    const baseSkills = Object.fromEntries(skillNames.map(name => [
        name,
        profile.skills[name] ?? 0
    ]));

    const characteristics = allocateExperience(baseCharacteristics, 10, primaryCharacteristics);
    const skillExperience = 11 + profile.additionalSkillExperience;
    const generatedSkills = allocateExperience(baseSkills, skillExperience, primarySkills);
    characteristics["Удача"] = randomInteger(1, 6);

    const archetypeMultiplier = archetypeHealthMultipliers[archetypeData.name] ?? 1;
    const health = Math.ceil(
        profile.baseHealth +
        profile.healthMultiplier * characteristics["Выносливость"] * archetypeMultiplier
    );
    const weapon = archetypeData.weapons[randomInteger(0, archetypeData.weapons.length - 1)];
    const armorChoices = archetypeData.armor.filter(name => !/щит|баклер/i.test(name))
    const armor = armorChoices[randomInteger(0, armorChoices.length - 1)] || "Без доспеха";
    const shield = isWeaponTwoHanded(weapon) ? null : getAvailableShield(archetypeData.armor);

    return {
        characteristics,
        skills: generatedSkills,
        primaryCharacteristics,
        primarySkills,
        description: archetypeData.description,
        health,
        mana: characteristics["Интеллект"] * 2 + Math.floor(characteristics["Мудрость"] / 2),
        weapon,
        armor,
        shield
    };
}

function getWeaponDie(weapon) {
    return weaponDamage.get(normalizeLabel(weapon)) ?? "1д4";
}

function getArmorValue(armor) {
    return armorStats.get(normalizeLabel(armor))?.armor ?? 0;
}

function getAvailableShield(armorNames) {
    const shields = armorNames.filter(name => /щит|баклер/i.test(name))
    return shields.length ? shields[randomInteger(0, shields.length - 1)] : null
}

function isWeaponTwoHanded(weapon) {
    const damage = getWeaponDie(weapon)
    return /двуруч|алебарда|глефа|пика|длинное копьё|большая дубина|секира|молот|палица|арбалет, тяжёлый|длинный лук/i.test(weapon) ||
        damage.startsWith("2д")
}

function getGeneratedWeaponType(weapon) {
    return /лук|арбале|праща|дротик|духовая/.test(weapon.toLowerCase()) ? "Дальний бой" : "Ближний бой";
}

function randomizeCombatValue(character, stat) {
    const archetypeData = archetype.find(item => item.name === character.dataset.archetype);
    const characteristics = Object.fromEntries(
        [...character.querySelectorAll(".character-specifications__item")].map(item => [
            item.dataset.name,
            Number(item.querySelector(".specifications-item__block-input").value) || 0
        ])
    );
    const skills = Object.fromEntries(
        [...character.querySelectorAll(".character-skills__item")].map(item => [
            item.dataset.name,
            Number(item.querySelector(".skills-item__block-input").value) || 0
        ])
    );

    if (stat === "damage") {
        if (archetypeData?.weapons.length) {
            character.dataset.weapon =
                archetypeData.weapons[randomInteger(0, archetypeData.weapons.length - 1)];
            character.querySelector('.character-damage input').title = character.dataset.weapon;
        }
        const weapon = character.dataset.weapon;
        const skill = skills[getGeneratedWeaponType(weapon)] ?? 0;
        const dice = getWeaponDie(weapon);
        character.querySelector('.character-damage input').value =
            skill ? `${dice}+${skill}` : dice;
        if (isWeaponTwoHanded(weapon)) character.dataset.shield = ""
    }
    if (stat === "armor") {
        if (archetypeData?.armor.length) {
            const bodyArmor = archetypeData.armor.filter(name => !/щит|баклер/i.test(name))
            character.dataset.armor =
                bodyArmor[randomInteger(0, bodyArmor.length - 1)] || "Без доспеха";
            character.dataset.shield = isWeaponTwoHanded(character.dataset.weapon)
                ? ""
                : getAvailableShield(archetypeData.armor) || "";
            character.querySelector('.character-armor input').title =
                [character.dataset.armor, character.dataset.shield].filter(Boolean).join(" + ");
        }
        character.querySelector('.character-armor input').value =
            getArmorValue(character.dataset.armor) + getArmorValue(character.dataset.shield);
    }
    if (stat === "avoidance") {
        character.querySelector('.character-avoidance input').value =
            randomInteger(0, 2) + (skills["Акробатика"] ?? 0);
    }
    if (stat === "initiative") {
        const roll = randomInteger(1, 20);
        const equipmentBonus = Number(character.dataset.equipmentInitiativeBonus) || 0;
        const input = character.querySelector('.character-initiative input');
        input.value = roll + equipmentBonus;
        input.title = `d20: ${roll} + бонус снаряжения: ${equipmentBonus}`;
    }
}

function fillGeneratedCharacter(character, generated) {
    character.dataset.weapon = generated.weapon;
    character.dataset.armor = generated.armor;
    character.dataset.shield = generated.shield || "";
    character.dataset.equipmentInitiativeBonus = 0;
    character.querySelector('.character-sdescription input').value = generated.description;
    character.querySelector('.character-damage input').title = generated.weapon;
    character.querySelector('.character-armor input').title =
        [generated.armor, generated.shield].filter(Boolean).join(" + ");
    character.querySelector('.character-health input').value = generated.health;
    character.querySelector('.character-healthy input').value = generated.health;
    character.querySelector('.character-mana input').value = generated.mana;
    character.querySelectorAll('.character-specifications__item').forEach(item => {
        const name = item.dataset.name;
        item.querySelector('input[type="checkbox"]').checked =
            generated.primaryCharacteristics.includes(name);
        item.querySelector('.specifications-item__block-input').value = generated.characteristics[name];
    });

    character.querySelectorAll('.character-skills__item').forEach(item => {
        const name = item.dataset.name;
        item.querySelector('input[type="checkbox"]').checked =
            generated.primarySkills.includes(name);
        item.querySelector('.skills-item__block-input').value = generated.skills[name];
    });

    randomizeCombatValue(character, "damage");
    randomizeCombatValue(character, "armor");
    randomizeCombatValue(character, "avoidance");
    randomizeCombatValue(character, "initiative");
}

function randomizeField(element, stat) {
    randomizeCombatValue(element.closest(".character"), stat);
}

async function createGroupCharacter(race, archetypeName, targetGroup) {
        const selectedArchetype = archetype.find(item => item.name === archetypeName)
        if (!selectedArchetype) throw new Error(`неизвестный архетип «${archetypeName}»`)
        const generatedName = await loadName(race)
        const generated = generateCharacterValues(race, selectedArchetype)
        const character = document.querySelector('#character-container .character').cloneNode(true)
        const id = String(nextCharacterId++)
        character.dataset.characterId = id
        character.dataset.race = race
        character.dataset.archetype = archetypeName
        character.querySelector('.character-fio input').value = generatedName.name
        fillGeneratedCharacter(character, generated)
        document.body.append(character)
        getCharacterPosition(character)

        const listItem = document.createElement('div')
        listItem.className = 'group-item__list-char'
        listItem.dataset.characterId = id
        listItem.innerHTML = createGroupCharacterMarkup()
        listItem.querySelector('input').value = generatedName.name
        listItem.addEventListener('click', event => {
            if (event.target.closest('.item-list__char-status')) return
            openCharacterCard(listItem)
        })
        targetGroup.querySelector('.group-item__list').append(listItem)
}

async function generateGroup() {
    try {
        await randomizerDataReady
    } catch (error) {
        alert(`Не удалось загрузить шаблоны групп: ${error.message}`)
        return
    }

    const template = groupTemplates.find(item =>
        item.name === document.querySelector("#group-template").value
    )
    if (!template) {
        alert("Выберите шаблон группы")
        return
    }

    addGroup()
    const allGroups = [...document.querySelectorAll(".group-item")]
    const targetGroup = allGroups[allGroups.length - 1]
    targetGroup.querySelector(".group-item__input").value = template.name
    const availableRaces = template.races.includes("Любая")
        ? race.map(item => item.name)
        : template.races.filter(name => race.some(item => item.name === name))
    if (!availableRaces.length) {
        alert(`У шаблона «${template.name}» нет доступных рас`)
        return
    }

    try {
        for (const part of template.composition) {
            for (let index = 0; index < part.count; index++) {
                const raceName = availableRaces[randomInteger(0, availableRaces.length - 1)]
                await createGroupCharacter(raceName, part.archetype, targetGroup)
            }
        }
        if (!targetGroup.querySelector(".group-item__list").classList.contains("active")) {
            targetGroup.querySelector(".group-item__button").click()
        }
        checkGroup()
        document.querySelector("#group").textContent = template.name
        targetGroup.dataset.description = template.description
        targetGroup.dataset.tactics = template.tactics
        targetGroup.title = `${template.description}\nТактика: ${template.tactics}`
    } catch (error) {
        alert(`Не удалось сгенерировать группу: ${error.message}`)
    }
}

async function createCharacter() {
    try {
        await randomizerDataReady;
    } catch (error) {
        alert(`Не удалось загрузить данные рандомайзера: ${error.message}`);
        return;
    }

    const race = document.querySelector('#race').textContent.trim();
    const archetypeName = document.querySelector('#archetype').value.trim();
    const groupName = groupInput.textContent.trim();
    const targetGroup = [...document.querySelectorAll('.group-item')]
        .find(item => item.querySelector('.group-item__input').value.trim() === groupName);
    const selectedArchetype = archetype.find(item => item.name === archetypeName);

    if (!race) {
        alert('Заполните расу');
        return;
    }
    if (!selectedArchetype) {
        alert('Заполните архетип');
        return;
    }
    if (!targetGroup) {
        alert('Выберите существующую группу');
        return;
    }

    try {
        const generatedName = await loadName(race);
        const generated = generateCharacterValues(race, selectedArchetype);
        const character = document.querySelector('#character-container .character').cloneNode(true);
        const id = String(nextCharacterId++);

        character.dataset.characterId = id;
        character.dataset.race = race;
        character.dataset.archetype = archetypeName;
        character.querySelector('.character-fio input').value = generatedName.name;
        fillGeneratedCharacter(character, generated);
        document.body.append(character);
        getCharacterPosition(character);

        const listItem = document.createElement('div');
        listItem.className = 'group-item__list-char';
        listItem.dataset.characterId = id;
        listItem.addEventListener('click', event => {
            if (event.target.closest('.item-list__char-status')) return;
            openCharacterCard(listItem);
        });
        listItem.innerHTML = `
            <input oninput="editName(this)">
            <div class="item-list__char-status">
                <svg onclick="setStatus(this)" data-status="healing" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" role="button" aria-label="Лечится" aria-pressed="false" title="Лечится">
                    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>
                    <path d="M12 7v10M7 12h10" fill="none" stroke="currentColor" stroke-width="2"/>
                </svg>
                <svg onclick="setStatus(this)" data-status="sleeping" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" role="button" aria-label="Спит" aria-pressed="false" title="Спит">
                    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>
                    <path d="M8 7h8l-8 10h8" fill="none" stroke="currentColor" stroke-width="2"/>
                </svg>
                <svg onclick="setStatus(this)" data-status="away" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" role="button" aria-label="Нет рядом: ушёл далеко" aria-pressed="false" title="Нет рядом: ушёл далеко">
                    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>
                    <path d="m8 8 8 8M16 8l-8 8" fill="none" stroke="currentColor" stroke-width="2"/>
                </svg>
            </div>`;
        listItem.querySelector('input').value = generatedName.name;
        targetGroup.querySelector('.group-item__list').append(listItem);

        if (!targetGroup.querySelector('.group-item__list').classList.contains('active')) {
            targetGroup.querySelector('.group-item__button').click();
        }
    } catch (error) {
        alert(`Не удалось создать персонажа: ${error.message}`);
    }
}

async function editCharacterName(element) {
    const character = element.closest('.character');
    try {
        const generatedName = await loadName(character.dataset.race);
        character.querySelector('.character-fio input').value = generatedName.name;
        syncCharacterName(character.dataset.characterId, generatedName.name);
    } catch (error) {
        alert(`Не удалось сгенерировать имя: ${error.message}`);
    }
}

function editName(element) {
    const character = element.closest('.character');
    const listItem = element.closest('.group-item__list-char');
    const id = character ? character.dataset.characterId : listItem.dataset.characterId;
    syncCharacterName(id, element.value, element);
}

function syncCharacterName(id, name, source) {
    const character = document.querySelector(`.character[data-character-id="${id}"]`);
    const listItem = document.querySelector(`.group-item__list-char[data-character-id="${id}"]`);
    const characterInput = character.querySelector('.character-fio input');
    const listInput = listItem.querySelector('input');

    if (characterInput !== source) characterInput.value = name;
    if (listInput !== source) listInput.value = name;
}
