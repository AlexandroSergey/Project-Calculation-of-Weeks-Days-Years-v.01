const inputYear = document.querySelector("#input-year");
const inputMonth = document.querySelector("#input-month");
const inputDay = document.querySelector("#input-day");
const endYear = document.querySelector("#end-year");
const endMonth = document.querySelector("#end-month");
const endDay = document.querySelector("#end-day");
const calcBtn = document.querySelector("#calc-btn");
const messageEl = document.querySelector("#message");
const passedEl = document.querySelector("#result-passed");
const remainingEl = document.querySelector("#result-remaining");
const menuToggle = document.querySelector("#menu-toggle");
const mainMenu = document.querySelector("#main-menu");

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function pad(value) {
    return String(value).padStart(2, "0");
}

function formatDate(date) {
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

function normalizeDate(date) {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
}

function setMessage(text) {
    if (messageEl) {
        messageEl.textContent = text;
    }
}

function setPlaceholders() {
    if (passedEl) {
        passedEl.innerHTML = `
            <span class="from-to">З ... по ..., пройшло:</span>
            <span class="days">...</span>,
            <span class="weeks">...</span>,
            <span class="months">...</span>,
            <span class="years">...</span>.
        `;
    }
    if (remainingEl) {
        remainingEl.innerHTML = `
            <span class="to100yearsLate">До 100 років залишилося:</span>
            <span class="days">...</span>,
            <span class="weeks">...</span>,
            <span class="months">...</span>,
            <span class="years">...</span>.
        `;
    }
}

function getStartDateFromInputs() {
    if (!inputYear || !inputMonth || !inputDay) {
        return null;
    }

    const year = Number(inputYear.value);
    const month = Number(inputMonth.value);
    const day = Number(inputDay.value);

    if (!year || !month || !day) {
        return null;
    }

    const date = new Date(year, month - 1, day);
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return date;
}

function getEndDateFromInputs() {
    if (!endYear || !endMonth || !endDay) {
        return null;
    }

    const year = Number(endYear.value);
    const month = Number(endMonth.value);
    const day = Number(endDay.value);

    if (!year && !month && !day) {
        return null;
    }

    if (!year || !month || !day) {
        return "invalid";
    }

    const date = new Date(year, month - 1, day);
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return "invalid";
    }

    return date;
}

function calculate() {
    const startDateRaw = getStartDateFromInputs();
    if (!startDateRaw) {
        setMessage("Введи коректну дату (рік, місяць, день).");
        setPlaceholders();
        return;
    }

    const startDate = normalizeDate(startDateRaw);
    const endDateRaw = getEndDateFromInputs();
    if (endDateRaw === "invalid") {
        setMessage("Кінцева дата некоректна. Введи рік, місяць і день.");
        setPlaceholders();
        return;
    }
    const endDate = normalizeDate(endDateRaw ? endDateRaw : new Date());

    if (startDate > endDate) {
        setMessage("Введена дата пізніше за сьогодні. Перевір значення.");
        setPlaceholders();
        return;
    }

    const differenceInMs = endDate - startDate;
    const totalDays = Math.floor(differenceInMs / MS_PER_DAY);
    const weeks = Math.floor(totalDays / 7);
    const days = totalDays % 7;

    let years = endDate.getFullYear() - startDate.getFullYear();
    if (endDate < new Date(endDate.getFullYear(), startDate.getMonth(), startDate.getDate())) {
        years -= 1;
    }
    let months = (endDate.getFullYear() - startDate.getFullYear()) * 12 +
        (endDate.getMonth() - startDate.getMonth());
    if (endDate.getDate() < startDate.getDate()) {
        months -= 1;
    }
    if (months < 0) {
        months = 0;
    }

    const hundredYearsDate = new Date(startDate);
    hundredYearsDate.setFullYear(startDate.getFullYear() + 100);

    let remainingMs = hundredYearsDate - endDate;
    let remainingDays = Math.floor(remainingMs / MS_PER_DAY);
    if (remainingDays < 0) {
        remainingDays = 0;
        remainingMs = 0;
    }
    const remainingWeeks = Math.floor(remainingDays / 7);

    let remainingYears = hundredYearsDate.getFullYear() - endDate.getFullYear();
    if (hundredYearsDate < new Date(hundredYearsDate.getFullYear(), endDate.getMonth(), endDate.getDate())) {
        remainingYears -= 1;
    }
    if (remainingMs === 0) {
        remainingYears = 0;
    }
    let remainingMonths = (hundredYearsDate.getFullYear() - endDate.getFullYear()) * 12 +
        (hundredYearsDate.getMonth() - endDate.getMonth());
    if (hundredYearsDate.getDate() < endDate.getDate()) {
        remainingMonths -= 1;
    }
    if (remainingMs === 0) {
        remainingMonths = 0;
    }

    if (passedEl) {
        passedEl.innerHTML = `
            <span class="from-to">З ${formatDate(startDate)} по ${formatDate(endDate)}, пройшло:</span>
            <span class="days">${totalDays} дні(-ь, -і, -ів)</span>,
            <span class="weeks">${weeks} тиждень(-ні, -нів)</span>,
            <span class="months">${months} місяць(-і, -ів)</span>,
            <span class="years">${years} років</span>.
        `;
    }

    if (remainingEl) {
        remainingEl.innerHTML = `
            <span class="to100yearsLate">До 100 років залишилося:</span>
            <span class="days">${remainingDays} дні(-ь, -і, -ів)</span>,
            <span class="weeks">${remainingWeeks} тиж(-день, -ні, -нів)</span>,
            <span class="months">${remainingMonths} місяць(-і, -ів)</span>,
            <span class="years">${remainingYears} років</span>.
        `;
    }

    setMessage(`Оновлено на дату: ${formatDate(endDate)}.`);
}

function maybeAutoCalculate() {
    if (getStartDateFromInputs()) {
        calculate();
    }
}

if (calcBtn) {
    calcBtn.addEventListener("click", calculate);
}

if (inputYear) {
    inputYear.addEventListener("input", maybeAutoCalculate);
}
if (inputMonth) {
    inputMonth.addEventListener("input", maybeAutoCalculate);
}
if (inputDay) {
    inputDay.addEventListener("input", maybeAutoCalculate);
}
if (endYear) {
    endYear.addEventListener("input", maybeAutoCalculate);
}
if (endMonth) {
    endMonth.addEventListener("input", maybeAutoCalculate);
}
if (endDay) {
    endDay.addEventListener("input", maybeAutoCalculate);
}

if (inputYear && !inputYear.value) {
    inputYear.value = "2007";
}
if (inputMonth && !inputMonth.value) {
    inputMonth.value = "11";
}
if (inputDay && !inputDay.value) {
    inputDay.value = "1";
}
if (endYear && !endYear.value) {
    endYear.value = "";
}
if (endMonth && !endMonth.value) {
    endMonth.value = "";
}
if (endDay && !endDay.value) {
    endDay.value = "";
}

setPlaceholders();
calculate();

if (menuToggle && mainMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mainMenu.classList.toggle("is-open");
        menuToggle.classList.toggle("is-open", isOpen);
        menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    mainMenu.addEventListener("click", (event) => {
        if (event.target && event.target.closest("a")) {
            mainMenu.classList.remove("is-open");
            menuToggle.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}
