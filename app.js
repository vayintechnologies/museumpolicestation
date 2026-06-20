const API_URL =
"https://script.google.com/macros/s/AKfycbzHlK5ybA4Lh2MNOTi6rAKXQbE7P1N0s1RTNtifqAzfqSf0a7QmQnuJUrEQ8dBm4lCE/exec";

let staffMap = {};
let allDutyData = [];
let selectedDate = "";
let currentFilter = "All";
let dashboardData = [];

document.addEventListener("DOMContentLoaded", () => {

// Auto select today's date

const today = new Date();

const dd =
String(today.getDate()).padStart(2,"0");

const mm =
String(today.getMonth() + 1).padStart(2,"0");

const yyyy =
today.getFullYear();

selectedDate =
`${dd}/${mm}/${yyyy}`;

const picker =
document.getElementById("datePicker");

if(picker){

    picker.value =
    `${yyyy}-${mm}-${dd}`;

}

document.getElementById("todayDate")
.textContent =
selectedDate;

loadData();

setInterval(() => {

    loadData();

}, 60000);

});

/* =========================
LOAD DATA
========================= */

async function loadData(){

    try{

        const response =
        await fetch(API_URL);

        const data =
        await response.json();

        dashboardData =
        data.dashboard || [];

        loadDashboard(
            dashboardData
        );

        loadStaff(
            data.staff || []
        );

        allDutyData =
        data.duty || [];

        generateFilters(
            allDutyData
        );

        initializeDatePicker();

        loadDuties();

        initializeSearch();

    }
    catch(error){

        console.error(error);

        document.getElementById(
            "todayDate"
        ).textContent =
        "Unable to connect";

    }

}

/* =========================
DASHBOARD
========================= */
function loadDashboard(dashboard){

    if(
        !dashboard ||
        dashboard.length < 2
    ) return;

    const selected =
    convertDate(selectedDate);

    let bestRow = null;
    let bestDate = null;

    for(
        let i = 1;
        i < dashboard.length;
        i++
    ){

        const rowDate =
        convertDate(
            String(dashboard[i][0]).trim()
        );

        if(
            rowDate <= selected
        ){

            if(
                bestDate === null ||
                rowDate > bestDate
            ){

                bestDate = rowDate;
                bestRow = dashboard[i];

            }

        }

    }

    if(!bestRow){

        document.getElementById("sanctioned").textContent = 0;
        document.getElementById("existing").textContent = 0;
        document.getElementById("vacancy").textContent = 0;

        return;
    }

    document.getElementById("sanctioned")
    .textContent =
    bestRow[1] || 0;

    document.getElementById("existing")
    .textContent =
    bestRow[2] || 0;

    document.getElementById("vacancy")
    .textContent =
    bestRow[3] || 0;

}

function convertDate(dateString){

    const parts =
    dateString.split("/");

    return new Date(
        parts[2],
        parts[1] - 1,
        parts[0]
    );

}

/* =========================
STAFF DIRECTORY
========================= */

function loadStaff(staff){

const container =
document.getElementById(
    "staffDirectory"
);

if(!container) return;

staffMap = {};

let html = "";

for(
    let i=1;
    i<staff.length;
    i++
){

    const id =
    String(staff[i][0]);

    const name =
    staff[i][1] || "";

    const rank =
    staff[i][2] || "";

    const status =
    staff[i][3] || "Active";

    staffMap[id] = {
        name,
        rank,
        status
    };

    const initials =
    name
    .split(" ")
    .map(word =>
        word.charAt(0)
    )
    .join("")
    .substring(0,2)
    .toUpperCase();

    html += `
    <div class="staff-card">

        <div class="staff-initial">
            ${initials}
        </div>

        <h3>${name}</h3>

        <p>${rank}</p>

        <p>ID : ${id}</p>

        <div class="status-badge">
            ${status}
        </div>

    </div>
    `;

}

container.innerHTML =
html;

}

/* =========================
DATE PICKER
========================= */

function initializeDatePicker(){

const picker =
document.getElementById(
    "datePicker"
);

const searchBtn =
document.getElementById(
    "searchBtn"
);

if(
    !picker ||
    !searchBtn
) return;

searchBtn.onclick = () => {

    if(!picker.value)
        return;

    const parts =
    picker.value.split("-");

    selectedDate =
    `${parts[2]}/${parts[1]}/${parts[0]}`;

    document.getElementById(
        "todayDate"
    ).textContent =
    selectedDate;

    loadDashboard(
    dashboardData
);

loadDuties();
};

}

/* =========================
FILTERS
========================= */

function generateFilters(duties){

const filterRow =
document.getElementById(
    "filterRow"
);

if(!filterRow) return;

const sections =
new Set();

for(
    let i=1;
    i<duties.length;
    i++
){

    const section =
    duties[i][1];

    if(section){

        sections.add(
            section
        );

    }

}

let html = `
<button
class="filter-btn active"
data-section="All">

All

</button>
`;

sections.forEach(section => {

    html += `
    <button
    class="filter-btn"
    data-section="${section}">

    ${section}

    </button>
    `;

});

filterRow.innerHTML =
html;

initializeFilters();

}

function initializeFilters(){

const buttons =
document.querySelectorAll(
    ".filter-btn"
);

buttons.forEach(button => {

    button.onclick = () => {

        buttons.forEach(btn =>
            btn.classList.remove(
                "active"
            )
        );

        button.classList.add(
            "active"
        );

        currentFilter =
        button.dataset.section;

        loadDuties();

    };

});

}

/* =========================
DUTIES
========================= */

function loadDuties(){

const container =
document.getElementById(
    "duties"
);

if(!container) return;

let html = "";

for(
    let i=1;
    i<allDutyData.length;
    i++
){

    const row =
    allDutyData[i];

    const dutyDate =
    row[0];

    const section =
    row[1];

    const duty =
    row[2];

    const shift =
    row[3];

    const staffId =
    String(row[4]);

    if(
        dutyDate !== selectedDate
    ){
        continue;
    }

    if(
        currentFilter !== "All" &&
        section !== currentFilter
    ){
        continue;
    }

    const staff =
    staffMap[staffId];

    const staffName =
    staff
    ? staff.name
    : `ID ${staffId}`;

    const rank =
    staff
    ? staff.rank
    : "";

    html += `
    <div class="duty-card">

        <div class="duty-title">
            ${duty}
        </div>

        <div class="shift">
            ${shift} Shift
        </div>

        <div class="staff-name">
            ${staffName}
        </div>

        <div class="rank">
            ${rank}
        </div>

        <div class="section-badge">
            ${section}
        </div>

    </div>
    `;

}

if(html === ""){

    html = `
    <div class="duty-card">

        <div class="duty-title">
            No Duties Found
        </div>

        <div class="shift">
            No duty allocated for selected date
        </div>

    </div>
    `;

}

container.innerHTML =
html;

}

/* =========================
SEARCH
========================= */

function initializeSearch(){

const input =
document.getElementById(
    "searchInput"
);

if(!input) return;

input.oninput = function(){

    const value =
    this.value.toLowerCase();

    document
    .querySelectorAll(
        ".duty-card"
    )
    .forEach(card => {

        const text =
        card.innerText
        .toLowerCase();

        card.style.display =
        text.includes(value)
        ? "block"
        : "none";

    });

    document
    .querySelectorAll(
        ".staff-card"
    )
    .forEach(card => {

        const text =
        card.innerText
        .toLowerCase();

        card.style.display =
        text.includes(value)
        ? "block"
        : "none";

    });

};

}