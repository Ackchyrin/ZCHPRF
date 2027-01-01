function getCharacterPosition(character) {
    character.addEventListener('mousedown', event => {
        if (event.target.closest('input, button, svg')) return;

        const rect = character.getBoundingClientRect();
        const shiftX = event.clientX - rect.left;
        const shiftY = event.clientY - rect.top;

        function moveAt(pageX, pageY) {
            const maxLeft = Math.max(0, window.innerWidth - rect.width);
            const maxTop = Math.max(0, window.innerHeight - rect.height);
            character.style.left = `${Math.min(maxLeft, Math.max(0, pageX - shiftX))}px`;
            character.style.top = `${Math.min(maxTop, Math.max(0, pageY - shiftY))}px`;
        }

        function onMouseMove(moveEvent) {
            moveAt(moveEvent.pageX, moveEvent.pageY);
        }

        function onMouseUp() {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }

        moveAt(event.pageX, event.pageY);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });

    character.ondragstart = () => false;
    const maxLeft = Math.max(0, window.innerWidth - character.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - character.offsetHeight);
    character.style.left = `${Math.random() * maxLeft}px`;
    character.style.top = `${Math.random() * maxTop}px`;
}

function rectanglesOverlap(first, second) {
    return first.left < second.right &&
        first.right > second.left &&
        first.top < second.bottom &&
        first.bottom > second.top;
}

function moveCharacterToCenter(character) {
    const rect = character.getBoundingClientRect();
    const group = document.querySelector(".group")?.getBoundingClientRect();
    const randomizer = document.querySelector(".randomizer")?.getBoundingClientRect();
    const safeLeft = group ? group.right + 20 : 0;
    const safeRight = randomizer ? randomizer.left - 20 : window.innerWidth;
    const centeredLeft = (window.innerWidth - rect.width) / 2;
    const left = Math.max(
        safeLeft,
        Math.min(centeredLeft, safeRight - rect.width)
    );
    const top = Math.max(0, (window.innerHeight - rect.height) / 2);
    character.style.transition = "left .35s ease, top .35s ease";
    character.style.left = `${left}px`;
    character.style.top = `${top}px`;
    setTimeout(() => {
        character.style.transition = "";
    }, 400);
}

function resolveCharacterPanelCollisions() {
    const panels = [...document.querySelectorAll(".group, .randomizer")]
        .map(panel => panel.getBoundingClientRect());

    document.querySelectorAll(".character[data-character-id]:not([hidden])").forEach(character => {
        const rect = character.getBoundingClientRect();
        if (panels.some(panel => rectanglesOverlap(rect, panel))) {
            moveCharacterToCenter(character);
        }
    });
}

setInterval(resolveCharacterPanelCollisions, 5000);

function toggleCharacterSection(button) {
    const section = button.parentElement.parentElement;
    const collapsed = section.classList.toggle("collapsed");
    button.textContent = collapsed ? "Показать" : "Скрыть";
    button.setAttribute("aria-expanded", String(!collapsed));
}

function toggleCharacterCard(button) {
    const character = button.closest(".character");
    const minimized = character.classList.toggle("minimized");
    button.textContent = minimized ? "+" : "−";
    button.title = minimized ? "Развернуть карточку" : "Свернуть карточку";
}

function closeCharacterCard(button) {
    const character = button.closest(".character");
    const listItem = document.querySelector(
        `.group-item__list-char[data-character-id="${character.dataset.characterId}"]`
    );
    character.hidden = true;
    listItem?.classList.add("card-hidden");
}

function openCharacterCard(listItem) {
    const character = document.querySelector(
        `.character[data-character-id="${listItem.dataset.characterId}"]`
    );
    if (!character) return;
    character.hidden = false;
    character.classList.remove("minimized");
    character.querySelector(".character-minimize").textContent = "−";
    character.querySelector(".character-minimize").title = "Свернуть карточку";
    listItem.classList.remove("card-hidden");
}

