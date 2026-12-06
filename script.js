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
