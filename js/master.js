const masterSteps = [
    {
        title: 'Привет, я КубЫч',
        text: 'Я помогу создать персонажа за 7 шагов. Я не искусственный интеллект, поэтому следуй подсказкам и не забудь свериться с правилами или спросить мастера.',
        success: '',
        alert: '',
        target: '.mid-info'
    },
    {
        title: 'Шаг 1 из 7: Придумайте персонажа',
        text: 'Заполни имя игрока, имя персонажа, расу и класс. Чем раньше будут понятны роль и происхождение героя, тем проще распределять его навыки.',
        success: 'У каждого поля есть подсказка. Включи их в функциональном меню слева.',
        alert: 'Раса влияет на стартовые характеристики, поэтому проверь её перед распределением опыта.',
        target: '.mid-info'
    },
    {
        title: 'Шаг 2 из 7: Что умеет персонаж?',
        text: 'Распредели опыт навыков под роль персонажа. Навыки влияют на боевые и бытовые проверки и позволяют герою сильнее проявить специализацию.',
        success: 'У всех навыков на старте доступно 11 очков опыта. Раса может дать дополнительные очки.',
        alert: 'Если потрачено больше опыта, чем доступно по правилам, проверь значения вместе с мастером.',
        target: '.skills',
        panel: 0
    },
    {
        title: 'Шаг 3 из 7: Каков персонаж с рождения?',
        text: 'Распредели характеристики: Силу, Ловкость, Интеллект, Выносливость, Харизму и Мудрость. Удача определяется отдельным броском d6.',
        success: 'Стартовые значения характеристик выставляются автоматически в зависимости от расы.',
        alert: 'Следи за общим затраченным опытом в меню слева и не забудь проверить особенности.',
        target: '.specifications-features'
    },
    {
        title: 'Шаг 4 из 7: Закончите личность',
        text: 'Опиши внешность, характер, цели, привязанности, страхи и предысторию. Эти детали помогут мастеру встроить персонажа в сюжет.',
        success: 'Можно заполнить только важные для тебя детали и дополнить остальное позже.',
        alert: '',
        target: '.mid-second',
        panel: 1
    },
    {
        title: 'Шаг 5 из 7: Заклинания персонажа',
        text: 'Если персонаж умеет колдовать, заполни его заклинания. Следи за школой, стоимостью маны и числом доступных заклинаний.',
        success: 'Заклинания можно подготовить в <a href="./magic/" target="_blank" rel="noopener noreferrer">генераторе заклинаний</a> и вставить в лист.',
        alert: 'Магическим персонажам лучше согласовать стартовые заклинания с мастером.',
        target: '.mid-third',
        panel: 2
    },
    {
        title: 'Шаг 6 из 7: Имущество персонажа',
        text: 'Собери стартовый инвентарь: оружие, броню, расходники и нужные в приключении вещи. Учти класс, расу и согласованную с мастером предысторию.',
        success: 'Начальные деньги можно определить броском D100 + D10.',
        alert: 'Не перегружай рюкзак. Полезнее взять то, что герой действительно использует.',
        target: '.mid-fourth',
        panel: 3
    },
    {
        title: 'Шаг 7 из 7: Финальная проверка',
        text: 'Проверь имя, расу, класс, характеристики, навыки и экипировку. Если всё на месте, сохрани персонажа и отправь файл мастеру.',
        success: 'После сохранения можно спокойно продолжить работу с персонажем.',
        alert: '',
        target: '.mid-info',
        panel: 0
    }
];

const masterStorageKey = 'zchprf-master-step';
let currentMasterStep = Math.min(7, Math.max(0, Number(localStorage.getItem(masterStorageKey)) || 0));

function setMasterMessage(selector, value) {
    document.querySelector(selector).innerHTML = value;
}

function scrollMasterTarget(target) {
    const element = document.querySelector(target);
    if (!element) return;
    window.scrollTo({
        top: element.getBoundingClientRect().top + window.pageYOffset - 50,
        behavior: 'smooth'
    });
}

function positionMaster(step) {
    const master = document.querySelector('.master');
    master.style.top = '10px';
    master.style.right = '10px';
}

function validateMasterStep(step) {
    if (step === 1) {
        const required = [
            ['#name', 'имя игрока'],
            ['#character', 'имя персонажа'],
            ['#species', 'раса'],
            ['#class', 'класс']
        ];
        const missing = required.filter(([selector]) => !document.querySelector(selector).value.trim());
        if (missing.length) {
            setMasterMessage('.master-alert', `Заполни: ${missing.map(([, label]) => label).join(', ')}.`);
            return false;
        }
    }

    if (step === 3) {
        const invalid = [...document.querySelectorAll('.specifications-item__numbers-input')]
            .filter(input => input.value === '' || Number(input.value) < 0 || Number(input.value) > 10);
        if (invalid.length) {
            setMasterMessage('.master-alert', 'У каждой характеристики должно быть значение от 0 до 10.');
            return false;
        }
    }

    if (step === 4) {
        const personalityFields = ['#traits', '#task', '#attachments', '#fear', '#characterSkills', '#background'];
        const filled = personalityFields.filter(selector => document.querySelector(selector)?.value.trim()).length;
        if (filled < 3) {
            setMasterMessage('.master-alert', 'Для следующего шага заполни хотя бы три раздела личности или предыстории.');
            return false;
        }
    }

    return true;
}

function renderMasterStep(step) {
    currentMasterStep = step;
    localStorage.setItem(masterStorageKey, String(step));
    const data = masterSteps[step];
    document.querySelector('.master-title').textContent = data.title;
    setMasterMessage('.master-text', data.text);
    setMasterMessage('.master-succes', data.success);
    setMasterMessage('.master-alert', data.alert);
    document.querySelector('.master-button').textContent = step === 7 ? 'Закончить и сохранить' : 'Дальше';
    document.querySelector('.master-back').hidden = step === 0;
    if (data.panel !== undefined) {
        document.querySelectorAll('.right-container__button')[data.panel]?.click();
    }
    if (step > 0) scrollMasterTarget(data.target);
    positionMaster(step);
}

function nextMasterStep() {
    if (currentMasterStep > 0 && !validateMasterStep(currentMasterStep)) return;
    if (currentMasterStep < 7) {
        renderMasterStep(currentMasterStep + 1);
        return;
    }

    saveFile();
    localStorage.removeItem(masterStorageKey);
    currentMasterStep = 0;
    document.querySelector('.master').classList.remove('active');
    document.querySelector('.system-master').textContent = 'Позвать виртуального мастера';
    renderMasterStep(0);
}

function previousMasterStep() {
    if (currentMasterStep > 0) renderMasterStep(currentMasterStep - 1);
}

function toggleMaster() {
    const master = document.querySelector('.master');
    const isOpen = master.classList.toggle('active');
    document.querySelector('.system-master').textContent =
        isOpen ? 'Убрать виртуального мастера' : 'Позвать виртуального мастера';
    if (isOpen) renderMasterStep(currentMasterStep);
}

document.querySelector('.system-master').addEventListener('click', toggleMaster);
document.querySelector('.master-button').addEventListener('click', nextMasterStep);
document.querySelector('.master-back').addEventListener('click', previousMasterStep);
renderMasterStep(currentMasterStep);
