/* ========================================
   WALDÊNIA SILVA — ESTÚDIO CRIATIVO
   JavaScript principal
   Idioma: Português (Portugal)
======================================== */


/* 00 — MENU SANDUÍCHE */

(function () {
    const menuButton = document.querySelector(".menu-toggle");
    const mainNav = document.querySelector("#main-navigation");

    if (!menuButton || !mainNav) return;

    function closeMenu(returnFocus) {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label",
            document.documentElement.lang === "en" ? "Open menu" : "Abrir menu");
        menuButton.classList.remove("is-open");
        mainNav.classList.remove("is-open");
        if (returnFocus) menuButton.focus();
    }

    menuButton.addEventListener("click", function () {
        const isOpen = menuButton.getAttribute("aria-expanded") === "true";
        const nextState = !isOpen;
        menuButton.setAttribute("aria-expanded", String(nextState));
        menuButton.setAttribute("aria-label", nextState
            ? (document.documentElement.lang === "en" ? "Close menu" : "Fechar menu")
            : (document.documentElement.lang === "en" ? "Open menu" : "Abrir menu"));
        menuButton.classList.toggle("is-open", nextState);
        mainNav.classList.toggle("is-open", nextState);
    });

    mainNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            closeMenu(false);
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
            closeMenu(true);
        }
    });

    document.addEventListener("click", function (event) {
        if (menuButton.getAttribute("aria-expanded") === "true" &&
            !mainNav.contains(event.target) && !menuButton.contains(event.target)) {
            closeMenu(false);
        }
    });
})();


/* 01 — FILTROS DO PORTFÓLIO */

const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const filter = button.dataset.filter;

        filterButtons.forEach(function (item) {
            const active = item === button;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
        });

        projectCards.forEach(function (card) {
            const visible =
                filter === "todos" || card.dataset.category === filter;

            card.classList.toggle("is-hidden", !visible);
        });
    });
});


/* 02 — MODAIS DOS PROJETOS */

const projectModals = {
    malta: document.querySelector("#project-modal-malta"),
    veranum: document.querySelector("#project-modal"),
    origem: document.querySelector("#project-modal-origem"),
    pedacos: document.querySelector("#project-modal-pedacos")
};

let lastProjectTrigger = null;

function openProjectModal(modal, trigger) {
    if (!modal) return;

    lastProjectTrigger = trigger;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("project-modal-open");

    const closeButton = modal.querySelector(".project-modal-close");

    if (closeButton) {
        closeButton.focus();
    }
}

function closeProjectModal(modal) {
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".project-modal.is-open")) {
        document.body.classList.remove("project-modal-open");
    }

    if (lastProjectTrigger) {
        lastProjectTrigger.focus();
        lastProjectTrigger = null;
    }
}

document.querySelectorAll(".project-link[data-project]").forEach(function (link) {
    link.addEventListener("click", function (event) {
        const modal = projectModals[link.dataset.project];

        if (!modal) return;

        event.preventDefault();
        openProjectModal(modal, link);
    });
});


/* 03 — FECHAR OS MODAIS DOS PROJETOS */

document.querySelectorAll(".project-modal-close").forEach(function (button) {
    button.addEventListener("click", function () {
        closeProjectModal(button.closest(".project-modal"));
    });
});

document.querySelectorAll(".project-modal-back").forEach(function (button) {
    button.addEventListener("click", function () {
        closeProjectModal(button.closest(".project-modal"));
    });
});

document.querySelectorAll(".project-modal").forEach(function (modal) {
    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeProjectModal(modal);
        }
    });
});


/* 04 — MODAL DO PRÉ-BRIEFING */

const briefingModal = document.querySelector("#pre-briefing");
const openBriefing = document.querySelector("#open-prebriefing");

const closeBriefingButton = briefingModal
    ? briefingModal.querySelector(".prebriefing-close")
    : null;

function showBriefing() {
    if (!briefingModal) return;

    briefingModal.classList.add("is-open");
    briefingModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("prebriefing-open");

    const dialog = briefingModal.querySelector(".prebriefing-modal-content");

    if (dialog) {
        dialog.focus();
    }
}

function hideBriefing() {
    if (!briefingModal) return;

    briefingModal.classList.remove("is-open");
    briefingModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("prebriefing-open");

    if (openBriefing) {
        openBriefing.focus();
    }
}

if (briefingModal) {
    // Estado inicial determinístico: o questionário nunca aparece ao carregar a landing page.
    briefingModal.classList.remove("is-open");
    briefingModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("prebriefing-open");
}

if (openBriefing && briefingModal && closeBriefingButton) {
    openBriefing.addEventListener("click", showBriefing);
    closeBriefingButton.addEventListener("click", hideBriefing);

    briefingModal.addEventListener("click", function (event) {
        if (event.target === briefingModal) {
            hideBriefing();
        }
    });
}


/* 05 — FECHAR MODAIS COM ESCAPE */

document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;

    if (briefingModal && briefingModal.classList.contains("is-open")) {
        hideBriefing();
        return;
    }

    const openProject = document.querySelector(".project-modal.is-open");

    if (openProject) {
        closeProjectModal(openProject);
    }
});


/* 06 — CAMPOS CONDICIONAIS DO PRÉ-BRIEFING */

const serviceSelect = document.querySelector("#servico");
const conditionalGroups = document.querySelectorAll("[data-service-group]");

function isElementVisible(element) {
    let current = element;
    while (current && current !== document.body) {
        if (current.hidden) return false;
        current = current.parentElement;
    }
    return true;
}

function updateNestedConditionalFields() {
    document.querySelectorAll("[data-show-when]").forEach(function (wrapper) {
        const condition = wrapper.dataset.showWhen.split(":");
        const source = document.getElementById(condition[0]);
        const acceptedValues = condition[1].split("|");
        const parentVisible = isElementVisible(wrapper.parentElement);
        const conditionMet = source && acceptedValues.includes(source.value);
        const visible = Boolean(parentVisible && conditionMet);
        wrapper.hidden = !visible;
        wrapper.querySelectorAll("input, select, textarea").forEach(function (field) {
            field.disabled = !visible;
            field.required = Boolean(visible && field.dataset.required === "true");
        });
    });
}

function updateConditionalBriefingFields() {
    if (!serviceSelect) return;
    conditionalGroups.forEach(function (group) {
        const active = group.dataset.serviceGroup === serviceSelect.value;
        group.hidden = !active;
        group.querySelectorAll("input, select, textarea").forEach(function (field) {
            field.disabled = !active;
            field.required = Boolean(active && field.dataset.required === "true");
        });
    });
    updateNestedConditionalFields();
}

if (serviceSelect) {
    serviceSelect.addEventListener("change", updateConditionalBriefingFields);
    document.querySelectorAll("[data-show-when]").forEach(function (wrapper) {
        const sourceId = wrapper.dataset.showWhen.split(":")[0];
        const source = document.getElementById(sourceId);
        if (source) source.addEventListener("change", updateNestedConditionalFields);
    });
    updateConditionalBriefingFields();
}


/* 07 — FORMULÁRIO DE PRÉ-BRIEFING */

const prebriefingForm = document.querySelector("#prebriefing-form");
const formFeedback = document.querySelector("#form-feedback");

/* URL do Cloudflare Worker. Enquanto estiver vazio, mantém-se o envio actual. */
const NOTION_WORKER_URL = "";

if (prebriefingForm) {
    prebriefingForm.addEventListener("submit", function (event) {
        // Validar anexos antes do envio: até 3 ficheiros, 10 MB no total,
        // apenas PDF, JPG, PNG ou ZIP. A validação do navegador é auxiliar.
        const fileInputs = Array.from(prebriefingForm.querySelectorAll('input[type="file"]'));
        const selectedFiles = fileInputs.flatMap(function (input) {
            return Array.from(input.files || []);
        });
        const maxTotalBytes = 10 * 1024 * 1024;
        const allowedExtensions = /\.(pdf|jpe?g|png|zip)$/i;
        const totalBytes = selectedFiles.reduce(function (sum, file) {
            return sum + file.size;
        }, 0);
        const invalidFile = selectedFiles.find(function (file) {
            return !allowedExtensions.test(file.name);
        });

        if (selectedFiles.length > 3 || totalBytes > maxTotalBytes || invalidFile) {
            event.preventDefault();
            let message;
            if (document.documentElement.lang === "en") {
                message = invalidFile
                    ? "Please upload only PDF, JPG, PNG or ZIP files."
                    : "Please upload no more than 3 files, with a combined size of 10 MB maximum.";
            } else {
                message = invalidFile
                    ? "Envia apenas ficheiros PDF, JPG, PNG ou ZIP."
                    : "Envia no máximo 3 ficheiros, com um tamanho total até 10 MB.";
            }
            if (formFeedback) {
                formFeedback.textContent = message;
                formFeedback.setAttribute("role", "alert");
                formFeedback.setAttribute("aria-live", "assertive");
            }
            const firstFileInput = fileInputs.find(function (input) {
                return input.files && input.files.length;
            });
            if (firstFileInput) firstFileInput.focus();
            return;
        }

        // Cada grupo de caixas visível exige pelo menos uma escolha,
        // sem obrigar o cliente a selecionar uma opção específica.
        let invalidCheckboxGroup = null;
        prebriefingForm.querySelectorAll("[data-required-group]").forEach(function (fieldset) {
            const visible = isElementVisible(fieldset);
            const checked = fieldset.querySelector('input[type="checkbox"]:checked');
            if (visible && !checked && !invalidCheckboxGroup) invalidCheckboxGroup = fieldset;
        });

        if (invalidCheckboxGroup) {
            event.preventDefault();
            const firstCheckbox = invalidCheckboxGroup.querySelector('input[type="checkbox"]');
            if (firstCheckbox) firstCheckbox.focus();
            invalidCheckboxGroup.scrollIntoView({ behavior: "smooth", block: "center" });
            if (formFeedback) {
                formFeedback.textContent = document.documentElement.lang === "en"
                    ? "Please select at least one option in each required group."
                    : "Seleciona pelo menos uma opção em cada grupo obrigatório.";
                formFeedback.setAttribute("role", "alert");
                formFeedback.setAttribute("aria-live", "assertive");
            }
            return;
        }

        if (!prebriefingForm.reportValidity()) {
            event.preventDefault();
            return;
        }

        // Quando o Worker estiver configurado, regista primeiro os dados no Notion.
        // Só após confirmação é iniciado o envio original ao FormSubmit (incluindo anexos).
        if (NOTION_WORKER_URL) {
            event.preventDefault();

            let idField = prebriefingForm.querySelector('input[name="submission_id"]');
            if (!idField) {
                idField = document.createElement("input");
                idField.type = "hidden";
                idField.name = "submission_id";
                idField.value = (window.crypto && crypto.randomUUID)
                    ? crypto.randomUUID()
                    : "sub-" + Date.now() + "-" + Math.random().toString(36).slice(2);
                prebriefingForm.appendChild(idField);
            }

            let honeypot = prebriefingForm.querySelector('input[name="website"]');
            if (!honeypot) {
                honeypot = document.createElement("input");
                honeypot.type = "text";
                honeypot.name = "website";
                honeypot.tabIndex = -1;
                honeypot.autocomplete = "off";
                honeypot.setAttribute("aria-hidden", "true");
                honeypot.style.position = "absolute";
                honeypot.style.left = "-10000px";
                prebriefingForm.appendChild(honeypot);
            }

            if (formFeedback) {
                formFeedback.textContent = document.documentElement.lang === "en"
                    ? "Saving your request. Please wait..."
                    : "A guardar o teu pedido. Aguarda, por favor...";
                formFeedback.setAttribute("role", "status");
                formFeedback.setAttribute("aria-live", "polite");
            }

            // Envia apenas campos de texto para o Worker; os anexos ficam fora
            // deste pedido e seguem directamente pelo formulário para o FormSubmit.
            const workerFields = {};
            new FormData(prebriefingForm).forEach(function (value, key) {
                if (value instanceof File || key === "submission_id" || key === "website") return;
                if (Object.prototype.hasOwnProperty.call(workerFields, key)) {
                    workerFields[key] = Array.isArray(workerFields[key])
                        ? workerFields[key].concat(value)
                        : [workerFields[key], value];
                } else {
                    workerFields[key] = value;
                }
            });

            fetch(NOTION_WORKER_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    submission_id: idField.value,
                    website: honeypot.value,
                    fields: workerFields
                })
            })
                .then(function (response) {
                    return response.json().then(function (data) {
                        if (!response.ok || !data.ok) {
                            throw new Error(data.error || "Não foi possível guardar o pedido.");
                        }
                        return data;
                    });
                })
                .then(function () {
                    HTMLFormElement.prototype.submit.call(prebriefingForm);
                })
                .catch(function (error) {
                    if (formFeedback) {
                        formFeedback.textContent = document.documentElement.lang === "en"
                            ? "We could not save your request. Please try again. " + error.message
                            : "Não foi possível guardar o pedido. Tenta novamente. " + error.message;
                        formFeedback.setAttribute("role", "alert");
                        formFeedback.setAttribute("aria-live", "assertive");
                    }
                });
            return;
        }

        if (formFeedback) {
            formFeedback.textContent = document.documentElement.lang === "en"
                ? "Your form is being submitted. Please wait for confirmation before closing this page."
                : "O formulário está a ser enviado. Aguarde a confirmação antes de fechar a página.";

            formFeedback.setAttribute("role", "status");
            formFeedback.setAttribute("aria-live", "polite");
        }
    });
}


/* 08 — IDIOMA DO SITE */

(function () {
    const languageButtons = document.querySelectorAll(".language-button");
    const translatableElements = document.querySelectorAll("[data-pt][data-en]");

    function setLanguage(language) {
        const isEnglish = language === "en";

        document.documentElement.lang = isEnglish ? "en" : "pt-PT";

        translatableElements.forEach(function (element) {
            const translation = isEnglish ? element.dataset.en : element.dataset.pt;

            if (translation === undefined) return;

            // Traduz texto sem substituir elementos filhos, como links e ícones.
            if (element.children.length === 0) {
                element.textContent = translation;
            }

            // Traduz também as opções de listas suspensas.
            if (element.tagName === "SELECT") {
                element.querySelectorAll("option[data-pt][data-en]").forEach(function (option) {
                    option.textContent = language === "en" ? option.dataset.en : option.dataset.pt;
                });
            }

            const placeholder = isEnglish
                ? element.dataset.placeholderEn
                : element.dataset.placeholderPt;
            const title = isEnglish ? element.dataset.titleEn : element.dataset.titlePt;
            const ariaLabel = isEnglish
                ? element.dataset.ariaLabelEn
                : element.dataset.ariaLabelPt;
            const alt = isEnglish ? element.dataset.altEn : element.dataset.altPt;

            if (placeholder !== undefined) element.setAttribute("placeholder", placeholder);
            if (title !== undefined) element.setAttribute("title", title);
            if (ariaLabel !== undefined) element.setAttribute("aria-label", ariaLabel);
            if (alt !== undefined) element.setAttribute("alt", alt);
        });

        // Traduz as opções dos campos select, que não fazem parte de translatableElements.
        document.querySelectorAll("select option[data-pt][data-en]").forEach(function (option) {
            option.textContent = isEnglish ? option.dataset.en : option.dataset.pt;
        });

        languageButtons.forEach(function (button) {
            const active = button.textContent.trim().toLowerCase() === language;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        try {
            localStorage.setItem("portfolio-language", language);
        } catch (error) {
            // O site continua a funcionar se o armazenamento local estiver bloqueado.
        }
    }

    languageButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const language = button.textContent.trim().toLowerCase();
            if (language === "pt" || language === "en") {
                setLanguage(language);
            }
        });
    });

    let savedLanguage = "pt";
    try {
        savedLanguage = localStorage.getItem("portfolio-language") || "pt";
    } catch (error) {
        // Usa português como idioma inicial se o armazenamento não estiver disponível.
    }

    setLanguage(savedLanguage === "en" ? "en" : "pt");
})();


/* 09 — ESTILOS PRIVADOS DAS APRESENTAÇÕES DOS PROJECTOS */

(function () {
    function setupProjectStyleEditor(config) {
        const gallery = document.querySelector(config.gallery);
        const colorPicker = document.querySelector(config.colorPicker);
        const hexInput = document.querySelector(config.hexInput);
        const spacingInput = document.querySelector(config.spacingInput);
        const saveButton = document.querySelector(config.saveButton);
        const cancelButton = document.querySelector(config.cancelButton);
        const status = document.querySelector(config.status);

        if (!gallery || !colorPicker || !hexInput || !spacingInput || !saveButton || !cancelButton) return;

        const defaults = { background: "#E8E4D8", spacing: config.defaultSpacing };
        let savedSettings = { ...defaults };

        function normaliseSettings(settings) {
            const colour = /^#[0-9A-F]{6}$/i.test(settings.background || "")
                ? settings.background.toUpperCase()
                : defaults.background;
            const spacingValue = Number(settings.spacing);
            const spacing = Number.isFinite(spacingValue)
                ? Math.min(40, Math.max(-30, spacingValue))
                : defaults.spacing;
            return { background: colour, spacing: spacing };
        }

        function applySettings(settings) {
            const valid = normaliseSettings(settings);
            gallery.style.setProperty("--project-gallery-background", valid.background);
            gallery.style.setProperty("--project-gallery-overlap", valid.spacing + "px");
            colorPicker.value = valid.background;
            hexInput.value = valid.background;
            spacingInput.value = String(valid.spacing);
        }

        try {
            const stored = localStorage.getItem(config.storageKey);
            if (stored) savedSettings = normaliseSettings(JSON.parse(stored));
        } catch (error) {
            // Mantém os valores predefinidos se o armazenamento estiver indisponível.
        }

        applySettings(savedSettings);

        colorPicker.addEventListener("input", function () {
            const colour = colorPicker.value.toUpperCase();
            hexInput.value = colour;
            applySettings({ background: colour, spacing: spacingInput.value });
            if (status) status.textContent = "";
        });

        hexInput.addEventListener("input", function () {
            const colour = hexInput.value.trim();
            if (!/^#[0-9A-F]{6}$/i.test(colour)) return;
            applySettings({ background: colour, spacing: spacingInput.value });
            if (status) status.textContent = "";
        });

        spacingInput.addEventListener("input", function () {
            if (spacingInput.value === "") return;
            const spacing = Number(spacingInput.value);
            if (!Number.isFinite(spacing)) return;
            applySettings({ background: hexInput.value, spacing: spacing });
            if (status) status.textContent = "";
        });

        saveButton.addEventListener("click", function () {
            const colour = hexInput.value.trim();
            if (!/^#[0-9A-F]{6}$/i.test(colour)) {
                if (status) status.textContent = document.documentElement.lang === "en"
                    ? "Enter a valid hexadecimal colour, e.g. #E8E4D8."
                    : "Introduz uma cor hexadecimal válida, por exemplo #E8E4D8.";
                hexInput.focus();
                return;
            }

            savedSettings = normaliseSettings({
                background: colour,
                spacing: spacingInput.value
            });
            applySettings(savedSettings);

            try {
                localStorage.setItem(config.storageKey, JSON.stringify(savedSettings));
                if (status) status.textContent = document.documentElement.lang === "en"
                    ? "Settings saved in this browser."
                    : "Preferências guardadas neste navegador.";
            } catch (error) {
                if (status) status.textContent = document.documentElement.lang === "en"
                    ? "Browser storage is unavailable. Changes are temporary."
                    : "Não foi possível guardar neste navegador. As alterações são temporárias.";
            }
        });

        cancelButton.addEventListener("click", function () {
            applySettings(savedSettings);
            if (status) status.textContent = document.documentElement.lang === "en"
                ? "Unsaved changes were cancelled."
                : "As alterações não guardadas foram canceladas.";
        });
    }

    setupProjectStyleEditor({
        gallery: "#project-modal-pedacos .project-modal-gallery",
        colorPicker: "#pedacos-bg-color",
        hexInput: "#pedacos-bg-hex",
        spacingInput: "#pedacos-spacing",
        saveButton: "#pedacos-style-save",
        cancelButton: "#pedacos-style-cancel",
        status: "#pedacos-style-status",
        storageKey: "waldenia-pedacos-presentation-v2",
        defaultSpacing: -8
    });

    setupProjectStyleEditor({
        gallery: "#project-modal-malta .project-modal-gallery",
        colorPicker: "#malta-bg-color",
        hexInput: "#malta-bg-hex",
        spacingInput: "#malta-spacing",
        saveButton: "#malta-style-save",
        cancelButton: "#malta-style-cancel",
        status: "#malta-style-status",
        storageKey: "waldenia-malta-presentation-v2",
        defaultSpacing: -4
    });
})();



/* 09 — MOTION DESIGN EDITORIAL
   Movimento aplicado aos elementos reais do layout, sem grafismos acrescentados.
   Respeita a preferência do sistema por movimento reduzido. */
(function () {
    const reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const sections = Array.from(document.querySelectorAll("main > section"));
    const animatedElements = [];

    sections.forEach(function (section) {
        if (section.id === "hero") return;

        section.setAttribute("data-motion-section", "");

        const stagedSelectors = [
            [".eyebrow", "motion-step-1"],
            ["h2", "motion-step-2"],
            [".section-intro", "motion-step-3"],
            [".about-image", "motion-step-4"],
            [".process-item, .project-card, .curadoria-card, .inspiration-item, .ws-inspiration-card", "motion-step-4"],
            [".section-return", "motion-step-5"]
        ];

        stagedSelectors.forEach(function (entry) {
            section.querySelectorAll(entry[0]).forEach(function (element) {
                if (element.closest(".project-modal, .prebriefing-modal")) return;
                if (element.hasAttribute("data-motion")) return;
                element.setAttribute("data-motion", "reveal");
                element.classList.add(entry[1]);
                animatedElements.push(element);
            });
        });
    });

    document.documentElement.classList.add("motion-enabled");

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-motion-visible");

            const section = entry.target.matches("[data-motion-section]")
                ? entry.target
                : entry.target.closest("[data-motion-section]");

            if (section) section.classList.add("is-motion-visible");
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.08,
        rootMargin: "0px 0px -5% 0px"
    });

    animatedElements.forEach(function (element) {
        observer.observe(element);
    });

    sections.forEach(function (section) {
        if (section.id !== "hero") observer.observe(section);
    });
})();
