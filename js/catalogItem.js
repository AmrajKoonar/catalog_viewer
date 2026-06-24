class CatalogItem {
    constructor(title, type, author, year, genre, rating, description) {
        this.title = title;
        this.type = type;
        this.author = author;
        this.year = Number(year);
        this.genre = genre;
        this.rating = Number(rating);
        this.description = description;
    }

    matchesFilter(filters) {
        if (filters.type && filters.type !== "all" && this.type !== filters.type) {
            return false;
        }
        return true;
    }

    toCard() {
        const col = document.createElement("div");
        col.className = "col-12 col-md-6 col-lg-4";

        const card = document.createElement("div");
        card.className = "card h-100 shadow-sm catalog-card";

        const body = document.createElement("div");
        body.className = "card-body";

        const titleEl = document.createElement("h5");
        titleEl.className = "card-title";
        titleEl.textContent = this.title;

        const info = document.createElement("p");
        info.className = "card-text";
        info.textContent =
            `Type: ${this.type} | Author: ${this.author} | Year: ${this.year}`;

        const meta = document.createElement("p");
        meta.className = "card-text";
        meta.textContent =
            `Genre: ${this.genre} | Rating: ${this.rating} ⭐`;

        body.appendChild(titleEl);
        body.appendChild(info);
        body.appendChild(meta);

        card.appendChild(body);
        col.appendChild(card);

        return { col, card };
    }
}
