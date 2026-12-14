"use strict";

/* ---------- Data ---------- */
const RIDES = [
  { name: "Thunder Drop", type: "thrill", height: 140, mins: 3, intensity: 5, color: "#ff5a5f", desc: "A 60 m vertical plunge with a split-second hover at the top." },
  { name: "Cobra Coaster", type: "thrill", height: 130, mins: 4, intensity: 5, color: "#ff5a5f", desc: "Three inversions and a corkscrew through the old quarry." },
  { name: "Rapid River", type: "family", height: 100, mins: 8, intensity: 3, color: "#2ec4b6", desc: "Round rafts, wide rapids and at least one guaranteed soaking." },
  { name: "Skywheel", type: "family", height: 0, mins: 12, intensity: 1, color: "#ffc933", desc: "Our 55 m Ferris wheel. Best view of the park at sunset." },
  { name: "Haunted Mill", type: "family", height: 110, mins: 7, intensity: 2, color: "#8a6bd1", desc: "A dark ride past talking scarecrows and a very rude owl." },
  { name: "Spin Cups", type: "kids", height: 0, mins: 3, intensity: 1, color: "#ffc933", desc: "Giant teacups you can spin as fast, or as slow, as you like." },
  { name: "Mini Mountain", type: "kids", height: 90, mins: 2, intensity: 2, color: "#2ec4b6", desc: "A first coaster with gentle hills and a tunnel of lights." },
  { name: "Balloon Hopper", type: "kids", height: 0, mins: 3, intensity: 1, color: "#ff8fa3", desc: "Little hot-air balloons that rise and sink in a slow circle." },
  { name: "Gravity Whip", type: "thrill", height: 135, mins: 3, intensity: 4, color: "#ff5a5f", desc: "A giant swinging arm that flips riders over the plaza." },
  { name: "Bumper Boats", type: "family", height: 95, mins: 6, intensity: 2, color: "#2ec4b6", desc: "Steer your own boat and bump your friends. Splashes included." }
];

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/* ---------- Mobile menu ---------- */
const menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
navLinks.addEventListener("click", e => {
  if (e.target.tagName === "A") { navLinks.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); }
});

/* ---------- Ferris wheel ---------- */
(function buildWheel() {
  const ns = "http://www.w3.org/2000/svg", cx = 200, cy = 220, r = 150, n = 12;
  const colors = ["#ff5a5f", "#ffc933", "#2ec4b6", "#8a6bd1"];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    const spoke = document.createElementNS(ns, "line");
    spoke.setAttribute("class", "spoke");
    Object.entries({ x1: cx, y1: cy, x2: x, y2: y }).forEach(([k, v]) => spoke.setAttribute(k, v));
    $("#spokes").appendChild(spoke);
    const cabin = document.createElementNS(ns, "g");
    cabin.setAttribute("class", "cabin");
    cabin.innerHTML = `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 10}" stroke="#0e2a47" stroke-width="3"/>
      <rect x="${x - 14}" y="${y + 10}" width="28" height="22" rx="7" fill="${colors[i % 4]}" stroke="#0e2a47" stroke-width="4"/>`;
    $("#cabins").appendChild(cabin);
  }
})();

/* ---------- Open / closed status ---------- */
(function parkStatus() {
  const el = $("#openStatus"), now = new Date(), day = now.getDay();
  const weekend = day === 0 || day === 6;
  const open = weekend ? 9 : 10, close = weekend ? 20 : 18;
  const h = now.getHours() + now.getMinutes() / 60;
  const fmt = hr => (hr > 12 ? hr - 12 : hr) + (hr >= 12 ? " pm" : " am");
  if (h >= open && h < close) { el.textContent = `Open today until ${fmt(close)}`; el.classList.add("open"); }
  else { el.textContent = `Closed now · opens ${fmt(open)} ${h < open ? "today" : "tomorrow"}`; el.classList.add("closed"); }
})();

/* ---------- Rides ---------- */
let filter = "all";
const grid = $("#rideGrid"), heightInput = $("#heightInput");

function renderRides() {
  const h = parseInt(heightInput.value, 10);
  const list = RIDES.filter(r => filter === "all" || r.type === filter);
  $("#rideCount").textContent = `${list.length} ride${list.length === 1 ? "" : "s"} shown`;
  grid.innerHTML = list.map(r => {
    const known = !isNaN(h);
    const can = !known || h >= r.height;
    const badge = known
      ? `<span class="badge ${can ? "ok-b" : "no-b"}">${can ? "You can ride" : `Needs ${r.height} cm`}</span>`
      : `<span class="badge ok-b">${r.height ? "Min " + r.height + " cm" : "Any height"}</span>`;
    const bars = Array.from({ length: 5 }, (_, i) => `<i class="${i < r.intensity ? "on" : ""}"></i>`).join("");
    return `<article class="ride ${can ? "" : "dim"}" style="--c:${r.color}">
      <h3>${r.name}</h3>
      <div class="meter" aria-label="Intensity ${r.intensity} of 5">Intensity ${bars}</div>
      <p>${r.desc}</p>
      <div class="meta"><span>${r.mins} min ride</span>${badge}</div>
    </article>`;
  }).join("");
}
$$(".chip").forEach(c => c.addEventListener("click", () => {
  $$(".chip").forEach(x => x.classList.remove("active"));
  c.classList.add("active");
  filter = c.dataset.filter;
  renderRides();
}));
heightInput.addEventListener("input", renderRides);
renderRides();

/* ---------- Tickets ---------- */
const dateInput = $("#visitDate");
const toISO = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = toISO(new Date());
dateInput.value = dateInput.min;

const qty = { adult: 0, child: 0, senior: 0 };
const MAX_PER_TYPE = 10, FAST_PASS = 499;

$$(".counter-row").forEach(row => {
  const type = row.dataset.type;
  $$("button", row).forEach(btn => btn.addEventListener("click", () => {
    qty[type] = Math.min(MAX_PER_TYPE, Math.max(0, qty[type] + Number(btn.dataset.step)));
    $("output", row).textContent = qty[type];
    updateSummary();
  }));
});
dateInput.addEventListener("change", updateSummary);
$("#fastPass").addEventListener("change", updateSummary);

function isWeekend(value) {
  if (!value) return false;
  const d = new Date(value + "T00:00:00").getDay();
  return d === 0 || d === 6;
}
function calc() {
  let tickets = 0, people = 0;
  $$(".counter-row").forEach(row => {
    tickets += qty[row.dataset.type] * Number(row.dataset.price);
    people += qty[row.dataset.type];
  });
  const fast = $("#fastPass").checked ? people * FAST_PASS : 0;
  const weekend = isWeekend(dateInput.value) ? (tickets + fast) * 0.1 : 0;
  const tax = (tickets + fast + weekend) * 0.18;
  return { tickets, fast, weekend, tax, people, total: tickets + fast + weekend + tax };
}
function updateSummary() {
  const c = calc();
  $("#sTickets").textContent = inr(c.tickets);
  $("#sFast").textContent = inr(c.fast);
  $("#sWeekend").textContent = inr(c.weekend);
  $("#sTax").textContent = inr(c.tax);
  $("#sTotal").textContent = inr(c.total);
  if (c.people) $("#qtyErr").textContent = "";
}
updateSummary();

$("#ticketForm").addEventListener("submit", e => {
  e.preventDefault();
  const c = calc();
  let valid = true;
  $("#dateErr").textContent = dateInput.value && dateInput.value >= dateInput.min ? "" : "Choose today or a future date.";
  $("#emailErr").textContent = emailOk($("#email").value.trim()) ? "" : "Enter a valid email, like you@example.com.";
  $("#qtyErr").textContent = c.people ? "" : "Add at least one ticket to continue.";
  valid = !$("#dateErr").textContent && !$("#emailErr").textContent && c.people > 0;
  if (!valid) return;

  const id = "WSP-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const when = new Date(dateInput.value + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("#bookingId").textContent = id;
  $("#dialogText").textContent = `${c.people} ticket${c.people > 1 ? "s" : ""} for ${when}. Total ${inr(c.total)}. We've sent the details to ${$("#email").value.trim()}.`;
  $("#confirmDialog").showModal();
});
$("#closeDialog").addEventListener("click", () => $("#confirmDialog").close());

/* ---------- Contact form ---------- */
$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const fields = [
    [$("#cName"), v => v.length >= 2, "Enter your name."],
    [$("#cEmail"), emailOk, "Enter a valid email address."],
    [$("#cMsg"), v => v.length >= 10, "Write at least 10 characters."]
  ];
  let ok = true;
  fields.forEach(([el, test, msg]) => {
    const pass = test(el.value.trim());
    el.parentElement.querySelector(".error").textContent = pass ? "" : msg;
    if (!pass) ok = false;
  });
  $("#contactOk").textContent = ok ? "Message sent. We reply within one working day." : "";
  if (ok) e.target.reset();
});

$("#year").textContent = new Date().getFullYear();
