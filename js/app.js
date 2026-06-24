let allItems = [];

const csvFileInput = document.getElementById("csvFileInput");
const typeFilter = document.getElementById("typeFilter");
const sortSelect = document.getElementById("sortSelect");
const statusText = document.getElementById("statusText");
const uploadHelp = document.getElementById("uploadHelp");
const itemCount = document.getElementById("itemCount");
const emptyState = document.getElementById("emptyState");
const resultsGrid = document.getElementById("resultsGrid");

const detailsModalEl = document.getElementById("detailsModal");
const detailsModal = new bootstrap.Modal(detailsModalEl);

const detailsModalLabel = document.getElementById("detailsModalLabel");
const detailsMeta = document.getElementById("detailsMeta");
const detailsAuthor = document.getElementById("detailsAuthor");
const detailsDescription = document.getElementById("detailsDescription");

if (csvFileInput) {
    csvFileInput.addEventListener("change", function (event) {

        const file = event.target.files[0];

        if (!file) {
            statusText.textContent = "Upload a CSV to begin.";
            return;
        }

        if (!file.type.includes("text") && !file.name.toLowerCase().endsWith(".csv")) {
            statusText.textContent = "Please upload a valid text or CSV file.";
            return;
        }

        readCsvFile(file, null);
    });
} else {
    console.error("csv File Input element not found. (for debugging)");
}

typeFilter.addEventListener("change", render);
sortSelect.addEventListener("change", render);

function readCsvFile(file, encoding) {
    const reader = new FileReader();

    reader.onload = function (e) {
        try {
            const csvText = e.target.result;

            allItems = parseCsvToItems(csvText);

            uploadHelp.textContent = 'Sucessfully parsed CSV.';
            uploadHelp.style.color = "green";


            setupTypeDropdown(allItems);

            typeFilter.disabled = false;
            sortSelect.disabled = false;

            render();
        } catch (error) {

            uploadHelp.textContent = 'Please re-upload a valid CSV file.';
            uploadHelp.style.color = "red";



            allItems = [];
            typeFilter.disabled = true;
            sortSelect.disabled = true;
            render();

            statusText.textContent = "Error parsing file. Please ensure it's a valid CSV.";
            statusText.style.color = "red";

        }
    };

    if (encoding) {
        reader.readAsText(file, encoding);
    } else {
        reader.readAsText(file);
    }
}


function parseCsvToItems(csvText) {

    if (csvText && csvText.charCodeAt(0) === 0xFEFF) {
        csvText = csvText.slice(1);
    }

    const lines = csvText.trim().split(/\r?\n/);
    if (lines.length === 0) {
        throw new Error("CSV is empty.");
    }

    const headerLine = lines[0].trim();
    const delimiter = detectDelimiter(headerLine);

    const headerRow = headerLine
        .split(delimiter)
        .map(cell => cell.trim().toLowerCase());

    const expectedHeader = ["title", "type", "author", "year", "genre", "rating", "description"];

    if (headerRow.length < expectedHeader.length) {
        throw new Error("CSV header missing columns.");
    }

    for (let i = 0; i < expectedHeader.length; i++) {
        if (headerRow[i] !== expectedHeader[i]) {
            throw new Error("CSV header does not match assignment format.");
        }
    }

    const items = [];

    for (let i = 1; i < lines.length; i++) {
        const row = lines[i].trim();
        if (!row) continue;

        const parts = row.split(delimiter).map(cell => cell.trim());

        if (parts.length < 7) continue;

        const title = parts[0];
        const type = parts[1];
        const author = parts[2];
        const year = parts[3];
        const genre = parts[4];
        const rating = parts[5];

        // used for debugging error I was running into
        const description = parts.slice(6).join(delimiter);

        items.push(new CatalogItem(title, type, author, year, genre, rating, description));
    }

    return items;
}

// not needed potentially but used for debugging
function detectDelimiter(headerLine) {
    const commaCount = (headerLine.match(/,/g) || []).length;
    const semiCount = (headerLine.match(/;/g) || []).length;
    const tabCount = (headerLine.match(/\t/g) || []).length;

    if (tabCount > commaCount && tabCount > semiCount) return "\t";
    if (semiCount > commaCount) return ";";
    return ",";
}

function setupTypeDropdown(items) {
    const types = [];

    for (const item of items) {
        if (!types.includes(item.type)) types.push(item.type);
    }

    typeFilter.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All";
    typeFilter.appendChild(allOption);

    for (const t of types) {
        const opt = document.createElement("option");
        opt.value = t;
        opt.textContent = t;
        typeFilter.appendChild(opt);
    }
}

function getVisibleItems() {
    const filters = { type: typeFilter.value };

    let visible = allItems.filter(item => item.matchesFilter(filters));

    const sortValue = sortSelect.value;

    if (sortValue === "year-asc") visible.sort((a, b) => a.year - b.year);
    if (sortValue === "year-desc") visible.sort((a, b) => b.year - a.year);
    if (sortValue === "rating-asc") visible.sort((a, b) => a.rating - b.rating);
    if (sortValue === "rating-desc") visible.sort((a, b) => b.rating - a.rating);

    return visible;
}

function render() {
    const visibleItems = getVisibleItems();


    statusText.textContent = `Loaded ${visibleItems.length} items`;
    statusText.style.color = "var(--accent)";

    itemCount.textContent = visibleItems.length;

    resultsGrid.innerHTML = "";

    if (visibleItems.length === 0) {
        emptyState.classList.remove("d-none");
        resultsGrid.classList.add("d-none");
        return;
    }

    emptyState.classList.add("d-none");
    resultsGrid.classList.remove("d-none");

    for (const item of visibleItems) {
        const { col, card } = item.toCard();

        card.addEventListener("click", function () {
            openDetails(item);
        });

        resultsGrid.appendChild(col);
    }
}

function openDetails(item) {
    detailsModalLabel.textContent = item.title;
    detailsMeta.textContent = `Type: ${item.type} • Year: ${item.year} • Genre: ${item.genre} • Rating: ${item.rating}`;
    detailsAuthor.textContent = `Author: by ${item.author}`;
    detailsDescription.textContent = item.description;
    detailsModal.show();
}
