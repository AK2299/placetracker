const api = "/api/applications";
const statusLabels = {
    SAVED: "Saved",
    APPLIED: "Applied",
    INTERVIEWING: "Interviewing",
    OFFER: "Offer",
    REJECTED: "Rejected"
};
const dateFormat = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
});

const addButton = document.querySelector("#add-application");
const search = document.querySelector("#search");
const statusFilter = document.querySelector("#status-filter");
const metrics = document.querySelectorAll(".metric");
const tableWrapper = document.querySelector("#table-wrapper");
const rowTemplate = document.querySelector("#application-row");
const rows = document.querySelector("#application-rows");
const tableState = document.querySelector("#table-state");
const stateHeading = document.querySelector("#state-heading");
const stateDescription = document.querySelector("#state-description");
const stateAction = document.querySelector("#state-action");
const resultsFooter = document.querySelector("#results-footer");
const resultsCount = document.querySelector("#results-count");
const notice = document.querySelector("#notice");

const applicationDialog = document.querySelector("#application-dialog");
const applicationDialogTitle = document.querySelector("#application-dialog-title");
const applicationForm = document.querySelector("#application-form");
const applicationFields = applicationForm.querySelector(".form-fields");
const formError = document.querySelector("#form-error");
const saveButton = document.querySelector("#save-application");
const cancelEdit = document.querySelector("#cancel-edit");

const deleteDialog = document.querySelector("#delete-dialog");
const deleteForm = document.querySelector("#delete-form");
const deleteDescription = document.querySelector("#delete-description");
const deleteError = document.querySelector("#delete-error");
const deleteButton = document.querySelector("#confirm-delete");
const cancelDelete = document.querySelector("#cancel-delete");

let applications = [];
let loading = true;
let loadFailed = false;
let editingId = null;
let deletingId = null;
let noticeTimer;

for (const [value, label] of Object.entries(statusLabels)) {
    statusFilter.add(new Option(label, value));
    applicationForm.elements.status.add(new Option(label, value));
}

async function request(path = "", { method = "GET", data } = {}) {
    let response;
    try {
        response = await fetch(api + path, {
            method,
            cache: "no-store",
            headers: data ? { "Content-Type": "application/json" } : undefined,
            body: data ? JSON.stringify(data) : undefined
        });
    } catch {
        throw new Error("Could not reach the application server. Try again.");
    }

    if (!response.ok) {
        const problem = await response.json().catch(() => null);
        const validationErrors = Object.values(problem?.fields ?? {}).join(" ");
        const detail = response.status < 500 ? validationErrors || problem?.detail : null;
        throw new Error(detail || "The server could not complete the request. Try again.");
    }

    return response.status === 204 ? null : response.json();
}

function showTableState(heading, description = "", action = "") {
    tableState.hidden = false;
    stateHeading.textContent = heading;
    stateDescription.textContent = description;
    stateDescription.hidden = !description;
    stateAction.textContent = action;
    stateAction.hidden = !action;
}

function createRow(application) {
    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    row.dataset.applicationId = application.id;
    row.querySelector(".job-title").textContent = application.jobTitle;
    row.querySelector(".company").textContent = application.company;
    row.querySelector(".location").textContent = application.location ?? "—";
    row.querySelector(".applied-on").textContent = application.appliedOn
        ? dateFormat.format(new Date(application.appliedOn + "T00:00:00Z"))
        : "—";

    const badge = row.querySelector(".status-badge");
    badge.dataset.status = application.status;
    badge.textContent = statusLabels[application.status];

    const label = application.jobTitle + " at " + application.company;
    const edit = row.querySelector(".edit-application");
    const remove = row.querySelector(".delete-application");
    edit.setAttribute("aria-label", "Edit " + label);
    remove.setAttribute("aria-label", "Delete " + label);
    edit.addEventListener("click", () => openApplication(application));
    remove.addEventListener("click", () => openDelete(application));
    return row;
}

function renderRows() {
    tableWrapper.hidden = true;
    resultsFooter.hidden = loading || loadFailed;
    if (loading) {
        showTableState("Loading applications…");
        return;
    }
    if (loadFailed) {
        showTableState("Could not load applications", "Check that the application server and MySQL are running.", "Retry");
        return;
    }

    const query = search.value.trim().toLowerCase();
    const status = statusFilter.value;
    const visible = applications.filter(application => {
        const matchesStatus = !status || application.status === status;
        const searchable = [application.company, application.jobTitle, application.location].join(" ").toLowerCase();
        return matchesStatus && searchable.includes(query);
    });

    const noun = applications.length === 1 ? "application" : "applications";
    resultsCount.textContent = visible.length === applications.length
        ? applications.length + " " + noun
        : visible.length + " of " + applications.length + " " + noun;
    rows.replaceChildren(...visible.map(createRow));

    if (applications.length === 0) {
        showTableState("No applications yet", "Use Add application to record your first role.");
    } else if (visible.length === 0) {
        showTableState("No matching applications", "Try a different search or status.", "Clear filters");
    } else {
        tableState.hidden = true;
        tableWrapper.hidden = false;
    }
}

function renderDashboard() {
    const counts = {};
    for (const application of applications) {
        counts[application.status] = (counts[application.status] ?? 0) + 1;
    }
    addButton.disabled = loading || loadFailed;
    for (const metric of metrics) {
        const status = metric.dataset.filter;
        const count = status ? counts[status] ?? 0 : applications.length;
        metric.querySelector(".metric-count").textContent = loading || loadFailed ? "—" : count;
        metric.setAttribute("aria-pressed", String(statusFilter.value === status));
    }
    renderRows();
}

async function loadApplications() {
    loading = true;
    loadFailed = false;
    renderDashboard();
    try {
        applications = await request();
    } catch {
        loadFailed = true;
    } finally {
        loading = false;
        renderDashboard();
    }
}

function openApplication(application = null) {
    editingId = application?.id ?? null;
    applicationForm.reset();
    formError.hidden = true;
    applicationDialogTitle.textContent = editingId === null ? "Add application" : "Edit application";
    for (const name of ["company", "jobTitle", "appliedOn", "location", "notes"]) {
        applicationForm.elements.namedItem(name).value = application?.[name] ?? "";
    }
    applicationForm.elements.status.value = application?.status ?? "APPLIED";
    applicationDialog.showModal();
}

function openDelete(application) {
    deletingId = application.id;
    deleteError.hidden = true;
    deleteDescription.textContent = "Remove " + application.jobTitle + " at " + application.company + " from your tracker?";
    deleteDialog.showModal();
}

function announce(message) {
    clearTimeout(noticeTimer);
    notice.textContent = message;
    noticeTimer = setTimeout(() => { notice.textContent = ""; }, 4000);
}

applicationForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (saveButton.disabled) {
        return;
    }
    const data = Object.fromEntries(new FormData(applicationForm));
    for (const field of Object.keys(data)) {
        data[field] = data[field].trim() || null;
    }

    const creating = editingId === null;
    formError.hidden = true;
    applicationFields.disabled = true;
    saveButton.disabled = true;
    cancelEdit.disabled = true;
    saveButton.textContent = "Saving…";
    try {
        const saved = await request(creating ? "" : "/" + editingId, {
            method: creating ? "POST" : "PUT",
            data
        });
        if (creating) {
            applications.unshift(saved);
            search.value = "";
            statusFilter.value = "";
        } else {
            applications = applications.map(item => item.id === saved.id ? saved : item);
        }
        applicationDialog.close();
        renderDashboard();

        const updatedEditButton = rows.querySelector(
            '[data-application-id="' + saved.id + '"] .edit-application'
        );
        const nextFocus = creating ? addButton : updatedEditButton ?? search;
        nextFocus.focus();
        announce(creating ? "Application added." : "Application updated.");
    } catch (error) {
        formError.textContent = error.message;
        formError.hidden = false;
    } finally {
        applicationFields.disabled = false;
        saveButton.disabled = false;
        cancelEdit.disabled = false;
        saveButton.textContent = "Save application";
    }
});

deleteForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (deleteButton.disabled) {
        return;
    }
    deleteError.hidden = true;
    deleteButton.disabled = true;
    cancelDelete.disabled = true;
    deleteButton.textContent = "Deleting…";
    try {
        await request("/" + deletingId, { method: "DELETE" });
        applications = applications.filter(item => item.id !== deletingId);
        deleteDialog.close();
        renderDashboard();
        (applications.length ? search : addButton).focus();
        announce("Application deleted.");
    } catch (error) {
        deleteError.textContent = error.message;
        deleteError.hidden = false;
    } finally {
        deleteButton.disabled = false;
        cancelDelete.disabled = false;
        deleteButton.textContent = "Delete application";
    }
});

for (const [dialog, button] of [[applicationDialog, saveButton], [deleteDialog, deleteButton]]) {
    dialog.addEventListener("cancel", event => {
        if (button.disabled) {
            event.preventDefault();
        }
    });
}

addButton.addEventListener("click", () => openApplication());
cancelEdit.addEventListener("click", () => applicationDialog.close());
cancelDelete.addEventListener("click", () => deleteDialog.close());
search.addEventListener("input", renderRows);
statusFilter.addEventListener("change", renderDashboard);
stateAction.addEventListener("click", () => {
    if (loadFailed) {
        loadApplications();
    } else {
        search.value = "";
        statusFilter.value = "";
        renderDashboard();
        search.focus();
    }
});

for (const metric of metrics) {
    metric.addEventListener("click", () => {
        statusFilter.value = metric.dataset.filter;
        renderDashboard();
    });
}

loadApplications();
