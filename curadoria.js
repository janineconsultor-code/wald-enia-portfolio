(function () {
    "use strict";
    const section = document.querySelector("#curadoria");
    if (!section) return;
    const filters = section.querySelector("#curadoria-filters");
    const content = section.querySelector("#curadoria-content");
    const archive = section.querySelector("#curadoria-archive");
    const dateLabel = section.querySelector("#curadoria-edition-date");
    const status = section.querySelector("#curadoria-status");
    const categories = ["Editorial", "Identidade", "Packaging", "Tipografia", "Estúdios"];
    let editions = [], selectedEdition = null, selectedCategory = "Todas";

    function formatDate(value) {
        const parts = String(value || "").split("-");
        if (parts.length !== 3) return value;
        const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("pt-PT", {
            day: "2-digit", month: "long", year: "numeric"
        }).format(date);
    }
    function validItem(item) {
        return item && categories.includes(item.categoria) &&
            ["titulo", "fonte", "url", "data_fonte", "resumo", "porque_me_interessa"]
                .every(function (key) { return typeof item[key] === "string" && item[key].trim(); });
    }
    function renderEdition() {
        if (!selectedEdition) return;
        content.replaceChildren();
        dateLabel.textContent = "Edição de " + formatDate(selectedEdition.data);
        if (selectedEdition.exemplo === true) {
            const note = document.createElement("p");
            note.className = "curadoria-example-note";
            note.textContent = "Edição de exemplo — substituir no curadoria.json";
            content.appendChild(note);
        }
        const items = selectedEdition.itens.filter(validItem).filter(function (item) {
            return selectedCategory === "Todas" || item.categoria === selectedCategory;
        });
        if (!items.length) {
            const empty = document.createElement("p");
            empty.className = "curadoria-status";
            empty.textContent = "Não há itens nesta categoria nesta edição.";
            content.appendChild(empty);
            return;
        }
        categories.forEach(function (category) {
            const categoryItems = items.filter(function (item) { return item.categoria === category; });
            if (!categoryItems.length) return;
            const group = document.createElement("section");
            group.className = "curadoria-category";
            const heading = document.createElement("h3");
            heading.className = "curadoria-category-title";
            heading.textContent = category;
            const grid = document.createElement("div");
            grid.className = "curadoria-grid";
            categoryItems.forEach(function (item) {
                const card = document.createElement("article");
                card.className = "curadoria-card";
                const source = document.createElement("p");
                source.className = "curadoria-card-source";
                source.textContent = item.fonte + " · " + formatDate(item.data_fonte);
                const title = document.createElement("h4");
                const link = document.createElement("a");
                link.textContent = item.titulo;
                link.href = item.url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                title.appendChild(link);
                const summary = document.createElement("p");
                summary.textContent = item.resumo;
                const why = document.createElement("p");
                why.className = "curadoria-why";
                const label = document.createElement("strong");
                label.textContent = "Porque me interessa: ";
                why.append(label, document.createTextNode(item.porque_me_interessa));
                card.append(source, title, summary, why);
                grid.appendChild(card);
            });
            group.append(heading, grid);
            content.appendChild(group);
        });
    }
    function renderArchive() {
        archive.replaceChildren();
        editions.forEach(function (edition) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "curadoria-archive-button";
            button.textContent = formatDate(edition.data);
            button.setAttribute("aria-current", String(edition === selectedEdition));
            button.addEventListener("click", function () {
                selectedEdition = edition;
                renderArchive();
                renderEdition();
            });
            archive.appendChild(button);
        });
    }
    filters.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-category]");
        if (!button) return;
        selectedCategory = button.dataset.category;
        filters.querySelectorAll("button[data-category]").forEach(function (filter) {
            const active = filter === button;
            filter.classList.toggle("is-active", active);
            filter.setAttribute("aria-pressed", String(active));
        });
        renderEdition();
    });
    fetch("./curadoria.json", { cache: "no-cache" })
        .then(function (response) {
            if (!response.ok) throw new Error("Falha ao carregar.");
            return response.json();
        })
        .then(function (data) {
            if (!data || !Array.isArray(data.edicoes) || !data.edicoes.length) throw new Error("Sem edições.");
            editions = data.edicoes.filter(function (edition) {
                return edition && /^\\d{4}-\\d{2}-\\d{2}$/.test(edition.data) && Array.isArray(edition.itens);
            }).sort(function (a, b) { return b.data.localeCompare(a.data); });
            if (!editions.length) throw new Error("Sem edições válidas.");
            selectedEdition = editions[0];
            status.hidden = true;
            renderArchive();
            renderEdition();
        })
        .catch(function () {
            status.textContent = "Não foi possível carregar a curadoria neste momento. O resto do portefólio continua disponível.";
            status.hidden = false;
            content.replaceChildren();
            archive.replaceChildren();
            dateLabel.textContent = "";
        });
})();
