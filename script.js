"use strict";

const root = document.documentElement;
const menu = document.querySelector("#menu");
const links = document.querySelector("#links");
const theme = document.querySelector("#theme");
const desktop = window.matchMedia("(min-width: 44rem)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  links.hidden = !desktop.matches && !open;
}

function syncNavigation() {
  const focused = document.activeElement;
  menu.hidden = desktop.matches;
  setMenu(false);
  if (!desktop.matches && links.contains(focused)) menu.focus();
  if (desktop.matches && focused === menu) links.querySelector("a").focus();
}

function applyTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
}

root.classList.add("enhanced");
theme.hidden = false;
let initialTheme = window.matchMedia("(prefers-color-scheme: dark)").matches;
try {
  const saved = localStorage.getItem("portfolio-theme");
  if (saved !== null) initialTheme = saved === "dark";
} catch { /* The toggle still works when browser storage is disabled. */ }
applyTheme(initialTheme);
theme.addEventListener("click", () => {
  applyTheme(root.dataset.theme !== "dark");
  try { localStorage.setItem("portfolio-theme", root.dataset.theme); } catch { /* Session only. */ }
});
syncNavigation();
desktop.addEventListener("change", syncNavigation);
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
links.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link && !desktop.matches) {
    setMenu(false);
    document.querySelector(link.hash).focus();
  }
});

const projects = [
  {
    id: "inventory", category: "IT operations", title: "Device inventory",
    image: "inventory.jpg", alt: "Illustrative inventory sheet with sample laptop IDs and a row flagged for review.",
    description: "I cross-checked incoming school laptops against a master spreadsheet so devices could be accounted for before setup.",
    notes: "I compared serial numbers from the receiving list with the master list. When two entries disagreed, I could go back to the device label before changing the record. The illustration uses fictional asset IDs."
  },
  {
    id: "accessibility", category: "Web accessibility", title: "Parent resource pages",
    image: "resources.jpg", alt: "Example parent resource page showing a main heading, a documents heading, and a descriptive link.",
    description: "I reviewed a school’s parent resource pages and updated headings and document descriptions to make information easier to find.",
    notes: "I organized related content under descriptive headings and added text alternatives for meaningful images. Where the same issue came from a shared template, I documented it for the website vendor."
  },
  {
    id: "orders", category: "Interface design", title: "FIU shirt orders",
    image: "orders.jpg", alt: "Illustrative shirt order prototype showing size choices and a review order button.",
    description: "For a human-computer interaction course, I designed an Axure prototype for choosing a shirt and reviewing an order.",
    notes: "I started with three sketches, then mapped the order flow into clickable screens. The review step gives a student a chance to check their choices before finishing."
  }
];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Keep the project notes a visitor has opened available on refresh in this tab.
function readOpenProjects() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("portfolio-open-projects") || "[]");
    return new Set(Array.isArray(saved) ? saved.map(project => project.id) : []);
  } catch { return new Set(); }
}

const openIds = readOpenProjects();
function renderProject(project) {
  const card = element("article", "", "card");
  const image = document.createElement("img");
  Object.assign(image, { src: "images/" + project.image, alt: project.alt, width: 720, height: 450, loading: "lazy", decoding: "async" });
  const details = document.createElement("details");
  const summary = element("summary", "Project notes");
  summary.setAttribute("aria-label", "Project notes for " + project.title);
  details.open = openIds.has(project.id);
  details.append(summary, element("p", project.notes));
  details.dataset.project = project.id;
  details.addEventListener("toggle", saveOpenProjects);
  card.append(image, element("p", project.category, "category"), element("h3", project.title), element("p", project.description), details);
  return card;
}
function saveOpenProjects() {
  const expanded = new Set(Array.from(document.querySelectorAll("details[open]"), node => node.dataset.project));
  const openProjects = projects.filter(item => expanded.has(item.id)).map(({ id, title }) => ({ id, title }));
  try { sessionStorage.setItem("portfolio-open-projects", JSON.stringify(openProjects)); } catch { /* Notes remain usable. */ }
}
window.addEventListener("pagehide", saveOpenProjects);

const gallery = document.querySelector("#gallery");
for (const project of projects) gallery.append(renderProject(project));

const form = document.querySelector("#contact-form");
const fields = Array.from(form.querySelectorAll("[aria-describedby]"));
const feedback = document.querySelector("#feedback");

function validationMessage(field) {
  const value = field.value.trim();
  if (field.required && !value) return "Enter your " + field.id + ".";
  if (field.minLength > 0 && value.length < field.minLength) {
    return "Use at least " + field.minLength + " characters for your " + field.id + ".";
  }
  if (field.validity.typeMismatch) {
    if (!value.includes("@")) return "Add an @ followed by the domain, as in alex@example.com.";
    if (value.endsWith("@")) return "Add the domain after the @, as in alex@example.com.";
    return "Check both parts of the email address, as in alex@example.com.";
  }
  if (!field.validity.valid) return field.validationMessage;
  return "";
}

function validateField(field) {
  const message = validationMessage(field);
  document.getElementById(field.id + "-error").textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

form.noValidate = true;
form.addEventListener("submit", event => {
  event.preventDefault();
  const invalid = fields.filter(field => !validateField(field));
  if (invalid.length) {
    feedback.textContent = "Please check the highlighted fields. Each has a message explaining what to fix.";
    invalid[0].focus();
    return;
  }
  feedback.textContent = "Your message passed validation. This demo did not send or store it.";
});
form.addEventListener("input", event => {
  feedback.textContent = "";
  if (event.target.getAttribute("aria-invalid") === "true") validateField(event.target);
});
document.querySelector("#validate").disabled = false;
