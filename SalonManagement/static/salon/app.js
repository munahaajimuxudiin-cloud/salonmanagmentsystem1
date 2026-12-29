"use strict";

const demo = JSON.parse(document.getElementById("demo-data").textContent);
const statuses = ["Pending", "Confirmed", "Completed", "Cancelled"];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
const salonDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Mogadishu" });
const today = dateKey();
const storageKey = "willow-studio-demo-v1";
const state = loadState();
// Keep the original charge when the catalog price changes.
for (const booking of state.appointments) {
    const service = state.services.find(item => item.id === booking.service);
    booking.price ??= service.price;
    booking.minutes ??= service.minutes;
}
const byId = (id) => document.getElementById(id);
const findClient = (id) => state.clients.find((client) => client.id === id);
const findService = (id) => state.services.find((service) => service.id === id);

function dateKey(offset = 0) {
    return salonDate.format(new Date(Date.now() + offset * 86400000));
}

function localizeSamples(saved) {
    if (saved.region === "SO") return saved;
    const oldNames = ["Olivia Bennett", "Sophia Patel", "Amelia Brooks", "Mia Taylor", "Ava Wilson", "Lily Morgan"];
    const oldPrices = [45, 125, 30, 65, 35, 45];
    const oldStaff = ["Maya Chen", "Isabel Reed", "Leah Shah"];
    for (const client of saved.clients) {
        const index = demo.clients.findIndex(item => item.id === client.id);
        if (index < 0 || client.name !== oldNames[index]) continue;
        const email = client.name.split(" ")[0].toLowerCase() + "@example.com";
        if (client.phone === "555-010" + (index + 1) && client.email === email) {
            Object.assign(client, demo.clients[index]);
        }
    }
    for (const booking of saved.appointments) {
        const staffIndex = oldStaff.indexOf(booking.stylist);
        if (staffIndex >= 0) booking.stylist = demo.stylists[staffIndex];
        const sample = demo.appointments.find(item => item.id === booking.id);
        const index = demo.services.findIndex(item => item.id === booking.service);
        if (sample?.service === booking.service && booking.price === oldPrices[index]) {
            booking.price = demo.services[index].price;
        } else {
            booking.price ??= saved.services?.find(item => item.id === booking.service)?.price ?? oldPrices[index];
        }
    }
    saved.services ??= demo.services.slice();
    for (const service of saved.services) {
        const index = demo.services.findIndex(item => item.id === service.id);
        if (index >= 0 && service.price === oldPrices[index] && service.name === demo.services[index].name) {
            service.price = demo.services[index].price;
        }
    }
    if (!saved.services.some(item => item.name.toLowerCase() === "xinne")) {
        saved.services.push(demo.services.find(item => item.id === "s7"));
    }
    saved.region = "SO";
    return saved;
}

function loadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (Array.isArray(saved?.clients) && Array.isArray(saved?.appointments)) {
            return localizeSamples(saved);
        }
    } catch {
        // Browser storage can be unavailable in private or restricted sessions.
    }
    return {
        region: "SO",
        services: demo.services,
        clients: demo.clients,
        appointments: demo.appointments.map(({ day, ...booking }) => ({
            ...booking,
            date: dateKey(day),
        })),
    };
}

function saveState(message) {
    const notice = byId("notice");
    try {
        localStorage.setItem(storageKey, JSON.stringify(state));
        notice.textContent = message;
    } catch {
        notice.textContent = `${message} Browser storage is unavailable. Changes last until you leave this page.`;
    }
    notice.hidden = false;
    window.clearTimeout(saveState.timer);
    saveState.timer = window.setTimeout(() => { notice.hidden = true; }, 4500);
}

function escapeHtml(value) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

function person(client, detail = "") {
    const initials = client.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    return `<div class="person"><span class="avatar" aria-hidden="true">${escapeHtml(initials)}</span>
        <span><strong>${escapeHtml(client.name)}</strong>${detail ? `<small>${escapeHtml(detail)}</small>` : ""}</span></div>`;
}

function badge(status) {
    return `<span class="badge ${escapeHtml(status.toLowerCase())}">${escapeHtml(status)}</span>`;
}

function sortedBookings() {
    return [...state.appointments].sort((first, second) =>
        `${first.date}T${first.time}`.localeCompare(`${second.date}T${second.time}`));
}

function bookingTime(booking) {
    return clock.format(new Date(`${booking.date}T${booking.time}`));
}

function renderDashboard() {
    const label = byId("today-label");
    label.dateTime = today;
    label.textContent = longDate.format(new Date(`${today}T12:00`));

    const bookings = sortedBookings().filter((booking) => booking.date === today && booking.status !== "Cancelled");
    const revenue = bookings.filter((booking) => booking.status === "Completed")
        .reduce((total, booking) => total + booking.price, 0);

    byId("stat-appointments").textContent = bookings.length;
    byId("stat-clients").textContent = state.clients.length;
    byId("stat-services").textContent = state.services.length;
    byId("stat-revenue").textContent = money.format(revenue);
    byId("agenda").innerHTML = bookings.map((booking) => `
        <div class="agenda-row">
            <time datetime="${escapeHtml(booking.time)}">${bookingTime(booking)}</time>
            ${person(findClient(booking.client), findService(booking.service).name)}
            ${badge(booking.status)}
        </div>`).join("") || '<p class="empty">There are no bookings for today.</p>';

    const categories = [...new Set(state.services.map((service) => service.category))];
    byId("category-summary").innerHTML = categories.map((category) => {
        const count = bookings.filter((booking) => findService(booking.service).category === category).length;
        const percentage = bookings.length ? count / bookings.length * 100 : 0;
        return `<div class="category-item">
            <div class="category-label"><span>${escapeHtml(category)}</span><strong>${count}</strong></div>
            <div class="bar" aria-hidden="true"><span style="width: ${percentage}%"></span></div>
        </div>`;
    }).join("");
}

function matchesPhone(phone, query) {
    const digits = query.replace(/\D/g, "");
    if (!digits || !/^[+()\d.\s-]+$/.test(query)) return false;
    const number = phone.replace(/\D/g, "");
    const local = number.replace(/^(?:00252|252|0)/, "");
    return number.includes(digits) || ("0" + local).startsWith(digits) || ("252" + local).startsWith(digits);
}

function renderAppointments() {
    const search = byId("appointment-search").value.trim().toLowerCase();
    const filter = byId("appointment-filter").value;
    const date = byId("appointment-date").value;
    const bookings = sortedBookings().filter((booking) => {
        if (date && booking.date !== date) return false;
        if (filter && booking.status !== filter) return false;
        const client = findClient(booking.client);
        const text = [client.name, findService(booking.service).name, booking.stylist].join(" ").toLowerCase();
        return text.includes(search) || matchesPhone(client.phone, search);
    });

    byId("appointment-rows").innerHTML = bookings.map((booking) => `
        <tr><td>${person(findClient(booking.client))}</td>
            <td data-label="Service">${escapeHtml(findService(booking.service).name)}</td>
            <td data-label="Date &amp; time"><time datetime="${escapeHtml(`${booking.date}T${booking.time}`)}">${shortDate.format(new Date(`${booking.date}T${booking.time}`))} · ${bookingTime(booking)}</time></td>
            <td data-label="Stylist">${escapeHtml(booking.stylist)}</td>
            <td data-label="Status">${badge(booking.status)}</td>
            <td>${actions(booking.id, findClient(booking.client).name)}</td></tr>
    `).join("");
    byId("appointment-empty").hidden = bookings.length > 0;
}

function renderClients() {
    const search = byId("client-search").value.trim().toLowerCase();
    const clients = state.clients.filter((client) =>
        [client.name, client.email].join(" ").toLowerCase().includes(search) || matchesPhone(client.phone, search));

    byId("client-rows").innerHTML = clients.map((client) => {
        const count = state.appointments.filter((booking) => booking.client === client.id && booking.status !== "Cancelled").length;
        return `<tr><td>${person(client)}</td><td data-label="Email">${escapeHtml(client.email)}</td>
            <td data-label="Phone">${escapeHtml(client.phone)}</td><td data-label="Bookings">${count}</td><td>${actions(client.id, client.name)}</td></tr>`;
    }).join("");
    byId("client-empty").hidden = clients.length > 0;
}

function actions(id, name) {
    return `<div class="record-actions">
        <button type="button" class="link-button" data-edit="${escapeHtml(id)}" aria-label="Edit ${escapeHtml(name)}">Edit</button>
        <button type="button" class="link-button remove" data-delete="${escapeHtml(id)}" aria-label="Delete ${escapeHtml(name)}">Delete</button>
    </div>`;
}

function renderServices(category = "") {
    const categories = ["", ...new Set(state.services.map((service) => service.category))];
    const colors = { Hair: "lavender", Nails: "peach", Skin: "green" };
    byId("service-filters").innerHTML = categories.map((item) => `
        <button class="button secondary" type="button" data-category="${escapeHtml(item)}"
            aria-pressed="${item === category}">${escapeHtml(item || "All services")}</button>
    `).join("");

    const services = state.services.filter((service) => !category || service.category === category);
    byId("services-list").innerHTML = services.map((service) => `
        <article class="service-card">
            <span class="tile ${colors[service.category] || 'gold'}"><svg class="icon" aria-hidden="true"><use href="#scissors"/></svg></span>
            <h2>${escapeHtml(service.name)}</h2><p>${escapeHtml(service.description)}</p>
            <div class="service-details"><strong>${money.format(service.price)}</strong>
                <span><svg class="icon" aria-hidden="true"><use href="#clock"/></svg>${service.minutes} min</span></div>
            <button class="button secondary" data-book="${escapeHtml(service.id)}" type="button">Book service</button>
            ${actions(service.id, service.name)}
        </article>`).join("") || '<p class="empty">Add your first service to start booking.</p>';
}

function fillSelect(select, entries) {
    select.replaceChildren(...entries.map(([value, label]) => new Option(label, value)));
}

const appointmentDialog = byId("appointment-dialog");
const appointmentForm = byId("appointment-form");
const bookingSearch = byId("booking-search");
const bookingResults = byId("booking-results");

function selectClient(client) {
    appointmentForm.elements.client.value = client?.id || "";
    bookingSearch.value = client ? client.name + " · " + client.phone : "";
    bookingSearch.setCustomValidity("");
    bookingResults.hidden = true;
    bookingResults.replaceChildren();
}

bookingSearch.addEventListener("input", () => {
    appointmentForm.elements.client.value = "";
    const query = bookingSearch.value.trim().toLowerCase();
    bookingSearch.setCustomValidity(query ? "Select a client from the results." : "");
    bookingResults.replaceChildren();
    bookingResults.hidden = !query;
    if (!query) return;

    const matches = state.clients.filter(client =>
        client.name.toLowerCase().includes(query) || matchesPhone(client.phone, query));
    if (!matches.length) bookingResults.textContent = "No clients found. Try another name or number.";
    for (const client of matches) {
        const option = document.createElement("button");
        option.type = "button";
        option.textContent = client.name + " · " + client.phone;
        option.addEventListener("click", () => {
            selectClient(client);
            appointmentForm.elements.service.focus();
        });
        bookingResults.append(option);
    }
});

bookingSearch.addEventListener("keydown", event => {
    const first = bookingResults.querySelector("button");
    if (!first) return;
    if (event.key === "ArrowDown" || event.key === "Enter") {
        event.preventDefault();
        if (event.key === "Enter" && bookingResults.childElementCount === 1) first.click();
        else first.focus();
    }
});

let editingId = null;

function openAppointment(booking, serviceId) {
    if (!state.clients.length || !state.services.length) {
        alert("Add a client and a service before booking.");
        return;
    }
    appointmentForm.querySelector('[type="submit"]').textContent = booking ? "Update appointment" : "Save appointment";
    editingId = booking?.id ?? null;
    byId("appointment-title").textContent = editingId ? "Edit appointment" : "New appointment";
    selectClient(booking ? findClient(booking.client) : null);
    fillSelect(appointmentForm.elements.service, state.services.map((service) => [service.id, service.name]));
    fillSelect(appointmentForm.elements.stylist, demo.stylists.map((stylist) => [stylist, stylist]));
    fillSelect(appointmentForm.elements.status, statuses.map((status) => [status, status]));
    appointmentForm.elements.date.value = today;
    appointmentForm.elements.time.value = "";
    if (serviceId) appointmentForm.elements.service.value = serviceId;
    if (booking) {
        for (const field of ["service", "stylist", "status", "date", "time"]) {
            appointmentForm.elements[field].value = booking[field];
        }
    }
    byId("booking-error").hidden = true;
    appointmentDialog.showModal();
    bookingSearch.select();
}

function startMinute(booking) {
    const [hours, minutes] = booking.time.split(":").map(Number);
    return Date.parse(booking.date) / 60000 + hours * 60 + minutes;
}

function bookingConflict(values) {
    if (values.status === "Cancelled") return "";
    const start = startMinute(values);
    for (const other of state.appointments) {
        if (other.id === editingId || other.status === "Cancelled") continue;
        const otherStart = startMinute(other);
        if (start >= otherStart + other.minutes || otherStart >= start + values.minutes) continue;
        if (other.client === values.client) return "This client already has an appointment at that time.";
        if (other.stylist === values.stylist) return "This stylist is busy. Choose another stylist or time.";
    }
    return "";
}

appointmentForm.addEventListener("input", () => { byId("booking-error").hidden = true; });

appointmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(appointmentForm));
    if (!findClient(values.client)) {
        bookingSearch.setCustomValidity("Select a client from the results.");
        bookingSearch.reportValidity();
        return;
    }
    const booking = state.appointments.find(item => item.id === editingId);
    const terms = booking?.service === values.service ? booking : findService(values.service);
    values.price = terms.price;
    values.minutes = terms.minutes;
    const conflict = bookingConflict(values);
    if (conflict) {
        byId("booking-error").textContent = conflict;
        byId("booking-error").hidden = false;
        return;
    }
    if (editingId) {
        Object.assign(booking, values);
    } else {
        state.appointments.push({ id: crypto.randomUUID(), ...values });
    }
    appointmentDialog.close();
    saveState(editingId ? "Appointment updated." : "Appointment added.");
    if (byId("agenda")) renderDashboard();
    if (byId("appointment-rows")) renderAppointments();
});

const section = document.body.dataset.section;
const refresh = { appointments: renderAppointments, clients: renderClients, services: renderServices };
const entity = section.slice(0, -1);

function openRecord(record) {
    const form = byId(entity + "-form");
    form.reset();
    editingId = record?.id;
    byId(entity + "-title").textContent = (record ? "Edit " : "Add ") + entity;
    form.querySelector('[type="submit"]').textContent = (record ? "Update " : "Save ") + entity;
    if (record) {
        for (const field of form.elements) {
            if (field.name) field.value = record[field.name];
        }
    }
    byId(entity + "-dialog").showModal();
}

function saveRecord(event) {
    event.preventDefault();
    const values = {};
    for (const [key, value] of new FormData(event.target)) {
        values[key] = value.trim();
    }
    if (section === "services") {
        values.price = Number(values.price);
        values.minutes = Number(values.minutes);
    } else {
        byId("client-search").value = "";
    }
    if (editingId) {
        Object.assign(state[section].find(item => item.id === editingId), values);
    } else {
        state[section].push({ id: crypto.randomUUID(), ...values });
    }
    byId(entity + "-dialog").close();
    saveState(editingId ? "Changes saved." : "Record added.");
    refresh[section]();
}

function confirmDelete(record) {
    const dialog = byId("delete-dialog");
    const linked = section !== "appointments" && state.appointments.some(item => item[entity] === record.id);
    const name = record.name || findClient(record.client).name + " on " + record.date + " at " + record.time;
    byId("delete-title").textContent = linked ? "Linked appointments" : "Delete " + entity + "?";
    byId("delete-message").textContent = linked
        ? "Reassign or delete the appointments linked to " + name + " first."
        : "This will permanently remove " + name + " from this browser.";
    dialog.querySelector(".danger").hidden = linked;
    dialog.querySelector(".secondary").textContent = linked ? "Close" : "Cancel";
    dialog.returnValue = "";
    dialog.onclose = () => {
        if (linked || dialog.returnValue !== "delete") return;
        state[section] = state[section].filter(item => item.id !== record.id);
        saveState("Record deleted.");
        refresh[section]();
    };
    dialog.showModal();
}

document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-book")) openAppointment(null, button.dataset.book);
    if (button.dataset.edit || button.dataset.delete) {
        const id = button.dataset.edit || button.dataset.delete;
        const record = state[section].find(item => item.id === id);
        if (button.dataset.delete) confirmDelete(record);
        else if (section === "appointments") openAppointment(record);
        else openRecord(record);
    }
    if (button.hasAttribute("data-close")) button.closest("dialog").close();
});

switch (document.body.dataset.section) {
    case "dashboard":
        renderDashboard();
        break;
    case "appointments":
        byId("appointment-filter").append(...statuses.map((status) => new Option(status, status)));
        byId("appointment-search").addEventListener("input", renderAppointments);
        byId("appointment-filter").addEventListener("change", renderAppointments);
        byId("appointment-date").addEventListener("change", renderAppointments);
        byId("clear-filters").addEventListener("click", () => {
            byId("appointment-search").value = "";
            byId("appointment-filter").value = "";
            byId("appointment-date").value = "";
            renderAppointments();
        });
        renderAppointments();
        break;
    case "clients":
        byId("client-search").addEventListener("input", renderClients);
        byId("add-client").addEventListener("click", () => openRecord());
        byId("client-form").addEventListener("submit", saveRecord);
        renderClients();
        break;
    case "services":
        byId("add-service").addEventListener("click", () => openRecord());
        byId("service-form").addEventListener("submit", saveRecord);
        byId("service-filters").addEventListener("click", (event) => {
            const button = event.target.closest("[data-category]");
            if (button) {
                const buttons = [...byId("service-filters").querySelectorAll("button")];
                const index = buttons.indexOf(button);
                renderServices(button.dataset.category);
                byId("service-filters").querySelectorAll("button")[index].focus();
            }
        });
        renderServices();
        break;
}
