let group = []

function addGroup(){
    document.querySelector('.group-overflow').innerHTML += `
    <div class="group-item">
        <input class="group-item__input" value="${document.querySelectorAll('.group-item').length + 1}">
        <div class="group-item__button" onclick="openHiddenList(this,${document.querySelectorAll('.group-item').length})">Показать</div>
        <div class="group-item__list" data-number="${document.querySelectorAll('.group-item').length}">
        </div>
    </div>`
    setTimeout(() => {
        checkGroup()
    }, 1000);
}

addGroup()

function openHiddenList(element,number){
    const list = document.querySelector(`.group-item__list[data-number="${number}"]`)
    list.classList.toggle('active')
    if(list.classList.contains('active')){
        element.innerHTML = "Скрыть"
    }else{
        element.innerHTML = "Показать"
    }
}

function setStatus(element){
    const container = element.closest('.item-list__char-status');
    const row = element.closest('.group-item__list-char');
    const active = element.classList.contains('active');

    container.querySelectorAll('svg').forEach(icon => {
        icon.classList.remove('active');
        icon.setAttribute('aria-pressed', 'false');
    });

    if (!active) {
        element.classList.add('active');
        element.setAttribute('aria-pressed', 'true');
        row.dataset.status = element.dataset.status;
        row.title = element.getAttribute('aria-label');
    } else {
        delete row.dataset.status;
        row.removeAttribute('title');
    }
}
