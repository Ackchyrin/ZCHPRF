const CHARACTER_SPELL_CLIPBOARD_PREFIX = 'ZCHPRF_CHARACTER_SPELL_V1:'

function setManaMagic(){
    document.querySelector('.mid-third__mana').innerHTML = ''  
    for (let index = 0; index < document.querySelectorAll('.special-mana__container svg').length; index++){
        if(document.querySelectorAll('.special-mana__container svg')[index].classList.contains('active')){
            document.querySelector('.mid-third__mana').innerHTML += '<svg class="active" onclick="manaPaintMagic(this)" width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="12.5,1 24,9 19,23 6,23 1,9" stroke="black" stroke-width="2" fill="none"/></svg>'
        }else{
            document.querySelector('.mid-third__mana').innerHTML += '<svg onclick="manaPaintMagic(this)" width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="12.5,1 24,9 19,23 6,23 1,9" stroke="black" stroke-width="2" fill="none"/></svg>'
        }
    }
    colManaMagic()
}

document.querySelector('.mid-third__tech-information input').addEventListener('input',()=>{
    if(document.querySelector('.mid-third__tech-information input').value == ''){
        document.querySelector('.mid-third__tech-information input').classList.remove('active')
    }else{
        document.querySelector('.mid-third__tech-information input').classList.add('active')
    }
})

function manaPaintMagic(element){
    const svgs = document.querySelectorAll('.mid-third__mana svg')
    let paint = true
    let lastActive = null
    svgs.forEach(svg =>{
        if (svg.classList.contains('active')){
            lastActive = svg
        }
    })
    let isLastActive = (element === lastActive)
    let isFirst = (element === svgs[0])
    if(isFirst && !svgs[1]?.classList.contains('active')){
        element.classList.toggle('active')
        return
    }
    svgs.forEach(svg =>{
        if(paint){
            svg.classList.add('active')
        }else{
            svg.classList.remove('active')
        }
        if(svg === element){
            paint = false
        }
    })
    if(isLastActive){
        element.classList.remove('active')
    }
    document.querySelectorAll('.special-mana__container svg')[Array.from(svgs).indexOf(element)]?.dispatchEvent(new Event('click', { bubbles: true }))
    colManaMagic()
}

function colManaMagic(){
    i = 0;
    document.querySelectorAll('.mid-third__mana svg').forEach(element => {
        if(element.classList.contains('active')){
            i++;
        }
    });
    document.querySelector('.mid-third__tech-information span').innerText =  i+'/'+document.querySelectorAll('.mid-third__mana svg').length
}

function addSpell(){
    document.querySelector('.mid-third').insertAdjacentHTML('beforeend',`
        <div class="mid-third__spell">
            <div class="mid-third__spell-short">
                <div class="spell-short__title"></div>
                <div class="spell-short__cost"></div>
                <div class="spell-short__range"></div>
                <div class="spell-short__time"></div>
                <div class="spell-short__duration"></div>
            </div>
            <div class="mid-third__spell-long">
                <label class="spell-long__title">
                    Название
                    <input>
                </label>
                <label class="spell-long__school">
                    Школа заклинания
                    <input>
                    <select>
                        <option>Стихийная</option>
                        <option>Витральная</option>
                        <option>Иллюзорная</option>
                        <option>Колдовская</option>
                        <option>Рунная</option>
                        <option>Уникальная</option>
                    </select>
                </label>
                <label class="spell-long__cost">
                    Стоимость
                    <input class="short" placeholder="Мин" class="number-only">
                    <input class="short" placeholder="Макс" class="number-only">
                </label>
                <label class="spell-long__time">
                    Время накладывания
                    <input placeholder="">
                </label>
                <label class="spell-long__duration">
                    Длительность
                    <input placeholder="">
                </label>
                <label class="spell-long__range">
                    Дистанция
                    <input placeholder="">
                </label>
                <label class="spell-long__description">
                    Описание
                    <textarea></textarea>
                    <div></div>
                </label>
                <div class="spell-long__delete">
                    Удалить
                    <div class="long-delete__progress-bar"></div>
                </div>
            </div>
            <div class="spell-system">
                <div class="spell-system__favourites">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                </div>
                <div class="spell-system__change">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="4 16 12 8 20 16"></polyline>
                    </svg>
                </div>
            </div>
        </div>
    `
    )
    let element = document.querySelectorAll('.mid-third__spell')[document.querySelectorAll('.mid-third__spell').length - 1]
    addFavourites(element)
    addChange(element)
    addOption(element)
    deleteSpell(element)
    document.querySelectorAll('.mid-third__tech-information span')[1].innerHTML = document.querySelectorAll('.mid-third__spell').length
    addHintsSpell()
    element.querySelectorAll('input').forEach(el=>el.addEventListener('input',()=>{
        specialJournalSpell()
    }))
}

function addFavourites(x){
    x.querySelector('.spell-system__favourites').addEventListener('click',()=>{
        x.querySelector('.spell-system__favourites').classList.toggle('active')
        if(x.querySelector('.spell-system__favourites').classList.contains('active')){
            x.style.order = 1
        }else{
            x.style.order = 2
        }
        specialJournalSpell()
    })
}

function addChange(x){
    x.querySelector('.spell-system__change').addEventListener('click',()=>{
        x.querySelector('.spell-system__change').classList.toggle('active')
        let heightShort
        let isCollapsed = x.dataset.collapsed === "true"
        if(!isCollapsed){
            x.querySelector('.mid-third__spell-short').style.minHeight = '28px'
            x.querySelector('.mid-third__spell-long').style.marginTop = '10px'
            x.querySelector('.mid-third__spell-short').style.height = 'fit-content'
        }else{
            x.querySelector('.mid-third__spell-short').style.minHeight = '0'
            x.querySelector('.mid-third__spell-short').style.height = '0'
            x.querySelector('.mid-third__spell-long').style.marginTop = '0' 
        }
        if(x.querySelector('.mid-third__spell-short').clientHeight == 0){
            heightShort = 48
        }else{
            heightShort = x.querySelector('.mid-third__spell-short').clientHeight + 20
        }
        let startHeight = isCollapsed ? heightShort : x.scrollHeight
        let endHeight = isCollapsed ? x.scrollHeight : heightShort
        let startTime

        function animate(timestamp){
            if(!startTime) startTime = timestamp
            let progress = (timestamp - startTime) / 400
            if(progress > 1) progress = 1
            x.style.height = startHeight + (endHeight - startHeight) * progress + "px"
            if(progress < 1){
                requestAnimationFrame(animate)
            }else{
                x.dataset.collapsed = !isCollapsed
            }
        }
        requestAnimationFrame(animate)
        addDescription(x)
        specialJournalSpell()
    })
}

function addOption(x){
    x.querySelector('select').addEventListener('change',()=>{
        if(x.querySelector('select').value == 'Уникальная'){
            x.querySelector('.spell-long__school input').style.display = 'inline'
        }else{
            x.querySelector('.spell-long__school input').style.display = 'none'
        }
        specialJournalSpell()
    })
}

function addDescription(x){
    x.querySelector('.spell-short__title').textContent = x.querySelector('.spell-long__title input').value
    x.querySelector('.spell-short__cost').textContent = x.querySelector('.spell-long__cost input').value
    x.querySelector('.spell-short__range').textContent = x.querySelector('.spell-long__range input').value
    x.querySelector('.spell-short__time').textContent = x.querySelector('.spell-long__time input').value
    x.querySelector('.spell-short__duration').textContent = x.querySelector('.spell-long__duration input').value
    specialJournalSpell()
}

function deleteSpell(x){
    x.querySelector('.spell-long__delete').addEventListener('click',()=>{
        if(x.querySelector('.spell-long__delete').innerText == "Удалить"){            
            x.querySelector('.spell-long__delete').querySelector('.long-delete__progress-bar').style.display = 'block'
            setTimeout(() => {
                x.querySelector('.spell-long__delete').querySelector('.long-delete__progress-bar').style.width = '0'
            }, 100);
            setTimeout(() => {
                x.querySelector('.spell-long__delete').innerText = "Уверенны"
            }, 3200);
        }
        if(x.querySelector('.spell-long__delete').innerText == "Уверенны"){
            x.remove()
            document.querySelectorAll('.mid-third__tech-information span')[1].innerHTML = document.querySelectorAll('.mid-third__spell').length
        }
        specialJournalSpell()
    })
}

async function pasteSpellFromClipboard(){
    const status = document.querySelector('#magic-spell-transfer-status')
    status.hidden = false
    status.dataset.state = 'loading'
    status.textContent = 'Читаю данные из буфера обмена...'

    let clipboardText
    try{
        if(!navigator.clipboard || typeof navigator.clipboard.readText !== 'function'){
            throw new Error('Чтение буфера обмена недоступно.')
        }
        clipboardText = await navigator.clipboard.readText()
    }catch(error){
        clipboardText = window.prompt('Не удалось прочитать буфер автоматически. Вставьте сюда скопированное заклинание:', '')
        if(clipboardText === null){
            status.textContent = 'Вставка отменена.'
            status.dataset.state = ''
            return
        }
    }

    if(typeof clipboardText !== 'string' || !clipboardText.startsWith(CHARACTER_SPELL_CLIPBOARD_PREFIX)){
        status.textContent = 'В буфере нет карточки из генератора. Сначала нажмите «Копировать в основной лист» у заклинания.'
        status.dataset.state = 'error'
        return
    }

    let spell
    try{
        spell = JSON.parse(clipboardText.slice(CHARACTER_SPELL_CLIPBOARD_PREFIX.length))
    }catch(error){
        status.textContent = 'Данные заклинания повреждены. Скопируйте его из генератора ещё раз.'
        status.dataset.state = 'error'
        return
    }

    const textFields = ['name', 'aspect', 'manaCost', 'castTime', 'duration', 'distance', 'description']
    if(!spell || spell.type !== 'zchprf-character-spell' || spell.version !== 1 ||
        textFields.some(field => typeof spell[field] !== 'string') || !spell.name.trim()){
        status.textContent = 'Формат карточки не распознан. Скопируйте заклинание из каталога ещё раз.'
        status.dataset.state = 'error'
        return
    }

    addSpell()
    const spells = document.querySelectorAll('.mid-third__spell')
    const element = spells[spells.length - 1]
    element.querySelector('.spell-long__title input').value = spell.name
    const school = element.querySelector('.spell-long__school select')
    school.value = 'Уникальная'
    const manualSchool = element.querySelector('.spell-long__school input')
    manualSchool.value = spell.aspect
    manualSchool.style.display = 'inline'

    const costs = element.querySelectorAll('.spell-long__cost input')
    costs[0].value = spell.manaCost
    costs[1].value = spell.manaCost
    element.querySelector('.spell-long__time input').value = spell.castTime
    element.querySelector('.spell-long__duration input').value = spell.duration
    element.querySelector('.spell-long__range input').value = spell.distance
    element.querySelector('.spell-long__description textarea').value = spell.description

    const summaryFields = [
        ['.spell-short__title', spell.name],
        ['.spell-short__cost', spell.manaCost],
        ['.spell-short__range', spell.distance],
        ['.spell-short__time', spell.castTime],
        ['.spell-short__duration', spell.duration]
    ]
    summaryFields.forEach(([selector, value]) => {
        element.querySelector(selector).textContent = value
    })

    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    status.textContent = `«${spell.name}» вставлено в лист персонажа. Не забудьте сохранить файл.`
    status.dataset.state = 'success'
}
