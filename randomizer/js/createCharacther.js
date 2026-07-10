function checkGroup(){
    group = []
    document.querySelectorAll('.group-item__input').forEach(el=>{
        if(el.value.trim() != '' && !group.includes(el.value.trim())){
            group.push(el.value.trim())
        }
    })
    if(document.querySelector(`label[for="group"] .select`).innerHTML != ''){
        document.querySelector(`label[for="group"] .select`).innerHTML = ''
    }
    group.forEach(element => {
        document.querySelector(`label[for="group"] .select`).innerHTML += `<div class="option">${element}</div>`;
    });

    document.querySelectorAll(`label[for="group"] .option`).forEach(el=>el.addEventListener('click',()=>{
        document.querySelector('#group').value = el.innerHTML
    }))
}

document.querySelector('#group').addEventListener('focus',()=>{
    document.querySelector(`label[for="group"] .select`).classList.add('active')
})
document.querySelector('#group').addEventListener('blur',()=>{
    setTimeout(() => {
        document.querySelector(`label[for="group"] .select`).classList.remove('active')
    }, 100);
})
document.querySelector('#group').addEventListener('click',()=>{
    checkGroup()
    document.querySelector(`label[for="group"] .select`).classList.add('active')
})

async function createCharacter(){
    if(document.querySelector('#race').value == ''){
        alert('Заполните расу')
        return
    }
    if(document.querySelector('#archetype').value == ''){
        alert('Заполните архетип')
        return
    }
    if(document.querySelector('#group').value == ''){
        alert('Выберите группу')
        return
    }

    document.querySelector('body').innerHTML += document.querySelector('#character-container').innerHTML
    getCharacterPosition()
    nameRandom = await loadName(document.querySelector('#race').value)    
    document.querySelectorAll('.group-item').forEach(el=>{
        if(el.querySelector('.group-item__input').value.trim() == document.querySelector('#group').value.trim()){
            el.querySelector('.group-item__list').innerHTML += `
                <div class="group-item__list-char" data-numberChar="${document.querySelectorAll('.character').length - 1}">
                    <input value="${nameRandom.name}" oninput="editName(this)">
                    <div class="item-list__char-status">
                        <svg onclick="setStatus(this)" xmlns="http://www.w3.org/2000/svg" fill="#000000" width="16px" height="16px" viewBox="0 0 56 56">
                            <path d="M 10.4922 26.8750 L 25.3984 26.8750 C 26.5234 26.8750 27.1563 26.2656 27.1563 25.2344 C 27.1563 24.2032 26.5234 23.6172 25.3984 23.6172 L 12.8828 23.6172 L 12.8828 23.5234 L 26.0078 7.7032 C 26.7578 6.8125 26.9453 6.2734 26.9453 5.5703 C 26.9453 4.2813 26.0547 3.4844 24.5078 3.4844 L 9.9297 3.4844 C 8.8047 3.4844 8.1719 4.0703 8.1719 5.1016 C 8.1719 6.1563 8.8047 6.7422 9.9297 6.7422 L 22.4219 6.7422 L 22.4219 6.8359 L 8.9922 23.0547 C 8.4531 23.6875 8.3125 24.1563 8.3125 24.8359 C 8.3125 26.0547 9.1797 26.8750 10.4922 26.8750 Z M 34.3047 39.4844 L 46.1172 39.4844 C 47.2188 39.4844 47.8281 38.9219 47.8281 37.8906 C 47.8281 36.9297 47.2188 36.3437 46.1172 36.3437 L 36.5078 36.3437 L 36.5078 36.25 L 46.5390 24.1563 C 47.3359 23.1953 47.5937 22.6563 47.5937 22 C 47.5937 20.7344 46.75 19.9610 45.25 19.9610 L 33.7422 19.9610 C 32.6641 19.9610 32.0312 20.5469 32.0312 21.5313 C 32.0312 22.5391 32.6641 23.1016 33.7422 23.1016 L 43.3281 23.1016 L 43.3281 23.1953 L 33.0156 35.6641 C 32.4063 36.3906 32.1953 36.8594 32.1953 37.5391 C 32.1953 38.6875 33.0156 39.4844 34.3047 39.4844 Z M 17.3828 52.5156 L 26.8516 52.5156 C 27.8594 52.5156 28.4453 51.9532 28.4453 51.0391 C 28.4453 50.1016 27.8594 49.5859 26.8516 49.5859 L 19.4453 49.5859 L 19.4453 49.4922 L 27.2266 40.0234 C 27.9766 39.1094 28.2109 38.5469 28.2109 37.8672 C 28.2109 36.7422 27.4375 36.1094 26.1719 36.1094 L 16.7969 36.1094 C 15.7890 36.1094 15.2266 36.6484 15.2266 37.5625 C 15.2266 38.5 15.7890 39.0391 16.7969 39.0391 L 24.3203 39.0391 L 24.3203 39.1094 L 16.1641 48.9531 C 15.6016 49.6563 15.4141 50.0547 15.4141 50.7110 C 15.4141 51.7656 16.1875 52.5156 17.3828 52.5156 Z"/>
                        </svg>
                        <svg onclick="setStatus(this)" xmlns="http://www.w3.org/2000/svg" width="16px" height="16px" viewBox="0 0 24 24">
                            <rect width="24" height="24" fill="none" stroke="#000000" stroke-width="0" opacity="0.01"/>
                            <path d="M17.5,13.5h-4v4h-3v-4h-4v-3h4v-4h3v4h4ZM12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2Z" transform="translate(0 0)"/>
                        </svg>
                    </div>
                </div>
            `
            if(el.querySelector('.group-item__button').innerHTML == 'Показать'){
                el.querySelector('.group-item__button').click()
            }
        }
    })
    document.querySelectorAll('.character')[document.querySelectorAll('.character').length - 1].dataset.numberChar = document.querySelectorAll('.character').length - 1
    document.querySelectorAll('.character')[document.querySelectorAll('.character').length - 1].querySelector('.character-fio input').value = nameRandom.name
}

async function editCharacterName(el){
    nameRandom = await loadName(document.querySelector('#race').value)
    el.closest('.character-block').querySelector('input').value = nameRandom.name
    document.querySelector(`[data-numberChar="${el.closest('.character').dataset.numberChar}"]`).querySelector('input').value = nameRandom.name
}

function editName(el){
    el.value
    if(el.closest('.character') != undefined){
        document.querySelector(`[data-numberChar="${el.closest('.character').dataset.numberChar}"]`).querySelector('input').value = el.value
    }else{
        document.querySelector(`[data-number-char="${el.closest('.group-item__list-char').dataset.numberchar}"]`).querySelector('.character-fio input').value = el.value
    }
}