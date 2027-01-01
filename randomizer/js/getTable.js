let race = []
let archetype = []
let skills = []
let specifications = []
let weaponDamage = new Map()
let groupTemplates = []
let armorStats = new Map()

const raceProfiles = {
    "Человек": {
        characteristics: { "Сила": 3, "Ловкость": 3, "Интеллект": 3, "Выносливость": 3, "Харизма": 3, "Мудрость": 3 },
        skills: {},
        additionalSkillExperience: 4,
        baseHealth: 5,
        healthMultiplier: 5
    },
    "Гном": {
        characteristics: { "Сила": 4, "Ловкость": 2, "Интеллект": 2, "Выносливость": 4, "Харизма": 3, "Мудрость": 3 },
        skills: {},
        additionalSkillExperience: 0,
        baseHealth: 4,
        healthMultiplier: 6
    },
    "Эльф": {
        characteristics: { "Сила": 2, "Ловкость": 4, "Интеллект": 3, "Выносливость": 2, "Харизма": 3, "Мудрость": 4 },
        skills: { "Выживание": 2, "Дальний бой": 1, "Магия": 1 },
        additionalSkillExperience: 0,
        baseHealth: 8,
        healthMultiplier: 4
    },
    "Орк": {
        characteristics: { "Сила": 4, "Ловкость": 3, "Интеллект": 1, "Выносливость": 4, "Харизма": 3, "Мудрость": 1 },
        skills: { "Ближний бой": 2, "Дальний бой": 2, "Медицина": 1 },
        additionalSkillExperience: 0,
        baseHealth: 10,
        healthMultiplier: 6
    },
    "Фелин": {
        characteristics: { "Сила": 2, "Ловкость": 4, "Интеллект": 3, "Выносливость": 3, "Харизма": 3, "Мудрость": 4 },
        skills: { "Навыки вора": 1, "Акробатика": 1, "Красноречие": 1 },
        additionalSkillExperience: 0,
        baseHealth: 5,
        healthMultiplier: 5
    },
    "Полуорк": {
        characteristics: { "Сила": 3, "Ловкость": 3, "Интеллект": 3, "Выносливость": 3, "Харизма": 3, "Мудрость": 3 },
        skills: {},
        additionalSkillExperience: 2,
        characteristicBonusExperience: { "Сила": 2, "Выносливость": 2 },
        baseHealth: 7,
        healthMultiplier: 6
    }
}

const archetypeHealthMultipliers = {
    "Обыватель": 1,
    "Бандит": 0.9,
    "Солдат": 1.3,
    "Рыцарь": 1.4,
    "Лучник": 1.2,
    "Вор/Плут": 0.8,
    "Маг": 0.9,
    "Варвар": 1.5,
    "Ассасин": 0.9,
    "Охотник": 1.2,
    "Щитоносец": 1.4,
    "Алхимик": 1,
    "Проповедник": 1,
    "Лекарь": 1.1,
    "Военный лекарь": 1.1,
    "Аферист": 0.8,
    "Шарлатан": 1,
    "Шулер": 0.8
}

function normalizeLabel(value) {
    return String(value)
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-zа-я0-9]+/gi, "")
        .replace(/интелект/g, "интеллект")
        .replace(/акробатка/g, "акробатика")
        .replace(/медецина/g, "медицина")
        .replace(/алхмия/g, "алхимия")
        .replace(/кросноречие/g, "красноречие")
}

function parseRange(value) {
    const numbers = String(value).match(/-?\d+/g)?.map(Number) ?? []
    return numbers.length > 1 ? [Math.min(...numbers), Math.max(...numbers)] : [0, 0]
}

function parseEquipment(value) {
    return String(value)
        .split(";")
        .map(item => item.trim())
        .filter(Boolean)
}

function findNamedItems(value, options) {
    const normalized = normalizeLabel(value)
    return options.filter(option => normalized.includes(normalizeLabel(option)))
}

function randomInteger(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

function setupSearchableSelect(inputId) {
    const input = document.querySelector(`#${inputId}`)
    const select = document.querySelector(`label[for="${inputId}"] .select`)

    if (input.dataset.searchEnabled === "true") {
        if (document.activeElement === input) {
            input.dispatchEvent(new Event("search-options-changed"))
        }
        return
    }

    input.dataset.searchEnabled = "true"
    input.autocomplete = "off"

    const options = () => [...select.querySelectorAll(".option")]
    const visibleOptions = () => options().filter(option => option.hidden === false)
    const clearHighlight = () => options().forEach(option => option.classList.remove("highlighted"))
    const openAll = () => {
        document.querySelectorAll(".randomizer .select.active").forEach(openSelect => {
            if (openSelect !== select) openSelect.classList.remove("active")
        })
        select.classList.add("active")
        options().forEach(option => {
            option.hidden = false
        })
        select.querySelector(".select-empty")?.remove()
        clearHighlight()
        visibleOptions()[0]?.classList.add("highlighted")
    }
    const filter = () => {
        document.querySelectorAll(".randomizer .select.active").forEach(openSelect => {
            if (openSelect !== select) openSelect.classList.remove("active")
        })
        const query = normalizeLabel(input.value)
        select.classList.add("active")
        options().forEach(option => {
            option.hidden = query !== "" && !normalizeLabel(option.textContent).includes(query)
        })
        clearHighlight()

        const first = visibleOptions()[0]
        if (first) first.classList.add("highlighted")
        select.querySelector(".select-empty")?.remove()
        if (!visibleOptions().length) {
            const empty = document.createElement("div")
            empty.className = "select-empty"
            empty.textContent = "Ничего не найдено"
            select.append(empty)
        }
    }

    select.addEventListener("click", event => {
        const option = event.target.closest(".option")
        if (!option) return
        event.preventDefault()
        event.stopPropagation()
        input.value = option.textContent.trim()
        select.classList.remove("active")
    })
    input.addEventListener("focus", () => {
        openAll()
        input.select()
    })
    input.addEventListener("input", filter)
    input.addEventListener("search-options-changed", filter)
    input.addEventListener("click", openAll)
    input.addEventListener("blur", () => {
        setTimeout(() => select.classList.remove("active"), 100)
    })
    input.addEventListener("keydown", event => {
        const items = visibleOptions()
        if (!items.length || (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Enter")) return

        event.preventDefault()
        let index = items.findIndex(item => item.classList.contains("highlighted"))
        if (event.key === "Enter") {
            if (index >= 0) {
                input.value = items[index].textContent.trim()
                select.classList.remove("active")
                input.blur()
            }
            return
        }

        index += event.key === "ArrowDown" ? 1 : -1
        if (index < 0) index = items.length - 1
        if (index >= items.length) index = 0
        clearHighlight()
        items[index].classList.add("highlighted")
        const top = items[index].offsetTop
        select.style.setProperty("--highlighted-top", `${top}px`)
    })
}

function setupChoiceSelect(buttonId) {
    const button = document.querySelector(`#${buttonId}`)
    const select = document.querySelector(`label[for="${buttonId}"] .select`)
    const closeOthers = () => document.querySelectorAll(".randomizer .select.active").forEach(openSelect => {
        if (openSelect !== select) openSelect.classList.remove("active")
    })

    button.addEventListener("click", () => {
        closeOthers()
        select.querySelectorAll(".option").forEach(option => {
            option.hidden = false
            option.classList.toggle("highlighted", option.textContent.trim() === button.textContent.trim())
        })
        select.classList.toggle("active")
    })
    select.addEventListener("click", event => {
        const option = event.target.closest(".option")
        if (!option) return
        event.preventDefault()
        event.stopPropagation()
        button.textContent = option.textContent.trim()
        select.classList.remove("active")
    })
    document.addEventListener("click", event => {
        if (!event.target.closest(`label[for="${buttonId}"]`)) select.classList.remove("active")
    })
}

async function loadWeaponDamage() {
    const sheetId = "16JpvzSBNoKw6zHBpNtcGkFeyVQGXdKcWJNUVyY9GZLM"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent("Оружие")}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`таблица оружия недоступна (${res.status})`)
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    const columns = [[0, 1, 2, "melee"], [6, 7, 8, "mixed"], [12, 13, 14, "ranged"]]

    for (const row of json.table.rows) {
        for (const [nameIndex, oneHandIndex, twoHandIndex, category] of columns) {
            const name = row.c[nameIndex]?.v
            if (!name || String(name).includes("-")) continue
            const oneHand = row.c[oneHandIndex]?.v
            const twoHand = row.c[twoHandIndex]?.v
            const damage = String(oneHand && oneHand !== "-" ? oneHand : twoHand ?? "")
                .replace(/\s/g, "")
            if (!damage || /^-+$/.test(damage)) continue
            const key = normalizeLabel(name)
            if (!weaponDamage.has(key) || category === "ranged" && /лук|арбале|праща|дротик|духовая|копьё/.test(String(name).toLowerCase())) {
                weaponDamage.set(key, damage)
            }
        }
    }
}

async function loadGroupTemplates() {
    const sheetId = "1tndWT-e-PqrS2zJ3u7D9EB9zYpL3_q-8Y3SkwjSUF8I"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent("Группы")}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`таблица групп недоступна (${res.status})`)
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    groupTemplates = json.table.rows.map(row => ({
        name: row.c[0]?.v ?? "",
        description: row.c[1]?.v ?? "",
        count: Number(row.c[2]?.v) || 0,
        composition: parseComposition(row.c[3]?.v ?? ""),
        category: row.c[4]?.v ?? "",
        danger: row.c[5]?.v ?? "",
        races: parseEquipment(row.c[6]?.v ?? "").map(value => value === "Любая" ? value : value.trim()),
        tactics: row.c[7]?.v ?? ""
    })).filter(template => template.name && template.composition.length)

    const select = document.querySelector("#group-template")
    select.replaceChildren(...groupTemplates.map(template => {
        const option = document.createElement("option")
        option.value = template.name
        option.textContent = `${template.name} — ${template.danger}`
        return option
    }))
    select.addEventListener("change", showSelectedGroupTemplate)
    showSelectedGroupTemplate()
}

async function loadArmorStats() {
    const sheetId = "16JpvzSBNoKw6zHBpNtcGkFeyVQGXdKcWJNUVyY9GZLM"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent("Броня")}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`таблица брони недоступна (${res.status})`)
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    armorStats = new Map(json.table.rows.map(row => [
        normalizeLabel(row.c[0]?.v ?? ""),
        {
            type: row.c[1]?.v ?? "",
            armor: Number(row.c[2]?.v) || 0,
            evasion: Number(row.c[3]?.v) || 0
        }
    ]).filter(([name]) => name))
}

function showSelectedGroupTemplate() {
    const template = groupTemplates.find(item => item.name === document.querySelector("#group-template").value)
    const details = document.querySelector("#group-template-details")
    if (!template) {
        details.textContent = "Шаблон не выбран"
        return
    }
    const composition = template.composition.map(item => `${item.archetype} ×${item.count}`).join(", ")
    details.textContent = `${template.description} Состав: ${composition}. Тактика: ${template.tactics}`
}

function parseComposition(value) {
    return String(value)
        .split(";")
        .map(item => {
            const [archetypeName, count] = item.split(":").map(part => part.trim())
            return { archetype: archetypeName, count: Number(count) || 0 }
        })
        .filter(item => item.archetype && item.count > 0)
}

async function loadRaces(){
    const sheetId = "1tndWT-e-PqrS2zJ3u7D9EB9zYpL3_q-8Y3SkwjSUF8I"
    const sheetName = "Технический"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${sheetName}`
    const res = await fetch(url)
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    const rows = json.table.rows
    const result = rows.map(r =>{
        if (!r.c[0]) return null
        const raw = r.c[0].v
        const [name, id] = raw.split(":")
        return {
            name,
            id: Number(id)
        }
    }).filter(Boolean)
    race = result
    race.forEach(element =>{
        document.querySelector(`label[for="race"] .select`).innerHTML += `<div class="option" data-id="${element.id}">${element.name}</div>`;
    });
    setupChoiceSelect("race")
}

async function loadArchetype(){
    const sheetId = "1tndWT-e-PqrS2zJ3u7D9EB9zYpL3_q-8Y3SkwjSUF8I"
    const sheetName = "Характеристики"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${sheetName}`
    const res = await fetch(url)
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    const rows = json.table.rows
    archetype = rows.slice(1).map(row => ({
        name: row.c[0]?.v ?? "",
        description: row.c[1]?.v ?? "",
        primaryCharacteristics: row.c[2]?.v ?? "",
        primarySkills: row.c[3]?.v ?? "",
        characteristicExperienceRange: parseRange(row.c[4]?.v ?? ""),
        skillExperienceRange: parseRange(row.c[5]?.v ?? ""),
        healthRange: parseRange(row.c[6]?.v ?? ""),
        weapons: parseEquipment(row.c[7]?.v ?? ""),
        armor: parseEquipment(row.c[8]?.v ?? "")
    })).filter(item => item.name)

    archetype.forEach(element => {
        document.querySelector(`label[for="archetype"] .select`).innerHTML += `<div class="option">${element.name}</div>`;
    });
    setupSearchableSelect("archetype")
}

async function loadSkills(){
    const sheetId = "1tndWT-e-PqrS2zJ3u7D9EB9zYpL3_q-8Y3SkwjSUF8I"
    const sheetName = "Технический"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${sheetName}`
    const res = await fetch(url)
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    const rows = json.table.rows
    const result = rows.map(r => {
        if (!r.c[1] || !r.c[1].v) return null
        const name = r.c[1].v
        return { name }
    }).filter(Boolean)
    skills = result
    skills.forEach(el=>{
        document.querySelector('.character-skills').innerHTML += `
        <label class="character-skills__item" data-name="${el.name}">
            ${el.name}
            <div class="character-skills__item-block">
                <input type="checkbox">
                <input class="skills-item__block-input">
                <div>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18.7185 1V4.72122H15.2792C14.191 4.72122 12.9895 5.2524 11.9846 6.26762C10.9797 7.28284 9.88774 8.78892 8.15404 11.2657C6.41252 13.7536 5.4427 15.257 4.8379 15.9326C4.2331 16.6082 4.33038 16.5503 3.45014 16.5503H0.0416H0V19.5075H0.0416H3.45014C4.7717 19.5075 6.10094 18.9551 7.04044 17.9057C7.97994 16.8562 8.86668 15.4024 10.5753 12.9615C12.2917 10.5095 13.3829 9.05832 14.0855 8.34848C14.7881 7.63866 14.8183 7.67848 15.2792 7.67848H18.7186V11.5614L24 6.28146L18.7185 1ZM0 4.7212V7.67846H0.0416H3.45014C4.33038 7.67846 4.2331 7.61896 4.8379 8.29456C5.22702 8.72924 5.86804 9.65108 6.6677 10.8129C6.77608 10.6574 6.82716 10.5824 6.94186 10.4185C7.37746 9.79626 7.77312 9.2348 8.13862 8.72274C8.26582 8.54454 8.37238 8.40396 8.4929 8.23756C7.95248 7.45678 7.5024 6.83754 7.04044 6.3215C6.10094 5.27202 4.7717 4.7212 3.45014 4.7212H0.04158H0ZM18.7185 12.7505V16.5502H15.2792C14.8183 16.5502 14.7881 16.5885 14.0855 15.8787C13.6207 15.4092 12.9626 14.5768 12.0893 13.3835C11.9837 13.5333 11.8982 13.6519 11.7874 13.8102C11.176 14.6836 10.7544 15.3138 10.3119 15.9665C10.9398 16.798 11.4743 17.444 11.9846 17.9595C12.9894 18.9748 14.191 19.5075 15.2792 19.5075H18.7185V23.3119L24 18.032L18.7185 12.7505Z" fill="black"/>
                    </svg>
                </div>
            </div>
        </label>`
    })
}


async function loadSpecifications(){
    const sheetId = "1tndWT-e-PqrS2zJ3u7D9EB9zYpL3_q-8Y3SkwjSUF8I"
    const sheetName = "Технический"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${sheetName}`
    const res = await fetch(url)
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    const rows = json.table.rows
    const result = rows.map(r => {
        if (!r.c[2] || !r.c[2].v) return null
        const name = r.c[2].v
        return { name }
    }).filter(Boolean)
    specifications = result
    specifications.forEach(el=>{
        document.querySelector('.character-specifications').innerHTML += `
        <label class="character-specifications__item" data-name="${el.name}">
            ${el.name}
            <div class="character-specifications__item-block">
                <input type="checkbox">
                <input class="specifications-item__block-input">
                <div>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18.7185 1V4.72122H15.2792C14.191 4.72122 12.9895 5.2524 11.9846 6.26762C10.9797 7.28284 9.88774 8.78892 8.15404 11.2657C6.41252 13.7536 5.4427 15.257 4.8379 15.9326C4.2331 16.6082 4.33038 16.5503 3.45014 16.5503H0.0416H0V19.5075H0.0416H3.45014C4.7717 19.5075 6.10094 18.9551 7.04044 17.9057C7.97994 16.8562 8.86668 15.4024 10.5753 12.9615C12.2917 10.5095 13.3829 9.05832 14.0855 8.34848C14.7881 7.63866 14.8183 7.67848 15.2792 7.67848H18.7186V11.5614L24 6.28146L18.7185 1ZM0 4.7212V7.67846H0.0416H3.45014C4.33038 7.67846 4.2331 7.61896 4.8379 8.29456C5.22702 8.72924 5.86804 9.65108 6.6677 10.8129C6.77608 10.6574 6.82716 10.5824 6.94186 10.4185C7.37746 9.79626 7.77312 9.2348 8.13862 8.72274C8.26582 8.54454 8.37238 8.40396 8.4929 8.23756C7.95248 7.45678 7.5024 6.83754 7.04044 6.3215C6.10094 5.27202 4.7717 4.7212 3.45014 4.7212H0.04158H0ZM18.7185 12.7505V16.5502H15.2792C14.8183 16.5502 14.7881 16.5885 14.0855 15.8787C13.6207 15.4092 12.9626 14.5768 12.0893 13.3835C11.9837 13.5333 11.8982 13.6519 11.7874 13.8102C11.176 14.6836 10.7544 15.3138 10.3119 15.9665C10.9398 16.798 11.4743 17.444 11.9846 17.9595C12.9894 18.9748 14.191 19.5075 15.2792 19.5075H18.7185V23.3119L24 18.032L18.7185 12.7505Z" fill="black"/>
                    </svg>
                </div>
            </div>
        </label>`
    })
}

async function loadName(race){
    const sheetId = "1tndWT-e-PqrS2zJ3u7D9EB9zYpL3_q-8Y3SkwjSUF8I"
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(race)}`
    const res = await fetch(url)
    if (!res.ok) {
        throw new Error(`таблица имён недоступна (${res.status})`);
    }
    const text = await res.text()
    const json = JSON.parse(text.substring(47, text.length - 2))
    const rows = json.table.rows
    const result = rows.map(r => {
        if (!r.c[0] || !r.c[0].v) return null
        const name = r.c[0].v
        return { name }
    }).filter(Boolean)
    if (result.length === 0) {
        throw new Error(`в таблице нет имён для расы «${race}»`);
    }
    const randomValue = result[Math.floor(Math.random() * result.length)];
    return randomValue
}

const randomizerDataReady = Promise.all([
    loadRaces(),
    loadArchetype(),
    loadSkills(),
    loadSpecifications(),
    loadWeaponDamage(),
    loadGroupTemplates(),
    loadArmorStats()
])
